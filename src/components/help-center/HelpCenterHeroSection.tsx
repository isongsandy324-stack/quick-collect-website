"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";
import { ChapterSection } from "@/components/layout/ChapterSection";
import { CircularFlag } from "@/components/ui/CircularFlag";
import {
  KineticWheelModal,
  type KineticWheelOption,
} from "@/components/ui/KineticWheelModal";
import { ArrowRightNudgeIcon } from "@/components/icons/ArrowRightNudgeIcon";
import type { AnimatedIconHandle } from "@/components/icons/types";
import { useRegionI18n } from "@/context/RegionI18nContext";
import { useTactileSound } from "@/hooks/useTactileSound";
import { useCenterViewportTrigger } from "@/hooks/useCenterViewportTrigger";
import type { TranslationKey } from "@/lib/i18n";
import { qcEase, qcSpring } from "@/tokens/motion-presets";
import { cn } from "@/lib/utils";

interface SupportTopic {
  id: string;
  labelKey: TranslationKey;
  shortTag: string;
  descKey: TranslationKey;
  keywords: string[];
}

const SUPPORT_TOPICS: SupportTopic[] = [
  {
    id: "transfers",
    labelKey: "help.hero.topic1Label",
    shortTag: "FX",
    descKey: "help.hero.topic1Desc",
    keywords: ["send", "remittance", "money", "exchange", "fx", "rate", "delay"],
  },
  {
    id: "accounts",
    labelKey: "help.hero.topic2Label",
    shortTag: "WALLET",
    descKey: "help.hero.topic2Desc",
    keywords: ["usd", "gbp", "eur", "cad", "ngn", "iban", "interac", "deposit"],
  },
  {
    id: "verification",
    labelKey: "help.hero.topic3Label",
    shortTag: "KYC",
    descKey: "help.hero.topic3Desc",
    keywords: ["kyc", "id", "passport", "document", "profile", "limit"],
  },
  {
    id: "referrals",
    labelKey: "help.hero.topic4Label",
    shortTag: "BONUS",
    descKey: "help.hero.topic4Desc",
    keywords: ["invite", "friend", "reward", "bonus", "promo"],
  },
  {
    id: "security",
    labelKey: "help.hero.topic5Label",
    shortTag: "SAFE",
    descKey: "help.hero.topic5Desc",
    keywords: ["login", "password", "fraud", "scam", "locked", "2fa"],
  },
  {
    id: "cards-esim",
    labelKey: "help.hero.topic6Label",
    shortTag: "SOON",
    descKey: "help.hero.topic6Desc",
    keywords: ["card", "virtual", "esim", "roaming", "travel"],
  },
  {
    id: "general",
    labelKey: "help.hero.topic7Label",
    shortTag: "HELP",
    descKey: "help.hero.topic7Desc",
    keywords: ["other", "question", "feedback", "support"],
  },
];

const LEFT_SCOPE_ITEMS: Array<{
  topicId: string;
  titleKey: TranslationKey;
  subKey: TranslationKey;
}> = [
  {
    topicId: "transfers",
    titleKey: "help.hero.scope1Title",
    subKey: "help.hero.scope1Body",
  },
  {
    topicId: "accounts",
    titleKey: "help.hero.scope2Title",
    subKey: "help.hero.scope2Body",
  },
  {
    topicId: "verification",
    titleKey: "help.hero.scope3Title",
    subKey: "help.hero.scope3Body",
  },
];

interface FormErrors {
  fullName?: string;
  email?: string;
  topic?: string;
  message?: string;
  consent?: string;
}

/**
 * Help Center · Section 1 — Video Hero & Message Hub (Dark Mode · Figma 683:1760)
 * - Full-bleed twilight support backdrop with atmospheric scrim blending into #0A0B0F
 * - Centered 24/7 Support status pill + "Quick Collect / Help Center." display headline
 * - Floating Dual-Surface Support Hub aligned to the 1220px .qc-container rail:
 *   - Left obsidian rail: support scope checklist + Toronto & London mini flag pills + QC watermark
 *   - Right pure white contact form: "How can we help?" powered by site-wide <KineticWheelModal />,
 *     WCAG 2.2 AA validation, Privacy Policy consent, and brand-orange Send message CTA
 */
export function HelpCenterHeroSection() {
  const { region, locale, t } = useRegionI18n();
  const { playTap, playConfirm } = useTactileSound();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const heroTrigger = useCenterViewportTrigger<HTMLDivElement>();
  const submitArrowRef = useRef<AnimatedIconHandle | null>(null);

  const fullNameId = useId();
  const emailId = useId();
  const topicId = useId();
  const refId = useId();
  const messageId = useId();
  const consentId = useId();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [selectedTopicId, setSelectedTopicId] = useState<string>("");
  const [draftTopicId, setDraftTopicId] = useState<string>("transfers");
  const [topicModalOpen, setTopicModalOpen] = useState(false);
  const [transferRef, setTransferRef] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState<string | null>(null);

  useEffect(() => {
    const handleSelectTopic = (event: Event) => {
      const detail = (event as CustomEvent<{ topicId?: string }>).detail;
      if (!detail?.topicId) return;
      setSubmittedTicket(null);
      setSelectedTopicId(detail.topicId);
      setDraftTopicId(detail.topicId);
      setErrors((prev) => ({ ...prev, topic: undefined }));
    };
    window.addEventListener("qc:help-select-topic", handleSelectTopic);
    return () =>
      window.removeEventListener("qc:help-select-topic", handleSelectTopic);
  }, []);

  const topicWheelOptions = useMemo<KineticWheelOption[]>(
    () =>
      SUPPORT_TOPICS.map((item) => ({
        id: item.id,
        label: t(item.labelKey),
        badge: item.shortTag,
        keywords: item.keywords,
      })),
    [t],
  );

  const selectedTopic = useMemo(
    () => SUPPORT_TOPICS.find((item) => item.id === selectedTopicId) ?? null,
    [selectedTopicId],
  );

  const draftTopic = useMemo(
    () =>
      SUPPORT_TOPICS.find((item) => item.id === draftTopicId) ??
      SUPPORT_TOPICS[0],
    [draftTopicId],
  );

  const openTopicWheel = () => {
    playTap();
    setDraftTopicId(selectedTopicId || SUPPORT_TOPICS[0].id);
    setTopicModalOpen(true);
  };

  const handleApplyTopic = () => {
    playConfirm();
    setSelectedTopicId(draftTopicId);
    setErrors((prev) => ({ ...prev, topic: undefined }));
    setTopicModalOpen(false);
  };

  const handleQuickTopicSelect = (id: string) => {
    playTap();
    setSelectedTopicId(id);
    setDraftTopicId(id);
    setErrors((prev) => ({ ...prev, topic: undefined }));
  };

  const validateForm = (): FormErrors => {
    const next: FormErrors = {};
    if (!fullName.trim()) {
      next.fullName = t("help.hero.errFullName");
    }
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      next.email = t("help.hero.errEmail");
    }
    if (!selectedTopicId) {
      next.topic = t("help.hero.errTopic");
    }
    if (message.trim().length < 10) {
      next.message = t("help.hero.errMessage");
    }
    if (!consent) {
      next.consent = t("help.hero.errConsent");
    }
    return next;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      playTap();
      setErrors(validationErrors);
      setSubmitError(null);
      return;
    }

    setErrors({});
    setSubmitError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          topicId: selectedTopicId,
          topicLabel: selectedTopic ? t(selectedTopic.labelKey) : selectedTopicId,
          transferRef: transferRef.trim(),
          message: message.trim(),
          consent,
          qcTrap: honeypot,
          country: region.name,
          locale,
        }),
      });

      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        ticketId?: string;
        error?: string;
      } | null;

      if (!response.ok || !data?.ok || !data.ticketId) {
        setSubmitError(
          data?.error ||
            "We could not send your message right now. Please try again or email support@quickcollects.com.",
        );
        playTap();
        return;
      }

      playConfirm();
      setSubmittedTicket(data.ticketId);
    } catch {
      setSubmitError(
        "Network error — please check your connection and try again, or email support@quickcollects.com.",
      );
      playTap();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    playTap();
    setSubmittedTicket(null);
    setSubmitError(null);
    setMessage("");
    setTransferRef("");
  };

  return (
    <ChapterSection
      id="help-hero"
      theme="dark"
      isFirst
      zIndex={10}
      className="bg-[#0A0B0F] text-white"
    >
      <div
        ref={heroTrigger.ref}
        className="relative min-h-[100svh] w-full overflow-hidden pb-[76px] sm:pb-[96px] lg:pb-[104px]"
      >
        {/* Full-Bleed Support Backdrop + Atmospheric Scrim (Figma 683:1761 + 683:1762) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[560px] overflow-hidden sm:h-[640px] lg:h-[720px]"
        >
          <motion.div
            animate={
              prefersReducedMotion || !heroTrigger.shouldAnimate
                ? { scale: 1 }
                : { scale: [1, 1.04, 1] }
            }
            transition={{
              duration: 18,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="relative size-full"
          >
            <Image
              src="/images/help-center/help-hero-video-still.png"
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover object-[50%_28%]"
            />
          </motion.div>

          {/* Exact Figma Atmospheric Scrim blending cleanly into #0A0B0F */}
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(180deg, rgba(10, 11, 15, 0.56) 0%, rgba(10, 11, 15, 0.46) 42%, rgba(10, 11, 15, 0.78) 78%, rgb(10, 11, 15) 100%)",
            }}
          />
        </div>

        {/* Centered Hero Copy Block (Figma 683:1792 · safe clearance below 72px Navbar) */}
        <div className="qc-container relative z-10 flex flex-col items-center pt-[140px] text-center sm:pt-[164px] lg:pt-[186px]">
          {/* 24/7 Support Status Pill (Figma 683:1793) */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: qcEase.decelerate }}
            className="inline-flex items-center gap-[9px] rounded-full border border-white/16 bg-[#0E1016]/65 py-[8px] pr-[18px] pl-[14px] backdrop-blur-[8px]"
          >
            <span className="relative flex size-[10px] items-center justify-center">
              {!prefersReducedMotion && (
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#22C55E] opacity-70" />
              )}
              <span className="relative inline-flex size-[7px] rounded-full bg-[#22C55E]" />
            </span>
            <span className="text-[12.5px] leading-[16px] font-bold text-white sm:text-[13px]">
              {t("help.hero.statusPill")}
            </span>
          </motion.div>

          {/* Display Headline (Figma 683:1797) */}
          <motion.h1
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.55,
              delay: 0.08,
              ease: qcEase.decelerate,
            }}
            className="mt-[20px] flex flex-col items-center gap-[2px] text-[40px] leading-[1.06] font-extrabold tracking-[-1.5px] sm:text-[54px] sm:tracking-[-1.8px] lg:gap-[4px] lg:text-[64px] lg:leading-[68px] lg:tracking-[-2px]"
          >
            <span className="text-white">{t("help.hero.headlineLine1")}</span>
            <span className="bg-gradient-to-r from-[#FC4E04] via-[#FF7733] via-[58%] to-[#FFA778] bg-clip-text text-transparent">
              {t("help.hero.headlineLine2")}
            </span>
          </motion.h1>

          {/* Subtitle (Figma 683:1800) */}
          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.55,
              delay: 0.16,
              ease: qcEase.decelerate,
            }}
            className="mt-[20px] max-w-[560px] text-[15.5px] leading-[25px] font-normal tracking-[-0.1px] text-[#E2E6F0] sm:text-[17px] sm:leading-[27px]"
          >
            {t("help.hero.subtitle")}
          </motion.p>
        </div>

        {/* ===============================================================
            FLOATING DUAL-SURFACE SUPPORT HUB · Send Us a Message (Figma 683:1805)
            =============================================================== */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.65,
            delay: 0.22,
            ease: qcEase.decelerate,
          }}
          className="qc-container relative z-10 mt-[52px] sm:mt-[64px] lg:mt-[84px]"
        >
          <div className="grid grid-cols-1 overflow-hidden rounded-[26px] border border-white/10 bg-[#141720] shadow-[0_24px_64px_rgba(0,0,0,0.45)] lg:min-h-[720px] lg:grid-cols-[460px_minmax(0,1fr)] lg:rounded-[32px]">
            {/* Left Rail · Direct Support Context (Figma 683:1806) */}
            <div className="relative flex flex-col justify-between overflow-hidden bg-[#141720] p-[28px] sm:p-[40px] lg:px-[44px] lg:py-[48px]">
              {/* Bottom-Left Quick Collect Watermark (Figma 683:1807 · 300x300 SVG) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-[-60px] left-[-76px] z-0 select-none"
              >
                <img
                  src="/images/help-center/qc-watermark.svg"
                  alt=""
                  width={300}
                  height={300}
                  className="block max-w-none"
                />
              </div>

              <div className="relative z-10 flex flex-col gap-[32px] lg:gap-[36px]">
                {/* Rail Header */}
                <div className="flex flex-col gap-[12px]">
                  <p className="text-[12px] leading-[16px] font-bold tracking-[1.4px] text-[#FC4E04] uppercase">
                    {t("help.hero.railEyebrow")}
                  </p>
                  <h2 className="text-[30px] leading-[1.16] font-extrabold tracking-[-0.9px] text-white sm:text-[34px] lg:text-[36px] lg:leading-[42px] lg:tracking-[-1.1px]">
                    {t("help.hero.railLine1")}
                    <span className="block">{t("help.hero.railLine2")}</span>
                  </h2>
                  <p className="max-w-[356px] text-[15px] leading-[24px] font-normal tracking-[-0.1px] text-[#9BA2B5]">
                    {t("help.hero.railBody")}
                  </p>
                </div>

                {/* Support Scope Checklist (Figma 689:1778 — clickable quick topic pre-fill) */}
                <div className="flex flex-col gap-[14px] lg:gap-[16px]">
                  {LEFT_SCOPE_ITEMS.map((item) => {
                    const isPicked = selectedTopicId === item.topicId;
                    return (
                      <button
                        key={item.topicId}
                        type="button"
                        onClick={() => handleQuickTopicSelect(item.topicId)}
                        className={cn(
                          "group -mx-3 flex cursor-pointer items-start gap-[14px] rounded-[16px] px-3 py-2 text-left transition-colors",
                          isPicked
                            ? "bg-white/6"
                            : "hover:bg-white/[0.035]",
                        )}
                      >
                        <span
                          className={cn(
                            "mt-0.5 inline-flex size-[28px] shrink-0 items-center justify-center rounded-full transition-colors",
                            isPicked
                              ? "bg-[#FC4E04]/28"
                              : "bg-[#FC4E04]/16 group-hover:bg-[#FC4E04]/24",
                          )}
                        >
                          <img
                            src="/images/help-center/check-ember.svg"
                            alt=""
                            width={14}
                            height={14}
                            className="block"
                          />
                        </span>
                        <span className="flex flex-col gap-[3px]">
                          <span className="text-[15px] leading-[20px] font-bold tracking-[-0.1px] text-white">
                            {t(item.titleKey)}
                          </span>
                          <span className="text-[13px] leading-[19px] font-normal text-[#8D94A8]">
                            {t(item.subKey)}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Global Hubs Footnote (Figma 683:1838) */}
              <div className="relative z-10 mt-10 flex flex-wrap items-center gap-[12px] lg:mt-12 lg:gap-[14px]">
                <div className="inline-flex items-center gap-[7px] rounded-full border border-white/10 bg-white/6 py-[6px] pr-[12px] pl-[8px]">
                  <CircularFlag
                    src="/flags/ca.svg"
                    alt="Canada flag"
                    size={16}
                  />
                  <span className="text-[12px] leading-[16px] font-bold text-[#D4D8E4]">
                    Toronto
                  </span>
                </div>
                <div className="inline-flex items-center gap-[7px] rounded-full border border-white/10 bg-white/6 py-[6px] pr-[12px] pl-[8px]">
                  <CircularFlag
                    src="/flags/gb.svg"
                    alt="United Kingdom flag"
                    size={16}
                  />
                  <span className="text-[12px] leading-[16px] font-bold text-[#D4D8E4]">
                    London
                  </span>
                </div>
              </div>
            </div>

            {/* Right Panel · Send Us a Message Form (Figma 683:1859) */}
            <div className="flex flex-col justify-center bg-white p-[24px] text-[#111319] sm:p-[40px] lg:p-[48px]">
              <AnimatePresence mode="wait">
                {submittedTicket ? (
                  <motion.div
                    key="submitted"
                    initial={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : { opacity: 0, y: 16 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.35, ease: qcEase.decelerate }}
                    className="mx-auto flex max-w-[440px] flex-col items-center py-10 text-center"
                  >
                    <span className="inline-flex size-[60px] items-center justify-center rounded-full bg-[#FFF0E8] text-[#FC4E04]">
                      <Check className="size-[28px]" strokeWidth={2.5} />
                    </span>
                    <p className="qc-numeric mt-5 inline-flex items-center rounded-full border border-[#E4E6EC] bg-[#F5F6F8] px-3.5 py-1 text-[12px] font-bold text-[#4B4F5C]">
                      {t("help.hero.successRef", { ticket: submittedTicket })}
                    </p>
                    <h3 className="mt-4 text-[26px] leading-[32px] font-extrabold tracking-[-0.7px] text-[#111319]">
                      {t("help.hero.successTitle")}
                    </h3>
                    <p className="mt-3 text-[15px] leading-[24px] text-[#575B66]">
                      {t("help.hero.successBody", {
                        name: fullName.trim() || "there",
                        topic: selectedTopic
                          ? t(selectedTopic.labelKey)
                          : "Quick Collect",
                        email,
                      })}
                    </p>
                    <motion.button
                      type="button"
                      onClick={handleReset}
                      whileHover={
                        prefersReducedMotion
                          ? undefined
                          : { y: -1.5, scale: 1.02 }
                      }
                      whileTap={
                        prefersReducedMotion ? undefined : { scale: 0.97 }
                      }
                      transition={qcSpring.snappy}
                      className="mt-7 inline-flex h-[48px] cursor-pointer items-center justify-center rounded-full bg-[#FC4E04] px-[26px] text-[15px] leading-[20px] font-normal text-white transition-colors hover:bg-[#E04300]"
                    >
                      {t("help.hero.sendAnother")}
                    </motion.button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    noValidate
                    onSubmit={handleSubmit}
                    initial={false}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col gap-[20px] lg:gap-[22px]"
                  >
                    {/* Row 1 · Full name & Email address */}
                    <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2 sm:gap-[20px]">
                      <div className="flex flex-col gap-[8px]">
                        <label
                          htmlFor={fullNameId}
                          className="text-[13px] leading-[18px] font-bold tracking-[-0.1px] text-[#111319]"
                        >
                          {t("help.hero.labelFullName")}
                        </label>
                        <input
                          id={fullNameId}
                          name="fullName"
                          type="text"
                          autoComplete="name"
                          value={fullName}
                          onChange={(e) => {
                            setFullName(e.target.value);
                            if (errors.fullName) {
                              setErrors((prev) => ({
                                ...prev,
                                fullName: undefined,
                              }));
                            }
                          }}
                          placeholder={t("help.hero.placeholderFullName")}
                          aria-invalid={Boolean(errors.fullName)}
                          aria-describedby={
                            errors.fullName ? `${fullNameId}-err` : undefined
                          }
                          className={cn(
                            "h-[52px] w-full rounded-[14px] border bg-[#F5F6F8] px-[18px] text-[15px] leading-[22px] tracking-[-0.1px] text-[#111319] placeholder:text-[#767B8A] transition-colors focus:bg-white focus:outline-none",
                            errors.fullName
                              ? "border-[#D92D20] focus:border-[#D92D20]"
                              : "border-[#E4E6EC] hover:border-[#CFD3DF] focus:border-[#9CA3B4]",
                          )}
                        />
                        {errors.fullName && (
                          <p
                            id={`${fullNameId}-err`}
                            className="text-[12px] leading-[16px] text-[#B42318]"
                          >
                            {errors.fullName}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-col gap-[8px]">
                        <label
                          htmlFor={emailId}
                          className="text-[13px] leading-[18px] font-bold tracking-[-0.1px] text-[#111319]"
                        >
                          {t("help.hero.labelEmail")}
                        </label>
                        <input
                          id={emailId}
                          name="email"
                          type="email"
                          autoComplete="email"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (errors.email) {
                              setErrors((prev) => ({
                                ...prev,
                                email: undefined,
                              }));
                            }
                          }}
                          placeholder={t("help.hero.placeholderEmail")}
                          aria-invalid={Boolean(errors.email)}
                          aria-describedby={
                            errors.email ? `${emailId}-err` : undefined
                          }
                          className={cn(
                            "h-[52px] w-full rounded-[14px] border bg-[#F5F6F8] px-[18px] text-[15px] leading-[22px] tracking-[-0.1px] text-[#111319] placeholder:text-[#767B8A] transition-colors focus:bg-white focus:outline-none",
                            errors.email
                              ? "border-[#D92D20] focus:border-[#D92D20]"
                              : "border-[#E4E6EC] hover:border-[#CFD3DF] focus:border-[#9CA3B4]",
                          )}
                        />
                        {errors.email && (
                          <p
                            id={`${emailId}-err`}
                            className="text-[12px] leading-[16px] text-[#B42318]"
                          >
                            {errors.email}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Row 2 · How can we help? (<KineticWheelModal /> Trigger) */}
                    <div className="flex flex-col gap-[8px]">
                      <label
                        htmlFor={topicId}
                        className="text-[13px] leading-[18px] font-bold tracking-[-0.1px] text-[#111319]"
                      >
                        {t("help.hero.labelTopic")}
                      </label>
                      <button
                        id={topicId}
                        type="button"
                        onClick={openTopicWheel}
                        aria-haspopup="dialog"
                        aria-expanded={topicModalOpen}
                        aria-invalid={Boolean(errors.topic)}
                        aria-describedby={
                          errors.topic ? `${topicId}-err` : undefined
                        }
                        className={cn(
                          "flex h-[52px] w-full cursor-pointer items-center justify-between gap-3 rounded-[14px] border bg-[#F5F6F8] px-[18px] text-left text-[15px] leading-[22px] tracking-[-0.1px] transition-colors focus:bg-white focus:outline-none",
                          errors.topic
                            ? "border-[#D92D20]"
                            : "border-[#E4E6EC] hover:border-[#CFD3DF] focus:border-[#9CA3B4]",
                        )}
                      >
                        <span
                          className={cn(
                            "truncate",
                            selectedTopic ? "text-[#111319]" : "text-[#767B8A]",
                          )}
                        >
                          {selectedTopic
                            ? t(selectedTopic.labelKey)
                            : t("help.hero.placeholderTopic")}
                        </span>
                        <img
                          src="/images/help-center/chevron-down.svg"
                          alt=""
                          width={18}
                          height={18}
                          className="block shrink-0"
                        />
                      </button>
                      {errors.topic && (
                        <p
                          id={`${topicId}-err`}
                          className="text-[12px] leading-[16px] text-[#B42318]"
                        >
                          {errors.topic}
                        </p>
                      )}
                    </div>

                    {/* Row 3 · Transfer reference (optional) */}
                    <div className="flex flex-col gap-[8px]">
                      <label
                        htmlFor={refId}
                        className="text-[13px] leading-[18px] font-bold tracking-[-0.1px] text-[#111319]"
                      >
                        {t("help.hero.labelTransferRef")}
                      </label>
                      <input
                        id={refId}
                        name="transferReference"
                        type="text"
                        value={transferRef}
                        onChange={(e) => setTransferRef(e.target.value)}
                        placeholder={t("help.hero.placeholderTransferRef")}
                        className="qc-numeric h-[52px] w-full rounded-[14px] border border-[#E4E6EC] bg-[#F5F6F8] px-[18px] text-[15px] leading-[22px] tracking-[-0.1px] text-[#111319] placeholder:text-[#767B8A] transition-colors hover:border-[#CFD3DF] focus:border-[#9CA3B4] focus:bg-white focus:outline-none"
                      />
                    </div>

                    {/* Row 4 · Your message */}
                    <div className="flex flex-col gap-[8px]">
                      <label
                        htmlFor={messageId}
                        className="text-[13px] leading-[18px] font-bold tracking-[-0.1px] text-[#111319]"
                      >
                        {t("help.hero.labelMessage")}
                      </label>
                      <textarea
                        id={messageId}
                        name="message"
                        rows={5}
                        value={message}
                        onChange={(e) => {
                          setMessage(e.target.value);
                          if (errors.message) {
                            setErrors((prev) => ({
                              ...prev,
                              message: undefined,
                            }));
                          }
                        }}
                        placeholder={t("help.hero.placeholderMessage")}
                        aria-invalid={Boolean(errors.message)}
                        aria-describedby={
                          errors.message ? `${messageId}-err` : undefined
                        }
                        className={cn(
                          "h-[146px] w-full resize-none rounded-[14px] border bg-[#F5F6F8] px-[18px] py-[16px] text-[15px] leading-[22px] tracking-[-0.1px] text-[#111319] placeholder:text-[#767B8A] transition-colors focus:bg-white focus:outline-none",
                          errors.message
                            ? "border-[#D92D20] focus:border-[#D92D20]"
                            : "border-[#E4E6EC] hover:border-[#CFD3DF] focus:border-[#9CA3B4]",
                        )}
                      />
                      {errors.message && (
                        <p
                          id={`${messageId}-err`}
                          className="text-[12px] leading-[16px] text-[#B42318]"
                        >
                          {errors.message}
                        </p>
                      )}
                    </div>

                    {/* Hidden anti-spam honeypot field (cryptic name avoids browser autofill) */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
                    >
                      <label htmlFor="qc-hp-field">Leave blank</label>
                      <input
                        id="qc-hp-field"
                        type="text"
                        name="qc_hp_confirm_9"
                        tabIndex={-1}
                        autoComplete="new-password"
                        value={honeypot}
                        onChange={(e) => setHoneypot(e.target.value)}
                      />
                    </div>

                    {submitError && (
                      <div
                        role="alert"
                        className="rounded-[12px] border border-[#D92D20]/30 bg-[#FEF3F2] px-4 py-3 text-[13px] leading-[19px] font-medium text-[#B42318]"
                      >
                        {submitError}
                      </div>
                    )}

                    {/* Row 5 · Privacy Consent & Brand Orange Submit CTA */}
                    <div className="flex flex-col gap-4 pt-[6px] sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor={consentId}
                          className="inline-flex cursor-pointer items-center gap-[10px] select-none"
                        >
                          <input
                            id={consentId}
                            type="checkbox"
                            checked={consent}
                            onChange={(e) => {
                              playTap();
                              setConsent(e.target.checked);
                              if (errors.consent) {
                                setErrors((prev) => ({
                                  ...prev,
                                  consent: undefined,
                                }));
                              }
                            }}
                            aria-invalid={Boolean(errors.consent)}
                            aria-describedby={
                              errors.consent ? `${consentId}-err` : undefined
                            }
                            className="sr-only"
                          />
                          <span
                            aria-hidden="true"
                            className={cn(
                              "inline-flex size-[20px] shrink-0 items-center justify-center rounded-[6px] border-[1.5px] transition-colors",
                              consent
                                ? "border-[#FC4E04] bg-[#FC4E04] text-white"
                                : errors.consent
                                  ? "border-[#D92D20] bg-white"
                                  : "border-[#C6CAD6] bg-white",
                            )}
                          >
                            {consent && (
                              <Check className="size-[13px]" strokeWidth={3} />
                            )}
                          </span>
                          <span className="text-[13px] leading-[18px] font-normal text-[#575B66]">
                            {t("help.hero.consentPrefix")}{" "}
                            <Link
                              href="/privacy-and-policy"
                              className="text-[#111319] underline underline-offset-2 transition-colors hover:text-[#D43B00]"
                            >
                              {t("help.hero.consentLink")}
                            </Link>
                            .
                          </span>
                        </label>
                        {errors.consent && (
                          <p
                            id={`${consentId}-err`}
                            className="text-[12px] leading-[16px] text-[#B42318]"
                          >
                            {errors.consent}
                          </p>
                        )}
                      </div>

                      <motion.button
                        type="submit"
                        disabled={isSubmitting}
                        aria-busy={isSubmitting}
                        onMouseEnter={() =>
                          submitArrowRef.current?.startAnimation()
                        }
                        onMouseLeave={() =>
                          submitArrowRef.current?.stopAnimation()
                        }
                        whileHover={
                          prefersReducedMotion || isSubmitting
                            ? undefined
                            : { y: -2, scale: 1.03 }
                        }
                        whileTap={
                          prefersReducedMotion || isSubmitting
                            ? undefined
                            : { scale: 0.96 }
                        }
                        transition={qcSpring.snappy}
                        className="inline-flex h-[50px] shrink-0 cursor-pointer items-center justify-center gap-[10px] rounded-full bg-[#FC4E04] pr-[24px] pl-[28px] text-[15px] leading-[20px] font-normal tracking-[-0.2px] text-white shadow-[0_10px_24px_rgba(252,78,4,0.28)] transition-colors hover:bg-[#E04300] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <span>
                          {isSubmitting
                            ? t("help.hero.sendingCta")
                            : t("help.hero.sendCta")}
                        </span>
                        <ArrowRightNudgeIcon
                          ref={submitArrowRef}
                          size={16}
                          color="#FFFFFF"
                          trigger="manual"
                        />
                      </motion.button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Site-Wide Kinetic Scroll-Wheel Topic Picker Modal */}
      <KineticWheelModal
        open={topicModalOpen}
        onClose={() => setTopicModalOpen(false)}
        title={t("help.hero.labelTopic")}
        options={topicWheelOptions}
        value={draftTopicId}
        onChange={(id) => setDraftTopicId(id)}
        onApply={handleApplyTopic}
        summary={{
          key: draftTopic.id,
          primary: t(draftTopic.labelKey),
          secondary: t(draftTopic.descKey),
        }}
        applyLabel={t("modal.apply")}
        searchPlaceholder={t("help.hero.topicSearchPlaceholder")}
        noResultsLabel={t("modal.noResults")}
        closeAriaLabel={t("modal.close")}
        searchAriaLabel={t("modal.searchToggle")}
        itemSize="md"
      />
    </ChapterSection>
  );
}
