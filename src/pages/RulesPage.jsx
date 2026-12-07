import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useViewTransitionNavigate } from '../hooks/useViewTransitionNavigate';
import { useGoBack } from '../hooks/useGoBack';
import LogoIcon from '../components/LogoIcon';
import {
  handlePointerMove,
  handlePointerLeave,
  handleMagneticMove,
  handleMagneticLeave,
} from '../utils/pointerMove';
import { useStaggerReveal } from '../hooks/useStaggerReveal';
import { DecryptText } from '../components/MotionText';
import { playTick, playSuccessPop } from '../utils/audio';
import { triggerHaptic } from '../utils/haptics';
import { scheduleCloudPush } from '../utils/cloudSync';
import { prefetchRoute } from '../utils/routePrefetch';
import {
  readStoredProgress,
  figmaModules,
  psModules,
  formatShortDate,
} from '../data/modulesData';
import '../styles/RulesPage.css';

const RULES_STAMP_KEY = 'lycoris_rules_stamped';
const RULES_SETUP_KEY = 'lycoris_rules_setup';
const ALL_WEEKS = [...figmaModules, ...psModules];

function readStoredRulesStamps() {
  try {
    const raw = localStorage.getItem(RULES_STAMP_KEY);
    if (!raw) return { stamps: {}, agreedAt: null };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { stamps: {}, agreedAt: null };
    }
    const stamps = parsed.stamps && typeof parsed.stamps === 'object' && !Array.isArray(parsed.stamps)
      ? parsed.stamps
      : {};
    const agreedAt = typeof parsed.agreedAt === 'string' ? parsed.agreedAt : null;
    return { stamps, agreedAt };
  } catch {
    return { stamps: {}, agreedAt: null };
  }
}

function readStoredSetup() {
  try {
    const raw = localStorage.getItem(RULES_SETUP_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

const RulesPage = () => {
  const navigate = useViewTransitionNavigate();
  const goBack = useGoBack();
  const staggerRef = useStaggerReveal();
  const [stampState, setStampState] = useState(() => readStoredRulesStamps());
  const [setupOpened, setSetupOpened] = useState(() => readStoredSetup());
  const [moduleProgress, setModuleProgress] = useState(() => readStoredProgress());

  const stampedRules = stampState.stamps;
  const stampedCount = [0, 1, 2].filter((idx) => !!stampedRules[idx]).length;
  const allRulesStamped = stampedCount === 3;

  useEffect(() => {
    const handleHydrate = () => {
      setStampState(readStoredRulesStamps());
      setSetupOpened(readStoredSetup());
      setModuleProgress(readStoredProgress());
    };
    window.addEventListener('lycoris:sync-hydrated', handleHydrate);
    return () => window.removeEventListener('lycoris:sync-hydrated', handleHydrate);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(RULES_STAMP_KEY, JSON.stringify(stampState));
      scheduleCloudPush('rules');
    } catch {
    }
  }, [stampState]);

  useEffect(() => {
    try {
      localStorage.setItem(RULES_SETUP_KEY, JSON.stringify(setupOpened));
      scheduleCloudPush('rules');
    } catch {
    }
  }, [setupOpened]);

  const toggleRuleStamp = (idx) => {
    const isNowStamped = !stampState.stamps[idx];
    if (isNowStamped) {
      playSuccessPop();
      triggerHaptic([12, 30, 12]);
    } else {
      playTick();
      triggerHaptic(10);
    }
    setStampState((prev) => {
      const nextStamps = { ...prev.stamps, [idx]: !prev.stamps[idx] };
      const nextCount = [0, 1, 2].filter((i) => !!nextStamps[i]).length;
      const nextAgreedAt = nextCount === 3 ? (prev.agreedAt || formatShortDate()) : null;
      return { stamps: nextStamps, agreedAt: nextAgreedAt };
    });
  };

  const handleCardKeyDown = (idx, e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleRuleStamp(idx);
    }
  };

  const markSetupOpened = (tool) => {
    playTick();
    triggerHaptic(10);
    setSetupOpened((prev) => (prev[tool] ? prev : { ...prev, [tool]: true }));
  };

  return (
    <div
      ref={staggerRef}
      className="rules-page animate-fade-in"
    >
      <div className="scroll-progress-bar" aria-hidden="true" />
      <div className="header-nav header-nav--split">
        <button
          type="button"
          onClick={goBack}
          onPointerMove={handleMagneticMove}
          onPointerLeave={handleMagneticLeave}
          className="btn btn-secondary magnetic-btn"
        >
          &larr; balik ke page sebelumnya
        </button>
        <LogoIcon size={36} staticColor={false} />
      </div>
      <section className="hero-section">
        <div className="hero-background" />
        <div className="hero-overlay" />
        <div className="hero-content hero-content-right">
          <p className="hero-subtitle">belajar design nih yee</p>
          <h1 className="text-aurora-kinetic" style={{ fontSize: '4rem' }}><DecryptText text="Hi Luvvv" /></h1>
        </div>
      </section>

      <section className="info-section bg-dark stagger-item">
        <div className="rule-scanner-beam" aria-hidden="true" />
        <div className="info-text">
          <h2 style={{ color: '#f2f2f2', fontWeight: '500', marginBottom: '1.5rem' }}>Sebelum mulai nih...</h2>
          <p className="text-muted" style={{ margin: '1rem 0', fontSize: '0.75rem', lineHeight: '1.8', maxWidth: '400px' }}>
            u will learn figma and photoshop as based softwarenya.. jadi kamu wajib registrasi figma akun edu + adobe creative cloud. but dimulai dari figma soalnya kalo adobe opsional yaa
          </p>
          <div className="info-buttons">
            <a
              href="https://www.figma.com/education/"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => markSetupOpened('figma')}
              onPointerMove={handleMagneticMove}
              onPointerLeave={handleMagneticLeave}
              className={`btn-info magnetic-btn ${setupOpened.figma ? 'is-opened' : ''}`}
            >
              <span>Figma Sini</span>
              {setupOpened.figma && <span className="setup-status-tag">✓ Pernah dibuka</span>}
            </a>
            <a
              href="https://www.adobe.com/id_id/creativecloud/desktop-app.html"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => markSetupOpened('adobe')}
              onPointerMove={handleMagneticMove}
              onPointerLeave={handleMagneticLeave}
              className={`btn-info magnetic-btn ${setupOpened.adobe ? 'is-opened' : ''}`}
            >
              <span>Adobe Sini</span>
              {setupOpened.adobe && <span className="setup-status-tag">✓ Pernah dibuka</span>}
            </a>
          </div>
        </div>
        <div className="info-images">
          <img src="/icons/figma.png" alt="Figma logo" width={140} height={140} loading="lazy" decoding="async" className="logo-figma logo-item" />
          <img src="/icons/adobe.png" alt="Adobe logo" width={140} height={140} loading="lazy" decoding="async" className="logo-adobe logo-item" />
        </div>
      </section>

      <section className="rules-section bg-darker">
        <h2 className="text-center stagger-item" style={{ color: '#f2f2f2', fontWeight: '500' }}>Jadi gini rulesnya yaa</h2>
        <div className="rules-progress-header">
          <span className="rules-progress-count">{stampedCount}/3 Rules Dipahami</span>
          <div className="rules-progress-pips" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <span key={i} className={`rules-pip ${stampedRules[i] ? 'is-done' : ''}`} />
            ))}
          </div>
        </div>

        <div className="rules-grid">
          <div
            role="button"
            tabIndex={0}
            aria-pressed={!!stampedRules[1]}
            className={`rule-card rule-card--featured stagger-item ${stampedRules[1] ? 'is-stamped' : ''}`}
            onClick={() => toggleRuleStamp(1)}
            onKeyDown={(e) => handleCardKeyDown(1, e)}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
          >
            <span className="rule-stamp-badge" aria-hidden="true">
              {stampedRules[1] ? '✓ PAHAM LUV' : 'TAP PAHAM'}
            </span>
            <h3 style={{ color: '#f2f2f2', fontSize: '1.15rem' }}>Waktunya 10 MINGGU</h3>
            <p className="text-muted" style={{ fontSize: '0.875rem', marginTop: '0.2rem', fontWeight: '600' }}>
              (loh aku padahal kkn gaa selama ini)
            </p>
            <p style={{ marginTop: '1rem', fontSize: '0.8rem', color: '#CBD5E1', lineHeight: '1.75' }}>
              Jadi dalam 1 minggu kamu belajar 1 modul nih dan setiap modulnya ada tugas yaa. kerjain dan kalo selesai kumpulin di drive, pasti ku cek sama revisi nwehehe
            </p>

            <div className="weeks-timeline-wrap" aria-label="Peta perjalanan 10 minggu belajar">
              <div className="weeks-timeline-legend">
                <span>W1–W5 Figma</span>
                <span>W6–W10 Photoshop (Opsional)</span>
              </div>
              <div className="weeks-timeline">
                {ALL_WEEKS.map((week) => {
                  const isDone = !!moduleProgress[week];
                  return (
                    <div
                      key={week}
                      className={`week-node ${week <= 5 ? 'is-figma' : 'is-ps'} ${isDone ? 'is-done' : ''}`}
                      title={`Minggu ${week} · ${week <= 5 ? 'Figma' : 'Photoshop'}${isDone ? ' (Selesai)' : ''}`}
                    >
                      <span className="week-node-label">W{week}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div
            role="button"
            tabIndex={0}
            aria-pressed={!!stampedRules[0]}
            className={`rule-card stagger-item ${stampedRules[0] ? 'is-stamped' : ''}`}
            onClick={() => toggleRuleStamp(0)}
            onKeyDown={(e) => handleCardKeyDown(0, e)}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
          >
            <span className="rule-stamp-badge" aria-hidden="true">
              {stampedRules[0] ? '✓ PAHAM LUV' : 'TAP PAHAM'}
            </span>
            <h3 style={{ color: '#f2f2f2', fontSize: '1.1rem' }}>TANYA AKU</h3>
            <p className="text-muted" style={{ fontSize: '0.875rem', marginTop: '0.2rem', fontWeight: '600' }}>(kalo gaa ngerti hehe)</p>
            <p style={{ marginTop: '1.25rem', fontSize: '0.78rem', color: '#94A3B8', lineHeight: '1.8' }}>
              Kapan pun tanya aku, jangan mikir aku full sibuk sampe gaa bisa diganggu yaa. aku juga lebih seneng kalo kamu nanya loh
            </p>
          </div>

          <div
            role="button"
            tabIndex={0}
            aria-pressed={!!stampedRules[2]}
            className={`rule-card stagger-item ${stampedRules[2] ? 'is-stamped' : ''}`}
            onClick={() => toggleRuleStamp(2)}
            onKeyDown={(e) => handleCardKeyDown(2, e)}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
          >
            <span className="rule-stamp-badge" aria-hidden="true">
              {stampedRules[2] ? '✓ PAHAM LUV' : 'TAP PAHAM'}
            </span>
            <h3 style={{ color: '#f2f2f2', fontSize: '1.1rem' }}>Kalo bingung atau revisi nih</h3>
            <p style={{ marginTop: '1.25rem', fontSize: '0.78rem', color: '#94A3B8', lineHeight: '1.8' }}>
              Kamu bisa nanya aku, bahkan aku mau kita do at least 1x per minggu khusus buat bahas belajar kamu dan revisi sampe progres tapi liat ajah yaa
            </p>
          </div>
        </div>
      </section>

      <div className="boarding-tear-line" aria-hidden="true" />

      <section className={`cta-section padded-section stagger-item ${allRulesStamped ? 'is-gate-ready' : ''}`}>
        <div className="cta-background" />
        <div className="cta-overlay" />
        <div className={`cta-gate-pill ${allRulesStamped ? 'is-ready' : ''}`}>
          {allRulesStamped
            ? `✓ Disepakati ${stampState.agreedAt || formatShortDate()}`
            : `${stampedCount}/3 rules distempel · tinggal ${3 - stampedCount} tap lagi`}
        </div>
        <h3 style={{ marginBottom: '0.5rem', color: '#f2f2f2', fontSize: '1.5rem', zIndex: 1, position: 'relative' }}>
          {allRulesStamped
            ? 'Semua rules beres, gas masuk ruang modul luv!'
            : 'Kalo dah baca semua yang diatas nieh...'}
        </h3>
        <p style={{ marginBottom: '2rem', fontSize: '0.8rem', color: '#E2E8F0', zIndex: 1, position: 'relative' }}>
          {allRulesStamped
            ? 'tiket studio sudah distempel lengkap, tinggal pilih modul kamu'
            : 'klik button dibawah buat mulai belajar yaa'}
        </p>
        <Link
          to="/modules"
          onMouseEnter={() => prefetchRoute('/modules')}
          onFocus={() => prefetchRoute('/modules')}
          onTouchStart={() => prefetchRoute('/modules')}
          onClick={(e) => {
            e.preventDefault();
            playTick();
            triggerHaptic(12);
            navigate('/modules');
          }}
          onPointerMove={handleMagneticMove}
          onPointerLeave={handleMagneticLeave}
          className={`magnetic-btn rules-cta-btn ${allRulesStamped ? 'is-ready' : ''}`}
          style={{
            backgroundColor: 'var(--theme-accent)',
            color: 'var(--theme-accent-text, #040B16)',
            padding: '0.75rem 1.75rem',
            borderRadius: '8px',
            border: 'none',
            fontSize: '0.82rem',
            cursor: 'pointer',
            fontWeight: '700',
            zIndex: 1,
            position: 'relative',
            textDecoration: 'none',
            display: 'inline-block',
            transition: 'background-color 0.3s ease, color 0.3s ease, transform 0.2s ease',
          }}
        >
          {allRulesStamped ? 'GAS KE MODUL LUV →' : 'KLIK SINI LUV'}
        </Link>
      </section>
    </div>
  );
};

export default RulesPage;


