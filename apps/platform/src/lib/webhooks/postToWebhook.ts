import { lookup as dnsLookup } from "node:dns";
import http from "node:http";
import https from "node:https";
import { isIP, type LookupFunction } from "node:net";
import { bareHostname, isLocalDevUrl, isPublicIp } from "./address";

const TIMEOUT_MS = 10_000;

export type PostResult =
  { status: number; error: null } | { status: null; error: string };

class BlockedAddressError extends Error {}

// Checks the exact IP we're about to connect to, so it can't change between
// the check and the call.
const publicLookup: LookupFunction = (hostname, options, callback) => {
  dnsLookup(hostname, { ...options, all: true }, (error, addresses) => {
    if (error) return callback(error, "", 0);

    if (
      addresses.length === 0 ||
      addresses.some(({ address }) => !isPublicIp(address))
    ) {
      return callback(new BlockedAddressError(), "", 0);
    }

    if (options.all) return callback(null, addresses);

    callback(null, addresses[0].address, addresses[0].family);
  });
};

function describeError(error: unknown, timedOut: boolean): string {
  if (timedOut) return "Timed out";
  if (error instanceof BlockedAddressError) return "Address not allowed";

  const code = (error as NodeJS.ErrnoException)?.code ?? "";

  if (code === "ENOTFOUND") return "Address not found";
  if (/CERT|SSL|TLS/.test(code)) return "The site's certificate isn't valid";

  return "Could not connect";
}

/*
 *   Sends one message and returns only the status code. node:https is used
 *   instead of fetch because it never follows redirects and lets us check
 *   the IP. The site's answer is never read.
 **/
export function postToWebhook(
  address: string,
  headers: Record<string, string>,
  body: string,
  timeoutMs = TIMEOUT_MS,
): Promise<PostResult> {
  const url = new URL(address);
  const isLocal = isLocalDevUrl(url);
  const hostname = bareHostname(url);

  // An IP typed as the address skips the lookup, so check it here.
  if (
    !isLocal &&
    (url.protocol !== "https:" || (isIP(hostname) && !isPublicIp(hostname)))
  ) {
    return Promise.resolve({ status: null, error: "Address not allowed" });
  }

  return new Promise((resolve) => {
    let timedOut = false;

    const request = (isLocal ? http : https).request(
      url,
      {
        method: "POST",
        agent: false,
        headers: {
          ...headers,
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(body),
          "User-Agent": "BusinessPlatform-Webhook",
        },
        ...(isLocal ? {} : { lookup: publicLookup }),
      },
      (response) => {
        clearTimeout(timer);
        resolve({ status: response.statusCode ?? 0, error: null });
        response.destroy();
      },
    );

    const timer = setTimeout(() => {
      timedOut = true;
      request.destroy(new Error("Timed out"));
    }, timeoutMs);

    request.on("error", (error) => {
      clearTimeout(timer);
      resolve({ status: null, error: describeError(error, timedOut) });
    });

    request.end(body);
  });
}
