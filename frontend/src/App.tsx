import { FormEvent, ReactNode, useEffect, useRef, useState, lazy, Suspense } from "react";
import { content as c, PageKey, POLICY_LAST_UPDATED } from "./content";
import mediaData from "./data/media.json";
import { addSubmission } from "./services/submissionsService";
import { normalizePhone, isValidIndianMobile, normalizeEmail } from "./services/normalize";
import { AdmissionApplicationForm } from "./components/AdmissionApplicationForm";
import { Mascot } from "./components/Mascot";
import { User as UserIcon, Phone, Mail, Video as VideoIcon, Sparkles, GraduationCap, MapPin, Lock, ExternalLink, AlertCircle } from "lucide-react";
import { WhatsAppIcon, GoogleMapsIcon, formatTelLink, formatBranchWhatsAppLink } from "./components/BrandIcons";
import { VideoPlayer } from "./components/VideoPlayer";

// Lazy-loaded portal routes
const AdminPage = lazy(() => import("./pages/AdminPage").then((m) => ({ default: m.AdminPage })));
const AdminLoginPage = lazy(() => import("./pages/AdminLoginPage").then((m) => ({ default: m.AdminLoginPage })));
const AdminSignupPage = lazy(() => import("./pages/AdminSignupPage").then((m) => ({ default: m.AdminSignupPage })));

function PortalLoadingFallback() {
  return (
    <div style={{ minHeight: "80vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#f8fafc" }}>
      <div style={{ textAlign: "center", color: "var(--navy)" }}>
        <div style={{ width: "36px", height: "36px", margin: "0 auto 14px", border: "3px solid #e2e8f0", borderTopColor: "var(--coral)", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
        <p style={{ fontSize: "14px", fontWeight: 600, color: "var(--muted)" }}>Loading portal...</p>
      </div>
    </div>
  );
}
import { NoticeBoardSection } from "./components/NoticeBoard";
import { getHomeVideo, getAllGalleryItems, subscribeToMediaUpdates, GalleryMergedItem, MediaVideoItem } from "./services/mediaService";
import { listFeedback, formatDisplayName, subscribeToFeedbackUpdates, ParentFeedbackItem } from "./services/feedbackService";
import { usePageMeta, PAGE_META } from "./lib/usePageMeta";
import { BranchMapCard } from "./components/BranchMapCard";

type IconName =
  | "arrow"
  | "chevron"
  | "phone"
  | "pin"
  | "play"
  | "heart"
  | "star"
  | "check"
  | "menu"
  | "close"
  | "whatsapp";

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, ReactNode> = {
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
    phone: <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.9.34 1.78.65 2.62a2 2 0 0 1-.45 2.11L8.04 9.72a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.84.31 1.72.53 2.62.65A2 2 0 0 1 22 16.92Z" />,
    pin: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    play: <path d="m9 7 8 5-8 5Z" />,
    heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z" />,
    star: <path d="m12 2 3 6 7 .9-5 4.8 1.3 6.8L12 17.3l-6.3 3.2L7 13.7 2 8.9 9 8Z" />,
    check: <path d="m5 12 4 4L19 6" />,
    menu: <><path d="M4 7h16" /><path d="M4 12h16" /><path d="M4 17h16" /></>,
    close: <><path d="m6 6 12 12" /><path d="m18 6-12 12" /></>,
    whatsapp: <><path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9 9 0 0 1-3.8-.9L3 20.5l1.5-5A8.5 8.5 0 1 1 21 11.5Z" /><path d="M8.4 8.2c.3 3 2.1 4.8 5.2 5.5" /></>,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

function DemoTag() {
  return null;
}

function SchoolLogo({ dark = false }: { dark?: boolean }) {
  if (c.brand.useUploadedLogo) {
    return <img className={`school-logo ${dark ? "school-logo--dark" : ""}`} src={c.brand.logo} alt={c.brand.name} />;
  }
  return <span className="brand__logo" role="img" aria-label={c.brand.name}><span>{c.brand.monogram}</span><DemoTag /></span>;
}

function Button({
  children,
  variant = "primary",
  onClick,
  href,
  type = "button",
  className = "",
  target,
  rel,
  disabled = false,
  "aria-label": ariaLabel,
}: {
  children: ReactNode;
  variant?: "primary" | "secondary" | "light" | "outline" | "whatsapp";
  onClick?: () => void;
  href?: string;
  type?: "button" | "submit";
  className?: string;
  target?: string;
  rel?: string;
  disabled?: boolean;
  "aria-label"?: string;
}) {
  const classes = `button button--${variant} ${className}`;
  const effectiveTarget = target || (href && href.startsWith("http") ? "_blank" : undefined);
  const effectiveRel = rel || (effectiveTarget === "_blank" ? "noopener noreferrer" : undefined);
  return href ? (
    <a className={classes} href={href} target={effectiveTarget} rel={effectiveRel} aria-label={ariaLabel}>
      {children}
    </a>
  ) : (
    <button className={classes} onClick={onClick} type={type} disabled={disabled} aria-label={ariaLabel}>
      {children}
    </button>
  );
}

function Placeholder({ label, className = "", compact = false, alt }: { label: string; className?: string; compact?: boolean; alt?: string }) {
  if (label && (label.startsWith("/media/") || label.startsWith("http") || label.endsWith(".webp") || label.endsWith(".jpg") || label.endsWith(".png"))) {
    return (
      <div className={`placeholder placeholder--media ${compact ? "placeholder--compact" : ""} ${className}`} role="img" aria-label={alt || label}>
        <img src={label} alt={alt || "Genius Champ's Pre-School activity"} loading="lazy" className="placeholder__img" />
      </div>
    );
  }
  return (
    <div className={`placeholder ${compact ? "placeholder--compact" : ""} ${className}`} role="img" aria-label={label}>
      <div className="placeholder__sun" />
      <div className="placeholder__hill placeholder__hill--one" />
      <div className="placeholder__hill placeholder__hill--two" />
      <span className="placeholder__label">{label}</span>
      <DemoTag />
    </div>
  );
}

function SectionTitle({ eyebrow, title, text, align = "center" }: { eyebrow?: string; title: string; text?: string; align?: "center" | "left" }) {
  return (
    <div className={`section-title section-title--${align}`}>
      {eyebrow && <div className="eyebrow"><span /><b>{eyebrow}</b><span /></div>}
      <h2>{title}</h2>
      {text && <p>{text}</p>}
    </div>
  );
}

function Reveal({ children, className = "", delay = 0, effect = "up", id }: { children: ReactNode; className?: string; delay?: number; effect?: "up" | "left" | "right" | "zoom" | "bounce"; id?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.1 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} id={id} className={`reveal reveal--${effect} ${className}`} style={{ "--delay": `${delay}ms` } as React.CSSProperties}>{children}</div>;
}

function navigate(path: string) {
  window.history.pushState({}, "", path);
  window.dispatchEvent(new PopStateEvent("popstate"));
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function Header({ page, openEnquiry }: { page: PageKey; openEnquiry: () => void }) {
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const go = (path: string) => {
    setMenu(false);
    navigate(path);
  };
  return (
    <header className={`header ${scrolled ? "header--small" : ""}`}>
      <div className="header__inner shell">
        <button className="brand" onClick={() => go("/")} aria-label={c.navigation[0].label}>
          <SchoolLogo />
          <span className="brand__copy"><small>{c.brand.organization}</small><strong>{c.brand.name}</strong><em>{c.brand.tagline}</em></span>
        </button>
        <nav className={`nav ${menu ? "nav--open" : ""}`} aria-label={c.common.primaryNavigation}>
          {c.navigation.map((item) => (
            <button key={item.key} onClick={() => go(item.path)} className={page === item.key ? "active" : ""}>{item.label}</button>
          ))}
          <div className="nav__mobile-actions">
            <span className="admissions-pill">{c.brand.admissions}</span>
            <Button onClick={openEnquiry}>{c.brand.enquire}</Button>
          </div>
        </nav>
        <div className="header__actions">
          <span className="admissions-pill"><span className="pulse" />{c.brand.admissions}</span>
          <Button onClick={openEnquiry}>{c.brand.enquire}</Button>
          <button className="menu-button" onClick={() => setMenu(!menu)} aria-label={c.common.menu}>
            <Icon name={menu ? "close" : "menu"} size={24} />
          </button>
        </div>
      </div>
    </header>
  );
}

function BalloonCluster() {
  return (
    <div className="hero__balloon-cluster" aria-hidden="true">
      <div className="hero__balloon-float">
        {/* Balloon 2: Sunny Yellow (Medium, left/back) */}
        <div className="hero__balloon-item hero__balloon-item--yellow">
          <svg viewBox="0 0 130 190" className="hero__balloon-svg">
            <defs>
              <radialGradient id="balloon-grad-yellow" cx="35%" cy="30%" r="65%">
                <stop offset="0%" stopColor="#fff176" />
                <stop offset="55%" stopColor="#ffd54f" />
                <stop offset="100%" stopColor="#f59e0b" />
              </radialGradient>
            </defs>
            <path d="M 42 70 Q 52 100 65 125" stroke="rgba(31,42,68,0.45)" strokeWidth="1.5" strokeLinecap="round" fill="none" />
            <path d="M 42 16 C 55 16 64 27 64 42 C 64 56 54 68 44 70 L 45 73 L 39 73 L 40 70 C 30 68 20 56 20 42 C 20 27 29 16 42 16 Z" fill="url(#balloon-grad-yellow)" filter="drop-shadow(0 6px 12px rgba(245,158,11,0.2))" />
            <ellipse cx="34" cy="30" rx="3.5" ry="8" transform="rotate(-25 34 30)" fill="#ffffff" opacity="0.45" />
          </svg>
        </div>

        {/* Balloon 1: Coral (Large, center) */}
        <div className="hero__balloon-item hero__balloon-item--coral">
          <svg viewBox="0 0 130 190" className="hero__balloon-svg">
            <defs>
              <radialGradient id="balloon-grad-coral" cx="35%" cy="30%" r="65%">
                <stop offset="0%" stopColor="#ff8a65" />
                <stop offset="55%" stopColor="#ff6847" />
                <stop offset="100%" stopColor="#d84315" />
              </radialGradient>
            </defs>
            <path d="M 65 66 Q 63 95 65 125" stroke="rgba(31,42,68,0.45)" strokeWidth="1.5" strokeLinecap="round" fill="none" />
            <path d="M 65 4 C 80 4 92 17 92 35 C 92 51 81 64 68 66 L 69 69 L 61 69 L 62 66 C 49 64 38 51 38 35 C 38 17 50 4 65 4 Z" fill="url(#balloon-grad-coral)" filter="drop-shadow(0 8px 16px rgba(216,67,21,0.22))" />
            <ellipse cx="55" cy="22" rx="4.5" ry="10" transform="rotate(-22 55 22)" fill="#ffffff" opacity="0.48" />
          </svg>
        </div>

        {/* Balloon 3: Sky Blue (Small, right) */}
        <div className="hero__balloon-item hero__balloon-item--blue">
          <svg viewBox="0 0 130 190" className="hero__balloon-svg">
            <defs>
              <radialGradient id="balloon-grad-blue" cx="35%" cy="30%" r="65%">
                <stop offset="0%" stopColor="#81d4fa" />
                <stop offset="55%" stopColor="#29b6f6" />
                <stop offset="100%" stopColor="#0288d1" />
              </radialGradient>
            </defs>
            <path d="M 86 74 Q 78 102 65 125" stroke="rgba(31,42,68,0.45)" strokeWidth="1.5" strokeLinecap="round" fill="none" />
            <path d="M 86 28 C 98 28 106 37 106 49 C 106 61 97 71 88 73 L 89 76 L 83 76 L 84 73 C 75 71 66 61 66 49 C 66 37 74 28 86 28 Z" fill="url(#balloon-grad-blue)" filter="drop-shadow(0 5px 10px rgba(2,136,209,0.2))" />
            <ellipse cx="79" cy="40" rx="3" ry="7" transform="rotate(-22 79 40)" fill="#ffffff" opacity="0.45" />
          </svg>
        </div>

        {/* Shared bottom string & knot where strings meet */}
        <div className="hero__balloon-tail">
          <svg viewBox="0 0 130 190" className="hero__balloon-svg">
            <ellipse cx="65" cy="125" rx="3.5" ry="2.5" fill="#e64a19" />
            <polygon points="63,124 58,128 62,130" fill="#e64a19" opacity="0.9" />
            <polygon points="67,124 72,128 68,130" fill="#e64a19" opacity="0.9" />
            <path d="M 65 127 Q 61 147 66 166 Q 63 178 61 188" stroke="rgba(31,42,68,0.5)" strokeWidth="1.6" strokeLinecap="round" fill="none" />
          </svg>
        </div>
      </div>
    </div>
  );
}

function Hero({ openEnquiry }: { openEnquiry: () => void }) {
  const [slide, setSlide] = useState(0);
  const touchStart = useRef(0);
  useEffect(() => {
    const timer = window.setInterval(() => setSlide((value) => (value + 1) % c.hero.slides.length), 6500);
    return () => clearInterval(timer);
  }, []);
  const shift = (direction: number) => setSlide((slide + direction + c.hero.slides.length) % c.hero.slides.length);
  return (
    <section className="hero" onTouchStart={(event) => { touchStart.current = event.touches[0].clientX; }} onTouchEnd={(event) => {
      const delta = touchStart.current - event.changedTouches[0].clientX;
      if (Math.abs(delta) > 45) shift(delta > 0 ? 1 : -1);
    }}>
      <div className="shape shape--cloud-one" />
      <div className="shape shape--cloud-two" />
      <div className="shape shape--star-one">★</div>
      <div className="shape shape--star-two">✦</div>
      <div className="shape shape--star-three">★</div>
      <div className="shape shape--star-four">✦</div>
      <div className="shape shape--star-five">✧</div>
      <BalloonCluster />
      <div className="shell hero__shell">
        {c.hero.slides.map((item, index) => (
          <div className={`hero__slide ${slide === index ? "active" : ""}`} key={item.title + index} aria-hidden={slide !== index}>
            <div className="hero__copy">
              <div className="hero__eyebrow">{item.eyebrow}{item.demo && <DemoTag />}</div>
              {index === 0 ? <h1>{item.title}</h1> : <h2 className="hero__title">{item.title}</h2>}
              <p>{item.text}</p>
              {item.secondText && <p className="hero__second">{item.secondText}</p>}
              <div className="hero__buttons">
                <Button onClick={openEnquiry}>{c.brand.enquire}<Icon name="arrow" /></Button>
                <Button variant="secondary" onClick={() => navigate("/programs")}>{c.common.explorePrograms}</Button>
              </div>
            </div>
            <div className="hero__visual">
              <Placeholder label={item.image} />
              <Mascot mode="hero" />
            </div>
          </div>
        ))}
        <button className="hero__arrow hero__arrow--left" onClick={() => shift(-1)} aria-label={c.common.previous}><Icon name="chevron" /></button>
        <button className="hero__arrow hero__arrow--right" onClick={() => shift(1)} aria-label={c.common.next}><Icon name="chevron" /></button>
        <div className="hero__dots">
          {c.hero.slides.map((_, index) => <button key={index} className={slide === index ? "active" : ""} onClick={() => setSlide(index)} aria-label={`${index + 1}`} />)}
        </div>
      </div>
      <Wave />
    </section>
  );
}

function Wave({ flip = false }: { flip?: boolean }) {
  return <div className={`wave ${flip ? "wave--flip" : ""}`}><svg viewBox="0 0 1440 80" preserveAspectRatio="none"><path d="M0 50C240 95 430 5 720 45c300 42 480-15 720-7v42H0Z" /></svg></div>;
}

function SpecialSection() {
  return (
    <section className="section special">
      <div className="shell">
        <Reveal><SectionTitle eyebrow={c.special.eyebrow} title={c.special.title} /></Reveal>
        <div className="special__grid">
          {c.special.items.map((item, index) => (
            <Reveal className={`special-card special-card--${index + 1}`} effect={index % 2 ? "right" : "left"} delay={index * 90} key={item.title}>
              <Placeholder label={item.image} compact />
              <span className="special-card__number">0{index + 1}</span>
              <h3>{item.title}</h3>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function ValuesSection() {
  const [flipped, setFlipped] = useState<number | null>(null);
  const [modalIndex, setModalIndex] = useState<number | null>(null);

  useEffect(() => {
    if (modalIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalIndex(null);
      if (e.key === "ArrowLeft") setModalIndex((prev) => (prev !== null && prev > 0 ? prev - 1 : prev));
      if (e.key === "ArrowRight") setModalIndex((prev) => (prev !== null && prev < c.values.items.length - 1 ? prev + 1 : prev));
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalIndex]);

  return (
    <section className="section section--sky values">
      <Wave flip />
      <div className="shell">
        <Reveal><SectionTitle eyebrow={c.values.eyebrow} title={c.values.title} text={c.values.subtitle} /></Reveal>
        <div className="values__hint">
          <Sparkles size={15} style={{ display: "inline", verticalAlign: "middle", marginRight: "4px" }} /> Tap any letter to flip & view its meaning
        </div>
        <div className="values__grid">
          {c.values.items.map((item, index) => (
            <Reveal delay={index * 45} key={item.letter}>
              <button
                type="button"
                className={`flip-card ${flipped === index ? "is-flipped" : ""}`}
                onClick={() => {
                  setFlipped(flipped === index ? null : index);
                  setModalIndex(index);
                }}
                aria-label={`Letter ${item.letter}: ${item.value}`}
              >
                <span className="flip-card__inner">
                  <span className="flip-card__front"><b>{item.letter}</b><small>{item.value}</small></span>
                  <span className="flip-card__back"><strong>{item.value}</strong><small>{item.line}</small><DemoTag /></span>
                </span>
              </button>
            </Reveal>
          ))}
        </div>
      </div>
      <Wave />

      {modalIndex !== null && (
        <div
          className="values-modal"
          onClick={() => setModalIndex(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`${c.values.items[modalIndex].letter} - ${c.values.items[modalIndex].value}`}
        >
          <div className="values-modal__backdrop" />
          <div
            className={`values-modal__card values-modal__card--${['sky', 'yellow', 'coral', 'green'][modalIndex % 4]}`}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="values-modal__close"
              onClick={() => setModalIndex(null)}
              aria-label="Close"
            >
              ✕
            </button>

            <div className="values-modal__letter">
              {c.values.items[modalIndex].letter}
            </div>

            <span className="values-modal__word-badge">
              {modalIndex < 6 ? "G · E · N · I · U · S" : "C · H · A · M · P"}
            </span>

            <h3 className="values-modal__title">
              {c.values.items[modalIndex].value}
            </h3>

            <p className="values-modal__line">
              “{c.values.items[modalIndex].line}”
            </p>

            <div className="values-modal__nav">
              <button
                type="button"
                className="values-modal__nav-btn"
                disabled={modalIndex === 0}
                onClick={() => setModalIndex((prev) => (prev !== null && prev > 0 ? prev - 1 : prev))}
              >
                ← Prev
              </button>
              <span className="values-modal__counter">
                {modalIndex + 1} of {c.values.items.length}
              </span>
              <button
                type="button"
                className="values-modal__nav-btn"
                disabled={modalIndex === c.values.items.length - 1}
                onClick={() => setModalIndex((prev) => (prev !== null && prev < c.values.items.length - 1 ? prev + 1 : prev))}
              >
                Next →
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function VideoSection() {
  const [homeVideo, setHomeVideo] = useState<MediaVideoItem | null>(null);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const v = await getHomeVideo();
        if (!active) return;
        setHomeVideo(v);
        if (v && v.source === "uploaded" && v.videoBlob) {
          const url = URL.createObjectURL(v.videoBlob);
          setBlobUrl((prev) => {
            if (prev) URL.revokeObjectURL(prev);
            return url;
          });
        } else {
          setBlobUrl((prev) => {
            if (prev) URL.revokeObjectURL(prev);
            return null;
          });
        }
      } catch (err) {
        console.error("Failed to load home video", err);
      }
    };

    load();
    const unsubscribe = subscribeToMediaUpdates(load);
    return () => {
      active = false;
      unsubscribe();
      setBlobUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
    };
  }, []);

  return (
    <section className="section video-section">
      <div className="shell">
        <Reveal><SectionTitle eyebrow={c.video.eyebrow} title={c.video.title} /></Reveal>
        <Reveal className="video-card">
          {homeVideo && homeVideo.source === "link" && homeVideo.embedUrl && !/\.(mp4|webm)(\?|$)/i.test(homeVideo.embedUrl) ? (
            <div style={{ position: "relative", width: "100%", paddingBottom: "56.25%", height: 0, borderRadius: "24px", overflow: "hidden", background: "#000", boxShadow: "0 20px 45px rgba(27, 42, 74, 0.12)" }}>
              <iframe
                src={homeVideo.embedUrl}
                title={homeVideo.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", border: 0 }}
              />
            </div>
          ) : (
            <VideoPlayer
              src={blobUrl || (homeVideo ? (homeVideo.videoUrl || homeVideo.linkUrl || "") : ((c.video as any).videoSrc || "https://res.cloudinary.com/oct7smbk/video/upload/v1796231014/w6omtxlld327pyiclug4.mp4"))}
              poster={homeVideo ? (homeVideo.thumbnailDataUrl || undefined) : ((c.video as any).poster || "https://res.cloudinary.com/oct7smbk/image/upload/v1796231010/tjmjwc6m1kydgpmerjmn.webp")}
              preload="metadata"
              playsInline
              caption={homeVideo?.caption || homeVideo?.title || c.video.caption}
            />
          )}
        </Reveal>
      </div>
    </section>
  );
}

function ProgramsSection({ detailed = false }: { detailed?: boolean }) {
  return (
    <section className={`section programs ${detailed ? "programs--detail" : "section--yellow"}`}>
      {!detailed && <Wave flip />}
      <div className="shell">
        <Reveal><SectionTitle eyebrow={c.programs.eyebrow} title={detailed ? c.programs.detailTitle : c.programs.title} text={c.programs.intro} /></Reveal>
        <div className="programs__grid">
          {c.programs.items.map((item, index) => (
            <Reveal className={`program-card program-card--${item.color}`} effect={index % 2 ? "right" : "left"} delay={index * 90} key={item.name}>
              <span className="program-anchor" id={`program-${index}`} />
              <Placeholder label={item.image} compact />
              <div className="program-card__content">
                <span className="age-pill">{item.age}<DemoTag /></span>
                <h3>{item.name}</h3>
                <p>{item.description}</p><DemoTag />
                <Button variant="outline" onClick={() => navigate("/contact")}>{c.brand.enquire}<Icon name="arrow" /></Button>
              </div>
            </Reveal>
          ))}
        </div>
        {detailed && ((c.programs as any).showMethods !== false || (c.programs as any).showLearning !== false || (c.programs as any).showFacilities !== false) && (
          <div className="feature-columns">
            {(c.programs as any).showMethods !== false && <FeatureList title={c.programs.methodsTitle} items={c.programs.methods} icon="star" />}
            {(c.programs as any).showLearning !== false && <FeatureList title={c.programs.learningTitle} items={c.programs.learning} icon="heart" />}
            {(c.programs as any).showFacilities !== false && <FeatureList title={c.programs.facilitiesTitle} items={c.programs.facilities} icon="check" />}
          </div>
        )}
      </div>
      {!detailed && <Wave />}
    </section>
  );
}

function FeatureList({ title, items, icon }: { title: string; items: string[]; icon: IconName }) {
  return (
    <Reveal className="feature-list">
      <h3>{title}</h3><DemoTag />
      <div>{items.map((item) => <span key={item}><i><Icon name={icon} /></i>{item}</span>)}</div>
    </Reveal>
  );
}

function TeachingLearningSection() {
  const tl = c.teachingLearning;
  if ((tl as any).show === false) return null;
  return (
    <section className="section teaching-learning" id="teaching-learning">
      <div className="shell">
        <Reveal>
          <SectionTitle eyebrow={tl.eyebrow} title={tl.title} text={tl.intro} />
        </Reveal>

        <div className="teaching-learning__grid">
          {/* Left Column: Core Educational Approach */}
          <div className="teaching-learning__cards">
            <Reveal className="tl-card tl-card--approach">
              <div className="tl-card__icon"><Icon name="star" /></div>
              <div className="tl-card__content">
                <h3>{tl.approachTitle}</h3>
                <p>{tl.approachText}</p>
              </div>
            </Reveal>

            <Reveal className="tl-card tl-card--guidance" delay={80}>
              <div className="tl-card__icon"><Icon name="heart" /></div>
              <div className="tl-card__content">
                <h3>{tl.guidanceTitle}</h3>
                <p>{tl.guidanceText}</p>
              </div>
            </Reveal>

            <Reveal className="tl-card tl-card--environment" delay={120}>
              <div className="tl-card__icon"><Icon name="pin" /></div>
              <div className="tl-card__content">
                <p>{tl.environment}</p>
              </div>
            </Reveal>
          </div>

          {/* Right Column: Our Learning Focus Pillars */}
          <Reveal className="teaching-learning__focus" delay={100}>
            <div className="tl-focus-box">
              <div className="tl-focus-box__header">
                <span className="tl-focus-box__pill">Core Pillars</span>
                <h3>{tl.focusTitle}</h3>
              </div>
              <ul className="tl-focus-list">
                {tl.focusItems.map((item, idx) => (
                  <li key={idx}>
                    <span className="tl-focus-list__check"><Icon name="check" size={16} /></span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>

        {/* Closing Educational Philosophy Card */}
        <Reveal className="teaching-learning__motto" delay={140}>
          <div className="tl-motto-card">
            <div className="tl-motto-card__decor" aria-hidden="true">
              <svg width="40" height="40" viewBox="0 0 44 44" fill="none">
                <circle cx="22" cy="22" r="22" fill="#FEF3C7" />
                <path d="M 22 10 L 24.5 18 L 32.5 19 L 26.5 24.5 L 28.5 32.5 L 22 28 L 15.5 32.5 L 17.5 24.5 L 11.5 19 L 19.5 18 Z" fill="#F59E0B" />
                <circle cx="33" cy="11" r="2" fill="#F59E0B" />
                <circle cx="10" cy="31" r="1.5" fill="#F59E0B" />
              </svg>
            </div>
            <div className="tl-motto-card__content">
              <span className="tl-motto-card__tag">Our Core Belief</span>
              <blockquote className="tl-motto-card__quote">
                “{tl.motto}”
              </blockquote>
            </div>
            <div className="tl-motto-card__watermark" aria-hidden="true">”</div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function VisionMission() {
  const [active, setActive] = useState<"vision" | "mission">("vision");
  return (
    <section className="section vision">
      <div className="shell">
        <Reveal className="vision-card" effect="zoom">
          <div className="vision-tabs">
            <button className={active === "vision" ? "active" : ""} onClick={() => setActive("vision")}><Icon name="star" />{c.visionMission.visionTitle}</button>
            <button className={active === "mission" ? "active" : ""} onClick={() => setActive("mission")}><Icon name="heart" />{c.visionMission.missionTitle}</button>
          </div>
          <div className={`vision-panel vision-panel--${active}`}>
            <div className="vision-card__icon"><Icon name={active === "vision" ? "star" : "heart"} size={30} /></div>
            {active === "vision" ? <><h2>{c.visionMission.visionTitle}</h2><p>{c.visionMission.vision}</p></> : <>
              <h2>{c.visionMission.missionTitle}</h2>
              <ol>{c.visionMission.mission.map((item, index) => <li key={item}><span>{index + 1}</span><p>{item}</p></li>)}</ol>
            </>}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function PromiseSection() {
  return (
    <section className="promise">
      <div className="shell">
        <Reveal className="promise__card">
          <div className="promise__stars">★ ✦ ★</div>
          <span>{c.promise.eyebrow}</span>
          <h2>{c.promise.title}</h2>
          <p>“{c.promise.text}”</p>
        </Reveal>
      </div>
    </section>
  );
}

function Counter({ value, prefix, suffix }: { value: number; prefix: string; suffix: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      const start = performance.now();
      const duration = 1300;
      const tick = (now: number) => {
        const progress = Math.min((now - start) / duration, 1);
        setCount(Math.round(value * (1 - Math.pow(1 - progress, 3))));
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      observer.disconnect();
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [value]);
  return <div ref={ref} className="counter__value">{prefix}{count}{suffix}</div>;
}

function CountersSection() {
  const visibleCounters = c.counters.filter((item: any) => item.show !== false);
  if (!visibleCounters.length) return null;

  return (
    <section className="section counters">
      <div
        className="shell counters__grid"
        style={visibleCounters.length === 2 ? { maxWidth: "680px", margin: "0 auto", gridTemplateColumns: "repeat(2, 1fr)" } : undefined}
      >
        {visibleCounters.map((item, index) => (
          <Reveal className="counter" delay={index * 70} key={item.suffix + item.label}>
            <Counter value={item.value} prefix={item.prefix} suffix={item.suffix} />
            <p>{item.label}</p>{item.demo && <DemoTag />}
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function FoundersSection() {
  return (
    <section className="section founders">
      <div className="shell founders__grid">
        <Reveal className="founders__image"><Placeholder label={c.founders.image} /></Reveal>
        <Reveal className="founders__copy" delay={100}>
          <div className="eyebrow eyebrow--left"><b>{c.founders.eyebrow}</b></div>
          <h2>{c.founders.title}</h2>
          <div className="founders__message">
            {c.founders.paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
          <div className="founders__signoff">
            <span className="founders__regards">{c.founders.closing}</span>
            <strong>{c.founders.names}</strong>
            <span className="founders__role">{c.founders.role}</span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

const activityConfig: Record<string, { icon: ReactNode; color: string }> = {
  "Art & Craft": {
    color: "coral",
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
        <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
        <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
        <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
        <path d="M12 2C6.5 2 2 6.5 2 12c0 3.6 2 6.7 5 8.3 1 .6 2-.2 2-1.3v-.5c0-1.1.9-2 2-2h1.5c3.6 0 6.5-2.9 6.5-6.5C19 6.5 15.9 2 12 2z" />
      </svg>
    ),
  },
  "Music": {
    color: "sky",
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M9 18V5l12-2v13" />
        <circle cx="6" cy="18" r="3" fill="currentColor" opacity="0.25" />
        <circle cx="6" cy="18" r="3" />
        <circle cx="18" cy="16" r="3" fill="currentColor" opacity="0.25" />
        <circle cx="18" cy="16" r="3" />
      </svg>
    ),
  },
  "Dance": {
    color: "yellow",
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m12 2 2.4 5.6L20 9l-4.2 3.8 1.2 5.8-5-3-5 3 1.2-5.8L4 9l5.6-1.4Z" fill="currentColor" opacity="0.25" />
        <path d="m12 2 2.4 5.6L20 9l-4.2 3.8 1.2 5.8-5-3-5 3 1.2-5.8L4 9l5.6-1.4Z" />
      </svg>
    ),
  },
  "Storytelling": {
    color: "green",
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
        <path d="M6 8h2M6 12h2M16 8h2M16 12h2" />
      </svg>
    ),
  },
  "Yoga": {
    color: "purple",
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4" fill="currentColor" opacity="0.25" />
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
      </svg>
    ),
  },
  "Festival Celebrations": {
    color: "orange",
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 22 14 8l4 4-14 10z" />
        <path d="m14 8 2.5-3.5a2 2 0 0 1 2.8 0l.2.2a2 2 0 0 1 0 2.8L16 10" />
        <path d="M18 3v3M21 6h-3M9 3l1 2M3 9l2 1" />
        <circle cx="19" cy="14" r="1.5" fill="currentColor" />
        <circle cx="14" cy="18" r="1.5" fill="currentColor" />
      </svg>
    ),
  },
};

function ActivityGridSection() {
  const act = c.activities;
  if ((act as any).show === false) return null;
  return (
    <section className="section preschool-activities" id="preschool-activities">
      <div className="shell">
        <Reveal>
          <SectionTitle eyebrow={act.eyebrow} title={act.sectionTitle} text={act.intro} />
        </Reveal>

        <div className="activity-pillars-grid">
          {act.pillars.map((pillar, idx) => (
            <Reveal className={`pillar-card pillar-card--${pillar.color}`} delay={(idx % 3) * 60} key={pillar.title}>
              <div className="pillar-card__header">
                <span className="pillar-card__badge">{idx + 1}</span>
                <h3>{pillar.title}</h3>
              </div>
              <p>{pillar.description}</p>
            </Reveal>
          ))}
        </div>

        <Reveal className="activities-motto-box" delay={120}>
          <div className="activities-motto">
            <div className="activities-motto__icon" aria-hidden="true">
              <Sparkles size={24} color="#FFD166" />
            </div>
            <div className="activities-motto__content">
              <h3>{act.learningMotto.title}</h3>
              <p>{act.learningMotto.text}</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function EventsCelebrationsSection() {
  const ec = c.eventsCelebrations;
  if ((ec as any).show === false) return null;
  return (
    <section className="section events-celebrations" id="events-celebrations">
      <div className="shell">
        <Reveal>
          <SectionTitle eyebrow={ec.eyebrow} title={ec.title} text={ec.intro} />
        </Reveal>

        <div className="ec-categories-grid">
          {ec.categories.map((cat, idx) => (
            <Reveal className={`ec-category-card ec-category-card--${cat.color}`} delay={(idx % 3) * 70} key={cat.title}>
              <div className="ec-category-card__header">
                <span className="ec-category-card__tag">{cat.tag}</span>
                <h3>{cat.title}</h3>
              </div>
              <ul className="ec-category-card__list">
                {cat.items.map((item) => (
                  <li key={item}>
                    <span className="ec-category-card__dot" />
                    <strong>{item}</strong>
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>

        <div className="ec-learning-row">
          <Reveal className="ec-learning-box">
            <div className="ec-learning-box__header">
              <span className="ec-learning-box__pill">Holistic Growth</span>
              <h3>Learning Through Celebration</h3>
            </div>
            <div className="ec-learning-grid">
              {ec.learningPoints.map((point, idx) => (
                <div className="ec-learning-item" key={idx}>
                  <div className="ec-learning-item__check">
                    <Icon name="check" size={15} />
                  </div>
                  <p>{point}</p>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal className="ec-values-note" delay={90}>
            <div className="ec-values-note__inner">
              <span className="ec-values-note__sparkle" aria-hidden="true">
                <Sparkles size={20} color="#FFD166" />
              </span>
              <h4>Our Celebration Philosophy</h4>
              <p>{ec.valuesNote}</p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function ActivitiesSection() {
  const items = [
    ...c.activities.items,
    ...c.activities.items,
    ...c.activities.items,
    ...c.activities.items,
  ];

  return (
    <section className="activities" aria-label={c.activities.title}>
      <div className="activities__line" aria-hidden="true" />
      <div className="activities__track">
        {items.map((item, index) => {
          const conf = activityConfig[item] || { color: "yellow", icon: <span>✦</span> };
          return (
            <div className={`activity-item activity-item--${conf.color}`} key={`${item}-${index}`}>
              <div className="activity-item__pin" aria-hidden="true" />
              <div className="activity-item__badge">
                <div className="activity-item__icon">{conf.icon}</div>
                <span className="activity-item__title">{item}</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function EnquiryForm({ compact = false, onSubmittedChange }: { compact?: boolean; onSubmittedChange?: (submitted: boolean) => void }) {
  const [errors, setErrors] = useState<{ name?: string; phone?: string; email?: string; branch?: string; consent?: string }>({});
  const [success, setSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [refNo, setRefNo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const rawPhone = String(data.get("phone") || "");
    const phone = normalizePhone(rawPhone);
    const rawEmail = String(data.get("email") || "").trim();
    const email = normalizeEmail(rawEmail);
    const age = String(data.get("age") || "").trim();
    const branch = String(data.get("branch") || "").trim();
    const message = String(data.get("message") || "").trim();
    const consent = data.get("consent") === "on";

    const nextErrors: { name?: string; phone?: string; email?: string; branch?: string; consent?: string } = {};
    if (!name) nextErrors.name = c.common.requiredError;
    if (!isValidIndianMobile(phone)) {
      nextErrors.phone = "Enter a valid 10-digit mobile number starting with 6, 7, 8 or 9.";
    }
    if (email && (!email.includes("@") || !email.includes("."))) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (!branch) {
      nextErrors.branch = "Please select a branch.";
    }
    if (!consent) {
      nextErrors.consent = "Please tick the box to continue.";
    }

    setErrors(nextErrors);
    setSubmitError(null);

    if (Object.keys(nextErrors).length === 0) {
      setSubmitting(true);
      try {
        const saved = await addSubmission({
          type: "enquiry",
          name,
          email: email || undefined,
          phone,
          age,
          branch,
          message,
          consent: true,
          consentVersion: POLICY_LAST_UPDATED,
        });
        setRefNo(saved.referenceNo);
        setSuccess(true);
        if (onSubmittedChange) onSubmittedChange(true);
        form.reset();

        // After 6 seconds, smoothly return to original form
        setTimeout(() => {
          setSuccess(false);
          setRefNo(null);
          if (onSubmittedChange) onSubmittedChange(false);
        }, 6000);
      } catch (err) {
        console.error("Failed to save enquiry", err);
        setSubmitError("We couldn't send your form. Please try again or call/WhatsApp the branch");
        // Memory only: keep typed inputs in form (do NOT form.reset())
      } finally {
        setSubmitting(false);
      }
    }
  };

  return (
    <form className={`enquiry-form ${compact ? "enquiry-form--compact" : ""}`} onSubmit={submit} noValidate>
      <label>
        <span>{c.form.name}</span>
        <input name="name" placeholder={c.form.namePlaceholder} aria-invalid={!!errors.name} />
        {errors.name && <small className="error">{errors.name}</small>}
      </label>
      <label>
        <span>{c.form.phone}</span>
        <input
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          maxLength={10}
          placeholder={c.form.phonePlaceholder}
          aria-invalid={!!errors.phone}
        />
        {errors.phone && <small className="error">{errors.phone}</small>}
      </label>
      <label>
        <span>{c.form.email}</span>
        <input
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder={c.form.emailPlaceholder}
          aria-invalid={!!errors.email}
        />
        {errors.email && <small className="error">{errors.email}</small>}
      </label>
      {!compact && (
        <label>
          <span>{c.form.age}</span>
          <input name="age" placeholder={c.form.agePlaceholder} />
        </label>
      )}
      <label className={compact ? "" : "full"}>
        <span>{c.form.branch} *</span>
        <select name="branch" defaultValue="" aria-invalid={!!errors.branch}>
          <option value="" disabled>{c.form.selectBranch}</option>
          {c.branches.items.map((branch) => (
            <option key={branch.id} value={branch.id}>
              {branch.displayLabel}
            </option>
          ))}
        </select>
        {errors.branch && <small className="error">{errors.branch}</small>}
      </label>
      {!compact && (
        <label className="full">
          <span>{c.form.message}</span>
          <textarea name="message" placeholder={c.form.messagePlaceholder} rows={4} />
        </label>
      )}
      <div className="enquiry-consent-wrapper full">
        <label className="enquiry-consent-label">
          <input type="checkbox" name="consent" aria-invalid={!!errors.consent} />
          <span>
            I agree to the{" "}
            <a href="/privacy" target="_blank" rel="noopener noreferrer">
              Privacy Policy
            </a>{" "}
            and allow the school to contact me about my enquiry.
          </span>
        </label>
        {errors.consent && <small className="error" style={{ display: "block", marginTop: "4px" }}>{errors.consent}</small>}
      </div>

      <Button type="submit" disabled={submitting}>
        {submitting ? "Submitting..." : c.common.submit}
        <Icon name="arrow" />
      </Button>

      {submitError && (
        <div className="enquiry-error-fallback" role="alert" style={{ marginTop: "14px", padding: "12px 14px", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: "10px", color: "#991b1b" }}>
          <p style={{ margin: "0 0 10px 0", fontSize: "13px", fontWeight: 700 }}>{submitError}</p>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {c.branches.items.map((b) => (
              <div key={b.id} style={{ display: "flex", gap: "6px" }}>
                <a
                  href={formatTelLink(b.phones[0])}
                  className="button button--xs button--outline"
                  style={{ textDecoration: "none", fontSize: "12px", padding: "6px 10px" }}
                >
                  Call {b.shortName || b.displayLabel}
                </a>
                <a
                  href={formatBranchWhatsAppLink(b.whatsapp, b.id)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="button button--xs"
                  style={{ textDecoration: "none", fontSize: "12px", padding: "6px 10px", background: "#25D366", color: "#fff" }}
                >
                  WhatsApp {b.shortName || b.displayLabel}
                </a>
              </div>
            ))}
          </div>
        </div>
      )}

      {success && (
        <div className="success">
          <Icon name="check" />
          <span>
            {c.common.success} {refNo && <strong>(Ref: {refNo})</strong>}
          </span>
        </div>
      )}

      <p className="recaptcha-legal-text">
        This site is protected by reCAPTCHA and the Google{" "}
        <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
          Privacy Policy
        </a>{" "}
        and{" "}
        <a href="https://policies.google.com/terms" target="_blank" rel="noopener noreferrer">
          Terms of Service
        </a>{" "}
        apply.
      </p>
    </form>
  );
}

function JourneySection() {
  return (
    <section className="section section--sky journey">
      <Wave flip />
      <div className="shell">
        <Reveal><SectionTitle eyebrow={c.journey.eyebrow} title={c.journey.title} /></Reveal>
        <div className="journey__layout">
          <div className="journey__steps">
            {c.journey.steps.map((item, index) => (
              <Reveal className="journey-step" delay={index * 70} key={item.number}>
                <span>{item.number}</span><div><h3>{item.title}</h3><p>{item.text}</p><DemoTag /></div>
              </Reveal>
            ))}
          </div>
          <Reveal className="journey__form" delay={150}><EnquiryForm compact /></Reveal>
        </div>
      </div>
      <Wave />
    </section>
  );
}

// PERMANENT: Explicit school requirement. Kept permanently visible with placeholder feedback. DO NOT HIDE.
function TestimonialsSection() {
  if ((c.testimonials as any).show === false) {
    return null;
  }

  const [feedbacks, setFeedbacks] = useState<ParentFeedbackItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      try {
        const list = await listFeedback({ publishedOnly: true });
        if (isMounted) {
          setFeedbacks(list);
          setHasError(false);
          setLoading(false);
        }
      } catch (err) {
        console.error("Failed to load feedback", err);
        if (isMounted) {
          setHasError(true);
          setLoading(false);
        }
      }
    };

    load();
    const unsubscribe = subscribeToFeedbackUpdates(load);
    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  // Use Firestore feedbacks if available; otherwise use default content items
  const sourceItems: any[] = feedbacks.length > 0
    ? feedbacks
    : (c.testimonials as any).showQuotes === false
    ? []
    : (c.testimonials.items || []).map((it, idx) => ({
        id: `default-${idx}`,
        text: it.quote,
        feedbackText: it.quote,
        displayName: it.name,
        parentName: it.name,
        rating: 5,
        branch: idx % 2 === 0 ? "Bharti Vidyapeeth" : "Ambegaon",
      }));

  if (sourceItems.length === 0 && (!c.testimonials.videos || c.testimonials.videos.length === 0)) {
    return null;
  }

  // Repeat to guarantee enough cards to fill large screens with continuous looping
  const repeatCount = sourceItems.length > 0 ? Math.max(3, Math.ceil(12 / sourceItems.length)) : 0;
  const singleCycle = sourceItems.length > 0 ? Array.from({ length: repeatCount }, () => sourceItems).flat() : [];
  const marqueeItems = [...singleCycle, ...singleCycle];

  return (
    <section className="section testimonials" id="testimonials">
      <div className="shell">
        <Reveal>
          <SectionTitle
            eyebrow={c.testimonials.eyebrow}
            title={c.testimonials.title}
            text={c.testimonials.subtitle}
          />
        </Reveal>

        <div className="parent-videos-grid">
          {c.testimonials.videos.map((vid, idx) => (
            <Reveal className="parent-video-card" delay={idx * 100} key={vid.id}>
              <div className="parent-video-card__frame">
                {vid.ready && vid.videoSrc ? (
                  <>
                    {vid.poster && (
                      <div
                        className="parent-video-card__ambient"
                        style={{ backgroundImage: `url(${vid.poster})` }}
                        aria-hidden="true"
                      />
                    )}
                    <VideoPlayer
                      src={vid.videoSrc}
                      poster={vid.poster || undefined}
                      preload="metadata"
                      playsInline
                    />
                  </>
                ) : (
                  <div className="parent-video-slot-reserved">
                    <div className="parent-video-slot-reserved__bg" aria-hidden="true" />
                    <div className="parent-video-card__badge-overlay">
                      <span className="parent-video-pill parent-video-pill--upcoming">
                        <VideoIcon size={12} /> Story #{idx + 1} • In Production
                      </span>
                      <span className="parent-video-branch-pill">{vid.branch.replace(" Campus", "")}</span>
                    </div>
                    <div className="parent-video-slot-play-preview">
                      <div className="parent-video-slot-pulse-ring" />
                      <div className="parent-video-slot-icon">
                        <VideoIcon size={26} />
                      </div>
                    </div>
                    <h4 className="parent-video-slot-title">Parent Video Story</h4>
                    <p className="parent-video-slot-desc">
                      Capturing joyful feedback from our {vid.branch.replace(" Campus", "")} preschool family.
                    </p>
                    <span className="parent-video-slot-badge">Available Soon</span>
                  </div>
                )}
              </div>
              <div className="parent-video-card__body">
                <div className="parent-video-card__header">
                  <div className="parent-video-card__stars">★★★★★</div>
                  <span className="parent-video-card__rating">5.0</span>
                </div>
                <h3 className="parent-video-card__title">{vid.title}</h3>
                {vid.quote ? <p className="parent-video-card__quote">“{vid.quote}”</p> : null}
                <div className="parent-video-card__footer">
                  <div className="parent-video-card__author-wrap">
                    <div className="parent-video-card__avatar">
                      <UserIcon size={13} />
                    </div>
                    <span className="parent-video-card__author">{vid.parent}</span>
                  </div>
                  <span className="parent-video-card__branch">{vid.branch.replace(" Campus", "")}</span>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
      {sourceItems.length > 0 && (
        <div className="testimonials__window">
          <div className="testimonials__track">
            {marqueeItems.map((item, index) => (
              <article className="testimonial" key={`${item.id}-${index}`}>
                <div className="testimonial__stars">
                  {"★".repeat(item.rating || 5)}{"☆".repeat(Math.max(0, 5 - (item.rating || 5)))}
                </div>
                <blockquote>“{item.text || item.feedbackText}”</blockquote>
                <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                  <strong>{item.displayName || formatDisplayName(item.parentName || "", item.displayStyle)}</strong>
                  <span style={{ fontSize: "12px", color: "var(--muted)", fontWeight: 500 }}>
                    {item.classLabel || item.childClass ? `${item.classLabel || item.childClass} • ${item.branch}` : item.branch}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

function BranchCard({ branch, detailed = false }: { branch: (typeof c.branches.items)[number]; detailed?: boolean }) {
  const displayName = branch.displayLabel || branch.name;
  return (
    <Reveal className={`branch-card ${detailed ? "branch-card--detail" : ""}`}>
      {detailed && <BranchMapCard branch={branch} clickToOpen />}
      <div className="branch-card__pin"><GoogleMapsIcon size={22} /></div>
      <h3>{displayName}</h3>
      <p>{branch.address}</p>
      <div className="branch-card__phones">
        {branch.phones.map((phone) => (
          <a href={formatTelLink(phone)} key={phone} aria-label={`Call ${phone}`}>
            <Phone size={15} /> {phone}
          </a>
        ))}
      </div>
      <div className="branch-card__actions">
        <Button href={formatTelLink(branch.phones[0])} aria-label={`Call ${displayName}`}>
          <Phone size={16} /> {c.common.call}
        </Button>
        <Button
          href={formatBranchWhatsAppLink(branch.whatsapp, branch.shortName || branch.name)}
          target="_blank"
          rel="noopener noreferrer"
          className="button--whatsapp"
          aria-label={`Chat with ${displayName} on WhatsApp`}
        >
          <WhatsAppIcon size={16} color="#ffffff" /> WhatsApp
        </Button>
        <Button
          href={branch.mapLink}
          variant="outline"
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Get directions to ${displayName} on Google Maps`}
        >
          <GoogleMapsIcon size={16} /> {c.common.directions}
        </Button>
      </div>
    </Reveal>
  );
}

function BranchesSection({ preview = false }: { preview?: boolean }) {
  return (
    <section className="section section--cream branches">
      <div className="shell">
        <Reveal><SectionTitle eyebrow={c.branches.eyebrow} title={preview ? c.branches.previewTitle : c.branches.title} /></Reveal>
        <div className="branches__grid">{c.branches.items.map((branch) => <BranchCard branch={branch} detailed={!preview} key={branch.name} />)}</div>
      </div>
    </section>
  );
}

function HighlightsSection() {
  const hl = (c as any).highlights;
  if (!hl) return null;
  return (
    <section className="section highlights-section">
      <div className="shell">
        <Reveal><SectionTitle eyebrow={hl.eyebrow} title={hl.title} text={hl.intro} /></Reveal>
        <div className="highlights-grid">
          {hl.items.map((item: any, idx: number) => (
            <Reveal className="highlight-card" delay={idx * 75} key={item.title}>
              <div className="highlight-card__image">
                <img src={item.image} alt={item.alt || item.title} loading="lazy" />
                <span className="highlight-card__tag">{item.tag}</span>
              </div>
              <div className="highlight-card__body">
                <h3>{item.title}</h3>
                <p>{item.alt}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function HomePage({ openEnquiry }: { openEnquiry: () => void }) {
  return <>
    <Hero openEnquiry={openEnquiry} />
    <HighlightsSection />
    <NoticeBoardSection />
    <SpecialSection />
    <ValuesSection />
    <VideoSection />
    <ProgramsSection />
    <TeachingLearningSection />
    <VisionMission />
    <PromiseSection />
    <CountersSection />
    <FoundersSection />
    <ActivitiesSection />
    <JourneySection />
    <TestimonialsSection />
    <BranchesSection preview />
  </>;
}

function PageHero({ eyebrow, title, text, image, demo = false }: { eyebrow: string; title: string; text?: string; image?: string; demo?: boolean }) {
  return (
    <section className="page-hero">
      <div className="shape shape--star-one">★</div><div className="shape shape--cloud-two" />
      <div className="shell page-hero__grid">
        <Reveal className="page-hero__copy"><div className="hero__eyebrow">{eyebrow}{demo && <DemoTag />}</div><h1>{title}</h1>{text && <p>{text}</p>}</Reveal>
        {image && <Reveal className="page-hero__visual" delay={100}><Placeholder label={image} /></Reveal>}
      </div>
      <Wave />
    </section>
  );
}

function AboutHero() {
  return (
    <section className="about-hero">
      <div className="page-decor page-decor--balloon" />
      <div className="page-decor page-decor--star">★</div>
      <div className="page-decor page-decor--balloon-left" aria-hidden="true" />
      <div className="page-decor page-decor--star-left" aria-hidden="true">★</div>
      <div className="shell about-hero__grid">
        <Reveal className="about-hero__image" effect="left"><Placeholder label={c.about.image} /></Reveal>
        <Reveal className="about-hero__copy" effect="right" delay={100}>
          <div className="hero__eyebrow">{c.about.eyebrow}</div>
          <h1>{c.about.title}</h1>
          <p>{c.about.intro}</p>
        </Reveal>
      </div>
      <div className="about-timeline">
        <div className="shell"><span /><strong>{c.counters[0].prefix}{c.counters[0].value}</strong><i /><p>{c.counters[0].label}</p><span /></div>
      </div>
    </section>
  );
}

function ProgramsHero() {
  return (
    <section className="programs-hero">
      <div className="alphabet alphabet--a">A</div>
      <div className="alphabet alphabet--b">B</div>
      <div className="alphabet alphabet--c">C</div>
      <div className="alphabet alphabet--d">D</div>
      <div className="alphabet alphabet--e">E</div>
      <div className="alphabet alphabet--one">1</div>
      <div className="alphabet alphabet--two">2</div>
      <div className="alphabet alphabet--three">3</div>
      <div className="alphabet alphabet--four">4</div>
      <div className="alphabet alphabet--five">5</div>
      <div className="shell">
        <Reveal effect="bounce"><div className="hero__eyebrow">{c.programs.eyebrow}</div><h1>{c.programs.title}</h1><p>{c.programs.intro}</p></Reveal>
        <div className="program-bubbles">
          {c.programs.items.map((item, index) => <a href={`#program-${index}`} className={`program-bubble program-bubble--${item.color}`} key={item.name}>{item.name}</a>)}
        </div>
      </div>
      <div className="scallop-divider" />
    </section>
  );
}

function AboutPage() {
  return (
    <>
      <AboutHero />
      <section className="section story">
        <div className="shell story__grid">
          <Reveal>
            <h2>{c.about.exactIntro}</h2>
            <p>{c.about.story}</p>
          </Reveal>
          <Reveal delay={100}>
            <div className="story__badge">
              <strong>{c.counters[0].value}</strong>
              <span>{c.counters[0].label}</span>
            </div>
          </Reveal>
        </div>
        <div className="scallop-divider" />
      </section>
      <SpecialSection />
      <VisionMission />
      <ValuesSection />
      <PromiseSection />
    </>
  );
}

function TeacherGraphic() {
  return (
    <svg width="44" height="44" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Preschool Teacher Illustration">
      <defs>
        <linearGradient id="teacherBgGrad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF3C7" />
          <stop offset="100%" stopColor="#FDE68A" />
        </linearGradient>
        <linearGradient id="teacherHairGrad" x1="20" y1="10" x2="44" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#5D4037" />
          <stop offset="100%" stopColor="#3E2723" />
        </linearGradient>
        <linearGradient id="teacherBlazerGrad" x1="16" y1="42" x2="48" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0284C7" />
          <stop offset="100%" stopColor="#0369A1" />
        </linearGradient>
        <linearGradient id="teacherBookGrad" x1="22" y1="46" x2="42" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F43F5E" />
          <stop offset="100%" stopColor="#E11D48" />
        </linearGradient>
        <clipPath id="teacherAvatarClip">
          <circle cx="32" cy="32" r="30" />
        </clipPath>
      </defs>

      {/* Circular backdrop */}
      <circle cx="32" cy="32" r="30" fill="url(#teacherBgGrad)" />

      {/* Clipped character graphics */}
      <g clipPath="url(#teacherAvatarClip)">
        {/* Soft chalkboard / classroom background hint */}
        <rect x="8" y="10" width="48" height="18" rx="3" fill="#10B981" fillOpacity="0.22" />
        <line x1="14" y1="16" x2="22" y2="16" stroke="#047857" strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.4" />
        <line x1="14" y1="20" x2="19" y2="20" stroke="#047857" strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.4" />
        <circle cx="46" cy="18" r="2.5" fill="#F59E0B" fillOpacity="0.4" />

        {/* Back Hair Bun */}
        <circle cx="32" cy="13.5" r="7.5" fill="url(#teacherHairGrad)" />
        <ellipse cx="32" cy="13" rx="8" ry="4.5" fill="#4E342E" />
        {/* Hair Tie */}
        <ellipse cx="32" cy="17" rx="3.5" ry="1.5" fill="#F59E0B" />

        {/* Teacher Neck */}
        <rect x="29" y="35" width="6" height="8" rx="2" fill="#F6C8A4" />
        <ellipse cx="32" cy="37" rx="3" ry="1.2" fill="#E8B088" opacity="0.6" />

        {/* Teacher Shoulders / Blazer */}
        <path d="M 12 62 C 14 47 22 43 32 43 C 42 43 50 47 52 62 Z" fill="url(#teacherBlazerGrad)" />

        {/* Shirt Collar & Lanyard */}
        <polygon points="28.5,43 35.5,43 32,49" fill="#FFFFFF" />
        <polygon points="26.5,43 32,49 29,49" fill="#E2E8F0" />
        {/* School ID badge cord & tag */}
        <line x1="30" y1="43" x2="31.5" y2="48" stroke="#F59E0B" strokeWidth="1" strokeLinecap="round" />
        <line x1="34" y1="43" x2="32.5" y2="48" stroke="#F59E0B" strokeWidth="1" strokeLinecap="round" />
        <rect x="30.5" y="48" width="3" height="4" rx="0.8" fill="#F59E0B" />

        {/* Ears & Pearl Earrings */}
        <ellipse cx="20.5" cy="27" rx="2.5" ry="3" fill="#F6C8A4" />
        <ellipse cx="43.5" cy="27" rx="2.5" ry="3" fill="#F6C8A4" />
        <circle cx="20.5" cy="28" r="1.1" fill="#FFFFFF" />
        <circle cx="43.5" cy="28" r="1.1" fill="#FFFFFF" />

        {/* Face contour */}
        <ellipse cx="32" cy="27" rx="11" ry="12" fill="#FDDEC0" />

        {/* Hair - Frame & Bangs */}
        <path d="M 21 27 C 20.5 19 25 15 32 15 C 39 15 43.5 19 43 27 C 41 21 36 17 32 17 C 27 17 23 21 21 27 Z" fill="url(#teacherHairGrad)" />
        <path d="M 21 23 C 24 18 28 17 33 18 C 28 19 24 23 23 27 Z" fill="#4E342E" />
        <path d="M 43 23 C 40 18 36 17 31 18 C 36 19 40 23 41 27 Z" fill="#3E2723" />

        {/* Eyebrows */}
        <path d="M 24.5 22.2 Q 27.5 21 30 22.5" stroke="#3E2723" strokeWidth="1.2" strokeLinecap="round" fill="none" />
        <path d="M 34 22.5 Q 36.5 21 39.5 22.2" stroke="#3E2723" strokeWidth="1.2" strokeLinecap="round" fill="none" />

        {/* Realistic Eyes with friendly glint */}
        <ellipse cx="27.5" cy="25.8" rx="1.8" ry="2.2" fill="#261710" />
        <ellipse cx="36.5" cy="25.8" rx="1.8" ry="2.2" fill="#261710" />
        <circle cx="28.1" cy="25.2" r="0.75" fill="#FFFFFF" />
        <circle cx="37.1" cy="25.2" r="0.75" fill="#FFFFFF" />
        <circle cx="27.1" cy="26.8" r="0.4" fill="#FFFFFF" opacity="0.8" />
        <circle cx="36.1" cy="26.8" r="0.4" fill="#FFFFFF" opacity="0.8" />
        <path d="M 25.5 24 Q 27.5 23.2 29.5 24.5" stroke="#3E2723" strokeWidth="0.8" fill="none" />
        <path d="M 34.5 24.5 Q 36.5 23.2 38.5 24" stroke="#3E2723" strokeWidth="0.8" fill="none" />

        {/* Nose */}
        <path d="M 31.5 27.2 Q 32 29 32.8 29" stroke="#E09F75" strokeWidth="1.1" strokeLinecap="round" fill="none" />

        {/* Rosy Cheeks */}
        <ellipse cx="24.5" cy="29" rx="2.8" ry="1.5" fill="#FB7185" opacity="0.45" />
        <ellipse cx="39.5" cy="29" rx="2.8" ry="1.5" fill="#FB7185" opacity="0.45" />

        {/* Friendly smile */}
        <path d="M 28.5 31.2 Q 32 34.4 35.5 31.2" stroke="#BE123C" strokeWidth="1.4" strokeLinecap="round" fill="none" />
        <path d="M 29.2 31.5 Q 32 33.5 34.8 31.5 Z" fill="#FFFFFF" opacity="0.95" />

        {/* Teacher Glasses */}
        <rect x="23" y="23" width="8" height="6.2" rx="2.6" fill="rgba(255,255,255,0.22)" stroke="#DC2626" strokeWidth="1.3" />
        <rect x="33" y="23" width="8" height="6.2" rx="2.6" fill="rgba(255,255,255,0.22)" stroke="#DC2626" strokeWidth="1.3" />
        <path d="M 31 25.8 Q 32 24.8 33 25.8" stroke="#DC2626" strokeWidth="1.3" fill="none" />
        <line x1="23" y1="25.2" x2="20.5" y2="24.2" stroke="#DC2626" strokeWidth="1.3" strokeLinecap="round" />
        <line x1="41" y1="25.2" x2="43.5" y2="24.2" stroke="#DC2626" strokeWidth="1.3" strokeLinecap="round" />
        <line x1="24.5" y1="24.5" x2="27" y2="28" stroke="#FFFFFF" strokeWidth="0.8" strokeLinecap="round" opacity="0.75" />

        {/* Teacher Book / Lesson Planner held in front */}
        <path d="M 20 48 L 44 48 L 43 62 L 21 62 Z" fill="url(#teacherBookGrad)" stroke="#BE123C" strokeWidth="1" />
        <path d="M 22 49 L 31.5 49 L 31 61 L 22.5 61 Z" fill="#FFFFFF" />
        <path d="M 32.5 49 L 42 49 L 41.5 61 L 33 61 Z" fill="#FFFDF0" />
        <line x1="24" y1="52" x2="29.5" y2="52" stroke="#94A3B8" strokeWidth="0.8" strokeLinecap="round" />
        <line x1="24" y1="55" x2="28.5" y2="55" stroke="#94A3B8" strokeWidth="0.8" strokeLinecap="round" />
        <line x1="34.5" y1="52" x2="40" y2="52" stroke="#94A3B8" strokeWidth="0.8" strokeLinecap="round" />
        <line x1="34.5" y1="55" x2="39" y2="55" stroke="#94A3B8" strokeWidth="0.8" strokeLinecap="round" />
        {/* Ribbon bookmark */}
        <path d="M 32 49 L 32 55 L 31 53.5 L 30 55 L 30 49 Z" fill="#F59E0B" />

        {/* Hands holding the book sides */}
        <ellipse cx="19.5" cy="53" rx="2.8" ry="3.2" fill="#F6C8A4" />
        <ellipse cx="44.5" cy="53" rx="2.8" ry="3.2" fill="#F6C8A4" />
      </g>

      {/* Decorative Outer Ring */}
      <circle cx="32" cy="32" r="30" stroke="#FFFFFF" strokeWidth="2.5" fill="none" />
      <circle cx="32" cy="32" r="31.2" stroke="#FED7AA" strokeWidth="1" fill="none" />
    </svg>
  );
}

function KindnessStarGraphic() {
  return (
    <svg width="44" height="44" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Kindness Star">
      <defs>
        <linearGradient id="kindnessBgGrad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFBEB" />
          <stop offset="100%" stopColor="#FEF3C7" />
        </linearGradient>
        <linearGradient id="starGoldGrad" x1="16" y1="12" x2="48" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FCD34D" />
          <stop offset="50%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <linearGradient id="heartPinkGrad" x1="26" y1="26" x2="38" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FB7185" />
          <stop offset="100%" stopColor="#E11D48" />
        </linearGradient>
      </defs>

      {/* Outer Glow / Badge */}
      <circle cx="32" cy="32" r="30" fill="url(#kindnessBgGrad)" />
      <circle cx="32" cy="32" r="30" stroke="#FDE68A" strokeWidth="2.5" />

      {/* Ribbon Banner tails */}
      <path d="M 23 44 L 18 56 L 27 52 L 31 56 L 29 44 Z" fill="#E11D48" />
      <path d="M 41 44 L 46 56 L 37 52 L 33 56 L 35 44 Z" fill="#BE123C" />

      {/* Golden Star Base */}
      <polygon
        points="32,12 37.5,24 50,25.5 40.5,34.5 43,47 32,40.5 21,47 23.5,34.5 14,25.5 26.5,24"
        fill="url(#starGoldGrad)"
        stroke="#B45309"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />

      {/* Center Heart Emblem */}
      <circle cx="32" cy="31" r="7.5" fill="#FFFFFF" />
      <path
        d="M 32 35.5 C 32 35.5 27.5 32.5 27.5 29.5 C 27.5 28 28.7 27 30.2 27 C 31.2 27 31.8 27.5 32 28 C 32.2 27.5 32.8 27 33.8 27 C 35.3 27 36.5 28 36.5 29.5 C 36.5 32.5 32 35.5 32 35.5 Z"
        fill="url(#heartPinkGrad)"
      />

      {/* Sparkles */}
      <path d="M 17 17 L 18.5 20 L 21.5 21.5 L 18.5 23 L 17 26 L 15.5 23 L 12.5 21.5 L 15.5 20 Z" fill="#FBBF24" />
      <path d="M 47 16 L 48 18 L 50 19 L 48 20 L 47 22 L 46 20 L 44 19 L 46 18 Z" fill="#FBBF24" />
    </svg>
  );
}

function FacultyHero() {
  return (
    <section className="faculty-hero">
      <div className="page-decor page-decor--flower page-decor--flower-pink" aria-hidden="true">
        <svg width="34" height="34" viewBox="0 0 40 40" fill="none">
          <circle cx="20" cy="11" r="7" fill="#F43F5E" />
          <circle cx="29" cy="20" r="7" fill="#F43F5E" />
          <circle cx="20" cy="29" r="7" fill="#F43F5E" />
          <circle cx="11" cy="20" r="7" fill="#F43F5E" />
          <circle cx="20" cy="20" r="6" fill="#FDE047" />
        </svg>
      </div>
      <div className="page-decor page-decor--flower page-decor--flower-yellow" aria-hidden="true">
        <svg width="38" height="38" viewBox="0 0 40 40" fill="none">
          <circle cx="20" cy="11" r="7" fill="#FBBF24" />
          <circle cx="29" cy="20" r="7" fill="#FBBF24" />
          <circle cx="20" cy="29" r="7" fill="#FBBF24" />
          <circle cx="11" cy="20" r="7" fill="#FBBF24" />
          <circle cx="20" cy="20" r="6" fill="#EA580C" />
        </svg>
      </div>
      <div className="page-decor page-decor--flower page-decor--flower-purple" aria-hidden="true">
        <svg width="30" height="30" viewBox="0 0 40 40" fill="none">
          <circle cx="20" cy="11" r="7" fill="#A855F7" />
          <circle cx="29" cy="20" r="7" fill="#A855F7" />
          <circle cx="20" cy="29" r="7" fill="#A855F7" />
          <circle cx="11" cy="20" r="7" fill="#A855F7" />
          <circle cx="20" cy="20" r="6" fill="#FEF08A" />
        </svg>
      </div>
      <div className="page-decor page-decor--flower page-decor--flower-blue" aria-hidden="true">
        <svg width="32" height="32" viewBox="0 0 40 40" fill="none">
          <circle cx="20" cy="11" r="7" fill="#38BDF8" />
          <circle cx="29" cy="20" r="7" fill="#38BDF8" />
          <circle cx="20" cy="29" r="7" fill="#38BDF8" />
          <circle cx="11" cy="20" r="7" fill="#38BDF8" />
          <circle cx="20" cy="20" r="6" fill="#F59E0B" />
        </svg>
      </div>
      <div className="page-decor page-decor--flower page-decor--flower-orange" aria-hidden="true">
        <svg width="26" height="26" viewBox="0 0 40 40" fill="none">
          <circle cx="20" cy="11" r="7" fill="#FB923C" />
          <circle cx="29" cy="20" r="7" fill="#FB923C" />
          <circle cx="20" cy="29" r="7" fill="#FB923C" />
          <circle cx="11" cy="20" r="7" fill="#FB923C" />
          <circle cx="20" cy="20" r="5" fill="#FFFFFF" />
        </svg>
      </div>
      <div className="page-decor page-decor--flower page-decor--flower-green" aria-hidden="true">
        <svg width="28" height="28" viewBox="0 0 40 40" fill="none">
          <circle cx="20" cy="11" r="7" fill="#34D399" />
          <circle cx="29" cy="20" r="7" fill="#34D399" />
          <circle cx="20" cy="29" r="7" fill="#34D399" />
          <circle cx="11" cy="20" r="7" fill="#34D399" />
          <circle cx="20" cy="20" r="5.5" fill="#FDE047" />
        </svg>
      </div>
      <div className="page-decor page-decor--flower page-decor--flower-violet" aria-hidden="true">
        <svg width="34" height="34" viewBox="0 0 40 40" fill="none">
          <circle cx="20" cy="11" r="7" fill="#C084FC" />
          <circle cx="29" cy="20" r="7" fill="#C084FC" />
          <circle cx="20" cy="29" r="7" fill="#C084FC" />
          <circle cx="11" cy="20" r="7" fill="#C084FC" />
          <circle cx="20" cy="20" r="6" fill="#F43F5E" />
        </svg>
      </div>
      <div className="page-decor page-decor--flower page-decor--flower-coral" aria-hidden="true">
        <svg width="30" height="30" viewBox="0 0 40 40" fill="none">
          <circle cx="20" cy="11" r="7" fill="#FF6B6B" />
          <circle cx="29" cy="20" r="7" fill="#FF6B6B" />
          <circle cx="20" cy="29" r="7" fill="#FF6B6B" />
          <circle cx="11" cy="20" r="7" fill="#FF6B6B" />
          <circle cx="20" cy="20" r="5.5" fill="#FEF08A" />
        </svg>
      </div>
      <div className="shell faculty-hero__grid">
        <Reveal className="faculty-hero__copy" effect="left">
          <div className="faculty-hero__badge">
            <span className="pulse" />
            <span>{c.faculty.eyebrow}</span>
          </div>
          <h1>{c.faculty.title}</h1>
          <p>{c.faculty.intro}</p>
          {(c.faculty as any).showStats !== false && (
            <div className="faculty-hero__stats">
              <div className="faculty-stat-pill">
                <strong>25+</strong>
                <span>Loving Teachers</span>
              </div>
              <div className="faculty-stat-pill">
                <strong>100%</strong>
                <span>Child-First Care</span>
              </div>
            </div>
          )}
        </Reveal>

        <Reveal className="faculty-hero__visual" effect="right" delay={120}>
          <div className="faculty-hero__frame">
            <Placeholder label="https://res.cloudinary.com/oct7smbk/image/upload/v1796230903/mwjalaogswb5lp80pzhf.webp" alt="Preschool teachers and children celebrating Dahi Handi together" />
            <div className="faculty-floating-card faculty-floating-card--top">
              <span className="faculty-floating-card__icon">
                <TeacherGraphic />
              </span>
              <div>
                <strong>Caring Mentors</strong>
              </div>
            </div>
            <div className="faculty-floating-card faculty-floating-card--bottom">
              <span className="faculty-floating-card__icon">
                <KindnessStarGraphic />
              </span>
              <div>
                <strong>Values & Kindness</strong>
                <small>Every Single Day</small>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
      <Wave />
    </section>
  );
}

function FacultyPage({ openEnquiry }: { openEnquiry: () => void }) {
  const f = c.faculty;
  return (
    <>
      <FacultyHero />
      <section className="section faculty-section">
        <div className="shell">
          {/* Leadership & Founders Message */}
          <Reveal>
            <SectionTitle eyebrow="Guiding Lights" title={f.leadershipTitle} />
          </Reveal>

          <div className="faculty-leadership-grid">
            {f.leadership.map((leader, idx) => (
              <Reveal className="faculty-leader-card" delay={idx * 80} key={leader.name}>
                <div className="faculty-leader-card__image">
                  <Placeholder label={leader.image} />
                </div>
                <div className="faculty-leader-card__content">
                  <span className="faculty-role-badge">{leader.role}</span>
                  <h3>{leader.name}</h3>
                  {(leader as any).showQualifications !== false && leader.qualifications && (
                    <small className="faculty-qualifications">{leader.qualifications}</small>
                  )}
                  {(leader as any).showMessage !== false && leader.message && (
                    <blockquote className="faculty-quote">
                      “{leader.message}”
                    </blockquote>
                  )}
                </div>
              </Reveal>
            ))}
          </div>

          {/* Teaching Team Section (Hidden when showMembers: false until real teacher profiles arrive) */}
          {(f as any).showMembers !== false && (
            <div className="faculty-team-intro">
              <Reveal>
                <SectionTitle eyebrow="Our Champions in the Classroom" title="Classroom Facilitators & Mentors" text={f.teamIntro} />
              </Reveal>

              <div className="faculty-members-grid">
                {f.members.map((member, idx) => (
                  <Reveal className="faculty-member-card" delay={idx * 70} key={member.name}>
                    <div className="faculty-member-card__image">
                      <Placeholder label={member.image} compact alt={`${member.name} - ${member.role}`} />
                    </div>
                    <div className="faculty-member-card__body">
                      <span className="faculty-member-card__role">{member.role}</span>
                      <h3>{member.name}</h3>
                      <p className="faculty-member-card__exp">{member.experience}</p>
                      <p className="faculty-member-card__msg">“{member.message}”</p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          )}

          {/* Teacher Values Pillars */}
          <Reveal className="faculty-pillars-box" delay={100}>
            <div className="faculty-pillars-header">
              <span className="admissions-pill">Our Core Commitment</span>
              <h2>{f.valuesPillarsTitle}</h2>
            </div>
            <div className="faculty-pillars-grid">
              {f.valuesPillars.map((pillar, idx) => (
                <div className="faculty-pillar-item" key={idx}>
                  <div className="faculty-pillar-item__icon">
                    <Icon name={idx % 2 === 0 ? "heart" : "star"} />
                  </div>
                  <h4>{pillar.title}</h4>
                  <p>{pillar.desc}</p>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal className="faculty-cta-card" delay={120}>
            <div className="faculty-cta-card__inner">
              <h3>Come Meet Our Caring Faculty</h3>
              <p>Schedule a campus tour to experience our warm learning atmosphere and talk to our teachers in person.</p>
              <Button onClick={openEnquiry}>{c.brand.enquire}<Icon name="arrow" /></Button>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}

function AdmissionHero() {
  return (
    <section className="admission-hero">
      <div className="page-decor page-decor--pencil" aria-hidden="true">
        <span className="page-decor--pencil-lead" />
      </div>
      <div className="page-decor page-decor--eraser" aria-hidden="true" />
      <div className="page-decor page-decor--sharpener" aria-hidden="true" />
      <div className="page-decor page-decor--pen" aria-hidden="true" />
      <div className="page-decor page-decor--scale" aria-hidden="true" />
      <div className="page-decor page-decor--rounder" aria-hidden="true">
        <svg width="68" height="96" viewBox="0 0 68 96" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Top Knob */}
          <rect x="31" y="2" width="6" height="12" rx="3" fill="#e11d48" />
          {/* Central Hinge Circle */}
          <circle cx="34" cy="18" r="7" fill="#64748b" />
          <circle cx="34" cy="18" r="3.5" fill="#f8fafc" />
          {/* Left Leg: Metal Needle Arm */}
          <line x1="32" y1="20" x2="14" y2="84" stroke="#94a3b8" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="14" y1="84" x2="10" y2="95" stroke="#334155" strokeWidth="2.5" strokeLinecap="round" />
          {/* Right Leg: Compass Arm */}
          <line x1="36" y1="20" x2="52" y2="60" stroke="#94a3b8" strokeWidth="5.5" strokeLinecap="round" />
          {/* Clamp */}
          <rect x="46" y="56" width="12" height="7" rx="2" fill="#475569" transform="rotate(22 46 56)" />
          {/* Fitted Pencil */}
          <line x1="50" y1="46" x2="61" y2="82" stroke="#f59e0b" strokeWidth="6" strokeLinecap="round" />
          {/* Pencil Sharpened Tip */}
          <polygon points="58,82 64,84 62,94" fill="#fed7aa" />
          <polygon points="61,90 63,91 62,94" fill="#0f172a" />
        </svg>
      </div>
      <div className="shell">
        <Reveal effect="zoom">
          <span className="admission-hero__badge">{c.brand.admissions}</span>
          <div className="hero__eyebrow">{c.admission.eyebrow}</div>
          <h1>{c.admission.title}</h1>
          <p>{c.admission.intro}</p>
        </Reveal>
        <div className="hero-progress">
          {c.journey.steps.map((step, index) => (
            <Reveal effect="bounce" delay={index * 80} key={step.number}>
              <span>{step.number}</span>
              <strong>{step.title}</strong>
            </Reveal>
          ))}
        </div>
      </div>
      <div className="zigzag-divider" />
    </section>
  );
}

function AdmissionPage() {
  const [openFaq, setOpenFaq] = useState(0);
  return <>
    <AdmissionHero />
    <section className="section admission">
      <div className="shell">
        <Reveal className="admission__banner">
          <div className="admission__banner-badge">
            <span className="pulse" />
            <span>{c.brand.admissions}</span>
          </div>
          <h2>{c.admission.year}</h2>
          <p className="admission__banner-subtitle">
            Enrolment open for Play Group, Nursery, Junior KG &amp; Senior KG
          </p>
          <div className="admission__banner-tags">
            <span className="admission__banner-tag">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m12 2 3 6 7 .9-5 4.8 1.3 6.8L12 17.3l-6.3 3.2L7 13.7 2 8.9 9 8Z" /></svg>
              Play-Based Learning
            </span>
            <span className="admission__banner-tag">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
              Child-Safe Campuses
            </span>
            <span className="admission__banner-tag">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z" /></svg>
              Loving Educators
            </span>
          </div>
          <div className="admission__welcome-photo">
            <img src="https://res.cloudinary.com/oct7smbk/image/upload/v1796230914/rksivrndly0z8hfco0zi.webp" alt="Happy preschool student holding First Day of School frame at Genius Champ's" loading="lazy" />
          </div>
        </Reveal>
        <Reveal><SectionTitle title={c.admission.processTitle} /></Reveal>
        <div className="admission__steps">{c.journey.steps.map((step, index) => <Reveal className="admission-step" delay={index * 70} key={step.number}><span>{step.number}</span><h3>{step.title}</h3><p>{step.text}</p></Reveal>)}</div>
        <div className="admission__info">
          <Reveal className="info-card"><h2>{c.admission.criteriaTitle}</h2>{c.programs.items.map((program) => <div className="criteria-row" key={program.name}><strong>{program.name}</strong><span>{program.age}</span></div>)}</Reveal>
          <Reveal className="info-card" delay={90}><h2>{c.admission.documentsTitle}</h2><ul>{c.admission.documents.map((item) => <li key={item}><Icon name="check" />{item}</li>)}</ul></Reveal>
        </div>
        <Reveal className="fees-card"><div><span>{c.admission.feesTitle}</span><h2>{c.admission.fees}</h2></div><Icon name="phone" size={34} /></Reveal>
        <Reveal><SectionTitle title={c.admission.faqTitle} /></Reveal>
        <Reveal className="admission-application-section" id="apply">
          <SectionTitle eyebrow="Online Registration" title="Online Admission Application" text="Please complete the official application form below. All fields mirror our school's paper admission form." />
          <AdmissionApplicationForm />
        </Reveal>
      </div>
    </section>
  </>;
}

function GalleryPage() {
  const [filter, setFilter] = useState("All");
  const [galleryItems, setGalleryItems] = useState<GalleryMergedItem[]>([]);
  const [lightboxItem, setLightboxItem] = useState<GalleryMergedItem | null>(null);

  useEffect(() => {
    let active = true;
    let createdUrls: string[] = [];

    const load = async () => {
      try {
        const items = await getAllGalleryItems();
        if (!active) return;
        createdUrls.forEach((u) => {
          if (u.startsWith("blob:")) URL.revokeObjectURL(u);
        });
        createdUrls = items.map((i) => i.src).filter((u) => u.startsWith("blob:"));
        setGalleryItems(items);
      } catch (err) {
        console.error("Failed to load gallery items", err);
      }
    };

    load();
    const unsubscribe = subscribeToMediaUpdates(load);
    return () => {
      active = false;
      unsubscribe();
      createdUrls.forEach((u) => {
        if (u.startsWith("blob:")) URL.revokeObjectURL(u);
      });
    };
  }, []);

  // Derive unique event categories from live gallery items
  const eventCategories = Array.from(new Set(galleryItems.map((m) => m.event)));
  const filterCategories = ["All", ...eventCategories];

  const filteredMedia = filter === "All"
    ? galleryItems
    : galleryItems.filter((item) => item.event === filter);

  return (
    <>
      <EventsCelebrationsSection />
      <section className="gallery-hero" id="photo-gallery">
        <div className="shell">
          <Reveal effect="zoom">
            <div className="section-title section-title--center">
              {c.gallery.eyebrow && <div className="eyebrow"><span /><b>{c.gallery.eyebrow}</b><span /></div>}
              <h1>{c.gallery.title}</h1>
              {c.gallery.intro && <p>{c.gallery.intro}</p>}
            </div>
          </Reveal>
          <div className="filters">
            {filterCategories.map((category) => (
              <button
                className={filter === category ? "active" : ""}
                onClick={() => setFilter(category)}
                key={category}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="gallery-section">
        <div className="shell">
          <div className="gallery-grid">
            {filteredMedia.map((item, index) => (
              <Reveal
                className={`gallery-item gallery-item--${index % 4}`}
                delay={(index % 4) * 50}
                key={item.id}
              >
                <button
                  onClick={() => setLightboxItem(item)}
                  className="gallery-item__trigger"
                  aria-label={item.caption}
                >
                  <div className="gallery-item__media-wrap">
                    <img
                      src={item.poster || item.src}
                      alt={item.alt}
                      loading="lazy"
                      className="gallery-item__img"
                    />
                    {item.type === "video" && (
                      <span className="gallery-item__play-badge" aria-hidden="true">
                        <Icon name="play" size={20} />
                      </span>
                    )}
                  </div>
                  <span className="gallery-item__tag">{item.event}</span>
                  <div className="gallery-item__caption-overlay">
                    <strong>{item.caption}</strong>
                  </div>
                </button>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {lightboxItem && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          onClick={(e) => e.target === e.currentTarget && setLightboxItem(null)}
        >
          {(lightboxItem.type !== "video" || !!lightboxItem.embedUrl) && (
            <button
              className="lightbox__close"
              onClick={() => setLightboxItem(null)}
              aria-label={c.common.close}
            >
              <Icon name="close" />
            </button>
          )}
          <div className="lightbox__card">
            {lightboxItem.embedUrl && !/\.(mp4|webm)(\?|$)/i.test(lightboxItem.embedUrl) ? (
              <div style={{ position: "relative", width: "100%", paddingBottom: "56.25%", height: 0, borderRadius: "16px", overflow: "hidden", background: "#000" }}>
                <iframe
                  src={lightboxItem.embedUrl}
                  title={lightboxItem.caption}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", border: 0 }}
                />
              </div>
            ) : lightboxItem.type === "video" ? (
              <VideoPlayer
                src={lightboxItem.src}
                poster={lightboxItem.poster || undefined}
                autoPlay
                preload="metadata"
                playsInline
                isPopup
                onClose={() => setLightboxItem(null)}
              />
            ) : (
              <img
                src={lightboxItem.src}
                alt={lightboxItem.alt}
                className="lightbox__img"
              />
            )}
            <div className="lightbox__info">
              <span className="lightbox__event">{lightboxItem.event}</span>
              <h3>{lightboxItem.caption}</h3>
              <p>{lightboxItem.alt}</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function ContactPage({ activeBranch = 0, setActiveBranch }: { activeBranch?: number; setActiveBranch?: (idx: number) => void }) {
  const [localActive, setLocalActive] = useState(activeBranch);
  const [isEnquirySuccess, setIsEnquirySuccess] = useState(false);
  const currentActive = setActiveBranch ? activeBranch : localActive;
  const handleSelect = (idx: number) => {
    setLocalActive(idx);
    if (setActiveBranch) setActiveBranch(idx);
  };
  const branch = c.branches.items[currentActive] || c.branches.items[0];

  return (
    <>
      <section className={`contact-hero ${isEnquirySuccess ? "contact-hero--expanded" : ""}`}>
        <div className="contact-hero__shape" />
        <div className="shell contact-hero__grid">
          <Reveal effect="left">
            <div className="hero__eyebrow">{c.contact.eyebrow}</div>
            <h1>{c.contact.title}</h1>
            <p>{c.contact.intro}</p>
          </Reveal>
          <Reveal className="contact-form-card contact-form-card--overlap" effect="right" delay={100}>
            <SectionTitle title={c.contact.formTitle} align="left" />
            <EnquiryForm onSubmittedChange={setIsEnquirySuccess} />
          </Reveal>
        </div>
      </section>

      <section className="contact-branches-section">
        <div className="shell">
          <Reveal className="branches-page__heading" effect="left">
            <div className="hero__eyebrow">{c.branches.eyebrow}</div>
            <h2 style={{ fontFamily: "var(--heading)", fontSize: "clamp(28px, 4vw, 42px)", fontWeight: 800, color: "var(--navy)", margin: "8px 0 20px", textAlign: "center" }}>
              {c.branches.title}
            </h2>
          </Reveal>

          <div className="branch-tabs">
            {c.branches.items.map((item, index) => (
              <button
                className={currentActive === index ? "active" : ""}
                onClick={() => handleSelect(index)}
                key={item.id || item.name}
                type="button"
              >
                <span>{index + 1}</span>
                {item.displayLabel || item.name}
              </button>
            ))}
          </div>

          <div className="branch-tab-panel" key={branch.id || branch.name}>
            <div className="branch-tab-panel__map">
              <BranchMapCard branch={branch} clickToOpen={true} />
            </div>
            <div className="branch-tab-panel__details">
              <div className="branch-card__pin-row">
                <div className="branch-card__pin"><GoogleMapsIcon size={24} /></div>
                <a
                  href={branch.mapLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="branch-map-open-pill"
                  aria-label={`Open ${branch.displayLabel || branch.name} in Google Maps`}
                  title="Open location in Google Maps"
                >
                  <GoogleMapsIcon size={16} />
                  <span>Open in Google Maps</span>
                  <ExternalLink size={13} />
                </a>
              </div>
              <h2>{branch.displayLabel || branch.name}</h2>
              <p>{branch.address}</p>
              <div className="branch-card__phones">
                {branch.phones.map((phone) => (
                  <a href={formatTelLink(phone)} key={phone} aria-label={`Call ${phone}`}>
                    <Phone size={16} /> {phone}
                  </a>
                ))}
              </div>
              <div className="branch-card__actions">
                <Button href={formatTelLink(branch.phones[0])} aria-label={`Call ${branch.displayLabel || branch.name}`}>
                  <Phone size={16} /> {c.common.call}
                </Button>
                <Button
                  href={formatBranchWhatsAppLink(branch.whatsapp, branch.shortName || branch.name)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="button--whatsapp"
                  aria-label={`Chat with ${branch.displayLabel || branch.name} on WhatsApp`}
                >
                  <WhatsAppIcon size={18} color="#ffffff" /> WhatsApp
                </Button>
                <Button
                  href={branch.mapLink}
                  variant="outline"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Get directions to ${branch.displayLabel || branch.name} on Google Maps`}
                >
                  <GoogleMapsIcon size={18} /> {c.common.directions}
                </Button>
              </div>
            </div>
          </div>

          <div className="contact-general-wrap" style={{ position: "relative", zIndex: 2, marginTop: "44px" }}>
            <a
              className="contact-general-card"
              href={`mailto:${c.contact.email}`}
              aria-label={`Send email to ${c.contact.email}`}
              title={`Send email to ${c.contact.email}`}
            >
              <div className="contact-general-icon">
                <Mail size={22} />
              </div>
              <div className="contact-general-text">
                <span className="contact-general-label">Official Email Support</span>
                <strong className="contact-general-email">{c.contact.email}</strong>
              </div>
            </a>
          </div>
        </div>
      </section>
    </>
  );
}

function PrivacyPolicyPage() {
  const p = (c as any).privacy;
  return (
    <>
      <section className="page-hero page-hero--about">
        <div className="shell page-hero__inner">
          <span className="page-hero__pill">{p.eyebrow}</span>
          <h1 className="page-hero__title">{p.title}</h1>
          <p className="page-hero__desc">Last updated: {p.lastUpdated}</p>
        </div>
        <Wave />
      </section>

      <section className="section privacy-policy-section">
        <div className="shell" style={{ maxWidth: "860px", margin: "0 auto" }}>
          <div className="privacy-policy-card">
            {p.sections.map((sec: any, idx: number) => (
              <div key={idx} className="privacy-policy-block">
                <h2>{sec.title}</h2>
                {sec.items.map((item: string, i: number) => {
                  if (item.includes("reCAPTCHA and the Google")) {
                    return (
                      <p key={i}>
                        This site is protected by reCAPTCHA and the Google{" "}
                        <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
                          Privacy Policy
                        </a>{" "}
                        and{" "}
                        <a href="https://policies.google.com/terms" target="_blank" rel="noopener noreferrer">
                          Terms of Service
                        </a>{" "}
                        apply.
                      </p>
                    );
                  }
                  return <p key={i}>{item}</p>;
                })}
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

function NotFoundPage() {
  return (
    <>
      <section className="page-hero page-hero--about">
        <div className="shell page-hero__inner">
          <span className="page-hero__pill">Page Not Found</span>
          <h1 className="page-hero__title">404 - Not Found</h1>
          <p className="page-hero__desc">We could not find the page you were looking for.</p>
        </div>
        <Wave />
      </section>

      <section className="section" style={{ padding: "60px 0 90px" }}>
        <div className="shell" style={{ maxWidth: "680px", margin: "0 auto", textAlign: "center" }}>
          <div className="privacy-policy-card" style={{ padding: "48px 32px" }}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                width: "64px",
                height: "64px",
                borderRadius: "50%",
                background: "#fef2f2",
                color: "var(--coral)",
                margin: "0 auto 20px",
              }}
            >
              <AlertCircle size={32} />
            </div>
            <h2 style={{ fontSize: "24px", fontWeight: 700, color: "var(--navy)", marginBottom: "12px" }}>
              Page not found
            </h2>
            <p
              style={{
                fontSize: "15px",
                color: "var(--muted)",
                lineHeight: 1.6,
                maxWidth: "460px",
                margin: "0 auto 28px",
              }}
            >
              The address you entered might be broken or the page might have been removed. You can return to our homepage or get in touch with our team.
            </p>
            <div style={{ display: "flex", justifyContent: "center", gap: "12px", flexWrap: "wrap" }}>
              <Button variant="primary" onClick={() => navigate("/")}>
                Back to Home
              </Button>
              <Button variant="outline" onClick={() => navigate("/contact")}>
                Contact & Branches
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <Wave flip />
      <div className="shell footer__grid">
        {/* Column 1: Brand & Identity */}
        <div className="footer__brand">
          <div className="footer__brand-header">
            <SchoolLogo dark />
            <div>
              <span className="footer__org">{c.brand.organization}</span>
              <h2>{c.brand.name}</h2>
            </div>
          </div>
          <p className="footer__tagline">
            <Sparkles size={14} color="#FFD166" style={{ flexShrink: 0 }} />
            <span>{c.brand.tagline}</span>
          </p>
          <p className="footer__desc">{c.footer.description}</p>
          <div className="footer__badge-row">
            <span className="footer__badge">
              <GraduationCap size={13} />
              <span>Playgroup to UKG</span>
            </span>
            <span className="footer__badge">
              <MapPin size={13} />
              <span>2 Pune Campuses</span>
            </span>
          </div>
        </div>

        {/* Column 2: Quick Links & Portals */}
        <div className="footer__links-col">
          <h3>{c.footer.quickLinks}</h3>
          <div className="footer__links-grid">
            {c.navigation.map((item) => (
              <button key={item.key} onClick={() => navigate(item.path)} className="footer__nav-link">
                <span className="footer__nav-arrow">›</span>
                {item.label}
              </button>
            ))}
            <button onClick={() => navigate("/privacy")} className="footer__nav-link">
              <span className="footer__nav-arrow">›</span>
              Privacy Policy
            </button>
          </div>
          <div className="footer__auth-box">
            <span className="footer__auth-title">Staff Portal</span>
            <div className="footer__auth-buttons">
              <button onClick={() => navigate("/login")} className="footer__auth-btn">
                <Lock size={14} />
                <span>Staff Login</span>
              </button>
            </div>
          </div>
        </div>

        {/* Column 3: Campuses */}
        <div className="footer__addresses">
          <h3>{c.footer.visitUs}</h3>
          <div className="footer__branches-list">
            {c.branches.items.map((branch) => (
              <div key={branch.id || branch.name} className="footer-branch-card">
                <div className="footer-branch-card__top">
                  <strong>{branch.displayLabel || branch.name}</strong>
                  <a
                    href={branch.mapLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="footer-directions-link"
                    aria-label={`Get directions to ${branch.displayLabel || branch.name} on Google Maps`}
                  >
                    <GoogleMapsIcon size={12} /> Directions
                  </a>
                </div>
                <p>{branch.address}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Column 4: Contact & Socials */}
        <div className="footer__contact-col">
          <h3>{c.footer.callUs}</h3>
          <div className="footer__phones">
            {c.branches.phones.map((phone) => (
              <a
                href={formatTelLink(phone)}
                key={phone}
                className="footer__phone-link"
                aria-label={`Call ${phone}`}
              >
                <div className="footer__phone-icon">
                  <Phone size={14} />
                </div>
                <span>{phone}</span>
              </a>
            ))}
          </div>

          <div className="footer__contact-actions">
            <a
              href={`mailto:${c.contact.email}`}
              className="footer__email-link"
              aria-label={`Send email to ${c.contact.email}`}
              title={`Send email to ${c.contact.email}`}
            >
              <div className="footer__email-icon">
                <Mail size={13} />
              </div>
              <span className="footer__email-text">{c.contact.email}</span>
            </a>

            <a
              href={formatBranchWhatsAppLink(c.branches.mainWhatsapp, "Bharti Vidyapeeth")}
              target="_blank"
              rel="noopener noreferrer"
              className="footer__wa-btn"
              aria-label="Chat with Genius Champ's Pre-School on WhatsApp"
            >
              <WhatsAppIcon size={18} color="#ffffff" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>
      </div>

      <div className="footer__bottom shell">
        <span>
          © {new Date().getFullYear()} {c.brand.name}. All rights reserved. •{" "}
          <button onClick={() => navigate("/privacy")} className="footer-inline-link">
            Privacy Policy
          </button>
        </span>
        <span>{c.footer.madeWith}</span>
      </div>
      <div className="shell footer__legal">
        <p className="recaptcha-legal-text recaptcha-legal-text--footer">
          This site is protected by reCAPTCHA and the Google{" "}
          <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
            Privacy Policy
          </a>{" "}
          and{" "}
          <a href="https://policies.google.com/terms" target="_blank" rel="noopener noreferrer">
            Terms of Service
          </a>{" "}
          apply.
        </p>
      </div>
    </footer>
  );
}

function EnquiryModal({ close }: { close: () => void }) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close]);
  return (
    <div className="modal" role="dialog" aria-modal="true" onMouseDown={(event) => event.target === event.currentTarget && close()}>
      <div className="modal__card">
        <button className="modal__close" onClick={close} aria-label={c.common.close}><Icon name="close" /></button>
        <div className="modal__header"><SchoolLogo /><div><span>{c.brand.tagline}</span><h2>{c.brand.enquire}</h2></div></div>
        <EnquiryForm />
      </div>
    </div>
  );
}

function App() {
  const [path, setPath] = useState(window.location.pathname);
  const [modal, setModal] = useState(false);
  const [selectedBranchIndex, setSelectedBranchIndex] = useState(0);
  useEffect(() => {
    const update = () => setPath(window.location.pathname);
    window.addEventListener("popstate", update);
    return () => window.removeEventListener("popstate", update);
  }, []);
  useEffect(() => {
    // Pause CSS animations when browser tab is hidden to preserve battery & CPU
    const onVisibility = () => {
      if (document.hidden) {
        document.body.classList.add("tab-hidden");
      } else {
        document.body.classList.remove("tab-hidden");
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);
  const isPrivacy = path === "/privacy";
  const knownNav = c.navigation.find((item) => item.path === path);
  const isKnownPublic = Boolean(knownNav);
  const isPortalRoute =
    path === "/login" ||
    path === "/signup" ||
    path === "/parent" ||
    path === "/admin" ||
    path === "/admin/login" ||
    path === "/admin/signup";

  const isNotFound = !isKnownPublic && !isPrivacy && !isPortalRoute;
  const page = (knownNav?.key || "home") as PageKey;

  usePageMeta(
    isNotFound
      ? PAGE_META.notFound
      : isPrivacy
      ? PAGE_META.privacy
      : (PAGE_META[page] || PAGE_META.home)
  );
  const pages: Record<PageKey, ReactNode> = {
    home: <HomePage openEnquiry={() => setModal(true)} />,
    about: <AboutPage />,
    programs: (
      <>
        <ProgramsHero />
        <TeachingLearningSection />
        <ActivityGridSection />
        <ProgramsSection detailed />
      </>
    ),
    faculty: <FacultyPage openEnquiry={() => setModal(true)} />,
    admission: <AdmissionPage />,
    gallery: <GalleryPage />,
    contact: <ContactPage activeBranch={selectedBranchIndex} setActiveBranch={setSelectedBranchIndex} />,
  };

  // Legacy portal routes & redirections
  if (path === "/parent") {
    navigate("/admission");
    return null;
  }
  if (path === "/admin/login") {
    navigate("/login");
    return null;
  }
  if (path === "/admin/signup") {
    navigate("/signup");
    return null;
  }
  if (path === "/login") {
    return (
      <Suspense fallback={<PortalLoadingFallback />}>
        <AdminLoginPage />
      </Suspense>
    );
  }
  if (path === "/signup") {
    return (
      <Suspense fallback={<PortalLoadingFallback />}>
        <AdminSignupPage />
      </Suspense>
    );
  }
  if (path === "/admin") {
    return (
      <Suspense fallback={<PortalLoadingFallback />}>
        <AdminPage />
      </Suspense>
    );
  }
  if (path === "/privacy") {
    return (
      <div className="app">
        <Header page="about" openEnquiry={() => setModal(true)} />
        <main>
          <PrivacyPolicyPage />
        </main>
        <Footer />
        {modal && <EnquiryModal close={() => setModal(false)} />}
      </div>
    );
  }
  if (isNotFound) {
    return (
      <div className="app">
        <Header page="home" openEnquiry={() => setModal(true)} />
        <main>
          <NotFoundPage />
        </main>
        <Footer />
        {modal && <EnquiryModal close={() => setModal(false)} />}
      </div>
    );
  }

  return (
    <div className="app">
      <Header page={page} openEnquiry={() => setModal(true)} />
      <main>{pages[page]}</main>
      <Footer />
      {(() => {
        const branchForWa = path === "/contact"
          ? c.branches.items[selectedBranchIndex] || c.branches.items[0]
          : c.branches.items[0];
        const waLink = formatBranchWhatsAppLink(
          branchForWa.whatsapp,
          branchForWa.shortName || branchForWa.name
        );
        const waLabel = path === "/contact"
          ? `Chat with ${branchForWa.name} on WhatsApp`
          : "Chat with Genius Champ's Pre-School on WhatsApp";

        return (
          <a
            className="whatsapp-float"
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={waLabel}
            title={waLabel}
          >
            <WhatsAppIcon size={30} color="#ffffff" />
          </a>
        );
      })()}
      {modal && <EnquiryModal close={() => setModal(false)} />}
    </div>
  );
}

export default App;
