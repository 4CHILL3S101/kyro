
# Kyro

Kyro is a lightweight, middleware-based HTTP client for JavaScript and TypeScript built on top of the native Fetch API. It provides a composable request pipeline that allows developers to intercept, modify, and extend HTTP requests and responses with ease.

Kyro is designed to give full control over HTTP flow while maintaining a minimal and clean API.


## Features
```
- Middleware-based request/response pipeline
- Built on native Fetch API
- Retry mechanism with configurable behavior
- Authentication middleware support
- Lifecycle hooks (onRequest, onResponse, onError)
- Modular monorepo architecture
- TypeScript-first design
```
## Installation

```bash
npm install @mrt_dev/kyro-core
```
## Basic Usage


```
import { createApiClient } from "@mrt_dev/kyro-core";

const client = createApiClient({
  baseURL: "https://jsonplaceholder.typicode.com",
});

const data = await client.get("/posts/1");

console.log(data);

```

## Middleware Usage

```
client.use(async (ctx, next) => {
  console.log("Request:", ctx.request.url);

  const res = await next();

  console.log("Response received");

  return res;
});

```
## Authentication Middleware

```
client.use(
  authMiddleware({
    getToken: async () => "your-token",
  })
);
```

## Retry Middleware
```
client.use(retryMiddleware(3, 500));
```

## Lifecycle Hooks

```
const client = createApiClient({
  baseURL: "https://api.example.com",
  hooks: {
    onRequest: (ctx) => console.log("Request started"),
    onResponse: (ctx) => console.log("Response received"),
    onError: (err) => console.log("Error occurred", err),
  },
});
```

## API Overview

```
createApiClient(config)

Creates a new Kyro client instance.

createApiClient({
  baseURL: string,
  hooks?: {
    onRequest?,
    onResponse?,
    onError?
  }
})
client methods
client.get(url)
client.post(url, body)
client.request(url, options)
client.use(middleware)

```
## Architecture

### Kyro is built using a modular architecture:

```
core/
 ├── client.ts        → request engine
 ├── middleware/      → middleware system
 ├── auth/            → authentication logic
 ├── types.ts         → shared types

```
## Current Status

#### Kyro is in early development and actively evolving into a full-featured HTTP framework.


```
Planned improvements include:

- request cancellation system
- timeout handling
- advanced interceptor system
- plugin architecture
- caching layer
- improved error classification
```
# kyro
Kyro is a lightweight, middleware-based HTTP client for JavaScript and TypeScript built on top of the Fetch API. It provides a composable request pipeline with support for middleware, retries, authentication, and lifecycle hooks, designed to give developers full control over HTTP request flow in a clean and extensible way.
