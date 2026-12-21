# `qiuyue-app-snowluma`（Qiuyue OS 第三方 QQ 应用）

[English](README.md) | 简体中文

独立维护的第三方 **App SDK v3**（`qiuyue-app-sdk`）应用包，通过单独部署的 SnowLuma OneBot v11 **正向 WebSocket** 服务端（`ws://` / `wss://`）将个人 QQ 账号（`platform: "qq"`）接入 **Qiuyue OS**，并内置收藏表情（独立 `stickers.sqlite`）、系统表情、QQ 空间分享与 UTF-8 聊天文件读取能力。

> **说明：** 本应用已从 Qiuyue OS 主仓库剥离，作为独立第三方应用维护。`@snowluma/sdk` 2.4.0 及本地同步的接口目录仍受上游《SnowLuma 源码可用非商业许可协议 v1.0》约束，详见 [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md)。

## 构建并安装到 Qiuyue OS

1. 在本仓库目录安装依赖、同步本地接口目录并构建 `dist/`：
   ```bash
   npm install
   npm run sync
   npm run build
   ```
   受限网络环境可在执行 `npm run sync` 前设置 `HTTPS_PROXY`，或通过 `QIUYUE_SNOWLUMA_CATALOG=/path/to/catalog.json npm run build` 复用已有本地目录文件。
2. 在你的 Qiuyue OS 目录中执行安装：
   ```bash
   npm start -- apps install /path/to/qiuyue-app-snowluma/dist
   ```
3. 在 `config.json`（或 WebUI「**应用与账号 → + 添加实例**」）中添加实例：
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

## 与官方 `qq-bot` 共存

`snowluma` 使用 `platform: "qq"`（QQ 号 / 群号体系），Qiuyue OS 官方 `qq-bot` 使用 `platform: "qqbot"`（腾讯开放平台 AppID / OpenID 体系）。两者可在同一 Qiuyue OS 实例下无冲突共存，并通过 `person_links` 关联同一联系人。

## 本地检查与测试

```bash
npm run check
npm test
```
