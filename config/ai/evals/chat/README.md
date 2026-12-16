# Offline chat lifecycle

This is a synthetic React integration test, not an app or a provider benchmark.
Run in this directory with Node 22+ and a local Chromium executable:

```sh
npm ci --ignore-scripts --no-audit --no-fund
CHROME_BIN=/usr/bin/google-chrome npm test
```

Installation downloads locked packages; the browser runs offline against
an in-memory bundle. No account, model, route, real chat data or API key.
Use a separate dependency directory from the product. Do not replace the
product's transport. Tests cover normal completion, partial output and stop,
an error followed by regeneration without duplicate messages, and switching
threads. Visual acceptance and live inference remain separate checks.
