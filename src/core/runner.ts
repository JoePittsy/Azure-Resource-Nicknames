import type { Context } from "./context";

export type Strategy = {
  id: string;
  run: (args: {
    ctx: Context;
    nicknames: Record<string, string>;
  }) => Promise<void> | void;
};

export function createRunner(opts: { strategies: Strategy[]; ctx: Context }) {
  const { strategies, ctx } = opts;

  let scheduled = false;
  let running = false;
  let pendingReason: string | null = null;

  async function runOnce(reason: string) {
    if (running) {
      pendingReason = reason;
      return;
    }

    running = true;
    try {
      const nicknames = await ctx.loadNicknames();

      for (const s of strategies) {
        try {
          await s.run({ ctx, nicknames });
        } catch (e) {
          console.debug(`[azn] strategy failed: ${s.id}`, e);
        }
      }
    } finally {
      running = false;
    }

    if (pendingReason) {
      const r = pendingReason;
      pendingReason = null;
      schedule(r);
    }
  }

  function schedule(reason: string) {
    pendingReason = pendingReason ?? reason;
    if (scheduled) return;
    scheduled = true;

    setTimeout(() => {
      scheduled = false;
      runOnce(pendingReason || "unknown");
      pendingReason = null;
    }, 300);
  }

  return { schedule };
}
