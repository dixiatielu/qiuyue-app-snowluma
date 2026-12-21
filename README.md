# `qiuyue-app-snowluma` (Third-Party QQ App for Qiuyue OS)

English | [简体中文](README.zh.md)

Standalone third-party **App SDK v3** (`qiuyue-app-sdk`) package connecting a QQ account (`platform: "qq"`) to **Qiuyue OS** through a separately hosted SnowLuma OneBot v11 **forward WebSocket** server (`ws://` or `wss://`), including per-instance stickers (`stickers.sqlite`), system faces, Qzone sharing, and UTF-8 chat file reading.

> **Important:** This package is maintained outside the main Qiuyue OS repository as an independent third-party App. `@snowluma/sdk` 2.4.0 and its locally synced API catalog remain under the *SnowLuma Source-Available Non-Commercial License, version 1.0*. See [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).

## Build & Install into Qiuyue OS

1. Install dependencies, sync the local SnowLuma catalog, and build `dist/`:
   ```bash
   npm install
   npm run sync
   npm run build
   ```
   Behind a restricted network, set `HTTPS_PROXY` before running `npm run sync`, or pass an existing catalog file via `QIUYUE_SNOWLUMA_CATALOG=/path/to/catalog.json npm run build`.
2. Install the built package into your Qiuyue OS checkout:
   ```bash
   # Inside your Qiuyue OS directory:
   npm start -- apps install /path/to/qiuyue-app-snowluma/dist
   ```
3. Configure an instance in `config.json` (or WebUI **Apps → + Add Instance**):
   ```json
   "qq_main": {
     "app": "snowluma",
     "accountId": "123456789",
     "tokenEnv": "SNOWLUMA_TOKEN",
     "tools": { "allow": "*", "deny": [] },
     "settings": {
       "url": "ws://127.0.0.1:3001",
       "groups": [123456789],
       "maxStreamBytes": 32000000,
       "features": { "stickers": true, "faces": true, "qzoneShare": true }
     }
   }
   ```

## Coexistence with Official `qq-bot`

`snowluma` uses `platform: "qq"` (personal QQ numbers), whereas Qiuyue OS's official `qq-bot` package uses `platform: "qqbot"` (Tencent Bot AppID + OpenID). Both can run side-by-side on the same Qiuyue OS instance, and matching contacts can be linked with `person_links`.

## Verification

```bash
npm run check
npm test
```
