import {
  Box,
  FlaskConical,
  Guitar,
  Hash,
  Leaf,
  TrainFront,
  Triangle,
  Zap,
} from "lucide-react";
import type { FrameworkIcon } from "./frontends";
import { BP_API_KEY_NAME, type GuideStep } from "./guides";

// The spots every backend fills in the guides.
export type BackendSlot =
  "server" | "servePage" | "menuProxy" | "caching" | "cacheUpdates";

export type Backend = {
  label: string;
  icon: FrameworkIcon;
  // Groups the backend cards.
  language: string;
  // Empty when it runs together with the frontend, like Next.js.
  port?: number;
  steps: Record<BackendSlot, GuideStep[]>;
};

const PROXY =
  "Create a proxy: a route on your own server that calls our API with your key. Your site calls the proxy, so visitors never see the key.";
const MENU_PROXY =
  "Create a second proxy for the menu. It takes the picked location's ID and sends it to our API as x-location-id.";
const CACHE =
  "It caches each response for 10 seconds and reuses it for every visitor, so your site loads faster and makes fewer calls.";

const CACHE_UPDATES: GuideStep = {
  title: "When changes show up",
  description:
    "A change made in the dashboard shows on your site after your cached response expires. If you don't see it right away, wait a few seconds and refresh.",
};

// Flask, FastAPI and Django all call our API with requests, so they cache the same way.
function cacheRequests(file: string, locationId: string): GuideStep[] {
  return [
    {
      title: "Install requests-cache",
      description:
        "The requests package doesn't cache the calls you make to our API, so add one that does.",
      codeLabel: "Terminal",
      code: () => `pip install requests-cache`,
    },
    {
      title: "Create a cached session",
      description: `Add this above your proxies. ${CACHE} Keep match_headers, or every location would show the same menu.`,
      codeLabel: file,
      code: () => `from requests_cache import CachedSession

session = CachedSession(
    backend="memory",
    expire_after=10,  # seconds
    match_headers=["x-location-id"],  # one copy per location
)`,
    },
    {
      title: "Use it in your proxies",
      description:
        "In each proxy, change requests.get to session.get. Nothing else changes.",
      codeLabel: file,
      code: (baseUrl) => `response = session.get(
    "${baseUrl}/api/business/menu",
    headers={
        "Authorization": f"Bearer {os.environ['${BP_API_KEY_NAME}']}",
        "x-location-id": ${locationId},
    },
)`,
    },
  ];
}

export const backends: Record<string, Backend> = {
  nextjs: {
    label: "Next.js",
    icon: Triangle, // stand-in until we have the logo
    language: "JavaScript / TypeScript",
    steps: {
      server: [
        {
          title: "Set up your server",
          description: PROXY,
          codeLabel: "app/api/locations/route.js",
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
      servePage: [],
      menuProxy: [
        {
          title: "Get the menu from your server",
          description: MENU_PROXY,
          codeLabel: "app/api/menu/route.js",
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
      caching: [
        {
          title: "Cache the menu for 10 seconds",
          description:
            "Add revalidate to the fetch in your menu proxy. Next.js caches the response for that many seconds and reuses it for every visitor, so your site loads faster and makes fewer calls. You can add the same line to your other proxies.",
          codeLabel: "app/api/menu/route.js",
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
      cacheUpdates: [
        {
          title: "When changes show up",
          description:
            "A change made in the dashboard shows on your site after your cached response expires. If you don't see it right away, wait a few seconds and refresh. You may need to refresh twice.",
        },
      ],
    },
  },

  express: {
    label: "Express",
    icon: TrainFront, // stand-in until we have the logo
    language: "JavaScript / TypeScript",
    port: 4000,
    steps: {
      server: [
        {
          title: "Install Express",
          description: "Run this in your server's folder.",
          codeLabel: "Terminal",
          code: () => `npm install express`,
        },
        {
          title: "Set up your server",
          description: `${PROXY} Start it with node --env-file=.env server.mjs, so it can read your .env file.`,
          codeLabel: "server.mjs",
          code: (baseUrl, port) => `import express from "express";

const app = express();

app.get("/api/locations", async (req, res) => {
  const response = await fetch("${baseUrl}/api/business/locations", {
    headers: { Authorization: \`Bearer \${process.env.${BP_API_KEY_NAME}}\` },
  });

  res.status(response.status).json(await response.json());
});

app.listen(${port});`,
        },
      ],
      servePage: [
        {
          title: "Serve your page",
          description:
            "Put your HTML and JavaScript files in a folder named public, then add this line below const app. Your page is then at http://localhost:4000.",
          codeLabel: "server.mjs",
          code: () => `app.use(express.static("public"));`,
        },
      ],
      menuProxy: [
        {
          title: "Get the menu from your server",
          description: MENU_PROXY,
          codeLabel: "server.mjs",
          code: (baseUrl) => `app.get("/api/menu", async (req, res) => {
  const { locationId = "" } = req.query;

  const response = await fetch("${baseUrl}/api/business/menu", {
    headers: {
      Authorization: \`Bearer \${process.env.${BP_API_KEY_NAME}}\`,
      "x-location-id": locationId,
    },
  });

  res.status(response.status).json(await response.json());
});`,
        },
      ],
      caching: [
        {
          title: "Install lru-cache",
          description:
            "Express doesn't cache the calls you make to our API, so add a package that does.",
          codeLabel: "Terminal",
          code: () => `npm install lru-cache`,
        },
        {
          title: "Create a cache",
          description:
            "Add this above your proxies. It keeps each response for 10 seconds, and never more than 100 of them.",
          codeLabel: "server.mjs",
          code: () => `import { LRUCache } from "lru-cache";

const cache = new LRUCache({ max: 100, ttl: 10_000 }); // 10 seconds`,
        },
        {
          title: "Use it in your menu proxy",
          description:
            "This answers from the cache when it can, so your site loads faster and makes fewer calls. The location ID is part of the key, so every location keeps its own menu. You can do the same in your other proxies.",
          codeLabel: "server.mjs",
          code: (baseUrl) => `app.get("/api/menu", async (req, res) => {
  const { locationId = "" } = req.query;
  const key = \`menu \${locationId}\`;

  if (cache.has(key)) return res.json(cache.get(key));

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
        },
      ],
      cacheUpdates: [CACHE_UPDATES],
    },
  },

  flask: {
    label: "Flask",
    icon: FlaskConical, // stand-in until we have the logo
    language: "Python",
    port: 5000,
    steps: {
      server: [
        {
          title: "Install the packages",
          description:
            "Flask runs your server, requests calls our API, and python-dotenv lets Flask read your .env file.",
          codeLabel: "Terminal",
          code: () => `pip install flask requests python-dotenv`,
        },
        {
          title: "Set up your server",
          description: `${PROXY} Start it with flask run.`,
          codeLabel: "app.py",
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
      ],
      servePage: [
        {
          title: "Serve your page",
          description:
            "Put your HTML and JavaScript files in a folder named public, then change the app line to this and add the route below it. Your page is then at http://localhost:5000.",
          codeLabel: "app.py",
          code: () => `app = Flask(__name__, static_folder="public", static_url_path="")


@app.get("/")
def get_page():
    return app.send_static_file("index.html")`,
        },
      ],
      menuProxy: [
        {
          title: "Get the menu from your server",
          description: MENU_PROXY,
          codeLabel: "app.py",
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
      caching: cacheRequests("app.py", 'request.args.get("locationId")'),
      cacheUpdates: [CACHE_UPDATES],
    },
  },

  fastapi: {
    label: "FastAPI",
    icon: Zap, // stand-in until we have the logo
    language: "Python",
    port: 8000,
    steps: {
      server: [
        {
          title: "Install the packages",
          description:
            "FastAPI runs your server, requests calls our API, and python-dotenv reads your .env file.",
          codeLabel: "Terminal",
          code: () => `pip install "fastapi[standard]" requests python-dotenv`,
        },
        {
          title: "Set up your server",
          description: `${PROXY} Start it with fastapi dev main.py.`,
          codeLabel: "main.py",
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
      ],
      servePage: [
        {
          title: "Serve your page",
          description:
            "Put your HTML and JavaScript files in a folder named public, then add this at the very bottom of the file, below every proxy. Your page is then at http://localhost:8000.",
          codeLabel: "main.py",
          code: () => `from fastapi.staticfiles import StaticFiles

app.mount("/", StaticFiles(directory="public", html=True))`,
        },
      ],
      menuProxy: [
        {
          title: "Get the menu from your server",
          description: MENU_PROXY,
          codeLabel: "main.py",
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
      caching: cacheRequests("main.py", "locationId"),
      cacheUpdates: [CACHE_UPDATES],
    },
  },

  django: {
    label: "Django",
    icon: Guitar, // stand-in until we have the logo
    language: "Python",
    port: 8000,
    steps: {
      server: [
        {
          title: "Install the packages",
          description:
            "Django runs your server, requests calls our API, and python-dotenv reads your .env file. The last line creates a project named mysite. Skip it if you already have one, and use its name in the next steps.",
          codeLabel: "Terminal",
          code: () => `pip install django requests python-dotenv
django-admin startproject mysite .`,
        },
        {
          title: "Load your env file",
          description: "Add this at the top of your settings.",
          codeLabel: "mysite/settings.py",
          code: () => `from dotenv import load_dotenv

load_dotenv()`,
        },
        {
          title: "Set up your server",
          description: PROXY,
          codeLabel: "mysite/views.py",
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
        {
          title: "Give the proxy an address",
          description:
            "Add the proxy to your URLs, then start your server with python manage.py runserver.",
          codeLabel: "mysite/urls.py",
          code: () => `from django.urls import path

from . import views

urlpatterns = [
    path("api/locations", views.get_locations),
]`,
        },
      ],
      servePage: [
        {
          title: "Serve your page",
          description:
            "Run pip install whitenoise and put your HTML and JavaScript files in a folder named public. Then add this at the bottom of your settings. Your page is then at http://localhost:8000.",
          codeLabel: "mysite/settings.py",
          code: () => `MIDDLEWARE.insert(1, "whitenoise.middleware.WhiteNoiseMiddleware")
WHITENOISE_ROOT = BASE_DIR / "public"
WHITENOISE_INDEX_FILE = True`,
        },
      ],
      menuProxy: [
        {
          title: "Get the menu from your server",
          description: `${MENU_PROXY} Then add path("api/menu", views.get_menu) to urlpatterns.`,
          codeLabel: "mysite/views.py",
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
    icon: Leaf, // stand-in until we have the logo
    language: "Java",
    port: 8080,
    steps: {
      server: [
        {
          title: "Load your env file",
          description:
            "If you don't have a project yet, create one at start.spring.io with Maven and Spring Web. Then add this line, so Spring Boot reads your .env file.",
          codeLabel: "src/main/resources/application.properties",
          code: () => `spring.config.import=optional:file:.env[.properties]`,
        },
        {
          title: "Set up your server",
          description: `${PROXY} Put this file next to your Application class and keep that file's package line at the top. Start it with ./mvnw spring-boot:run.`,
          codeLabel: "BusinessController.java",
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
    return api.get()
        .uri("/api/business/locations")
        .exchange((request, response) -> ResponseEntity
            .status(response.getStatusCode())
            .contentType(MediaType.APPLICATION_JSON)
            .body(response.bodyTo(String.class)));
  }
}`,
        },
      ],
      servePage: [
        {
          title: "Serve your page",
          description:
            "Put your HTML and JavaScript files in src/main/resources/static. Spring Boot serves that folder by itself, so your page is at http://localhost:8080.",
        },
      ],
      menuProxy: [
        {
          title: "Get the menu from your server",
          description: `${MENU_PROXY} Add it inside BusinessController, below getLocations.`,
          codeLabel: "BusinessController.java",
          code: () => `@GetMapping("/api/menu")
public ResponseEntity<String> getMenu(@RequestParam String locationId) {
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
      caching: [
        {
          title: "Add the cache packages",
          description:
            "Add these inside dependencies. Spring Boot does the caching, and Caffeine makes each response expire.",
          codeLabel: "pom.xml",
          code: () => `<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-cache</artifactId>
</dependency>
<dependency>
  <groupId>com.github.ben-manes.caffeine</groupId>
  <artifactId>caffeine</artifactId>
</dependency>`,
        },
        {
          title: "Set how long to cache",
          description:
            "This keeps each response for 10 seconds, and never more than 100 of them.",
          codeLabel: "src/main/resources/application.properties",
          code: () =>
            `spring.cache.caffeine.spec=maximumSize=100,expireAfterWrite=10s`,
        },
        {
          title: "Cache the menu",
          description:
            "Replace the first two lines of getMenu with these, and add @EnableCaching above your Application class. Every location keeps its own menu, and errors are not cached. You can add @Cacheable to your other proxies too, each with its own name.",
          codeLabel: "BusinessController.java",
          code: () => `// At the top of the file
import org.springframework.cache.annotation.Cacheable;

// Above getMenu
@Cacheable(cacheNames = "menu", unless = "#result.statusCode.isError()")
@GetMapping("/api/menu")
public ResponseEntity<String> getMenu(@RequestParam String locationId) {`,
        },
      ],
      cacheUpdates: [CACHE_UPDATES],
    },
  },

  aspnet: {
    label: "ASP.NET Core",
    icon: Hash, // stand-in until we have the logo
    language: "C#",
    port: 5000,
    steps: {
      server: [
        {
          title: "Create your project",
          description:
            "The first line creates an empty project in the folder you're in, so skip it if you already have one. DotNetEnv reads your .env file.",
          codeLabel: "Terminal",
          code: () => `dotnet new web
dotnet add package DotNetEnv`,
        },
        {
          title: "Set up your server",
          description: `${PROXY} Start it with dotnet run --urls http://localhost:5000.`,
          codeLabel: "Program.cs",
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
      ],
      servePage: [
        {
          title: "Serve your page",
          description:
            "Put your HTML and JavaScript files in a folder named wwwroot, then add this line below var app. Your page is then at http://localhost:5000.",
          codeLabel: "Program.cs",
          code: () => `app.UseFileServer();`,
        },
      ],
      menuProxy: [
        {
          title: "Get the menu from your server",
          description: `${MENU_PROXY} Add it above app.Run().`,
          codeLabel: "Program.cs",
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
      caching: [
        {
          title: "Turn on the output cache",
          description:
            "ASP.NET Core has a cache built in. Add the first line above var app, and the second one below it.",
          codeLabel: "Program.cs",
          code: () => `builder.Services.AddOutputCache();

app.UseOutputCache();`,
        },
        {
          title: "Cache the menu",
          description: `Replace the }); at the end of your menu proxy with this. ${CACHE} Every location keeps its own menu, and errors are not cached. You can do the same with your other proxies.`,
          codeLabel: "Program.cs",
          code: () => `}).CacheOutput(policy => policy
    .Expire(TimeSpan.FromSeconds(10))
    .SetVaryByQuery("locationId"));`,
        },
      ],
      cacheUpdates: [CACHE_UPDATES],
    },
  },

  laravel: {
    label: "Laravel",
    icon: Box, // stand-in until we have the logo
    language: "PHP",
    port: 8000,
    steps: {
      server: [
        {
          title: "Add your key to the config",
          description:
            "If you don't have a project yet, create one with composer create-project laravel/laravel my-site. Laravel reads your .env file by itself. Add this inside the list in your services config.",
          codeLabel: "config/services.php",
          code: () => `'business_platform' => [
    'key' => env('${BP_API_KEY_NAME}'),
],`,
        },
        {
          title: "Set up your server",
          description: `${PROXY} Start it with php artisan serve.`,
          codeLabel: "routes/web.php",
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
      ],
      servePage: [
        {
          title: "Serve your page",
          description:
            "Put your HTML and JavaScript files in the public folder, then add this route for the home page. Your page is then at http://localhost:8000.",
          codeLabel: "routes/web.php",
          code: () =>
            `Route::get('/', fn () => response()->file(public_path('index.html')));`,
        },
      ],
      menuProxy: [
        {
          title: "Get the menu from your server",
          description: MENU_PROXY,
          codeLabel: "routes/web.php",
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
      caching: [
        {
          title: "Cache the menu for 10 seconds",
          description:
            "Laravel has a cache built in. Replace your menu proxy with this one. It answers from the cache when it can, so your site loads faster and makes fewer calls. The location ID is part of the key, so every location keeps its own menu. You can do the same in your other proxies.",
          codeLabel: "routes/web.php",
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
      cacheUpdates: [CACHE_UPDATES],
    },
  },
};
