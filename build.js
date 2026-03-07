import { build } from "esbuild";

build({
  entryPoints: ["src/main.ts"],
  bundle: true,
  minify: false,
  outfile: 'public/client.js',
});

/*
 * The following compiles our src/main.ts file into 2 different kinds of files:
 * "index.js" and "index.esm.js". Accounts for both browser and
 * Node environments.
const sharedConfig = {
  entryPoints: ["src/main.ts"],
  bundle: true,
  minify: true,
  external: Object.keys(dependencies).concat(Object.keys(peerDependencies)),
};

build({
  ...sharedConfig,
  platform: 'node', // for CJS
  outfile: "dist/client.js",
});

build({
  ...sharedConfig,
  outfile: "dist/client.esm.js",
  platform: 'neutral', // for ESM
  format: "esm",
});
*/
