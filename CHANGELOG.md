# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.2.0] - Unreleased

### Added

- Releases published from GitHub Actions include npm provenance attestations

### Changed

- **Breaking:** require Node.js 22 or later (`engines.node` is `>=22`). Node.js 16, 18 and 20 have reached
  end-of-life and are no longer tested
- **Breaking:** add an `exports` map. `import` now loads the ES module build (`dist/index.mjs`) and `require`
  loads the CommonJS build (`dist/index.js`), each with its own type declarations. Deep imports such as
  `@getjoystick/joystick-js/dist/index.js` are no longer allowed; import from `@getjoystick/joystick-js`

### Fixed

- `dist/index.mjs` failed to load in Node.js with `ERR_MODULE_NOT_FOUND` for `crypto-js/sha256`

### Security

- Upgrade development tooling (tsup 9, Jest 30, ESLint 10, typescript-eslint 8) and remove the unused `typedoc`,
  resolving the remaining advisories in `esbuild`, `tsup`, `glob` and `minimatch`. These packages are
  development-only and are not installed with the SDK

## [0.1.4] - 2026-12-15

### Added

- Exports of the `ApiResponse` interface which is returned by `getContent` when the `fullResponse` is set to `true`

### Changed

- An `apiKey` with a leading or trailing line break (e.g. a trailing newline read from a file or
  environment variable) is now trimmed by axios and sent, instead of failing with `ERR_INVALID_CHAR`

### Security

- Raise the `axios` range to `^1.22.0` (from `^1.3.4`) and `crypto-js` to `^4.2.0` (from `^4.1.1`)
  to resolve published advisories ([PR](https://github.com/getjoystick/joystick-js/pull/16)).
  This also brings patched transitive `form-data` (4.0.7) and `follow-redirects` (1.16.3)
- Update vulnerable transitive development dependencies

## [0.1.3] - 2023-05-08

### Fixed

- Browser environments support ([PR](https://github.com/getjoystick/joystick-js/pull/5)).
  Package `@peculiar/webcrypto` is replaced with `crypto-js`

## [0.1.2] - 2023-04-26

### Fixed

- README.md formatting
- Explicitly specify the branch for the GitHub Actions workflow badge

## [0.1.1] - 2023-04-24

### Added

- Source code with the implementation of `getContents` and `getContent`
- Flexible caching based on interface [SdkCache](./src/internals/cache/sdk-cache.ts)
- Custom HTTP client based on interface [HttpClient](./src/internals/client/http-client.ts)
- [Examples](./examples)
- Documentation [(README.md)](./README.md)
- [GitHub Actions pipeline](https://github.com/getjoystick/joystick-js/blob/main/.github/workflows/build.yaml) to Unit
  Testing at different NodeJS versions + different platforms
