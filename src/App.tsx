import { useState, useRef, useEffect, useCallback } from 'react';
import { Lock, Globe, Check } from 'lucide-react';
import {
  findMissingWordsAtPosition,
  generateMnemonicWords,
  isValidMnemonic,
  shuffleWords,
} from './utils/bip39Helper';
import { copyToClipboard } from './utils/clipboard';
import { AlertDialog, type AlertState } from './components/AlertDialog';

type TabKey = 'FIND' | 'GEN' | 'CHK';
type CoinType = 'BTC' | 'ETH' | 'SOL';

const SUPPORT_LINK = 'https://linktr.ee/samudramatak';

export default function App() {
  const [tab, setTab] = useState<TabKey>('FIND');
  const [seeds, setSeeds] = useState<string[]>([]);
  const [recIn, setRecIn] = useState('');
  const [chkIn, setChkIn] = useState('');
  const [balRes, setBalRes] = useState('0.0000');
  const [isChecking, setIsChecking] = useState(false);
  const [isPro, setIsPro] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [alertState, setAlertState] = useState<AlertState | null>(null);

  const tRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const runningRef = useRef(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      runningRef.current = false;
      if (tRef.current) clearTimeout(tRef.current);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const stopTurbo = useCallback(() => {
    runningRef.current = false;
    setIsRunning(false);
    if (tRef.current) {
      clearTimeout(tRef.current);
      tRef.current = null;
    }
  }, []);

  // --- BILLING (Web Simulation matching original Expo fallback) ---
  const handleUnlock = useCallback(() => {
    if (isPro) {
      setAlertState({
        title: 'Pro Active',
        message: 'Your Pro License is already unlocked.',
      });
      return;
    }
    setAlertState({
      title: 'Pro Upgrade',
      message: 'Simulate Payment?',
      buttons: [
        { text: 'Cancel', variant: 'secondary' },
        {
          text: 'Pay $100',
          variant: 'primary',
          onPress: () => setIsPro(true),
        },
      ],
    });
  }, [isPro]);

  // --- RECOVERY LOGIC ---
  const findWord = (index: number) => {
    if (index > 11 && !isPro) {
      setAlertState({
        title: 'Pro Required',
        message: 'Positions 12-24 require Pro ($100).',
        buttons: [
          { text: 'Cancel', variant: 'secondary' },
          { text: 'Buy', variant: 'primary', onPress: handleUnlock },
        ],
      });
      return;
    }

    const w = recIn
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter((x) => x !== '');

    if (w.length !== 11 && w.length !== 23) {
      setAlertState({
        title: 'Error',
        message: 'Enter 11 or 23 words.',
      });
      return;
    }

    const found = findMissingWordsAtPosition(w, index);
    if (found.length === 0) {
      setAlertState({
        title: 'No Matches',
        message: `No valid BIP39 word found at Pos ${index}. Verify the entered words are valid BIP39 English words.`,
      });
      return;
    }
    setSeeds((prev) => [...found, ...prev]);
  };

  const fixOrder = () => {
    if (!isPro) {
      setAlertState({
        title: 'Pro Required',
        message: 'Turbo Fix Order is a Pro feature.',
        buttons: [
          { text: 'Cancel', variant: 'secondary' },
          { text: 'Buy', variant: 'primary', onPress: handleUnlock },
        ],
      });
      return;
    }

    if (runningRef.current) {
      stopTurbo();
      return;
    }

    const words = recIn
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter((x) => x !== '');

    if (words.length < 12) {
      setAlertState({
        title: 'Error',
        message: 'Enter words.',
      });
      return;
    }

    runningRef.current = true;
    setIsRunning(true);

    const runTurbo = () => {
      if (!runningRef.current) return;
      const batch: string[] = [];
      for (let i = 0; i < 100; i++) {
        const candidate = shuffleWords(words).join(' ');
        if (isValidMnemonic(candidate)) {
          batch.push(candidate);
        }
      }
      if (batch.length > 0) {
        setSeeds((prev) => [...batch, ...prev].slice(0, 500));
      }
      tRef.current = setTimeout(() => {
        if (runningRef.current) {
          runTurbo();
        }
      }, 0);
    };

    runTurbo();
  };

  // --- GENERATE LOGIC ---
  const handleGenerate = (wordCount: 12 | 24) => {
    const mnemonic = generateMnemonicWords(wordCount);
    setSeeds((prev) => [mnemonic, ...prev]);
  };

  // --- ASSET CHECKER (BTC, ETH, SOL) ---
  const checkBalance = async (coin: CoinType) => {
    const addr = chkIn.trim();
    if (!addr) {
      setBalRes('EMPTY');
      return;
    }

    setIsChecking(true);
    setBalRes('SCANNING...');

    try {
      const response = await fetch(
        `/api/balance?coin=${encodeURIComponent(coin)}&address=${encodeURIComponent(addr)}`
      );
      if (!response.ok) {
        setBalRes('ERROR');
        return;
      }
      const data = (await response.json()) as { balance?: string };
      setBalRes(data.balance ?? 'NOT FOUND');
    } catch {
      setBalRes('ERROR');
    } finally {
      setIsChecking(false);
    }
  };

  // --- CLIPBOARD ACTIONS ---
  const handleCopyAll = async () => {
    const ok = await copyToClipboard(seeds.join('\n'));
    setAlertState({
      title: ok ? 'Copied!' : 'Copy Failed',
      message: ok
        ? `${seeds.length} seed phrase${seeds.length === 1 ? '' : 's'} copied to clipboard.`
        : 'Unable to access clipboard in this browser.',
    });
  };

  const handleCopySingle = async (phrase: string, index: number) => {
    await copyToClipboard(phrase);
    setCopiedIndex(index);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopiedIndex(null), 1500);
  };

  return (
    <div className="min-h-screen bg-[#0B0E11] text-white">
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col pb-12 pt-8">
        {/* Header */}
        <header className="mb-4 flex flex-col items-center px-4">
          <img
            src="/icon.jpeg"
            alt="WB Wallet Recovery Pro logo"
            className="h-[54px] w-[54px] rounded-[10px] object-cover shadow-md"
          />
          <h1 className="mt-2 text-sm font-bold tracking-wide text-[#F3BA2F]">
            WB WALLET RECOVERY PRO
          </h1>
        </header>

        {/* Navigation Tabs */}
        <nav
          aria-label="Primary sections"
          className="mx-4 mb-4 flex rounded-[10px] bg-[#1E2329] p-1"
        >
          {(
            [
              { key: 'FIND', label: 'RECOVER' },
              { key: 'GEN', label: 'GENERATE' },
              { key: 'CHK', label: 'CHECKER' },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`flex-1 cursor-pointer rounded-[8px] py-3 text-[11px] font-bold tracking-wider transition-colors ${
                tab === item.key
                  ? 'bg-[#2B3139] text-[#F3BA2F]'
                  : 'text-[#F3BA2F]/75 hover:text-[#F3BA2F]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Main Content */}
        <main className="flex-1">
          {tab === 'FIND' && (
            <section className="px-4">
              <textarea
                aria-label="Seed words input"
                className="mb-2.5 h-[76px] w-full resize-none rounded-[10px] bg-[#15181D] p-3 text-sm text-white placeholder-[#666] outline-none ring-1 ring-transparent focus:ring-[#F3BA2F]/60"
                placeholder="Paste words here..."
                value={recIn}
                onChange={(e) => setRecIn(e.target.value)}
                spellCheck={false}
                autoCapitalize="none"
                autoCorrect="off"
              />

              <div className="mb-3 flex justify-between gap-2.5">
                <button
                  type="button"
                  onClick={fixOrder}
                  className={`w-[48%] cursor-pointer rounded-[8px] py-3 text-[11px] font-bold tracking-wide text-white transition-opacity hover:opacity-90 active:opacity-80 ${
                    isRunning ? 'bg-[#FF3B30]' : 'bg-[#222]'
                  }`}
                >
                  {isRunning ? 'STOP' : 'FIX ORDER'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopTurbo();
                    setRecIn('');
                    setSeeds([]);
                  }}
                  className="w-[48%] cursor-pointer rounded-[8px] bg-[#222] py-3 text-[11px] font-bold tracking-wide text-white transition-opacity hover:opacity-90 active:opacity-80"
                >
                  RESET
                </button>
              </div>

              {/* 24-Position Recovery Grid */}
              <div className="grid grid-cols-4 gap-2">
                {Array.from({ length: 24 }, (_, i) => {
                  const locked = i > 10 && !isPro;
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => findWord(i + 1)}
                      className={`flex cursor-pointer items-center justify-center gap-1 rounded-[6px] px-1 py-2.5 text-[11px] font-bold text-white transition-opacity hover:opacity-90 active:opacity-80 ${
                        locked ? 'bg-[#222] text-neutral-300' : 'bg-[#2E7D32]'
                      }`}
                    >
                      <span>Pos {i + 1}</span>
                      {locked && (
                        <Lock className="h-3 w-3 shrink-0 text-[#F3BA2F]" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Premium Box */}
              <div className="mt-3 rounded-[10px] bg-[#1E2329] p-2.5">
                <button
                  type="button"
                  onClick={handleUnlock}
                  className={`w-full cursor-pointer rounded-[8px] py-3 text-[11px] font-bold tracking-wide transition-opacity hover:opacity-90 active:opacity-80 ${
                    isPro
                      ? 'bg-[#2E7D32] text-white'
                      : 'bg-[#F3BA2F] text-black'
                  }`}
                >
                  {isPro
                    ? 'PRO LICENSE UNLOCKED'
                    : 'UNLOCK PRO LICENSE ($100)'}
                </button>
                <a
                  href={SUPPORT_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-[8px] bg-white py-3 text-[11px] font-bold tracking-wide text-[#4285F4] transition-opacity hover:opacity-90 active:opacity-80"
                >
                  <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>CONTACT SUPPORT</span>
                </a>
              </div>
            </section>
          )}

          {tab === 'GEN' && (
            <section className="px-4">
              <button
                type="button"
                onClick={() => handleGenerate(12)}
                className="mb-2.5 w-full cursor-pointer rounded-[10px] bg-[#007AFF] py-4 text-xs font-bold tracking-wide text-white transition-opacity hover:opacity-90 active:opacity-80"
              >
                GENERATE 12 WORDS
              </button>
              <button
                type="button"
                onClick={() => handleGenerate(24)}
                className="mb-2.5 w-full cursor-pointer rounded-[10px] bg-[#007AFF] py-4 text-xs font-bold tracking-wide text-white transition-opacity hover:opacity-90 active:opacity-80"
              >
                GENERATE 24 WORDS
              </button>
            </section>
          )}

          {tab === 'CHK' && (
            <section className="px-4">
              <input
                type="text"
                aria-label="Wallet address input"
                className="mb-3.5 w-full rounded-[10px] bg-[#15181D] p-4 text-sm text-white placeholder-[#666] outline-none ring-1 ring-transparent focus:ring-[#F3BA2F]/60"
                placeholder="Enter Wallet Address..."
                value={chkIn}
                onChange={(e) => setChkIn(e.target.value)}
                spellCheck={false}
                autoCapitalize="none"
                autoCorrect="off"
              />

              <div className="mb-3 flex justify-between gap-2.5">
                {(['BTC', 'ETH', 'SOL'] as const).map((coin) => (
                  <button
                    key={coin}
                    type="button"
                    disabled={isChecking}
                    onClick={() => checkBalance(coin)}
                    className="w-[31%] cursor-pointer rounded-[8px] bg-[#F3BA2F] py-3 text-xs font-bold text-black transition-opacity hover:opacity-90 active:opacity-80 disabled:opacity-50"
                  >
                    {coin}
                  </button>
                ))}
              </div>

              <div className="mt-2.5 flex items-center justify-center rounded-[15px] bg-[#1E2329] p-6">
                <span className="font-mono text-2xl font-bold tabular-nums text-[#F3BA2F]">
                  {balRes}
                </span>
              </div>
            </section>
          )}

          {/* Results List Area */}
          {seeds.length > 0 && (tab === 'FIND' || tab === 'GEN') && (
            <section className="mt-5 px-4 pb-8">
              <div className="mb-2.5 flex justify-between gap-2.5">
                <button
                  type="button"
                  onClick={handleCopyAll}
                  className="w-[48%] cursor-pointer rounded-[8px] bg-[#F3BA2F] py-2.5 text-[11px] font-bold tracking-wide text-black transition-opacity hover:opacity-90 active:opacity-80"
                >
                  COPY ALL ({seeds.length})
                </button>
                <button
                  type="button"
                  onClick={() => setSeeds([])}
                  className="w-[48%] cursor-pointer rounded-[8px] border border-[#444] bg-[#222] py-2.5 text-[11px] font-bold tracking-wide text-white transition-opacity hover:opacity-90 active:opacity-80"
                >
                  CLEAR LIST
                </button>
              </div>

              <div className="space-y-1.5">
                {seeds.map((s, i) => (
                  <div
                    key={`${i}-${s.slice(0, 12)}`}
                    className="flex items-center gap-2 rounded-[8px] bg-[#15181D] p-2.5"
                  >
                    <p className="flex-1 break-words font-mono text-xs leading-relaxed text-[#4CAF50]">
                      {s}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleCopySingle(s, i)}
                      className="flex shrink-0 cursor-pointer items-center gap-1 rounded-[4px] bg-[#2B3139] px-2.5 py-1.5 text-[10px] font-bold text-[#F3BA2F] transition-opacity hover:opacity-90 active:opacity-80"
                    >
                      {copiedIndex === i ? (
                        <>
                          <Check className="h-3 w-3" aria-hidden="true" />
                          <span>COPIED</span>
                        </>
                      ) : (
                        'COPY'
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>

      <AlertDialog alert={alertState} onClose={() => setAlertState(null)} />
    </div>
  );
}
