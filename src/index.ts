import { parseArgs } from "./cli.js";
import { loadConfig } from "./config.js";
import { startWebServer } from "./web.js";

async function main(): Promise<void> {
  const options = parseArgs(process.argv.slice(2));
  const config = loadConfig({
    dialect: options.dialect,
  });

  await startWebServer({
    rootPath: options.rootPath,
    patterns: options.patterns,
    dialect: config.dialect,
    host: options.host,
    port: options.port,
  });
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`SQL review failed: ${message}`);
  process.exit(1);
});
