import { useState, useEffect, type FormEvent } from 'react';
import { Smartphone, X, CheckCircle2, Mail, ArrowUpRight } from 'lucide-react';
import { SUPPORT_LINK } from './RecoveryConsole';

const DEVELOPER_EMAIL = '21samudra@gmail.com';
const STORAGE_KEY = 'wb_android_tester_signup';

interface SavedSignup {
  email: string;
  device: string;
  submittedAt: string;
}

interface AndroidTestingModalProps {
  open: boolean;
  onClose: () => void;
}

function encodeFormData(data: Record<string, string>): string {
  return Object.keys(data)
    .map((key) => `${encodeURIComponent(key)}=${encodeURIComponent(data[key])}`)
    .join('&');
}

export function AndroidTestingModal({ open, onClose }: AndroidTestingModalProps) {
  const [email, setEmail] = useState('');
  const [device, setDevice] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState<SavedSignup | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SavedSignup;
        if (parsed?.email) setSaved(parsed);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedDevice = device.trim();

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Enter a valid Google Play Store email address (for example, name@gmail.com).');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: encodeFormData({
          'form-name': 'android-testers',
          email: trimmedEmail,
          device: trimmedDevice || 'Not specified',
          source: 'wb-wallet-recovery-pro-web',
        }),
      });
    } catch {
      // Static/local preview fallback still proceeds to local confirmation + direct email link
    }

    const record: SavedSignup = {
      email: trimmedEmail,
      device: trimmedDevice,
      submittedAt: new Date().toLocaleDateString(),
    };

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
    } catch {
      // Ignore storage errors
    }

    setSaved(record);
    setSubmitting(false);
  };

  const buildMailtoLink = (testerEmail: string, testerDevice: string) => {
    const subject = 'WB Wallet Recovery Pro — Android Closed Testing Request';
    const body = [
      'Hi SAMBOI,',
      '',
      'Please add my Google Play Store email to the WB Wallet Recovery Pro Android closed testing list and send me the Play Store opt-in link:',
      '',
      `Play Store Email: ${testerEmail}`,
      `Android Device: ${testerDevice || 'Not specified'}`,
    ].join('\n');
    return `mailto:${DEVELOPER_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="android-testing-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-2xl border border-white/[0.1] bg-[#12161C] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] bg-[#181D25] px-6 py-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F3BA2F]/15 text-[#F3BA2F]">
              <Smartphone className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="android-testing-title"
                className="font-display text-base font-bold text-white"
              >
                Android App Testing — Google Play
              </h2>
              <p className="mt-0.5 text-xs text-neutral-400">
                Join WB Wallet Recovery Pro early closed testing on Android
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Android testing dialog"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-white/[0.06] hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6">
          {!saved ? (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="rounded-xl border border-white/[0.07] bg-[#0B0E11] p-4">
                <p className="text-xs font-semibold text-[#F3BA2F]">
                  Step 1 — Register Your Play Store Gmail
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-neutral-300">
                  Enter the Gmail address signed into Google Play on your Android phone. Once
                  SAMBOI adds your email to the closed testing track, you will receive the Google
                  Play download link.
                </p>
              </div>

              <div>
                <label
                  htmlFor="tester-email"
                  className="mb-1.5 block text-xs font-medium text-neutral-300"
                >
                  Google Play Store Email
                </label>
                <input
                  id="tester-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="yourname@gmail.com"
                  autoComplete="email"
                  className="w-full rounded-xl border border-white/[0.1] bg-[#0B0E11] px-3.5 py-3 text-sm text-white placeholder-neutral-500 outline-none focus:border-[#F3BA2F]"
                />
                {error && (
                  <p className="mt-1.5 text-xs text-[#FF6B6B]" role="alert">
                    {error}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="tester-device"
                  className="mb-1.5 block text-xs font-medium text-neutral-300"
                >
                  Android Device Model <span className="text-neutral-500">(optional)</span>
                </label>
                <input
                  id="tester-device"
                  type="text"
                  value={device}
                  onChange={(e) => setDevice(e.target.value)}
                  placeholder="e.g. Redmi Note 8 Pro, Pixel 8, Galaxy S24"
                  className="w-full rounded-xl border border-white/[0.1] bg-[#0B0E11] px-3.5 py-3 text-sm text-white placeholder-neutral-500 outline-none focus:border-[#F3BA2F]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full cursor-pointer whitespace-nowrap rounded-xl bg-[#F3BA2F] px-4 py-3 text-sm font-bold text-[#0B0E11] transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {submitting ? 'Submitting...' : 'Request Play Store Testing Link'}
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#2E7D32]/50 bg-[#2E7D32]/15 p-4">
                <div className="flex items-center gap-2 text-[#66BB6A]">
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <p className="text-xs font-bold">Play Store Email Registered</p>
                </div>
                <p className="mt-2 font-mono text-sm text-white">{saved.email}</p>
                <p className="mt-2 text-xs leading-relaxed text-neutral-300">
                  Your Play Store email has been logged for early Android access. After SAMBOI adds
                  you as a closed tester in Google Play Console, your download link will be sent to
                  this address.
                </p>
              </div>

              <a
                href={buildMailtoLink(saved.email, saved.device)}
                className="flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#F3BA2F] px-4 py-3 text-xs font-bold text-[#0B0E11] transition-opacity hover:opacity-90"
              >
                <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Send Confirmation Email to Developer</span>
              </a>

              <button
                type="button"
                onClick={() => {
                  setEmail(saved.email);
                  setDevice(saved.device);
                  setSaved(null);
                  try {
                    localStorage.removeItem(STORAGE_KEY);
                  } catch {
                    // Ignore storage errors
                  }
                }}
                className="w-full cursor-pointer whitespace-nowrap rounded-xl border border-white/[0.1] bg-[#181D25] px-4 py-2.5 text-xs font-semibold text-neutral-300 transition-colors hover:bg-[#222833] hover:text-white"
              >
                Register a Different Play Store Email
              </button>
            </div>
          )}

          {/* Footer Help Row */}
          <div className="mt-5 flex items-center justify-between border-t border-white/[0.07] pt-4 text-xs">
            <span className="text-neutral-400">Need direct help or links?</span>
            <a
              href={SUPPORT_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[#F3BA2F] hover:underline"
            >
              <span>Open Support</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
