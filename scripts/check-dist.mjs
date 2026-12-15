// Loads the built package (dist/) the way consumers do, through the package's
// own "exports" map, and runs one request through each build against a local
// HTTP server. Run after `npm run build`.
import assert from "node:assert/strict";
import http from "node:http";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const pkgName = "@getjoystick/joystick-js";

// 1. Resolution: `import` must load the ESM build, `require` the CJS build.
const esmPath = fileURLToPath(import.meta.resolve(pkgName));
const cjsPath = require.resolve(pkgName);
assert.match(
  esmPath,
  /[\\/]dist[\\/]index\.mjs$/,
  `import resolved to ${esmPath}`
);
assert.match(
  cjsPath,
  /[\\/]dist[\\/]index\.js$/,
  `require resolved to ${cjsPath}`
);

const esm = await import(pkgName);
const cjs = require(pkgName);

const expectedExports = [
  "ApiBadRequestError",
  "ApiError",
  "ApiHttpError",
  "ApiServerError",
  "InvalidArgumentError",
  "Joystick",
  "JoystickError",
  "MultipleContentsApiError",
];
const sorted = (names) => [...names].sort((a, b) => a.localeCompare(b));
assert.deepEqual(
  sorted(Object.keys(esm)),
  sorted(expectedExports),
  "ESM exports"
);
assert.deepEqual(
  sorted(Object.keys(cjs)),
  sorted(expectedExports),
  "CJS exports"
);

// 2. Behaviour: each build sends a request through axios and hashes the cache
// key with crypto-js. The SDK's API host is redirected to a local server.
const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  const [contentId] = JSON.parse(url.searchParams.get("c") ?? "[]");
  const status = contentId === "bad-request" ? 400 : 200;
  res.writeHead(status, { "content-type": "application/json" });
  res.end(
    JSON.stringify({
      [contentId]: {
        data: { apiKey: req.headers["x-api-key"] },
        hash: "h",
        meta: { uid: 0, mod: 0, seg: [] },
      },
    })
  );
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const { port } = server.address();

function redirectToLocalServer(axios) {
  const create = axios.create.bind(axios);
  axios.create = (config) => {
    const instance = create(config);
    instance.interceptors.request.use((request) => {
      const url = request.url.replace(
        /^https:\/\/api\.getjoystick\.com/,
        `http://127.0.0.1:${port}`
      );
      // Never let the check reach the real API.
      if (url === request.url) throw new Error(`Unexpected URL: ${url}`);
      return { ...request, url };
    });
    return instance;
  };
}
// The ESM and CJS builds load different axios entry points; patch both.
redirectToLocalServer((await import("axios")).default);
redirectToLocalServer(require("axios"));

try {
  for (const [label, sdk] of [
    ["esm", esm],
    ["cjs", cjs],
  ]) {
    const joystick = new sdk.Joystick({ apiKey: `key-${label}` });
    assert.deepEqual(await joystick.getContent("ok"), {
      apiKey: `key-${label}`,
    });
    await assert.rejects(
      joystick.getContent("bad-request"),
      sdk.ApiBadRequestError,
      `${label}: 400 maps to ApiBadRequestError`
    );
    console.log(`${label}: OK (${label === "esm" ? esmPath : cjsPath})`);
  }
} finally {
  server.close();
}
