import { headers } from "next/headers";

/*
 *   The platform's own address (e.g. https://business-platform.com), read
 *   from the request, so examples show the real URL in every environment.
 *   Server Components only.
 **/
export async function getRequestBaseUrl() {
  const requestHeaders = await headers();
  const host = requestHeaders.get("host") ?? "localhost:3000";
  const protocol =
    requestHeaders.get("x-forwarded-proto") ??
    (host.startsWith("localhost") ? "http" : "https");

  return `${protocol}://${host}`;
}

/*
 *   The example request shown on the API Reference, Documentation and
 *   For Developers pages.
 **/
export function buildFetchSnippet(baseUrl: string) {
  return `const response = await fetch("${baseUrl}/api/business/menu", {
  headers: {
    Authorization: "Bearer bp_your_api_key",
    "x-location-id": "LOCATION_ID",
  },
});

const menu = await response.json();`;
}
