"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { CurrencyCode } from "@/lib/regions";

export interface RateModalConfig {
  initialStep: 1 | 2;
  from?: CurrencyCode;
  to?: CurrencyCode;
}

export interface ModalContextValue {
  isDownloadOpen: boolean;
  openDownloadModal: () => void;
  closeDownloadModal: () => void;
  isRateModalOpen: boolean;
  rateModalConfig: RateModalConfig;
  openRateModal: (config?: Partial<RateModalConfig>) => void;
  closeRateModal: () => void;
}

const ModalContext = createContext<ModalContextValue | null>(null);

export function ModalProvider({ children }: { children: ReactNode }) {
  const [isDownloadOpen, setIsDownloadOpen] = useState(false);
  const [isRateModalOpen, setIsRateModalOpen] = useState(false);
  const [rateModalConfig, setRateModalConfig] = useState<RateModalConfig>({
    initialStep: 1,
  });

  const openDownloadModal = useCallback(() => {
    setIsRateModalOpen(false);
    setIsDownloadOpen(true);
  }, []);

  const closeDownloadModal = useCallback(() => {
    setIsDownloadOpen(false);
  }, []);

  const openRateModal = useCallback((config?: Partial<RateModalConfig>) => {
    setIsDownloadOpen(false);
    setRateModalConfig({
      initialStep: config?.initialStep ?? 1,
      from: config?.from,
      to: config?.to,
    });
    setIsRateModalOpen(true);
  }, []);

  const closeRateModal = useCallback(() => {
    setIsRateModalOpen(false);
  }, []);

  const value = useMemo<ModalContextValue>(
    () => ({
      isDownloadOpen,
      openDownloadModal,
      closeDownloadModal,
      isRateModalOpen,
      rateModalConfig,
      openRateModal,
      closeRateModal,
    }),
    [
      isDownloadOpen,
      openDownloadModal,
      closeDownloadModal,
      isRateModalOpen,
      rateModalConfig,
      openRateModal,
      closeRateModal,
    ],
  );

  return (
    <ModalContext.Provider value={value}>{children}</ModalContext.Provider>
  );
}

export function useModals(): ModalContextValue {
  const ctx = useContext(ModalContext);
  if (!ctx) {
    throw new Error("useModals must be used within a <ModalProvider />");
  }
  return ctx;
}
