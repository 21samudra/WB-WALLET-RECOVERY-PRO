import { useState, useRef, useEffect, useCallback } from 'react';
import { Lock, Globe, Check, HelpCircle } from 'lucide-react';
import {
  findMissingWordsAtPosition,
  generateMnemonicWords,
  isValidMnemonic,
  shuffleWords,
} from '../utils/bip39Helper';
import { checkWalletBalance, type CoinType } from '../utils/balanceChecker';
import { copyToClipboard } from '../utils/clipboard';
import { AlertDialog, type AlertState } from './AlertDialog';

type TabKey = 'FIND' | 'GEN' | 'CHK';

export const SUPPORT_LINK = 'https://linktr.ee/samudramatak';

interface RecoveryConsoleProps {
  onOpenGuide: () => void;
}

export function RecoveryConsole({ onOpenGuide }: RecoveryConsoleProps) {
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

  const handleUnlock = useCallback(() => {
    if (isPro) {
      setAlertState({
        title: 'Pro License Active',
        message: 'Positions 12–24 and Turbo Fix Order are unlocked in this session.',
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
        message: `No valid BIP39 word found for Pos ${index}. Check that all entered words are valid English BIP39 words.`,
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

  const handleGenerate = (wordCount: 12 | 24) => {
    const mnemonic = generateMnemonicWords(wordCount);
    setSeeds((prev) => [mnemonic, ...prev]);
  };

  const handleCheckBalance = async (coin: CoinType) => {
    if (!chkIn.trim()) {
      setBalRes('EMPTY');
      return;
    }
    setIsChecking(true);
    setBalRes('SCANNING...');
    const result = await checkWalletBalance(coin, chkIn);
    setBalRes(result);
    setIsChecking(false);
  };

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

  const enteredWordCount = recIn
    .trim()
    .split(/\s+/)
    .filter((x) => x !== '').length;

  const hasResults = seeds.length > 0;

  return (
    <div
      className={`mx-auto w-full px-4 py-5 sm:px-6 lg:py-7 ${
        hasResults && tab === 'FIND' ? 'max-w-6xl' : 'max-w-3xl'
      }`}
    >
      {/* Mode Switcher Row */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Wallet recovery tools"
          className="flex w-full rounded-xl border border-white/[0.08] bg-[#14181F] p-1 sm:w-auto sm:min-w-[340px]"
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
              role="tab"
              aria-selected={tab === item.key}
              onClick={() => setTab(item.key)}
              className={`flex-1 cursor-pointer whitespace-nowrap rounded-lg px-4 py-2.5 text-xs font-bold tracking-wider transition-colors ${
                tab === item.key
                  ? 'bg-[#2B3139] text-[#F3BA2F]'
                  : 'text-neutral-300 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onOpenGuide}
          className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-neutral-300 transition-colors hover:text-[#F3BA2F]"
        >
          <HelpCircle className="h-4 w-4 text-[#F3BA2F]" aria-hidden="true" />
          <span>How Pos 1–24 Works</span>
        </button>
      </div>

      {/* RECOVER TAB */}
      {tab === 'FIND' && (
        <div
          className={
            hasResults
              ? 'grid grid-cols-1 items-start gap-6 lg:grid-cols-12'
              : 'mx-auto w-full'
          }
        >
          {/* Controls Panel */}
          <div
            className={`rounded-2xl border border-white/[0.08] bg-[#12161C] p-5 ${
              hasResults ? 'lg:col-span-5' : ''
            }`}
          >
            <div className="mb-2 flex items-center justify-between gap-2 text-xs">
              <label htmlFor="recover-input" className="font-semibold text-neutral-200">
                Paste 11 or 23 known words &amp; tap the missing Pos 1–24
              </label>
              <span className="shrink-0 font-mono text-neutral-400 tabular-nums">
                {enteredWordCount} word{enteredWordCount === 1 ? '' : 's'}
              </span>
            </div>

            <textarea
              id="recover-input"
              className="mb-3 h-[84px] w-full resize-none rounded-xl border border-white/[0.08] bg-[#0B0E11] p-3.5 font-mono text-sm leading-relaxed text-white placeholder-neutral-500 outline-none focus:border-[#F3BA2F]/70"
              placeholder="Paste words here..."
              value={recIn}
              onChange={(e) => setRecIn(e.target.value)}
              spellCheck={false}
              autoCapitalize="none"
              autoCorrect="off"
            />

            <div className="mb-3.5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={fixOrder}
                className={`cursor-pointer whitespace-nowrap rounded-lg py-2.5 text-xs font-bold tracking-wide text-white transition-opacity hover:opacity-90 ${
                  isRunning
                    ? 'bg-[#FF3B30]'
                    : 'border border-white/[0.08] bg-[#1E2329] hover:bg-[#2B3139]'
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
                className="cursor-pointer whitespace-nowrap rounded-lg border border-white/[0.08] bg-[#1E2329] py-2.5 text-xs font-bold tracking-wide text-white transition-colors hover:bg-[#2B3139]"
              >
                RESET
              </button>
            </div>

            <p className="mb-2 text-[11px] text-neutral-400">
              Pos 1 = 1st missing word, Pos 2 = 2nd word … up to Pos 24. Matching BIP39 phrases
              appear right below.
            </p>

            <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
              {Array.from({ length: 24 }, (_, i) => {
                const locked = i > 10 && !isPro;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => findWord(i + 1)}
                    className={`flex cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-lg px-2 py-2.5 text-xs font-bold transition-opacity hover:opacity-90 active:opacity-80 ${
                      locked
                        ? 'bg-[#1D2229] text-neutral-400'
                        : 'bg-[#2E7D32] text-white'
                    }`}
                  >
                    <span className="tabular-nums">Pos {i + 1}</span>
                    {locked && (
                      <Lock className="h-3 w-3 shrink-0 text-[#F3BA2F]" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Compact Pro & Support Row */}
            <div className="mt-4 grid grid-cols-1 gap-2 rounded-xl border border-white/[0.07] bg-[#181D25] p-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleUnlock}
                className={`w-full cursor-pointer whitespace-nowrap rounded-lg py-2.5 text-xs font-bold tracking-wide transition-opacity hover:opacity-90 ${
                  isPro ? 'bg-[#2E7D32] text-white' : 'bg-[#F3BA2F] text-[#0B0E11]'
                }`}
              >
                {isPro ? 'PRO LICENSE UNLOCKED' : 'UNLOCK PRO ($100)'}
              </button>
              <a
                href={SUPPORT_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-white py-2.5 text-xs font-bold text-[#1A73E8] transition-opacity hover:opacity-90"
              >
                <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>CONTACT SUPPORT</span>
              </a>
            </div>
          </div>

          {/* Recovered Phrases Panel (Only shown once results exist — zero wasted space!) */}
          {hasResults && (
            <div className="rounded-2xl border border-white/[0.08] bg-[#12161C] p-5 lg:col-span-7">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-3.5">
                <div>
                  <h2 className="font-display text-base font-bold text-white">
                    Recovered Seed Phrases
                  </h2>
                  <p className="text-xs text-neutral-400 tabular-nums">
                    {seeds.length} valid BIP39 match{seeds.length === 1 ? '' : 'es'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyAll}
                    className="cursor-pointer whitespace-nowrap rounded-lg bg-[#F3BA2F] px-3.5 py-2 text-xs font-bold text-[#0B0E11] transition-opacity hover:opacity-90"
                  >
                    COPY ALL
                  </button>
                  <button
                    type="button"
                    onClick={() => setSeeds([])}
                    className="cursor-pointer whitespace-nowrap rounded-lg border border-white/[0.12] bg-[#1E2329] px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-[#2B3139]"
                  >
                    CLEAR LIST
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {seeds.map((phrase, idx) => {
                  const words = phrase.split(' ');
                  return (
                    <div
                      key={`${idx}-${phrase.slice(0, 16)}`}
                      className="rounded-xl border border-white/[0.07] bg-[#0B0E11] p-4"
                    >
                      <div className="mb-3 flex items-center justify-between gap-3">
                        <span className="font-mono text-xs text-neutral-400 tabular-nums">
                          #{idx + 1} · {words.length} words
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopySingle(phrase, idx)}
                          className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md bg-[#2B3139] px-3 py-1.5 text-xs font-bold text-[#F3BA2F] transition-opacity hover:opacity-90"
                        >
                          {copiedIndex === idx ? (
                            <>
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>COPIED</span>
                            </>
                          ) : (
                            'COPY'
                          )}
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                        {words.map((word, wIdx) => (
                          <div
                            key={`${idx}-${wIdx}`}
                            className="flex items-baseline gap-2 rounded-lg bg-[#14181F] px-2.5 py-2 font-mono text-xs"
                          >
                            <span className="w-5 shrink-0 text-right text-[10px] text-neutral-500 tabular-nums">
                              {wIdx + 1}.
                            </span>
                            <span className="font-medium text-[#4CAF50]">{word}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* GENERATE TAB: Full-Width Compact Action Bar + Spacious Numbered Results */}
      {tab === 'GEN' && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-white/[0.08] bg-[#12161C] p-5">
            <div className="mb-3.5 flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-base font-bold text-white">
                Offline BIP39 Mnemonic Generator
              </h2>
              <span className="text-xs text-neutral-400">
                Local Web Crypto · Never sent to a server
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => handleGenerate(12)}
                className="w-full cursor-pointer whitespace-nowrap rounded-xl bg-[#007AFF] py-3.5 text-sm font-bold tracking-wide text-white transition-opacity hover:opacity-90 active:opacity-80"
              >
                GENERATE 12 WORDS
              </button>
              <button
                type="button"
                onClick={() => handleGenerate(24)}
                className="w-full cursor-pointer whitespace-nowrap rounded-xl bg-[#007AFF] py-3.5 text-sm font-bold tracking-wide text-white transition-opacity hover:opacity-90 active:opacity-80"
              >
                GENERATE 24 WORDS
              </button>
            </div>
          </div>

          {hasResults && (
            <div className="rounded-2xl border border-white/[0.08] bg-[#12161C] p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-3.5">
                <div>
                  <h3 className="font-display text-base font-bold text-white">
                    Generated Seed Phrases
                  </h3>
                  <p className="text-xs text-neutral-400 tabular-nums">
                    {seeds.length} phrase{seeds.length === 1 ? '' : 's'} ready to check &amp; copy
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyAll}
                    className="cursor-pointer whitespace-nowrap rounded-lg bg-[#F3BA2F] px-3.5 py-2 text-xs font-bold text-[#0B0E11] transition-opacity hover:opacity-90"
                  >
                    COPY ALL
                  </button>
                  <button
                    type="button"
                    onClick={() => setSeeds([])}
                    className="cursor-pointer whitespace-nowrap rounded-lg border border-white/[0.12] bg-[#1E2329] px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-[#2B3139]"
                  >
                    CLEAR LIST
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {seeds.map((phrase, idx) => {
                  const words = phrase.split(' ');
                  return (
                    <div
                      key={`${idx}-${phrase.slice(0, 16)}`}
                      className="rounded-xl border border-white/[0.07] bg-[#0B0E11] p-4"
                    >
                      <div className="mb-3 flex items-center justify-between gap-3">
                        <span className="font-mono text-xs text-neutral-400 tabular-nums">
                          #{idx + 1} · {words.length} words
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopySingle(phrase, idx)}
                          className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md bg-[#2B3139] px-3 py-1.5 text-xs font-bold text-[#F3BA2F] transition-opacity hover:opacity-90"
                        >
                          {copiedIndex === idx ? (
                            <>
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>COPIED</span>
                            </>
                          ) : (
                            'COPY'
                          )}
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                        {words.map((word, wIdx) => (
                          <div
                            key={`${idx}-${wIdx}`}
                            className="flex items-baseline gap-2 rounded-lg bg-[#14181F] px-2.5 py-2 font-mono text-xs"
                          >
                            <span className="w-5 shrink-0 text-right text-[10px] text-neutral-500 tabular-nums">
                              {wIdx + 1}.
                            </span>
                            <span className="font-medium text-[#4CAF50]">{word}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* CHECKER TAB */}
      {tab === 'CHK' && (
        <div className="rounded-2xl border border-white/[0.08] bg-[#12161C] p-6">
          <h2 className="font-display text-base font-bold text-white">
            Multi-Chain Balance Checker
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-neutral-400">
            Verify public wallet balances for Bitcoin (BTC), Ethereum (ETH), or Solana (SOL). Only
            paste public wallet addresses.
          </p>

          <input
            type="text"
            aria-label="Enter public wallet address"
            className="mt-4 w-full rounded-xl border border-white/[0.08] bg-[#0B0E11] px-4 py-3.5 font-mono text-sm text-white placeholder-neutral-500 outline-none focus:border-[#F3BA2F]/70"
            placeholder="Enter Wallet Address..."
            value={chkIn}
            onChange={(e) => setChkIn(e.target.value)}
            spellCheck={false}
            autoCapitalize="none"
            autoCorrect="off"
          />

          <div className="mt-3 grid grid-cols-3 gap-2.5">
            {(['BTC', 'ETH', 'SOL'] as const).map((coin) => (
              <button
                key={coin}
                type="button"
                disabled={isChecking}
                onClick={() => handleCheckBalance(coin)}
                className="cursor-pointer whitespace-nowrap rounded-xl bg-[#F3BA2F] py-3 text-sm font-bold text-[#0B0E11] transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {coin}
              </button>
            ))}
          </div>

          <div className="mt-4 flex min-h-[112px] items-center justify-center rounded-2xl border border-white/[0.07] bg-[#181D25] p-6">
            <span className="font-mono text-3xl font-bold tabular-nums text-[#F3BA2F]">
              {balRes}
            </span>
          </div>
        </div>
      )}

      <AlertDialog alert={alertState} onClose={() => setAlertState(null)} />
    </div>
  );
}
