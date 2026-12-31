// PM2 apps on the church server. Apache forwards to these ports
// (deploy/apache.conf; deploy/nginx.conf is the same for Nginx).
const path = require("path");

// The deploy sets SOTM_ROOT to <clone>/current/sotm-platform. `current` is a
// link to the newest release, so a restart picks up the new code. __dirname
// would be the release's real folder, which PM2 would keep using forever.
const root = process.env.SOTM_ROOT || __dirname;

module.exports = {
  apps: [
    {
      name: "sotm-api",
      cwd: path.join(root, "api"),
      script: "dist/src/main.js",
      env: { NODE_ENV: "production", PORT: "3001", LISTEN_HOST: "127.0.0.1" },
    },
    {
      name: "sotm-admin",
      cwd: path.join(root, "admin"),
      script: "node_modules/next/dist/bin/next",
      args: "start -H 127.0.0.1 -p 3002",
      env: { NODE_ENV: "production" },
    },
    {
      name: "sotm-latest-video",
      cwd: path.join(root, "website"),
      script: "scripts/latest-video-server.mjs",
      env: { NODE_ENV: "production", PORT: "3003" },
    },
  ],
};
