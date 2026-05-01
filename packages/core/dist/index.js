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
export {
  authMiddleware,
  compose,
  createApiClient,
  retryMiddleware
};
