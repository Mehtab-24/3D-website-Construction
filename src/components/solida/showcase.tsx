import { useCallback, useEffect, useRef, useState, type FormEvent, type PointerEvent, type RefObject } from "react";
import Lenis from "lenis";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  Copy,
  Menu,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  BUILD_DURATION_DAYS,
  CONSULTATION_PROJECT_TYPES,
  CONTACT,
  getBuildDay,
  getStoryHeadline,
  getStoryStage,
  KPI_ITEMS,
  SERVICES,
  STORY_STAGES,
  type StoryStage,
  withBase,
} from "./content";

const NAV_ITEMS = [
  { label: "Process", href: "#build" },
  { label: "Capabilities", href: "#services" },
  { label: "Studio", href: "#studio" },
] as const;

interface QuoteFormValues {
  name: string;
  email: string;
  projectType: string;
  message: string;
}

const EMPTY_QUOTE: QuoteFormValues = {
  name: "",
  email: "",
  projectType: "",
  message: "",
};

function progressForStage(progress: number, stage: StoryStage, index: number): number {
  const fadeDistance = 0.025;
  const fadeIn = index === 0 ? 1 : Math.min(1, Math.max(0, (progress - stage.start + fadeDistance) / (fadeDistance * 2)));
  const fadeOut = index === STORY_STAGES.length - 1
    ? 1
    : Math.min(1, Math.max(0, (stage.end + fadeDistance - progress) / (fadeDistance * 2)));
  return Math.min(fadeIn, fadeOut);
}

function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <a className="wordmark" href="#top" aria-label="SOLIDA home">
          SOLIDA<span className="wordmark-period">.</span>
        </a>
        <nav className="desktop-nav" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>
        <div className="header-actions">
          <a className="header-inquire" href="#contact">
            Inquire
          </a>
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <Button
                className="mobile-menu-trigger"
                variant="ghost"
                size="icon"
                aria-label="Open navigation menu"
              >
                <Menu aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="mobile-menu-panel" data-lenis-prevent>
              <SheetHeader>
                <SheetTitle className="mobile-menu-title">SOLIDA</SheetTitle>
              </SheetHeader>
              <nav className="mobile-nav" aria-label="Mobile navigation">
                {NAV_ITEMS.map((item) => (
                  <SheetClose asChild key={item.href}>
                    <a href={item.href}>{item.label}</a>
                  </SheetClose>
                ))}
                <SheetClose asChild>
                  <a href="#contact">Inquire</a>
                </SheetClose>
              </nav>
              <p className="mobile-menu-note">{CONTACT.location}</p>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

function applyHandoverFrame(element: HTMLElement, handoverProgress: number) {
  if (handoverProgress <= 0) {
    element.style.width = "100%";
    element.style.height = "100%";
    element.style.left = "0";
    element.style.top = "0";
    element.style.borderRadius = "0px";
    element.style.borderWidth = "0px";
    return;
  }

  // Finish shrinking the frame before the handover copy appears so text never crosses the frame edge.
  const frameProgress = Math.min(1, handoverProgress / 0.65);
  const isMobile = window.innerWidth < 768;

  if (isMobile) {
    const headerClearancePx = window.innerWidth <= 700 ? 84 : 90;
    element.style.width = `${100 - frameProgress * 10}%`;
    element.style.height = `${100 - frameProgress * 64}%`;
    element.style.left = `${frameProgress * 5}%`;
    element.style.top = `${frameProgress * headerClearancePx}px`;
    element.style.borderRadius = `${frameProgress * 4}px`;
    element.style.borderWidth = `${frameProgress}px`;
    return;
  }

  const headerClearancePct = Math.max(14, (108 / Math.max(540, window.innerHeight)) * 100);
  const targetWidthDelta = 53;
  const targetHeightDelta = Math.min(34, headerClearancePct + 12);
  const targetLeft = 5;

  element.style.width = `${100 - frameProgress * targetWidthDelta}%`;
  element.style.height = `${100 - frameProgress * targetHeightDelta}%`;
  element.style.left = `${frameProgress * targetLeft}%`;
  element.style.top = `${frameProgress * headerClearancePct}%`;
  element.style.borderRadius = `${frameProgress * 4}px`;
  element.style.borderWidth = `${frameProgress}px`;
}

function ConstructionStory({
  onRequestQuote,
  tickRef,
  onVideoReady,
}: {
  onRequestQuote: () => void;
  tickRef: RefObject<(() => void) | null>;
  onVideoReady: () => void;
}) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoStageRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const videoReadyRef = useRef(false);
  const displayedTimeRef = useRef(0);
  const lastSeekedFrameRef = useRef(-1);
  const stageImageRefs = useRef<Array<HTMLDivElement | null>>([]);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const progressTrackRef = useRef<HTMLDivElement | null>(null);
  const dayRef = useRef<HTMLSpanElement | null>(null);
  const percentRef = useRef<HTMLSpanElement | null>(null);
  const blueprintRef = useRef<SVGPathElement | null>(null);
  const blueprintMapRef = useRef<HTMLDivElement | null>(null);
  const handoverRef = useRef<HTMLDivElement | null>(null);
  const storyCopyRef = useRef<HTMLDivElement | null>(null);
  const storyScrimRef = useRef<HTMLDivElement | null>(null);
  const storyHudRef = useRef<HTMLDivElement | null>(null);
  const storyIndexRef = useRef<HTMLDivElement | null>(null);
  const [activeStageIndex, setActiveStageIndex] = useState(0);
  const [headline, setHeadline] = useState(getStoryHeadline(0));
  const activeStageIndexRef = useRef(0);
  const headlineRef = useRef(getStoryHeadline(0));
  const [isMobileVideo, setIsMobileVideo] = useState<boolean | null>(null);
  const [videoCanPlay, setVideoCanPlay] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  const videoSrc =
    isMobileVideo === null
      ? undefined
      : isMobileVideo
        ? withBase("/videos/solida-mobile.mp4")
        : withBase("/videos/solida-desktop.mp4");

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 767px)");
    const syncViewport = () => setIsMobileVideo(mediaQuery.matches);
    syncViewport();
    mediaQuery.addEventListener("change", syncViewport);
    return () => mediaQuery.removeEventListener("change", syncViewport);
  }, []);

  useEffect(() => {
    if (videoFailed || !videoSrc) return;
    const video = videoRef.current;
    if (!video) return;

    videoReadyRef.current = false;
    lastSeekedFrameRef.current = -1;
    setVideoCanPlay(false);

    const markMetadataReady = () => {
      if (!Number.isFinite(video.duration) || video.duration <= 0) return;
      videoReadyRef.current = true;
      const section = sectionRef.current;
      if (!section) return;

      const bounds = section.getBoundingClientRect();
      const scrollRange = Math.max(1, bounds.height - window.innerHeight);
      const progress = Math.min(1, Math.max(0, -bounds.top / scrollRange));
      const maxTime = Math.max(0, video.duration - 0.05);
      const initialTime =
        progress >= 0.82
          ? maxTime
          : Math.min(maxTime, Math.max(0, (progress / 0.82) * video.duration));
      displayedTimeRef.current = initialTime;
      const frameTime = Math.min(maxTime, Math.round(initialTime * 24) / 24);
      if (!video.seeking && frameTime !== lastSeekedFrameRef.current) {
        video.currentTime = frameTime;
        lastSeekedFrameRef.current = frameTime;
      }
    };

    const markLoadedData = () => {
      setVideoCanPlay(true);
    };

    const markCanPlay = () => {
      setVideoCanPlay(true);
      onVideoReady();
    };

    video.addEventListener("loadedmetadata", markMetadataReady);
    video.addEventListener("loadeddata", markLoadedData);
    video.addEventListener("canplay", markCanPlay);
    if (typeof video.load === "function") {
      video.load();
    }
    if (video.readyState >= 1) {
      markMetadataReady();
    }
    if (video.readyState >= 2) {
      markLoadedData();
    }
    if (video.readyState >= 3) {
      markCanPlay();
    }

    return () => {
      video.removeEventListener("loadedmetadata", markMetadataReady);
      video.removeEventListener("loadeddata", markLoadedData);
      video.removeEventListener("canplay", markCanPlay);
    };
  }, [videoSrc, videoFailed, onVideoReady]);

  useEffect(() => {
    const blueprint = blueprintRef.current;
    let blueprintLength = 0;
    if (blueprint) {
      blueprintLength = blueprint.getTotalLength();
      blueprint.style.strokeDasharray = `${blueprintLength}`;
      blueprint.style.strokeDashoffset = `${blueprintLength}`;
    }

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let fallbackFrame = 0;

    const updateStory = () => {
      fallbackFrame = 0;
      const section = sectionRef.current;
      if (!section) return;

      const bounds = section.getBoundingClientRect();
      const scrollRange = Math.max(1, bounds.height - window.innerHeight);
      const progress = Math.min(1, Math.max(0, -bounds.top / scrollRange));
      const stage = getStoryStage(progress);
      const stageIndex = Math.max(0, STORY_STAGES.indexOf(stage));
      const nextHeadline = getStoryHeadline(progress);

      if (stageIndex !== activeStageIndexRef.current) {
        activeStageIndexRef.current = stageIndex;
        setActiveStageIndex(stageIndex);
      }
      if (nextHeadline !== headlineRef.current) {
        headlineRef.current = nextHeadline;
        setHeadline(nextHeadline);
      }

      const handoverProgress = Math.min(1, Math.max(0, (progress - 0.82) / 0.18));

      if (!videoFailed) {
        const video = videoRef.current;
        if (video && videoReadyRef.current && Number.isFinite(video.duration) && video.duration > 0) {
          const maxTime = Math.max(0, video.duration - 0.05);
          const targetTime =
            progress >= 0.82
              ? maxTime
              : Math.min(maxTime, Math.max(0, (progress / 0.82) * video.duration));

          if (prefersReducedMotion) {
            displayedTimeRef.current = targetTime;
          } else if (Math.abs(targetTime - displayedTimeRef.current) < 0.008) {
            displayedTimeRef.current = targetTime;
          } else {
            displayedTimeRef.current += (targetTime - displayedTimeRef.current) * 0.085;
          }

          const frameTime = Math.min(maxTime, Math.round(displayedTimeRef.current * 24) / 24);
          if (!video.seeking && frameTime !== lastSeekedFrameRef.current) {
            video.currentTime = frameTime;
            lastSeekedFrameRef.current = frameTime;
          }
        }
        if (videoStageRef.current) {
          applyHandoverFrame(videoStageRef.current, handoverProgress);
        }
      } else {
        stageImageRefs.current.forEach((image, index) => {
          if (!image) return;
          const storyStage = STORY_STAGES[index];
          if (!storyStage) return;
          image.style.opacity = `${progressForStage(progress, storyStage, index)}`;

          if (index === STORY_STAGES.length - 1) {
            const stageHandoverProgress = Math.min(
              1,
              Math.max(0, (progress - storyStage.start) / (storyStage.end - storyStage.start)),
            );
            applyHandoverFrame(image, stageHandoverProgress);
          } else {
            image.style.transform = `scale(${1.06 - progress * 0.035})`;
          }
        });
      }

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${progress})`;
      }
      if (progressTrackRef.current) {
        progressTrackRef.current.setAttribute("aria-valuenow", `${Math.round(progress * 100)}`);
      }
      if (dayRef.current) dayRef.current.textContent = `${getBuildDay(progress)}`;
      if (percentRef.current) percentRef.current.textContent = `${Math.round(progress * 100)}`;
      if (blueprint && blueprintLength > 0) {
        blueprint.style.strokeDashoffset = `${blueprintLength * (1 - progress)}`;
      }
      if (blueprintMapRef.current) {
        const blueprintOpacity = 1 - Math.min(1, Math.max(0, (progress - 0.78) / 0.08));
        blueprintMapRef.current.style.opacity = `${blueprintOpacity}`;
        blueprintMapRef.current.style.pointerEvents = blueprintOpacity > 0.05 ? "auto" : "none";
      }

      const handoverOpacity = Math.min(1, Math.max(0, (handoverProgress - 0.62) / 0.34));
      if (handoverRef.current) {
        handoverRef.current.style.opacity = `${handoverOpacity}`;
        handoverRef.current.style.transform = `translateY(${(1 - handoverOpacity) * 18}px)`;
        handoverRef.current.style.pointerEvents = handoverOpacity > 0.25 ? "auto" : "none";
      }
      if (storyCopyRef.current) {
        const copyOpacity = 1 - Math.min(1, Math.max(0, (progress - 0.79) / 0.04));
        storyCopyRef.current.style.opacity = `${copyOpacity}`;
      }
      if (storyScrimRef.current) {
        const scrimOpacity = 1 - Math.min(1, Math.max(0, (progress - 0.82) / 0.1));
        storyScrimRef.current.style.opacity = `${scrimOpacity}`;
      }
      if (storyHudRef.current) {
        const hudOpacity = 1 - Math.min(1, Math.max(0, (progress - 0.82) / 0.08));
        storyHudRef.current.style.opacity = `${hudOpacity}`;
        storyHudRef.current.style.pointerEvents = hudOpacity > 0.05 ? "auto" : "none";
      }
      if (storyIndexRef.current) {
        const indexOpacity = 1 - Math.min(1, Math.max(0, (progress - 0.78) / 0.08));
        storyIndexRef.current.style.opacity = `${indexOpacity}`;
      }
    };

    tickRef.current = updateStory;
    updateStory();

    const requestFallbackUpdate = () => {
      if (fallbackFrame === 0) fallbackFrame = window.requestAnimationFrame(updateStory);
    };

    if (prefersReducedMotion) {
      window.addEventListener("scroll", requestFallbackUpdate, { passive: true });
    }
    window.addEventListener("resize", requestFallbackUpdate, { passive: true });

    return () => {
      tickRef.current = null;
      window.removeEventListener("scroll", requestFallbackUpdate);
      window.removeEventListener("resize", requestFallbackUpdate);
      if (fallbackFrame !== 0) window.cancelAnimationFrame(fallbackFrame);
    };
  }, [tickRef, videoFailed]);

  const activeStage = STORY_STAGES[activeStageIndex];

  return (
    <section id="build" className="construction-story" ref={sectionRef} aria-label="The build">
      <div className="story-viewport">
        {videoFailed ? (
          <div className="story-images" aria-hidden="true">
            {STORY_STAGES.map((stage, index) => (
              <div
                key={stage.key}
                className={`story-image${index === STORY_STAGES.length - 1 ? " story-image-final" : ""}`}
                ref={(element) => {
                  stageImageRefs.current[index] = element;
                }}
                style={{ opacity: index === 0 ? 1 : 0 }}
              >
                <img
                  src={stage.image}
                  alt=""
                  width={1536}
                  height={1024}
                  loading={index === 0 ? "eager" : "lazy"}
                  fetchPriority={index === 0 ? "high" : "auto"}
                  decoding="async"
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="story-video-stage" ref={videoStageRef} aria-hidden="true">
            <video
              ref={videoRef}
              className="story-video"
              src={videoSrc}
              width={1440}
              height={810}
              style={{ opacity: videoCanPlay ? 1 : 0 }}
              muted
              playsInline
              preload="auto"
              onError={() => {
                setVideoFailed(true);
                onVideoReady();
              }}
            />
          </div>
        )}
        <div className="story-scrim" ref={storyScrimRef} aria-hidden="true" />
        <div className="story-copy" ref={storyCopyRef}>
          <p className="story-stage-tag">
            <span className="story-stage-tag-index">0{activeStageIndex + 1} / 05</span>
            <span>{activeStage?.label ?? "Foundations"}</span>
          </p>
          <h1 className="story-headline" key={headline}>
            {headline}
          </h1>
          <p className="story-caption">
            Private coastal residences built in limestone, timber, and architectural concrete.
          </p>
        </div>
        <div className="handover-copy" ref={handoverRef}>
          <p className="story-stage-tag">
            <span className="story-stage-tag-index">05 / 05</span>
            <span>Handover</span>
          </p>
          <h2>Handover Complete</h2>
          <p>Commissioned limestone residence, handed over on a single fixed schedule.</p>
          <Button className="quote-pill" onClick={onRequestQuote}>
            Request a Consultation <ArrowUpRight aria-hidden="true" />
          </Button>
        </div>
        <div className="story-hud" ref={storyHudRef} aria-label="Construction progress">
          <div className="story-progress-track" ref={progressTrackRef} role="progressbar" aria-label="Build progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}>
            <div className="story-progress-fill" ref={progressBarRef} />
          </div>
          <div className="story-hud-row">
            <p className="story-day">DAY <span ref={dayRef}>0</span><span className="story-day-total"> / {BUILD_DURATION_DAYS}</span></p>
            <p className="story-percent"><span ref={percentRef}>0</span><span>%</span></p>
          </div>
          <div className="story-stage-line">
            <span className="story-stage-number">0{activeStageIndex + 1} / 05</span>
            <span>{activeStage?.label ?? "Foundations"}</span>
          </div>
        </div>
        <div className="blueprint-map" ref={blueprintMapRef} aria-hidden="true">
          <span className="blueprint-label">SOLIDA / 01</span>
          <svg viewBox="0 0 140 86" role="presentation">
            <path
              ref={blueprintRef}
              d="M8 8h56v17h26V8h42v22h-16v22h16v26H82V60H58v16H8V53h15V31H8zM23 31h41v22H23zm41-6h26v29H64zm26 29h26V30h26M8 53h50m24 7v16m44-24H90"
            />
          </svg>
          <span className="blueprint-scale">{CONTACT.coordinates}</span>
        </div>
        <div className="story-index" ref={storyIndexRef} aria-hidden="true">A HOUSE / IN FIVE ACTS</div>
      </div>
    </section>
  );
}

function normalizeCircularOffset(index: number, currentOffset: number, total: number): number {
  let d = (((index - currentOffset) % total) + total) % total;
  if (d > total / 2) d -= total;
  return d;
}

function ServicesCarousel({
  onRequestQuote,
  onDrawerOpenChange,
}: {
  onRequestQuote: (serviceName?: string) => void;
  onDrawerOpenChange?: (open: boolean) => void;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedService, setSelectedService] = useState<(typeof SERVICES)[number] | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const slideRefs = useRef<Array<HTMLElement | null>>([]);
  const innerRefs = useRef<Array<HTMLDivElement | null>>([]);
  const hoveredCardIndexRef = useRef<number | null>(null);
  const currentOffsetRef = useRef(0);
  const targetOffsetRef = useRef(0);
  const activeIndexRef = useRef(0);

  const isHoveredRef = useRef(false);
  const isTransitioningRef = useRef(false);
  const wheelActiveUntilRef = useRef(0);
  const wheelSnapPendingRef = useRef(false);
  const isDraggingRef = useRef(false);
  const didDragRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartOffsetRef = useRef(0);
  const lastClientXRef = useRef(0);
  const lastMoveTimeRef = useRef(0);
  const velocityRef = useRef(0);

  useEffect(() => {
    onDrawerOpenChange?.(selectedService !== null);
  }, [selectedService, onDrawerOpenChange]);

  const stepBy = useCallback((direction: number) => {
    isTransitioningRef.current = true;
    targetOffsetRef.current = Math.round(targetOffsetRef.current) + direction;
  }, []);

  const centerOffsetDelta = useCallback((delta: number) => {
    isTransitioningRef.current = true;
    targetOffsetRef.current = Math.round(currentOffsetRef.current + delta);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const total = SERVICES.length;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const autoSpeed = 0.14; // cards per second
    let rafId = 0;
    let lastTime = performance.now();

    const applyTransforms = () => {
      const width = window.innerWidth;
      const isMobile = width < 768;
      const spacing = isMobile
        ? Math.max(210, Math.min(270, width * 0.64))
        : Math.max(300, Math.min(410, width * 0.275));
      const baseDepth = isMobile ? -95 : -140;
      const edgeDepthGain = isMobile ? 95 : 140;
      const maxArcAngle = 24;

      const current = currentOffsetRef.current;
      const roundedIdx = ((Math.round(current) % total) + total) % total;
      if (roundedIdx !== activeIndexRef.current) {
        activeIndexRef.current = roundedIdx;
        setActiveIndex(roundedIdx);
      }

      slideRefs.current.forEach((el, index) => {
        if (!el) return;
        const d = normalizeCircularOffset(index, current, total);
        const absD = Math.abs(d);
        const clampedArc = Math.min(2, absD);
        const z = baseDepth + Math.pow(clampedArc / 2, 1.35) * edgeDepthGain;
        const rotateY = d * -maxArcAngle;
        const xPx = d * spacing;

        let opacity = 1;
        if (absD > 2.2) {
          opacity = Math.max(0, 1 - (absD - 2.2) / 0.55);
        } else if (absD > 1.0) {
          opacity = 1 - (absD - 1.0) * 0.14;
        }

        const isVisible = absD <= 2.45;
        const isInteractive = absD <= 2.15 && opacity >= 0.25;
        const isCardHovered = hoveredCardIndexRef.current === index && isInteractive;
        el.style.transform = `translate3d(calc(-50% + ${xPx.toFixed(2)}px), 0, ${z.toFixed(2)}px) rotateY(${rotateY.toFixed(2)}deg)`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = isCardHovered ? "200" : `${Math.round(100 - absD * 10)}`;
        el.style.pointerEvents = "none";
        el.setAttribute("aria-hidden", isVisible ? "false" : "true");
        el.toggleAttribute("inert", !isVisible);
        el.classList.toggle("is-active", absD < 0.35);
        el.classList.toggle("is-right", d > 0.35);

        const innerEl = innerRefs.current[index];
        if (innerEl) {
          innerEl.style.pointerEvents = isInteractive ? "auto" : "none";
        }
      });
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      const wheelActive = now < wheelActiveUntilRef.current;
      if (!wheelActive && wheelSnapPendingRef.current && !isDraggingRef.current) {
        wheelSnapPendingRef.current = false;
        isTransitioningRef.current = true;
        targetOffsetRef.current = Math.round(targetOffsetRef.current);
      }

      if (
        !wheelActive &&
        !wheelSnapPendingRef.current &&
        !isDraggingRef.current &&
        !isTransitioningRef.current &&
        !isHoveredRef.current &&
        !reducedMotion
      ) {
        targetOffsetRef.current += autoSpeed * dt;
        currentOffsetRef.current += (targetOffsetRef.current - currentOffsetRef.current) * 0.12;
      } else {
        const factor = isDraggingRef.current ? 0.34 : wheelActive ? 0.24 : 0.12;
        const diff = targetOffsetRef.current - currentOffsetRef.current;
        if (Math.abs(diff) < 0.0015 && !isDraggingRef.current && !wheelActive) {
          currentOffsetRef.current = targetOffsetRef.current;
          isTransitioningRef.current = false;
        } else {
          currentOffsetRef.current += diff * factor;
        }
      }

      applyTransforms();
      rafId = window.requestAnimationFrame(tick);
    };

    applyTransforms();
    rafId = window.requestAnimationFrame(tick);

    const stageEl = stageRef.current;
    const handleWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY) && Math.abs(event.deltaX) > 1) {
        event.preventDefault();
        event.stopPropagation();
        isTransitioningRef.current = false;
        wheelActiveUntilRef.current = performance.now() + 240;
        wheelSnapPendingRef.current = true;
        targetOffsetRef.current += event.deltaX * 0.003;
      }
    };
    stageEl?.addEventListener("wheel", handleWheel, { passive: false, capture: true });

    const handleResize = () => applyTransforms();
    window.addEventListener("resize", handleResize, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      stageEl?.removeEventListener("wheel", handleWheel, { capture: true });
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const getDragStepPx = () => {
    if (typeof window === "undefined") return 340;
    return window.innerWidth < 768 ? 240 : Math.max(300, Math.min(410, window.innerWidth * 0.275));
  };

  const handlePointerEnter = () => {
    isHoveredRef.current = true;
    if (!isDraggingRef.current && !isTransitioningRef.current) {
      targetOffsetRef.current = currentOffsetRef.current;
    }
  };

  const handlePointerLeave = () => {
    isHoveredRef.current = false;
    lastMoveTimeRef.current = performance.now();
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.target instanceof Element && event.target.closest('button, a, [role="button"]')) {
      return;
    }
    isDraggingRef.current = true;
    isTransitioningRef.current = false;
    didDragRef.current = false;
    dragStartXRef.current = event.clientX;
    dragStartOffsetRef.current = currentOffsetRef.current;
    targetOffsetRef.current = currentOffsetRef.current;
    lastClientXRef.current = event.clientX;
    lastMoveTimeRef.current = performance.now();
    velocityRef.current = 0;
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const deltaX = event.clientX - dragStartXRef.current;
    if (Math.abs(deltaX) >= 6) {
      didDragRef.current = true;
      if (!event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.setPointerCapture(event.pointerId);
      }
    }
    if (!didDragRef.current) return;

    const now = performance.now();
    const dt = Math.max(8, now - lastMoveTimeRef.current);
    const stepPx = getDragStepPx();
    const dx = event.clientX - lastClientXRef.current;
    velocityRef.current = -dx / stepPx / (dt / 16.67);
    lastClientXRef.current = event.clientX;
    lastMoveTimeRef.current = now;

    targetOffsetRef.current = dragStartOffsetRef.current - deltaX / stepPx;
  };

  const finishPointerDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (didDragRef.current) {
      const inertia = Math.max(-0.65, Math.min(0.65, velocityRef.current * 2.2));
      isTransitioningRef.current = true;
      targetOffsetRef.current = Math.round(targetOffsetRef.current + inertia);
    }
    window.setTimeout(() => {
      didDragRef.current = false;
    }, 0);
  };

  const activeService = SERVICES[activeIndex] ?? SERVICES[0];

  return (
    <>
      <section id="services" className="services-section">
        <div className="section-heading-wrap">
          <h2 className="section-heading">Six Building Disciplines</h2>
          <p className="section-intro">Every trade works under one site engineer from excavation to commissioning.</p>
        </div>

        <div className="carousel-readout-top" aria-live="polite">
          <span className="carousel-readout-index">0{activeIndex + 1} / 0{SERVICES.length}</span>
          <h3 key={activeService?.id} className="carousel-readout-title">
            {activeService?.name}
          </h3>
        </div>

        <div
          ref={stageRef}
          className="service-carousel"
          tabIndex={0}
          role="region"
          aria-roledescription="carousel"
          aria-label="Construction services"
          onPointerEnter={handlePointerEnter}
          onPointerLeave={handlePointerLeave}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishPointerDrag}
          onPointerCancel={finishPointerDrag}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft") {
              event.preventDefault();
              stepBy(-1);
            } else if (event.key === "ArrowRight") {
              event.preventDefault();
              stepBy(1);
            } else if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              setSelectedService(SERVICES[activeIndexRef.current] ?? null);
            }
          }}
        >
          {SERVICES.map((service, index) => (
            <article
              key={service.id}
              ref={(element) => {
                slideRefs.current[index] = element;
              }}
              className={`service-slide${index === activeIndex ? " is-active" : ""}`}
            >
              <div
                ref={(element) => {
                  innerRefs.current[index] = element;
                }}
                className="service-slide-inner"
                onPointerEnter={() => {
                  hoveredCardIndexRef.current = index;
                }}
                onPointerLeave={() => {
                  if (hoveredCardIndexRef.current === index) {
                    hoveredCardIndexRef.current = null;
                  }
                }}
                onClick={() => {
                  if (didDragRef.current) return;
                  const d = normalizeCircularOffset(index, currentOffsetRef.current, SERVICES.length);
                  if (Math.abs(d) > 0.35) {
                    centerOffsetDelta(d);
                  } else {
                    setSelectedService(service);
                  }
                }}
              >
                <img
                  src={service.image}
                  alt={service.alt}
                  width={1536}
                  height={1024}
                  draggable={false}
                  loading={index <= 2 ? "eager" : "lazy"}
                  decoding="async"
                />
                <div className="service-slide-sheen" aria-hidden="true" />
                <div className="service-slide-hover-overlay" aria-hidden="true">
                  <div className="service-slide-hover-scrim" />
                  <span className="service-slide-hover-index">
                    0{index + 1} / 0{SERVICES.length}
                  </span>
                  <div className="service-slide-hover-bottom">
                    <p className="service-slide-hover-title">{service.name}</p>
                    <span className="service-slide-hover-cue">
                      {index === activeIndex ? "VIEW DETAILS ↗" : "CLICK TO CENTER →"}
                    </span>
                  </div>
                </div>
                {index === activeIndex && (
                  <span className="service-slide-touch-cue" aria-hidden="true">
                    Tap for details ↗
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>

        <div className="carousel-readout-bottom">
          <p key={activeService?.id} className="carousel-readout-summary">
            {activeService?.summary}
          </p>
        </div>

        <div className="carousel-controls">
          <p className="carousel-hint">HOVER TO PAUSE · CLICK OR DRAG · ENTER FOR DETAILS</p>
          <div className="carousel-mobile-arrows">
            <Button
              variant="outline"
              size="icon"
              aria-label="Previous service"
              onClick={() => stepBy(-1)}
            >
              <ArrowLeft aria-hidden="true" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label="Next service"
              onClick={() => stepBy(1)}
            >
              <ArrowRight aria-hidden="true" />
            </Button>
          </div>
        </div>
      </section>
      <Dialog
        open={selectedService !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedService(null);
        }}
      >
        {selectedService && (
          <DialogContent className="service-drawer" data-lenis-prevent>
            <div className="service-drawer-image">
              <img src={selectedService.image} alt={selectedService.alt} width={1536} height={1024} />
            </div>
            <DialogHeader className="service-drawer-header">
              <p className="service-drawer-index">
                {String(SERVICES.indexOf(selectedService) + 1).padStart(2, "0")} / 0{SERVICES.length}
              </p>
              <DialogTitle className="service-drawer-title">{selectedService.name}</DialogTitle>
              <DialogDescription className="service-drawer-summary">{selectedService.summary}</DialogDescription>
            </DialogHeader>
            <p className="service-drawer-detail">{selectedService.detail}</p>
            <Button
              className="quote-pill service-drawer-cta"
              onClick={() => {
                const serviceName = selectedService.name;
                setSelectedService(null);
                onRequestQuote(serviceName);
              }}
            >
              Request a Consultation <ArrowUpRight aria-hidden="true" />
            </Button>
          </DialogContent>
        )}
      </Dialog>
    </>
  );
}

function HeritageSection() {
  const counterRefs = useRef<Array<HTMLSpanElement | null>>([]);

  useEffect(() => {
    const counters = counterRefs.current.filter((counter) => counter !== null);
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!("IntersectionObserver" in window) || prefersReducedMotion) {
      counters.forEach((counter) => {
        counter.textContent = `${counter.dataset["target"] ?? "0"}`;
      });
      return;
    }

    let observed = false;
    const frames: number[] = [];
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry?.isIntersecting || observed) return;
        observed = true;
        observer.disconnect();

        const startedAt = performance.now();
        const animate = (time: number) => {
          const progress = Math.min(1, (time - startedAt) / 1250);
          const easedProgress = 1 - Math.pow(1 - progress, 3);
          counters.forEach((counter) => {
            const target = Number(counter.dataset["target"] ?? "0");
            const value = progress >= 1 ? target : Math.round(target * easedProgress);
            counter.textContent = `${value}`;
          });
          if (progress < 1) frames.push(window.requestAnimationFrame(animate));
        };
        frames.push(window.requestAnimationFrame(animate));
      },
      { threshold: 0.15, rootMargin: "0px 0px -10% 0px" },
    );

    counters.forEach((counter) => observer.observe(counter));
    return () => {
      observer.disconnect();
      frames.forEach((frame) => window.cancelAnimationFrame(frame));
    };
  }, []);

  return (
    <section id="studio" className="heritage-section">
      <img
        className="heritage-image"
        src={STORY_STAGES[2]?.image ?? ""}
        alt=""
        width={1536}
        height={1024}
        loading="lazy"
        decoding="async"
      />
      <div className="heritage-scrim" aria-hidden="true" />
      <div className="heritage-content">
        <h2>Built Here<br />Since 1989</h2>
        <p className="heritage-philosophy">
          SOLIDA builds hillside and coastal residences across Paros and the Aegean islands—uniting structural engineering, local limestone, and dedicated site crews from excavation to commissioning.
        </p>
        <div className="kpi-grid">
          {KPI_ITEMS.map((item, index) => (
            <div className="kpi-item" key={item.label}>
              <p className="kpi-value">
                <span
                  ref={(element) => {
                    counterRefs.current[index] = element;
                  }}
                  data-target={item.target}
                >
                  0
                </span>
                <span className="kpi-suffix">{item.suffix}</span>
              </p>
              <p className="kpi-label">{item.label}</p>
            </div>
          ))}
        </div>
      </div>
      <p className="heritage-edition">PAROS &amp; AEGEAN ISLANDS <span>—</span> RESIDENTIAL ARCHITECTURE &amp; BUILD</p>
    </section>
  );
}

function ConsultationDetails() {
  const phoneLink = CONTACT.phone.replace(/[^+\d]/g, "");
  const emailLink = `mailto:${CONTACT.email}`;

  return (
    <dl className="consultation-details">
      <div className="consultation-detail-row">
        <dt className="consultation-detail-key">Location</dt>
        <dd className="consultation-detail-value">{CONTACT.location}</dd>
      </div>
      <div className="consultation-detail-row">
        <dt className="consultation-detail-key">Email</dt>
        <dd className="consultation-detail-value">
          <a href={emailLink}>{CONTACT.email}</a>
        </dd>
      </div>
      <div className="consultation-detail-row">
        <dt className="consultation-detail-key">Telephone</dt>
        <dd className="consultation-detail-value">
          <a href={`tel:${phoneLink}`}>{CONTACT.phone}</a>
        </dd>
      </div>
      <div className="consultation-detail-row">
        <dt className="consultation-detail-key">Office hours</dt>
        <dd className="consultation-detail-value">{CONTACT.hours}</dd>
      </div>
    </dl>
  );
}

function ConsultationForm({
  idPrefix,
  initialProjectType,
  onClose,
}: {
  idPrefix: string;
  initialProjectType?: string;
  onClose?: () => void;
}) {
  const defaultProjectType = SERVICES[0]?.name ?? "New Homes";
  const [form, setForm] = useState<QuoteFormValues>(() => ({
    ...EMPTY_QUOTE,
    projectType: initialProjectType ?? defaultProjectType,
  }));
  const [submitted, setSubmitted] = useState(false);
  const [projectError, setProjectError] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (initialProjectType) {
      setForm((current) => ({ ...current, projectType: initialProjectType }));
      setProjectError(false);
    }
  }, [initialProjectType]);

  const chipOptions: string[] =
    initialProjectType && !CONSULTATION_PROJECT_TYPES.includes(initialProjectType)
      ? [...CONSULTATION_PROJECT_TYPES, initialProjectType]
      : [...CONSULTATION_PROJECT_TYPES];

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.projectType) {
      setProjectError(true);
      return;
    }
    setProjectError(false);
    setSubmitted(true);
  };

  const handleReset = () => {
    setSubmitted(false);
    setProjectError(false);
    setCopied(false);
    setForm({ ...EMPTY_QUOTE, projectType: initialProjectType ?? defaultProjectType });
  };

  const briefText = `Name: ${form.name}\nEmail: ${form.email}\nProject scope: ${form.projectType}\n\n${form.message}`;
  const emailDraft = `mailto:${CONTACT.email}?subject=${encodeURIComponent(`SOLIDA consultation request — ${form.projectType}`)}&body=${encodeURIComponent(briefText)}`;

  const handleCopyBrief = async () => {
    try {
      await navigator.clipboard.writeText(briefText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  if (submitted) {
    return (
      <div className="quote-confirmation" aria-live="polite">
        <span className="confirmation-icon"><Check aria-hidden="true" /></span>
        <h3 className="quote-title">Thank You, {form.name}.</h3>
        <p className="quote-description">
          Your project brief is ready. Open your mail client or copy the text below to send it to {CONTACT.email}.
        </p>
        <div className="confirmation-actions">
          <Button asChild className="consultation-submit email-draft-button">
            <a href={emailDraft}>
              <span>Open email draft</span>
              <ArrowUpRight aria-hidden="true" />
            </a>
          </Button>
          <Button
            type="button"
            variant="outline"
            className="confirmation-copy"
            onClick={handleCopyBrief}
          >
            {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
            <span>{copied ? "Brief copied" : "Copy project brief"}</span>
          </Button>
          <Button
            type="button"
            variant="ghost"
            className="confirmation-close"
            onClick={onClose ?? handleReset}
          >
            {onClose ? "Close" : "Edit brief"}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form className="consultation-form" onSubmit={handleSubmit}>
      <fieldset className="consultation-chips">
        <legend className="consultation-label">Project scope</legend>
        <div className="consultation-chip-grid">
          {chipOptions.map((option) => {
            const optionId = `${idPrefix}-scope-${option.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
            const checked = form.projectType === option;
            return (
              <div className="consultation-chip-item" key={option}>
                <input
                  className="sr-only"
                  type="radio"
                  id={optionId}
                  name={`${idPrefix}-project-type`}
                  value={option}
                  checked={checked}
                  onChange={() => {
                    setForm((current) => ({ ...current, projectType: option }));
                    setProjectError(false);
                  }}
                />
                <label
                  htmlFor={optionId}
                  className={`consultation-chip${checked ? " is-selected" : ""}`}
                >
                  <span className="consultation-chip-mark" aria-hidden="true" />
                  <span>{option}</span>
                </label>
              </div>
            );
          })}
        </div>
        {projectError && (
          <p className="field-error" role="alert">
            Select a project scope to continue.
          </p>
        )}
      </fieldset>
      <div className="consultation-field-row">
        <div className="consultation-field">
          <label htmlFor={`${idPrefix}-name`}>Name</label>
          <input
            id={`${idPrefix}-name`}
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Eleni Papadakis"
            value={form.name}
            onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
            required
          />
        </div>
        <div className="consultation-field">
          <label htmlFor={`${idPrefix}-email`}>Email</label>
          <input
            id={`${idPrefix}-email`}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="name@example.com"
            value={form.email}
            onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
            required
          />
        </div>
      </div>
      <div className="consultation-field">
        <label htmlFor={`${idPrefix}-message`}>Site &amp; Brief</label>
        <textarea
          id={`${idPrefix}-message`}
          name="message"
          rows={3}
          placeholder="Island or plot location, approximate footprint, and target schedule"
          value={form.message}
          onChange={(event) => setForm((current) => ({ ...current, message: event.target.value }))}
          required
        />
      </div>
      <div className="consultation-actions">
        <Button type="submit" className="consultation-submit">
          <span>Request a Consultation</span>
          <ArrowUpRight aria-hidden="true" />
        </Button>
        <span className="consultation-sla">Response within one business day</span>
      </div>
    </form>
  );
}

function ContactSection() {
  return (
    <section id="contact" className="contact-section" aria-label="Inquire">
      <img
        className="contact-image"
        src={STORY_STAGES[4]?.image ?? ""}
        alt=""
        width={1536}
        height={1024}
        loading="lazy"
        decoding="async"
      />
      <div className="contact-scrim" aria-hidden="true" />
      <div className="consultation-grid">
        <div className="consultation-info">
          <div className="consultation-intro">
            <h2>Request a Consultation</h2>
            <p className="consultation-note">
              Our site teams take on six residential builds each year across Paros and the Aegean islands. Share your plot details to arrange a studio review.
            </p>
          </div>
          <ConsultationDetails />
        </div>
        <div className="consultation-panel">
          <ConsultationForm idPrefix="contact" />
        </div>
      </div>
    </section>
  );
}

function SiteFooter({ onScrollToTop }: { onScrollToTop: () => void }) {
  const phoneLink = CONTACT.phone.replace(/[^+\d]/g, "");
  const emailLink = `mailto:${CONTACT.email}`;

  return (
    <footer className="site-footer">
      <div className="footer-upper-grid">
        <div className="footer-col">
          <p className="footer-col-label">Studio</p>
          <p className="footer-summary">
            Coastal residences engineered in limestone, timber, and architectural concrete across the Cyclades.
          </p>
          <p className="footer-coords">{CONTACT.coordinates}</p>
        </div>
        <div className="footer-col">
          <p className="footer-col-label">Index</p>
          <nav className="footer-nav" aria-label="Footer navigation">
            <a href="#build">Process</a>
            <a href="#services">Capabilities</a>
            <a href="#studio">Studio</a>
            <a href="#contact">Inquire</a>
          </nav>
        </div>
        <div className="footer-col">
          <p className="footer-col-label">Direct Contact</p>
          <div className="footer-contact-links">
            <a href={emailLink}>{CONTACT.email}</a>
            <a href={`tel:${phoneLink}`}>{CONTACT.phone}</a>
          </div>
        </div>
        <div className="footer-col footer-col-top">
          <p className="footer-col-label">Return</p>
          <button type="button" className="footer-back-to-top" onClick={onScrollToTop}>
            <span>Back to Top</span>
            <ArrowUp aria-hidden="true" />
          </button>
        </div>
      </div>
      <div className="footer-wordmark" aria-label="SOLIDA.">
        SOLIDA<span className="wordmark-period">.</span>
      </div>
      <div className="footer-credit-bar">
        <span>© {new Date().getFullYear()} SOLIDA BUILDERS</span>
        <span>Concept &amp; Engineering — Mehtab Singh</span>
      </div>
    </footer>
  );
}

function QuoteRequestDialog({
  open,
  onOpenChange,
  initialProjectType,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialProjectType?: string;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="quote-dialog max-h-[90svh] overflow-y-auto" data-lenis-prevent>
        <div className="consultation-grid consultation-grid-modal">
          <div className="consultation-info">
            <DialogHeader className="quote-dialog-header">
              <DialogTitle className="quote-title">Request a Consultation</DialogTitle>
              <DialogDescription className="quote-description">
                Share your plot location, project scope, and target schedule for an initial review with our architects and site engineers.
              </DialogDescription>
            </DialogHeader>
            <ConsultationDetails />
          </div>
          <div className="consultation-panel consultation-panel-modal">
            <ConsultationForm
              key={initialProjectType ?? "default"}
              idPrefix="modal"
              initialProjectType={initialProjectType}
              onClose={() => onOpenChange(false)}
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function SolidaShowcase() {
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [preselectedService, setPreselectedService] = useState<string | undefined>(undefined);
  const [curtainLifted, setCurtainLifted] = useState(false);
  const [curtainRemoved, setCurtainRemoved] = useState(false);
  const storyTickRef = useRef<(() => void) | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const curtainLiftedRef = useRef(false);
  const minBeatReadyRef = useRef(false);
  const heroVideoReadyRef = useRef(false);

  const openQuoteModal = (serviceName?: string) => {
    setPreselectedService(serviceName);
    setQuoteOpen(true);
  };

  const handleHeroVideoReady = useCallback(() => {
    heroVideoReadyRef.current = true;
    if (minBeatReadyRef.current) {
      curtainLiftedRef.current = true;
      setCurtainLifted(true);
    }
  }, []);

  const handleScrollToTop = useCallback(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { duration: 1.4 });
    } else if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo(0, 0);

    const minBeatTimer = window.setTimeout(() => {
      minBeatReadyRef.current = true;
      if (heroVideoReadyRef.current) {
        curtainLiftedRef.current = true;
        setCurtainLifted(true);
      }
    }, 900);

    const maxSafetyTimer = window.setTimeout(() => {
      curtainLiftedRef.current = true;
      setCurtainLifted(true);
    }, 2800);

    return () => {
      window.clearTimeout(minBeatTimer);
      window.clearTimeout(maxSafetyTimer);
    };
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    curtainLiftedRef.current = curtainLifted;

    if (!curtainLifted) {
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
      lenisRef.current?.stop();
      return () => {
        document.documentElement.style.overflow = "";
        document.body.style.overflow = "";
      };
    }

    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";
    window.scrollTo(0, 0);
    lenisRef.current?.scrollTo(0, { immediate: true });
    storyTickRef.current?.();
    lenisRef.current?.start();

    const removeTimer = window.setTimeout(() => {
      setCurtainRemoved(true);
    }, 900);

    return () => {
      window.clearTimeout(removeTimer);
    };
  }, [curtainLifted]);

  useEffect(() => {
    if (typeof document === "undefined" || !curtainLifted) return;
    if (drawerOpen) {
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
      lenisRef.current?.stop();
      return () => {
        document.documentElement.style.overflow = "";
        document.body.style.overflow = "";
        lenisRef.current?.start();
      };
    }
    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";
    lenisRef.current?.start();
    return undefined;
  }, [curtainLifted, drawerOpen]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      lerp: 0.065,
      smoothWheel: true,
      wheelMultiplier: 0.9,
    });
    lenisRef.current = lenis;
    lenis.scrollTo(0, { immediate: true });
    if (!curtainLiftedRef.current) {
      lenis.stop();
    }

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      storyTickRef.current?.();
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    const handleAnchorClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest('a[href^="#"]');
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href || href === "#") return;
      const section = document.querySelector(href);
      if (!(section instanceof HTMLElement)) return;
      event.preventDefault();
      lenis.scrollTo(section);
    };

    document.addEventListener("click", handleAnchorClick);

    return () => {
      document.removeEventListener("click", handleAnchorClick);
      window.cancelAnimationFrame(rafId);
      lenisRef.current = null;
      lenis.destroy();
    };
  }, []);

  return (
    <div id="top" className="solida-site">
      {!curtainRemoved && (
        <div
          className={`entry-curtain${curtainLifted ? " is-lifted" : ""}`}
          aria-hidden="true"
        >
          <div className="entry-curtain-inner">
            <div className="entry-curtain-wordmark">
              SOLIDA<span className="wordmark-period">.</span>
            </div>
            <div className="entry-curtain-track">
              <div className={`entry-curtain-bar${curtainLifted ? " is-complete" : ""}`} />
            </div>
          </div>
        </div>
      )}
      <SiteHeader />
      <main>
        <ConstructionStory
          onRequestQuote={() => openQuoteModal()}
          tickRef={storyTickRef}
          onVideoReady={handleHeroVideoReady}
        />
        <ServicesCarousel onRequestQuote={openQuoteModal} onDrawerOpenChange={setDrawerOpen} />
        <HeritageSection />
        <ContactSection />
      </main>
      <SiteFooter onScrollToTop={handleScrollToTop} />
      <QuoteRequestDialog
        open={quoteOpen}
        onOpenChange={(nextOpen) => {
          setQuoteOpen(nextOpen);
          if (!nextOpen) setPreselectedService(undefined);
        }}
        initialProjectType={preselectedService}
      />
    </div>
  );
}