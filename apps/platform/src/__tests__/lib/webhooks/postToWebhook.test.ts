/**
 * @jest-environment node
 */

import { lookup } from "node:dns";
import { createServer, type RequestListener, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { postToWebhook } from "@/lib/webhooks/postToWebhook";

jest.mock("node:dns", () => ({
  ...jest.requireActual("node:dns"),
  lookup: jest.fn(),
}));

let server: Server | undefined;

async function startSite(handler: RequestListener): Promise<string> {
  server = createServer(handler);
  await new Promise<void>((done) => server!.listen(0, "127.0.0.1", done));

  return `http://127.0.0.1:${(server.address() as AddressInfo).port}/hook`;
}

function mockLookup(addresses: { address: string; family: number }[]) {
  jest
    .mocked(lookup)
    .mockImplementation(((
      _host: string,
      _options: unknown,
      done: (error: null, found: typeof addresses) => void,
    ) => done(null, addresses)) as never);
}

describe("postToWebhook", () => {
  afterEach(async () => {
    server?.closeAllConnections();
    await new Promise<void>((done) =>
      server ? server.close(() => done()) : done(),
    );
    server = undefined;
  });

  it("sends the body and headers, and returns the status", async () => {
    const received: unknown[] = [];
    const url = await startSite(async (request, response) => {
      let body = "";
      for await (const chunk of request) body += chunk;
      received.push(request.method, request.headers["x-test"], body);
      response.writeHead(204).end();
    });

    expect(await postToWebhook(url, { "X-Test": "yes" }, '{"é":1}')).toEqual({
      status: 204,
      error: null,
    });
    expect(received).toEqual(["POST", "yes", '{"é":1}']);
  });

  it("does not follow redirects", async () => {
    let calls = 0;
    const url = await startSite((_request, response) => {
      calls += 1;
      response.writeHead(302, { Location: "/somewhere-else" }).end();
    });

    expect((await postToWebhook(url, {}, "{}")).status).toBe(302);
    expect(calls).toBe(1);
  });

  it("stops waiting for a slow site", async () => {
    const url = await startSite(() => {});

    expect(await postToWebhook(url, {}, "{}", 50)).toEqual({
      status: null,
      error: "Timed out",
    });
  });

  it("reports a site that is down", async () => {
    const url = await startSite(() => {});
    await new Promise<void>((done) => server!.close(() => done()));
    server = undefined;

    expect(await postToWebhook(url, {}, "{}")).toEqual({
      status: null,
      error: "Could not connect",
    });
  });

  it("refuses a public name that leads to a private address", async () => {
    mockLookup([
      { address: "8.8.8.8", family: 4 },
      { address: "127.0.0.1", family: 4 },
    ]);

    expect(await postToWebhook("https://example.com/", {}, "{}")).toEqual({
      status: null,
      error: "Address not allowed",
    });
  });

  it.each(["https://127.0.0.1/", "https://[::1]/", "http://example.com/"])(
    "refuses %s",
    async (url) => {
      expect(await postToWebhook(url, {}, "{}")).toEqual({
        status: null,
        error: "Address not allowed",
      });
    },
  );
});
