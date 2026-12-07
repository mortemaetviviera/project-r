import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useGoBack } from '../hooks/useGoBack';
import LogoIcon from '../components/LogoIcon';
import { triggerHaptic } from '../utils/haptics';
import { playTick, playSuccessPop } from '../utils/audio';
import { copyToClipboard } from '../utils/clipboard';
import {
  handlePointerMove,
  handlePointerLeave,
  handleSpotlightMove,
  handleSpotlightLeave,
  handleMagneticMove,
  handleMagneticLeave,
} from '../utils/pointerMove';
import { useStaggerReveal } from '../hooks/useStaggerReveal';
import { DecryptText } from '../components/MotionText';
import {
  GDU_DRIVE_URL,
  READING_DRIVE_URL,
  gduArchiveFiles,
  cabinetComparison,
  valuesCulture2026,
  tupoksiGroups,
  roleTupoksi,
  divisionsOverview,
  workPrograms2026,
  workPrograms2025
} from '../data/leadershipData';
import '../styles/LeadershipPage.css';

const WAKANIT_KICKER = 'si penerus yang buat gebrakan sendiri nieh';

const CHAPTERS = [
  { id: 'chap-gdu', num: '01', label: 'GDU & Budaya' },
  { id: 'chap-tupoksi', num: '02', label: 'Tupoksi' },
  { id: 'chap-divisi', num: '03', label: 'Divisi' },
  { id: 'chap-proker', num: '04', label: 'Proker' },
  { id: 'chap-bacaan', num: '05', label: 'Bacaan' },
];

const PROKER_SCALE_FILTERS = [
  { id: 'ALL', label: 'Semua' },
  { id: 'BESAR', label: 'Besar' },
  { id: 'SEDANG', label: 'Sedang' },
  { id: 'KECIL', label: 'Kecil' },
];

function parseRupiah(budgetStr) {
  if (typeof budgetStr !== 'string') return 0;
  const digits = budgetStr.replace(/[^\d]/g, '');
  return digits ? Number(digits) : 0;
}

function formatRupiah(amount) {
  return `Rp ${amount.toLocaleString('id-ID')}`;
}

const Icons = {
  Folder: ({ size = 18 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
    </svg>
  ),
  ExternalLink: ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  ),
  Copy: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  ),
  Sparkle: ({ size = 18 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
    </svg>
  ),
  Check: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  Layers: ({ size = 18 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polygon points="12 2 2 7 12 12 22 7 12 2" />
      <polyline points="2 17 12 22 22 17" />
      <polyline points="2 12 12 17 22 12" />
    </svg>
  ),
  Zap: ({ size = 18 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  ),
  FileText: ({ size = 18 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <polyline points="10 9 9 9 8 9" />
    </svg>
  ),
};

const LeadershipPage = () => {
  const goBack = useGoBack();
  const [activeChapter, setActiveChapter] = useState('chap-gdu');
  const [gduView, setGduView] = useState('both');
  const [activeRoleGroup, setActiveRoleGroup] = useState('all');
  const [activeYear, setActiveYear] = useState('2026');
  const [activeProkerScale, setActiveProkerScale] = useState('ALL');
  const [copiedKey, setCopiedKey] = useState(null);
  const copyTimeoutRef = useRef(null);
  const heroCoverRef = useRef(null);
  const dockRef = useRef(null);

  const staggerContainerRef = useStaggerReveal([activeRoleGroup]);

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    let rafId = null;

    const updateActiveChapter = () => {
      rafId = null;
      const doc = document.documentElement;
      const nearBottom = window.innerHeight + window.scrollY >= doc.scrollHeight - 48;
      if (nearBottom) {
        setActiveChapter('chap-bacaan');
        return;
      }

      const threshold = 190;
      let current = CHAPTERS[0].id;
      for (const chap of CHAPTERS) {
        const el = document.getElementById(chap.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= threshold) {
          current = chap.id;
        }
      }
      setActiveChapter(current);
    };

    const handleScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateActiveChapter);
      }
    };

    updateActiveChapter();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Pause hero loops (motes, ring, title aurora) once the cover leaves the viewport.
  useEffect(() => {
    const hero = heroCoverRef.current;
    if (!hero || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => hero.classList.toggle('is-offscreen', !entry.isIntersecting),
      { threshold: 0 }
    );
    io.observe(hero);
    return () => io.disconnect();
  }, []);

  // Phones: keep the active chapter button centred in the sideways dock, without moving page scroll.
  useEffect(() => {
    const dock = dockRef.current;
    if (!dock || !window.matchMedia('(max-width: 640px)').matches) return;
    const btn = dock.querySelector('[aria-current="location"]');
    if (!btn) return;
    const left = btn.offsetLeft - (dock.clientWidth - btn.offsetWidth) / 2;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    dock.scrollTo({ left: Math.max(0, left), behavior: reduce ? 'auto' : 'smooth' });
  }, [activeChapter]);

  const scrollToChapter = (id) => {
    playTick();
    triggerHaptic(10);
    setActiveChapter(id);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleCopyText = async (key, text) => {
    if (!text) return;
    try {
      if (!(await copyToClipboard(text))) return;
      playSuccessPop();
      triggerHaptic(12);
      setCopiedKey(key);
      if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current);
      copyTimeoutRef.current = setTimeout(() => setCopiedKey(null), 2000);
    } catch {
    }
  };

  const handleCopyRoleTupoksi = (item) => {
    const formatted = `Tupoksi ${item.role} (INFOKOM HIMASKOM):\n${item.tasks.map((t) => `- ${t}`).join('\n')}`;
    handleCopyText(`role-${item.id}`, formatted);
  };

  const visibleGduFiles = useMemo(
    () => (gduView === 'both' ? gduArchiveFiles : gduArchiveFiles.filter((f) => f.year === gduView)),
    [gduView]
  );

  const visibleRoles = useMemo(
    () => (activeRoleGroup === 'all' ? roleTupoksi : roleTupoksi.filter((r) => r.group === activeRoleGroup)),
    [activeRoleGroup]
  );

  const activePrograms = activeYear === '2026' ? workPrograms2026 : workPrograms2025;

  const prokerSummary = useMemo(() => {
    let totalBudget = 0;
    let besarCount = 0;
    let sedangCount = 0;
    let kecilCount = 0;

    activePrograms.forEach((p) => {
      totalBudget += parseRupiah(p.budget);
      if (p.scale === 'BESAR') besarCount += 1;
      else if (p.scale === 'SEDANG') sedangCount += 1;
      else kecilCount += 1;
    });

    return { totalBudget, besarCount, sedangCount, kecilCount };
  }, [activePrograms]);

  const visiblePrograms = useMemo(
    () => (activeProkerScale === 'ALL' ? activePrograms : activePrograms.filter((p) => p.scale === activeProkerScale)),
    [activePrograms, activeProkerScale]
  );

  const gduTabs = [
    { id: 'both', label: 'Bandingkan' },
    { id: '2026', label: '2026' },
    { id: '2025', label: '2025' },
  ];

  return (
    <div ref={staggerContainerRef} className="leadership-page animate-fade-in">
      <div className="scroll-progress-bar" aria-hidden="true" />
      <div className="living-canvas-backdrop living-canvas--leader" aria-hidden="true">
        <picture className="living-canvas-picture">
          <source media="(max-width: 900px)" srcSet="/images/leader-mobile.webp" type="image/webp" />
          <source media="(max-width: 900px)" srcSet="/images/leader-mobile.jpeg" />
          <source srcSet="/images/leader-desktop.webp" type="image/webp" />
          <img
            className="living-canvas-photo"
            src="/images/leader-desktop.jpeg"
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

      <header
        ref={heroCoverRef}
        className="page-intro-header leadership-header wakanit-cover"
        onPointerMove={handleSpotlightMove}
        onPointerLeave={handleSpotlightLeave}
      >
        <div className="wakanit-motes" aria-hidden="true">
          {Array.from({ length: 6 }).map((_, i) => (
            <span key={i} className={`wakanit-mote wakanit-mote-${i + 1}`} />
          ))}
        </div>
        <p className="wakanit-kicker">{WAKANIT_KICKER}</p>
        <h1 className="leadership-title wakanit-title text-aurora-kinetic"><DecryptText text="DEMM JADI WAKANIT" /></h1>
        <div className="wakanit-emblem">
          <div className="wakanit-emblem-core">
            <svg className="wakanit-ring wakanit-ring-track-svg" viewBox="0 0 160 160" aria-hidden="true">
              <circle className="wakanit-ring-track" cx="80" cy="80" r="70" />
            </svg>
            <svg className="wakanit-ring wakanit-ring-arc-svg" viewBox="0 0 160 160" aria-hidden="true">
              <circle className="wakanit-ring-arc" cx="80" cy="80" r="70" />
            </svg>
            <LogoIcon size={52} staticColor={false} />
          </div>
        </div>
        <div className="page-intro-note wakanit-note">
          <p>
            Kalo kamu liat pages inih artinya... yeayyy congratzz luvvv. aku buat page ini buat ngebantu kamu nyusun gdu, nyari insight or others. keknya semua info dah ku masukin deh. pengen dah ngobrolin inih ama kamu biar visi misi kamu yang pernah kita obrolin waktu kamu pk terjadi semua. mmangad and gudluk ngejabat luvvv
          </p>
        </div>
      </header>

      <nav ref={dockRef} className="leader-chapter-dock" aria-label="Navigasi bab halaman Wakanit">
        {CHAPTERS.map((chap) => (
          <button
            key={chap.id}
            type="button"
            className={`chapter-dock-btn ${activeChapter === chap.id ? 'is-active' : ''}`}
            aria-current={activeChapter === chap.id ? 'location' : undefined}
            onClick={() => scrollToChapter(chap.id)}
          >
            <span className="chapter-dock-num">{chap.num}</span>
            <span>{chap.label}</span>
          </button>
        ))}
      </nav>

      <div className="creative-bento-layout">

        <div id="chap-gdu" className="bento-chapter-header">
          <span className="bento-chapter-num">01</span>
          <span className="bento-chapter-kicker">GRAND DESIGN &amp; BUDAYA</span>
          <span className="bento-chapter-line" aria-hidden="true" />
        </div>

        <div
          className="bento-card bento-glass-luminous bento-hero-archive stagger-item"
          onPointerMove={handleSpotlightMove}
          onPointerLeave={handleSpotlightLeave}
        >
          <div className="bento-proker-header-flex" style={{ marginBottom: '1.25rem' }}>
            <div>
              <h2 className="bento-card-title">Grand Design Unit Infokom</h2>
              <p className="bento-card-desc" style={{ marginBottom: 0 }}>
                2 gdu dari 2 kepengurusan perhaps ngebantu kamu ngembagin gdu kamu nanti nieh.
              </p>
            </div>
            <div className="bento-year-toggle" role="tablist" aria-label="Mode tampilan arsip GDU">
              {gduTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={gduView === tab.id}
                  className={`bento-year-btn ${gduView === tab.id ? 'active' : ''}`}
                  onClick={() => {
                    playTick();
                    triggerHaptic(10);
                    setGduView(tab.id);
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div key={gduView} className={`bento-switch-panel bento-archive-files-row ${gduView !== 'both' ? 'is-single' : ''}`}>
            {visibleGduFiles.map((file) => (
              <div key={file.year} className="bento-file-mini-chip">
                <div className="bento-file-mini-header">
                  <Icons.FileText size={16} />
                  <span className="bento-file-year">{file.year}</span>
                  <span className="bento-file-badge">{file.badge}</span>
                </div>
                <div className="bento-file-kabinet">{file.kabinet}</div>
                <div className="bento-file-focus">
                  <strong>Fokus:</strong> {file.focus}
                </div>
                {[['kelebihan', 'Kelebihan'], ['kekurangan', 'Kekurangan']].map(([key, label]) => (
                  <div key={key} className={`bento-file-${key}`}>
                    <div className="bento-file-points-label">{label}</div>
                    <ul className="bento-file-points">
                      {file[key].map((pt, i) => (
                        <li key={i}>{pt}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            ))}
          </div>

          <div className="bento-card-action bento-card-action--row">
            <a
              href={GDU_DRIVE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="bento-action-btn magnetic-btn"
              onPointerMove={handleMagneticMove}
              onPointerLeave={handleMagneticLeave}
              onClick={() => triggerHaptic(15)}
            >
              <Icons.Folder size={18} />
              <span>Cek sini yee</span>
              <Icons.ExternalLink size={14} />
            </a>
            <button
              type="button"
              className={`bento-secondary-btn ${copiedKey === 'gdu-drive' ? 'is-copied' : ''}`}
              onClick={() => handleCopyText('gdu-drive', GDU_DRIVE_URL)}
            >
              {copiedKey === 'gdu-drive' ? <Icons.Check size={14} /> : <Icons.Copy size={14} />}
              <span>{copiedKey === 'gdu-drive' ? 'Link Disalin' : 'Salin Link Drive'}</span>
            </button>
          </div>
        </div>

        <div
          className="bento-card bento-glass-editorial bento-values-card stagger-item"
          onPointerMove={handleSpotlightMove}
          onPointerLeave={handleSpotlightLeave}
        >
          <h3 className="bento-card-title">4 Pilar Budaya 2026</h3>
          <p className="bento-card-desc-compact">
            ini dari gdu inpokom 2026. tahun 2025 kepengurusan ku gaa ada karena gaa perlu dari petinggi sebelumnya dan yang bikin gdu pas kabinet sidipa ntu cuma 1 orang (u know him too well lahh yaa)
          </p>

          <div className="bento-values-matrix">
            {valuesCulture2026.map((val, idx) => (
              <div key={idx} className="bento-value-tile">
                <div className="bento-value-icon-box">
                  <Icons.Sparkle size={16} />
                </div>
                <div className="bento-value-content">
                  <div className="bento-value-title">{val.title}</div>
                  <p className="bento-value-text">{val.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bento-card bento-glass-editorial bento-cabinet-card stagger-item">
          <h3 className="bento-card-title">BPH &amp; Kadiv Infokom</h3>
          <p className="bento-card-desc">
            yang jadi bph & kadiv 2 tahun kepengurusan sebelum kepengurusan mu.
          </p>

          <div className="bento-table-scroll">
            <table className="bento-data-table">
              <thead>
                <tr>
                  <th>Posisi / Amanah</th>
                  <th>2025: Sinergi Pradipa</th>
                  <th className="th-highlight">2026: Eskalasi Karya</th>
                </tr>
              </thead>
              <tbody>
                {cabinetComparison.map((row, idx) => (
                  <tr key={idx}>
                    <td className="td-role" data-label="Posisi / Amanah">{row.role}</td>
                    <td className="td-past" data-label="2025 · Sinergi Pradipa">{row.y2025}</td>
                    <td className="td-current" data-label="2026 · Eskalasi Karya">{row.y2026}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div id="chap-tupoksi" className="bento-chapter-header">
          <span className="bento-chapter-num">02</span>
          <span className="bento-chapter-kicker">TATA KELOLA &amp; TUPOKSI</span>
          <span className="bento-chapter-line" aria-hidden="true" />
        </div>

        <div className="bento-card bento-glass-smoked bento-tupoksi-card stagger-item">
          <div className="bento-proker-header-flex">
            <div>
              <h3 className="bento-card-title">Tupoksi Jabatan INFOKOM</h3>
              <p className="bento-card-desc" style={{ marginBottom: 0 }}>
                Rincian tugas pokok dan fungsi tiap jabatan di unit INFOKOM HIMASKOM.
              </p>
            </div>

            <div className="bento-year-toggle bento-tupoksi-filter" role="tablist" aria-label="Filter kelompok jabatan">
              {tupoksiGroups.map((group) => (
                <button
                  key={group.id}
                  type="button"
                  role="tab"
                  aria-selected={activeRoleGroup === group.id}
                  onPointerMove={handleMagneticMove}
                  onPointerLeave={handleMagneticLeave}
                  className={`bento-year-btn magnetic-btn ${activeRoleGroup === group.id ? 'active' : ''}`}
                  onClick={() => {
                    playTick();
                    triggerHaptic(10);
                    setActiveRoleGroup(group.id);
                  }}
                >
                  {group.label}
                </button>
              ))}
            </div>
          </div>

          <div key={activeRoleGroup} className="bento-switch-panel bento-tupoksi-grid">
            {visibleRoles.map((item) => (
              <article
                key={item.id}
                className={`bento-tupoksi-tile ${item.highlight ? 'is-highlighted' : ''}`}
              >
                <div className="bento-tupoksi-tile-header">
                  <div className="bento-tupoksi-title-group">
                    <h4 className="bento-tupoksi-role">{item.role}</h4>
                    {item.highlight && <span className="bento-role-focus-tag">penerus ku nieh</span>}
                  </div>
                  <button
                    type="button"
                    className={`bento-copy-role-btn ${copiedKey === `role-${item.id}` ? 'is-copied' : ''}`}
                    onClick={() => handleCopyRoleTupoksi(item)}
                    aria-label={`Salin tupoksi ${item.role}`}
                  >
                    {copiedKey === `role-${item.id}` ? <Icons.Check size={12} /> : <Icons.Copy size={12} />}
                    <span>{copiedKey === `role-${item.id}` ? 'Disalin' : 'Salin'}</span>
                  </button>
                </div>
                <ul className="bento-bullet-list bento-tupoksi-list">
                  {item.tasks.map((task, idx) => (
                    <li key={idx}>
                      <Icons.Check size={14} />
                      <span>{task}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>

        <div id="chap-divisi" className="bento-chapter-header bento-full-row-header">
          <div className="bento-chapter-row">
            <span className="bento-chapter-num">03</span>
            <span className="bento-chapter-kicker">DIVISI &amp; TANTANGAN</span>
            <span className="bento-chapter-line" aria-hidden="true" />
          </div>
          <h2 className="bento-row-title">Responsibility &amp; Problems</h2>
        </div>

        {divisionsOverview.map((div) => (
          <div
            key={div.id}
            style={{ '--div-color': div.color }}
            className="bento-card bento-glass-editorial bento-division-card stagger-item"
            data-tilt-max="3.5"
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
          >
            <span className="bento-division-accent" aria-hidden="true" />
            <div className="bento-division-header">
              <div className="bento-division-icon">
                <Icons.Layers size={22} />
              </div>
              <div>
                <h3 className="bento-division-name">{div.name}</h3>
                <div className="bento-division-tagline">{div.tagline}</div>
              </div>
            </div>

            <p className="bento-division-desc">{div.desc}</p>

            <div className="bento-sub-title">Tugas Kunci Divisi</div>
            <ul className="bento-bullet-list">
              {div.responsibilities.map((resp, i) => (
                <li key={i}>
                  <Icons.Check size={14} />
                  <span>{resp}</span>
                </li>
              ))}
            </ul>

            <div className="bento-bottleneck-box">
              <div className="bento-bottleneck-title">
                <Icons.Zap size={13} />
                <span>Problems</span>
              </div>
              <p className="bento-bottleneck-desc">{div.bottlenecks}</p>
            </div>
          </div>
        ))}

        <div id="chap-proker" className="bento-chapter-header bento-full-row-header">
          <div className="bento-chapter-row">
            <span className="bento-chapter-num">04</span>
            <span className="bento-chapter-kicker">PROGRAM KERJA</span>
            <span className="bento-chapter-line" aria-hidden="true" />
          </div>
          <h2 className="bento-row-title">Program Kerja Unit Infokom</h2>
        </div>

        <div className="bento-card bento-glass-smoked bento-proker-card stagger-item">
          <div className="bento-proker-header-flex">
            <div>
              <h3 className="bento-card-title">
                {activeYear === '2026' ? 'Eskalasi Karya (2026)' : 'Sinergi Pradipa (2025)'}
              </h3>
              <p className="bento-card-desc" style={{ marginBottom: 0 }}>
                {activeYear === '2026'
                  ? 'Fokus pada automasi data, konten multimedia kreatif, dan digitalisasi layanan HIMASKOM.'
                  : 'Fokus pada perombakan identitas media visual, podcast, dan restrukturisasi database unit.'}
              </p>
            </div>

            <div className="bento-year-toggle">
              <button
                type="button"
                onPointerMove={handleMagneticMove}
                onPointerLeave={handleMagneticLeave}
                className={`bento-year-btn magnetic-btn ${activeYear === '2026' ? 'active' : ''}`}
                onClick={() => {
                  playTick();
                  triggerHaptic(10);
                  setActiveYear('2026');
                  setActiveProkerScale('ALL');
                }}
              >
                2026 (Eskalasi Karya)
              </button>
              <button
                type="button"
                onPointerMove={handleMagneticMove}
                onPointerLeave={handleMagneticLeave}
                className={`bento-year-btn magnetic-btn ${activeYear === '2025' ? 'active' : ''}`}
                onClick={() => {
                  playTick();
                  triggerHaptic(10);
                  setActiveYear('2025');
                  setActiveProkerScale('ALL');
                }}
              >
                2025 (Sinergi Pradipa)
              </button>
            </div>
          </div>

          <div className="bento-proker-intel-bar">
            <div className="bento-proker-summary">
              <div className="bento-proker-stat">
                <span className="bento-proker-stat-label">Total Anggaran</span>
                <span className="bento-proker-budget-total">{formatRupiah(prokerSummary.totalBudget)}</span>
              </div>
              <span className="bento-proker-stat-sep" aria-hidden="true" />
              <span className="bento-proker-stat-text">
                {activePrograms.length} Program · {prokerSummary.besarCount} Besar · {prokerSummary.sedangCount} Sedang · {prokerSummary.kecilCount} Kecil
              </span>
            </div>

            <div className="bento-scale-filter" role="tablist" aria-label="Filter skala program kerja">
              {PROKER_SCALE_FILTERS.map((scaleOpt) => {
                const count =
                  scaleOpt.id === 'ALL'
                    ? activePrograms.length
                    : scaleOpt.id === 'BESAR'
                      ? prokerSummary.besarCount
                      : scaleOpt.id === 'SEDANG'
                        ? prokerSummary.sedangCount
                        : prokerSummary.kecilCount;
                return (
                  <button
                    key={scaleOpt.id}
                    type="button"
                    role="tab"
                    aria-selected={activeProkerScale === scaleOpt.id}
                    className={`bento-scale-filter-btn ${activeProkerScale === scaleOpt.id ? 'active' : ''}`}
                    onClick={() => {
                      playTick();
                      triggerHaptic(10);
                      setActiveProkerScale(scaleOpt.id);
                    }}
                  >
                    {scaleOpt.label} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          <div key={`${activeYear}-${activeProkerScale}`} className="bento-switch-panel bento-proker-mosaic">
            {visiblePrograms.map((proker, idx) => (
              <div
                key={`${activeYear}-${proker.name}-${idx}`}
                className="bento-proker-tile"
                data-tilt-max="4"
                onPointerMove={handlePointerMove}
                onPointerLeave={handlePointerLeave}
              >
                <div className="bento-proker-tile-header">
                  <span className={`bento-scale-badge is-scale-${proker.scale.toLowerCase()}`}>
                    {proker.scale}
                  </span>
                  <span className="bento-budget-badge">{proker.budget}</span>
                </div>
                <h4 className="bento-proker-name">{proker.name}</h4>
                <div className="bento-proker-pj">PJ: {proker.pj}</div>
                {proker.pjSchedule?.length > 0 && (
                  <ul className="bento-proker-schedule" aria-label={`Jadwal piket ${proker.name}`}>
                    {proker.pjSchedule.map((slot) => (
                      <li key={slot.days} className="bento-proker-schedule-item">
                        <span className="bento-proker-schedule-day">{slot.days}</span>
                        <span className="bento-proker-schedule-person">{slot.person}</span>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="bento-proker-tujuan">
                  <strong>Tujuan:</strong> {proker.tujuan}
                </div>
                <div className="bento-proker-target">Target: {proker.target}</div>
              </div>
            ))}
          </div>
        </div>

        <div id="chap-bacaan" className="bento-chapter-header">
          <span className="bento-chapter-num">05</span>
          <span className="bento-chapter-kicker">REFERENSI &amp; BACAAN</span>
          <span className="bento-chapter-line" aria-hidden="true" />
        </div>

        <div
          className="bento-card bento-glass-luminous bento-reading-card stagger-item"
          onPointerMove={handleSpotlightMove}
          onPointerLeave={handleSpotlightLeave}
        >
          <div className="bento-reading-copy">
            <h3 className="bento-card-title">Bahan Bacaan Persiapan</h3>
            <p className="bento-card-desc" style={{ marginBottom: 0 }}>
              kalo ebooks yang dulu aku baca waktu mimpin. kalo yang dari matkul, beberapa materi for leadership things yang guna buat nanti u leads ur unit
            </p>
          </div>
          <div className="bento-card-action bento-card-action--row">
            <a
              href={READING_DRIVE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="bento-action-btn magnetic-btn"
              onPointerMove={handleMagneticMove}
              onPointerLeave={handleMagneticLeave}
              onClick={() => {
                playTick();
                triggerHaptic(15);
              }}
            >
              <Icons.Folder size={18} />
              <span>Click sini yaa</span>
              <Icons.ExternalLink size={14} />
            </a>
            <button
              type="button"
              className={`bento-secondary-btn ${copiedKey === 'reading-drive' ? 'is-copied' : ''}`}
              onClick={() => handleCopyText('reading-drive', READING_DRIVE_URL)}
            >
              {copiedKey === 'reading-drive' ? <Icons.Check size={14} /> : <Icons.Copy size={14} />}
              <span>{copiedKey === 'reading-drive' ? 'Link Disalin' : 'Salin Link'}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default LeadershipPage;
