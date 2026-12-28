import { BlockList, isIP } from "node:net";

const MAX_URL_LENGTH = 2_000;
const LOCAL_HOSTNAMES = new Set(["localhost", "127.0.0.1"]);

const BLOCKED_IPV4: [string, number][] = [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16], // includes cloud servers' private settings
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.0.2.0", 24],
  ["192.88.99.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["198.51.100.0", 24],
  ["203.0.113.0", 24],
  ["224.0.0.0", 4],
  ["240.0.0.0", 4],
];

// Public ranges that can still lead to a private IPv4 address, or are unused.
const BLOCKED_IPV6: [string, number][] = [
  ["2001::", 23],
  ["2001:db8::", 32],
  ["2002::", 16],
  ["3fff::", 20],
];

const blocked = new BlockList();
BLOCKED_IPV4.forEach(([ip, bits]) => blocked.addSubnet(ip, bits, "ipv4"));
BLOCKED_IPV6.forEach(([ip, bits]) => blocked.addSubnet(ip, bits, "ipv6"));

const publicIpv6 = new BlockList();
publicIpv6.addSubnet("2000::", 3, "ipv6");

export function isPublicIp(ip: string): boolean {
  const family = isIP(ip);

  if (family === 4) return !blocked.check(ip, "ipv4");
  if (family === 6) {
    return publicIpv6.check(ip, "ipv6") && !blocked.check(ip, "ipv6");
  }

  return false;
}

// Our own computer, allowed only while developing.
export function isLocalDevUrl(url: URL): boolean {
  return (
    process.env.NODE_ENV !== "production" &&
    url.protocol === "http:" &&
    LOCAL_HOSTNAMES.has(url.hostname)
  );
}

// "[::1]" -> "::1", as Node expects it.
export const bareHostname = (url: URL) => url.hostname.replace(/^\[|\]$/g, "");

/*
 *   Checks the address someone typed. Where it leads is checked again on
 *   every send (postToWebhook), since that can change later.
 **/
export function parseWebhookUrl(
  value: unknown,
): { url: string } | { error: string } {
  if (typeof value !== "string" || !value.trim()) {
    return { error: "A webhook address is required" };
  }

  if (value.length > MAX_URL_LENGTH) {
    return { error: "The webhook address is too long" };
  }

  let url: URL;

  try {
    url = new URL(value.trim());
  } catch {
    return {
      error:
        "Enter the full address, for example https://example.com/api/webhook",
    };
  }

  if (url.username || url.password) {
    return {
      error: "The webhook address can't include a username or password",
    };
  }

  url.hash = "";

  if (isLocalDevUrl(url)) return { url: url.href };

  if (url.protocol !== "https:") {
    return { error: "The webhook address must start with https://" };
  }

  if (url.port) {
    return { error: "The webhook address can't include a port" };
  }

  const hostname = bareHostname(url);
  const isPublic = isIP(hostname)
    ? isPublicIp(hostname)
    : hostname.includes(".");

  if (!isPublic) {
    return { error: "The webhook address must be a public website" };
  }

  return { url: url.href };
}
