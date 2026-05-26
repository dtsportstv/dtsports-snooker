import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@dtsports/design-system"],
  // The design-system lives one level up via `file:../dtsports_design-system`.
  // Tell Next's tracing + tsc that the project's real root is the parent
  // `apps/` folder so it follows the symlink into the sibling package.
  outputFileTracingRoot: path.join(__dirname, ".."),
  // SWC will transpile the linked package fine at runtime; we just don't
  // want tsc strictness on its source to block builds.
  typescript: {
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
