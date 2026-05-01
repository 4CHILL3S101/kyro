type KyroRequest = {
    url: string;
    method: string;
    headers: Record<string, string>;
    body?: any;
    signal?: AbortSignal;
};
type KyroResponse<T = any> = {
    status: number;
    data: T;
};
type KyroContext<T = any> = {
    request: KyroRequest;
    response?: KyroResponse<T>;
    error?: any;
};
type KyroError = {
    message: string;
    status?: number;
    raw?: any;
};
type Next = () => Promise<any>;
type Middleware = (ctx: KyroContext, next: Next) => Promise<any>;

type Hooks = {
    onRequest?: (ctx: KyroContext) => void;
    onResponse?: (ctx: KyroContext) => void;
    onError?: (err: KyroError) => void;
};
declare function createApiClient(config: {
    baseURL: string;
    hooks?: Hooks;
}): {
    use: (mw: Middleware) => void;
    request: (url: string, options?: Partial<KyroRequest>) => Promise<any>;
    cancel: () => never;
    get: (url: string) => Promise<any>;
    post: (url: string, body?: any) => Promise<any>;
};

interface AuthProvider {
    getToken: () => Promise<string | null>;
}

declare function authMiddleware(provider: AuthProvider): Middleware;

declare function retryMiddleware(retries?: number, delay?: number): Middleware;

declare function compose(middlewares: Middleware[]): (ctx: KyroContext) => Promise<any>;

export { type AuthProvider, authMiddleware, compose, createApiClient, retryMiddleware };
