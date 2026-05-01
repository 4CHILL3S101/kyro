"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  authMiddleware: () => authMiddleware,
  compose: () => compose,
  createApiClient: () => createApiClient,
  retryMiddleware: () => retryMiddleware
});
module.exports = __toCommonJS(index_exports);

// src/middleware/retryMiddleware.ts
function retryMiddleware(retries = 3, delay = 500) {
  return async (ctx, next) => {
    let lastError;
    for (let i = 0; i <= retries; i++) {
      try {
        return await next();
      } catch (err) {
        lastError = err;
        await new Promise(
          (r) => setTimeout(r, delay * (i + 1))
        );
      }
    }
    throw lastError;
  };
}

// src/middleware/compose.ts
function compose(middlewares) {
  return function(ctx) {
    let index = -1;
    const dispatch = async (i) => {
      if (i <= index) throw new Error("next() called multiple times");
      index = i;
      const fn = middlewares[i];
      if (!fn) return;
      return fn(ctx, () => dispatch(i + 1));
    };
    return dispatch(0);
  };
}

// src/client.ts
function createApiClient(config) {
  const middlewares = [];
  const use = (mw) => {
    middlewares.push(mw);
  };
  const request = async (url, options = {}) => {
    const controller = new AbortController();
    const ctx = {
      request: {
        url: config.baseURL + url,
        method: options.method || "GET",
        headers: options.headers || {},
        body: options.body,
        signal: controller.signal
      }
    };
    try {
      config.hooks?.onRequest?.(ctx);
      const runner = compose([...middlewares, fetchMiddleware]);
      const result = await runner(ctx);
      config.hooks?.onResponse?.(ctx);
      return result;
    } catch (err) {
      const normalized = {
        message: err?.message || err?.response?.data?.message || "Request failed",
        status: err?.status,
        raw: err
      };
      ctx.error = normalized;
      config.hooks?.onError?.(normalized);
      throw normalized;
    }
  };
  return {
    use,
    request,
    // cancellation API
    cancel: () => {
      throw new Error(
        "Cancel requires request-level controller (next step improvement)"
      );
    },
    get: (url) => request(url, { method: "GET" }),
    post: (url, body) => request(url, { method: "POST", body })
  };
}
async function fetchMiddleware(ctx) {
  const res = await fetch(ctx.request.url, {
    method: ctx.request.method,
    headers: {
      "Content-Type": "application/json",
      ...ctx.request.headers
    },
    body: ctx.request.body ? JSON.stringify(ctx.request.body) : void 0,
    signal: ctx.request.signal
  });
  const data = await res.json().catch(() => null);
  ctx.response = {
    status: res.status,
    data
  };
  return ctx.response;
}

// src/auth/authMiddleware.ts
function authMiddleware(provider) {
  return async (ctx, next) => {
    const token = await provider.getToken();
    if (token) {
      ctx.request.headers["Authorization"] = `Bearer ${token}`;
    }
    return next();
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  authMiddleware,
  compose,
  createApiClient,
  retryMiddleware
});
