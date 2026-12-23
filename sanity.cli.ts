import fs from "node:fs";
import path from "node:path";
import { defineCliConfig } from "sanity/cli";

function readEnvLocal(): Record<string, string> {
  const out: Record<string, string> = {};
  try {
    const file = fs.readFileSync(path.join(process.cwd(), ".env.local"), "utf8");
    for (const line of file.split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m) out[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  } catch {
    // .env.local optional in CI
  }
  return out;
}

const localEnv = readEnvLocal();
const projectId =
  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ||
  localEnv.NEXT_PUBLIC_SANITY_PROJECT_ID ||
  "";
const dataset =
  process.env.NEXT_PUBLIC_SANITY_DATASET ||
  localEnv.NEXT_PUBLIC_SANITY_DATASET ||
  "production";

export default defineCliConfig({
  api: {
    projectId,
    dataset,
  },
});
