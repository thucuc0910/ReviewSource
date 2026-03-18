import path from "node:path";

import type { CliOptions } from "./types.js";

const defaultPatterns = [
  "**/*.sql",
  "**/*.ddl",
  "**/*.prc",
  "**/*.fnc",
  "**/*.pkb",
  "**/*.pks",
];

export function parseArgs(argv: string[]): CliOptions {
  const args = [...argv];
  const options: CliOptions = {
    rootPath: process.cwd(),
    patterns: [...defaultPatterns],
    dialect: "generic",
    host: "127.0.0.1",
    port: 3210,
  };

  while (args.length > 0) {
    const token = args.shift();

    if (!token) {
      continue;
    }

    if (token === "--help") {
      printHelp();
      process.exit(0);
    }

    if (token === "--path") {
      const value = args.shift();
      if (!value) {
        throw new Error("Missing value for --path");
      }
      options.rootPath = path.resolve(process.cwd(), value);
      continue;
    }

    if (token === "--pattern") {
      const value = args.shift();
      if (!value) {
        throw new Error("Missing value for --pattern");
      }
      options.patterns.push(value);
      continue;
    }

    if (token === "--host") {
      const value = args.shift();
      if (!value) {
        throw new Error("Missing value for --host");
      }
      options.host = value;
      continue;
    }

    if (token === "--port") {
      const value = args.shift();
      if (!value) {
        throw new Error("Missing value for --port");
      }
      const port = Number(value);
      if (!Number.isInteger(port) || port < 1 || port > 65535) {
        throw new Error("Port must be an integer between 1 and 65535");
      }
      options.port = port;
      continue;
    }

    if (token === "--dialect") {
      const value = args.shift();
      if (!value) {
        throw new Error("Missing value for --dialect");
      }
      options.dialect = value;
      continue;
    }

    throw new Error(`Unknown argument: ${token}`);
  }

  return options;
}

export function printHelp(): void {
  console.log(`SQL Review Source

Usage:
  node dist/index.js --path .

Options:
  --path <dir>       Directory to scan
  --pattern <glob>   Extra glob pattern to include (can be repeated)
  --dialect <name>   SQL dialect: generic | sqlserver | postgres | mysql | oracle
  --host <value>     Host to bind the web server (default: 127.0.0.1)
  --port <value>     Port to bind the web server (default: 3210)
  --help             Show this help
`);
}
