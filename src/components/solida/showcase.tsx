import { useEffect, useRef, useState, type FormEvent, type PointerEvent } from "react";
import Lenis from "lenis";
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import {
  BUILD_DURATION_DAYS,
  CONTACT,
  getBuildDay,
  getStoryHeadline,
  getStoryStage,
  KPI_ITEMS,
  SERVICES,
  STORY_STAGES,
  type StoryStage,
} from "./content";

const NAV_ITEMS = [
  { label: "The build", href: "#build" },
  { label: "Services", href: "#services" },
  { label: "Studio", href: "#studio" },
  { label: "Contact", href: "#contact" },
] as const;

const BUDGET_RANGES = ["Under $250k", "$250k–$500k", "$500k–$1m", "$1m+"] as const;

interface QuoteFormValues {
  name: string;
  email: string;
  projectType: string;
  budget: string;
  message: string;
}

const EMPTY_QUOTE: QuoteFormValues = {
  name: "",
  email: "",
  projectType: "",
  budget: "",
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

function SiteHeader({ onRequestQuote }: { onRequestQuote: () => void }) {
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
          <Button className="quote-pill header-quote" onClick={onRequestQuote}>
            Request a quote <ArrowUpRight aria-hidden="true" />
          </Button>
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
                <Button
                  className="quote-pill mobile-quote"
                  onClick={() => {
                    setMenuOpen(false);
                    onRequestQuote();
                  }}
                >
                  Request a quote <ArrowUpRight aria-hidden="true" />
                </Button>
              </nav>
              <p className="mobile-menu-note">Built here. Since 1989.</p>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

function ConstructionStory({ onRequestQuote }: { onRequestQuote: () => void }) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageImageRefs = useRef<Array<HTMLDivElement | null>>([]);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const progressTrackRef = useRef<HTMLDivElement | null>(null);
  const dayRef = useRef<HTMLSpanElement | null>(null);
  const percentRef = useRef<HTMLSpanElement | null>(null);
  const blueprintRef = useRef<SVGPathElement | null>(null);
  const blueprintMapRef = useRef<HTMLDivElement | null>(null);
  const handoverRef = useRef<HTMLDivElement | null>(null);
  const storyCopyRef = useRef<HTMLDivElement | null>(null);
  const [activeStageIndex, setActiveStageIndex] = useState(0);
  const [headline, setHeadline] = useState(getStoryHeadline(0));

  useEffect(() => {
    const blueprint = blueprintRef.current;
    let blueprintLength = 0;
    if (blueprint) {
      blueprintLength = blueprint.getTotalLength();
      blueprint.style.strokeDasharray = `${blueprintLength}`;
      blueprint.style.strokeDashoffset = `${blueprintLength}`;
    }

    let animationFrame = 0;
    const updateStory = () => {
      animationFrame = 0;
      const section = sectionRef.current;
      if (!section) return;

      const bounds = section.getBoundingClientRect();
      const scrollRange = Math.max(1, bounds.height - window.innerHeight);
      const progress = Math.min(1, Math.max(0, -bounds.top / scrollRange));
      const stage = getStoryStage(progress);
      const stageIndex = Math.max(0, STORY_STAGES.indexOf(stage));
      const nextHeadline = getStoryHeadline(progress);

      if (stageIndex !== activeStageIndex) setActiveStageIndex(stageIndex);
      if (nextHeadline !== headline) setHeadline(nextHeadline);

      stageImageRefs.current.forEach((image, index) => {
        if (!image) return;
        const storyStage = STORY_STAGES[index];
        if (!storyStage) return;
        image.style.opacity = `${progressForStage(progress, storyStage, index)}`;

        if (index === STORY_STAGES.length - 1) {
          const handoverProgress = Math.min(
            1,
            Math.max(0, (progress - storyStage.start) / (storyStage.end - storyStage.start)),
          );
          const isMobile = window.innerWidth < 768;
          const isTablet = window.innerWidth >= 768 && window.innerWidth < 1024;
          const targetWidthDelta = isMobile ? 10 : isTablet ? 53 : 51;
          const targetHeightDelta = isMobile ? 64 : isTablet ? 40 : 34;
          const targetLeft = isMobile ? 5 : 5;
          const targetTop = isMobile ? 10 : isTablet ? 15 : 13;

          image.style.width = `${100 - handoverProgress * targetWidthDelta}vw`;
          image.style.height = `${100 - handoverProgress * targetHeightDelta}vh`;
          image.style.left = `${handoverProgress * targetLeft}vw`;
          image.style.top = `${handoverProgress * targetTop}vh`;
          image.style.borderRadius = `${handoverProgress * 6}px`;
          image.style.borderWidth = `${handoverProgress}px`;
        } else {
          image.style.transform = `scale(${1.06 - progress * 0.035})`;
        }
      });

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

      const handoverProgress = Math.min(1, Math.max(0, (progress - 0.82) / 0.18));
      const handoverOpacity = Math.min(1, Math.max(0, (handoverProgress - 0.12) / 0.88));
      if (handoverRef.current) {
        handoverRef.current.style.opacity = `${handoverOpacity}`;
        handoverRef.current.style.transform = `translateY(${(1 - handoverOpacity) * 18}px)`;
        handoverRef.current.style.pointerEvents = handoverOpacity > 0.25 ? "auto" : "none";
      }
      if (storyCopyRef.current) {
        const copyOpacity = 1 - Math.min(1, Math.max(0, (progress - 0.79) / 0.04));
        storyCopyRef.current.style.opacity = `${copyOpacity}`;
      }
    };

    const requestUpdate = () => {
      if (animationFrame === 0) animationFrame = window.requestAnimationFrame(updateStory);
    };

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate, { passive: true });
    requestUpdate();

    return () => {
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
      if (animationFrame !== 0) window.cancelAnimationFrame(animationFrame);
    };
  }, [activeStageIndex, headline]);

  const activeStage = STORY_STAGES[activeStageIndex];

  return (
    <section id="build" className="construction-story" ref={sectionRef} aria-label="The build">
      <div className="story-viewport">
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
        <div className="story-scrim" aria-hidden="true" />
        <div className="story-copy" ref={storyCopyRef}>
          <p className="eyebrow story-eyebrow">
            <span className="eyebrow-mark" aria-hidden="true" />
            A considered way to build
          </p>
          <h1 className="story-headline" key={headline}>
            {headline}
          </h1>
          <p className="story-caption">
            One team, one clear line of responsibility — from the first footing to the final key.
          </p>
        </div>
        <div className="handover-copy" ref={handoverRef}>
          <p className="eyebrow">05 / HANDOVER</p>
          <h2>Welcome home</h2>
          <p>A place made for the life you imagined.</p>
          <Button className="quote-pill" onClick={onRequestQuote}>
            Start your project <ArrowUpRight aria-hidden="true" />
          </Button>
        </div>
        <div className="story-hud" aria-label="Construction progress">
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
          <span className="blueprint-scale">N  37°46&apos;49.6&quot;</span>
        </div>
        <div className="story-index" aria-hidden="true">A HOUSE / IN FIVE ACTS</div>
      </div>
    </section>
  );
}

function ServicesCarousel({ onRequestQuote }: { onRequestQuote: (serviceName?: string) => void }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedService, setSelectedService] = useState<(typeof SERVICES)[number] | null>(null);
  const pointerStartX = useRef<number | null>(null);
  const didDrag = useRef(false);

  const moveBy = (direction: number) => {
    setActiveIndex((index) => (index + direction + SERVICES.length) % SERVICES.length);
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.target instanceof Element && event.target.closest('button, a, [role="button"]')) {
      pointerStartX.current = null;
      didDrag.current = false;
      return;
    }
    pointerStartX.current = event.clientX;
    didDrag.current = false;
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const startX = pointerStartX.current;
    if (startX === null) return;
    if (Math.abs(event.clientX - startX) > 8) {
      didDrag.current = true;
      if (!event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.setPointerCapture(event.pointerId);
      }
    }
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const startX = pointerStartX.current;
    const wasDrag = didDrag.current;
    pointerStartX.current = null;
    didDrag.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (startX === null || !wasDrag) return;
    const distance = event.clientX - startX;
    if (distance < -44) moveBy(1);
    if (distance > 44) moveBy(-1);
  };

  return (
    <>
      <section id="services" className="services-section">
        <div className="section-heading-wrap">
          <div>
            <p className="eyebrow"><span className="eyebrow-mark" aria-hidden="true" />The work</p>
            <h2 className="section-heading">Six ways we build</h2>
          </div>
          <p className="section-intro">A single standard of care, carried through every scale of work.</p>
        </div>
        <div
          className="service-carousel"
          aria-label="Construction services"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => {
            pointerStartX.current = null;
            didDrag.current = false;
          }}
        >
          {SERVICES.map((service, index) => {
            let offset = index - activeIndex;
            if (offset > SERVICES.length / 2) offset -= SERVICES.length;
            if (offset < -SERVICES.length / 2) offset += SERVICES.length;
            const distance = Math.abs(offset);
            const visible = distance <= 2;

            return (
              <article
                key={service.id}
                className={`service-slide${offset === 0 ? " is-active" : ""}`}
                aria-hidden={!visible}
                inert={!visible}
                style={{
                  transform: `translate3d(calc(-50% + ${offset * 38}vw), 0, ${offset === 0 ? 0 : -100}px) rotateY(${offset * -13}deg) scale(${offset === 0 ? 1 : distance === 1 ? 0.86 : 0.7})`,
                  opacity: offset === 0 ? 1 : distance === 1 ? 0.66 : 0.18,
                  zIndex: 5 - distance,
                }}
              >
                <img
                  src={service.image}
                  alt={service.alt}
                  width={1536}
                  height={1024}
                  loading={index === 0 ? "eager" : "lazy"}
                  decoding="async"
                />
                <div className="service-slide-scrim" />
                <div className="service-slide-meta">
                  <p className="eyebrow">0{index + 1} / 06</p>
                  <h3>{service.name}</h3>
                  <p>{service.summary}</p>
                  <Button
                    variant="outline"
                    className="read-more-button"
                    onClick={() => setSelectedService(service)}
                  >
                    Read more <ArrowUpRight aria-hidden="true" />
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
        <div className="carousel-controls">
          <span className="carousel-count"><span>0{activeIndex + 1}</span> / 06</span>
          <div className="carousel-arrows">
            <Button
              variant="outline"
              size="icon"
              aria-label="Previous service"
              onClick={() => moveBy(-1)}
            >
              <ArrowLeft aria-hidden="true" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label="Next service"
              onClick={() => moveBy(1)}
            >
              <ArrowRight aria-hidden="true" />
            </Button>
          </div>
          <span className="carousel-drag-label">DRAG TO EXPLORE</span>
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
              <p className="eyebrow">SOLIDA / {String(SERVICES.indexOf(selectedService) + 1).padStart(2, "0")}</p>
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
              Request a quote for this service <ArrowUpRight aria-hidden="true" />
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
    if (!("IntersectionObserver" in window)) {
      counters.forEach((counter) => {
        counter.textContent = `${counter.dataset.target ?? "0"}`;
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
            const target = Number(counter.dataset.target ?? "0");
            counter.textContent = `${Math.floor(target * easedProgress)}`;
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
        <p className="eyebrow"><span className="eyebrow-mark" aria-hidden="true" />A steady hand, since 1989</p>
        <h2>Built here.<br />Since 1989</h2>
        <p className="heritage-philosophy">
          Good work begins with listening. Since 1989, we’ve shaped lasting homes through measured design, honest materials, and one steady team from first footing to final handover.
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
      <p className="heritage-edition">EST. 1989 <span>—</span> RESIDENTIAL CONSTRUCTION</p>
    </section>
  );
}

function ContactFooter({ onRequestQuote }: { onRequestQuote: () => void }) {
  const phoneLink = CONTACT.phone.replace(/[^+\d]/g, "");
  const emailLink = `mailto:${CONTACT.email}`;

  return (
    <footer id="contact" className="contact-section">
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
      <div className="contact-content">
        <p className="eyebrow"><span className="eyebrow-mark" aria-hidden="true" />Your next chapter</p>
        <h2>Let&apos;s build yours</h2>
        <Button className="quote-pill contact-quote" onClick={onRequestQuote}>
          Request a quote <ArrowUpRight aria-hidden="true" />
        </Button>
        <div className="contact-details">
          <a href={emailLink}>{CONTACT.email}</a>
          <a href={`tel:${phoneLink}`}>{CONTACT.phone}</a>
          <p>{CONTACT.location}</p>
        </div>
      </div>
      <div className="footer-wordmark" aria-label="SOLIDA">SOLIDA</div>
      <div className="footer-base">
        <span>© {new Date().getFullYear()} SOLIDA BUILDERS</span>
        <div className="legal-links">
          <a href={`${emailLink}?subject=${encodeURIComponent("Privacy policy enquiry")}`}>Privacy</a>
          <a href={`${emailLink}?subject=${encodeURIComponent("Terms enquiry")}`}>Terms</a>
        </div>
        <a className="back-to-top" href="#top">Back to top <ArrowUpRight aria-hidden="true" /></a>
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
  const [form, setForm] = useState<QuoteFormValues>(EMPTY_QUOTE);
  const [submitted, setSubmitted] = useState(false);
  const [projectError, setProjectError] = useState(false);

  useEffect(() => {
    if (open && initialProjectType) {
      setForm((current) => ({ ...current, projectType: initialProjectType }));
      setProjectError(false);
    }
  }, [open, initialProjectType]);

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setSubmitted(false);
      setProjectError(false);
      setForm(EMPTY_QUOTE);
    }
    onOpenChange(nextOpen);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.projectType) {
      setProjectError(true);
      return;
    }
    setProjectError(false);
    setSubmitted(true);
  };

  const emailDraft = `mailto:${CONTACT.email}?subject=${encodeURIComponent(`SOLIDA project enquiry — ${form.projectType}`)}&body=${encodeURIComponent(
    `Name: ${form.name}\nEmail: ${form.email}\nProject type: ${form.projectType}\nBudget range: ${form.budget}\n\n${form.message}`,
  )}`;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="quote-dialog max-h-[90svh] overflow-y-auto" data-lenis-prevent>
        {submitted ? (
          <div className="quote-confirmation" aria-live="polite">
            <span className="confirmation-icon"><Check aria-hidden="true" /></span>
            <p className="eyebrow">Project brief ready</p>
            <DialogTitle className="quote-title">Thank you, {form.name}.</DialogTitle>
            <DialogDescription className="quote-description">
              Your details are ready to share with the studio. Open the email draft to send your enquiry.
            </DialogDescription>
            <Button asChild className="quote-pill email-draft-button">
              <a href={emailDraft}>Open email draft <ArrowUpRight aria-hidden="true" /></a>
            </Button>
            <Button variant="ghost" className="confirmation-close" onClick={() => handleOpenChange(false)}>
              Close
            </Button>
          </div>
        ) : (
          <>
            <DialogHeader className="quote-dialog-header">
              <p className="eyebrow"><span className="eyebrow-mark" aria-hidden="true" />A good place to begin</p>
              <DialogTitle className="quote-title">Tell us what you&apos;re building.</DialogTitle>
              <DialogDescription className="quote-description">
                A few details are enough for a thoughtful first conversation.
              </DialogDescription>
            </DialogHeader>
            <form className="quote-form" onSubmit={handleSubmit}>
              <div className="quote-field-row">
                <div className="quote-field">
                  <Label htmlFor="quote-name">Name</Label>
                  <Input
                    id="quote-name"
                    name="name"
                    autoComplete="name"
                    placeholder="Your name"
                    value={form.name}
                    onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                    required
                  />
                </div>
                <div className="quote-field">
                  <Label htmlFor="quote-email">Email</Label>
                  <Input
                    id="quote-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                    required
                  />
                </div>
              </div>
              <div className="quote-field-row">
                <div className="quote-field">
                  <Label htmlFor="quote-project">Project type</Label>
                  <Select
                    value={form.projectType}
                    onValueChange={(value) => {
                      setForm((current) => ({ ...current, projectType: value }));
                      setProjectError(false);
                    }}
                  >
                    <SelectTrigger id="quote-project" className="quote-input quote-select-trigger" aria-invalid={projectError}>
                      <SelectValue placeholder="Choose a service" />
                    </SelectTrigger>
                    <SelectContent>
                      {SERVICES.map((service) => (
                        <SelectItem key={service.id} value={service.name}>{service.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {projectError && <p className="field-error" role="alert">Choose a project type to continue.</p>}
                </div>
                <div className="quote-field">
                  <Label htmlFor="quote-budget">Budget range</Label>
                  <Select
                    value={form.budget}
                    onValueChange={(value) => setForm((current) => ({ ...current, budget: value }))}
                  >
                    <SelectTrigger id="quote-budget" className="quote-input quote-select-trigger">
                      <SelectValue placeholder="Select a range" />
                    </SelectTrigger>
                    <SelectContent>
                      {BUDGET_RANGES.map((range) => (
                        <SelectItem key={range} value={range}>{range}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="quote-field">
                <Label htmlFor="quote-message">Message</Label>
                <Textarea
                  id="quote-message"
                  name="message"
                  placeholder="A little about the home, site, or idea…"
                  value={form.message}
                  onChange={(event) => setForm((current) => ({ ...current, message: event.target.value }))}
                  required
                />
              </div>
              <Button type="submit" className="quote-pill quote-submit">
                Prepare my enquiry <ArrowUpRight aria-hidden="true" />
              </Button>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function SolidaShowcase() {
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [preselectedService, setPreselectedService] = useState<string | undefined>(undefined);

  const openQuoteModal = (serviceName?: string) => {
    setPreselectedService(serviceName);
    setQuoteOpen(true);
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      lerp: 0.08,
      smoothWheel: true,
      wheelMultiplier: 0.9,
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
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
      lenis.destroy();
    };
  }, []);

  return (
    <div id="top" className="solida-site">
      <SiteHeader onRequestQuote={() => openQuoteModal()} />
      <main>
        <ConstructionStory onRequestQuote={() => openQuoteModal()} />
        <ServicesCarousel onRequestQuote={openQuoteModal} />
        <HeritageSection />
        <ContactFooter onRequestQuote={() => openQuoteModal()} />
      </main>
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