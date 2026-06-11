import { useState, useEffect, useRef } from "react";
import nedLogo from "../public/NED.webp";
import piaLogo from "../public/PIA.png";
import SeoHead from "./seo/SeoHead.jsx";
import { SEO } from "./seo/config.js";

// ── THEME ──────────────────────────────────────────────────────
const T = {
  bg:        "#0A0A0A",
  surface:   "#111111",
  surface2:  "#1A1A1A",
  border:    "#242424",
  borderHi:  "#383838",
  text:      "#F0F0F0",
  muted:     "#707070",
  subtle:    "#404040",
  accent:    "#E8E8E8",   // white-ish for contrast
  white:     "#FFFFFF",
};

const PORTRAIT_URL = "/Salwa.jpeg";

const GRAIN_BG =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

// ── SHARED CINEMATIC PRIMITIVES ────────────────────────────────
function Grain({ className = "grain" }) {
  return <div className={className} aria-hidden="true" />;
}

function PortraitBackdrop({ opacity = 0.12, overlay = 0.92, position = "center top", scale = 1, watermark = false }) {
  return (
    <div className={`section-backdrop${watermark ? " section-backdrop--watermark" : ""}`} aria-hidden="true">

      <div className="section-backdrop__overlay" style={{ background: `rgba(10,10,10,${overlay})` }} />
    </div>
  );
}

function useReveal() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { el.classList.add("visible"); obs.unobserve(el); } },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return ref;
}

function CinematicSection({ id, children, className = "", backdrop, ariaLabel }) {
  const revealRef = useReveal();
  return (
    <section id={id} className={`cinematic-section ${className}`} aria-label={ariaLabel}>
      {backdrop}
      <Grain />
      <div ref={revealRef} className="cinematic-section__inner reveal">{children}</div>
    </section>
  );
}

function SectionLabel({ label, title, centered = false, children }) {
  return (
    <div className={`section-label${centered ? " section-label--center" : ""}`}>
      <span className="section-label__tag">{label}</span>
      {children || <h2 className="section-label__title">{title}</h2>}
    </div>
  );
}

function CardScroller({ children, count, containerClass = "" }) {
  const scrollRef = useRef(null);
  const [activeDot, setActiveDot] = useState(0);

  const scrollToIndex = (index) => {
    const el = scrollRef.current;
    if (!el) return;
    const card = el.querySelectorAll(".card")[index];
    if (!card) return;
    const pad = parseFloat(getComputedStyle(el).paddingLeft) || 0;
    el.scrollTo({ left: Math.max(0, card.offsetLeft - pad), behavior: "smooth" });
    setActiveDot(index);
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const getCards = () => [...el.querySelectorAll(".card")];

    const syncActiveDot = () => {
      const cards = getCards();
      if (!cards.length) return;

      const viewMid = el.scrollLeft + el.clientWidth * 0.5;
      let active = 0;
      let minDist = Infinity;

      cards.forEach((card, i) => {
        const cardMid = card.offsetLeft + card.offsetWidth * 0.5;
        const dist = Math.abs(viewMid - cardMid);
        if (dist < minDist) {
          minDist = dist;
          active = i;
        }
      });

      setActiveDot(active);
    };

    let rafId = 0;
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(syncActiveDot);
    };

    let isDown = false;
    let startX = 0;
    let scrollLeft = 0;

    const onMouseDown = (e) => {
      isDown = true;
      startX = e.pageX - el.getBoundingClientRect().left;
      scrollLeft = el.scrollLeft;
      el.classList.add("cards-container--dragging");
    };
    const endDrag = () => {
      if (!isDown) return;
      isDown = false;
      el.classList.remove("cards-container--dragging");
      syncActiveDot();
    };
    const onMouseMove = (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - el.getBoundingClientRect().left;
      el.scrollLeft = scrollLeft - (x - startX) * 2;
      syncActiveDot();
    };

    el.addEventListener("mousedown", onMouseDown);
    el.addEventListener("mouseup", endDrag);
    el.addEventListener("mouseleave", endDrag);
    el.addEventListener("mousemove", onMouseMove);
    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("scrollend", syncActiveDot);

    const ro = new ResizeObserver(() => syncActiveDot());
    ro.observe(el);

    requestAnimationFrame(syncActiveDot);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      el.removeEventListener("mousedown", onMouseDown);
      el.removeEventListener("mouseup", endDrag);
      el.removeEventListener("mouseleave", endDrag);
      el.removeEventListener("mousemove", onMouseMove);
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("scrollend", syncActiveDot);
    };
  }, [count]);

  return (
    <div className="cards-scroll-wrap">
      <div className="cards-scroll-viewport">
        <div ref={scrollRef} className={`cards-container ${containerClass}`.trim()}>
          {children}
        </div>
      </div>
      <div className="cards-scroll-dots" role="tablist" aria-label="Card pagination">
        {Array.from({ length: count }, (_, i) => (
          <button
            key={i}
            type="button"
            role="tab"
            aria-selected={i === activeDot}
            aria-label={`Go to card ${i + 1}`}
            onClick={() => scrollToIndex(i)}
            className={`cards-scroll-dot${i === activeDot ? " cards-scroll-dot--active" : ""}`}
          />
        ))}
      </div>
    </div>
  );
}

function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const pos = useRef({ x: 0, y: 0 });
  const ringPos = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e) => {
      pos.current = { x: e.clientX, y: e.clientY };
      if (dotRef.current) {
        dotRef.current.style.left = `${e.clientX}px`;
        dotRef.current.style.top = `${e.clientY}px`;
      }
    };
    let raf;
    const animate = () => {
      ringPos.current.x += (pos.current.x - ringPos.current.x) * 0.12;
      ringPos.current.y += (pos.current.y - ringPos.current.y) * 0.12;
      if (ringRef.current) {
        ringRef.current.style.left = `${ringPos.current.x}px`;
        ringRef.current.style.top = `${ringPos.current.y}px`;
      }
      raf = requestAnimationFrame(animate);
    };
    window.addEventListener("mousemove", onMove);
    raf = requestAnimationFrame(animate);
    return () => { window.removeEventListener("mousemove", onMove); cancelAnimationFrame(raf); };
  }, []);

  return (
    <>
      <div ref={ringRef} className="cursor-ring" aria-hidden="true" />
      <div ref={dotRef} className="cursor-dot" aria-hidden="true" />
    </>
  );
}

function GlobalStyles() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=Inter:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');
      * { box-sizing:border-box; margin:0; padding:0; }
      html { scroll-behavior:smooth; }
      .skip-link {
        position: absolute;
        top: -100px;
        left: 16px;
        z-index: 10000;
        padding: 12px 18px;
        background: #fff;
        color: #0a0a0a;
        font-size: 14px;
        font-weight: 600;
        text-decoration: none;
        border-radius: 8px;
        transition: top 0.2s ease;
      }
      .skip-link:focus {
        top: 16px;
        outline: 2px solid #fff;
        outline-offset: 2px;
      }
      .sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
      }
      body {
        background:${T.bg};
        background-image: radial-gradient(rgba(255,255,255,0.04) 1px, transparent 1px);
        background-size: 28px 28px;
        cursor: none;
        overflow-x: hidden;
        font-family: 'Inter', sans-serif;
      }

      h1, h2, h3, h4 {
        font-family: 'Syne', sans-serif;
      }

      .tag,
      .section-label__tag,
      .hero-eyebrow,
      .about-stats,
      .edu-card__year,
      .edu-card__cgpa,
      .exp-entry__duration-badge,
      .nav-menu__copy,
      .contact-link__label {
        font-family: 'JetBrains Mono', monospace;
      }

      html { overflow-x: hidden; }

      @media (min-width: 769px) {
        a, button, input, textarea, select { cursor: none; }
      }

      @media (max-width: 768px) {
        body { cursor: auto; }
        .cursor-dot, .cursor-ring { display: none; }
      }

      .cursor-dot {
        position: fixed;
        width: 8px;
        height: 8px;
        background: #fff;
        border-radius: 50%;
        pointer-events: none;
        z-index: 9999;
        transform: translate(-50%, -50%);
        mix-blend-mode: difference;
      }

      .cursor-ring {
        position: fixed;
        width: 30px;
        height: 30px;
        border: 1px solid rgba(255,255,255,0.35);
        border-radius: 50%;
        pointer-events: none;
        z-index: 9998;
        transform: translate(-50%, -50%);
        transition: width 0.2s, height 0.2s;
      }

      .reveal {
        opacity: 0;
        transform: translateY(30px);
        transition: opacity 0.7s ease, transform 0.7s ease;
      }

      .reveal.visible {
        opacity: 1;
        transform: translateY(0);
      }
      ::-webkit-scrollbar { width:6px; }
      ::-webkit-scrollbar-track { background:#0a0a0a; }
      ::-webkit-scrollbar-thumb { background:#2a2a2a; border-radius:3px; }

      .grain {
        position: absolute;
        inset: 0;
        z-index: 2;
        pointer-events: none;
        opacity: 0.04;
        background-image: ${GRAIN_BG};
        background-repeat: repeat;
        background-size: 180px 180px;
      }

      .section-backdrop {
        position: absolute;
        inset: 0;
        overflow: hidden;
        pointer-events: none;
        z-index: 0;
      }

      .section-backdrop__img {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        filter: grayscale(100%) contrast(1.05);
        background-blend-mode: luminosity;
      }

      .section-backdrop__overlay {
        position: absolute;
        inset: 0;
      }

      .section-backdrop--watermark .section-backdrop__img {
        width: 55%;
        height: auto;
        min-height: 100%;
        right: -5%;
        left: auto;
        opacity: 0.08 !important;
      }

      .cinematic-section {
        position: relative;
        padding: 80px 8vw;
        scroll-margin-top: 80px;
        background: ${T.bg};
        font-family: 'Inter', sans-serif;
        overflow: hidden;
      }

      .cinematic-section__inner {
        position: relative;
        z-index: 3;
      }

      .section-label { margin-bottom: 36px; }
      .section-label--center { text-align: center; }
      .section-label--center .section-label__title { white-space: pre-line; }

      .section-label__tag {
        font-size: 10px;
        font-weight: 600;
        letter-spacing: 5px;
        color: #444;
        text-transform: uppercase;
        display: block;
        margin-bottom: 12px;
        font-family: 'JetBrains Mono', monospace;
      }

      .section-label__title {
        font-size: clamp(40px, 6vw, 72px);
        font-weight: 700;
        letter-spacing: -0.03em;
        line-height: 1.05;
        white-space: pre-line;
        background: linear-gradient(90deg, #fff 60%, #555);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
      }

      .gradient-border-card {
        border: 1px solid transparent;
        background:
          linear-gradient(rgba(17,17,17,0.6), rgba(17,17,17,0.6)) padding-box,
          linear-gradient(135deg, rgba(255,255,255,0.13), rgba(255,255,255,0.03)) border-box;
        backdrop-filter: blur(10px);
        border-radius: 16px;
        transition: border-color 0.3s ease, box-shadow 0.3s ease, transform 0.3s ease;
      }

      .gradient-border-card:hover {
        box-shadow: 0 0 30px rgba(255,255,255,0.06);
        transform: translateY(-2px);
        background:
          linear-gradient(rgba(20,20,20,0.7), rgba(20,20,20,0.7)) padding-box,
          linear-gradient(135deg, rgba(255,255,255,0.22), rgba(255,255,255,0.06)) border-box;
      }

      @keyframes pulse-ring {
        0% { box-shadow: 0 0 0 0 rgba(255,255,255,0.35); }
        70% { box-shadow: 0 0 0 12px rgba(255,255,255,0); }
        100% { box-shadow: 0 0 0 0 rgba(255,255,255,0); }
      }

      @keyframes nav-line-in {
        from { transform: scaleX(0); }
        to { transform: scaleX(1); }
      }

      .card {
        border: 1px solid rgba(255,255,255,0.08);
        background: rgba(255,255,255,0.03);
        backdrop-filter: blur(10px);
        border-radius: 16px;
        transition: border-color 0.3s ease, box-shadow 0.3s ease, transform 0.3s ease;
      }

      .card:hover {
        border-color: rgba(255,255,255,0.14);
        box-shadow: 0 0 30px rgba(255,255,255,0.04);
        transform: translateY(-2px);
      }

      .nav-bar {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        z-index: 100;
        padding: 0 5vw;
        height: 64px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-family: 'Inter', sans-serif;
        background: linear-gradient(to bottom, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.35) 65%, transparent 100%);
        transition: background 0.35s ease, backdrop-filter 0.35s ease, border-color 0.35s ease;
      }

      .nav-bar--scrolled {
        background: rgba(0,0,0,0.88);
        backdrop-filter: blur(20px);
        border-bottom: 1px solid rgba(255,255,255,0.06);
      }

      .nav-logo {
        font-family: 'Syne', sans-serif;
        font-weight: 700;
        font-size: 22px;
        letter-spacing: -0.03em;
        color: ${T.text};
        text-shadow: 0 0 20px rgba(255,255,255,0.25);
        position: relative;
        cursor: none;
        text-decoration: none;
      }

      .nav-logo::after {
        content: '';
        position: absolute;
        bottom: -4px;
        left: 0;
        width: 100%;
        height: 1px;
        background: linear-gradient(90deg, rgba(255,255,255,0.6), transparent);
      }

      .nav-logo span { color: ${T.white}; }

      .nav-links {
        display: flex;
        gap: 28px;
      }

      .nav-link {
        position: relative;
        display: inline-block;
        background: none;
        border: none;
        cursor: none;
        font-size: 13px;
        font-family: 'Inter', sans-serif;
        font-weight: 500;
        color: rgba(255,255,255,0.82);
        padding: 4px 0 8px;
        letter-spacing: 0.03em;
        text-decoration: none;
        text-shadow: 0 1px 10px rgba(0,0,0,0.85);
        transition: color 0.25s ease;
      }

      .nav-link::after {
        content: '';
        position: absolute;
        bottom: 0;
        left: 50%;
        width: 4px;
        height: 4px;
        background: #fff;
        border-radius: 50%;
        transform: translateX(-50%) scale(0);
        transition: transform 0.25s ease;
      }

      .nav-link:hover {
        color: #fff;
      }

      .nav-link:hover::after {
        transform: translateX(-50%) scale(1);
        animation: nav-line-in 0.25s ease;
      }

      .nav-link--active,
      .nav-link--active:hover {
        color: #fff;
        text-decoration: underline;
        text-underline-offset: 6px;
        text-decoration-color: rgba(255,255,255,0.6);
      }

      .nav-link--active::after,
      .nav-link--active:hover::after {
        transform: translateX(-50%) scale(1);
      }

      .tag {
        font-size: 11px;
        color: ${T.subtle};
        background: rgba(255,255,255,0.03);
        border: 1px solid ${T.border};
        border-radius: 4px;
        padding: 3px 9px;
        font-family: 'JetBrains Mono', monospace;
      }

      .btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 15px 30px;
        font-size: 14px;
        font-weight: 600;
        font-family: 'Inter', sans-serif;
        letter-spacing: 0.02em;
        border-radius: 10px;
        cursor: pointer;
        border: none;
        outline: none;
        transition: background 0.25s ease, color 0.25s ease, border-color 0.25s ease, transform 0.2s ease, box-shadow 0.25s ease;
      }

      .btn--primary {
        background: ${T.white};
        color: ${T.bg};
        box-shadow: 0 1px 2px rgba(0,0,0,0.2);
      }

      .btn--primary:hover {
        background: #e4e4e4;
        transform: translateY(-2px);
        box-shadow: 0 10px 28px rgba(255,255,255,0.14);
      }

      .btn--primary:active {
        transform: translateY(0);
        box-shadow: 0 2px 8px rgba(255,255,255,0.08);
      }

      .btn--secondary {
        background: rgba(255,255,255,0.04);
        color: ${T.muted};
        border: 1px solid rgba(255,255,255,0.12);
        backdrop-filter: blur(6px);
      }

      .btn--secondary:hover {
        background: rgba(255,255,255,0.09);
        color: ${T.white};
        border-color: rgba(255,255,255,0.28);
        transform: translateY(-2px);
      }

      .btn--secondary:active {
        transform: translateY(0);
      }

      .portfolio {
        width: 100%;
        overflow-x: hidden;
      }

      .footer {
        padding: 24px clamp(16px, 5vw, 8vw);
        border-top: 1px solid ${T.border};
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 16px;
        flex-wrap: wrap;
        background: ${T.bg};
        font-family: 'Inter', sans-serif;
        font-size: 12px;
        color: ${T.subtle};
      }

      .footer__brand {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .footer__logo {
        color: ${T.subtle};
        text-decoration: none;
        font-family: 'Syne', sans-serif;
        font-weight: 700;
        font-size: 14px;
      }

      .footer__nav {
        display: flex;
        flex-wrap: wrap;
        gap: 12px 16px;
      }

      .footer__link {
        color: ${T.muted};
        text-decoration: none;
        font-size: 11px;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        transition: color 0.2s ease;
      }

      .footer__link:hover { color: ${T.text}; }

      .nav-toggle {
        display: none;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        gap: 6px;
        width: 24px;
        height: 24px;
        background: none;
        border: none;
        border-radius: 0;
        cursor: pointer;
        padding: 0;
        margin-left: auto;
        z-index: 1000;
        position: relative;
      }

      .nav-toggle span {
        display: block;
        width: 20px;
        height: 2px;
        background: #fff;
        transition: transform 0.3s ease, opacity 0.3s ease;
      }

      .nav-toggle--open span:nth-child(1) { transform: rotate(45deg) translateY(8px); }
      .nav-toggle--open span:nth-child(2) { opacity: 0; }
      .nav-toggle--open span:nth-child(3) { transform: rotate(-45deg) translateY(-8px); }

      .nav-menu {
        display: none;
      }

      .nav-menu__copy {
        position: absolute;
        bottom: 40px;
        left: 40px;
        font-size: 11px;
        color: #333;
        font-family: 'JetBrains Mono', monospace;
        letter-spacing: 0.02em;
      }

      /* ── Tablet landscape / small laptop ── */
      @media (max-width: 1200px) {
        .nav-links { gap: 18px; }
        .nav-link { font-size: 12px; }
      }

      /* ── Tablet + mobile nav ── */
      @media (max-width: 1024px) {
        .nav-bar { z-index: 1000; }
        .nav-toggle { display: flex; }
        .nav-links { display: none; }

        .nav-menu {
          display: block;
          position: fixed;
          inset: 0;
          z-index: 999;
          background: rgba(0,0,0,0.97);
          backdrop-filter: blur(20px);
          opacity: 0;
          visibility: hidden;
          pointer-events: none;
          transition: opacity 0.35s ease, visibility 0.35s ease;
        }

        .nav-menu--open {
          opacity: 1;
          visibility: visible;
          pointer-events: auto;
        }

        .nav-menu__inner {
          position: relative;
          height: 100%;
          padding-top: 120px;
          padding-left: 40px;
          padding-right: 24px;
        }

        .nav-menu__link {
          display: block;
          width: 100%;
          background: none;
          border: none;
          text-align: left;
          font-family: 'Inter', sans-serif;
          font-size: 48px;
          font-weight: 700;
          color: #ffffff;
          letter-spacing: -1px;
          margin-bottom: 8px;
          padding: 0;
          cursor: pointer;
          text-decoration: none;
          opacity: 0;
          transform: translateX(-30px);
          transition:
            opacity 0.4s ease,
            transform 0.4s ease,
            color 0.2s ease;
        }

        .nav-menu--open .nav-menu__link {
          opacity: 1;
          transform: translateX(0);
          transition-delay: calc(0.1s + var(--i) * 0.05s);
        }

        .nav-menu__link:hover { color: #888; }

        .nav-menu__link--active { color: #ccc; }

        .nav-menu:not(.nav-menu--open) .nav-menu__link {
          transition-delay: 0s;
        }

        .cinematic-section { padding: 72px clamp(20px, 5vw, 48px); }
        .section-label { margin-bottom: 28px; }
      }

      /* ── Mobile ── */
      @media (max-width: 768px) {
        .cinematic-section {
          padding: 60px 24px;
          scroll-margin-top: 64px;
        }
        .cinematic-section__inner { width: 100%; }
        .section-label__title { font-size: clamp(32px, 8vw, 48px); }
        .gradient-border-card,
        .edu-card,
        .exp-entry__card {
          width: 100%;
          margin-left: 0;
          margin-right: 0;
        }

        .cards-scroll-wrap {
          position: relative;
          margin-left: -24px;
          margin-right: -24px;
          width: calc(100% + 48px);
        }

        .cards-scroll-viewport {
          position: relative;
          overflow: hidden;
        }

        .cards-scroll-viewport::after {
          content: '';
          position: absolute;
          right: 0;
          top: 0;
          width: 60px;
          height: 100%;
          background: linear-gradient(to right, transparent, ${T.bg});
          pointer-events: none;
          z-index: 2;
        }

        .cards-scroll-wrap .cards-container {
          display: flex;
          flex-direction: row;
          grid-template-columns: unset;
          overflow-x: auto;
          overflow-y: hidden;
          scroll-snap-type: x mandatory;
          -webkit-overflow-scrolling: touch;
          gap: 16px;
          padding: 16px 24px;
          padding-right: 48px;
          scrollbar-width: none;
          cursor: grab;
        }

        .cards-container--dragging { cursor: grabbing; }

        .cards-container::-webkit-scrollbar { display: none; }

        .cards-container > .card {
          flex: 0 0 80vw;
          max-width: 300px;
          scroll-snap-align: start;
          height: auto;
          width: auto;
        }

        .cards-scroll-dots {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 8px;
          margin-top: 16px;
          padding: 0 24px;
        }

        .cards-scroll-dot {
          width: 6px;
          height: 6px;
          padding: 0;
          border: none;
          border-radius: 50%;
          background: #444;
          cursor: pointer;
          transition: background 0.25s ease, width 0.25s ease, height 0.25s ease;
        }

        .cards-scroll-dot--active {
          width: 8px;
          height: 8px;
          background: #fff;
        }

        .edu-timeline,
        .exp-timeline { max-width: 100%; width: 100%; }
        .card:hover { transform: none; }
        .gradient-border-card:hover { transform: none; }

        .nav-bar { height: 56px; padding: 0 24px; }
        .nav-logo { font-size: 20px; }
      }

      @media (min-width: 769px) {
        .cards-scroll-wrap {
          margin: 0;
          width: 100%;
        }

        .cards-scroll-viewport::after,
        .cards-scroll-dots { display: none; }

        .cards-container {
          overflow: visible;
          padding: 0;
          scroll-snap-type: none;
          cursor: default;
        }

        .cards-container > .card {
          flex: unset;
          max-width: none;
          scroll-snap-align: unset;
          width: auto;
        }
      }

      /* ── Small mobile ── */
      @media (max-width: 480px) {
        .section-label__tag { font-size: 9px; letter-spacing: 3px; }
        .nav-bar { padding: 0 20px; }
        .nav-logo { font-size: 18px; }
        .footer { flex-direction: column; text-align: center; font-size: 11px; }
        .nav-menu__inner { padding-left: 28px; padding-top: 100px; }
        .nav-menu__link { font-size: 40px; }
        .nav-menu__copy { left: 28px; bottom: 32px; }
      }

      /* ── Large desktop ── */
      @media (min-width: 1400px) {
        .cinematic-section__inner {
          max-width: 1320px;
          margin: 0 auto;
        }
        .cinematic-section {
          padding-left: max(8vw, calc((100vw - 1320px) / 2));
          padding-right: max(8vw, calc((100vw - 1320px) / 2));
        }
      }

      @media (min-width: 1920px) {
        .section-label__title { font-size: 72px; }
      }

      @media (hover: none) {
        .card:hover,
        .gradient-border-card:hover,
        .project-card:hover::after { transform: none; }
      }
    `}</style>
  );
}

// ── NAV ────────────────────────────────────────────────────────
function Nav({ active, onNavigate }) {
  const links = ["About", "Education", "Experience", "Skills", "Projects", "Contact"];
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 60);
    fn();
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  useEffect(() => {
    const close = () => setMenuOpen(false);
    window.addEventListener("resize", close);
    return () => window.removeEventListener("resize", close);
  }, []);

  const goTo = (id) => {
    onNavigate(id);
    setMenuOpen(false);
  };

  return (
    <nav className={`nav-bar${scrolled ? " nav-bar--scrolled" : ""}`} aria-label="Main navigation">
      <a href="#hero" className="nav-logo" aria-label="Salwa Sheikh — Home">SS<span>.</span></a>
      <button
        type="button"
        className={`nav-toggle${menuOpen ? " nav-toggle--open" : ""}`}
        onClick={() => setMenuOpen((o) => !o)}
        aria-expanded={menuOpen}
        aria-label="Toggle navigation menu"
      >
        <span /><span /><span />
      </button>
      <div className="nav-links">
        {links.map((l) => {
          const id = l.toLowerCase();
          return (
            <a
              key={l}
              href={`#${id}`}
              onClick={(e) => {
                e.preventDefault();
                goTo(id);
              }}
              className={`nav-link${active === id ? " nav-link--active" : ""}`}
            >
              {l}
            </a>
          );
        })}
      </div>
      <div
        className={`nav-menu${menuOpen ? " nav-menu--open" : ""}`}
        aria-hidden={!menuOpen}
      >
        <div className="nav-menu__inner">
          {links.map((l, i) => {
            const id = l.toLowerCase();
            return (
              <a
                key={l}
                href={`#${id}`}
                onClick={(e) => {
                  e.preventDefault();
                  goTo(id);
                }}
                className={`nav-menu__link${active === id ? " nav-menu__link--active" : ""}`}
                style={{ "--i": i }}
              >
                {l}
              </a>
            );
          })}
          <p className="nav-menu__copy">© 2026 Salwa Sheikh</p>
        </div>
      </div>
    </nav>
  );
}

// ── HERO ───────────────────────────────────────────────────────
function Hero() {
  const imageRef = useRef(null);
  const rafRef = useRef(null);
  const targetRef = useRef({ rotateX: 0, rotateY: 0 });
  const currentRef = useRef({ rotateX: 0, rotateY: 0 });
  const revealRef = useReveal();

  useEffect(() => {
    const image = imageRef.current;
    if (!image) return;
    if (window.matchMedia("(max-width: 768px)").matches) return;

    const handleMouseMove = (e) => {
      const x = e.clientX / window.innerWidth - 0.5;
      const y = e.clientY / window.innerHeight - 0.5;
      targetRef.current = {
        rotateY: x * 15,
        rotateX: -y * 12,
      };
    };

    const handleMouseLeave = () => {
      targetRef.current = { rotateX: 0, rotateY: 0 };
    };

    const animate = () => {
      const t = targetRef.current;
      const c = currentRef.current;
      c.rotateX += (t.rotateX - c.rotateX) * 0.1;
      c.rotateY += (t.rotateY - c.rotateY) * 0.1;
      image.style.transform = `perspective(1000px) rotateX(${c.rotateX}deg) rotateY(${c.rotateY}deg) scale(1.08)`;
      rafRef.current = requestAnimationFrame(animate);
    };

    window.addEventListener("mousemove", handleMouseMove);
    document.documentElement.addEventListener("mouseleave", handleMouseLeave);
    rafRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      document.documentElement.removeEventListener("mouseleave", handleMouseLeave);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  useEffect(() => {
    const t = requestAnimationFrame(() => revealRef.current?.classList.add("visible"));
    return () => cancelAnimationFrame(t);
  }, []);

  return (
    <section id="hero" className="hero" aria-label="Hero">
      {/* Left — text content */}
      <div ref={revealRef} className="hero-content reveal">
        <h1 className="hero-name">
          Salwa
          <br />
          <span className="hero-name-accent">Sheikh</span>
        </h1>

        <p className="hero-tagline">
          Electronics Engineer | specializing in circuit design, embedded systems, and avionics.
        </p>

        <div className="hero-cta-group">
          <button
            className="btn btn--primary"
            onClick={() => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" })}
          >
            Hire Me
          </button>
          <button
            className="btn btn--secondary"
            onClick={() => document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" })}
          >
            View Work
          </button>
        </div>
      </div>

      {/* Right — portrait with 3D tilt */}
      <div className="hero-image-side">
        <div className="hero-image-perspective">
          <div ref={imageRef} className="hero-image-tilt">
            <img
              src="/Salwa.jpeg"
              alt="Salwa Sheikh — Electronics Engineer specializing in circuit design, embedded systems, and avionics"
              className="hero-portrait"
              width={1200}
              height={1600}
              fetchPriority="high"
              decoding="async"
            />
            <div className="hero-image-vignette" />
            <div className="hero-scanlines" />
          </div>
        </div>
      </div>

      <Grain className="grain hero-grain" />

      <style>{`
        .hero {
          position: relative;
          min-height: 100vh;
          scroll-margin-top: 80px;
          display: grid;
          grid-template-columns: 1fr 1fr;
          background: ${T.bg};
          font-family: 'Inter', sans-serif;
          overflow: hidden;
        }

        .hero-content {
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 80px 6vw 80px 8vw;
        }

        .hero-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
          color: ${T.muted};
          letter-spacing: 0.1em;
          text-transform: uppercase;
          font-family: 'JetBrains Mono', monospace;
          margin-bottom: 28px;
        }

        .hero-status-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #4ade80;
          box-shadow: 0 0 8px #4ade80;
          flex-shrink: 0;
        }

        .hero-name {
          font-size: clamp(52px, 8vw, 96px);
          font-weight: 700;
          line-height: 0.98;
          letter-spacing: -0.04em;
          color: ${T.text};
          margin-bottom: 24px;
        }

        .hero-name-accent {
          background: linear-gradient(90deg, #ffffff 0%, #888888 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .hero-tagline {
          font-size: clamp(17px, 2vw, 21px);
          line-height: 1.6;
          color: ${T.muted};
          max-width: 420px;
          margin-bottom: 44px;
          font-family: 'Inter', sans-serif;
        }

        .hero-cta-group {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
        }

        .hero-image-side {
          position: relative;
          z-index: 1;
          min-height: 100vh;
          overflow: hidden;
        }

        .hero-image-perspective {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          perspective: 1000px;
        }

        .hero-image-tilt {
          position: absolute;
          inset: -4%;
          will-change: transform;
          clip-path: polygon(6% 0, 100% 0, 100% 100%, 0 100%);
          border-radius: 0 0 0 32px;
          overflow: hidden;
        }

     .hero-portrait {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 65%;  /* ← yahan change karo */
  filter: grayscale(100%) contrast(1.08);
  display: block;
}

        .hero-image-vignette {
          position: absolute;
          inset: 0;
          background:
            linear-gradient(to right, ${T.bg} 0%, rgba(10,10,10,0.85) 12%, rgba(10,10,10,0.35) 28%, transparent 48%),
            linear-gradient(to top, rgba(10,10,10,0.5) 0%, transparent 30%);
          pointer-events: none;
        }

        .hero-scanlines {
          position: absolute;
          inset: 0;
          background: repeating-linear-gradient(
            0deg,
            transparent,
            transparent 2px,
            rgba(0,0,0,0.06) 2px,
            rgba(0,0,0,0.06) 4px
          );
          pointer-events: none;
          opacity: 0.5;
        }

        .hero-grain { z-index: 10; opacity: 0.045; }

        /* Seamless blend between halves */
        .hero::before {
          content: '';
          position: absolute;
          top: 0;
          left: 50%;
          transform: translateX(-50%);
          width: 120px;
          height: 100%;
          background: linear-gradient(to right, transparent, rgba(10,10,10,0.6), transparent);
          z-index: 3;
          pointer-events: none;
        }

        @media (max-width: 1024px) {
          .hero-content { padding: 80px 5vw 64px 6vw; }
          .hero-name { font-size: clamp(44px, 7vw, 80px); }
          .hero-tagline { max-width: 100%; }
        }

        @media (max-width: 768px) {
          .hero {
            display: block;
            min-height: 100svh;
            height: 100svh;
          }

          .hero::before { display: none; }

          .hero-image-side {
            position: absolute;
            inset: 0;
            z-index: 0;
            min-height: 100%;
          }

          .hero-image-perspective {
            position: absolute;
            inset: 0;
            perspective: none;
          }

          .hero-image-tilt {
            position: absolute;
            inset: 0;
            clip-path: none;
            border-radius: 0;
            transform: none !important;
            will-change: auto;
          }

        .hero-portrait {
  object-position: center 55%;  /* ← yahan bhi */
  filter: grayscale(100%) contrast(1.0);
}

          .hero-image-vignette {
        background: linear-gradient(
    to top,
    rgba(0,0,0,0.088) 40%,   /* 0.95 se 0.88 */
    rgba(0,0,0,0.01) 100%    /* 0.2 se 0.1 */
  );
          }

          .hero-content {
            position: absolute;
            bottom: max(40px, env(safe-area-inset-bottom, 0px));
            left: 24px;
            right: 24px;
            padding: 0;
            z-index: 3;
            justify-content: flex-end;
          }

          .hero-name {
            font-size: clamp(40px, 10vw, 56px);
            margin-bottom: 0;
          }

          .hero-tagline {
            font-size: 14px;
            color: #aaa;
            margin-top: 8px;
            margin-bottom: 20px;
            max-width: 100%;
          }

          .hero-cta-group {
            display: flex;
            flex-direction: row;
            flex-wrap: nowrap;
            gap: 12px;
            width: auto;
          }

          .hero-cta-group .btn {
            flex: 1;
            max-width: 160px;
            height: 44px;
            padding: 0 14px;
            border-radius: 8px;
            font-size: 14px;
            width: auto;
          }

          .hero-cta-group .btn--primary {
            background: #fff;
            color: #0a0a0a;
          }

          .hero-cta-group .btn--secondary {
            background: transparent;
            color: #fff;
            border: 1.5px solid #fff;
          }

          .hero-grain { z-index: 4; }
        }

        @media (min-width: 1400px) {
          .hero-content { padding: 80px 6vw 80px 10vw; }
          .hero-name { font-size: 96px; }
        }
      `}</style>
    </section>
  );
}

// ── ABOUT ──────────────────────────────────────────────────────
function About() {
  return (
    <CinematicSection
      id="about"
      className="about-section"
      ariaLabel="About"
      backdrop={<PortraitBackdrop opacity={0.14} overlay={0.9} position="center 20%" />}
    >
      <div className="about-content">
        <SectionLabel label="// about" centered>
          <h2 className="about-heading">
            <span className="about-heading__filled">Engineering at the</span>
            <br />
            <span className="about-heading__stroke">circuit level.</span>
          </h2>
        </SectionLabel>
        <p className="about-bio">
          I'm an Electronics Engineer with a focus on circuit design, embedded systems, and avionics.
          From PCB schematics to microcontroller firmware and aircraft electronics, I build reliable
          solutions that bridge hardware and software. NEDUET graduate based in Pakistan open to
          internships, remote roles, and on-site opportunities across the industry.
        </p>
        <div className="about-stats">
          <span>3.8 CGPA</span>
          <span className="about-stats__sep" />
          <span>1+ Years Exp</span>
          <span className="about-stats__sep" />
          <span>5+ Projects</span>
        </div>
      </div>

      <style>{`
        .about-section { padding: 80px 8vw 20px; }
        .about-content {
          max-width: 680px;
          margin: 0 auto;
          text-align: center;
        }
        .about-heading {
          font-size: clamp(40px, 6vw, 72px);
          font-weight: 700;
          letter-spacing: -0.03em;
          line-height: 1.05;
        }
        .about-heading__filled {
          color: #fff;
          -webkit-text-fill-color: #fff;
        }
        .about-heading__stroke {
          color: transparent;
          -webkit-text-fill-color: transparent;
          -webkit-text-stroke: 1px #fff;
        }
        .about-bio {
          font-size: clamp(16px, 2vw, 18px);
          line-height: 1.8;
          color: ${T.muted};
          font-family: 'Inter', sans-serif;
          max-width: 600px;
          margin: 0 auto 32px;
        }
        .about-stats {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 20px;
          flex-wrap: wrap;
          font-family: 'JetBrains Mono', monospace;
          font-size: 11px;
          letter-spacing: 0.08em;
          color: ${T.subtle};
          text-transform: uppercase;
        }
        .about-stats__sep {
          width: 1px;
          height: 14px;
          background: rgba(255,255,255,0.15);
        }

        @media (max-width: 768px) {
          .about-heading { font-size: clamp(32px, 8vw, 48px); }
          .about-bio { font-size: 15px; }
        }

        @media (max-width: 480px) {
          .about-stats { flex-direction: column; gap: 10px; }
          .about-stats__sep { width: 32px; height: 1px; }
        }
      `}</style>
    </CinematicSection>
  );
}

// ── EDUCATION ────────────────────────────────────────────────────
function Education() {
  return (
    <CinematicSection
      id="education"
      className="education-section"
      ariaLabel="Education"
      backdrop={<PortraitBackdrop opacity={0.06} overlay={0.96} position="center" />}
    >
      <SectionLabel label="// education" title="Where I studied." />
      <div className="edu-timeline">
        <div className="edu-timeline__line" aria-hidden="true" />
        <div className="edu-card gradient-border-card">
          <img
            src={nedLogo}
            alt="NED University of Engineering and Technology Logo"
            loading="lazy"
            decoding="async"
            className="edu-card__logo"
          />
          <div className="edu-card__body">
            <h3 className="edu-card__degree">Bachelor of Engineering in Electronic Engineering</h3>
            <p className="edu-card__institution">
              NED University of Engineering &amp; Technology (NEDUET)
            </p>
            <div className="edu-card__meta">
              <span className="edu-card__year">Expected Graduation · 2027</span>
              <span className="edu-card__cgpa">CGPA 3.8 / 4.0</span>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .education-section {
          background: ${T.bg};
          padding: 20px 8vw 20px;
        }

        .edu-timeline {
          display: flex;
          gap: 28px;
          max-width: 720px;
          align-items: stretch;
        }

        .edu-timeline__line {
          width: 2px;
          flex-shrink: 0;
          background: linear-gradient(to bottom, transparent, rgba(255,255,255,0.2) 20%, rgba(255,255,255,0.2) 80%, transparent);
          box-shadow: 0 0 14px rgba(255,255,255,0.12);
          border-radius: 2px;
        }

        .edu-card {
          display: flex;
          align-items: center;
          gap: 24px;
          padding: 26px 28px;
          flex: 1;
          cursor: default;
        }

        .edu-card__logo {
          width: 64px;
          height: 64px;
          object-fit: contain;
          flex-shrink: 0;
          display: block;
        }

        .edu-card__body {
          flex: 1;
          min-width: 0;
        }

        .edu-card__degree {
          font-size: clamp(17px, 2.2vw, 20px);
          font-weight: 600;
          color: ${T.text};
          letter-spacing: -0.02em;
          line-height: 1.35;
          margin-bottom: 8px;
        }

        .edu-card__institution {
          font-size: 14px;
          color: ${T.muted};
          font-family: 'Inter', sans-serif;
          line-height: 1.5;
          margin-bottom: 16px;
        }

        .edu-card__meta {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 12px;
        }

        .edu-card__year {
          font-size: 11px;
          color: ${T.muted};
          font-family: 'JetBrains Mono', monospace;
          letter-spacing: 0.05em;
        }

        .edu-card__cgpa {
          display: inline-flex;
          align-items: center;
          padding: 5px 14px;
          font-size: 12px;
          font-weight: 600;
          font-family: 'JetBrains Mono', monospace;
          letter-spacing: 0.06em;
          color: #fff;
          background: transparent;
          border: 1px solid rgba(255,255,255,0.45);
          border-radius: 999px;
        }

        @media (max-width: 768px) {
          .edu-timeline { max-width: 100%; }
        }

        @media (max-width: 600px) {
          .edu-timeline { gap: 14px; }
          .edu-timeline__line { width: 1px; }
          .edu-card {
            flex-direction: column;
            align-items: flex-start;
            padding: 20px 18px;
            gap: 14px;
          }
          .edu-card__logo { width: 52px; height: 52px; }
          .edu-card__degree { font-size: 16px; }
        }
      `}</style>
    </CinematicSection>
  );
}

// ── EXPERIENCE ───────────────────────────────────────────────────
function Experience() {
  const entries = [
    {
      company: "Pakistan International Airlines (PIA)",
      role: "Avionics / Electronics Intern",
      duration: "Internship",
      desc: "Hands-on exposure to aircraft electronics, avionics maintenance workflows, and industrial safety standards in a commercial aviation environment.",
      logo: piaLogo,
      logoAlt: "Pakistan International Airlines (PIA) Logo",
    },
    {
      company: "NED University of Engineering & Technology",
      role: "Student / Academic Project Work",
      duration: "Ongoing",
      desc: "Building microcontroller-based prototypes, PCB designs, and embedded systems as part of academic coursework and lab projects.",
      logo: nedLogo,
      logoAlt: "NED University of Engineering and Technology Logo",
    },
  ];

  return (
    <CinematicSection
      id="experience"
      className="experience-section"
      ariaLabel="Experience"
      backdrop={<PortraitBackdrop opacity={0.07} overlay={0.95} position="left center" />}
    >
      <SectionLabel label="// experience" title="Where I've worked." />
      <div className="exp-timeline">
        {entries.map((e) => (
          <div key={e.role + e.company} className="exp-entry">
            <span className="exp-entry__dot" aria-hidden="true" />
            <div className="exp-entry__card gradient-border-card">
              <span className="exp-entry__duration-badge">{e.duration}</span>
              <img
                src={e.logo}
                alt={e.logoAlt}
                loading="lazy"
                decoding="async"
                className="exp-entry__logo"
              />
              <div className="exp-entry__body">
                <h3 className="exp-entry__role">{e.role}</h3>
                <p className="exp-entry__company">{e.company}</p>
                <p className="exp-entry__desc">{e.desc}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <style>{`
        .experience-section {
          background: ${T.surface};
          padding: 20px 8vw 80px;
        }

        .exp-timeline {
          position: relative;
          max-width: 720px;
          padding-left: 44px;
        }

        .exp-timeline::before {
          content: '';
          position: absolute;
          left: 13px;
          top: 12px;
          bottom: 12px;
          width: 2px;
          background: linear-gradient(to bottom, transparent, rgba(255,255,255,0.15) 10%, rgba(255,255,255,0.15) 90%, transparent);
        }

        .exp-entry {
          position: relative;
          padding-bottom: 18px;
        }

        .exp-entry:last-child { padding-bottom: 0; }

        .exp-entry__dot {
          position: absolute;
          left: -38px;
          top: 32px;
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: #fff;
          z-index: 1;
          animation: pulse-ring 2s ease-out infinite;
        }

        .exp-entry__dot::before {
          content: '';
          position: absolute;
          inset: -6px;
          border-radius: 50%;
          border: 1px solid rgba(255,255,255,0.25);
          animation: pulse-ring 2s ease-out infinite 0.3s;
        }

        .exp-entry__card {
          position: relative;
          display: flex;
          align-items: flex-start;
          gap: 20px;
          padding: 24px 28px;
          padding-top: 28px;
          cursor: default;
        }

        .exp-entry__duration-badge {
          position: absolute;
          top: 14px;
          right: 14px;
          font-size: 10px;
          font-family: 'JetBrains Mono', monospace;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #fff;
          padding: 5px 12px;
          border: 1px solid rgba(255,255,255,0.25);
          border-radius: 999px;
          background: rgba(255,255,255,0.04);
        }

        .exp-entry__logo {
          width: 60px;
          height: 60px;
          object-fit: contain;
          flex-shrink: 0;
          display: block;
        }

        .exp-entry__body {
          flex: 1;
          min-width: 0;
          padding-right: 80px;
        }

        .exp-entry__role {
          font-size: 17px;
          font-weight: 600;
          color: ${T.text};
          letter-spacing: -0.01em;
          margin-bottom: 6px;
          line-height: 1.3;
        }

        .exp-entry__company {
          font-size: 14px;
          color: ${T.muted};
          font-family: 'Inter', sans-serif;
          line-height: 1.5;
          margin-bottom: 12px;
        }

        .exp-entry__desc {
          font-size: 14px;
          line-height: 1.65;
          color: ${T.muted};
          font-family: 'Inter', sans-serif;
        }

        @media (max-width: 768px) {
          .exp-timeline { max-width: 100%; }
        }

        @media (max-width: 600px) {
          .exp-timeline { padding-left: 32px; }
          .exp-entry__dot { left: -26px; width: 8px; height: 8px; }
          .exp-entry__card {
            flex-direction: column;
            gap: 12px;
            padding: 18px 16px;
            padding-top: 36px;
          }
          .exp-entry__body { padding-right: 0; padding-top: 0; }
          .exp-entry__logo { width: 48px; height: 48px; }
          .exp-entry__duration-badge {
            top: 10px;
            right: 10px;
            font-size: 9px;
            padding: 4px 10px;
          }
        }
      `}</style>
    </CinematicSection>
  );
}

// ── SKILLS ─────────────────────────────────────────────────────
function Skills() {
  const skills = [
    {
      title: "Firmware Development",
      desc: "Bare-metal C/C++, RTOS, HAL layers, and real-time control loops.",
      items: ["C / C++", "FreeRTOS", "HAL"],
      bg: "https://images.unsplash.com/photo-1558449028-b53aeeb39f3d?w=800&q=80",
    },
    {
      title: "Hardware Platforms",
      desc: "End-to-end development across popular embedded ecosystems.",
      items: ["STM32", "ESP32", "Raspberry Pi"],
      bg: "https://images.unsplash.com/photo-1591488320449-011701bb6704?w=800&q=80",
    },
    {
      title: "Communication Protocols",
      desc: "Wired and wireless interfaces for connected device systems.",
      items: ["UART", "SPI", "MQTT", "CAN"],
      bg: "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=800&q=80",
    },
    {
      title: "Circuit & PCB Design",
      desc: "Schematic capture, layout, and fabrication-ready deliverables.",
      items: ["KiCad", "Proteus", "Gerber"],
      bg: "https://images.unsplash.com/photo-1591795195845-862aabccf204?w=800&q=80",
    },
    {
      title: "Avionics & Aircraft Electronics",
      desc: "Aircraft systems, instrumentation, and aviation-grade electronics fundamentals.",
      items: ["Avionics", "Aircraft Systems", "Instrumentation"],
      bg: "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=800&q=80",
    },
    {
      title: "Tools & Workflow",
      desc: "Version control, debugging, and professional dev environments.",
      items: ["Git", "VS Code", "Oscilloscope"],
      bg: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&q=80",
    },
  ];

  return (
    <CinematicSection
      id="skills"
      className="skills-section"
      ariaLabel="Skills"
      backdrop={<PortraitBackdrop opacity={0.08} overlay={0.95} position="right center" scale={1.15} />}
    >
      <SectionLabel label="// skills & services" title="What I bring to the table." />
      <CardScroller count={skills.length} containerClass="skills-grid">
        {skills.map(s => (
          <div
            key={s.title}
            className="card skill-card"
            style={{ "--skill-bg": `url(${s.bg})` }}
          >
            <div className="skills-card__accent" />
            <h3 className="skills-card__title">{s.title}</h3>
            <p className="skills-card__desc">{s.desc}</p>
            <div className="skills-card__tags">
              {s.items.map(i => <span key={i} className="tag">{i}</span>)}
            </div>
          </div>
        ))}
      </CardScroller>

      <style>{`
        .skills-section {
          background: ${T.surface};
        }
        .skills-section::before {
          content: '';
          position: absolute;
          inset: 0;
          background:
            radial-gradient(ellipse 80% 50% at 50% 0%, rgba(255,255,255,0.02) 0%, transparent 60%),
            repeating-linear-gradient(90deg, transparent, transparent 80px, rgba(255,255,255,0.008) 80px, rgba(255,255,255,0.008) 81px);
          pointer-events: none;
          z-index: 1;
        }
        .skills-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 16px;
        }

        .skill-card {
          position: relative;
          overflow: hidden;
          padding: 28px;
          cursor: default;
          background-color: #111;
          backdrop-filter: none;
        }

        .skill-card::before {
          content: '';
          position: absolute;
          inset: 0;
          background-image: var(--skill-bg);
          background-size: cover;
          background-position: center;
          opacity: 0.9;
          filter: grayscale(50%) blur(2px);
          z-index: 0;
          transition: opacity 0.4s ease, transform 0.4s ease;
          transform: scale(1);
        }

        .skill-card::after {
          content: '';
          position: absolute;
          inset: 0;
          background: rgba(0, 0, 0, 0.68);
          z-index: 1;
          pointer-events: none;
          transition: background 0.4s ease;
        }

        .skill-card:hover::before {
          opacity: 0.65;
          transform: scale(1.02);
        }

        .skill-card:hover::after {
          background: rgba(0, 0, 0, 0.55);
        }

        .skill-card > * {
          position: relative;
          z-index: 2;
        }

        .skills-card__accent {
          width: 32px;
          height: 2px;
          background: linear-gradient(90deg, ${T.white}, transparent);
          margin-bottom: 18px;
          opacity: 0.5;
        }
        .skills-card__title {
          font-size: 17px;
          font-weight: 600;
          color: ${T.text};
          letter-spacing: -0.01em;
          margin-bottom: 10px;
        }
        .skills-card__desc {
          font-size: 14px;
          line-height: 1.65;
          color: ${T.muted};
          font-family: 'Inter', sans-serif;
          margin-bottom: 18px;
        }
        .skills-card__tags {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }

        @media (max-width: 768px) {
          .skill-card { padding: 22px; }
        }

        @media (min-width: 769px) and (max-width: 1024px) {
          .skills-grid { grid-template-columns: repeat(2, 1fr); }
        }

        @media (min-width: 1400px) {
          .skills-grid { grid-template-columns: repeat(3, 1fr); }
        }
      `}</style>
    </CinematicSection>
  );
}

// ── PROJECTS ───────────────────────────────────────────────────
function Projects() {
  const projects = [
    { num: "01", title: "Autonomous Line-Following Robot", desc: "STM32-based robot with PID control loop achieving ±1mm path accuracy at 0.8 m/s. Custom PCB integrates IR sensor array and dual motor drivers.", tags: ["STM32", "PID", "PCB Design"] },
    { num: "02", title: "Industrial IoT Gateway", desc: "ESP32 gateway collecting data from 30 Modbus RTU sensors and publishing to AWS IoT Core via MQTT over LTE. 99.7% uptime over 6 months.", tags: ["ESP32", "Modbus", "AWS IoT"] },
    { num: "03", title: "Smart Power Monitor", desc: "Real-time energy monitoring with ACS712 current sensors, OLED display, and SD card logging. Measures kWh with <1% error margin.", tags: ["Arduino", "I2C", "OLED"] },
    { num: "04", title: "BLDC Motor Controller", desc: "Field-oriented control (FOC) on STM32 for brushless DC motor with closed-loop speed and torque control up to 10A.", tags: ["STM32", "FOC", "Motor Control"] },
  ];

  return (
    <CinematicSection
      id="projects"
      className="projects-section"
      ariaLabel="Projects"
      backdrop={<PortraitBackdrop opacity={0.1} overlay={0.93} watermark position="right center" />}
    >
      <SectionLabel label="// work & projects" title="Things I've built." />
      <CardScroller count={projects.length} containerClass="projects-grid">
        {projects.map(p => (
          <div key={p.num} className="card project-card">
            <span className="project-card__watermark" aria-hidden="true">{p.num}</span>
            <span className="project-card__arrow" aria-hidden="true">↗</span>
            <h3 className="project-card__title">{p.title}</h3>
            <p className="project-card__desc">{p.desc}</p>
            <div className="project-card__tags">
              {p.tags.map(t => <span key={t} className="tag">{t}</span>)}
            </div>
          </div>
        ))}
      </CardScroller>

      <style>{`
        .projects-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 16px;
        }
        .project-card {
          position: relative;
          padding: 28px;
          cursor: pointer;
          overflow: hidden;
        }

        .project-card::after {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          height: 2px;
          width: 0;
          background: #fff;
          transition: width 0.4s ease;
        }

        .project-card:hover::after { width: 100%; }

        .project-card__watermark {
          position: absolute;
          top: -8px;
          right: 12px;
          font-size: 120px;
          font-weight: 700;
          font-family: 'Syne', sans-serif;
          line-height: 1;
          opacity: 0.04;
          color: #fff;
          pointer-events: none;
          user-select: none;
        }

        .project-card__arrow {
          position: absolute;
          top: 22px;
          right: 22px;
          font-size: 18px;
          color: ${T.muted};
          opacity: 0;
          transition: opacity 0.3s ease, color 0.3s ease;
        }

        .project-card:hover .project-card__arrow {
          opacity: 1;
          color: #fff;
        }

        .project-card:hover .tag {
          border-color: rgba(255,255,255,0.3);
          color: #fff;
          box-shadow: 0 0 10px rgba(255,255,255,0.12);
        }

        .project-card__title {
          font-size: 17px;
          font-weight: 600;
          color: ${T.text};
          letter-spacing: -0.01em;
          margin-bottom: 10px;
          line-height: 1.3;
        }
        .project-card__desc {
          font-size: 14px;
          color: ${T.muted};
          line-height: 1.7;
          font-family: 'Inter', sans-serif;
          margin-bottom: 20px;
        }
        .project-card__tags {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }

        @media (max-width: 768px) {
          .project-card { padding: 22px; }
          .project-card__watermark { font-size: 90px; top: -4px; }
        }

        @media (min-width: 769px) and (max-width: 1024px) {
          .projects-grid { grid-template-columns: repeat(2, 1fr); }
        }

        @media (min-width: 1400px) {
          .projects-grid { grid-template-columns: repeat(2, 1fr); gap: 20px; }
        }

        @media (max-width: 480px) {
          .project-card__watermark { font-size: 72px; }
        }
      `}</style>
    </CinematicSection>
  );
}

function ContactLinkIcon({ icon, brand = false }) {
  if (icon === "gmail-icon") {
    return (
      <svg className="contact-link__icon contact-link__icon--brand" aria-hidden="true" viewBox="0 0 24 24">
        <path fill="#EA4335" d="M22.56 6.28 12 13.06 1.44 6.28C2.07 5.48 3.08 5 4.17 5h15.66c1.09 0 2.1.48 2.73 1.28z" />
        <path fill="#34A853" d="M1.44 6.28 1 6.63v10.74c0 1.1.9 2 2 2h2.5V11.18L1.44 6.28z" />
        <path fill="#FBBC05" d="M20.5 20.37h2.5c1.1 0 2-.9 2-2V6.63l-.44-.35L20.5 11.18v9.19z" />
        <path fill="#4285F4" d="M20.5 11.18 12 16.57 3.5 11.18V20.37H20.5z" />
        <path fill="#C5221F" d="M1 6.63 12 13.06l11-6.43V6c0-1.1-.9-2-2-2H4c-1.09 0-2.1.48-2.73 1.28L1 6.63z" />
      </svg>
    );
  }

  return (
    <svg
      className={`contact-link__icon${brand ? " contact-link__icon--brand" : ""}`}
      aria-hidden="true"
      viewBox="0 0 24 24"
    >
      <use href={`/icons.svg#${icon}`} />
    </svg>
  );
}

// ── CONTACT ────────────────────────────────────────────────────
function Contact() {
  const revealRef = useReveal();
  const links = SEO.contactLinks;

  return (
    <section id="contact" className="contact-section" aria-label="Contact">
      <div ref={revealRef} className="contact-content reveal">
        <SectionLabel label="// contact" title={"Let's build\nsomething real."} />
        <p className="contact-intro">
          Open to internships, full-time roles, and interesting electronics and avionics projects.
          Drop me a message — I reply within 24 hours.
        </p>

        <form className="contact-form" onSubmit={e => e.preventDefault()} aria-label="Contact form">
          <div className="contact-form__row">
            <label className="sr-only" htmlFor="contact-name">Your name</label>
            <input id="contact-name" name="name" type="text" placeholder="Your name" className="contact-input" autoComplete="name" required />
            <label className="sr-only" htmlFor="contact-email">Your email</label>
            <input id="contact-email" name="email" type="email" placeholder="Your email" className="contact-input" autoComplete="email" required />
          </div>
          <label className="sr-only" htmlFor="contact-message">Your message</label>
          <textarea id="contact-message" name="message" placeholder="Tell me about your project..." rows={4} className="contact-input contact-textarea" required />
          <button type="submit" className="btn btn--primary contact-submit">Send Message</button>
        </form>

        <div className="contact-links">
          {links.map(c => (
            <a
              key={c.label}
              href={c.href}
              className="contact-link"
              rel={c.href.startsWith("http") ? "noopener noreferrer" : undefined}
              target={c.href.startsWith("http") ? "_blank" : undefined}
            >
              <span className="contact-link__start">
                <ContactLinkIcon icon={c.icon} brand={c.brand} />
                <span className="contact-link__label">{c.label}</span>
              </span>
              <span className="contact-link__value">{c.value}</span>
              <svg className="contact-link__arrow" aria-hidden="true" viewBox="0 0 24 24">
                <use href="/icons.svg#external-link-icon" />
              </svg>
            </a>
          ))}
        </div>
      </div>

      <div className="contact-image-side">
        <img
          src={PORTRAIT_URL}
          alt="Salwa Sheikh — Electronics Engineer based in Pakistan"
          width={1200}
          height={1600}
          loading="lazy"
          decoding="async"
          className="contact-portrait"
        />
        <div className="contact-image-vignette" />
        <div className="contact-scanlines" />
      </div>

      <Grain className="grain contact-grain" />

      <style>{`
        .contact-section {
          position: relative;
          display: grid;
          grid-template-columns: 1fr 1fr;
          background: ${T.bg};
          font-family: 'Inter', sans-serif;
          overflow: hidden;
          scroll-margin-top: 80px;
          padding: 0;
        }

        .contact-content {
          position: relative;
          z-index: 3;
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 80px 6vw 80px 8vw;
        }

        .contact-intro {
          font-size: 16px;
          color: ${T.muted};
          line-height: 1.7;
          font-family: 'Inter', sans-serif;
          margin-bottom: 36px;
          max-width: 440px;
        }

        .contact-form {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-bottom: 32px;
          max-width: 480px;
        }

        .contact-form__row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }

        .contact-input {
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 8px;
          padding: 14px 16px;
          font-size: 14px;
          color: ${T.text};
          font-family: 'Inter', sans-serif;
          outline: none;
          transition: border-color 0.2s;
          resize: vertical;
        }

        .contact-input::placeholder { color: ${T.subtle}; }
        .contact-input:focus { border-color: ${T.borderHi}; }

        .contact-submit {
          align-self: flex-start;
        }

        .contact-links {
          display: flex;
          flex-direction: column;
          gap: 10px;
          max-width: 480px;
        }

        .contact-link {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px 20px;
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 12px;
          text-decoration: none;
          transition: border-color 0.3s ease, box-shadow 0.3s ease, transform 0.3s ease;
          backdrop-filter: blur(10px);
        }

        .contact-link:hover {
          border-color: rgba(255,255,255,0.14);
          box-shadow: 0 0 30px rgba(255,255,255,0.04);
          transform: translateY(-2px);
        }

        .contact-link__start {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-shrink: 0;
          min-width: 108px;
        }

        .contact-link__icon {
          width: 20px;
          height: 20px;
          color: ${T.text};
          flex-shrink: 0;
        }

        .contact-link__icon--brand {
          color: transparent;
        }

        .contact-link__label {
          font-size: 11px;
          font-family: 'JetBrains Mono', monospace;
          color: ${T.subtle};
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }

        .contact-link__value {
          font-size: 14px;
          color: ${T.text};
          font-family: 'Inter', sans-serif;
          flex: 1;
          padding: 0 12px;
          min-width: 0;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .contact-link__arrow {
          width: 16px;
          height: 16px;
          color: ${T.muted};
          flex-shrink: 0;
        }

        .contact-link:hover .contact-link__icon:not(.contact-link__icon--brand),
        .contact-link:hover .contact-link__arrow {
          color: ${T.text};
        }

        .contact-image-side {
          position: relative;
          overflow: hidden;
          clip-path: polygon(8% 0, 100% 0, 100% 100%, 0 100%);
        }

        .contact-portrait {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center top;
          filter: grayscale(100%) contrast(1.08);
          opacity: 0.35;
          display: block;
        }

        .contact-image-vignette {
          position: absolute;
          inset: 0;
          background:
            linear-gradient(to right, ${T.bg} 0%, rgba(10,10,10,0.9) 15%, rgba(10,10,10,0.4) 35%, transparent 55%),
            linear-gradient(to top, rgba(10,10,10,0.6) 0%, transparent 25%);
          pointer-events: none;
        }

        .contact-scanlines {
          position: absolute;
          inset: 0;
          background: repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.06) 2px, rgba(0,0,0,0.06) 4px);
          pointer-events: none;
          opacity: 0.4;
        }

        .contact-grain { z-index: 4; }

        @media (max-width: 1024px) {
          .contact-section { grid-template-columns: 1fr; }
          .contact-image-side {
            min-height: 36vh;
            clip-path: none;
            order: -1;
          }
          .contact-content {
            padding: 56px clamp(16px, 5vw, 40px) 64px;
          }
        }

        @media (max-width: 768px) {
          .contact-section { padding: 0; }
          .contact-image-side { min-height: 32vh; }
          .contact-content { padding: 60px 24px; }
          .contact-form__row { grid-template-columns: 1fr; }
          .contact-intro { font-size: 15px; }
          .contact-link {
            padding: 14px 16px;
            flex-wrap: wrap;
            gap: 8px;
          }
          .contact-link__start { min-width: 0; }
          .contact-link__label { font-size: 10px; }
          .contact-link__value {
            font-size: 13px;
            padding: 0;
            flex-basis: calc(100% - 32px);
            white-space: normal;
          }
        }

        @media (max-width: 480px) {
          .contact-image-side { min-height: 28vh; }
          .contact-content { padding: 40px 16px 48px; }
        }

        @media (min-width: 1400px) {
          .contact-content { padding: 80px 8vw; }
        }
      `}</style>
    </section>
  );
}

// ── FOOTER ─────────────────────────────────────────────────────
function Footer() {
  const links = ["About", "Education", "Experience", "Skills", "Projects", "Contact"];

  return (
    <footer className="footer" aria-label="Site footer">
      <div className="footer__brand">
        <a href="#hero" className="footer__logo" aria-label="Salwa Sheikh — Home">
          SS<span style={{ color:T.text }}>.</span>
        </a>
        <nav className="footer__nav" aria-label="Footer navigation">
          {links.map((l) => (
            <a key={l} href={`#${l.toLowerCase()}`} className="footer__link">
              {l}
            </a>
          ))}
        </nav>
      </div>
      <small>© 2026 Salwa Sheikh. Designed &amp; built with precision.</small>
    </footer>
  );
}

// ── APP ────────────────────────────────────────────────────────
export default function App() {
  const [activeSection, setActiveSection] = useState("");
  const sectionRatios = useRef({});

  const handleNavigate = (id) => {
    setActiveSection(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    const sectionIds = ["about", "education", "experience", "skills", "projects", "contact"];
    const elements = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);

    const pickActive = () => {
      if (window.scrollY < window.innerHeight * 0.45) {
        setActiveSection("");
        return;
      }
      const best = Object.entries(sectionRatios.current)
        .filter(([, ratio]) => ratio > 0)
        .sort((a, b) => b[1] - a[1])[0];
      if (best) setActiveSection(best[0]);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          sectionRatios.current[entry.target.id] = entry.intersectionRatio;
        });
        pickActive();
      },
      {
        rootMargin: "-72px 0px -45% 0px",
        threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1],
      }
    );

    elements.forEach((el) => observer.observe(el));
    window.addEventListener("scroll", pickActive, { passive: true });
    pickActive();

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", pickActive);
    };
  }, []);

  return (
    <div className="portfolio" style={{ fontFamily:"'Inter',sans-serif" }}>
      <SeoHead />
      <GlobalStyles />
      <CustomCursor />
      <header>
        <Nav active={activeSection} onNavigate={handleNavigate} />
      </header>
      <main id="main-content" role="main">
        <Hero />
        <About />
        <Education />
        <Experience />
        <Skills />
        <Projects />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}