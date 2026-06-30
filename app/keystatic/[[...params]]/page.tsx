import { makePage } from "@keystatic/next/ui/app";
import keystaticConfig from "../../../keystatic.config";

// Admin Keystatic (UI fornita dalla libreria). Esclusa da robots in app/robots.ts.
export default makePage(keystaticConfig);
