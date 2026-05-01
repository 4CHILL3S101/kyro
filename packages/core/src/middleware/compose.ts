import { Middleware, KyroContext, Next } from "../types";

export function compose(middlewares: Middleware[]) {
  return function (ctx: KyroContext) {
    let index = -1;

    const dispatch = async (i: number): Promise<any> => {
      if (i <= index) throw new Error("next() called multiple times");
      index = i;

      const fn = middlewares[i];
      if (!fn) return;

      return fn(ctx, () => dispatch(i + 1));
    };

    return dispatch(0);
  };
}