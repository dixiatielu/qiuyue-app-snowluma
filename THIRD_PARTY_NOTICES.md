# Third-party licensing

This package's original source code is licensed under MIT. Dependencies and downloaded upstream material retain their own licenses.

## SnowLuma

This standalone third-party Qiuyue OS App declares `@snowluma/sdk` 2.4.0 in [`package.json`](package.json) for WebSocket communication, CQ message parsing, and streaming actions, and uses API definitions from SnowLuma commit `e44e4ced17c5911b9aa9db449ba29f2d9e567d2a`. The SDK and locally synced catalog retain the *SnowLuma Source-Available Non-Commercial License, version 1.0*; neither becomes MIT-licensed through this repository. The Chinese text takes precedence under that license.

npm marks `@snowluma/sdk` 2.4.0 as unsupported. Both this package and its built output pin `ws` (MIT) to 8.23.2 via npm overrides without modifying SDK source. `build.mjs` keeps `@snowluma/sdk` external at build time and never vendors its source. Users install and run the SnowLuma server separately.

`npm run sync` downloads the pinned API definitions and upstream license into gitignored `.qiuyue-cache/snowluma/`. Do not commit or redistribute the locally generated catalog in release artifacts without resolving its upstream license terms.
