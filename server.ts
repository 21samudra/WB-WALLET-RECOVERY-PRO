import express from 'express';
import type { Request, Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function resolvePort(): number {
  const portFlagIdx = process.argv.indexOf('--port');
  if (portFlagIdx !== -1 && process.argv[portFlagIdx + 1]) {
    const parsed = Number(process.argv[portFlagIdx + 1]);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  return Number(process.env.PORT || 3000);
}

const PORT = resolvePort();
const HOST = '0.0.0.0';

function isValidAddressFormat(coin: string, addr: string): boolean {
  if (!addr || addr.length > 128) return false;
  if (coin === 'ETH') return /^0x[a-fA-F0-9]{40}$/.test(addr);
  if (coin === 'BTC') return /^[a-zA-Z0-9]{25,90}$/.test(addr);
  if (coin === 'SOL') return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(addr);
  return false;
}

async function fetchWithTimeout(url: string, init?: RequestInit, timeoutMs = 10000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function lookupSolBalance(addr: string): Promise<string> {
  const r = await fetchWithTimeout('https://api.mainnet-beta.solana.com', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'getBalance',
      params: [addr],
    }),
  });
  const d = (await r.json()) as { result?: { value?: number } };
  if (d.result && typeof d.result.value === 'number') {
    return `${(d.result.value / 1e9).toFixed(4)} SOL`;
  }
  return 'NOT FOUND';
}

async function lookupBtcBalance(addr: string): Promise<string> {
  try {
    const r = await fetchWithTimeout(
      `https://blockchain.info/q/addressbalance/${encodeURIComponent(addr)}`
    );
    if (r.ok) {
      const text = (await r.text()).trim();
      const satoshis = Number(text);
      if (text !== '' && Number.isFinite(satoshis)) {
        return `${(satoshis / 1e8).toFixed(4)} BTC`;
      }
    }
  } catch {
    // Fallback to Blockstream API
  }

  const fallback = await fetchWithTimeout(
    `https://blockstream.info/api/address/${encodeURIComponent(addr)}`
  );
  if (!fallback.ok) return 'NOT FOUND';
  const data = (await fallback.json()) as {
    chain_stats?: { funded_txo_sum?: number; spent_txo_sum?: number };
  };
  if (
    data.chain_stats &&
    typeof data.chain_stats.funded_txo_sum === 'number' &&
    typeof data.chain_stats.spent_txo_sum === 'number'
  ) {
    const sats = data.chain_stats.funded_txo_sum - data.chain_stats.spent_txo_sum;
    return `${(sats / 1e8).toFixed(4)} BTC`;
  }
  return 'NOT FOUND';
}

async function lookupEthBalance(addr: string): Promise<string> {
  try {
    const r = await fetchWithTimeout(
      `https://api.blockcypher.com/v1/eth/main/addrs/${encodeURIComponent(addr)}/balance`
    );
    if (r.ok) {
      const d = (await r.json()) as { balance?: number };
      if (typeof d.balance === 'number') {
        return `${(d.balance / 1e18).toFixed(4)} ETH`;
      }
    }
  } catch {
    // Fallback to public Ethereum JSON-RPC
  }

  const rpc = await fetchWithTimeout('https://ethereum-rpc.publicnode.com', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'eth_getBalance',
      params: [addr, 'latest'],
    }),
  });
  if (!rpc.ok) return 'NOT FOUND';
  const data = (await rpc.json()) as { result?: string };
  if (typeof data.result === 'string' && data.result.startsWith('0x')) {
    const wei = BigInt(data.result);
    const whole = wei / 1000000000000000000n;
    const rem = wei % 1000000000000000000n;
    const frac = Number(rem) / 1e18;
    return `${(Number(whole) + frac).toFixed(4)} ETH`;
  }
  return 'NOT FOUND';
}

async function startServer() {
  const app = express();

  app.get('/api/balance', async (req: Request, res: Response) => {
    const coin = String(req.query.coin || '').toUpperCase();
    const addr = String(req.query.address || '').trim();

    if (!addr) {
      res.json({ balance: 'EMPTY' });
      return;
    }

    if (coin !== 'BTC' && coin !== 'ETH' && coin !== 'SOL') {
      res.status(400).json({ balance: 'ERROR' });
      return;
    }

    if (!isValidAddressFormat(coin, addr)) {
      res.json({ balance: 'NOT FOUND' });
      return;
    }

    try {
      let balance = 'NOT FOUND';
      if (coin === 'SOL') {
        balance = await lookupSolBalance(addr);
      } else if (coin === 'BTC') {
        balance = await lookupBtcBalance(addr);
      } else if (coin === 'ETH') {
        balance = await lookupEthBalance(addr);
      }
      res.json({ balance });
    } catch {
      res.json({ balance: 'ERROR' });
    }
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        allowedHosts: true,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`Server listening on http://${HOST}:${PORT}`);
  });
}

startServer();
