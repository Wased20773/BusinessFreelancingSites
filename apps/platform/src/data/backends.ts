import type { StaticImageData } from "next/image";
import CSharpLogo from "@/components/icons/csharp.svg";
import DjangoLogo from "@/components/icons/django.svg";
import ExpressLogo from "@/components/icons/express.svg";
import FastApiLogo from "@/components/icons/fastapi.svg";
import FlaskLogo from "@/components/icons/flask.svg";
import LaravelLogo from "@/components/icons/laravel.svg";
import NextLogo from "@/components/icons/nextdotjs.svg";
import SpringLogo from "@/components/icons/springboot.svg";
import { BP_API_KEY_NAME, type GuideCode, type GuideStep } from "./guides";

// The spots every backend fills in the guides.
export type BackendSlot =
  "create" | "server" | "servePage" | "menuProxy" | "caching" | "cacheUpdates";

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
const SKIP_SERVER = "Skip this step if you already have one.";
const PROXY =
  "Create a proxy: a route on your own server that calls our API with your key. Your site calls the proxy, so visitors never see the key.";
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
    "A change made in the dashboard shows on your site after your cached response expires. If you don't see it right away, wait a few seconds and refresh.",
};

// Flask, FastAPI and Django start from the same folder.
function createPythonServer(version: string): GuideStep {
  return {
    title: "Create your server",
    description: `You need Python ${version} or newer. This makes a folder named server with a virtual environment, which keeps its packages apart from your other projects. Your .env file goes in this folder. If Windows blocks the last line, run Set-ExecutionPolicy RemoteSigned -Scope CurrentUser and try it again. ${SKIP_SERVER}`,
    codes: [
      {
        label: "Terminal (Windows)",
        code: () => `mkdir server
cd server
python -m venv venv
venv\\Scripts\\activate`,
      },
      {
        label: "Terminal (macOS / Linux)",
        code: () => `mkdir server
cd server
python3 -m venv venv
source venv/bin/activate`,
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

export const backends: Record<string, Backend> = {
  nextjs: {
    label: "Next.js",
    icon: NextLogo,
    language: "JavaScript / TypeScript",
    steps: {
      create: [],
      server: [
        {
          title: "Set up your server",
          description: PROXY,
          codes: [
            {
              label: "app/api/locations/route.js",
              code: (baseUrl) => `export async function GET() {
  const response = await fetch("${baseUrl}/api/business/locations", {
    headers: {
      Authorization: \`Bearer \${process.env.${BP_API_KEY_NAME}}\`,
    },
  });

  return Response.json(await response.json(), { status: response.status });
}`,
            },
          ],
        },
      ],
      servePage: [],
      menuProxy: [
        {
          title: "Get the menu from your server",
          description: MENU_PROXY,
          codes: [
            {
              label: "app/api/menu/route.js",
              code: (baseUrl) => `export async function GET(request) {
  const locationId = new URL(request.url).searchParams.get("locationId");

  const response = await fetch("${baseUrl}/api/business/menu", {
    headers: {
      Authorization: \`Bearer \${process.env.${BP_API_KEY_NAME}}\`,
      "x-location-id": locationId,
    },
  });

  return Response.json(await response.json(), { status: response.status });
}`,
            },
          ],
        },
      ],
      caching: [
        {
          title: "Cache the menu for 10 seconds",
          description:
            "Add revalidate to the fetch in your menu proxy. Next.js caches the response for that many seconds and reuses it for every visitor, so your site loads faster and makes fewer calls. You can add the same line to your other proxies.",
          codes: [
            {
              label: "app/api/menu/route.js",
              code: (baseUrl) => `export async function GET(request) {
  const locationId = new URL(request.url).searchParams.get("locationId");

  const response = await fetch("${baseUrl}/api/business/menu", {
    headers: {
      Authorization: \`Bearer \${process.env.${BP_API_KEY_NAME}}\`,
      "x-location-id": locationId,
    },
    next: { revalidate: 10 }, // cache the response for 10 seconds
  });

  return Response.json(await response.json(), { status: response.status });
}`,
            },
          ],
        },
      ],
      cacheUpdates: [
        {
          title: "When changes show up",
          description:
            "A change made in the dashboard shows on your site after your cached response expires. The first refresh can still show the old menu. Refresh once more to see the change.",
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
          title: "Set up your server",
          description: `${PROXY} ${RUN} ${LOGS} Keep the dotenv line at the top: it reads your key from .env, and without it every call gives a 401.`,
          codes: [
            {
              label: "server.mjs",
              code: (
                baseUrl,
                port,
              ) => `import "dotenv/config"; // reads your .env file
import express from "express";

const app = express();

app.get("/api/locations", async (req, res) => {
  console.log("GET /api/business/locations"); // each call to our API
  const response = await fetch("${baseUrl}/api/business/locations", {
    headers: { Authorization: \`Bearer \${process.env.${BP_API_KEY_NAME}}\` },
  });

  res.status(response.status).json(await response.json());
});

app.listen(${port}, (error) => {
  if (error) throw error;
  console.log("Server running at http://localhost:${port}");
});`,
              typescript: {
                label: "server.mts",
                code: (
                  baseUrl,
                  port,
                ) => `import "dotenv/config"; // reads your .env file
import express, { type Request, type Response } from "express";

const app = express();

app.get("/api/locations", async (req: Request, res: Response) => {
  console.log("GET /api/business/locations"); // each call to our API
  const response = await fetch("${baseUrl}/api/business/locations", {
    headers: { Authorization: \`Bearer \${process.env.${BP_API_KEY_NAME}}\` },
  });

  res.status(response.status).json(await response.json());
});

app.listen(${port}, (error?: Error) => {
  if (error) throw error;
  console.log("Server running at http://localhost:${port}");
});`,
              },
            },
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
              label: "tsconfig.json",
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
          ],
        },
      ],
      servePage: [
        {
          title: "Serve your page",
          description:
            "Put your HTML and JavaScript files in a folder named public, then add this line below const app. Your page is then at http://localhost:4000.",
          codes: [
            STARTER_PAGE,
            {
              label: "server.mjs",
              code: () => `app.use(express.static("public"));`,
              typescript: {
                label: "server.mts",
                code: () => `app.use(express.static("public"));`,
              },
            },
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
          title: "Set up your server",
          description: `${PROXY} ${RUN}`,
          codes: [
            {
              label: "app.py",
              code: (baseUrl) => `import os

import requests
from flask import Flask, request

app = Flask(__name__)


@app.get("/api/locations")
def get_locations():
    response = requests.get(
        "${baseUrl}/api/business/locations",
        headers={"Authorization": f"Bearer {os.environ['${BP_API_KEY_NAME}']}"},
    )

    return response.json(), response.status_code`,
            },
            { label: "Terminal", code: () => `flask run --port 5001` },
          ],
        },
      ],
      servePage: [
        {
          title: "Serve your page",
          description:
            "Put your HTML and JavaScript files in a folder named public, then change the app line to this and add the route below it. Your page is then at http://localhost:5001.",
          codes: [
            STARTER_PAGE,
            {
              label: "app.py",
              code: () => `app = Flask(__name__, static_folder="public", static_url_path="")


@app.get("/")
def get_page():
    return app.send_static_file("index.html")`,
            },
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
          title: "Set up your server",
          description: `${PROXY} ${RUN}`,
          codes: [
            {
              label: "main.py",
              code: (baseUrl) => `import os

import requests
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.responses import JSONResponse

load_dotenv()
app = FastAPI()


@app.get("/api/locations")
def get_locations():
    response = requests.get(
        "${baseUrl}/api/business/locations",
        headers={"Authorization": f"Bearer {os.environ['${BP_API_KEY_NAME}']}"},
    )

    return JSONResponse(response.json(), response.status_code)`,
            },
            { label: "Terminal", code: () => `fastapi dev main.py` },
          ],
        },
      ],
      servePage: [
        {
          title: "Serve your page",
          description:
            "Put your HTML and JavaScript files in a folder named public, then add this at the very bottom of the file, below every proxy. Your page is then at http://localhost:8000.",
          codes: [
            STARTER_PAGE,
            {
              label: "main.py",
              code: () => `from fastapi.staticfiles import StaticFiles

app.mount("/", StaticFiles(directory="public", html=True))`,
            },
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
      server: [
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
          title: "Set up your server",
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
          description: `Add the proxy to your URLs. ${RUN}`,
          codes: [
            {
              label: "mysite/urls.py",
              code: () => `from django.urls import path

from . import views

urlpatterns = [
    path("api/locations", views.get_locations),
]`,
            },
            { label: "Terminal", code: () => `python manage.py runserver` },
          ],
        },
      ],
      servePage: [
        {
          title: "Serve your page",
          description:
            "Install whitenoise, then put your HTML and JavaScript files in a folder named public and add the settings below at the bottom of your file. Your page is then at http://localhost:8000.",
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
      server: [
        {
          title: "Load your env file",
          description: "Add this line, so Spring Boot reads your .env file.",
          codes: [
            {
              label: "src/main/resources/application.properties",
              code: () =>
                `spring.config.import=optional:file:.env[.properties]`,
            },
          ],
        },
        {
          title: "Set up your server",
          description: `${PROXY} Put this file next to your Application class and keep that file's package line at the top. ${RUN} ${LOGS}`,
          codes: [
            {
              label: "BusinessController.java",
              code: (
                baseUrl,
              ) => `import org.springframework.beans.factory.annotation.Value;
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
      ],
      servePage: [
        {
          title: "Serve your page",
          description:
            "Put your HTML and JavaScript files in src/main/resources/static. Spring Boot serves that folder by itself, so your page is at http://localhost:8080.",
          codes: [STARTER_PAGE],
        },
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
          title: "Set up your server",
          description: `${PROXY} ${RUN}`,
          codes: [
            {
              label: "Program.cs",
              code: (baseUrl) => `DotNetEnv.Env.Load();

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddHttpClient("platform", client =>
{
    var apiKey = Environment.GetEnvironmentVariable("${BP_API_KEY_NAME}");
    client.BaseAddress = new Uri("${baseUrl}");
    client.DefaultRequestHeaders.Add("Authorization", $"Bearer {apiKey}");
});

var app = builder.Build();

app.MapGet("/api/locations", async (IHttpClientFactory clients) =>
{
    var response = await clients.CreateClient("platform").GetAsync("/api/business/locations");
    var body = await response.Content.ReadAsStringAsync();

    return Results.Content(body, "application/json", statusCode: (int)response.StatusCode);
});

app.Run();`,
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
          description:
            "Put your HTML and JavaScript files in a folder named wwwroot, then add this line below var app. Your page is then at http://localhost:5001.",
          codes: [
            STARTER_PAGE,
            { label: "Program.cs", code: () => `app.UseFileServer();` },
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
        {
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
        },
        {
          title: "Set up your server",
          description: `${PROXY} ${RUN}`,
          codes: [
            {
              label: "routes/web.php",
              code: (baseUrl) => `<?php

use Illuminate\\Http\\Request;
use Illuminate\\Support\\Facades\\Http;
use Illuminate\\Support\\Facades\\Route;

Route::get('/api/locations', function () {
    $response = Http::withToken(config('services.business_platform.key'))
        ->get('${baseUrl}/api/business/locations');

    return response($response->body(), $response->status())
        ->header('Content-Type', 'application/json');
});`,
            },
            { label: "Terminal", code: () => `php artisan serve` },
          ],
        },
      ],
      servePage: [
        {
          title: "Serve your page",
          description:
            "Put your HTML and JavaScript files in the public folder, then add this route for the home page. Your page is then at http://localhost:8000.",
          codes: [
            STARTER_PAGE,
            {
              label: "routes/web.php",
              code: () =>
                `Route::get('/', fn () => response()->file(public_path('index.html')));`,
            },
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

        if ($response->ok()) Cache::put($key, $menu, 10); // seconds, errors are not cached
    }

    return response($menu, $status)->header('Content-Type', 'application/json');
});`,
            },
          ],
        },
      ],
      cacheUpdates: [CACHE_UPDATES],
    },
  },
};
