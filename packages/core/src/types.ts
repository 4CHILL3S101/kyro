export type KyroRequest = {
  url: string;
  method: string;
  headers: Record<string, string>;
  body?: any;
  signal?: AbortSignal;
};
export type KyroResponse<T = any> = {
  status: number;
  data: T;
};

export type KyroContext<T = any> = {
  request: KyroRequest;
  response?: KyroResponse<T>;
  error?: any;
};

export type KyroError = {
  message: string;
  status?: number;
  raw?: any;
};


export type Next = () => Promise<any>;

export type Middleware = (
  ctx: KyroContext,
  next: Next
) => Promise<any>;