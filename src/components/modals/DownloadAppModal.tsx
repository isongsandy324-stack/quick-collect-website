"use client";

import Image from "next/image";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useModals } from "@/context/ModalContext";
import { useRegionI18n } from "@/context/RegionI18nContext";
import { useTactileSound } from "@/hooks/useTactileSound";
import { CloseIcon } from "@/components/icons/CloseIcon";
import type { AnimatedIconHandle } from "@/components/icons/types";
import { SmartAppQrCode } from "@/components/ui/SmartAppQrCode";
import { APP_STORE_URL, GOOGLE_PLAY_URL } from "@/lib/app-links";
import { qcModalDialog, qcModalOverlay } from "@/tokens/motion-presets";

/**
 * Global Download App & Open Free Account QR Modal
 * Mirrors Figma 270:717 (Desktop 500px), 270:756 (Tablet), 270:795 (Mobile).
 */
export function DownloadAppModal() {
  const { isDownloadOpen, closeDownloadModal } = useModals();
  const { t } = useRegionI18n();
  const { playTap } = useTactileSound();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const restoreFocusOnCloseRef = useRef(false);
  const closeIconRef = useRef<AnimatedIconHandle | null>(null);

  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isDownloadOpen) {
      const activeEl =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      previousFocusRef.current = activeEl;
      let openedViaKeyboard = false;
      try {
        openedViaKeyboard = Boolean(activeEl?.matches(":focus-visible"));
      } catch {
        openedViaKeyboard = false;
      }
      restoreFocusOnCloseRef.current = openedViaKeyboard;
      if (!openedViaKeyboard) {
        activeEl?.blur();
      }

      if (!dialog.open) {
        dialog.showModal();
      }
      setIsVisible(true);

      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";

      const frame = window.requestAnimationFrame(() => {
        panelRef.current?.focus({ preventScroll: true });
      });

      return () => {
        window.cancelAnimationFrame(frame);
        document.body.style.overflow = previousOverflow;
      };
    } else {
      setIsVisible(false);
    }
  }, [isDownloadOpen]);

  const handleExitComplete = useCallback(() => {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      dialog.close();
    }
    if (restoreFocusOnCloseRef.current) {
      previousFocusRef.current?.focus({ preventScroll: true });
    }
    previousFocusRef.current = null;
    restoreFocusOnCloseRef.current = false;
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCancel = (event: Event) => {
      event.preventDefault();
      restoreFocusOnCloseRef.current = true;
      closeDownloadModal();
    };

    dialog.addEventListener("cancel", handleCancel);
    return () => dialog.removeEventListener("cancel", handleCancel);
  }, [closeDownloadModal]);

  const handleClose = useCallback(() => {
    playTap();
    closeIconRef.current?.startAnimation();
    closeDownloadModal();
  }, [playTap, closeDownloadModal]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="qc-dialog fixed inset-0 z-[400] h-dvh w-dvw overflow-hidden bg-transparent"
    >
      <AnimatePresence onExitComplete={handleExitComplete}>
        {isVisible && (
          <div className="fixed inset-0 flex items-center justify-center p-4 sm:p-6">
            <motion.div
              aria-hidden="true"
              onClick={handleClose}
              initial={
                prefersReducedMotion ? { opacity: 0 } : qcModalOverlay.initial
              }
              animate={
                prefersReducedMotion ? { opacity: 1 } : qcModalOverlay.animate
              }
              exit={
                prefersReducedMotion ? { opacity: 0 } : qcModalOverlay.exit
              }
              transition={
                prefersReducedMotion
                  ? { duration: 0.1 }
                  : qcModalOverlay.transition
              }
              className="fixed inset-0 bg-black/60 backdrop-blur-[4px]"
            />

            <motion.div
              ref={panelRef}
              tabIndex={-1}
              initial={
                prefersReducedMotion ? { opacity: 0 } : qcModalDialog.initial
              }
              animate={
                prefersReducedMotion ? { opacity: 1 } : qcModalDialog.animate
              }
              exit={
                prefersReducedMotion ? { opacity: 0 } : qcModalDialog.exit
              }
              transition={
                prefersReducedMotion
                  ? { duration: 0.1 }
                  : qcModalDialog.transition
              }
              className="relative z-10 flex w-full max-w-[500px] flex-col items-center gap-[24px] rounded-[32px] bg-[#F5F5F5] px-6 pt-[24px] pb-[32px] outline-none shadow-[0_8px_8px_rgba(0,0,0,0.06),0_24px_24px_rgba(0,0,0,0.18)] sm:px-[40px] sm:pb-[40px]"
            >
              {/* Top Bar with Close Button */}
              <div className="flex w-full items-center justify-between">
                <span className="size-[40px]" aria-hidden="true" />
                <button
                  type="button"
                  onClick={handleClose}
                  aria-label={t("downloadModal.closeAria")}
                  className="inline-flex size-[40px] cursor-pointer items-center justify-center rounded-full border border-[#E5E5E5] bg-[#F5F5F5] text-[#000000] shadow-[0_1px_3px_0_rgba(0,0,0,0.04),0_2px_6px_-1px_rgba(0,0,0,0.06)] transition-colors hover:bg-[#E5E5E5]"
                >
                  <CloseIcon ref={closeIconRef} size={16} trigger="hover" />
                </button>
              </div>

              {/* Header Copy */}
              <div className="flex w-full flex-col items-center gap-[10px] text-center">
                <h2
                  id={titleId}
                  className="text-[24px] leading-[30px] font-extrabold tracking-[-0.5px] text-black sm:text-[28px] sm:leading-[34px] sm:tracking-[-0.6px]"
                >
                  {t("downloadModal.title")}
                </h2>
                <p className="max-w-[300px] text-[14px] leading-[21px] text-[#525252]">
                  {t("downloadModal.subtitle")}
                </p>
              </div>

              {/* Borderless Smart Store QR Code Frame (Auto-detects iOS & Android) */}
              <div className="flex items-center justify-center rounded-[20px] bg-[#FAFAFA] p-[14px]">
                <SmartAppQrCode
                  size={216}
                  className="size-[196px] sm:size-[216px]"
                />
              </div>

              {/* Store Download Links */}
              <div className="flex w-full flex-col items-center gap-[12px]">
                <p className="text-center text-[12px] leading-[16px] text-[#737373]">
                  {t("downloadModal.cameraHint")}
                </p>
                <div className="grid w-full grid-cols-1 gap-[10px] sm:grid-cols-2">
                  <a
                    href={APP_STORE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => playTap()}
                    className="flex min-h-[48px] items-center justify-center gap-[10px] rounded-[12px] bg-black px-[18px] py-[11px] text-white transition-colors hover:bg-[#262626]"
                  >
                    <Image
                      src="/icons/apple-store.svg"
                      alt=""
                      width={24}
                      height={24}
                      className="size-[24px] shrink-0"
                      unoptimized
                    />
                    <span className="flex flex-col items-start text-left">
                      <span className="text-[10px] leading-[12px] text-white/75">
                        {t("downloadModal.downloadOnThe")}
                      </span>
                      <span className="text-[14px] leading-[16px] font-extrabold tracking-[-0.2px] text-white">
                        App Store
                      </span>
                    </span>
                  </a>

                  <a
                    href={GOOGLE_PLAY_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => playTap()}
                    className="flex min-h-[48px] items-center justify-center gap-[10px] rounded-[12px] bg-black px-[18px] py-[11px] text-white transition-colors hover:bg-[#262626]"
                  >
                    <Image
                      src="/icons/google-play.svg"
                      alt=""
                      width={24}
                      height={24}
                      className="size-[24px] shrink-0"
                      unoptimized
                    />
                    <span className="flex flex-col items-start text-left">
                      <span className="text-[10px] leading-[12px] text-white/75">
                        {t("downloadModal.getItOn")}
                      </span>
                      <span className="text-[14px] leading-[16px] font-extrabold tracking-[-0.2px] text-white">
                        Google Play
                      </span>
                    </span>
                  </a>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </dialog>
  );
}
