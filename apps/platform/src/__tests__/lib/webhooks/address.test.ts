/**
 * @jest-environment node
 */

import { isPublicIp, parseWebhookUrl } from "@/lib/webhooks/address";

describe("isPublicIp", () => {
  it.each([
    "127.0.0.1",
    "10.1.2.3",
    "172.16.0.1",
    "192.168.1.1",
    "169.254.169.254",
    "100.64.0.1",
    "0.0.0.0",
    "255.255.255.255",
    "::1",
    "::",
    "fe80::1",
    "fd00::1",
    "::ffff:127.0.0.1",
    "64:ff9b::7f00:1",
    "2002:7f00:1::",
    "not-an-ip",
  ])("refuses %s", (ip) => {
    expect(isPublicIp(ip)).toBe(false);
  });

  it.each(["8.8.8.8", "172.32.0.1", "2606:4700:4700::1111"])(
    "allows %s",
    (ip) => {
      expect(isPublicIp(ip)).toBe(true);
    },
  );
});

describe("parseWebhookUrl", () => {
  it("allows https addresses and drops the #part", () => {
    expect(parseWebhookUrl(" https://example.com/api/webhook#top ")).toEqual({
      url: "https://example.com/api/webhook",
    });
  });

  it.each([
    undefined,
    "",
    "example.com/api",
    "http://example.com",
    "ftp://example.com",
    "https://user:pass@example.com",
    "https://example.com:8443",
    "https://localhost",
    "https://10.0.0.1",
    "https://2130706433",
    "https://0x7f.1",
    "https://[::1]",
    `https://example.com/${"a".repeat(2_000)}`,
  ])("refuses %s", (value) => {
    expect(parseWebhookUrl(value)).toHaveProperty("error");
  });

  it("allows http://localhost only in development", () => {
    const address = "http://localhost:3001/api/webhook";
    expect(parseWebhookUrl(address)).toEqual({ url: address });

    const env = jest.replaceProperty(process, "env", {
      ...process.env,
      NODE_ENV: "production",
    });
    expect(parseWebhookUrl(address)).toHaveProperty("error");
    env.restore();
  });
});
