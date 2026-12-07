import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useViewTransitionNavigate } from '../hooks/useViewTransitionNavigate';
import LogoIcon from '../components/LogoIcon';
import { useLogoColor } from '../context/LogoColorContext';
import {
  handlePointerMove,
  handlePointerLeave,
  handleMagneticMove,
  handleMagneticLeave,
} from '../utils/pointerMove';
import { DecryptText } from '../components/MotionText';
import { playTick } from '../utils/audio';
import { triggerHaptic } from '../utils/haptics';
import { prefetchRoute } from '../utils/routePrefetch';
import '../styles/HomePage.css';

const EMBER_COUNT = 12;

const HomePage = () => {
  const heroBgRef = useRef(null);
  const heroParticlesRef = useRef(null);
  const railContainerRef = useRef(null);
  const railFillRef = useRef(null);
  const sectionRefs = useRef([]);
  const navigate = useViewTransitionNavigate();
  const { currentHex } = useLogoColor();

  const logoTextStyle = {
    color: currentHex,
    transition: 'color 0.3s ease',
  };

  const setSectionRef = (index) => (el) => {
    sectionRefs.current[index] = el;
  };

  const handleHeroWindMove = (e) => {
    if (
      !heroParticlesRef.current ||
      (window.matchMedia && !window.matchMedia('(hover: hover) and (pointer: fine)').matches)
    ) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const normX = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
    const normY = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
    heroParticlesRef.current.style.setProperty('--wind-x', `${(normX * -34).toFixed(1)}px`);
    heroParticlesRef.current.style.setProperty('--wind-y', `${(normY * -22).toFixed(1)}px`);
  };

  const handleHeroWindLeave = () => {
    if (!heroParticlesRef.current) return;
    heroParticlesRef.current.style.setProperty('--wind-x', '0px');
    heroParticlesRef.current.style.setProperty('--wind-y', '0px');
  };

  const handleCtaClick = (e, targetPath) => {
    e.preventDefault();
    playTick();
    triggerHaptic(12);
    navigate(targetPath);
  };

  useEffect(() => {
    let ticking = false;
    let rafId = null;
    let lastRailProgress = -1;
    const isDesktopFine =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 769px)').matches;

    const updateScrollMotion = () => {
      const scrollY = window.scrollY;
      const vh = window.innerHeight || 800;

      // Batch DOM reads before writes to prevent layout thrashing on scroll.
      const railRect =
        railContainerRef.current && railFillRef.current
          ? railContainerRef.current.getBoundingClientRect()
          : null;

      const sectionMeasurements = isDesktopFine
        ? sectionRefs.current.map((sec) => (sec ? { sec, rect: sec.getBoundingClientRect() } : null))
        : null;

      if (isDesktopFine && heroBgRef.current && scrollY <= vh * 1.2) {
        heroBgRef.current.style.transform = `translate3d(0, ${(scrollY * 0.45).toFixed(1)}px, 0) scale(1.04)`;
      }

      if (railRect && railFillRef.current) {
        const startTrigger = vh * 0.65;
        const scrolledIntoRail = startTrigger - railRect.top;
        const totalRailScrollable = Math.max(railRect.height - vh * 0.25, 1);
        const progress = Math.min(Math.max(scrolledIntoRail / totalRailScrollable, 0), 1);
        if (Math.abs(progress - lastRailProgress) > 0.001) {
          railFillRef.current.style.transform = `scaleY(${progress.toFixed(4)})`;
          lastRailProgress = progress;
        }
      }

      if (sectionMeasurements) {
        sectionMeasurements.forEach((item) => {
          if (!item) return;
          const { sec, rect } = item;
          if (rect.bottom > -100 && rect.top < vh + 100) {
            const centerOffset = rect.top + rect.height * 0.5 - vh * 0.5;
            const parallaxY = Math.max(Math.min(centerOffset * -0.14, 38), -38);
            sec.style.setProperty('--num-offset', `${parallaxY.toFixed(1)}px`);
          }
        });
      }

      ticking = false;
    };

    const handleScroll = () => {
      if (!ticking) {
        rafId = window.requestAnimationFrame(updateScrollMotion);
        ticking = true;
      }
    };

    updateScrollMotion();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    const sections = sectionRefs.current.filter(Boolean);
    if (!sections.length || typeof IntersectionObserver === 'undefined') {
      sections.forEach((s) => s?.classList.add('is-inview'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-inview');
          }
        });
      },
      { threshold: 0.2, rootMargin: '0px 0px -8% 0px' }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="mntn-container">
      <header className="mntn-header">
        <div className="mntn-logo-group">
          <LogoIcon size={36} staticColor={false} />
          <div className="mntn-logo" style={logoTextStyle}>LYCORIS</div>
        </div>
      </header>

      <section
        className="mntn-hero"
        onPointerMove={handleHeroWindMove}
        onPointerLeave={handleHeroWindLeave}
      >
        <div
          ref={heroBgRef}
          className="mntn-hero-bg"
        />
        <div className="mntn-hero-overlay" />

        <div ref={heroParticlesRef} className="hero-ambient-particles" aria-hidden="true">
          {Array.from({ length: EMBER_COUNT }).map((_, i) => (
            <span key={i} className={`ambient-mote mote-${i + 1}`} />
          ))}
        </div>

        <div className="mntn-hero-content">
          <div className="mntn-hero-subtitle hero-stagger-1">
            COMPILATION OF SOMETHING I CANT NAME IT HERE
          </div>
          <h1 className="mntn-hero-title text-aurora-kinetic hero-stagger-2">
            <DecryptText text="BONJOUR MON AMOUR" />
          </h1>
          <p className="mntn-hero-prompt hero-stagger-3">
            <span>Ini Apa?? Scroll Ajah Dulu</span>
            <span className="hero-scroll-chevron" aria-hidden="true">↓</span>
          </p>
          <div className="hero-flower-aura-wrapper hero-stagger-4">
            <svg className="hero-flower-elastic-ring" viewBox="0 0 160 160" aria-hidden="true">
              <circle className="flower-ring-track" cx="80" cy="80" r="70" />
              <circle className="flower-ring-pulse" cx="80" cy="80" r="70" />
            </svg>
            <LogoIcon size={120} staticColor={false} />
          </div>
        </div>
      </section>

      <div className="ambient-marquee-ribbon" aria-hidden="true">
        <div className="marquee-track">
          <span>✦ FIGMA  &bull;  PHOTOSHOP &bull; MASTERAN  &bull; SEMESTER 1-8 &bull; FOR U LUV</span>
          <span>✦ FIGMA  &bull;  PHOTOSHOP &bull; MASTERAN  &bull; SEMESTER 1-8 &bull; FOR U LUV</span>
          <span>✦ FIGMA  &bull;  PHOTOSHOP &bull; MASTERAN  &bull; SEMESTER 1-8 &bull; FOR U LUV</span>
        </div>
      </div>

      <div ref={railContainerRef} className="storyline-rail-container">
        <div className="storyline-track-line" aria-hidden="true">
          <div ref={railFillRef} className="storyline-track-fill" />
        </div>

        <section
          ref={setSectionRef(0)}
          className="mntn-section mntn-section-01"
          id="about"
        >
          <div className="mntn-section-content">
            <div className="mntn-section-text">
              <div className="storyline-node-dot">01</div>
              <div className="mntn-section-number">01</div>
              <div className="mntn-section-subtitle">APA HAYO LUV</div>
              <h2 className="mntn-section-title">WEB APALAGI???</h2>
              <p className="mntn-section-description">
                gampangnya kalo kamu nyari sesuatu tinggal buka web ini ajah. tinggal simpen linknya, bookmark atau yaa leave it opened on ur chrome (kalo berani mwehehehe)
              </p>
            </div>
            <div className="mntn-section-image-wrapper">
              <div
                className="mntn-image-card"
                onPointerMove={handlePointerMove}
                onPointerLeave={handlePointerLeave}
              >
                <picture>
                  <source srcSet="/images/home-about.webp" type="image/webp" />
                  <img
                    src="/images/home-about.jpeg"
                    alt="Beach"
                    width={360}
                    height={480}
                    className="mntn-section-image"
                    loading="lazy"
                    decoding="async"
                  />
                </picture>
                <div className="mntn-image-shine" aria-hidden="true" />
              </div>
            </div>
          </div>
        </section>

        <section
          ref={setSectionRef(1)}
          className="mntn-section mntn-section-02"
          id="design"
        >
          <div className="mntn-section-content">
            <div className="mntn-section-text">
              <div className="storyline-node-dot">02</div>
              <div className="mntn-section-number">02</div>
              <div className="mntn-section-subtitle">DESIGN</div>
              <h2 className="mntn-section-title">Design nieh...</h2>
              <p className="mntn-section-description">
                kalo ke page design yang kemaren ntu tinggal klik dibawah ajah luv.
              </p>
              <Link
                to="/rules"
                onMouseEnter={() => prefetchRoute('/rules')}
                onFocus={() => prefetchRoute('/rules')}
                onTouchStart={() => prefetchRoute('/rules')}
                onClick={(e) => handleCtaClick(e, '/rules')}
                onPointerMove={handleMagneticMove}
                onPointerLeave={handleMagneticLeave}
                className="mntn-btn-primary magnetic-btn"
              >
                <span>Click Sini Design Yee</span>
                <span className="btn-arrow-icon" aria-hidden="true">&rarr;</span>
              </Link>
            </div>
            <div className="mntn-section-image-wrapper">
              <div
                className="mntn-image-card"
                onPointerMove={handlePointerMove}
                onPointerLeave={handlePointerLeave}
              >
                <picture>
                  <source srcSet="/images/home-design.webp" type="image/webp" />
                  <img
                    src="/images/home-design.jpeg"
                    alt="Drawing"
                    width={360}
                    height={480}
                    className="mntn-section-image"
                    loading="lazy"
                    decoding="async"
                  />
                </picture>
                <div className="mntn-image-shine" aria-hidden="true" />
              </div>
            </div>
          </div>
        </section>

        <section
          ref={setSectionRef(2)}
          className="mntn-section mntn-section-03"
          id="master"
        >
          <div className="mntn-section-content">
            <div className="mntn-section-text">
              <div className="storyline-node-dot">03</div>
              <div className="mntn-section-number">03</div>
              <div className="mntn-section-subtitle">MASTERAN</div>
              <h2 className="mntn-section-title">Inih Masteran</h2>
              <p className="mntn-section-description">
                Gampangnya semua yang ku punya dari semester dulu (iyee TUA) ada disini, mostly mix sieh dan random. jadi gaa semua yang ku kerjain ada disini semua.
              </p>
              <Link
                to="/masteran"
                onMouseEnter={() => prefetchRoute('/masteran')}
                onFocus={() => prefetchRoute('/masteran')}
                onTouchStart={() => prefetchRoute('/masteran')}
                onClick={(e) => handleCtaClick(e, '/masteran')}
                onPointerMove={handleMagneticMove}
                onPointerLeave={handleMagneticLeave}
                className="mntn-btn-primary magnetic-btn"
              >
                <span>Masteran Click sini yaa</span>
                <span className="btn-arrow-icon" aria-hidden="true">&rarr;</span>
              </Link>
            </div>
            <div className="mntn-section-image-wrapper">
              <div
                className="mntn-image-card"
                onPointerMove={handlePointerMove}
                onPointerLeave={handlePointerLeave}
              >
                <picture>
                  <source srcSet="/images/home-masteran.webp" type="image/webp" />
                  <img
                    src="/images/home-masteran.jpeg"
                    alt="Store"
                    width={360}
                    height={480}
                    className="mntn-section-image"
                    loading="lazy"
                    decoding="async"
                  />
                </picture>
                <div className="mntn-image-shine" aria-hidden="true" />
              </div>
            </div>
          </div>
        </section>

        <section
          ref={setSectionRef(3)}
          className="mntn-section mntn-section-04"
          id="wakanit"
        >
          <div className="mntn-section-content">
            <div className="mntn-section-text">
              <div className="storyline-node-dot">04</div>
              <div className="mntn-section-number">04</div>
              <div className="mntn-section-subtitle">WAKANIT</div>
              <h2 className="mntn-section-title">Demm Jadi Wakanit</h2>
              <p className="mntn-section-description">
                semua bahan buat nyusun gdu, nyari insight, dan ngatur unit infokom ada disini luv. tinggal klik dibawah yaa.
              </p>
              <Link
                to="/leader"
                onMouseEnter={() => prefetchRoute('/leader')}
                onFocus={() => prefetchRoute('/leader')}
                onTouchStart={() => prefetchRoute('/leader')}
                onClick={(e) => handleCtaClick(e, '/leader')}
                onPointerMove={handleMagneticMove}
                onPointerLeave={handleMagneticLeave}
                className="mntn-btn-primary magnetic-btn"
              >
                <span>Wakanit Click Sini Yaa</span>
                <span className="btn-arrow-icon" aria-hidden="true">&rarr;</span>
              </Link>
            </div>
            <div className="mntn-section-image-wrapper">
              <div
                className="mntn-image-card"
                onPointerMove={handlePointerMove}
                onPointerLeave={handlePointerLeave}
              >
                <picture>
                  <source srcSet="/images/leader-mobile.webp" type="image/webp" />
                  <img
                    src="/images/leader-mobile.jpeg"
                    alt="Mountain"
                    width={360}
                    height={480}
                    className="mntn-section-image"
                    loading="lazy"
                    decoding="async"
                  />
                </picture>
                <div className="mntn-image-shine" aria-hidden="true" />
              </div>
            </div>
          </div>
        </section>
      </div>

      <footer className="mntn-footer">
        <div className="mntn-footer-ambient-glow" aria-hidden="true" />
        <div className="mntn-footer-logo-group">
          <LogoIcon size={52} staticColor={false} />
          <div className="mntn-logo" style={logoTextStyle}>LYCORIS</div>
        </div>
        <p className="mntn-footer-desc">
          napa nama webnya inih?? aku pun bingung kasih namanya apah. so yeah ku taro nama bunga favorit mu ajah
        </p>
        <div className="mntn-footer-copyright">
          © 2026 LYCORIS. Everything remind me of u. hehehe... have a nice day luv
        </div>
      </footer>
    </div>
  );
};

export default HomePage;


