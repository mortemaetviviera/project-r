import React, { useState, useEffect, useRef } from 'react';
import { useGoBack } from '../hooks/useGoBack';
import { runViewTransition } from '../utils/viewTransition';
import ModuleCard from '../components/ModuleCard';
import LogoIcon from '../components/LogoIcon';
import { triggerHaptic } from '../utils/haptics';
import {
  handleMagneticMove,
  handleMagneticLeave,
} from '../utils/pointerMove';
import { useStaggerReveal } from '../hooks/useStaggerReveal';
import { triggerConfettiBurst } from '../utils/confetti';
import { DecryptText, CountUp } from '../components/MotionText';
import { playTick, playSuccessPop } from '../utils/audio';
import { copyToClipboard } from '../utils/clipboard';
import { scheduleCloudPush } from '../utils/cloudSync';
import {
  linksData,
  STORAGE_KEY,
  META_STORAGE_KEY,
  NOTES_STORAGE_KEY,
  readStoredProgress,
  readStoredMeta,
  readStoredNotes,
  formatShortDate,
  getModuleInfo,
  figmaModules,
  psModules,
} from '../data/modulesData';
import '../styles/ModulesPage.css';

const ALL_MODULES = [...figmaModules, ...psModules];

const ModulesPage = () => {
  const goBack = useGoBack();
  const [trackFilter, setTrackFilter] = useState('all');
  const staggerRef = useStaggerReveal([trackFilter]);
  const bloomTimeoutRef = useRef(null);
  const copyNotesTimeoutRef = useRef(null);
  const highlightTimeoutRef = useRef(null);
  const scrollTimeoutRef = useRef(null);
  const resetTimeoutRef = useRef(null);

  const [progress, setProgress] = useState(() => readStoredProgress());
  const [meta, setMeta] = useState(() => readStoredMeta());
  const [notes, setNotes] = useState(() => readStoredNotes());
  const [copiedNotes, setCopiedNotes] = useState(false);
  const [isNotebookOpen, setIsNotebookOpen] = useState(false);
  const [highlightedModule, setHighlightedModule] = useState(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    return () => {
      if (bloomTimeoutRef.current) clearTimeout(bloomTimeoutRef.current);
      if (copyNotesTimeoutRef.current) clearTimeout(copyNotesTimeoutRef.current);
      if (highlightTimeoutRef.current) clearTimeout(highlightTimeoutRef.current);
      if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
      if (resetTimeoutRef.current) clearTimeout(resetTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    const handleHydrate = () => {
      setProgress(readStoredProgress());
      setMeta(readStoredMeta());
      setNotes(readStoredNotes());
    };
    window.addEventListener('lycoris:sync-hydrated', handleHydrate);
    return () => window.removeEventListener('lycoris:sync-hydrated', handleHydrate);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
      window.dispatchEvent(new CustomEvent('lycoris:progress', { detail: progress }));
      scheduleCloudPush('modules');
    } catch {
    }
  }, [progress]);

  useEffect(() => {
    try {
      localStorage.setItem(META_STORAGE_KEY, JSON.stringify(meta));
      scheduleCloudPush('modules');
    } catch {
    }
  }, [meta]);

  useEffect(() => {
    try {
      localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
      scheduleCloudPush('modules');
    } catch {
    }
  }, [notes]);

  const handleSaveNote = (num, text) => {
    setNotes((prev) => {
      const next = { ...prev };
      if (!text) {
        delete next[num];
      } else {
        next[num] = text;
      }
      return next;
    });
  };

  const toggleComplete = (num, e) => {
    const isNowDone = !progress[num];
    if (isNowDone) {
      playSuccessPop();
      triggerHaptic(25);

      const rect = e?.currentTarget?.getBoundingClientRect?.();
      const burstX = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
      const burstY = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;
      triggerConfettiBurst(burstX, burstY);

      const nextProgress = { ...progress, [num]: true };
      const fDone = figmaModules.filter(n => nextProgress[n]).length;
      const pDone = psModules.filter(n => nextProgress[n]).length;
      const tDone = fDone + pDone;
      const justCompletedFigma = fDone === 5 && figmaModules.includes(num);
      const justCompletedPs = pDone === 5 && psModules.includes(num);

      if (tDone === 10 || justCompletedFigma || justCompletedPs) {
        if (bloomTimeoutRef.current) clearTimeout(bloomTimeoutRef.current);
        bloomTimeoutRef.current = setTimeout(() => {
          triggerConfettiBurst(window.innerWidth / 2, window.innerHeight * 0.35);
          window.dispatchEvent(new CustomEvent('lycoris:bloom', {
            detail: { milestone: true, total: tDone, x: burstX, y: burstY }
          }));
        }, 120);
      }
    } else {
      playTick();
      triggerHaptic(15);
    }
    const stampDate = isNowDone ? formatShortDate() : null;
    setProgress(prev => ({
      ...prev,
      [num]: isNowDone
    }));
    setMeta(prev => {
      const next = { ...prev };
      if (isNowDone) {
        next[num] = { completedAt: stampDate };
      } else {
        delete next[num];
      }
      return next;
    });
  };

  const noteEntries = ALL_MODULES
    .map((num) => [num, (notes[num] || '').trim()])
    .filter(([, text]) => Boolean(text));

  const handleCopyAllNotes = async () => {
    if (!noteEntries.length) return;
    const formatted = noteEntries
      .map(([num, text]) => `- Modul ${num} (${getModuleInfo(num).track}): ${text}`)
      .join('\n');
    try {
      if (!(await copyToClipboard(`Catatan revisi LYCORIS:\n${formatted}`))) return;
      playSuccessPop();
      triggerHaptic(15);
      setCopiedNotes(true);
      if (copyNotesTimeoutRef.current) clearTimeout(copyNotesTimeoutRef.current);
      copyNotesTimeoutRef.current = setTimeout(() => setCopiedNotes(false), 2000);
    } catch {
    }
  };

  const jumpToModule = (num) => {
    playTick();
    triggerHaptic(10);

    const isFigma = num <= 5;
    const needsSwitch =
      (trackFilter === 'figma' && !isFigma) ||
      (trackFilter === 'photoshop' && isFigma);

    if (needsSwitch) {
      setTrackFilter('all');
    }

    setHighlightedModule(num);
    if (highlightTimeoutRef.current) clearTimeout(highlightTimeoutRef.current);
    highlightTimeoutRef.current = setTimeout(() => {
      setHighlightedModule(null);
    }, 1400);

    if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    const delayMs = needsSwitch ? 60 : 16;
    scrollTimeoutRef.current = setTimeout(() => {
      const targetEl = document.getElementById(`module-step-${num}`);
      targetEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, delayMs);
  };

  const requestResetProgress = () => {
    playTick();
    triggerHaptic(10);
    setConfirmReset(true);
    if (resetTimeoutRef.current) clearTimeout(resetTimeoutRef.current);
    resetTimeoutRef.current = setTimeout(() => {
      setConfirmReset(false);
    }, 5000);
  };

  const cancelResetProgress = () => {
    if (resetTimeoutRef.current) clearTimeout(resetTimeoutRef.current);
    playTick();
    setConfirmReset(false);
  };

  const confirmResetProgress = () => {
    if (resetTimeoutRef.current) clearTimeout(resetTimeoutRef.current);
    setConfirmReset(false);
    playTick();
    triggerHaptic(15);
    runViewTransition(() => {
      setProgress({});
      setMeta({});
    });
  };

  const figmaCompleted = figmaModules.filter(n => progress[n]).length;
  const figmaPercent = Math.round((figmaCompleted / figmaModules.length) * 100);

  const psCompleted = psModules.filter(n => progress[n]).length;
  const psPercent = Math.round((psCompleted / psModules.length) * 100);

  const totalCompleted = figmaCompleted + psCompleted;
  const totalPercent = Math.round((totalCompleted / ALL_MODULES.length) * 100);
  const nextModuleNum = ALL_MODULES.find((n) => !progress[n]) ?? null;
  const nextModuleInfo = nextModuleNum ? getModuleInfo(nextModuleNum) : null;

  const getEncouragementText = () => {
    if (totalCompleted === 0) return 'yuk belajar luv';
    if (totalCompleted <= 4) return 'goks, teruskan belajarnya yaa luv';
    if (totalCompleted <= 5) return 'setengah perjalanan nieh, jangan nyerah luv!';
    if (totalCompleted <= 9) return 'dikit lagi selesai semua modulnya, mangad!';
    return 'anjayyy kelarr!! Proud of u luvv🥳';
  };

  const filterTabs = [
    { id: 'all', label: `Semua (${totalCompleted}/10)` },
    { id: 'figma', label: `Figma · Wajib (${figmaCompleted}/5)` },
    { id: 'photoshop', label: `Photoshop · Opsional (${psCompleted}/5)` },
  ];

  const showFigmaSection = trackFilter === 'all' || trackFilter === 'figma';
  const showPsSection = trackFilter === 'all' || trackFilter === 'photoshop';
  const isPsSecondary = trackFilter === 'all' && figmaCompleted < 5 && psCompleted === 0;

  return (
    <div
      ref={staggerRef}
      className={`modules-page studio-modules-page animate-fade-in${totalCompleted === ALL_MODULES.length ? ' is-complete' : ''}`}
      style={{ '--fill-target': `${totalPercent}%` }}
    >
      <div className="scroll-progress-bar" aria-hidden="true" />
      <div className="living-canvas-backdrop living-canvas--modules" aria-hidden="true">
        <picture className="living-canvas-picture">
          <source media="(max-width: 900px)" srcSet="/images/modules-bg-mobile.webp" type="image/webp" />
          <source srcSet="/images/modules-bg-desktop.webp" type="image/webp" />
          <img
            className="living-canvas-photo living-canvas-photo--sunset"
            src="/images/modules-bg.jpeg"
            alt=""
            fetchPriority="high"
            decoding="async"
          />
        </picture>
        <div className="living-canvas-scrim" />
        <div className="living-canvas-scroll-veil" />
        <div className="living-canvas-glow" />
        <div className="living-canvas-grid" />
      </div>

      <div className="header-nav header-nav--split studio-bar">
        <button
          type="button"
          onClick={goBack}
          onPointerMove={handleMagneticMove}
          onPointerLeave={handleMagneticLeave}
          className="btn btn-secondary magnetic-btn"
        >
          &larr; balik ke page sebelumnya
        </button>
        <span className="studio-bar-title" aria-hidden="true">MANGAD BELAJARNYA LUV</span>
        <LogoIcon size={36} staticColor={false} />
      </div>

      <header className={`studio-header${totalCompleted === 0 ? ' is-zero-progress' : ''}`}>
        <h1 className="modules-title studio-title text-aurora-kinetic">
          <DecryptText text="MANGAD BELAJARNYA LUV" />
        </h1>
        <span className="studio-title-rule" aria-hidden="true" />
        <p className="studio-header-subtitle">
          <span className="studio-live-dot" aria-hidden="true" />
          <span>{getEncouragementText()}</span>
          <span className="studio-header-dot" aria-hidden="true">·</span>
          {nextModuleNum ? (
            <button
              type="button"
              className="studio-header-count is-action"
              onClick={() => jumpToModule(nextModuleNum)}
              aria-label={`Lompat ke Modul ${nextModuleNum}. ${totalCompleted}/10 Modul selesai`}
            >
              {totalCompleted}/10 Modul <span aria-hidden="true">↓</span>
            </button>
          ) : (
            <span className="studio-header-count">{totalCompleted}/10 Modul</span>
          )}
        </p>
      </header>

      <div className="studio-workspace">
        <aside className="studio-cockpit stagger-item" aria-label="Panel ringkasan belajar">
          <div className="studio-cockpit-card">
            {nextModuleNum ? (
              <section className="studio-focus-block" aria-label="Modul aktif berikutnya">
                <div className="workbench-eyebrow">
                  <span>LANJUT DARI SINI</span>
                  <span className="workbench-dot" aria-hidden="true">·</span>
                  <span>
                    Minggu {nextModuleInfo.week} · {nextModuleInfo.track}
                    {nextModuleInfo.isOptional ? ' (Opsional)' : ''}
                  </span>
                </div>
                <h2 className="workbench-title">Modul {nextModuleNum}</h2>
                <p className="workbench-desc">
                  {notes[nextModuleNum]?.trim()
                    ? `Catatan kamu: "${notes[nextModuleNum].trim()}"`
                    : 'Buka materinya, kerjain tugas minggu ini, lalu tandai selesai kalo udah kelar.'}
                </p>
                <div className="workbench-actions">
                  <a
                    href={linksData[nextModuleNum].module}
                    target="_blank"
                    rel="noopener noreferrer"
                    onPointerMove={handleMagneticMove}
                    onPointerLeave={handleMagneticLeave}
                    className="btn-workbench btn-workbench--primary magnetic-btn"
                  >
                    Buka Modul
                  </a>
                  <a
                    href={linksData[nextModuleNum].submission}
                    target="_blank"
                    rel="noopener noreferrer"
                    onPointerMove={handleMagneticMove}
                    onPointerLeave={handleMagneticLeave}
                    className="btn-workbench btn-workbench--secondary magnetic-btn"
                  >
                    Kumpul Tugas
                  </a>
                  <button
                    type="button"
                    onClick={(e) => toggleComplete(nextModuleNum, e)}
                    className="btn-workbench btn-workbench--complete"
                  >
                    ✓ Tandai Selesai
                  </button>
                </div>
              </section>
            ) : (
              <section className="studio-focus-block is-all-done" aria-label="Semua modul selesai">
                <div className="workbench-eyebrow">
                  <span>10 / 10 MODUL SELESAI</span>
                </div>
                <h2 className="workbench-title">Semua modul beres!</h2>
                <p className="workbench-desc">
                  Anjayyy kelarr semua modulnya, proud of u luvv! Kamu bisa buka kembali modul di sebelah kapan saja.
                </p>
              </section>
            )}

            <section className="studio-progress-block" aria-label="Peta progres 10 modul">
              <div className="studio-progress-header">
                <div>
                  <span className="studio-section-label">Progres Belajar</span>
                  <div className="studio-progress-caption">{totalCompleted} dari 10 minggu selesai</div>
                </div>
                <div className="studio-total-percent">
                  <CountUp value={totalPercent} />%
                </div>
              </div>

              <div className="milestone-pip-strip" role="group" aria-label="Lompat cepat ke modul 1 sampai 10">
                {figmaModules.map((num) => {
                  const done = !!progress[num];
                  const isNext = num === nextModuleNum;
                  const hasNote = Boolean((notes[num] || '').trim());
                  return (
                    <button
                      key={num}
                      type="button"
                      onClick={() => jumpToModule(num)}
                      className={`milestone-pip ${done ? 'is-done' : ''} ${isNext ? 'is-next' : ''} ${hasNote ? 'has-note' : ''}`}
                      title={`Modul ${num} (Figma)${done ? ' · Selesai' : isNext ? ' · Aktif' : ''}`}
                      aria-label={`Lompat ke Modul ${num} (Figma)${done ? ', sudah selesai' : isNext ? ', aktif sekarang' : ''}`}
                    >
                      <span>{num}</span>
                    </button>
                  );
                })}
                <span className="milestone-pip-divider" aria-hidden="true" />
                {psModules.map((num) => {
                  const done = !!progress[num];
                  const isNext = num === nextModuleNum;
                  const hasNote = Boolean((notes[num] || '').trim());
                  return (
                    <button
                      key={num}
                      type="button"
                      onClick={() => jumpToModule(num)}
                      className={`milestone-pip is-optional ${done ? 'is-done' : ''} ${isNext ? 'is-next' : ''} ${hasNote ? 'has-note' : ''}`}
                      title={`Modul ${num} (Photoshop Opsional)${done ? ' · Selesai' : isNext ? ' · Aktif' : ''}`}
                      aria-label={`Lompat ke Modul ${num} (Photoshop Opsional)${done ? ', sudah selesai' : isNext ? ', aktif sekarang' : ''}`}
                    >
                      <span>{num}</span>
                    </button>
                  );
                })}
              </div>

              <div className="studio-track-meters">
                <div className="studio-track-meter">
                  <div className="studio-track-meter-top">
                    <div className="studio-track-meter-name">
                      <img src="/icons/figma.png" alt="" width="16" height="16" decoding="async" />
                      <span>Figma</span>
                      <span className="studio-track-role studio-track-role--core">Wajib</span>
                    </div>
                    <span className="studio-track-meter-value">{figmaCompleted}/5</span>
                  </div>
                  <div className="progress-track progress-track--slim">
                    <div
                      className={`progress-fill figma-fill${figmaPercent > 0 && figmaPercent < 100 ? ' is-shimmering' : ''}`}
                      style={{ transform: `scaleX(${figmaPercent / 100})` }}
                    />
                  </div>
                </div>

                <div className="studio-track-meter">
                  <div className="studio-track-meter-top">
                    <div className="studio-track-meter-name">
                      <img src="/icons/adobe.png" alt="" width="16" height="16" decoding="async" />
                      <span>Photoshop</span>
                      <span className="studio-track-role studio-track-role--optional">Opsional</span>
                    </div>
                    <span className="studio-track-meter-value">{psCompleted}/5</span>
                  </div>
                  <div className="progress-track progress-track--slim">
                    <div
                      className={`progress-fill photoshop-fill${psPercent > 0 && psPercent < 100 ? ' is-shimmering' : ''}`}
                      style={{ transform: `scaleX(${psPercent / 100})` }}
                    />
                  </div>
                </div>
              </div>
            </section>

            <section className="studio-notebook-block" aria-label="Buku catatan revisi">
              <div className="studio-notebook-top">
                <button
                  type="button"
                  className="studio-notebook-toggle"
                  onClick={() => {
                    playTick();
                    setIsNotebookOpen((v) => !v);
                  }}
                  aria-expanded={isNotebookOpen}
                >
                  <span>✎ Catatan Revisi ({noteEntries.length})</span>
                  <span className="studio-notebook-chevron" aria-hidden="true">
                    {isNotebookOpen ? '▴' : '▾'}
                  </span>
                </button>
                {noteEntries.length > 0 && (
                  <button
                    type="button"
                    onClick={handleCopyAllNotes}
                    className={`btn-copy-notes ${copiedNotes ? 'is-copied' : ''}`}
                  >
                    {copiedNotes ? '✓ Disalin' : 'Salin Semua'}
                  </button>
                )}
              </div>

              {isNotebookOpen && (
                <div className="studio-notebook-list">
                  {noteEntries.length === 0 ? (
                    <p className="studio-notebook-empty">
                      Belum ada catatan revisi. Buka salah satu modul lalu klik "+ Catatan Revisi" untuk mencatat bagian yang mau dibahas.
                    </p>
                  ) : (
                    noteEntries.map(([num, text]) => (
                      <button
                        key={num}
                        type="button"
                        className="studio-notebook-item"
                        onClick={() => jumpToModule(num)}
                      >
                        <div className="studio-notebook-item-head">
                          <span>Modul {num}</span>
                          <span>{getModuleInfo(num).track} &rarr;</span>
                        </div>
                        <p className="studio-notebook-item-text">{text}</p>
                      </button>
                    ))
                  )}
                </div>
              )}
            </section>
          </div>
        </aside>

        <div className="studio-timeline-column">
          <div className="studio-filter-bar stagger-item" role="tablist" aria-label="Filter track modul">
            {filterTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={trackFilter === tab.id}
                className={`studio-filter-btn ${trackFilter === tab.id ? 'active' : ''}`}
                onClick={() => {
                  playTick();
                  triggerHaptic(10);
                  setTrackFilter(tab.id);
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {totalCompleted === 10 && (
            <div className="studio-milestone-banner studio-milestone-banner--complete" role="status">
              <span className="studio-milestone-badge">10 / 10 SELESAI</span>
              <p>Anjayyy semua modul Figma &amp; Photoshop kelar! Proud of u luvv 🥳</p>
            </div>
          )}

          {figmaCompleted === 5 && totalCompleted < 10 && (
            <div className="studio-milestone-banner" role="status">
              <span className="studio-milestone-badge">FIGMA CORE 5/5</span>
              <p>Track wajib Figma beres! Kalau mau lanjut eksplorasi, track bonus Photoshop (6-10) siap di bawah.</p>
            </div>
          )}

          {showFigmaSection && (
            <section className="timeline-track-section timeline-track-section--figma" aria-label="Track Figma Wajib">
              <div className="timeline-track-header">
                <div className="timeline-track-identity">
                  <div className="group-icon timeline-track-icon timeline-track-icon--figma">
                    <img src="/icons/figma.png" alt="Figma logo" width="22" height="22" loading="lazy" decoding="async" />
                  </div>
                  <div>
                    <h3>Nieh semua modul figma yee</h3>
                    <p className="timeline-track-desc">
                      jangan di-skip belajarnya heiii ({figmaCompleted}/5 selesai)
                    </p>
                  </div>
                </div>
                <span className="timeline-track-kicker">TRACK UTAMA</span>
              </div>

              <div key={`figma-${trackFilter}`} className="timeline-rail timeline-rail--figma">
                {figmaModules.map((num, idx) => (
                  <ModuleCard
                    key={`figma-${num}`}
                    number={num}
                    track="figma"
                    isOptional={false}
                    isFirst={idx === 0}
                    isLast={idx === figmaModules.length - 1}
                    isPrevCompleted={idx > 0 && !!progress[figmaModules[idx - 1]]}
                    isHighlighted={highlightedModule === num}
                    moduleLink={linksData[num].module}
                    submissionLink={linksData[num].submission}
                    isCompleted={!!progress[num]}
                    completedAt={meta[num]?.completedAt}
                    note={notes[num] || ''}
                    onSaveNote={handleSaveNote}
                    isNextActive={num === nextModuleNum}
                    onToggleComplete={toggleComplete}
                  />
                ))}
              </div>
            </section>
          )}

          {showPsSection && (
            <section
              className={`timeline-track-section timeline-track-section--photoshop ${isPsSecondary ? 'is-secondary-focus' : ''}`}
              aria-label="Track Photoshop Opsional"
            >
              <div className="timeline-track-header">
                <div className="timeline-track-identity">
                  <div className="group-icon timeline-track-icon timeline-track-icon--photoshop">
                    <img src="/icons/adobe.png" alt="Adobe logo" width="22" height="22" loading="lazy" decoding="async" />
                  </div>
                  <div>
                    <h3>Nieh semua modul adobe photoshop</h3>
                    <p className="timeline-track-desc">
                      kalo nih opsional tapii kerjain yaa ({psCompleted}/5 selesai)
                    </p>
                  </div>
                </div>
                <span className="timeline-track-kicker timeline-track-kicker--optional">BONUS · OPSIONAL</span>
              </div>

              <div key={`ps-${trackFilter}`} className="timeline-rail timeline-rail--photoshop">
                {psModules.map((num, idx) => (
                  <ModuleCard
                    key={`ps-${num}`}
                    number={num}
                    track="photoshop"
                    isOptional={true}
                    isFirst={idx === 0}
                    isLast={idx === psModules.length - 1}
                    isPrevCompleted={idx > 0 && !!progress[psModules[idx - 1]]}
                    isHighlighted={highlightedModule === num}
                    moduleLink={linksData[num].module}
                    submissionLink={linksData[num].submission}
                    isCompleted={!!progress[num]}
                    completedAt={meta[num]?.completedAt}
                    note={notes[num] || ''}
                    onSaveNote={handleSaveNote}
                    isNextActive={num === nextModuleNum}
                    onToggleComplete={toggleComplete}
                  />
                ))}
              </div>
            </section>
          )}

          {totalCompleted > 0 && (
            <footer className="studio-footer-bar">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={requestResetProgress}
                  className="btn-reset-progress"
                >
                  Reset semua progres
                </button>
              ) : (
                <div className="studio-reset-confirm" role="alert">
                  <span>Yakin reset progres {totalCompleted} modul?</span>
                  <button
                    type="button"
                    onClick={confirmResetProgress}
                    className="btn-reset-confirm"
                  >
                    Ya, Reset
                  </button>
                  <button
                    type="button"
                    onClick={cancelResetProgress}
                    className="btn-reset-cancel"
                  >
                    Batal
                  </button>
                </div>
              )}
            </footer>
          )}
        </div>
      </div>
    </div>
  );
};

export default ModulesPage;
