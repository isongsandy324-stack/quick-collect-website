"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Captions,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from "lucide-react";
import { ChapterSection } from "@/components/layout/ChapterSection";
import { CircularFlag } from "@/components/ui/CircularFlag";
import { CloseIcon } from "@/components/icons/CloseIcon";
import { useRegionI18n } from "@/context/RegionI18nContext";
import { useTactileSound } from "@/hooks/useTactileSound";
import { useCenterViewportTrigger } from "@/hooks/useCenterViewportTrigger";
import { useNearChapterMedia } from "@/hooks/useNearChapterMedia";
import { qcSpring } from "@/tokens/motion-presets";
import { mediaUrl } from "@/lib/media";
import { cn } from "@/lib/utils";

interface CustomerStory {
  id: string;
  name: string;
  subtitle: string;
  city: string;
  corridorLabel: string;
  fromFlag: string;
  fromCountry: string;
  toFlag: string;
  toCountry: string;
  duration: string;
  durationSeconds: number;
  quoteKey:
    | "home.stories.story1Quote"
    | "home.stories.story2Quote"
    | "home.stories.story3Quote"
    | "home.stories.story4Quote";
  transcript: string;
  heroImage: string;
  heroObjectPosition: string;
  thumbImage: string;
  /** Optional MP4 video rendered on the cinema stage */
  videoSrc?: string;
  /** Video aspect orientation: 9:16 portrait (with blurred side wings) or 16:9 widescreen landscape */
  orientation?: "portrait" | "landscape";
  /** Optional dedicated 9:16 vertical MP4 & poster for mobile (< 768px) when primary video is 16:9 */
  mobileVideoSrc?: string;
  mobileHeroImage?: string;
}

const CUSTOMER_STORIES: CustomerStory[] = [
  {
    id: "taiwo",
    name: "Taiwo Ajala",
    subtitle: "The Suya Spot · Canada",
    city: "CEO, The Suya Spot · Canada & Nigeria",
    corridorLabel: "Canada to Nigeria  ·  Business Story",
    fromFlag: "/flags/ca.svg",
    fromCountry: "Canada",
    toFlag: "/flags/ng.svg",
    toCountry: "Nigeria",
    duration: "1:59",
    durationSeconds: 119,
    quoteKey: "home.stories.story4Quote",
    transcript:
      "Hi, my name is Taiwo Ajala, and I’m the CEO of The Suya Spot. The Suya Spot has been around for over 20 years, growing from one location on Keele to six or seven locations across Canada. One thing that has kept us real is sourcing all our authentic local ingredients and spices from Nigeria. Over the years we’ve worked with various partners, and the one that really stands out is Quick Collect — we’ve been able to successfully transfer money from Canada to Nigeria to our suppliers, and it’s just made the world easy for us.",
    heroImage: "/images/stories/story-taiwo-poster.jpg",
    heroObjectPosition: "object-center",
    thumbImage: "/images/stories/story-taiwo-thumb.jpg",
    videoSrc: mediaUrl("/videos/stories/story-taiwo.mp4"),
    orientation: "landscape",
    mobileVideoSrc: mediaUrl("/videos/stories/story-taiwo-mobile.mp4"),
    mobileHeroImage: "/images/stories/story-taiwo-mobile-poster.jpg",
  },
  {
    id: "dayo",
    name: "Dayo Olurunishola",
    subtitle: "US & Canada",
    city: "Private Wealth Manager · US & Canada",
    corridorLabel: "US & Canada  ·  Customer Story",
    fromFlag: "/flags/us.svg",
    fromCountry: "United States",
    toFlag: "/flags/ca.svg",
    toCountry: "Canada",
    duration: "1:08",
    durationSeconds: 68,
    quoteKey: "home.stories.story1Quote",
    transcript:
      "My name is Dayo Olurunishola, a private wealth manager and life insurance agent in both the US and Canada. When it comes to sending or receiving money overseas, you need to consistently make informed decisions — and Quick Collect is here to help. It gives cashback on every transaction you make, and they are reliable and trusted.",
    heroImage: "/images/stories/story-01-poster.jpg",
    heroObjectPosition: "object-center",
    thumbImage: "/images/stories/story-01-dayo-thumb.jpg",
    videoSrc: mediaUrl("/videos/stories/story-01.mp4"),
    orientation: "portrait",
  },
  {
    id: "story-2",
    name: "Quick Collect Customer",
    subtitle: "Canada to Nigeria",
    city: "Verified Customer · Canada & Nigeria",
    corridorLabel: "Canada to Nigeria  ·  Customer Story",
    fromFlag: "/flags/ca.svg",
    fromCountry: "Canada",
    toFlag: "/flags/ng.svg",
    toCountry: "Nigeria",
    duration: "0:31",
    durationSeconds: 31,
    quoteKey: "home.stories.story2Quote",
    transcript:
      "In business and in life, smart choices make all the difference. And when it comes to money exchange, Quick Collect is worth considering. We’re talking about great exchange rates, convenient transfers, and of course, cashback on every transaction — everything you want in a modern money transfer experience. Today, make the smart move: download Quick Collect.",
    heroImage: "/images/stories/story-02-poster.jpg",
    heroObjectPosition: "object-center",
    thumbImage: "/images/stories/story-02-speaker-thumb.jpg",
    videoSrc: mediaUrl("/videos/stories/story-02.mp4"),
    orientation: "portrait",
  },
  {
    id: "story-3",
    name: "Quick Collect Customer",
    subtitle: "Family Support",
    city: "Verified Customer · Family Support",
    corridorLabel: "Canada to Nigeria  ·  Family Support",
    fromFlag: "/flags/ca.svg",
    fromCountry: "Canada",
    toFlag: "/flags/ng.svg",
    toCountry: "Nigeria",
    duration: "0:27",
    durationSeconds: 27,
    quoteKey: "home.stories.story3Quote",
    transcript:
      "The holidays are here, and it is very, very important for us to support our families back home. And that is why I love sending money to my family with Quick Collect — because they are very, very fast, reliable, the exchange rate is very, very nice, and at the same time, I get cashback on every transaction. This holiday season, let us show our family support by using Quick Collect. Download the app today.",
    heroImage: "/images/stories/story-03-poster.jpg",
    heroObjectPosition: "object-center",
    thumbImage: "/images/stories/story-03-speaker-thumb.jpg",
    videoSrc: mediaUrl("/videos/stories/story-03.mp4"),
    orientation: "portrait",
  },
];

const CHAPTER_AUTOPLAY_MS = 9500;

function formatClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

/**
 * Self-contained 9:16 Blurred-Wings Stage Player.
 * Owns its own video refs so mounting inside <AnimatePresence mode="wait">
 * always synchronizes play/mute on the newly-mounted <video> elements.
 */
function StageVideoPlayer({
  story,
  shouldLoadMedia,
  shouldPlay,
  isMuted,
  isPlaying,
  prefersReducedMotion,
  onTogglePlay,
}: {
  story: CustomerStory;
  shouldLoadMedia: boolean;
  shouldPlay: boolean;
  isMuted: boolean;
  isPlaying: boolean;
  prefersReducedMotion: boolean;
  onTogglePlay: () => void;
}) {
  const mainRef = useRef<HTMLVideoElement | null>(null);
  const blurRef = useRef<HTMLVideoElement | null>(null);

  const syncPlayState = useCallback(() => {
    const main = mainRef.current;
    const blur = blurRef.current;
    if (!main) return;

    main.muted = isMuted;

    if (shouldPlay) {
      if (blur && Math.abs(blur.currentTime - main.currentTime) > 0.25) {
        blur.currentTime = main.currentTime;
      }
      if (main.paused) {
        void main.play().catch(() => {});
      }
      if (blur && blur.paused) {
        void blur.play().catch(() => {});
      }
    } else {
      main.pause();
      blur?.pause();
    }
  }, [shouldPlay, isMuted]);

  useEffect(() => {
    syncPlayState();
  }, [syncPlayState]);

  const handleTimeUpdate = () => {
    const main = mainRef.current;
    const blur = blurRef.current;
    if (!main || !blur) return;
    if (Math.abs(blur.currentTime - main.currentTime) > 0.3) {
      blur.currentTime = main.currentTime;
    }
  };

  if (!story.videoSrc) return null;

  const isLandscape = story.orientation === "landscape";

  if (isLandscape) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="absolute inset-0 flex items-center justify-center overflow-hidden bg-[#0B0D12]"
      >
        {/* Subtle blurred ambient backdrop visible only on narrow portrait mobile screens */}
        <Image
          src={story.heroImage}
          alt=""
          aria-hidden="true"
          fill
          sizes="100vw"
          className="pointer-events-none scale-[1.15] object-cover blur-[28px] brightness-[0.45] md:hidden"
        />

        {/* Crisp 16:9 Widescreen Documentary Video (uncropped on mobile, full-bleed cinema on tablet/desktop) */}
        <div
          onClick={onTogglePlay}
          role="button"
          tabIndex={0}
          aria-label={
            isPlaying
              ? `Pause ${story.name}'s testimonial video`
              : `Play ${story.name}'s testimonial video`
          }
          onKeyDown={(e) => {
            if (e.key === " " || e.key === "Enter") {
              e.preventDefault();
              onTogglePlay();
            }
          }}
          className="relative z-[5] flex size-full cursor-pointer items-center justify-center overflow-hidden outline-none"
        >
          {shouldLoadMedia ? (
            <video
              ref={mainRef}
              src={story.videoSrc}
              poster={story.heroImage}
              autoPlay={shouldPlay}
              muted={isMuted}
              loop
              playsInline
              preload="metadata"
              onLoadedData={syncPlayState}
              onCanPlay={syncPlayState}
              className="size-full object-contain md:object-cover"
            />
          ) : (
            <Image
              src={story.heroImage}
              alt={`${story.name} — ${story.corridorLabel}`}
              fill
              sizes="(max-width: 1280px) 100vw, 1280px"
              className="object-contain md:object-cover"
            />
          )}

          {/* Subtle Center Play Indicator when Paused */}
          <AnimatePresence>
            {!isPlaying && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.18 }}
                className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/28"
              >
                <span className="inline-flex size-[64px] items-center justify-center rounded-full bg-[#FC4E04]/95 text-white shadow-[0_12px_32px_rgba(252,78,4,0.48)]">
                  <Play
                    className="ml-1 size-[24px] fill-current"
                    strokeWidth={2}
                  />
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="absolute inset-0 flex items-center justify-center overflow-hidden bg-[#0B0D12]"
    >
      {/* LAYER 1 · Live Synchronized Blurred Ambient Wings (Left & Right) */}
      {prefersReducedMotion || !shouldLoadMedia ? (
        <Image
          src={story.heroImage}
          alt=""
          aria-hidden="true"
          fill
          sizes="100vw"
          className="pointer-events-none scale-[1.2] object-cover blur-[32px] brightness-[0.62] saturate-[1.2]"
        />
      ) : (
        <video
          ref={blurRef}
          src={story.videoSrc}
          poster={story.heroImage}
          aria-hidden="true"
          autoPlay={shouldPlay}
          muted
          loop
          playsInline
          preload="metadata"
          className="pointer-events-none absolute inset-0 size-full scale-[1.22] object-cover blur-[34px] brightness-[0.62] saturate-[1.2] will-change-transform"
        />
      )}

      {/* Theatrical Edge Vignette focusing attention on the centered 9:16 speaker */}
      <div
        aria-hidden="true"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 56% 88% at 50% 50%, rgba(8,10,14,0) 36%, rgba(8,10,14,0.58) 100%)",
        }}
        className="pointer-events-none absolute inset-0 z-[2]"
      />

      {/* LAYER 2 · Crisp Uncropped 9:16 Center Portrait Video (Borderless + Soft Edge Feather) */}
      <div
        onClick={onTogglePlay}
        role="button"
        tabIndex={0}
        aria-label={
          isPlaying
            ? `Pause ${story.name}'s testimonial video`
            : `Play ${story.name}'s testimonial video`
        }
        onKeyDown={(e) => {
          if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            onTogglePlay();
          }
        }}
        style={{
          WebkitMaskImage:
            "linear-gradient(to right, transparent 0%, black 4.5%, black 95.5%, transparent 100%)",
          maskImage:
            "linear-gradient(to right, transparent 0%, black 4.5%, black 95.5%, transparent 100%)",
        }}
        className="relative z-[5] h-full aspect-[9/16] max-w-full cursor-pointer overflow-hidden outline-none"
      >
        {shouldLoadMedia ? (
          <video
            ref={mainRef}
            src={story.videoSrc}
            poster={story.heroImage}
            autoPlay={shouldPlay}
            muted={isMuted}
            loop
            playsInline
            preload="metadata"
            onLoadedData={syncPlayState}
            onCanPlay={syncPlayState}
            onPlay={() => {
              const blur = blurRef.current;
              const main = mainRef.current;
              if (blur && main && shouldPlay) {
                if (Math.abs(blur.currentTime - main.currentTime) > 0.25) {
                  blur.currentTime = main.currentTime;
                }
                if (blur.paused) {
                  void blur.play().catch(() => {});
                }
              }
            }}
            onTimeUpdate={handleTimeUpdate}
            className="size-full object-cover"
          />
        ) : (
          <Image
            src={story.heroImage}
            alt={`${story.name} — ${story.corridorLabel}`}
            fill
            sizes="(max-width: 768px) 90vw, 400px"
            className="object-cover"
          />
        )}

        {/* Subtle Center Play Indicator when Paused */}
        <AnimatePresence>
          {!isPlaying && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.18 }}
              className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/28"
            >
              <span className="inline-flex size-[64px] items-center justify-center rounded-full bg-[#FC4E04]/95 text-white shadow-[0_12px_32px_rgba(252,78,4,0.48)]">
                <Play
                  className="ml-1 size-[24px] fill-current"
                  strokeWidth={2}
                />
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

/**
 * Homepage Section 6 — Customer Stories Video Showcase (Light Mode · Figma 429:860)
 * - Supports 9:16 vertical testimonial videos displayed crisp & uncropped in the center
 *   flanked by synchronized blurred ambient video wings on left & right
 * - Center-viewport autoplay & off-screen pause, interactive sound/play controls,
 *   4-story orbital-border chapter rail, and native <dialog> full-story lightbox player
 */
export function CustomerStoriesSection() {
  const { t } = useRegionI18n();
  const { playTap, playConfirm } = useTactileSound();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const sectionTrigger = useCenterViewportTrigger<HTMLDivElement>({
    rootMargin: "-15% 0px -15% 0px",
  });
  const shouldLoadMedia = useNearChapterMedia(sectionTrigger.ref, {
    hasEnteredCenter: sectionTrigger.hasEnteredCenter,
  });

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [railHovered, setRailHovered] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobileViewport(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Full-story native <dialog> lightbox state
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxPlaying, setLightboxPlaying] = useState(true);
  const [lightboxMuted, setLightboxMuted] = useState(false);
  const [showCaptions, setShowCaptions] = useState(true);
  const [lightboxElapsed, setLightboxElapsed] = useState(0);
  const [lightboxDuration, setLightboxDuration] = useState(
    CUSTOMER_STORIES[0].durationSeconds,
  );

  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const lightboxVideoRef = useRef<HTMLVideoElement | null>(null);
  const lightboxBlurVideoRef = useRef<HTMLVideoElement | null>(null);

  const rawStory = CUSTOMER_STORIES[activeIndex];
  const useMobilePortraitCut = Boolean(
    isMobileViewport && rawStory.mobileVideoSrc,
  );
  const activeStory: CustomerStory = useMobilePortraitCut
    ? {
        ...rawStory,
        videoSrc: rawStory.mobileVideoSrc,
        heroImage: rawStory.mobileHeroImage ?? rawStory.heroImage,
        orientation: "portrait",
      }
    : rawStory;
  const hasRealVideo = Boolean(activeStory.videoSrc);
  const isLandscapeVideo = activeStory.orientation === "landscape";

  const handleSelectStory = useCallback(
    (index: number) => {
      playTap();
      const nextIdx =
        ((index % CUSTOMER_STORIES.length) + CUSTOMER_STORIES.length) %
        CUSTOMER_STORIES.length;
      setActiveIndex(nextIdx);
      setLightboxElapsed(0);
      setLightboxDuration(CUSTOMER_STORIES[nextIdx].durationSeconds);
    },
    [playTap],
  );

  // Stage video playback flag (center-viewport triggered + pauses when lightbox opens)
  const stageVideoShouldPlay =
    hasRealVideo &&
    sectionTrigger.shouldAnimate &&
    isPlaying &&
    !lightboxOpen &&
    !prefersReducedMotion;

  // Auto-advance chapters only when muted (never interrupt someone listening to a speaker!)
  const shouldAutoAdvance =
    sectionTrigger.shouldAnimate &&
    isPlaying &&
    isMuted &&
    !railHovered &&
    !lightboxOpen &&
    !prefersReducedMotion;

  useEffect(() => {
    if (!shouldAutoAdvance) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % CUSTOMER_STORIES.length);
    }, CHAPTER_AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [shouldAutoAdvance]);

  // Native <dialog> open/close synchronization (motion-modal pattern)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (lightboxOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    } else if (dialog.open) {
      dialog.close();
    }
  }, [lightboxOpen]);

  // Real lightbox video playback & blurred-wing sync
  useEffect(() => {
    if (!lightboxOpen || !hasRealVideo) return;
    const main = lightboxVideoRef.current;
    const blur = lightboxBlurVideoRef.current;
    if (!main) return;

    main.muted = lightboxMuted;

    if (lightboxPlaying) {
      if (blur && Math.abs(blur.currentTime - main.currentTime) > 0.25) {
        blur.currentTime = main.currentTime;
      }
      void main.play().catch(() => {});
      void blur?.play().catch(() => {});
    } else {
      main.pause();
      blur?.pause();
    }
  }, [lightboxOpen, lightboxPlaying, lightboxMuted, hasRealVideo, activeStory.id]);

  // Simulated timer fallback ONLY for placeholder stories without an MP4 yet
  useEffect(() => {
    if (!lightboxOpen || !lightboxPlaying || hasRealVideo) return;
    const timer = window.setInterval(() => {
      setLightboxElapsed((prev) =>
        prev + 1 >= activeStory.durationSeconds ? 0 : prev + 1,
      );
    }, 1000);
    return () => window.clearInterval(timer);
  }, [lightboxOpen, lightboxPlaying, hasRealVideo, activeStory.durationSeconds]);

  const openLightbox = () => {
    playConfirm();
    setLightboxElapsed(0);
    setLightboxDuration(activeStory.durationSeconds);
    setLightboxPlaying(true);
    setLightboxMuted(false);
    setShowCaptions(!hasRealVideo);
    setLightboxOpen(true);
  };

  const closeLightbox = () => {
    playTap();
    lightboxVideoRef.current?.pause();
    lightboxBlurVideoRef.current?.pause();
    setLightboxOpen(false);
  };

  const handleLightboxSeek = (nextSec: number) => {
    setLightboxElapsed(nextSec);
    if (lightboxVideoRef.current) {
      lightboxVideoRef.current.currentTime = nextSec;
    }
    if (lightboxBlurVideoRef.current) {
      lightboxBlurVideoRef.current.currentTime = nextSec;
    }
  };

  const orbitRunning =
    sectionTrigger.shouldAnimate &&
    isPlaying &&
    !lightboxOpen &&
    !prefersReducedMotion;

  return (
    <ChapterSection
      id="customer-stories"
      theme="light"
      mode="curtain"
      zIndex={50}
      className="flex min-h-[100svh] flex-col border-t border-[#E5E5E5] bg-white pt-[116px] pb-12 text-[#111319] lg:pt-[124px] lg:pb-8"
    >
      <div
        ref={sectionTrigger.ref}
        className="qc-container my-auto flex w-full flex-col gap-5 lg:gap-[20px]"
      >
        {/* Header Row (Figma 429:862) */}
        <div className="flex flex-col items-start justify-between gap-5 lg:flex-row lg:items-end">
          <div className="flex flex-col gap-[10px]">
            <div className="flex items-center gap-[10px]">
              <span className="size-[7px] rounded-full bg-[#FC4E04]" />
              <span className="text-[12px] leading-[16px] font-extrabold tracking-[1.44px] text-[#737373] uppercase">
                {t("home.stories.kicker")}
              </span>
            </div>
            <h2 className="text-[34px] leading-[38px] font-extrabold tracking-[-1px] text-[#111319] sm:text-[42px] sm:leading-[46px] lg:text-[48px] lg:leading-[52px] lg:tracking-[-1.44px]">
              {t("home.stories.title")}
            </h2>
          </div>

          <div className="flex w-full items-center justify-between gap-6 lg:w-auto lg:justify-end lg:gap-[28px]">
            <p className="max-w-[370px] text-[14px] leading-[21px] text-[#525252] sm:text-[15px] sm:leading-[22px] lg:text-right">
              {t("home.stories.subtitle")}
            </p>

            {/* Story Carousel Controls */}
            <div className="flex shrink-0 items-center gap-[10px]">
              <motion.button
                type="button"
                aria-label="Previous customer story"
                onClick={() => handleSelectStory(activeIndex - 1)}
                whileHover={
                  prefersReducedMotion ? undefined : { scale: 1.06 }
                }
                whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
                transition={qcSpring.snappy}
                className="inline-flex size-[44px] cursor-pointer items-center justify-center rounded-full border border-[#D4D4D4] bg-white text-[#111319] transition-colors hover:border-[#111319]"
              >
                <ChevronLeft className="size-[18px]" strokeWidth={2} />
              </motion.button>

              <motion.button
                type="button"
                aria-label="Next customer story"
                onClick={() => handleSelectStory(activeIndex + 1)}
                whileHover={
                  prefersReducedMotion ? undefined : { scale: 1.06 }
                }
                whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
                transition={qcSpring.snappy}
                className="inline-flex size-[44px] cursor-pointer items-center justify-center rounded-full bg-[#111319] text-white transition-colors hover:bg-[#232734]"
              >
                <ChevronRight className="size-[18px]" strokeWidth={2} />
              </motion.button>
            </div>
          </div>
        </div>

        {/* Cinema Video Stage · 9:16 Blurred-Wings Center Spotlight */}
        <div className="relative h-[500px] w-full overflow-hidden rounded-[24px] border border-[#111319]/10 bg-[#0B0D12] sm:h-[560px] lg:h-[clamp(560px,65svh,650px)] lg:rounded-[28px]">
          <AnimatePresence mode="wait" initial={false}>
            {hasRealVideo && activeStory.videoSrc ? (
              <StageVideoPlayer
                key={`video-stage-${activeStory.id}-${isLandscapeVideo ? "wide" : "tall"}`}
                story={activeStory}
                shouldLoadMedia={shouldLoadMedia}
                shouldPlay={stageVideoShouldPlay}
                isMuted={isMuted}
                isPlaying={isPlaying}
                prefersReducedMotion={prefersReducedMotion}
                onTogglePlay={() => {
                  playTap();
                  setIsPlaying((p) => !p);
                }}
              />
            ) : (
              /* Fallback Documentary Photo Stage for upcoming chapters without MP4 yet */
              <motion.div
                key={`photo-stage-${activeStory.id}`}
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 1.03 }
                }
                animate={
                  orbitRunning
                    ? { opacity: 1, scale: 1.055 }
                    : { opacity: 1, scale: 1 }
                }
                exit={{ opacity: 0 }}
                transition={{
                  opacity: { duration: 0.42, ease: "easeOut" },
                  scale: orbitRunning
                    ? { duration: CHAPTER_AUTOPLAY_MS / 1000, ease: "linear" }
                    : { duration: 0.4 },
                }}
                className="absolute inset-0 will-change-transform"
              >
                <Image
                  src={activeStory.heroImage}
                  alt={`${activeStory.name} — ${activeStory.corridorLabel}`}
                  fill
                  sizes="(max-width: 1280px) 100vw, 1280px"
                  quality={92}
                  className={cn("object-cover", activeStory.heroObjectPosition)}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Top Scrim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-[8] h-[112px] bg-gradient-to-b from-[#0B0D12]/55 to-transparent"
          />

          {/* Bottom Documentary Scrim */}
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-x-0 bottom-0 z-[8] bg-gradient-to-b from-transparent",
              hasRealVideo && !isLandscapeVideo
                ? "h-[112px] via-[#0B0D12]/28 to-[#0B0D12]/72 lg:h-[180px] lg:via-[#0B0D12]/35 lg:to-[#0B0D12]/80"
                : "h-[160px] via-[#0B0D12]/40 to-[#0B0D12]/86 lg:h-[230px]",
            )}
          />

          {/* Top Bar: Corridor Pill + Liquid Glass Video Controls */}
          <div className="relative z-10 flex items-center justify-between gap-3 p-4 sm:p-6 lg:px-[28px] lg:pt-[26px]">
            {/* Liquid Glass Corridor Pill */}
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`pill-${activeStory.id}`}
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: -4 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={
                  prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4 }
                }
                transition={{ duration: 0.22 }}
                style={{
                  backgroundImage:
                    "linear-gradient(178deg, rgba(255, 255, 255, 0.24) 0%, rgba(255, 255, 255, 0.05) 38%, rgba(255, 255, 255, 0.14) 85%), linear-gradient(90deg, rgba(17, 19, 25, 0.34) 0%, rgba(17, 19, 25, 0.34) 100%)",
                  boxShadow:
                    "0 8px 24px rgba(0, 0, 0, 0.24), inset 0 1px 1.5px rgba(255, 255, 255, 0.32)",
                }}
                className="inline-flex max-w-[calc(100%-108px)] items-center gap-[10px] rounded-full border border-white/55 py-[7px] pr-[16px] pl-[10px] backdrop-blur-md"
              >
                <span className="flex shrink-0 items-center gap-[6px]">
                  <CircularFlag
                    src={activeStory.fromFlag}
                    alt={`${activeStory.fromCountry} flag`}
                    size={22}
                  />
                  <ArrowRight
                    className="size-[12px] text-white/85"
                    strokeWidth={2.2}
                  />
                  <CircularFlag
                    src={activeStory.toFlag}
                    alt={`${activeStory.toCountry} flag`}
                    size={22}
                  />
                </span>
                <span className="truncate text-[12px] leading-[16px] font-extrabold text-white sm:text-[13px]">
                  {activeStory.corridorLabel}
                </span>
              </motion.div>
            </AnimatePresence>

            {/* Liquid Glass Video Controls */}
            <div className="flex shrink-0 items-center gap-[10px]">
              <motion.button
                type="button"
                aria-label={
                  isMuted ? "Unmute story preview" : "Mute story preview"
                }
                aria-pressed={!isMuted}
                onClick={() => {
                  playTap();
                  setIsMuted((m) => !m);
                }}
                whileHover={
                  prefersReducedMotion ? undefined : { scale: 1.07 }
                }
                whileTap={prefersReducedMotion ? undefined : { scale: 0.93 }}
                transition={qcSpring.snappy}
                style={{
                  backgroundImage:
                    "linear-gradient(168deg, rgba(255, 255, 255, 0.24) 0%, rgba(255, 255, 255, 0.05) 38%, rgba(255, 255, 255, 0.14) 85%), linear-gradient(90deg, rgba(17, 19, 25, 0.34) 0%, rgba(17, 19, 25, 0.34) 100%)",
                  boxShadow:
                    "0 8px 24px rgba(0, 0, 0, 0.24), inset 0 1px 1.5px rgba(255, 255, 255, 0.32)",
                }}
                className="inline-flex size-[42px] cursor-pointer items-center justify-center rounded-full border border-white/55 text-white backdrop-blur-md sm:size-[44px]"
              >
                {isMuted ? (
                  <VolumeX className="size-[18px]" strokeWidth={1.85} />
                ) : (
                  <Volume2 className="size-[18px]" strokeWidth={1.85} />
                )}
              </motion.button>

              <motion.button
                type="button"
                aria-label={
                  isPlaying ? "Pause story preview" : "Play story preview"
                }
                aria-pressed={!isPlaying}
                onClick={() => {
                  playTap();
                  setIsPlaying((p) => !p);
                }}
                whileHover={
                  prefersReducedMotion ? undefined : { scale: 1.07 }
                }
                whileTap={prefersReducedMotion ? undefined : { scale: 0.93 }}
                transition={qcSpring.snappy}
                style={{
                  backgroundImage:
                    "linear-gradient(168deg, rgba(255, 255, 255, 0.24) 0%, rgba(255, 255, 255, 0.05) 38%, rgba(255, 255, 255, 0.14) 85%), linear-gradient(90deg, rgba(17, 19, 25, 0.34) 0%, rgba(17, 19, 25, 0.34) 100%)",
                  boxShadow:
                    "0 8px 24px rgba(0, 0, 0, 0.24), inset 0 1px 1.5px rgba(255, 255, 255, 0.32)",
                }}
                className="inline-flex size-[42px] cursor-pointer items-center justify-center rounded-full border border-white/55 text-white backdrop-blur-md sm:size-[44px]"
              >
                {isPlaying ? (
                  <Pause className="size-[17px]" strokeWidth={2} />
                ) : (
                  <Play className="ml-0.5 size-[17px]" strokeWidth={2} />
                )}
              </motion.button>
            </div>
          </div>

          {/* Bottom Documentary Quote & Liquid Glass "Watch full story" CTA
              When showing a 9:16 video on desktop, keep quote cleanly tucked on the left blurred wing
              and CTA on the right blurred wing so the centered speaker stays completely unobstructed! */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-end justify-end gap-4 p-4 sm:p-6 lg:justify-between lg:px-[32px] lg:pb-[28px]">
            <div className="hidden lg:block">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={`quote-${activeStory.id}`}
                  initial={
                    prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  exit={
                    prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }
                  }
                  transition={{ duration: 0.26 }}
                  className={cn(
                    "flex flex-col gap-[8px]",
                    hasRealVideo && !isLandscapeVideo
                      ? "max-w-[540px] lg:max-w-[360px] xl:max-w-[390px]"
                      : "max-w-[660px]",
                  )}
                >
                  <blockquote
                    className={cn(
                      "font-extrabold tracking-[-0.3px] text-white",
                      hasRealVideo && !isLandscapeVideo
                        ? "text-[16px] leading-[22px] sm:text-[18px] sm:leading-[25px] lg:text-[19px] lg:leading-[26px]"
                        : "text-[19px] leading-[25px] sm:text-[21px] sm:leading-[28px] lg:text-[23px] lg:leading-[30px] lg:tracking-[-0.35px]",
                    )}
                  >
                    {t(activeStory.quoteKey)}
                  </blockquote>
                  <p className="text-[12.5px] leading-[18px] text-[#D1D5DB] sm:text-[13.5px]">
                    {activeStory.name} &nbsp;·&nbsp; {activeStory.city}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Liquid Glass Watch Full Story CTA */}
            <motion.button
              type="button"
              onClick={openLightbox}
              whileHover={
                prefersReducedMotion ? undefined : { scale: 1.035, y: -2 }
              }
              whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
              transition={qcSpring.snappy}
              style={{
                backgroundImage:
                  "linear-gradient(177deg, rgba(255, 255, 255, 0.24) 0%, rgba(255, 255, 255, 0.05) 38%, rgba(255, 255, 255, 0.14) 85%), linear-gradient(90deg, rgba(17, 19, 25, 0.36) 0%, rgba(17, 19, 25, 0.36) 100%)",
                boxShadow:
                  "0 8px 24px rgba(0, 0, 0, 0.28), inset 0 1px 1.5px rgba(255, 255, 255, 0.34)",
              }}
              className="pointer-events-auto inline-flex shrink-0 cursor-pointer items-center gap-[12px] rounded-full border border-white/60 py-[8px] pr-[22px] pl-[9px] text-white backdrop-blur-md"
            >
              <span className="inline-flex size-[34px] items-center justify-center rounded-full bg-[#FC4E04] text-white shadow-[0_4px_12px_rgba(252,78,4,0.45)]">
                <Play
                  className="ml-0.5 size-[14px] fill-current"
                  strokeWidth={2}
                />
              </span>
              <span className="text-[14px] leading-[20px] font-extrabold whitespace-nowrap sm:text-[15px]">
                {t("home.stories.watchFullStory")}
              </span>
              <span className="qc-numeric text-[13px] leading-[18px] text-white/82">
                {activeStory.duration}
              </span>
            </motion.button>
          </div>
        </div>

        {/* Mobile & Tablet Story Quote Block (keeps centered 9:16 video unobstructed) */}
        <div className="rounded-[20px] border border-[#E5E5E5] bg-[#FAFAFA] px-5 py-4 lg:hidden">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`mobile-quote-${activeStory.id}`}
              initial={
                prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }
              }
              animate={{ opacity: 1, y: 0 }}
              exit={
                prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }
              }
              transition={{ duration: 0.22 }}
            >
              <blockquote className="text-[16px] leading-[23px] font-extrabold tracking-[-0.25px] text-[#111319] sm:text-[17px] sm:leading-[24px]">
                {t(activeStory.quoteKey)}
              </blockquote>
              <p className="mt-1.5 text-[13px] leading-[18px] text-[#525252]">
                {activeStory.name} &nbsp;·&nbsp; {activeStory.city}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Interactive 4-Story Chapter Rail with Rotating Glowing Orbital Border (Figma 429:918) */}
        <div
          onMouseEnter={() => setRailHovered(true)}
          onMouseLeave={() => setRailHovered(false)}
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-[16px]"
        >
          {CUSTOMER_STORIES.map((story, index) => {
            const isActive = index === activeIndex;
            return (
              <motion.button
                key={story.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => handleSelectStory(index)}
                whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
                transition={qcSpring.snappy}
                className={cn(
                  "group relative h-[84px] w-full cursor-pointer overflow-hidden rounded-[16px] text-left outline-none transition-shadow duration-300",
                  isActive
                    ? "p-[2.5px] shadow-[0_8px_24px_-2px_rgba(252,78,4,0.24),0_0_18px_1px_rgba(252,78,4,0.38)]"
                    : "border border-white/10 bg-[#15171E] hover:border-white/24",
                )}
              >
                {/* Rotating GPU Conic-Gradient Orbital Glowing Stroke on Active Chapter */}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 overflow-hidden rounded-[16px]"
                  >
                    <span
                      style={{
                        background:
                          "conic-gradient(from 0deg, #FC4E04 0deg, #FFA266 52deg, #FFEBDC 84deg, rgba(252,78,4,0.26) 136deg, rgba(252,78,4,0.16) 295deg, #FC4E04 360deg)",
                        animationPlayState: orbitRunning
                          ? "running"
                          : "paused",
                      }}
                      className="qc-orbital-beam absolute top-1/2 left-1/2 aspect-square w-[360px]"
                    />
                  </span>
                )}

                {/* Inner Chapter Surface */}
                <div
                  className={cn(
                    "relative z-10 flex size-full items-center gap-[12px] bg-[#15171E] px-[14px]",
                    isActive ? "rounded-[13.5px]" : "rounded-[15px]",
                  )}
                >
                  <div className="relative size-[48px] shrink-0 overflow-hidden rounded-[10px] bg-[#1B1E28]">
                    <Image
                      src={story.thumbImage}
                      alt={story.name}
                      width={48}
                      height={48}
                      className="size-full object-cover object-top"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p
                      className={cn(
                        "truncate text-[14px] leading-[18px] font-extrabold transition-colors",
                        isActive
                          ? "text-white"
                          : "text-white/90 group-hover:text-white",
                      )}
                    >
                      {story.name}
                    </p>
                    <p
                      className={cn(
                        "qc-numeric mt-[3px] truncate text-[12px] leading-[16px] transition-colors",
                        isActive ? "text-[#D1D5DB]" : "text-[#8E95A5]",
                      )}
                    >
                      {story.subtitle} &nbsp;·&nbsp; {story.duration}
                    </p>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Accessible Native <dialog> Full-Story Video Lightbox (9:16 Blurred-Wings Theater) */}
      <dialog
        ref={dialogRef}
        aria-label={`${activeStory.name} customer story video`}
        onCancel={(e) => {
          e.preventDefault();
          closeLightbox();
        }}
        onClick={(e) => {
          if (e.target === dialogRef.current) {
            closeLightbox();
          }
        }}
        className="backdrop:bg-black/82 backdrop:backdrop-blur-md fixed inset-0 z-[100] m-auto w-[min(96vw,1280px)] overflow-visible bg-transparent p-0"
      >
        <AnimatePresence>
          {lightboxOpen && (
            <motion.div
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.96, y: 12 }
              }
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.97, y: 8 }
              }
              transition={qcSpring.smooth}
              className="relative overflow-hidden rounded-[28px] border border-white/14 bg-[#111319] text-white shadow-[0_32px_90px_rgba(0,0,0,0.65)]"
            >
              {/* Lightbox Header */}
              <div className="flex items-center justify-between gap-4 border-b border-white/10 px-6 py-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex shrink-0 items-center gap-1.5">
                    <CircularFlag
                      src={activeStory.fromFlag}
                      alt={activeStory.fromCountry}
                      size={22}
                    />
                    <ArrowRight className="size-3 text-white/60" />
                    <CircularFlag
                      src={activeStory.toFlag}
                      alt={activeStory.toCountry}
                      size={22}
                    />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[15px] leading-[19px] font-extrabold text-white">
                      {activeStory.name}
                    </p>
                    <p className="truncate text-[12px] leading-[16px] text-[#9CA3B4]">
                      {activeStory.corridorLabel}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  aria-label="Close video story"
                  onClick={closeLightbox}
                  className="inline-flex size-[40px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/14 bg-white/6 text-white transition-colors hover:bg-white/14"
                >
                  <CloseIcon size={18} />
                </button>
              </div>

              {/* Documentary Player Viewport (16:9 Cinema for Landscape, 9:16 Blurred-Wings Theater for Portrait) */}
              <div
                className={cn(
                  "relative w-full overflow-hidden bg-[#0B0D12]",
                  hasRealVideo && !isLandscapeVideo
                    ? "h-[min(82svh,780px)]"
                    : "aspect-[16/9] max-h-[82svh]",
                )}
              >
                {hasRealVideo && activeStory.videoSrc ? (
                  isLandscapeVideo ? (
                    <div
                      onClick={() => {
                        playTap();
                        setLightboxPlaying((p) => !p);
                      }}
                      className="relative flex size-full cursor-pointer items-center justify-center overflow-hidden bg-[#0B0D12]"
                    >
                      <video
                        key={`lightbox-video-${activeStory.id}`}
                        ref={lightboxVideoRef}
                        src={activeStory.videoSrc}
                        poster={activeStory.heroImage}
                        autoPlay={lightboxPlaying}
                        muted={lightboxMuted}
                        playsInline
                        preload="auto"
                        onCanPlay={(e) => {
                          const main = e.currentTarget;
                          main.muted = lightboxMuted;
                          if (lightboxOpen && lightboxPlaying && main.paused) {
                            void main.play().catch(() => {});
                          }
                        }}
                        onLoadedMetadata={(e) => {
                          const d = e.currentTarget.duration;
                          if (Number.isFinite(d) && d > 0) {
                            setLightboxDuration(d);
                          }
                        }}
                        onTimeUpdate={(e) => {
                          setLightboxElapsed(e.currentTarget.currentTime);
                        }}
                        onEnded={() => setLightboxPlaying(false)}
                        className="size-full object-contain"
                      />
                    </div>
                  ) : (
                    <div className="relative flex size-full items-center justify-center overflow-hidden bg-[#0B0D12]">
                      {/* Lightbox Blurred Ambient Wings */}
                      {prefersReducedMotion ? (
                        <Image
                          src={activeStory.heroImage}
                          alt=""
                          aria-hidden="true"
                          fill
                          sizes="980px"
                          className="pointer-events-none scale-[1.2] object-cover blur-[32px] brightness-[0.58]"
                        />
                      ) : (
                        <video
                          key={`lightbox-blur-${activeStory.id}`}
                          ref={lightboxBlurVideoRef}
                          src={activeStory.videoSrc}
                          poster={activeStory.heroImage}
                          aria-hidden="true"
                          autoPlay={lightboxPlaying}
                          muted
                          playsInline
                          preload="auto"
                          className="pointer-events-none absolute inset-0 size-full scale-[1.22] object-cover blur-[34px] brightness-[0.58] saturate-[1.2]"
                        />
                      )}

                      {/* Crisp 9:16 Center Video (Borderless + Soft Edge Feather) */}
                      <div
                        onClick={() => {
                          playTap();
                          setLightboxPlaying((p) => !p);
                        }}
                        style={{
                          WebkitMaskImage:
                            "linear-gradient(to right, transparent 0%, black 4.5%, black 95.5%, transparent 100%)",
                          maskImage:
                            "linear-gradient(to right, transparent 0%, black 4.5%, black 95.5%, transparent 100%)",
                        }}
                        className="relative z-[5] h-full aspect-[9/16] max-w-full cursor-pointer overflow-hidden"
                      >
                        <video
                          key={`lightbox-video-${activeStory.id}`}
                          ref={lightboxVideoRef}
                          src={activeStory.videoSrc}
                          poster={activeStory.heroImage}
                          autoPlay={lightboxPlaying}
                          muted={lightboxMuted}
                          playsInline
                          preload="auto"
                          onCanPlay={(e) => {
                            const main = e.currentTarget;
                            const blur = lightboxBlurVideoRef.current;
                            main.muted = lightboxMuted;
                            if (lightboxOpen && lightboxPlaying) {
                              if (
                                blur &&
                                Math.abs(blur.currentTime - main.currentTime) >
                                  0.25
                              ) {
                                blur.currentTime = main.currentTime;
                              }
                              if (main.paused) {
                                void main.play().catch(() => {});
                              }
                              if (blur && blur.paused) {
                                void blur.play().catch(() => {});
                              }
                            }
                          }}
                          onLoadedMetadata={(e) => {
                            const d = e.currentTarget.duration;
                            if (Number.isFinite(d) && d > 0) {
                              setLightboxDuration(d);
                            }
                          }}
                          onTimeUpdate={(e) => {
                            const cur = e.currentTarget.currentTime;
                            setLightboxElapsed(cur);
                            const blur = lightboxBlurVideoRef.current;
                            if (blur && Math.abs(blur.currentTime - cur) > 0.3) {
                              blur.currentTime = cur;
                            }
                          }}
                          onEnded={() => setLightboxPlaying(false)}
                          className="size-full object-cover"
                        />
                      </div>
                    </div>
                  )
                ) : (
                  <motion.div
                    animate={
                      lightboxPlaying && !prefersReducedMotion
                        ? { scale: [1, 1.06, 1] }
                        : { scale: 1 }
                    }
                    transition={
                      lightboxPlaying && !prefersReducedMotion
                        ? { repeat: Infinity, duration: 16, ease: "easeInOut" }
                        : { duration: 0.3 }
                    }
                    className="absolute inset-0"
                  >
                    <Image
                      src={activeStory.heroImage}
                      alt={activeStory.name}
                      fill
                      sizes="(max-width: 980px) 94vw, 980px"
                      quality={95}
                      className={cn(
                        "object-cover",
                        activeStory.heroObjectPosition,
                      )}
                    />
                  </motion.div>
                )}

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 z-[8] h-[180px] bg-gradient-to-t from-black/88 via-black/30 to-transparent"
                />

                {/* Captions Overlay */}
                <AnimatePresence>
                  {showCaptions && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      transition={{ duration: 0.2 }}
                      className="pointer-events-none absolute inset-x-4 bottom-[86px] z-10 mx-auto max-w-[720px] rounded-[16px] border border-white/14 bg-[#0B0D12]/80 px-5 py-3 text-center backdrop-blur-md sm:inset-x-6"
                    >
                      <p className="text-[13px] leading-[19px] text-white/95 sm:text-[14.5px] sm:leading-[21px]">
                        {activeStory.transcript}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Bottom Player Scrubber & Controls */}
                <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col gap-2.5 px-6 pt-3 pb-5">
                  {/* Interactive Timeline Bar */}
                  <input
                    type="range"
                    aria-label="Story playback timeline"
                    min={0}
                    max={Math.max(1, Math.floor(lightboxDuration))}
                    value={Math.floor(lightboxElapsed)}
                    onChange={(e) => handleLightboxSeek(Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer accent-[#FC4E04]"
                  />

                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        aria-label={lightboxPlaying ? "Pause" : "Play"}
                        onClick={() => {
                          playTap();
                          if (
                            hasRealVideo &&
                            lightboxVideoRef.current &&
                            lightboxVideoRef.current.ended
                          ) {
                            handleLightboxSeek(0);
                            setLightboxPlaying(true);
                          } else {
                            setLightboxPlaying((p) => !p);
                          }
                        }}
                        className="inline-flex size-[36px] cursor-pointer items-center justify-center rounded-full bg-[#FC4E04] text-white transition-transform hover:scale-105"
                      >
                        {lightboxPlaying ? (
                          <Pause className="size-[15px]" strokeWidth={2.2} />
                        ) : (
                          <Play
                            className="ml-0.5 size-[15px] fill-current"
                            strokeWidth={2}
                          />
                        )}
                      </button>

                      <button
                        type="button"
                        aria-label={lightboxMuted ? "Unmute" : "Mute"}
                        onClick={() => {
                          playTap();
                          setLightboxMuted((m) => !m);
                        }}
                        className="inline-flex size-[36px] cursor-pointer items-center justify-center rounded-full border border-white/18 bg-white/8 text-white transition-colors hover:bg-white/16"
                      >
                        {lightboxMuted ? (
                          <VolumeX className="size-[16px]" />
                        ) : (
                          <Volume2 className="size-[16px]" />
                        )}
                      </button>

                      <span className="qc-numeric text-[12px] text-white/80">
                        {formatClock(lightboxElapsed)} /{" "}
                        {formatClock(lightboxDuration)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-pressed={showCaptions}
                        onClick={() => {
                          playTap();
                          setShowCaptions((c) => !c);
                        }}
                        className={cn(
                          "inline-flex h-[34px] cursor-pointer items-center gap-1.5 rounded-full border px-3 text-[12px] font-medium transition-colors",
                          showCaptions
                            ? "border-[#FC4E04] bg-[#FC4E04]/18 text-white"
                            : "border-white/18 bg-white/8 text-white/80 hover:bg-white/16",
                        )}
                      >
                        <Captions className="size-[15px]" />
                        <span>Captions</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </dialog>
    </ChapterSection>
  );
}
