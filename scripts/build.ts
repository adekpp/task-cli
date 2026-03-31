import { build } from "esbuild";

await build({
    entryPoints: ["index.ts"],
    bundle: true,
    platform: "node",
    target: "node18",
    format: "esm",
    outfile: "dist/index.js",
    packages: "external",
    banner: {
        js: "#!/usr/bin/env node",
    },
});

console.log("Built dist/index.js");
