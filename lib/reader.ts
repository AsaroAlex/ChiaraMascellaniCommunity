import { createReader } from "@keystatic/core/reader";
import keystaticConfig from "../keystatic.config";

// Reader del data layer Keystatic: legge i contenuti dal filesystem (RSC / build).
export const reader = createReader(process.cwd(), keystaticConfig);
