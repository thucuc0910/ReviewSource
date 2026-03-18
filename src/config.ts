import dotenv from "dotenv";

import type { AppConfig } from "./types.js";

dotenv.config();

export function loadConfig(overrides: {
  dialect?: string;
}): AppConfig {
  return {
    dialect: overrides.dialect ?? process.env.SQL_REVIEW_DIALECT ?? "generic",
  };
}
