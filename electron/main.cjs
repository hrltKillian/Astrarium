/**
 * Electron shell of the game (GDD §14.12): the built page from dist/, in a locked-down window
 * (no Node in the page, isolated context, sandbox). With --smoke, it waits for the title
 * screen, fails on any console error, then quits: a check that the web build runs as an app.
 */
const { app, BrowserWindow } = require('electron');
const path = require('node:path');

const SMOKE = process.argv.includes('--smoke');
const SMOKE_TIMEOUT_MS = 20000;
const POLL_MS = 250;
const TITLE_SHOWN = "Boolean(document.querySelector('#ui-root button'))";

function createWindow() {
  const window = new BrowserWindow({
    width: 1280,
    height: 720,
    show: !SMOKE,
    backgroundColor: '#070a1c',
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  window.setMenuBarVisibility(false);
  void window.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  return window;
}

function finish(passed, reason) {
  console.log(passed ? 'Electron smoke test passed' : `Electron smoke test failed: ${reason}`);
  app.exit(passed ? 0 : 1);
}

function smoke(window) {
  const errors = [];
  const { webContents } = window;
  webContents.on('console-message', (details) => {
    if (details.level === 'error') errors.push(details.message);
  });
  webContents.on('did-fail-load', (_event, _code, description) => {
    finish(false, description);
  });
  webContents.on('render-process-gone', (_event, details) => {
    finish(false, details.reason);
  });
  const started = Date.now();
  const poll = async () => {
    if (errors.length > 0) return finish(false, errors.join('\n'));
    if (await webContents.executeJavaScript(TITLE_SHOWN)) return finish(true);
    if (Date.now() - started > SMOKE_TIMEOUT_MS) return finish(false, 'the title never showed');
    setTimeout(() => void poll(), POLL_MS);
  };
  webContents.once('did-finish-load', () => void poll());
}

void app.whenReady().then(() => {
  const window = createWindow();
  if (SMOKE) smoke(window);
});

app.on('window-all-closed', () => {
  app.quit();
});
