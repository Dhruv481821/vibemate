"use client";

import React, { useEffect, useState } from "react";
import { Download, Share, MoreVertical, Smartphone, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function PwaInstaller() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState(true);
  const [showGuide, setShowGuide] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsStandalone(standalone);

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIos(/iphone|ipad|ipod/.test(ua));

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  if (isStandalone || dismissed) return null;

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setDeferredPrompt(null);
        setShowGuide(false);
      }
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      {/* Sleek Bottom-Right Floating Install Pill (above bottom nav) */}
      <div className="fixed bottom-20 right-4 z-30 flex items-center gap-1.5 rounded-full border border-[#4F46E5]/25 bg-white/95 p-1 pl-3 shadow-lg backdrop-blur-md">
        <button
          type="button"
          onClick={handleInstallClick}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4F46E5]"
        >
          <Download className="h-3.5 w-3.5" />
          Install App
        </button>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss install button"
          className="rounded-full p-1 text-[#475569] hover:bg-[#EEF1F6]"
        >
          <X className="h-3 w-3" />
        </button>
      </div>

      {/* Step-by-Step Visual Install Guide Modal (for iPhone Safari / fallback) */}
      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 backdrop-blur-sm sm:items-center"
          onClick={() => setShowGuide(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-3xl bg-white p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Smartphone className="h-5 w-5 text-[#4F46E5]" />
                <h3 className="text-sm font-bold text-[#0F172A]">
                  Install VibeMate on Your Phone
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install guide"
                className="rounded-full bg-[#EEF1F6] p-1.5 text-[#0F172A]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isIos ? (
              <ol className="mt-4 space-y-2.5 text-xs text-[#334155]">
                <li className="flex items-center gap-2.5 rounded-2xl bg-[#F7F8FA] p-3">
                  <Share className="h-4 w-4 shrink-0 text-[#4F46E5]" />
                  <span>
                    1. Tap the <strong>Share</strong> button at the bottom of Safari.
                  </span>
                </li>
                <li className="rounded-2xl bg-[#F7F8FA] p-3">
                  2. Scroll down and tap <strong>“Add to Home Screen”</strong>.
                </li>
                <li className="rounded-2xl bg-[#E6F7F5] p-3 font-medium text-[#0D9488]">
                  3. Tap <strong>Add</strong> — VibeMate opens full-screen like a native app!
                </li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-2.5 text-xs text-[#334155]">
                <li className="flex items-center gap-2.5 rounded-2xl bg-[#F7F8FA] p-3">
                  <MoreVertical className="h-4 w-4 shrink-0 text-[#4F46E5]" />
                  <span>
                    1. Tap the <strong>⋮ Menu</strong> in the top-right corner of Chrome.
                  </span>
                </li>
                <li className="rounded-2xl bg-[#F7F8FA] p-3">
                  2. Tap <strong>“Install app”</strong> (or <strong>“Add to Home screen”</strong>).
                </li>
                <li className="rounded-2xl bg-[#E6F7F5] p-3 font-medium text-[#0D9488]">
                  3. Tap <strong>Install</strong> — updates sync automatically!
                </li>
              </ol>
            )}
          </div>
        </div>
      )}
    </>
  );
}
