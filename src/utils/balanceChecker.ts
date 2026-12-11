export type CoinType = 'BTC' | 'ETH' | 'SOL';

function isValidAddress(coin: CoinType, addr: string): boolean {
  if (!addr || addr.length > 128) return false;
  if (coin === 'ETH') return /^0x[a-fA-F0-9]{40}$/.test(addr);
  if (coin === 'BTC') return /^[a-zA-Z0-9]{25,90}$/.test(addr);
  if (coin === 'SOL') return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(addr);
  return false;
}

async function directClientLookup(coin: CoinType, addr: string): Promise<string> {
  if (!isValidAddress(coin, addr)) return 'NOT FOUND';

  if (coin === 'BTC') {
    const res = await fetch(
      `https://blockstream.info/api/address/${encodeURIComponent(addr)}`
    );
    if (!res.ok) return 'NOT FOUND';
    const data = (await res.json()) as {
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

  if (coin === 'ETH') {
    const res = await fetch('https://ethereum-rpc.publicnode.com', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'eth_getBalance',
        params: [addr, 'latest'],
      }),
    });
    if (!res.ok) return 'NOT FOUND';
    const data = (await res.json()) as { result?: string };
    if (typeof data.result === 'string' && data.result.startsWith('0x')) {
      const wei = BigInt(data.result);
      const whole = wei / 1000000000000000000n;
      const rem = wei % 1000000000000000000n;
      return `${(Number(whole) + Number(rem) / 1e18).toFixed(4)} ETH`;
    }
    return 'NOT FOUND';
  }

  const res = await fetch('https://api.mainnet-beta.solana.com', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'getBalance',
      params: [addr],
    }),
  });
  if (!res.ok) return 'NOT FOUND';
  const data = (await res.json()) as { result?: { value?: number } };
  if (data.result && typeof data.result.value === 'number') {
    return `${(data.result.value / 1e9).toFixed(4)} SOL`;
  }
  return 'NOT FOUND';
}

/**
 * Checks public wallet balance via `/api/balance` (Express in dev or Netlify Function in prod),
 * and automatically falls back to CORS-enabled public blockchain APIs for static Netlify Drop deploys.
 */
export async function checkWalletBalance(coin: CoinType, rawAddress: string): Promise<string> {
  const addr = rawAddress.trim();
  if (!addr) return 'EMPTY';

  try {
    const response = await fetch(
      `/api/balance?coin=${encodeURIComponent(coin)}&address=${encodeURIComponent(addr)}`
    );
    const contentType = response.headers.get('content-type') || '';
    if (response.ok && contentType.includes('application/json')) {
      const data = (await response.json()) as { balance?: string };
      if (data.balance) return data.balance;
    }
  } catch {
    // Fall back to direct browser lookup when deployed as pure static site
  }

  try {
    return await directClientLookup(coin, addr);
  } catch {
    return 'ERROR';
  }
}
