import type { StaticImageData } from "next/image";
import CSharpLogo from "@/components/icons/csharp.svg";
import DjangoLogo from "@/components/icons/django.svg";
import ExpressLogo from "@/components/icons/express.svg";
import FastApiLogo from "@/components/icons/fastapi.svg";
import FlaskLogo from "@/components/icons/flask.svg";
import LaravelLogo from "@/components/icons/laravel.svg";
import NextLogo from "@/components/icons/nextdotjs.svg";
import SpringLogo from "@/components/icons/springboot.svg";
import {
  BP_API_KEY_NAME,
  WEBHOOK_SECRET_NAME,
  withTypes,
  type GuideCode,
  type GuideStep,
} from "./guides";

// The spots every backend fills in the guides.
export type BackendSlot =
  | "create"
  | "server"
  | "servePage" // plain HTML only, in place of server
  | "menuProxy"
  | "caching"
  | "cacheUpdates"
  | "webhookCache"
  | "webhookRoute";

export type Backend = {
  label: string;
  icon: StaticImageData;
  // Groups the backend cards.
  language: string;
  // Empty when it runs together with the frontend, like Next.js.
  port?: number;
  steps: Record<BackendSlot, GuideStep[]>;
};

// Plain HTML has no create command, so its first page is given.
const STARTER_PAGE: GuideCode = {
  label: "index.html",
  code: () => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>My site</title>
  </head>
  <body>
    <!-- Your page goes here -->
  </body>
</html>`,
};
const SERVER_TITLE = "Set up your server";
const LOCATIONS_TITLE = "Get the locations from your server";
const PAGE_FOLDER =
  "Put your HTML and JavaScript files in a folder named public, inside your server's folder.";
const SKIP_SERVER = "Skip this step if you already have one.";
const PROXY =
  "Create a proxy: a route on your own server that calls our API with your key. Your site calls the proxy, so visitors never see the key.";
const REPLACE_FILE = "Replace everything in this file with the code below.";
const RUN = "Then run the command below in your server's folder.";
const LOGS =
  "The terminal tells you when it's running, then prints a line for each call to our API.";
const MENU_PROXY =
  "Create a second proxy for the menu. It takes the picked location's ID and sends it to our API as x-location-id.";
const CACHE =
  "It caches each response for 10 seconds and reuses it for every visitor, so your site loads faster and makes fewer calls.";

const CACHE_UPDATES: GuideStep = {
  title: "When changes show up",
  description:
    "A change made in the dashboard shows on your site after your cached response expires. If you don't see it right away, wait a few seconds and refresh. To show changes right away, see the Webhooks guide.",
};

// Flask, FastAPI and Django start from the same folder.
function createPythonServer(version: string): GuideStep {
  return {
    title: "Create your server",
    description: `You need Python ${version} or newer. This makes a folder named server with a virtual environment, which keeps its packages apart from your other projects. Your .env file goes in this folder. If Windows blocks the last line, run the second block, then try that line again. ${SKIP_SERVER}`,
    codes: [
      {
        label: "Terminal",
        code: () => ({
          Windows: `mkdir server
cd server
python -m venv venv
venv\\Scripts\\activate`,
          "macOS / Linux": `mkdir server
cd server
python3 -m venv venv
source venv/bin/activate`,
        }),
      },
      {
        label: "Terminal",
        windowsOnly: true,
        code: () => `Set-ExecutionPolicy RemoteSigned -Scope CurrentUser`,
      },
    ],
  };
}

// Flask, FastAPI and Django all call our API with requests, so they cache the same way.
function cacheRequests(file: string, locationId: string): GuideStep[] {
  return [
    {
      title: "Install requests-cache",
      description:
        "The requests package doesn't cache the calls you make to our API, so add one that does.",
      codes: [{ label: "Terminal", code: () => `pip install requests-cache` }],
    },
    {
      title: "Create a cached session",
      description: `Add this above your proxies. ${CACHE} Keep match_headers, or every location would show the same menu.`,
      codes: [
        {
          label: file,
          code: () => `from requests_cache import CachedSession

session = CachedSession(
    backend="memory",
    expire_after=10,  # seconds
    match_headers=["x-location-id"],  # one copy per location
)`,
        },
      ],
    },
    {
      title: "Use it in your proxies",
      description:
        "In each proxy, change requests.get to session.get. Nothing else changes.",
      codes: [
        {
          label: file,
          code: (baseUrl) => `response = session.get(
    "${baseUrl}/api/business/menu",
    headers={
        "Authorization": f"Bearer {os.environ['${BP_API_KEY_NAME}']}",
        "x-location-id": ${locationId},
    },
)`,
        },
      ],
    },
  ];
}

// Flask, FastAPI and Django keep the cache in a file, because a live server often runs several copies of itself.
function cacheRequestsLonger(file: string): GuideStep {
  return {
    title: "Cache for longer",
    description:
      "Replace your session from the Caching guide with this. It now caches for 5 minutes, because the webhook clears it sooner. It also keeps the cache in a file named http_cache.sqlite, so every copy of your server shares it. Add that file to your .gitignore. Don't remove the time limit: it covers a message that never arrives.",
    codes: [
      {
        label: file,
        code: () => `session = CachedSession(
    backend="sqlite",
    expire_after=300,  # 5 minutes
    match_headers=["x-location-id"],  # one copy per location
)`,
      },
    ],
  };
}

function addPythonCheck(file: string): GuideStep {
  return {
    title: "Add the check",
    description:
      "Add this above your proxies. It refuses messages that aren't from us, were changed, or are older than 5 minutes.",
    codes: [
      {
        label: file,
        code: () => `import hashlib
import hmac
import time


def is_from_platform(body, timestamp, signatures):
    if not timestamp.isdigit() or abs(time.time() - int(timestamp)) > 300:
        return False

    secret = os.environ["${WEBHOOK_SECRET_NAME}"].encode()
    expected = hmac.new(secret, timestamp.encode() + b"." + body, hashlib.sha256).hexdigest()

    # There are two signatures for a day after the secret is replaced.
    return any(
        hmac.compare_digest(expected.encode(), signature.encode())
        for signature in signatures.split(",")
    )`,
      },
    ],
  };
}

// The same server with a different middle: the page or the locations.
const expressServer = (port: number | undefined, body: string) =>
  `import "dotenv/config"; // reads your .env file
import express from "express";

const app = express();

${body}

app.listen(${port}, (error) => {
  if (error) throw error;
  console.log("Server running at http://localhost:${port}");
});`;

const expressServerTs = (port: number | undefined, body: string) =>
  `import "dotenv/config"; // reads your .env file
import express, { type Request, type Response } from "express";

const app = express();

${body}

app.listen(${port}, (error?: Error) => {
  if (error) throw error;
  console.log("Server running at http://localhost:${port}");
});`;

const EXPRESS_PAGE = `app.use(express.static("public")); // your page`;

const expressLocations = (
  baseUrl: string,
) => `app.get("/api/locations", async (req, res) => {
  console.log("GET /api/business/locations"); // each call to our API
  const response = await fetch("${baseUrl}/api/business/locations", {
    headers: { Authorization: \`Bearer \${process.env.${BP_API_KEY_NAME}}\` },
  });

  res.status(response.status).json(await response.json());
});`;

const expressLocationsTs = (
  baseUrl: string,
) => `app.get("/api/locations", async (req: Request, res: Response) => {
  console.log("GET /api/business/locations"); // each call to our API
  const response = await fetch("${baseUrl}/api/business/locations", {
    headers: { Authorization: \`Bearer \${process.env.${BP_API_KEY_NAME}}\` },
  });

  res.status(response.status).json(await response.json());
});`;

const EXPRESS_RUN: GuideCode[] = [
  {
    label: "Terminal",
    typescriptOnly: true,
    code: () => ({
      npm: `npm install -D typescript @types/express @types/node`,
      pnpm: `pnpm add -D typescript @types/express @types/node`,
      yarn: `yarn add -D typescript @types/express @types/node`,
      bun: `bun add -d typescript @types/express @types/node`,
    }),
  },
  {
    label: "server/tsconfig.json",
    typescriptOnly: true,
    code: () => `{
  // Run npx tsc to check your types
  "compilerOptions": {
    "strict": true,
    "module": "nodenext",
    "types": ["node"],
    "noEmit": true
  }
}`,
  },
  {
    label: "Terminal",
    code: () => `node server.mjs`,
    typescript: {
      label: "Terminal",
      code: () => `node server.mts`,
    },
  },
];

const flaskServer = (app: string, body: string) => `import os

import requests
from flask import Flask, request

${app}


${body}`;

const flaskLocations = (baseUrl: string) => `@app.get("/api/locations")
def get_locations():
    response = requests.get(
        "${baseUrl}/api/business/locations",
        headers={"Authorization": f"Bearer {os.environ['${BP_API_KEY_NAME}']}"},
    )

    return response.json(), response.status_code`;

const FASTAPI_IMPORTS = `import os

import requests
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.responses import JSONResponse`;

const fastApiLocations = (baseUrl: string) => `@app.get("/api/locations")
def get_locations():
    response = requests.get(
        "${baseUrl}/api/business/locations",
        headers={"Authorization": f"Bearer {os.environ['${BP_API_KEY_NAME}']}"},
    )

    return JSONResponse(response.json(), response.status_code)`;

function djangoLocations(title: string): GuideStep[] {
  return [
    {
      title: "Load your env file",
      description: "Add this at the top of your settings.",
      codes: [
        {
          label: "mysite/settings.py",
          code: () => `from dotenv import load_dotenv

load_dotenv()`,
        },
      ],
    },
    {
      title,
      description: PROXY,
      codes: [
        {
          label: "mysite/views.py",
          code: (baseUrl) => `import os

import requests
from django.http import JsonResponse


def get_locations(request):
    response = requests.get(
        "${baseUrl}/api/business/locations",
        headers={"Authorization": f"Bearer {os.environ['${BP_API_KEY_NAME}']}"},
    )

    return JsonResponse(response.json(), status=response.status_code, safe=False)`,
        },
      ],
    },
    {
      title: "Give the proxy an address",
      description: `Add these two lines to the file and keep everything else in it. ${RUN}`,
      codes: [
        {
          label: "mysite/urls.py",
          code: () => `from . import views  # at the top of the file

path("api/locations", views.get_locations),  # inside urlpatterns`,
        },
        { label: "Terminal", code: () => `python manage.py runserver` },
      ],
    },
  ];
}

function springLocations(title: string): GuideStep[] {
  return [
    {
      title: "Load your env file",
      description: "Add this line, so Spring Boot reads your .env file.",
      codes: [
        {
          label: "src/main/resources/application.properties",
          code: () => `spring.config.import=optional:file:.env[.properties]`,
        },
      ],
    },
    {
      title,
      description: `${PROXY} Put this file next to your Application class. Both files need the same package line at the top. ${RUN} ${LOGS}`,
      codes: [
        {
          label: "BusinessController.java",
          code: (baseUrl) => `package com.example.server;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClient;

@RestController
public class BusinessController {
  private final RestClient api;

  public BusinessController(@Value("\${${BP_API_KEY_NAME}}") String apiKey) {
    api = RestClient.builder()
        .baseUrl("${baseUrl}")
        .defaultHeader("Authorization", "Bearer " + apiKey)
        .build();
  }

  @GetMapping("/api/locations")
  public ResponseEntity<String> getLocations() {
    System.out.println("GET /api/business/locations"); // each call to our API
    return api.get()
        .uri("/api/business/locations")
        .exchange((request, response) -> ResponseEntity
            .status(response.getStatusCode())
            .contentType(MediaType.APPLICATION_JSON)
            .body(response.bodyTo(String.class)));
  }
}`,
        },
        { label: "Terminal", code: () => `./mvnw spring-boot:run` },
      ],
    },
  ];
}

const aspnetServer = (baseUrl: string, body: string) =>
  `DotNetEnv.Env.Load();

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddHttpClient("platform", client =>
{
    var apiKey = builder.Configuration["${BP_API_KEY_NAME}"];
    client.BaseAddress = new Uri("${baseUrl}");
    client.DefaultRequestHeaders.Add("Authorization", $"Bearer {apiKey}");
});

var app = builder.Build();

${body}

app.Run();`;

const ASPNET_LOCATIONS = `app.MapGet("/api/locations", async (IHttpClientFactory clients) =>
{
    var response = await clients.CreateClient("platform").GetAsync("/api/business/locations");
    var body = await response.Content.ReadAsStringAsync();

    return Results.Content(body, "application/json", statusCode: (int)response.StatusCode);
});`;

const LARAVEL_CONFIG: GuideStep = {
  title: "Add your key to the config",
  description:
    "Laravel reads your .env file by itself. Add your key inside the list in your services config.",
  codes: [
    {
      label: "config/services.php",
      code: () => `'business_platform' => [
    'key' => env('${BP_API_KEY_NAME}'),
],`,
    },
  ],
};

const laravelRoutes = (body: string) => `<?php

use Illuminate\\Http\\Request;
use Illuminate\\Support\\Facades\\Http;
use Illuminate\\Support\\Facades\\Route;

${body}`;

const laravelLocations = (
  baseUrl: string,
) => `Route::get('/api/locations', function () {
    $response = Http::withToken(config('services.business_platform.key'))
        ->get('${baseUrl}/api/business/locations');

    return response($response->body(), $response->status())
        ->header('Content-Type', 'application/json');
});`;

export const backends: Record<string, Backend> = {
  nextjs: {
    label: "Next.js",
    icon: NextLogo,
    language: "JavaScript / TypeScript",
    steps: {
      create: [],
      server: [
        {
          title: SERVER_TITLE,
          description: PROXY,
          codes: [
            withTypes(
              "app/api/locations/route.js",
              "app/api/locations/route.ts",
              (types, baseUrl) => `export async function GET() {
  const response = await fetch("${baseUrl}/api/business/locations", {
    headers: {
      Authorization: \`Bearer \${process.env.${BP_API_KEY_NAME}}\`,
    },
  });

  return Response.json(await response.json(), { status: response.status });
}`,
            ),
          ],
        },
      ],
      servePage: [],
      menuProxy: [
        {
          title: "Get the menu from your server",
          description: MENU_PROXY,
          codes: [
            withTypes(
              "app/api/menu/route.js",
              "app/api/menu/route.ts",
              (
                types,
                baseUrl,
              ) => `export async function GET(request${types(": Request")}) {
  const locationId = new URL(request.url).searchParams.get("locationId")${types(' ?? ""')};

  const response = await fetch("${baseUrl}/api/business/menu", {
    headers: {
      Authorization: \`Bearer \${process.env.${BP_API_KEY_NAME}}\`,
      "x-location-id": locationId,
    },
  });

  return Response.json(await response.json(), { status: response.status });
}`,
            ),
          ],
        },
      ],
      caching: [
        {
          title: "Cache the menu for 10 seconds",
          description:
            "Add revalidate to the fetch in your menu proxy. Next.js caches the response for that many seconds and reuses it for every visitor, so your site loads faster and makes fewer calls. You can add the same line to your other proxies.",
          codes: [
            withTypes(
              "app/api/menu/route.js",
              "app/api/menu/route.ts",
              (
                types,
                baseUrl,
              ) => `export async function GET(request${types(": Request")}) {
  const locationId = new URL(request.url).searchParams.get("locationId")${types(' ?? ""')};

  const response = await fetch("${baseUrl}/api/business/menu", {
    headers: {
      Authorization: \`Bearer \${process.env.${BP_API_KEY_NAME}}\`,
      "x-location-id": locationId,
    },
    next: { revalidate: 10 }, // cache the response for 10 seconds
  });

  return Response.json(await response.json(), { status: response.status });
}`,
            ),
          ],
        },
      ],
      cacheUpdates: [
        {
          title: "When changes show up",
          description:
            "A change made in the dashboard shows on your site after your cached response expires. The first refresh can still show the old menu. Refresh once more to see the change. To show changes right away, see the Webhooks guide.",
        },
      ],
      webhookCache: [
        {
          title: "Cache and tag the responses",
          description:
            "Add the next line to the fetch in each proxy. If you followed the Caching guide, replace your revalidate line with it. It caches each response for 5 minutes and gives it a tag, which is a name your site uses to clear them all at once. Don't remove the time limit: it covers a message that never arrives.",
          codes: [
            withTypes(
              "app/api/menu/route.js",
              "app/api/menu/route.ts",
              (
                types,
                baseUrl,
              ) => `const response = await fetch("${baseUrl}/api/business/menu", {
  headers: {
    Authorization: \`Bearer \${process.env.${BP_API_KEY_NAME}}\`,
    "x-location-id": locationId,
  },
  next: { revalidate: 300, tags: ["business-platform"] },
});`,
            ),
          ],
        },
      ],
      webhookRoute: [
        {
          title: "Add the check",
          description:
            "Copy this into your project. It refuses messages that aren't from us, were changed, or are older than 5 minutes.",
          codes: [
            withTypes(
              "app/lib/webhookCheck.js",
              "app/lib/webhookCheck.ts",
              (
                types,
              ) => `import { createHmac, timingSafeEqual } from "node:crypto";

export function isFromPlatform(${
                types(`
  body: string,
  timestamp: string | null,
  signatures: string | null,
`) || "body, timestamp, signatures"
              }) {
  const isRecent = Math.abs(Date.now() / 1000 - Number(timestamp)) < 300;
  if (!isRecent || !signatures) return false;

  const expected = createHmac("sha256", process.env.${WEBHOOK_SECRET_NAME}${types("!")})
    .update(\`\${timestamp}.\${body}\`)
    .digest();

  // There are two signatures for a day after the secret is replaced.
  return signatures.split(",").some((signature) => {
    const received = Buffer.from(signature, "hex");

    return (
      received.length === expected.length && timingSafeEqual(received, expected)
    );
  });
}`,
            ),
          ],
        },
        {
          title: "Receive the message",
          description:
            'Add a route at the address you entered in "Create a webhook". Next.js uses the folder names as the address, so app/api/webhook answers /api/webhook. It checks the message, then clears every cached response with that tag.',
          codes: [
            withTypes(
              "app/api/webhook/route.js",
              "app/api/webhook/route.ts",
              (types) => `import { revalidateTag } from "next/cache";
import { isFromPlatform } from "../../lib/webhookCheck";

export async function POST(request${types(": Request")}) {
  const body = await request.text();
  const timestamp = request.headers.get("x-webhook-timestamp");
  const signatures = request.headers.get("x-webhook-signature");

  if (!isFromPlatform(body, timestamp, signatures)) {
    return new Response("Invalid signature", { status: 401 });
  }

  revalidateTag("business-platform", { expire: 0 }); // clears the cache

  return new Response("OK");
}`,
            ),
          ],
        },
      ],
    },
  },

  express: {
    label: "Express",
    icon: ExpressLogo,
    language: "JavaScript / TypeScript",
    port: 4000,
    steps: {
      create: [
        {
          title: "Create your server",
          description: `You need Node 20 or newer, or 22.18 or newer for TypeScript. This makes a folder named server. Your .env file goes in this folder. ${SKIP_SERVER}`,
          codes: [{ label: "Terminal", code: () => `mkdir server\ncd server` }],
        },
        {
          title: "Install the packages",
          description:
            "Express runs your server, and dotenv reads your .env file.",
          codes: [
            {
              label: "Terminal",
              code: () => ({
                npm: `npm install express dotenv`,
                pnpm: `pnpm add express dotenv`,
                yarn: `yarn add express dotenv`,
                bun: `bun add express dotenv`,
              }),
            },
          ],
        },
      ],
      server: [
        {
          title: SERVER_TITLE,
          description: `${PROXY} ${RUN} ${LOGS} Keep the dotenv line at the top: it reads your key from .env, and without it every call gives a 401.`,
          codes: [
            {
              label: "server.mjs",
              code: (baseUrl, port) =>
                expressServer(port, expressLocations(baseUrl)),
              typescript: {
                label: "server.mts",
                code: (baseUrl, port) =>
                  expressServerTs(port, expressLocationsTs(baseUrl)),
              },
            },
            ...EXPRESS_RUN,
          ],
        },
      ],
      servePage: [
        {
          title: "Serve your page",
          description: `${PAGE_FOLDER} Your server sends them to the browser. Keep the dotenv line at the top: it reads your key from .env.`,
          codes: [
            STARTER_PAGE,
            {
              label: "server.mjs",
              code: (_baseUrl, port) => expressServer(port, EXPRESS_PAGE),
              typescript: {
                label: "server.mts",
                code: (_baseUrl, port) => expressServerTs(port, EXPRESS_PAGE),
              },
            },
          ],
        },
        {
          title: LOCATIONS_TITLE,
          description: `${PROXY} Add it above app.listen. ${RUN} Your page is then at http://localhost:4000.`,
          codes: [
            {
              label: "server.mjs",
              code: expressLocations,
              typescript: { label: "server.mts", code: expressLocationsTs },
            },
            ...EXPRESS_RUN,
          ],
        },
      ],
      menuProxy: [
        {
          title: "Get the menu from your server",
          description: `${MENU_PROXY} Add it above app.listen.`,
          codes: [
            {
              label: "server.mjs",
              code: (baseUrl) => `app.get("/api/menu", async (req, res) => {
  const { locationId = "" } = req.query;

  console.log("GET /api/business/menu");
  const response = await fetch("${baseUrl}/api/business/menu", {
    headers: {
      Authorization: \`Bearer \${process.env.${BP_API_KEY_NAME}}\`,
      "x-location-id": locationId,
    },
  });

  res.status(response.status).json(await response.json());
});`,
              typescript: {
                label: "server.mts",
                code: (
                  baseUrl,
                ) => `app.get("/api/menu", async (req: Request, res: Response) => {
  const locationId = String(req.query.locationId ?? "");

  console.log("GET /api/business/menu");
  const response = await fetch("${baseUrl}/api/business/menu", {
    headers: {
      Authorization: \`Bearer \${process.env.${BP_API_KEY_NAME}}\`,
      "x-location-id": locationId,
    },
  });

  res.status(response.status).json(await response.json());
});`,
              },
            },
          ],
        },
      ],
      caching: [
        {
          title: "Install lru-cache",
          description:
            "Express doesn't cache the calls you make to our API, so add a package that does.",
          codes: [
            {
              label: "Terminal",
              code: () => ({
                npm: `npm install lru-cache`,
                pnpm: `pnpm add lru-cache`,
                yarn: `yarn add lru-cache`,
                bun: `bun add lru-cache`,
              }),
            },
          ],
        },
        {
          title: "Create a cache",
          description:
            "Add this above your proxies. It keeps each response for 10 seconds, and never more than 100 of them.",
          codes: [
            {
              label: "server.mjs",
              code: () => `import { LRUCache } from "lru-cache";

const cache = new LRUCache({ max: 100, ttl: 10_000 }); // 10 seconds`,
              typescript: {
                label: "server.mts",
                code: () => `import { LRUCache } from "lru-cache";

const cache = new LRUCache<string, object>({ max: 100, ttl: 10_000 }); // 10 seconds`,
              },
            },
          ],
        },
        {
          title: "Use it in your proxies",
          description:
            "Replace both proxies with these. They answer from the cache when they can, so your site loads faster and makes fewer calls. Refresh your page a few times: the terminal only prints a line when the cache is empty. Each response has its own key, and the menu's key has the location ID, so every location keeps its own menu.",
          codes: [
            {
              label: "server.mjs",
              code: (
                baseUrl,
              ) => `app.get("/api/locations", async (req, res) => {
  const key = "locations";

  if (cache.has(key)) return res.json(cache.get(key));

  console.log("GET /api/business/locations");
  const response = await fetch("${baseUrl}/api/business/locations", {
    headers: { Authorization: \`Bearer \${process.env.${BP_API_KEY_NAME}}\` },
  });

  const locations = await response.json();
  if (response.ok) cache.set(key, locations); // errors are not cached

  res.status(response.status).json(locations);
});

app.get("/api/menu", async (req, res) => {
  const { locationId = "" } = req.query;
  const key = \`menu \${locationId}\`;

  if (cache.has(key)) return res.json(cache.get(key));

  console.log("GET /api/business/menu");
  const response = await fetch("${baseUrl}/api/business/menu", {
    headers: {
      Authorization: \`Bearer \${process.env.${BP_API_KEY_NAME}}\`,
      "x-location-id": locationId,
    },
  });

  const menu = await response.json();
  if (response.ok) cache.set(key, menu); // errors are not cached

  res.status(response.status).json(menu);
});`,
              typescript: {
                label: "server.mts",
                code: (
                  baseUrl,
                ) => `app.get("/api/locations", async (req: Request, res: Response) => {
  const key = "locations";

  if (cache.has(key)) return res.json(cache.get(key));

  console.log("GET /api/business/locations");
  const response = await fetch("${baseUrl}/api/business/locations", {
    headers: { Authorization: \`Bearer \${process.env.${BP_API_KEY_NAME}}\` },
  });

  const locations: object = await response.json();
  if (response.ok) cache.set(key, locations); // errors are not cached

  res.status(response.status).json(locations);
});

app.get("/api/menu", async (req: Request, res: Response) => {
  const locationId = String(req.query.locationId ?? "");
  const key = \`menu \${locationId}\`;

  if (cache.has(key)) return res.json(cache.get(key));

  console.log("GET /api/business/menu");
  const response = await fetch("${baseUrl}/api/business/menu", {
    headers: {
      Authorization: \`Bearer \${process.env.${BP_API_KEY_NAME}}\`,
      "x-location-id": locationId,
    },
  });

  const menu: object = await response.json();
  if (response.ok) cache.set(key, menu); // errors are not cached

  res.status(response.status).json(menu);
});`,
              },
            },
          ],
        },
      ],
      cacheUpdates: [CACHE_UPDATES],
      webhookCache: [
        {
          title: "Cache for longer",
          description:
            "Replace your cache line from the Caching guide with this. It now caches for 5 minutes, because the webhook clears it sooner. Don't remove the time limit: it covers a message that never arrives.",
          codes: [
            {
              label: "server.mjs",
              code: () =>
                `const cache = new LRUCache({ max: 100, ttl: 300_000 }); // 5 minutes`,
              typescript: {
                label: "server.mts",
                code: () =>
                  `const cache = new LRUCache<string, object>({ max: 100, ttl: 300_000 }); // 5 minutes`,
              },
            },
          ],
        },
      ],
      webhookRoute: [
        {
          title: "Add the check",
          description:
            "Add this above your proxies. It refuses messages that aren't from us, were changed, or are older than 5 minutes.",
          codes: [
            {
              label: "server.mjs",
              code: () => `import { createHmac, timingSafeEqual } from "node:crypto";

function isFromPlatform(body, timestamp, signatures) {
  const isRecent = Math.abs(Date.now() / 1000 - Number(timestamp)) < 300;
  if (!isRecent || !signatures) return false;

  const expected = createHmac("sha256", process.env.${WEBHOOK_SECRET_NAME})
    .update(\`\${timestamp}.\${body}\`)
    .digest();

  // There are two signatures for a day after the secret is replaced.
  return signatures.split(",").some((signature) => {
    const received = Buffer.from(signature, "hex");

    return (
      received.length === expected.length && timingSafeEqual(received, expected)
    );
  });
}`,
              typescript: {
                label: "server.mts",
                code: () => `import { createHmac, timingSafeEqual } from "node:crypto";

function isFromPlatform(body: string, timestamp?: string, signatures?: string) {
  const isRecent = Math.abs(Date.now() / 1000 - Number(timestamp)) < 300;
  if (!isRecent || !signatures) return false;

  const expected = createHmac("sha256", process.env.${WEBHOOK_SECRET_NAME}!)
    .update(\`\${timestamp}.\${body}\`)
    .digest();

  // There are two signatures for a day after the secret is replaced.
  return signatures.split(",").some((signature) => {
    const received = Buffer.from(signature, "hex");

    return (
      received.length === expected.length && timingSafeEqual(received, expected)
    );
  });
}`,
              },
            },
          ],
        },
        {
          title: "Receive the message",
          description:
            'Add a route at the address you entered in "Create a webhook", above app.listen. It checks the message, then clears the cache. If your server uses express.json(), put this route above it.',
          codes: [
            {
              label: "server.mjs",
              code: () => `app.post(
  "/api/webhook",
  express.text({ type: "application/json" }), // keeps the message exactly as we sent it
  (req, res) => {
    const timestamp = req.get("x-webhook-timestamp");
    const signatures = req.get("x-webhook-signature");

    if (!isFromPlatform(req.body, timestamp, signatures)) {
      return res.status(401).send("Invalid signature");
    }

    cache.clear();
    res.send("OK");
  },
);`,
              typescript: {
                label: "server.mts",
                code: () => `app.post(
  "/api/webhook",
  express.text({ type: "application/json" }), // keeps the message exactly as we sent it
  (req: Request, res: Response) => {
    const timestamp = req.get("x-webhook-timestamp");
    const signatures = req.get("x-webhook-signature");

    if (!isFromPlatform(req.body, timestamp, signatures)) {
      return res.status(401).send("Invalid signature");
    }

    cache.clear();
    res.send("OK");
  },
);`,
              },
            },
          ],
        },
      ],
    },
  },

  flask: {
    label: "Flask",
    icon: FlaskLogo,
    language: "Python",
    port: 5001,
    steps: {
      create: [
        createPythonServer("3.10"),
        {
          title: "Install the packages",
          description:
            "Flask runs your server, requests calls our API, and python-dotenv lets Flask read your .env file.",
          codes: [
            {
              label: "Terminal",
              code: () => `pip install flask requests python-dotenv`,
            },
          ],
        },
      ],
      server: [
        {
          title: SERVER_TITLE,
          description: `${PROXY} ${RUN}`,
          codes: [
            {
              label: "app.py",
              code: (baseUrl) =>
                flaskServer("app = Flask(__name__)", flaskLocations(baseUrl)),
            },
            { label: "Terminal", code: () => `flask run --port 5001` },
          ],
        },
      ],
      servePage: [
        {
          title: "Serve your page",
          description: `${PAGE_FOLDER} Your server sends them to the browser.`,
          codes: [
            STARTER_PAGE,
            {
              label: "app.py",
              code: () =>
                flaskServer(
                  `app = Flask(__name__, static_folder="public", static_url_path="")`,
                  `@app.get("/")
def get_page():
    return app.send_static_file("index.html")`,
                ),
            },
          ],
        },
        {
          title: LOCATIONS_TITLE,
          description: `${PROXY} Add it at the bottom of the file. ${RUN} Your page is then at http://localhost:5001.`,
          codes: [
            { label: "app.py", code: flaskLocations },
            { label: "Terminal", code: () => `flask run --port 5001` },
          ],
        },
      ],
      menuProxy: [
        {
          title: "Get the menu from your server",
          description: MENU_PROXY,
          codes: [
            {
              label: "app.py",
              code: (baseUrl) => `@app.get("/api/menu")
def get_menu():
    response = requests.get(
        "${baseUrl}/api/business/menu",
        headers={
            "Authorization": f"Bearer {os.environ['${BP_API_KEY_NAME}']}",
            "x-location-id": request.args.get("locationId"),
        },
    )

    return response.json(), response.status_code`,
            },
          ],
        },
      ],
      caching: cacheRequests("app.py", 'request.args.get("locationId")'),
      cacheUpdates: [CACHE_UPDATES],
      webhookCache: [cacheRequestsLonger("app.py")],
      webhookRoute: [
        addPythonCheck("app.py"),
        {
          title: "Receive the message",
          description:
            'Add a route at the address you entered in "Create a webhook", below your proxies. It checks the message, then clears the cache.',
          codes: [
            {
              label: "app.py",
              code: () => `@app.post("/api/webhook")
def receive_webhook():
    timestamp = request.headers.get("X-Webhook-Timestamp", "")
    signatures = request.headers.get("X-Webhook-Signature", "")

    if not is_from_platform(request.get_data(), timestamp, signatures):
        return "Invalid signature", 401

    session.cache.clear()

    return "OK"`,
            },
          ],
        },
      ],
    },
  },

  fastapi: {
    label: "FastAPI",
    icon: FastApiLogo,
    language: "Python",
    port: 8000,
    steps: {
      create: [
        createPythonServer("3.11"),
        {
          title: "Install the packages",
          description:
            "FastAPI runs your server, requests calls our API, and python-dotenv reads your .env file.",
          codes: [
            {
              label: "Terminal",
              code: () =>
                `pip install "fastapi[standard]" requests python-dotenv`,
            },
          ],
        },
      ],
      server: [
        {
          title: SERVER_TITLE,
          description: `${PROXY} ${RUN}`,
          codes: [
            {
              label: "main.py",
              code: (baseUrl) => `${FASTAPI_IMPORTS}

load_dotenv()
app = FastAPI()


${fastApiLocations(baseUrl)}`,
            },
            { label: "Terminal", code: () => `fastapi dev main.py` },
          ],
        },
      ],
      servePage: [
        {
          title: "Serve your page",
          description: `${PAGE_FOLDER} Your server sends them to the browser. Keep app.mount at the very bottom, and add everything else above it.`,
          codes: [
            STARTER_PAGE,
            {
              label: "main.py",
              code: () => `${FASTAPI_IMPORTS}
from fastapi.staticfiles import StaticFiles

load_dotenv()
app = FastAPI()


app.mount("/", StaticFiles(directory="public", html=True))  # always last`,
            },
          ],
        },
        {
          title: LOCATIONS_TITLE,
          description: `${PROXY} Add it above app.mount. ${RUN} Your page is then at http://localhost:8000.`,
          codes: [
            { label: "main.py", code: fastApiLocations },
            { label: "Terminal", code: () => `fastapi dev main.py` },
          ],
        },
      ],
      menuProxy: [
        {
          title: "Get the menu from your server",
          description: MENU_PROXY,
          codes: [
            {
              label: "main.py",
              code: (baseUrl) => `@app.get("/api/menu")
def get_menu(locationId: str):
    response = requests.get(
        "${baseUrl}/api/business/menu",
        headers={
            "Authorization": f"Bearer {os.environ['${BP_API_KEY_NAME}']}",
            "x-location-id": locationId,
        },
    )

    return JSONResponse(response.json(), response.status_code)`,
            },
          ],
        },
      ],
      caching: cacheRequests("main.py", "locationId"),
      cacheUpdates: [CACHE_UPDATES],
      webhookCache: [cacheRequestsLonger("main.py")],
      webhookRoute: [
        addPythonCheck("main.py"),
        {
          title: "Receive the message",
          description:
            'Add a route at the address you entered in "Create a webhook", below your proxies. It checks the message, then clears the cache.',
          codes: [
            {
              label: "main.py",
              code: () => `from fastapi import Request, Response


@app.post("/api/webhook")
async def receive_webhook(request: Request):
    timestamp = request.headers.get("X-Webhook-Timestamp", "")
    signatures = request.headers.get("X-Webhook-Signature", "")

    if not is_from_platform(await request.body(), timestamp, signatures):
        return Response("Invalid signature", 401)

    session.cache.clear()

    return Response("OK")`,
            },
          ],
        },
      ],
    },
  },

  django: {
    label: "Django",
    icon: DjangoLogo,
    language: "Python",
    port: 8000,
    steps: {
      create: [
        createPythonServer("3.12"),
        {
          title: "Install the packages",
          description:
            "Django runs your server, requests calls our API, and python-dotenv reads your .env file. The last line creates a project named mysite. Skip it if you already have one, and use its name in the next steps.",
          codes: [
            {
              label: "Terminal",
              code: () => `pip install django requests python-dotenv
django-admin startproject mysite .`,
            },
          ],
        },
      ],
      server: djangoLocations(SERVER_TITLE),
      servePage: [
        {
          title: "Serve your page",
          description: `${PAGE_FOLDER} Install whitenoise, which sends them to the browser, and add the settings below at the bottom of your file. Your page is at http://localhost:8000 once your server runs.`,
          codes: [
            STARTER_PAGE,
            { label: "Terminal", code: () => `pip install whitenoise` },
            {
              label: "mysite/settings.py",
              code: () => `MIDDLEWARE.insert(1, "whitenoise.middleware.WhiteNoiseMiddleware")
WHITENOISE_ROOT = BASE_DIR / "public"
WHITENOISE_INDEX_FILE = True`,
            },
          ],
        },
        ...djangoLocations(LOCATIONS_TITLE),
      ],
      menuProxy: [
        {
          title: "Get the menu from your server",
          description: `${MENU_PROXY} Then add its address to urlpatterns.`,
          codes: [
            {
              label: "mysite/views.py",
              code: (baseUrl) => `def get_menu(request):
    response = requests.get(
        "${baseUrl}/api/business/menu",
        headers={
            "Authorization": f"Bearer {os.environ['${BP_API_KEY_NAME}']}",
            "x-location-id": request.GET.get("locationId"),
        },
    )

    return JsonResponse(response.json(), status=response.status_code, safe=False)`,
            },
            {
              label: "mysite/urls.py",
              code: () => `path("api/menu", views.get_menu),`,
            },
          ],
        },
      ],
      caching: cacheRequests(
        "mysite/views.py",
        'request.GET.get("locationId")',
      ),
      cacheUpdates: [CACHE_UPDATES],
      webhookCache: [cacheRequestsLonger("mysite/views.py")],
      webhookRoute: [
        addPythonCheck("mysite/views.py"),
        {
          title: "Receive the message",
          description:
            'Add this below your proxies, then add its address to urlpatterns. Use the address you entered in "Create a webhook". It checks the message, then clears the cache. Django blocks messages from other sites by default, and csrf_exempt lets ours in.',
          codes: [
            {
              label: "mysite/views.py",
              code: () => `from django.http import HttpResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST


@csrf_exempt
@require_POST
def receive_webhook(request):
    timestamp = request.headers.get("X-Webhook-Timestamp", "")
    signatures = request.headers.get("X-Webhook-Signature", "")

    if not is_from_platform(request.body, timestamp, signatures):
        return HttpResponse("Invalid signature", status=401)

    session.cache.clear()

    return HttpResponse("OK")`,
            },
            {
              label: "mysite/urls.py",
              code: () => `path("api/webhook", views.receive_webhook),`,
            },
          ],
        },
      ],
    },
  },

  spring: {
    label: "Spring Boot",
    icon: SpringLogo,
    language: "Java",
    port: 8080,
    steps: {
      create: [
        {
          title: "Create your server",
          description: `You need Java 17 or newer. Open this link, select Generate, and unzip the file. You get a folder named server, and your .env file goes in it. ${SKIP_SERVER}`,
          codes: [
            {
              label: "Browser",
              code: () =>
                `https://start.spring.io/#!type=maven-project&language=java&javaVersion=17&groupId=com.example&artifactId=server&name=server&packageName=com.example.server&dependencies=web`,
            },
          ],
        },
      ],
      server: springLocations(SERVER_TITLE),
      servePage: [
        {
          title: "Serve your page",
          description:
            "Put your HTML and JavaScript files in src/main/resources/static. Spring Boot sends them to the browser by itself. Your page is at http://localhost:8080 once your server runs.",
          codes: [STARTER_PAGE],
        },
        ...springLocations(LOCATIONS_TITLE),
      ],
      menuProxy: [
        {
          title: "Get the menu from your server",
          description: `${MENU_PROXY} Add it inside BusinessController, below getLocations.`,
          codes: [
            {
              label: "BusinessController.java",
              code: () => `@GetMapping("/api/menu")
public ResponseEntity<String> getMenu(@RequestParam String locationId) {
  System.out.println("GET /api/business/menu");
  return api.get()
      .uri("/api/business/menu")
      .header("x-location-id", locationId)
      .exchange((request, response) -> ResponseEntity
          .status(response.getStatusCode())
          .contentType(MediaType.APPLICATION_JSON)
          .body(response.bodyTo(String.class)));
}`,
            },
          ],
        },
      ],
      caching: [
        {
          title: "Add the cache packages",
          description:
            "Add these inside dependencies. Spring Boot does the caching, and Caffeine makes each response expire.",
          codes: [
            {
              label: "pom.xml",
              code: () => `<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-cache</artifactId>
</dependency>
<dependency>
  <groupId>com.github.ben-manes.caffeine</groupId>
  <artifactId>caffeine</artifactId>
</dependency>`,
            },
          ],
        },
        {
          title: "Set how long to cache",
          description:
            "This keeps each response for 10 seconds, and never more than 100 of them.",
          codes: [
            {
              label: "src/main/resources/application.properties",
              code: () =>
                `spring.cache.caffeine.spec=maximumSize=100,expireAfterWrite=10s`,
            },
          ],
        },
        {
          title: "Cache the menu",
          description:
            "Replace the first two lines of getMenu with these, then turn caching on in your Application class. Every location keeps its own menu, and errors are not cached. Refresh your page a few times: the terminal only prints a line when the cache is empty. You can add @Cacheable to your other proxies too, each with its own name.",
          codes: [
            {
              label: "BusinessController.java",
              code: () => `// At the top of the file
import org.springframework.cache.annotation.Cacheable;

// Above getMenu
@Cacheable(cacheNames = "menu", unless = "#result.statusCode.isError()")
@GetMapping("/api/menu")
public ResponseEntity<String> getMenu(@RequestParam String locationId) {`,
            },
            {
              label: "Your Application class",
              code: () => `import org.springframework.cache.annotation.EnableCaching;

@EnableCaching
@SpringBootApplication`,
            },
          ],
        },
      ],
      cacheUpdates: [CACHE_UPDATES],
      webhookCache: [
        {
          title: "Cache for longer",
          description:
            "Replace your cache line from the Caching guide with this. It now caches for 5 minutes, because the webhook clears it sooner. Don't remove the time limit: it covers a message that never arrives.",
          codes: [
            {
              label: "src/main/resources/application.properties",
              code: () =>
                `spring.cache.caffeine.spec=maximumSize=100,expireAfterWrite=5m`,
            },
          ],
        },
      ],
      webhookRoute: [
        {
          title: "Receive the message",
          description:
            'Put this file next to BusinessController, with the same package line at the top. The address in @PostMapping must match the one you entered in "Create a webhook". It refuses messages that aren\'t from us, were changed, or are older than 5 minutes, then clears the cache.',
          codes: [
            {
              label: "WebhookController.java",
              code: () => `package com.example.server;

import java.security.MessageDigest;
import java.util.HexFormat;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.CacheManager;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class WebhookController {
  private final String secret;
  private final CacheManager caches;

  public WebhookController(@Value("\${${WEBHOOK_SECRET_NAME}}") String secret, CacheManager caches) {
    this.secret = secret;
    this.caches = caches;
  }

  @PostMapping("/api/webhook")
  public ResponseEntity<String> receiveWebhook(
      @RequestBody byte[] body,
      @RequestHeader("X-Webhook-Timestamp") long timestamp,
      @RequestHeader("X-Webhook-Signature") String signatures) throws Exception {
    if (!isFromPlatform(body, timestamp, signatures)) {
      return ResponseEntity.status(401).body("Invalid signature");
    }

    caches.getCacheNames().forEach(name -> caches.getCache(name).clear());

    return ResponseEntity.ok("OK");
  }

  private boolean isFromPlatform(byte[] body, long timestamp, String signatures) throws Exception {
    if (Math.abs(System.currentTimeMillis() / 1000 - timestamp) > 300) return false;

    Mac mac = Mac.getInstance("HmacSHA256");
    mac.init(new SecretKeySpec(secret.getBytes(), "HmacSHA256"));
    mac.update((timestamp + ".").getBytes());
    byte[] expected = HexFormat.of().formatHex(mac.doFinal(body)).getBytes();

    // There are two signatures for a day after the secret is replaced.
    for (String signature : signatures.split(",")) {
      if (MessageDigest.isEqual(expected, signature.getBytes())) return true;
    }

    return false;
  }
}`,
            },
          ],
        },
      ],
    },
  },

  aspnet: {
    label: "ASP.NET Core",
    icon: CSharpLogo,
    language: "C#",
    port: 5001,
    steps: {
      create: [
        {
          title: "Create your server",
          description: `You need the .NET 10 SDK or newer. This makes an empty project in a folder named server. Your .env file goes in this folder. ${SKIP_SERVER}`,
          codes: [
            {
              label: "Terminal",
              code: () => `dotnet new web -o server\ncd server`,
            },
          ],
        },
        {
          title: "Install the package",
          description: "DotNetEnv reads your .env file.",
          codes: [
            {
              label: "Terminal",
              code: () => `dotnet add package DotNetEnv`,
            },
          ],
        },
      ],
      server: [
        {
          title: SERVER_TITLE,
          description: `${PROXY} ${REPLACE_FILE} ${RUN}`,
          codes: [
            {
              label: "Program.cs",
              code: (baseUrl) => aspnetServer(baseUrl, ASPNET_LOCATIONS),
            },
            {
              label: "Terminal",
              code: () => `dotnet run --urls http://localhost:5001`,
            },
          ],
        },
      ],
      servePage: [
        {
          title: "Serve your page",
          description: `Put your HTML and JavaScript files in a folder named wwwroot, inside your server's folder. Your server sends them to the browser. For Program.cs, replace everything in the file with the code below.`,
          codes: [
            STARTER_PAGE,
            {
              label: "Program.cs",
              code: (baseUrl) =>
                aspnetServer(baseUrl, "app.UseFileServer(); // your page"),
            },
          ],
        },
        {
          title: LOCATIONS_TITLE,
          description: `${PROXY} Add it above app.Run(). ${RUN} Your page is then at http://localhost:5001.`,
          codes: [
            { label: "Program.cs", code: () => ASPNET_LOCATIONS },
            {
              label: "Terminal",
              code: () => `dotnet run --urls http://localhost:5001`,
            },
          ],
        },
      ],
      menuProxy: [
        {
          title: "Get the menu from your server",
          description: `${MENU_PROXY} Add it above app.Run().`,
          codes: [
            {
              label: "Program.cs",
              code: () => `app.MapGet("/api/menu", async (string locationId, IHttpClientFactory clients) =>
{
    var request = new HttpRequestMessage(HttpMethod.Get, "/api/business/menu");
    request.Headers.TryAddWithoutValidation("x-location-id", locationId);

    var response = await clients.CreateClient("platform").SendAsync(request);
    var body = await response.Content.ReadAsStringAsync();

    return Results.Content(body, "application/json", statusCode: (int)response.StatusCode);
});`,
            },
          ],
        },
      ],
      caching: [
        {
          title: "Turn on the output cache",
          description:
            "ASP.NET Core has a cache built in. Add the first line above var app, and the second one below it.",
          codes: [
            {
              label: "Program.cs",
              code: () => `builder.Services.AddOutputCache();

app.UseOutputCache();`,
            },
          ],
        },
        {
          title: "Cache the menu",
          description: `Replace the }); at the end of your menu proxy with this. ${CACHE} Every location keeps its own menu, and errors are not cached. You can do the same with your other proxies.`,
          codes: [
            {
              label: "Program.cs",
              code: () => `}).CacheOutput(policy => policy
    .Expire(TimeSpan.FromSeconds(10))
    .SetVaryByQuery("locationId"));`,
            },
          ],
        },
      ],
      cacheUpdates: [CACHE_UPDATES],
      webhookCache: [
        {
          title: "Cache for longer and add a tag",
          description:
            "Replace the end of your menu proxy with this. The tag is a name your site uses to clear the cached responses. If you cached your other proxies, do the same there. It now caches for 5 minutes, because the webhook clears it sooner. Don't remove the time limit: it covers a message that never arrives.",
          codes: [
            {
              label: "Program.cs",
              code: () => `}).CacheOutput(policy => policy
    .Expire(TimeSpan.FromMinutes(5))
    .SetVaryByQuery("locationId")
    .Tag("business-platform"));`,
            },
          ],
        },
      ],
      webhookRoute: [
        {
          title: "Add the check",
          description:
            "Add the first three lines at the top of the file, and the rest above app.Run(). It refuses messages that aren't from us, were changed, or are older than 5 minutes.",
          codes: [
            {
              label: "Program.cs",
              code: () => `using System.Security.Cryptography;
using System.Text;
using Microsoft.AspNetCore.OutputCaching;

bool IsFromPlatform(string body, string timestamp, string signatures)
{
    var now = DateTimeOffset.UtcNow.ToUnixTimeSeconds();
    if (!long.TryParse(timestamp, out var sentAt) || Math.Abs(now - sentAt) > 300) return false;

    var secret = Encoding.UTF8.GetBytes(app.Configuration["${WEBHOOK_SECRET_NAME}"]!);
    var hash = HMACSHA256.HashData(secret, Encoding.UTF8.GetBytes($"{timestamp}.{body}"));
    var expected = Encoding.UTF8.GetBytes(Convert.ToHexStringLower(hash));

    // There are two signatures for a day after the secret is replaced.
    return signatures.Split(',').Any(signature =>
        CryptographicOperations.FixedTimeEquals(expected, Encoding.UTF8.GetBytes(signature)));
}`,
            },
          ],
        },
        {
          title: "Receive the message",
          description:
            'Add a route at the address you entered in "Create a webhook", above app.Run(). It checks the message, then clears every cached response with that tag.',
          codes: [
            {
              label: "Program.cs",
              code: () => `app.MapPost("/api/webhook", async (HttpRequest request, IOutputCacheStore cache) =>
{
    var body = await new StreamReader(request.Body).ReadToEndAsync();
    var timestamp = request.Headers["X-Webhook-Timestamp"].ToString();
    var signatures = request.Headers["X-Webhook-Signature"].ToString();

    if (!IsFromPlatform(body, timestamp, signatures))
    {
        return Results.Text("Invalid signature", statusCode: 401);
    }

    await cache.EvictByTagAsync("business-platform", default);

    return Results.Ok();
});`,
            },
          ],
        },
      ],
    },
  },

  laravel: {
    label: "Laravel",
    icon: LaravelLogo,
    language: "PHP",
    port: 8000,
    steps: {
      create: [
        {
          title: "Create your server",
          description: `You need PHP 8.3 or newer and Composer. This makes a Laravel project in a folder named server. It comes with a .env file, so add your key there. ${SKIP_SERVER}`,
          codes: [
            {
              label: "Terminal",
              code: () =>
                `composer create-project laravel/laravel server\ncd server`,
            },
          ],
        },
      ],
      server: [
        LARAVEL_CONFIG,
        {
          title: SERVER_TITLE,
          description: `${PROXY} ${REPLACE_FILE} ${RUN}`,
          codes: [
            {
              label: "routes/web.php",
              code: (baseUrl) => laravelRoutes(laravelLocations(baseUrl)),
            },
            { label: "Terminal", code: () => `php artisan serve` },
          ],
        },
      ],
      servePage: [
        {
          title: "Serve your page",
          description: `Put your HTML and JavaScript files in the public folder, and keep the files that are already there. For web.php, replace everything in the file with the code below.`,
          codes: [
            STARTER_PAGE,
            {
              label: "routes/web.php",
              code: () =>
                laravelRoutes(
                  `Route::get('/', fn () => response()->file(public_path('index.html')));`,
                ),
            },
          ],
        },
        LARAVEL_CONFIG,
        {
          title: LOCATIONS_TITLE,
          description: `${PROXY} Add it at the bottom of the file. ${RUN} Your page is then at http://localhost:8000.`,
          codes: [
            { label: "routes/web.php", code: laravelLocations },
            { label: "Terminal", code: () => `php artisan serve` },
          ],
        },
      ],
      menuProxy: [
        {
          title: "Get the menu from your server",
          description: MENU_PROXY,
          codes: [
            {
              label: "routes/web.php",
              code: (
                baseUrl,
              ) => `Route::get('/api/menu', function (Request $request) {
    $response = Http::withToken(config('services.business_platform.key'))
        ->withHeaders(['x-location-id' => $request->query('locationId', '')])
        ->get('${baseUrl}/api/business/menu');

    return response($response->body(), $response->status())
        ->header('Content-Type', 'application/json');
});`,
            },
          ],
        },
      ],
      caching: [
        {
          title: "Cache the menu for 10 seconds",
          description:
            "Laravel has a cache built in. Replace your menu proxy with this one. It answers from the cache when it can, so your site loads faster and makes fewer calls. The location ID is part of the key, so every location keeps its own menu. You can do the same in your other proxies. Give each one its own key, like socials.",
          codes: [
            {
              label: "routes/web.php",
              code: (
                baseUrl,
              ) => `use Illuminate\\Support\\Facades\\Cache; // at the top of the file

Route::get('/api/menu', function (Request $request) {
    $locationId = $request->query('locationId', '');
    $key = 'menu ' . $locationId;

    $menu = Cache::get($key);
    $status = 200;

    if (! $menu) {
        $response = Http::withToken(config('services.business_platform.key'))
            ->withHeaders(['x-location-id' => $locationId])
            ->get('${baseUrl}/api/business/menu');

        $menu = $response->body();
        $status = $response->status();

        if ($response->ok()) {
            Cache::put($key, $menu, 10); // seconds, errors are not cached
        }
    }

    return response($menu, $status)->header('Content-Type', 'application/json');
});`,
            },
          ],
        },
      ],
      cacheUpdates: [CACHE_UPDATES],
      webhookCache: [
        {
          title: "Cache for longer",
          description:
            "In your menu proxy, change 10 to 300 in the line that saves the menu. Do the same in any other proxy you cached. It now caches for 5 minutes, because the webhook clears it sooner. Don't remove the time limit: it covers a message that never arrives.",
          codes: [
            {
              label: "routes/web.php",
              code: () =>
                `if ($response->ok()) {
    Cache::put($key, $menu, 300); // 5 minutes
}`,
            },
          ],
        },
      ],
      webhookRoute: [
        {
          title: "Add the secret to the config",
          description:
            "Replace what you added to your services config with this.",
          codes: [
            {
              label: "config/services.php",
              code: () => `'business_platform' => [
    'key' => env('${BP_API_KEY_NAME}'),
    'webhook_secret' => env('${WEBHOOK_SECRET_NAME}'),
],`,
            },
          ],
        },
        {
          title: "Receive the message",
          description:
            'Add a route at the address you entered in "Create a webhook". It refuses messages that aren\'t from us, were changed, or are older than 5 minutes, then clears your whole Laravel cache. Laravel blocks messages from other sites by default, and the last line lets ours in.',
          codes: [
            {
              label: "routes/web.php",
              code: () => `Route::post('/api/webhook', function (Request $request) {
    $timestamp = $request->header('X-Webhook-Timestamp', '');
    $signatures = explode(',', $request->header('X-Webhook-Signature', ''));

    $secret = config('services.business_platform.webhook_secret');
    abort_unless($secret, 500, 'WEBHOOK_SECRET is missing');

    $expected = hash_hmac('sha256', $timestamp . '.' . $request->getContent(), $secret);

    // There are two signatures for a day after the secret is replaced.
    $isSigned = collect($signatures)->contains(fn ($signature) => hash_equals($expected, $signature));
    $isRecent = abs(time() - (int) $timestamp) < 300;

    if (! $isSigned || ! $isRecent) {
        return response('Invalid signature', 401);
    }

    Cache::flush();

    return response('OK');
})->withoutMiddleware('web');`,
            },
          ],
        },
      ],
    },
  },
};
