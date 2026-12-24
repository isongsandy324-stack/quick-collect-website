"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, ChevronDown, Menu } from "lucide-react";
import { useRegionI18n } from "@/context/RegionI18nContext";
import { useNavbarTheme } from "@/context/NavbarThemeContext";
import { useNavFeaturedPosts } from "@/context/NavFeaturedPostsContext";
import { useModals } from "@/context/ModalContext";
import { useTactileSound } from "@/hooks/useTactileSound";
import { CircularFlag } from "@/components/ui/CircularFlag";
import { DownloadAppButton } from "@/components/ui/DownloadAppButton";
import { CloseIcon } from "@/components/icons/CloseIcon";
import { qcDropdownPanel, qcSpring } from "@/tokens/motion-presets";
import { cn } from "@/lib/utils";

type NavGroupId = "product" | "company" | "rewards" | "resources";

type NavIconKey =
  | "transfers"
  | "accounts"
  | "about"
  | "blog"
  | "help"
  | "referral"
  | "aml"
  | "terms"
  | "privacy"
  | "referral-terms"
  | "security";

interface NavSubItem {
  label: string;
  description: string;
  href: string;
  external?: boolean;
  iconKey: NavIconKey;
}

interface NavGroup {
  id: NavGroupId;
  label: string;
  routes: string[];
  items: NavSubItem[];
}

/**
 * Persistent Auto-Adaptive Liquid Glass Navbar
 * Mirrors Figma 264:697 (Dark), 264:738 (Light), 86:439 (Concentric Dropdowns),
 * and 258:684 (Full-Page Dark Mobile Accordion Menu).
 */
export function Navbar() {
  const pathname = usePathname();
  const { region, language, openRegionPicker, t } = useRegionI18n();
  const { navTheme } = useNavbarTheme();
  const navFeaturedPosts = useNavFeaturedPosts();
  const { openDownloadModal } = useModals();
  const { playTap } = useTactileSound();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const pillLayoutId = useId();

  const [openDropdown, setOpenDropdown] = useState<NavGroupId | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedMobileGroup, setExpandedMobileGroup] =
    useState<NavGroupId | null>(null);

  const navRef = useRef<HTMLElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const navGroups = useMemo<NavGroup[]>(
    () => [
      {
        id: "product",
        label: t("nav.product"),
        routes: ["/international-transfers", "/accounts"],
        items: [
          {
            label: t("nav.internationalTransfers"),
            description: t("nav.transfersDesc"),
            href: "/international-transfers",
            iconKey: "transfers",
          },
          {
            label: t("nav.accounts"),
            description: t("nav.accountsDesc"),
            href: "/accounts",
            iconKey: "accounts",
          },
        ],
      },
      {
        id: "company",
        label: t("nav.company"),
        routes: ["/about", "/blog", "/help-center"],
        items: [
          {
            label: t("nav.aboutUs"),
            description: t("nav.aboutDesc"),
            href: "/about",
            iconKey: "about",
          },
          {
            label: t("nav.blog"),
            description: t("nav.blogDesc"),
            href: "/blog",
            iconKey: "blog",
          },
          {
            label: t("nav.helpCenter"),
            description: t("nav.helpCenterDesc"),
            href: "/help-center",
            iconKey: "help",
          },
        ],
      },
      {
        id: "rewards",
        label: t("nav.rewards"),
        routes: ["/referral-program"],
        items: [
          {
            label: t("nav.referralProgram"),
            description: t("nav.referralDesc"),
            href: "/referral-program",
            iconKey: "referral",
          },
        ],
      },
      {
        id: "resources",
        label: t("nav.resources"),
        routes: [
          "/aml-kyc-policy",
          "/terms-and-condition",
          "/privacy-and-policy",
          "/referral-terms",
          "/prevent-fraud",
        ],
        items: [
          {
            label: t("nav.amlKycPolicy"),
            description: t("nav.amlDesc"),
            href: "/aml-kyc-policy",
            iconKey: "aml",
          },
          {
            label: t("nav.terms"),
            description: t("nav.termsDesc"),
            href: "/terms-and-condition",
            iconKey: "terms",
          },
          {
            label: t("nav.privacy"),
            description: t("nav.privacyDesc"),
            href: "/privacy-and-policy",
            iconKey: "privacy",
          },
          {
            label: t("nav.referralTerms"),
            description: t("nav.referralTermsDesc"),
            href: "/referral-terms",
            iconKey: "referral-terms",
          },
          {
            label: t("nav.security"),
            description: t("nav.securityDesc"),
            href: "/prevent-fraud",
            iconKey: "security",
          },
        ],
      },
    ],
    [t],
  );

  const isLight = navTheme === "light";

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const scheduleClose = useCallback(() => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setOpenDropdown(null);
    }, 120);
  }, [clearCloseTimer]);

  // Close dropdowns on outside click or Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenDropdown(null);
        setMobileMenuOpen(false);
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Lock body scroll & hide Intercom launcher while mobile full-page menu is open
  useEffect(() => {
    if (!mobileMenuOpen) {
      delete document.body.dataset.qcMobileMenu;
      return;
    }
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.body.dataset.qcMobileMenu = "open";
    return () => {
      document.body.style.overflow = prev;
      delete document.body.dataset.qcMobileMenu;
    };
  }, [mobileMenuOpen]);

  // Close menus on route navigation
  useEffect(() => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);
  }, [pathname]);

  return (
    <>
      <header
        ref={navRef}
        className="pointer-events-none fixed inset-x-0 top-4 z-[100] px-5 md:px-8 lg:top-5"
      >
        <nav
          aria-label="Primary"
          className={cn(
            "pointer-events-auto relative mx-auto flex h-[60px] w-full max-w-[1220px] items-center justify-between rounded-full border pl-4 pr-2 transition-colors duration-300 md:h-[64px] md:pl-5 md:pr-2.5 lg:h-[72px] lg:pl-[24px] lg:pr-[10px]",
            isLight
              ? "border-black/8 shadow-[0_10px_14px_rgba(0,0,0,0.08)]"
              : "border-white/30 shadow-[0_12px_20px_rgba(0,0,0,0.34)]",
          )}
        >
          {/* Liquid Glass Backdrop Layer */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full backdrop-blur-[14px] transition-all duration-300"
            style={{
              backgroundImage: isLight
                ? "linear-gradient(180deg, rgba(255, 255, 255, 0.38) 0%, rgba(255, 255, 255, 0.12) 100%), linear-gradient(90deg, rgba(255, 255, 255, 0.78) 0%, rgba(255, 255, 255, 0.78) 100%)"
                : "linear-gradient(180deg, rgba(255, 255, 255, 0.13) 0%, rgba(255, 255, 255, 0.03) 45%, rgba(255, 255, 255, 0.07) 100%), linear-gradient(90deg, rgba(18, 18, 22, 0.56) 0%, rgba(18, 18, 22, 0.56) 100%)",
              boxShadow: isLight
                ? "inset 0 1px 1px rgba(255, 255, 255, 0.9)"
                : "inset 0 1px 1px rgba(255, 255, 255, 0.2)",
            }}
          />

          {/* Brand Logo */}
          <Link
            href="/"
            onClick={() => playTap()}
            className="relative z-10 flex shrink-0 items-center gap-[7px] rounded-full px-1 py-1"
            aria-label="Quick Collect Home"
          >
            <Image
              src={
                isLight
                  ? "/brand/qc-mark-orange.svg"
                  : "/brand/qc-mark-white.svg"
              }
              alt=""
              width={34}
              height={34}
              className="size-[26px] shrink-0 md:size-[28px] lg:size-[34px]"
              unoptimized
            />
            <span
              className={cn(
                "font-wordmark inline-block translate-y-[0.09em] whitespace-nowrap text-[20px] leading-none font-bold tracking-[-1.2px] transition-colors duration-300 md:text-[20px] lg:text-[26px] lg:tracking-[-1.6px]",
                isLight ? "text-[#FC4E04]" : "text-white",
              )}
            >
              Quick collect
            </span>
          </Link>

          {/* Desktop & Tablet Text-Only Nav Links (Zero Chevrons) */}
          <div className="relative z-10 hidden items-center md:flex md:gap-[2px] lg:gap-[6px]">
            {navGroups.map((group) => {
              const isRouteActive = group.routes.some((r) =>
                pathname?.startsWith(r),
              );
              const isOpen = openDropdown === group.id;
              const showPill = isOpen || isRouteActive;

              return (
                <div
                  key={group.id}
                  className="relative"
                  onMouseEnter={() => {
                    clearCloseTimer();
                    setOpenDropdown(group.id);
                  }}
                  onMouseLeave={scheduleClose}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-haspopup="menu"
                    onClick={() => {
                      playTap();
                      setOpenDropdown((prev) =>
                        prev === group.id ? null : group.id,
                      );
                    }}
                    className={cn(
                      "relative flex cursor-pointer items-center whitespace-nowrap rounded-full md:px-[10px] md:py-[7px] md:text-[13px] md:leading-[17px] lg:px-[16px] lg:py-[9px] lg:text-[14px] lg:leading-[18px] transition-colors",
                      isLight
                        ? "text-[#141414] hover:text-black"
                        : "text-white hover:text-white",
                      showPill ? "font-extrabold" : "font-medium",
                    )}
                  >
                    {showPill && (
                      <motion.span
                        layoutId={`qc-nav-pill-${pillLayoutId}`}
                        transition={
                          prefersReducedMotion
                            ? { duration: 0.01 }
                            : qcSpring.snappy
                        }
                        className={cn(
                          "absolute inset-0 rounded-full border",
                          isLight
                            ? "border-black/6 bg-black/6"
                            : "border-white/10 bg-black/44",
                        )}
                      />
                    )}
                    <span className="relative z-10">{group.label}</span>
                  </button>

                  {/* Adaptive Concentric Dropdown Panel (Desktop 2-Col with Featured Journal Card) */}
                  <AnimatePresence>
                    {isOpen && (() => {
                      const featuredPost = navFeaturedPosts[group.id];
                      const cardOnLeft =
                        group.id === "rewards" || group.id === "resources";
                      const hasFeaturedCard = Boolean(featuredPost);

                      const featuredCardNode = featuredPost ? (
                        <Link
                          role="menuitem"
                          href={`/blog/${featuredPost.slug}`}
                          onClick={() => {
                            playTap();
                            setOpenDropdown(null);
                          }}
                          className={cn(
                            "group hidden flex-col justify-between overflow-hidden rounded-[12px] border p-[10px] transition-colors duration-200 lg:flex",
                            isLight
                              ? "border-[#E5E5E5] bg-white hover:border-[#FC4E04]/40"
                              : "border-white/10 bg-[#1B1D24] hover:border-white/24",
                          )}
                        >
                          <div className="flex flex-col gap-[10px]">
                            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[8px] bg-[#0D0F15]">
                              <Image
                                src={featuredPost.coverImage}
                                alt={featuredPost.coverAlt}
                                fill
                                sizes="260px"
                                className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                              />
                            </div>

                            <div className="flex flex-col gap-[6px] px-[2px]">
                              <div className="flex items-center justify-between gap-2 text-[11px] leading-[14px]">
                                <span
                                  className={cn(
                                    "inline-flex items-center gap-[5px] font-bold tracking-[0.06em] uppercase",
                                    isLight
                                      ? "text-[#D43B00]"
                                      : "text-[#FF8A4C]",
                                  )}
                                >
                                  <span className="size-[5px] rounded-full bg-[#FC4E04]" />
                                  {featuredPost.categoryTitle}
                                </span>
                                <span
                                  className={cn(
                                    "qc-numeric shrink-0",
                                    isLight
                                      ? "text-[#737373]"
                                      : "text-white/45",
                                  )}
                                >
                                  {featuredPost.readTimeMinutes} min
                                </span>
                              </div>

                              <span
                                className={cn(
                                  "line-clamp-2 text-[14.5px] leading-[19px] font-extrabold tracking-[-0.15px] transition-colors",
                                  isLight
                                    ? "text-[#111319] group-hover:text-[#D43B00]"
                                    : "text-white group-hover:text-[#FF8A4C]",
                                )}
                              >
                                {featuredPost.title}
                              </span>

                              <span
                                className={cn(
                                  "line-clamp-2 text-[12px] leading-[17px]",
                                  isLight
                                    ? "text-[#525252]"
                                    : "text-[#A3A3A3]",
                                )}
                              >
                                {featuredPost.excerpt}
                              </span>
                            </div>
                          </div>

                          <div
                            className={cn(
                              "mt-3 flex items-center justify-between border-t px-[2px] pt-[9px] text-[12px] font-bold transition-colors",
                              isLight
                                ? "border-[#EBEBEB] text-[#111319] group-hover:text-[#D43B00]"
                                : "border-white/8 text-white/84 group-hover:text-[#FC4E04]",
                            )}
                          >
                            <span>Read article</span>
                            <ArrowUpRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </div>
                        </Link>
                      ) : null;

                      const linksListNode = (
                        <div
                          className={cn(
                            "flex flex-col gap-[6px] rounded-[12px] border p-[10px] transition-colors duration-300",
                            isLight
                              ? "border-[#E5E5E5] bg-[#F5F5F5]"
                              : "border-white/10 bg-[#262626]",
                          )}
                        >
                          {group.items.map((item) => {
                            const defaultIconSrc = `/icons/nav/${item.iconKey}-${isLight ? "light" : "dark"}.svg`;
                            const hoverIconSrc = `/icons/nav/${item.iconKey}-hover.svg`;
                            const content = (
                              <>
                                <span
                                  className={cn(
                                    "relative inline-flex size-[40px] shrink-0 items-center justify-center rounded-[8px] border transition-colors",
                                    isLight
                                      ? "border-[#E5E5E5] bg-white group-hover:border-[#FC4E04]/40"
                                      : "border-white/10 bg-[#141414] group-hover:border-[#FC4E04]/40",
                                  )}
                                >
                                  <img
                                    src={defaultIconSrc}
                                    alt=""
                                    aria-hidden="true"
                                    width={20}
                                    height={20}
                                    className="size-[20px] transition-opacity duration-200 group-hover:opacity-0"
                                  />
                                  <img
                                    src={hoverIconSrc}
                                    alt=""
                                    aria-hidden="true"
                                    width={20}
                                    height={20}
                                    className="absolute size-[20px] opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                                  />
                                </span>
                                <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
                                  <span
                                    className={cn(
                                      "text-[15px] leading-[20px] font-extrabold tracking-[-0.1px] transition-colors",
                                      isLight ? "text-[#111319]" : "text-white",
                                    )}
                                  >
                                    {item.label}
                                  </span>
                                  <span
                                    className={cn(
                                      "line-clamp-2 text-[12px] leading-[16px] transition-colors",
                                      isLight
                                        ? "text-[#525252]"
                                        : "text-[#A3A3A3]",
                                    )}
                                  >
                                    {item.description}
                                  </span>
                                </span>
                              </>
                            );

                            const rowClassName = cn(
                              "group flex min-h-[64px] items-center gap-[14px] rounded-[12px] px-[12px] py-[10px] transition-colors",
                              isLight
                                ? "hover:bg-white"
                                : "hover:bg-[#333030]",
                            );

                            if (item.external) {
                              return (
                                <a
                                  key={item.label}
                                  role="menuitem"
                                  href={item.href}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={() => {
                                    playTap();
                                    setOpenDropdown(null);
                                  }}
                                  className={rowClassName}
                                >
                                  {content}
                                </a>
                              );
                            }

                            return (
                              <Link
                                key={item.href}
                                role="menuitem"
                                href={item.href}
                                onClick={() => {
                                  playTap();
                                  setOpenDropdown(null);
                                }}
                                className={rowClassName}
                              >
                                {content}
                              </Link>
                            );
                          })}
                        </div>
                      );

                      return (
                        <motion.div
                          role="menu"
                          aria-label={group.label}
                          initial={
                            prefersReducedMotion
                              ? { opacity: 0 }
                              : qcDropdownPanel.initial
                          }
                          animate={
                            prefersReducedMotion
                              ? { opacity: 1 }
                              : qcDropdownPanel.animate
                          }
                          exit={
                            prefersReducedMotion
                              ? { opacity: 0 }
                              : qcDropdownPanel.exit
                          }
                          transition={
                            prefersReducedMotion
                              ? { duration: 0.08 }
                              : qcDropdownPanel.transition
                          }
                          className={cn(
                            "absolute top-[calc(100%+14px)] z-50 w-[340px] rounded-[16px] border p-[10px] transition-colors duration-300",
                            hasFeaturedCard ? "lg:w-[664px]" : "lg:w-[392px]",
                            cardOnLeft ? "right-0" : "left-0",
                            isLight
                              ? "border-black/8 bg-white/92 backdrop-blur-xl shadow-[0_12px_28px_-4px_rgba(0,0,0,0.12),0_4px_12px_rgba(0,0,0,0.05)]"
                              : "border-white/10 bg-[#141414] shadow-[0_8px_8px_rgba(0,0,0,0.06),0_24px_24px_rgba(0,0,0,0.22)]",
                          )}
                        >
                          <div
                            className={cn(
                              "grid grid-cols-1 gap-[10px]",
                              hasFeaturedCard &&
                                (cardOnLeft
                                  ? "lg:grid-cols-[272px_minmax(0,1fr)]"
                                  : "lg:grid-cols-[minmax(0,1fr)_272px]"),
                            )}
                          >
                            {cardOnLeft ? (
                              <>
                                {featuredCardNode}
                                {linksListNode}
                              </>
                            ) : (
                              <>
                                {linksListNode}
                                {featuredCardNode}
                              </>
                            )}
                          </div>
                        </motion.div>
                      );
                    })()}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          {/* Right Actions */}
          <div className="relative z-10 flex shrink-0 items-center gap-2 lg:gap-[10px]">
            {/* Region & Language Selector Trigger */}
            <button
              type="button"
              onClick={() => {
                playTap();
                openRegionPicker("country");
              }}
              aria-label={`Region ${region.name}, Language ${language.label}. Open region and language selector`}
              className={cn(
                "inline-flex h-[40px] cursor-pointer items-center gap-[6px] rounded-full border pl-[9px] pr-[11px] transition-colors lg:h-[44px] lg:pl-[10px] lg:pr-[12px]",
                isLight
                  ? "border-black/8 bg-black/4 text-[#141414] hover:bg-black/8"
                  : "border-white/14 bg-white/8 text-white hover:bg-white/14",
              )}
            >
              <CircularFlag
                src={region.flagSrc}
                alt={`${region.name} flag`}
                size={20}
              />
              <span className="text-[13px] leading-[16px] font-extrabold">
                {language.badge}
              </span>
            </button>

            {/* Primary Download App CTA (Desktop & Tablet) */}
            <DownloadAppButton
              label={t("nav.downloadApp")}
              showArrow={false}
              onClick={() => {
                playTap();
                openDownloadModal();
              }}
              className="hidden h-[40px] whitespace-nowrap px-[14px] text-[13px] leading-[18px] font-normal md:inline-flex lg:h-[48px] lg:px-[24px] lg:text-[14px]"
            />

            {/* Mobile Hamburger Trigger */}
            <button
              type="button"
              onClick={() => {
                playTap();
                setMobileMenuOpen(true);
              }}
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              className={cn(
                "inline-flex size-[40px] cursor-pointer items-center justify-center rounded-full border transition-colors md:hidden",
                isLight
                  ? "border-black/10 bg-black/5 text-[#141414] hover:bg-black/10"
                  : "border-white/15 bg-white/10 text-white hover:bg-white/18",
              )}
            >
              <Menu className="size-[18px]" strokeWidth={2} />
            </button>
          </div>
        </nav>
      </header>

      {/* Full-Page Dark Collapsible Mobile / Tablet Accordion Menu (258:684) */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-[400] flex flex-col overflow-y-auto bg-[#353535] px-5 pt-5 pb-8 text-white md:hidden"
          >
            {/* Top Bar */}
            <div className="flex items-center justify-between">
              <Link
                href="/"
                onClick={() => {
                  playTap();
                  setMobileMenuOpen(false);
                }}
                className="flex items-center gap-[7px]"
              >
                <Image
                  src="/brand/qc-mark-orange.svg"
                  alt=""
                  width={34}
                  height={34}
                  className="size-[32px] shrink-0"
                  unoptimized
                />
                <span className="font-wordmark inline-block translate-y-[0.09em] text-[24px] leading-none font-bold tracking-[-1.3px] text-white">
                  Quick collect
                </span>
              </Link>

              <button
                type="button"
                onClick={() => {
                  playTap();
                  setMobileMenuOpen(false);
                }}
                aria-label="Close navigation menu"
                className="inline-flex size-[42px] cursor-pointer items-center justify-center rounded-full bg-[#404040] text-white transition-colors hover:bg-[#525252]"
              >
                <CloseIcon size={18} trigger="hover" />
              </button>
            </div>

            {/* Collapsible Accordion Groups (0px gap, 44px headings) */}
            <div className="mt-10 flex flex-1 flex-col">
              {navGroups.map((group) => {
                const isExpanded = expandedMobileGroup === group.id;
                return (
                  <div key={group.id} className="border-b border-white/10 py-3">
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() => {
                        playTap();
                        setExpandedMobileGroup((prev) =>
                          prev === group.id ? null : group.id,
                        );
                      }}
                      className="flex w-full cursor-pointer items-center gap-[6px] py-1 text-left text-[36px] leading-[44px] font-extrabold tracking-[-1px] text-white sm:text-[44px] sm:leading-[48px]"
                    >
                      <span>{group.label}</span>
                      <ChevronDown
                        className={cn(
                          "size-6 shrink-0 text-white/75 transition-transform duration-200",
                          isExpanded && "rotate-180",
                        )}
                        strokeWidth={2}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          initial={
                            prefersReducedMotion
                              ? { opacity: 1 }
                              : { opacity: 0, height: 0 }
                          }
                          animate={{ opacity: 1, height: "auto" }}
                          exit={
                            prefersReducedMotion
                              ? { opacity: 0 }
                              : { opacity: 0, height: 0 }
                          }
                          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="flex flex-col gap-2 pt-3 pb-2">
                            {group.items.map((item) => {
                              const inner = (
                                <>
                                  <span className="inline-flex size-[38px] shrink-0 items-center justify-center rounded-[10px] bg-[#404040]">
                                    <img
                                      src={`/icons/nav/${item.iconKey}-hover.svg`}
                                      alt=""
                                      aria-hidden="true"
                                      width={20}
                                      height={20}
                                      className="size-[20px]"
                                    />
                                  </span>
                                  <span className="flex flex-col">
                                    <span className="text-[16px] leading-[20px] font-bold text-white">
                                      {item.label}
                                    </span>
                                    <span className="text-[13px] leading-[18px] text-white/65">
                                      {item.description}
                                    </span>
                                  </span>
                                </>
                              );

                              if (item.external) {
                                return (
                                  <a
                                    key={item.label}
                                    href={item.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="flex items-center gap-3 rounded-[12px] py-2"
                                  >
                                    {inner}
                                  </a>
                                );
                              }

                              return (
                                <Link
                                  key={item.href}
                                  href={item.href}
                                  onClick={() => setMobileMenuOpen(false)}
                                  className="flex items-center gap-3 rounded-[12px] py-2"
                                >
                                  {inner}
                                </Link>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>

            {/* Bottom Region & Download App Actions */}
            <div className="mt-8 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => {
                  playTap();
                  setMobileMenuOpen(false);
                  openRegionPicker("country");
                }}
                className="flex h-[48px] w-full cursor-pointer items-center justify-between rounded-full border border-white/15 bg-[#404040] px-4 text-[14px] font-bold text-white"
              >
                <span className="flex items-center gap-2.5">
                  <CircularFlag
                    src={region.flagSrc}
                    alt={`${region.name} flag`}
                    size={22}
                  />
                  <span>
                    {region.name} ({region.currency}) · {language.label}
                  </span>
                </span>
                <span className="text-[12px] text-[#FD9F6B]">
                  {t("common.changeRegion")}
                </span>
              </button>

              <DownloadAppButton
                label={t("nav.downloadApp")}
                showArrow={false}
                onClick={() => {
                  playTap();
                  setMobileMenuOpen(false);
                  openDownloadModal();
                }}
                className="h-[52px] w-full text-[15px] font-normal"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
