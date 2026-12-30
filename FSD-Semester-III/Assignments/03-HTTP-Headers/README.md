# 03 · Static files and HTTP headers

Run `npm start` in this directory. No dependencies are required. Use `npm test` to check the responses on a temporary port.

| Request | Status | Body |
| --- | --- | --- |
| GET / | 200 | Plain text greeting |
| GET /about | 200 | Static HTML with a 60-second cache lifetime |
| GET /info | 200 | JSON with Node version, port, uptime and request metadata |
| Other paths or methods | 404 | Plain text error |

Inspect Content-Type, Cache-Control and X-Assignment with `curl -i http://127.0.0.1:3000/about`. Set PORT to override 3000.
