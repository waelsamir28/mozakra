const { app, BrowserWindow, dialog } = require("electron");
const { spawn } = require("node:child_process");
const net = require("node:net");
const path = require("node:path");

if (process.platform === "win32" && process.env.LOCALAPPDATA) {
  app.setPath("userData", path.join(process.env.LOCALAPPDATA, "ALG-BOOKS"));
}

let server;
let startupError;
let serverExitCode = null;
let serverReady = false;

function availablePort() {
  return new Promise((resolve, reject) => {
    const probe = net.createServer();
    probe.once("error", reject);
    probe.listen(0, "127.0.0.1", () => {
      const { port } = probe.address();
      probe.close((error) => (error ? reject(error) : resolve(port)));
    });
  });
}

async function waitForServer(url) {
  const deadline = Date.now() + 60_000;
  let lastConnectionError;
  let lastResponseStatus;
  while (Date.now() < deadline) {
    if (startupError) throw startupError;
    if (serverExitCode !== null) throw new Error(`The local application server exited with code ${serverExitCode}.`);
    try {
      const response = await fetch(url);
      if (response.ok) {
        serverReady = true;
        return;
      }
      lastResponseStatus = response.status;
    } catch (error) {
      lastConnectionError = error;
    }
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
  const reason = lastConnectionError instanceof Error
    ? ` ${lastConnectionError.message}`
    : lastResponseStatus
      ? ` The local health check returned HTTP ${lastResponseStatus}.`
      : "";
  throw new Error(`The local application server did not start in time.${reason}`);
}

async function start() {
  const port = await availablePort();
  const serverRoot = app.isPackaged
    ? path.join(process.resourcesPath, "app")
    : path.join(app.getAppPath(), ".next/standalone");
  const url = `http://127.0.0.1:${port}`;

  server = spawn(path.join(serverRoot, "runtime", "node.exe"), ["server.js"], {
    cwd: serverRoot,
    env: {
      ...process.env,
      ALG_BOOKS_DATA_DIR: path.join(app.getPath("userData"), "Data"),
      HOSTNAME: "127.0.0.1",
      PORT: String(port),
    },
    stdio: "ignore",
    windowsHide: true,
  });
  server.on("error", (error) => {
    startupError = error;
  });
  server.once("exit", (code, signal) => {
    serverExitCode = code ?? 1;
    if (!serverReady && code !== 0) {
      startupError = new Error(`The local application server exited with code ${code ?? signal ?? "unknown"}.`);
    }
  });

  await waitForServer(`${url}/api/health`);

  const window = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 1024,
    minHeight: 700,
    show: false,
    title: "ALG-BOOKS",
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  window.once("ready-to-show", () => window.show());
  await window.loadURL(url);
}

app.whenReady().then(start).catch(async (error) => {
  await dialog.showMessageBox({
    type: "error",
    title: "تعذّر تشغيل ALG-BOOKS",
    message: "تعذّر بدء خادم التطبيق المحلي.",
    detail: error instanceof Error ? error.message : String(error),
  });
  app.quit();
});

app.on("before-quit", () => {
  if (server && server.exitCode === null) server.kill();
});

app.on("window-all-closed", () => app.quit());
