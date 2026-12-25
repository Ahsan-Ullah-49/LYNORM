// Lets Node run the TypeScript sources with the "@/" shortcut and no extensions.
import { existsSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
const src = new URL("../src/", import.meta.url);
registerHooks({
  resolve(spec, ctx, next) {
    if (spec === "server-only") return { url: "data:text/javascript,", shortCircuit: true };
    if (spec.startsWith("@/") || (spec.startsWith(".") && !/\.(m?[jt]sx?|json|css)$/.test(spec))) {
      const base = spec.startsWith("@/")
        ? new URL(spec.slice(2), src)
        : new URL(spec, ctx.parentURL);
      for (const end of [".ts", ".tsx", "/index.ts"])
        if (existsSync(fileURLToPath(base) + end))
          return { url: pathToFileURL(fileURLToPath(base) + end).href, shortCircuit: true };
    }
    return next(spec, ctx);
  },
});
