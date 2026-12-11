import { useState, useEffect } from 'react';
import {
  X,
  Smartphone,
  ShieldCheck,
  ArrowUpRight,
  Lock,
  CheckCircle2,
  Share2,
  CloudOff,
} from 'lucide-react';
import { SUPPORT_LINK } from './RecoveryConsole';

export type DrawerTab = 'guide' | 'android' | 'privacy';

interface AppDetailsDrawerProps {
  open: boolean;
  activeTab: DrawerTab;
  onTabChange: (tab: DrawerTab) => void;
  onClose: () => void;
  onOpenAndroidTesting: () => void;
}

type PreviewScreen = 'recover' | 'generate' | 'checker' | 'safety';

export function AppDetailsDrawer({
  open,
  activeTab,
  onTabChange,
  onClose,
  onOpenAndroidTesting,
}: AppDetailsDrawerProps) {
  const [previewScreen, setPreviewScreen] = useState<PreviewScreen>('recover');

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-black/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="App details and guide"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-lg flex-col border-l border-white/[0.1] bg-[#10141A] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] px-5 py-4">
          <div className="flex items-center gap-3">
            <img
              src="/icon.jpeg"
              alt="WB Wallet Recovery Pro"
              referrerPolicy="no-referrer"
              className="h-9 w-9 rounded-lg object-cover"
            />
            <div>
              <h2 className="font-display text-sm font-bold text-white">
                WB Wallet Recovery Pro
              </h2>
              <p className="text-xs text-neutral-400">By SAMBOI · v1.0.0 · Zero-Server</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close app details drawer"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/[0.08] bg-[#181D25] text-neutral-300 transition-colors hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Drawer Tabs */}
        <div className="border-b border-white/[0.07] px-5 py-3">
          <div
            role="tablist"
            aria-label="App details sections"
            className="grid grid-cols-3 gap-1 rounded-xl bg-[#181D25] p-1"
          >
            {(
              [
                { key: 'guide', label: 'How It Works' },
                { key: 'android', label: 'Play Store' },
                { key: 'privacy', label: 'Privacy & Pro' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.key}
                onClick={() => onTabChange(tab.key)}
                className={`cursor-pointer whitespace-nowrap rounded-lg py-2 text-xs font-semibold transition-colors ${
                  activeTab === tab.key
                    ? 'bg-[#2B3139] text-[#F3BA2F]'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Drawer Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          {activeTab === 'guide' && (
            <div className="space-y-5">
              <div>
                <h3 className="font-display text-base font-bold text-white">
                  What Pos 1 – Pos 24 Mean
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-neutral-300">
                  Each <span className="font-mono font-semibold text-[#F3BA2F]">Pos</span> button
                  represents the exact position of the{' '}
                  <strong className="text-white">1 missing word</strong> in your 12-word or 24-word
                  wallet phrase (<span className="font-mono text-white">Pos 1</span> = 1st word,{' '}
                  <span className="font-mono text-white">Pos 2</span> = 2nd word, up to{' '}
                  <span className="font-mono text-white">Pos 24</span>).
                </p>
              </div>

              <div className="rounded-xl border border-white/[0.08] bg-[#151A22] p-4">
                <p className="text-xs font-semibold text-[#F3BA2F]">
                  Quick Example: Recovering 1 Missing Word
                </p>
                <ol className="mt-2.5 space-y-2 text-xs leading-relaxed text-neutral-300">
                  <li>
                    <span className="font-mono font-bold text-white">1.</span> You have a 12-word
                    wallet phrase (MetaMask, Trust Wallet, Ledger), know 11 words, and lost word #4.
                  </li>
                  <li>
                    <span className="font-mono font-bold text-white">2.</span> Paste the 11 known
                    words in order into the <strong className="text-white">Recover</strong> input
                    box.
                  </li>
                  <li>
                    <span className="font-mono font-bold text-white">3.</span> Tap{' '}
                    <span className="font-mono font-semibold text-[#66BB6A]">Pos 4</span>. The app
                    tests all 2,048 English BIP39 words in slot #4 locally and lists every valid
                    phrase that passes checksum validation.
                  </li>
                </ol>
              </div>

              <div className="space-y-4 border-t border-white/[0.07] pt-4">
                <div>
                  <h4 className="font-display text-sm font-bold text-white">
                    01. Pos 1–11 (Free) &amp; Pos 12–24 (Pro)
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-neutral-400">
                    Positions 1–11 work free. Unlocking the one-time Pro License ($100) opens
                    positions 12–24 for 12th-word and full 24-word recovery.
                  </p>
                </div>

                <div>
                  <h4 className="font-display text-sm font-bold text-white">
                    02. Fix Order (Turbo Word Sorting — Pro)
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-neutral-400">
                    Have all 12 or 24 words written down in the wrong order? Paste them and tap{' '}
                    <strong className="text-neutral-200">Fix Order</strong> to test shuffled
                    arrangements locally until valid BIP39 phrases are found.
                  </p>
                </div>

                <div>
                  <h4 className="font-display text-sm font-bold text-white">
                    03. Generate &amp; Checker
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-neutral-400">
                    Use <strong className="text-neutral-200">Generate</strong> to create new
                    high-entropy 12/24-word BIP39 phrases offline, and{' '}
                    <strong className="text-neutral-200">Checker</strong> to verify public BTC,
                    ETH, or SOL wallet balances.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'android' && (
            <div className="space-y-5">
              {/* Official Google Play Listing Card */}
              <div className="rounded-xl border border-white/[0.09] bg-[#151A22] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img
                      src="/icon.jpeg"
                      alt="WB Wallet Recovery Pro icon"
                      referrerPolicy="no-referrer"
                      className="h-14 w-14 rounded-xl object-cover"
                    />
                    <div>
                      <h3 className="font-display text-base font-bold text-white">
                        WB Wallet Recovery Pro
                      </h3>
                      <p className="text-xs font-semibold text-[#66BB6A]">SAMBOI</p>
                      <p className="mt-0.5 text-[11px] text-neutral-400">
                        Tools · Rated for 3+ · In-App Purchases
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 border-y border-white/[0.07] py-3 text-center">
                  <div>
                    <p className="font-mono text-xs font-bold text-white tabular-nums">v1.0.0</p>
                    <p className="text-[10px] text-neutral-400">Version</p>
                  </div>
                  <div>
                    <p className="font-mono text-xs font-bold text-white tabular-nums">30 MB</p>
                    <p className="text-[10px] text-neutral-400">Download Size</p>
                  </div>
                  <div>
                    <p className="font-mono text-xs font-bold text-white">Android 7.0+</p>
                    <p className="text-[10px] text-neutral-400">Requires</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAndroidTesting();
                  }}
                  className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#F3BA2F] py-2.5 text-xs font-bold text-[#0B0E11] transition-opacity hover:opacity-90"
                >
                  <Smartphone className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Join Android Closed Testing on Google Play</span>
                </button>
              </div>

              {/* Interactive Android Screen Previews (Zero Broken Images!) */}
              <div>
                <div className="mb-2.5 flex items-center justify-between">
                  <p className="text-xs font-semibold text-neutral-200">
                    Android App Screen Previews
                  </p>
                  <div className="flex gap-1">
                    {(
                      [
                        { id: 'recover', label: 'Recover' },
                        { id: 'generate', label: 'Generate' },
                        { id: 'checker', label: 'Checker' },
                        { id: 'safety', label: 'Data Safety' },
                      ] as const
                    ).map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setPreviewScreen(s.id)}
                        className={`cursor-pointer rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                          previewScreen === s.id
                            ? 'bg-[#2B3139] text-[#F3BA2F]'
                            : 'text-neutral-400 hover:text-white'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Crisp Native Phone Preview Card */}
                <div className="rounded-2xl border border-white/[0.1] bg-[#0B0E11] p-4">
                  <div className="mx-auto max-w-[260px] rounded-xl border border-white/[0.08] bg-[#0B0E11] p-3">
                    <div className="mb-2.5 flex flex-col items-center">
                      <img
                        src="/icon.jpeg"
                        alt="App logo"
                        referrerPolicy="no-referrer"
                        className="h-8 w-8 rounded-lg object-cover"
                      />
                      <span className="mt-1 text-[10px] font-bold text-[#F3BA2F]">
                        WB WALLET RECOVERY PRO
                      </span>
                    </div>

                    {previewScreen === 'recover' && (
                      <div className="space-y-2">
                        <div className="rounded-md bg-[#15181D] p-2 text-[9px] text-neutral-500">
                          Paste words here...
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          <div className="rounded bg-[#222] py-1.5 text-center text-[8px] font-bold text-white">
                            FIX ORDER
                          </div>
                          <div className="rounded bg-[#222] py-1.5 text-center text-[8px] font-bold text-white">
                            RESET
                          </div>
                        </div>
                        <div className="grid grid-cols-4 gap-1">
                          {Array.from({ length: 16 }, (_, i) => (
                            <div
                              key={i}
                              className={`flex items-center justify-center gap-0.5 rounded py-1 text-[7px] font-bold ${
                                i > 10
                                  ? 'bg-[#222] text-neutral-400'
                                  : 'bg-[#2E7D32] text-white'
                              }`}
                            >
                              <span>Pos {i + 1}</span>
                              {i > 10 && <Lock className="h-2 w-2 text-[#F3BA2F]" />}
                            </div>
                          ))}
                        </div>
                        <div className="rounded bg-[#F3BA2F] py-1.5 text-center text-[8px] font-bold text-black">
                          UNLOCK PRO LICENSE ($100)
                        </div>
                      </div>
                    )}

                    {previewScreen === 'generate' && (
                      <div className="space-y-2">
                        <div className="rounded-md bg-[#007AFF] py-2 text-center text-[8px] font-bold text-white">
                          GENERATE 12 WORDS
                        </div>
                        <div className="rounded-md bg-[#007AFF] py-2 text-center text-[8px] font-bold text-white">
                          GENERATE 24 WORDS
                        </div>
                        <div className="grid grid-cols-2 gap-1.5 pt-1">
                          <div className="rounded bg-[#F3BA2F] py-1.5 text-center text-[8px] font-bold text-black">
                            COPY ALL
                          </div>
                          <div className="rounded border border-white/15 bg-[#222] py-1.5 text-center text-[8px] font-bold text-white">
                            CLEAR LIST
                          </div>
                        </div>
                        <div className="rounded bg-[#15181D] p-2 font-mono text-[8px] text-[#4CAF50]">
                          ceiling beach gas banner welcome visa elevator oil...
                        </div>
                      </div>
                    )}

                    {previewScreen === 'checker' && (
                      <div className="space-y-2.5">
                        <div className="rounded-md bg-[#15181D] p-2 text-[9px] text-neutral-500">
                          Enter Wallet Address...
                        </div>
                        <div className="grid grid-cols-3 gap-1.5">
                          <div className="rounded bg-[#F3BA2F] py-1.5 text-center text-[8px] font-bold text-black">
                            BTC
                          </div>
                          <div className="rounded bg-[#F3BA2F] py-1.5 text-center text-[8px] font-bold text-black">
                            ETH
                          </div>
                          <div className="rounded bg-[#F3BA2F] py-1.5 text-center text-[8px] font-bold text-black">
                            SOL
                          </div>
                        </div>
                        <div className="rounded-lg bg-[#1E2329] py-4 text-center font-mono text-base font-bold text-[#F3BA2F]">
                          0.0000
                        </div>
                      </div>
                    )}

                    {previewScreen === 'safety' && (
                      <div className="space-y-2.5 rounded-lg bg-[#151A22] p-3 text-left">
                        <div className="flex items-start gap-2">
                          <Share2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#66BB6A]" />
                          <div>
                            <p className="text-[10px] font-bold text-white">
                              No data shared with third parties
                            </p>
                            <p className="text-[9px] text-neutral-400">
                              Verified on Google Play Data Safety
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <CloudOff className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#66BB6A]" />
                          <div>
                            <p className="text-[10px] font-bold text-white">No data collected</p>
                            <p className="text-[9px] text-neutral-400">
                              All BIP39 recovery runs offline locally
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F3BA2F]" />
                          <div>
                            <p className="text-[10px] font-bold text-white">
                              Android 7.0+ Compatible
                            </p>
                            <p className="text-[9px] text-neutral-400">
                              Updated Oct 22, 2026 · 30 MB
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Release Specs */}
              <dl className="space-y-2 rounded-xl border border-white/[0.07] bg-[#151A22] p-4 text-xs">
                <div className="flex justify-between">
                  <dt className="text-neutral-400">Developer</dt>
                  <dd className="font-semibold text-white">SAMBOI</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-neutral-400">Updated on</dt>
                  <dd className="text-white tabular-nums">Oct 22, 2026</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-neutral-400">Content Rating</dt>
                  <dd className="text-white">Rated for 3+</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-neutral-400">Data Safety</dt>
                  <dd className="text-[#66BB6A]">No data collected or shared</dd>
                </div>
              </dl>
            </div>
          )}

          {activeTab === 'privacy' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-white/[0.08] bg-[#151A22] p-4">
                <div className="flex items-center gap-2 text-[#F3BA2F]">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <h3 className="font-display text-sm font-bold text-white">
                    Zero-Server Architecture &amp; Data Safety
                  </h3>
                </div>
                <ul className="mt-3 space-y-2 text-xs leading-relaxed text-neutral-300">
                  <li>• No data shared with third parties</li>
                  <li>• No personal or seed phrase data collected</li>
                  <li>• No account creation required</li>
                  <li>• No background data sync or phone permissions</li>
                </ul>
              </div>

              <div className="rounded-xl border border-white/[0.08] bg-[#151A22] p-4">
                <div className="flex items-baseline justify-between">
                  <h3 className="font-display text-sm font-bold text-white">
                    Pro License (One-Time)
                  </h3>
                  <span className="font-mono text-base font-bold text-[#F3BA2F] tabular-nums">
                    $100
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-neutral-300">
                  Unlocks missing-word positions 12–24, Turbo Fix Order word-sorting algorithms,
                  and complex 24-word recovery workflows.
                </p>
              </div>

              <div className="rounded-xl border border-white/[0.08] bg-[#151A22] p-4">
                <h3 className="font-display text-sm font-bold text-white">
                  Manual Technical Assistance
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-neutral-300">
                  For high-complexity cases—such as multiple missing words or deeply scrambled
                  phrases—book a manual recovery session with our technical support team.
                </p>
                <a
                  href={SUPPORT_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#F3BA2F] hover:underline"
                >
                  <span>Contact Technical Support</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>

              <p className="text-[11px] leading-relaxed text-neutral-500">
                Disclaimer: WB Wallet Recovery Pro is a technical recovery utility. We do not
                provide financial advice or custodial services. Users are solely responsible for
                the security and backup of their own private keys and seed phrases.
              </p>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
