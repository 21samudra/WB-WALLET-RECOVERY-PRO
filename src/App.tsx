import { useState } from 'react';
import { Smartphone, PanelRightOpen, LogIn, UserCheck } from 'lucide-react';
import { RecoveryConsole, SUPPORT_LINK } from './components/RecoveryConsole';
import { AppDetailsDrawer, type DrawerTab } from './components/AppDetailsDrawer';
import { AndroidTestingModal } from './components/AndroidTestingModal';
import { useFirebaseAuth } from './components/FirebaseProvider';

export default function App() {
  const { user, authReady, authBusy, signInWithGoogle } = useFirebaseAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<DrawerTab>('guide');
  const [testingModalOpen, setTestingModalOpen] = useState(false);

  const openDrawerTo = (tab: DrawerTab) => {
    setDrawerTab(tab);
    setDrawerOpen(true);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#0B0E11] text-[#F4F5F7]">
      {/* Clean Single-Row Top Bar */}
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#0B0E11]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          {/* Brand */}
          <div className="flex shrink-0 items-center gap-2.5">
            <img
              src="/icon.jpeg"
              alt="WB Wallet Recovery Pro"
              referrerPolicy="no-referrer"
              className="h-8 w-8 rounded-lg object-cover"
            />
            <span className="font-display text-sm font-bold tracking-tight text-[#F3BA2F] whitespace-nowrap sm:text-base">
              WB Wallet Recovery Pro
            </span>
          </div>

          {/* Drawer Navigation Links */}
          <nav
            aria-label="App details"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-neutral-300"
          >
            <button
              type="button"
              onClick={() => openDrawerTo('guide')}
              className="cursor-pointer whitespace-nowrap transition-colors hover:text-white"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => openDrawerTo('android')}
              className="cursor-pointer whitespace-nowrap transition-colors hover:text-white"
            >
              Play Store
            </button>
            <button
              type="button"
              onClick={() => openDrawerTo('privacy')}
              className="cursor-pointer whitespace-nowrap transition-colors hover:text-white"
            >
              Privacy
            </button>
          </nav>

          {/* Right Actions: Google Sign-In & Android Testing */}
          <div className="flex shrink-0 items-center gap-2">
            {authReady && !user && (
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void signInWithGoogle()}
                className="hidden sm:inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/[0.12] bg-[#181D25] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#222833] disabled:opacity-60"
              >
                <LogIn className="h-3.5 w-3.5 text-[#F3BA2F]" aria-hidden="true" />
                <span>Sign In</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setTestingModalOpen(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#F3BA2F] px-3.5 py-2 text-xs font-bold text-[#0B0E11] transition-opacity hover:opacity-90"
            >
              {user ? (
                <UserCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <Smartphone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>Android Testing</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Dedicated App Workspace */}
      <main className="flex-1">
        <RecoveryConsole onOpenGuide={() => openDrawerTo('guide')} />
      </main>

      {/* Floating Side Slide Button to Check App Details */}
      <button
        type="button"
        onClick={() => openDrawerTo('guide')}
        aria-label="Open App Details side panel"
        className="fixed right-0 top-1/2 z-30 flex -translate-y-1/2 cursor-pointer items-center gap-1.5 rounded-l-xl border border-r-0 border-white/[0.12] bg-[#181D25]/95 px-2.5 py-3.5 text-xs font-semibold text-neutral-200 shadow-lg backdrop-blur-sm transition-colors hover:border-[#F3BA2F]/60 hover:text-[#F3BA2F]"
      >
        <PanelRightOpen className="h-4 w-4 shrink-0 text-[#F3BA2F]" aria-hidden="true" />
        <span className="hidden sm:inline [writing-mode:vertical-rl] rotate-180 tracking-wide">
          App Details
        </span>
      </button>

      {/* Minimal Quiet Footer */}
      <footer className="border-t border-white/[0.06] py-4">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 text-xs text-neutral-500 sm:px-6">
          <span>WB Wallet Recovery Pro · By SAMBOI · Zero-Server Local Execution</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => openDrawerTo('guide')}
              className="cursor-pointer hover:text-neutral-300"
            >
              Guide
            </button>
            <button
              type="button"
              onClick={() => openDrawerTo('android')}
              className="cursor-pointer hover:text-neutral-300"
            >
              Android App
            </button>
            <a
              href={SUPPORT_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#F3BA2F]"
            >
              Support
            </a>
          </div>
        </div>
      </footer>

      {/* Slide-Over App Details Drawer */}
      <AppDetailsDrawer
        open={drawerOpen}
        activeTab={drawerTab}
        onTabChange={setDrawerTab}
        onClose={() => setDrawerOpen(false)}
        onOpenAndroidTesting={() => setTestingModalOpen(true)}
      />

      {/* Firebase-Backed Android Closed Testing Modal */}
      <AndroidTestingModal
        open={testingModalOpen}
        onClose={() => setTestingModalOpen(false)}
      />
    </div>
  );
}
