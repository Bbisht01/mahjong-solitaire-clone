import type { NextConfig } from "next";
// The game runs entirely in the browser, so it is exported as static files into /out.
const config: NextConfig = { output: "export" };
export default config;
