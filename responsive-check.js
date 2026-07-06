const http = require('http');
const fs = require('fs');
const { spawn } = require('child_process');

const chromePath = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const pages = ['index.html', 'products.html', 'product-detail.html', 'cart.html', 'checkout.html', 'confirmation.html'];
const sizes = [{ w: 390, h: 900 }, { w: 768, h: 1024 }, { w: 1440, h: 1100 }];

function getJson(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', (d) => { data += d; });
      res.on('end', () => {
        try { resolve(JSON.parse(data)); } catch (err) { reject(err); }
      });
    }).on('error', reject);
  });
}

function putJson(url) {
  return new Promise((resolve, reject) => {
    const req = http.request(url, { method: 'PUT' }, (res) => {
      let data = '';
      res.on('data', (d) => { data += d; });
      res.on('end', () => {
        try { resolve(JSON.parse(data)); } catch (err) { reject(err); }
      });
    });
    req.on('error', reject);
    req.end();
  });
}
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

(async () => {
  const port = 9555 + Math.floor(Math.random() * 400);
  const profile = `${__dirname}/.chrome-profile-${Date.now()}`;
  fs.mkdirSync(profile, { recursive: true });
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profile}`,
    'about:blank',
  ], { stdio: 'ignore' });

  let ready = false;
  for (let i = 0; i < 50; i += 1) {
    try {
      await getJson(`http://127.0.0.1:${port}/json/version`);
      ready = true;
      break;
    } catch (err) {
      await wait(200);
    }
  }
  if (!ready) throw new Error('Chrome debugging port did not open');

  const results = [];
  for (const size of sizes) {
    for (const page of pages) {
      const tab = await putJson(`http://127.0.0.1:${port}/json/new?${encodeURIComponent(`http://127.0.0.1:4173/${page}`)}`);
      const ws = new WebSocket(tab.webSocketDebuggerUrl);
      let id = 0;
      const pending = new Map();
      const messages = [];

      ws.onmessage = (event) => {
        const msg = JSON.parse(event.data);
        if (msg.id && pending.has(msg.id)) {
          pending.get(msg.id)(msg);
          pending.delete(msg.id);
        }
        if (msg.method === 'Runtime.consoleAPICalled') {
          messages.push({
            type: msg.params.type,
            text: msg.params.args.map((arg) => arg.value || arg.description || '').join(' '),
          });
        }
        if (msg.method === 'Runtime.exceptionThrown') {
          messages.push({
            type: 'exception',
            text: `${msg.params.exceptionDetails.text} ${msg.params.exceptionDetails.exception?.description || ''}`,
          });
        }
        if (msg.method === 'Log.entryAdded') {
          messages.push({ type: msg.params.entry.level, text: msg.params.entry.text });
        }
      };

      await new Promise((resolve) => { ws.onopen = resolve; });
      const send = (method, params = {}) => new Promise((resolve) => {
        const messageId = ++id;
        pending.set(messageId, resolve);
        ws.send(JSON.stringify({ id: messageId, method, params }));
      });

      await send('Runtime.enable');
      await send('Log.enable');
      await send('Page.enable');
      await send('Emulation.setDeviceMetricsOverride', {
        width: size.w,
        height: size.h,
        deviceScaleFactor: 1,
        mobile: size.w < 700,
      });
      await send('Page.navigate', { url: `http://127.0.0.1:4173/${page}` });
      await wait(1800);

      const evalRes = await send('Runtime.evaluate', {
        returnByValue: true,
        expression: `(() => {
          const de = document.documentElement;
          const body = document.body;
          const overflowing = [...document.querySelectorAll('*')].filter((el) => {
            const r = el.getBoundingClientRect();
            return r.width > 0 && r.height > 0 && (r.right > window.innerWidth + 1 || r.left < -1);
          }).slice(0, 8).map((el) => ({
            tag: el.tagName,
            cls: String(el.className),
            id: el.id,
            left: Math.round(el.getBoundingClientRect().left),
            right: Math.round(el.getBoundingClientRect().right),
            width: Math.round(el.getBoundingClientRect().width),
          }));
          return {
            scrollWidth: Math.max(de.scrollWidth, body.scrollWidth),
            overflow: Math.max(de.scrollWidth, body.scrollWidth) - window.innerWidth,
            overflowing,
          };
        })()`,
      });

      results.push({
        page,
        size: `${size.w}x${size.h}`,
        metrics: evalRes.result.result.value,
        messages: messages.filter((message) => !/favicon/i.test(message.text)),
      });

      ws.close();
      await getJson(`http://127.0.0.1:${port}/json/close/${tab.id}`).catch(() => {});
    }
  }

  chrome.kill();
  console.log(JSON.stringify(results, null, 2));
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
