import type { DataProvider } from "./types";
import { mockProvider } from "./mock/provider";
import { apiFootballProvider } from "./providers/apiFootball";

/** Real data when an API key is configured, otherwise built-in sample data. */
export const data: DataProvider = process.env.API_FOOTBALL_KEY ? apiFootballProvider : mockProvider;

export { usingSampleData } from "./plan";
