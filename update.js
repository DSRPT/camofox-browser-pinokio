module.exports = {
  run: [{
    // Update the launcher scripts
    method: "shell.run",
    params: {
      message: "git pull"
    }
  }, {
    // Update the app
    method: "shell.run",
    params: {
      path: "app",
      message: "git pull"
    }
  }, {
    // Re-install dependencies in case they changed
    method: "shell.run",
    params: {
      path: "app",
      env: {
        NODE_ENV: "production"
      },
      message: "npm install --no-audit --no-fund --omit=dev"
    }
  }, {
    // Safety net (same as install.js): the upstream postinstall always exits
    // 0, even when the browser binary download fails. This step surfaces such
    // a failure loudly. postinstall never upgrades an already-cached binary;
    // this step does, when a newer Camoufox release exists. It also refreshes
    // the ~50MB GeoIP database.
    method: "shell.run",
    params: {
      path: "app",
      message: [
        "npx camoufox-js fetch"
      ]
    }
  }]
}
