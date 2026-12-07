import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useGoBack } from '../hooks/useGoBack';
import LogoIcon from '../components/LogoIcon';
import { triggerHaptic } from '../utils/haptics';
import {
  handleMagneticMove,
  handleMagneticLeave,
} from '../utils/pointerMove';
import { useStaggerReveal } from '../hooks/useStaggerReveal';
import { playTick, playSuccessPop } from '../utils/audio';
import { copyToClipboard } from '../utils/clipboard';
import { scheduleCloudPush } from '../utils/cloudSync';
import { semestersData } from '../data/masteranData';
import '../styles/MasteranPage.css';

const PINNED_STORAGE_KEY = 'lycoris_masteran_pinned';
const QUICK_SEARCH_SUGGESTIONS = ['Praktikum', 'Jaringan', 'Sistem Digital', 'Basis Data', 'Capstone'];

const Icons = {
  Search: ({ size = 17 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  ),
  ExternalLink: ({ size = 14 }) => (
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
  Check: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  Star: ({ size = 14, filled = false }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  ),
  X: ({ size = 15 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  ),
  Folder: ({ size = 15 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
    </svg>
  ),
  Sparkle: ({ size = 24 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
    </svg>
  ),
};

function readStoredPins() {
  try {
    const raw = localStorage.getItem(PINNED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item) => item && typeof item.key === 'string' && typeof item.subject === 'string')
      : [];
  } catch {
    return [];
  }
}

const isPraktikumSubject = (subject) => /praktikum/i.test(subject);

const formatFolderCode = (id) => (typeof id === 'number' ? String(id).padStart(2, '0') : String(id));

const getFolderStatus = (id) => {
  if (id === 7) return 'Berjalan';
  if (id === 8) return 'Segera';
  return null;
};

const getFolderGroupEyebrow = (semester) => {
  if (semester.category === 'projects') return 'PROYEK AKHIR · KELAS BERAD';
  if (semester.category === 'tingkat1') return 'TAHUN 1 · ARSIP ZIP';
  if (semester.category === 'tingkat2') return 'TAHUN 2 · ARSIP ZIP';
  if (semester.category === 'tingkat3') return 'TAHUN 3 · ARSIP ZIP';
  return 'TAHUN 4 · ARSIP ZIP';
};

function renderHighlightedText(text, query) {
  const clean = query.trim();
  if (!clean) return text;

  const lowerText = text.toLowerCase();
  const lowerQuery = clean.toLowerCase();
  const parts = [];
  let cursor = 0;
  let matchIdx = lowerText.indexOf(lowerQuery, cursor);
  let partKey = 0;

  while (matchIdx !== -1) {
    if (matchIdx > cursor) {
      parts.push(text.slice(cursor, matchIdx));
    }
    const matchedSegment = text.slice(matchIdx, matchIdx + clean.length);
    parts.push(
      <mark key={`m-${partKey}`} className="vault-highlight">
        {matchedSegment}
      </mark>
    );
    partKey += 1;
    cursor = matchIdx + clean.length;
    matchIdx = lowerText.indexOf(lowerQuery, cursor);
  }

  if (cursor < text.length) {
    parts.push(text.slice(cursor));
  }

  return parts.length > 0 ? parts : text;
}

const MasteranPage = () => {
  const goBack = useGoBack();
  const staggerRef = useStaggerReveal();

  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [subjectTypeFilter, setSubjectTypeFilter] = useState('all');
  const [activeSemesterId, setActiveSemesterId] = useState(semestersData[0].id);
  const [copiedId, setCopiedId] = useState(null);
  const [copiedDock, setCopiedDock] = useState(false);
  const [pinnedSubjects, setPinnedSubjects] = useState(() => readStoredPins());
  const [isPinnedOpen, setIsPinnedOpen] = useState(true);
  const [confirmResetPins, setConfirmResetPins] = useState(false);

  const copyTimeoutRef = useRef(null);
  const copyDockTimeoutRef = useRef(null);
  const resetPinTimeoutRef = useRef(null);
  const searchInputRef = useRef(null);
  const sidebarRef = useRef(null);

  const cleanQuery = searchQuery.trim().toLowerCase();
  const isSearchActive = isSearchFocused || Boolean(cleanQuery);
  const isCrossFolderMode = Boolean(cleanQuery) || subjectTypeFilter === 'pinned';

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current);
      if (copyDockTimeoutRef.current) clearTimeout(copyDockTimeoutRef.current);
      if (resetPinTimeoutRef.current) clearTimeout(resetPinTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    const handleHydrate = () => {
      setPinnedSubjects(readStoredPins());
    };
    window.addEventListener('lycoris:sync-hydrated', handleHydrate);
    return () => window.removeEventListener('lycoris:sync-hydrated', handleHydrate);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(PINNED_STORAGE_KEY, JSON.stringify(pinnedSubjects));
      scheduleCloudPush('masteran');
    } catch {
    }
  }, [pinnedSubjects]);

  // Mobile: the folder strip scrolls sideways; centre the active chip without touching page scroll.
  useEffect(() => {
    const strip = sidebarRef.current;
    if (!strip || !window.matchMedia('(max-width: 860px)').matches) return;
    const btn = strip.querySelector('[aria-current="true"]');
    if (!btn) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const target = btn.offsetLeft - (strip.clientWidth - btn.offsetWidth) / 2;
    strip.scrollTo({ left: Math.max(0, target), behavior: reduce ? 'auto' : 'smooth' });
  }, [activeSemesterId]);

  useEffect(() => {
    const handleGlobalKey = (e) => {
      const tag = e.target?.tagName;
      const isEditable = tag === 'INPUT' || tag === 'TEXTAREA' || e.target?.isContentEditable;

      if ((e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
        if (isEditable && e.key === '/') return;
        if (searchInputRef.current) {
          e.preventDefault();
          searchInputRef.current.focus();
        }
        return;
      }

      if (e.key === 'Escape' && document.activeElement === searchInputRef.current) {
        if (searchQuery) {
          setSearchQuery('');
        } else {
          searchInputRef.current.blur();
        }
        return;
      }

      if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && !isEditable && !cleanQuery && subjectTypeFilter !== 'pinned') {
        e.preventDefault();
        const currentIdx = semestersData.findIndex((s) => s.id === activeSemesterId);
        const safeIdx = currentIdx === -1 ? 0 : currentIdx;
        const nextIdx = e.key === 'ArrowUp'
          ? (safeIdx - 1 + semestersData.length) % semestersData.length
          : (safeIdx + 1) % semestersData.length;
        playTick();
        setActiveSemesterId(semestersData[nextIdx].id);
      }
    };

    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [searchQuery, cleanQuery, subjectTypeFilter, activeSemesterId]);

  const pinnedKeys = useMemo(() => new Set(pinnedSubjects.map((p) => p.key)), [pinnedSubjects]);

  const academicFolders = useMemo(() => semestersData.filter((s) => s.category !== 'projects'), []);
  const projectFolders = useMemo(() => semestersData.filter((s) => s.category === 'projects'), []);

  const { totalSubjectsCount, teoriCount, praktikumCount } = useMemo(() => {
    let total = 0;
    let praktikum = 0;
    semestersData.forEach((sem) => {
      sem.subjects.forEach((sub) => {
        total += 1;
        if (isPraktikumSubject(sub)) praktikum += 1;
      });
    });
    return {
      totalSubjectsCount: total,
      teoriCount: total - praktikum,
      praktikumCount: praktikum,
    };
  }, []);

  const uniquePinnedFolderCount = useMemo(
    () => new Set(pinnedSubjects.map((p) => p.semesterId)).size,
    [pinnedSubjects]
  );

  const matchesTypeFilter = useMemo(() => {
    return (semester, subject) => {
      if (subjectTypeFilter === 'teori') return !isPraktikumSubject(subject);
      if (subjectTypeFilter === 'praktikum') return isPraktikumSubject(subject);
      if (subjectTypeFilter === 'pinned') return pinnedKeys.has(`${semester.id}::${subject}`);
      return true;
    };
  }, [subjectTypeFilter, pinnedKeys]);

  const activeSemester = useMemo(
    () => semestersData.find((s) => s.id === activeSemesterId) || semestersData[0],
    [activeSemesterId]
  );

  const activeFolderSubjects = useMemo(
    () => activeSemester.subjects.filter((sub) => matchesTypeFilter(activeSemester, sub)),
    [activeSemester, matchesTypeFilter]
  );

  const globalMatches = useMemo(() => {
    if (!isCrossFolderMode) return [];
    const results = [];
    semestersData.forEach((semester) => {
      const folderMetaMatches = Boolean(cleanQuery) && (
        semester.title.toLowerCase().includes(cleanQuery) ||
        String(semester.id).toLowerCase().includes(cleanQuery) ||
        Boolean(semester.customMessage && semester.customMessage.toLowerCase().includes(cleanQuery))
      );

      semester.subjects.forEach((subject) => {
        if (!matchesTypeFilter(semester, subject)) return;
        if (!cleanQuery || folderMetaMatches || subject.toLowerCase().includes(cleanQuery)) {
          results.push({
            key: `${semester.id}::${subject}`,
            semester,
            subject,
          });
        }
      });
    });
    return results;
  }, [isCrossFolderMode, cleanQuery, matchesTypeFilter]);

  const togglePinSubject = (semester, subject) => {
    const key = `${semester.id}::${subject}`;
    const exists = pinnedKeys.has(key);
    if (exists) {
      playTick();
      triggerHaptic(10);
      setPinnedSubjects((prev) => prev.filter((item) => item.key !== key));
    } else {
      playSuccessPop();
      triggerHaptic(14);
      setPinnedSubjects((prev) => [
        ...prev,
        {
          key,
          semesterId: semester.id,
          semesterTitle: semester.title,
          subject,
          link: semester.link || null,
        },
      ]);
      setIsPinnedOpen(true);
    }
  };

  const handleCopyLink = async (id, link) => {
    if (!link) return;
    try {
      if (!(await copyToClipboard(link))) return;
      playSuccessPop();
      triggerHaptic(15);
      setCopiedId(id);
      if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current);
      copyTimeoutRef.current = setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.warn(`[Lycoris Masteran] Failed to copy link for "${id}" to clipboard:`, err);
    }
  };

  const handleCopyPinnedDock = async () => {
    if (!pinnedSubjects.length) return;
    const grouped = new Map();
    pinnedSubjects.forEach((pin) => {
      if (!grouped.has(pin.semesterTitle)) {
        grouped.set(pin.semesterTitle, { link: pin.link, subjects: [] });
      }
      grouped.get(pin.semesterTitle).subjects.push(pin.subject);
    });

    const lines = Array.from(grouped.entries()).map(([title, info]) => {
      const itemsText = info.subjects.map((s) => `  - ${s}`).join('\n');
      const linkLine = info.link ? `  Drive: ${info.link}\n` : '';
      return `* ${title}\n${linkLine}${itemsText}`;
    });

    try {
      if (!(await copyToClipboard(`Laci Matkul Masteran LYCORIS:\n${lines.join('\n')}`))) return;
      playSuccessPop();
      triggerHaptic(15);
      setCopiedDock(true);
      if (copyDockTimeoutRef.current) clearTimeout(copyDockTimeoutRef.current);
      copyDockTimeoutRef.current = setTimeout(() => setCopiedDock(false), 2000);
    } catch {
    }
  };

  const handleTypeFilterChange = (nextFilter) => {
    playTick();
    triggerHaptic(10);
    setSubjectTypeFilter(nextFilter);
    if (nextFilter === 'teori' || nextFilter === 'praktikum') {
      const currentCount = activeSemester.subjects.filter((sub) =>
        nextFilter === 'praktikum' ? isPraktikumSubject(sub) : !isPraktikumSubject(sub)
      ).length;
      if (currentCount === 0) {
        const fallbackFolder = semestersData.find((sem) =>
          sem.subjects.some((sub) =>
            nextFilter === 'praktikum' ? isPraktikumSubject(sub) : !isPraktikumSubject(sub)
          )
        );
        if (fallbackFolder) {
          setActiveSemesterId(fallbackFolder.id);
        }
      }
    }
  };

  const selectFolder = (id) => {
    playTick();
    triggerHaptic(10);
    if (cleanQuery) setSearchQuery('');
    if (subjectTypeFilter === 'pinned') setSubjectTypeFilter('all');
    setActiveSemesterId(id);
  };

  const requestResetPins = () => {
    playTick();
    triggerHaptic(10);
    setConfirmResetPins(true);
    if (resetPinTimeoutRef.current) clearTimeout(resetPinTimeoutRef.current);
    resetPinTimeoutRef.current = setTimeout(() => {
      setConfirmResetPins(false);
    }, 5000);
  };

  const cancelResetPins = () => {
    if (resetPinTimeoutRef.current) clearTimeout(resetPinTimeoutRef.current);
    playTick();
    setConfirmResetPins(false);
  };

  const confirmResetPinsAction = () => {
    if (resetPinTimeoutRef.current) clearTimeout(resetPinTimeoutRef.current);
    setConfirmResetPins(false);
    playTick();
    triggerHaptic(14);
    setPinnedSubjects([]);
  };

  const typeFilterTabs = [
    { id: 'all', label: `Semua (${totalSubjectsCount})` },
    { id: 'teori', label: `Teori (${teoriCount})` },
    { id: 'praktikum', label: `Praktikum (${praktikumCount})` },
    { id: 'pinned', label: `Di-pin (${pinnedSubjects.length})` },
  ];

  const getFilteredCountForFolder = (semester) => {
    if (subjectTypeFilter === 'teori') {
      return semester.subjects.filter((s) => !isPraktikumSubject(s)).length;
    }
    if (subjectTypeFilter === 'praktikum') {
      return semester.subjects.filter((s) => isPraktikumSubject(s)).length;
    }
    if (subjectTypeFilter === 'pinned') {
      return semester.subjects.filter((s) => pinnedKeys.has(`${semester.id}::${s}`)).length;
    }
    return semester.subjects.length;
  };

  const renderFolderButton = (semester) => {
    const isActive = !isCrossFolderMode && activeSemester.id === semester.id;
    const isDossier = semester.category === 'projects';
    const statusLabel = getFolderStatus(semester.id);
    const semPinnedCount = semester.subjects.filter((s) => pinnedKeys.has(`${semester.id}::${s}`)).length;
    const itemCount = getFilteredCountForFolder(semester);

    return (
      <button
        key={semester.id}
        type="button"
        onClick={() => selectFolder(semester.id)}
        className={`vault-folder-btn ${isActive ? 'is-active' : ''} ${isDossier ? 'is-dossier' : ''} ${itemCount === 0 ? 'is-empty-filter' : ''}`}
        aria-current={isActive ? 'true' : undefined}
      >
        <span className="vault-folder-code">{formatFolderCode(semester.id)}</span>
        <span className="vault-folder-meta">
          <span className="vault-folder-name">{semester.title}</span>
          {statusLabel && <span className="vault-folder-status">{statusLabel}</span>}
        </span>
        <span className="vault-folder-right">
          {semPinnedCount > 0 && (
            <span className="vault-folder-pin" title={`${semPinnedCount} matkul di-pin`}>
              <Icons.Star size={11} filled />
              <span>{semPinnedCount}</span>
            </span>
          )}
          <span className="vault-folder-count">{itemCount}</span>
        </span>
      </button>
    );
  };

  const activePinnedCount = activeSemester.subjects.filter((s) =>
    pinnedKeys.has(`${activeSemester.id}::${s}`)
  ).length;
  const activeStatus = getFolderStatus(activeSemester.id);

  return (
    <div ref={staggerRef} className="modules-page masteran-vault-page animate-fade-in">
      <div className="scroll-progress-bar" aria-hidden="true" />
      <div className="living-canvas-backdrop living-canvas--masteran" aria-hidden="true">
        <picture className="living-canvas-picture">
          <source media="(max-width: 900px)" srcSet="/images/masteran-bg-mobile.webp" type="image/webp" />
          <source srcSet="/images/masteran-bg-desktop.webp" type="image/webp" />
          <img
            className="living-canvas-photo"
            src="/images/masteran-bg.jpeg"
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

      <header className={`page-intro-header masteran-header ${isSearchActive ? 'is-search-active' : ''}`}>
        <h1 className="modules-title masteran-title" aria-label="MASTERAN PUNYA KU NIEH">
          <span className="masteran-title-line">
            <span className="masteran-title-line-inner masteran-title-line-inner--1 text-aurora-kinetic">
              MASTERAN
            </span>
          </span>
          <span className="masteran-title-line">
            <span className="masteran-title-line-inner masteran-title-line-inner--2 text-aurora-kinetic">
              PUNYA KU NIEH
            </span>
          </span>
        </h1>
        <span className="masteran-header-rule" aria-hidden="true" />
        <div className="page-intro-note masteran-note">
          <div className="masteran-note-body">
            <span className="masteran-note-icon" aria-hidden="true"><Icons.Folder size={16} /></span>
            <p>
              cause of different curriculum, jadinya banyak yang beda tiap semesternya. tinggal cari-cari dah tuh mana matkul yang lagi kamu ambil. isinya dah jadi zip and sizenya beda-beda hehe. yaa siapa tau kepake luv nieh masteran.
            </p>
          </div>
        </div>
      </header>

      <div className="vault-command-bar">
        <div className={`search-input-wrapper ${cleanQuery ? 'is-searching' : ''}`}>
          <span className="search-icon" aria-hidden="true">
            <Icons.Search size={17} />
          </span>
          <input
            ref={searchInputRef}
            type="text"
            className="search-input"
            placeholder="cari matkul, praktikum, atau folder di sini..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setIsSearchFocused(true)}
            onBlur={() => setIsSearchFocused(false)}
            aria-label="Cari mata kuliah"
          />
          {!searchQuery && (
            <span className="search-kbd-group" aria-hidden="true">
              <kbd className="search-kbd-hint">/</kbd>
              <kbd className="search-kbd-hint">Ctrl K</kbd>
            </span>
          )}
          {searchQuery && (
            <button
              type="button"
              className="search-clear-btn"
              onClick={() => {
                playTick();
                triggerHaptic(10);
                setSearchQuery('');
              }}
              title="hapus pencarian"
              aria-label="hapus pencarian"
            >
              <Icons.X size={15} />
            </button>
          )}
        </div>

        <div className="vault-type-filters" role="tablist" aria-label="Filter jenis mata kuliah">
          {typeFilterTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={subjectTypeFilter === tab.id}
              className={`vault-type-btn ${subjectTypeFilter === tab.id ? 'active' : ''}`}
              onClick={() => handleTypeFilterChange(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {pinnedSubjects.length === 0 ? (
        <div className="pinned-shelf pinned-shelf--empty">
          <span className="pinned-empty-text">
            <Icons.Star size={14} /> click matkul mana pun di brankas buat disimpen ke laci semester yaa
          </span>
        </div>
      ) : (
        <section className="pinned-shelf" aria-label="Laci Matkul Kamu">
          <div className="pinned-shelf-header">
            <div className="pinned-shelf-summary">
              <span className="pinned-shelf-title">
                <Icons.Star size={14} filled />
                <span>Laci Matkul Kamu</span>
              </span>
              <span className="pinned-shelf-counts">
                {pinnedSubjects.length} Matkul · {uniquePinnedFolderCount} Folder Drive
              </span>
            </div>
            <div className="pinned-shelf-controls">
              <button
                type="button"
                className={`pinned-control-btn is-copy ${copiedDock ? 'is-copied' : ''}`}
                onClick={handleCopyPinnedDock}
              >
                {copiedDock ? '✓ Disalin' : 'salin laci'}
              </button>
              <button
                type="button"
                className="pinned-control-btn"
                onClick={() => setIsPinnedOpen((v) => !v)}
                aria-expanded={isPinnedOpen}
              >
                {isPinnedOpen ? 'lipat' : 'buka'}
              </button>
              {!confirmResetPins ? (
                <button
                  type="button"
                  className="pinned-control-btn is-danger"
                  onClick={requestResetPins}
                >
                  reset pin
                </button>
              ) : (
                <span className="pinned-reset-confirm" role="alert">
                  <button
                    type="button"
                    className="pinned-control-btn is-danger-confirm"
                    onClick={confirmResetPinsAction}
                  >
                    yaqin hapus?
                  </button>
                  <button
                    type="button"
                    className="pinned-control-btn"
                    onClick={cancelResetPins}
                  >
                    Batal
                  </button>
                </span>
              )}
            </div>
          </div>

          {isPinnedOpen && (
            <div className="pinned-chips-list">
              {pinnedSubjects.map((pin) => (
                <div key={pin.key} className="pinned-chip">
                  <button
                    type="button"
                    className="pinned-chip-sem"
                    onClick={() => selectFolder(pin.semesterId)}
                    title={`Buka folder ${pin.semesterTitle}`}
                  >
                    {typeof pin.semesterId === 'number' ? `Sem ${pin.semesterId}` : pin.semesterId}
                  </button>
                  <span className="pinned-chip-name">{pin.subject}</span>
                  {pin.link && (
                    <a
                      href={pin.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="pinned-chip-drive"
                      title={`Buka Drive ${pin.semesterTitle}`}
                    >
                      Drive <Icons.ExternalLink size={11} />
                    </a>
                  )}
                  <button
                    type="button"
                    className="pinned-chip-remove"
                    aria-label={`Lepas pin ${pin.subject}`}
                    onClick={() => {
                      playTick();
                      setPinnedSubjects((prev) => prev.filter((item) => item.key !== pin.key));
                    }}
                  >
                    <Icons.X size={13} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      <section className="vault-shell stagger-item" aria-label="Arsip Masteran">
        <aside ref={sidebarRef} className="vault-sidebar" aria-label="Daftar folder semester">
          <div className="vault-sidebar-group">
            <div className="vault-sidebar-label">semester 01-08</div>
            <div className="vault-folder-list">
              {academicFolders.map(renderFolderButton)}
            </div>
          </div>
          <div className="vault-sidebar-divider" aria-hidden="true" />
          <div className="vault-sidebar-group">
            <div className="vault-sidebar-label">kelas berad</div>
            <div className="vault-folder-list">
              {projectFolders.map(renderFolderButton)}
            </div>
          </div>
        </aside>

        <div className="vault-inspector">
          <div
            key={isCrossFolderMode ? `cross-${subjectTypeFilter}` : `folder-${activeSemester.id}-${subjectTypeFilter}`}
            className="vault-inspector-body"
          >
          {isCrossFolderMode ? (
            <>
              <div className="vault-match-header">
                <div>
                  <span className="vault-inspector-eyebrow">
                    {cleanQuery ? 'PENCARIAN LINTAS FOLDER' : 'KOLEKSI TERPILIH'}
                  </span>
                  <h2 className="vault-inspector-title">
                    {cleanQuery
                      ? `Hasil untuk "${searchQuery.trim()}"`
                      : 'Semua Matkul yang Di-pin'}
                  </h2>
                  <p className="vault-inspector-sub">
                    {globalMatches.length} item ditemukan di arsip
                  </p>
                </div>
                <button
                  type="button"
                  className="btn-copy-link"
                  onClick={() => {
                    playTick();
                    setSearchQuery('');
                    if (subjectTypeFilter === 'pinned') {
                      setSubjectTypeFilter('all');
                    }
                  }}
                >
                  <Icons.Folder size={14} />
                  <span>{cleanQuery ? 'bersihkan pencarian' : 'back ke Folder'}</span>
                </button>
              </div>

              {globalMatches.length === 0 ? (
                <div className="vault-empty-state">
                  <div className="vault-empty-icon">
                    <Icons.Sparkle size={26} />
                  </div>
                  <h3>
                    {subjectTypeFilter === 'pinned' && !cleanQuery
                      ? 'belom ada matkul di-pin luv'
                      : 'gaa ada tuh matkul luv...'}
                  </h3>
                  <p>
                    {subjectTypeFilter === 'pinned' && !cleanQuery
                      ? 'pilih salah satu folder semester, abis ntu tap matkul yang lagi kamu ambil buat disimpen di sini yaa.'
                      : 'Coba kata kunci lain atau tap salah satu saran cepat di bawah yaa!'}
                  </p>
                  {cleanQuery && (
                    <div className="vault-suggestion-chips">
                      {QUICK_SEARCH_SUGGESTIONS.map((suggestion) => (
                        <button
                          key={suggestion}
                          type="button"
                          className="vault-suggestion-btn"
                          onClick={() => {
                            playTick();
                            setSearchQuery(suggestion);
                          }}
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  )}
                  <button
                    type="button"
                    className="btn-primary magnetic-btn"
                    onPointerMove={handleMagneticMove}
                    onPointerLeave={handleMagneticLeave}
                    onClick={() => {
                      playTick();
                      triggerHaptic(12);
                      setSearchQuery('');
                      setSubjectTypeFilter('all');
                    }}
                  >
                    munculin semua matkul
                  </button>
                </div>
              ) : (
                <div className="vault-match-list">
                  {globalMatches.map(({ key, semester, subject }) => {
                    const isPinned = pinnedKeys.has(key);
                    const isPraktikum = isPraktikumSubject(subject);
                    const shortFolder = typeof semester.id === 'number'
                      ? `Sem ${semester.id}`
                      : semester.id;

                    return (
                      <div
                        key={key}
                        className={`vault-match-row ${isPinned ? 'is-pinned' : ''}`}
                      >
                        <button
                          type="button"
                          className="vault-match-main"
                          aria-pressed={isPinned}
                          onClick={() => togglePinSubject(semester, subject)}
                        >
                          <span className="vault-subject-star">
                            <Icons.Star size={14} filled={isPinned} />
                          </span>
                          <span className="vault-subject-text">
                            {renderHighlightedText(subject, searchQuery)}
                          </span>
                          {isPraktikum && (
                            <span className="vault-pract-tag">Praktikum</span>
                          )}
                        </button>
                        <div className="vault-match-actions">
                          <button
                            type="button"
                            className="vault-match-folder-btn"
                            onClick={() => selectFolder(semester.id)}
                            title={`Buka folder ${semester.title}`}
                          >
                            {shortFolder}
                          </button>
                          {semester.link && (
                            <a
                              href={semester.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="vault-match-drive"
                              title={`Buka Drive ${semester.title}`}
                            >
                              <span>Drive</span>
                              <Icons.ExternalLink size={12} />
                            </a>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          ) : (
            <>
              <div className="vault-inspector-header">
                <div className="vault-inspector-heading">
                  <div className="vault-eyebrow-row">
                    <span className="vault-inspector-eyebrow">
                      {getFolderGroupEyebrow(activeSemester)}
                    </span>
                    {activeStatus && (
                      <span className="vault-status-chip">{activeStatus}</span>
                    )}
                  </div>
                  <h2 className="vault-inspector-title">{activeSemester.title}</h2>
                  <p className="vault-inspector-sub">
                    {activeFolderSubjects.length} dari {activeSemester.subjects.length} item ditampilkan
                    {activePinnedCount > 0 ? ` · ${activePinnedCount} di-pin` : ''}
                  </p>
                </div>

                {activeSemester.link && (
                  <div className="vault-inspector-actions">
                    <a
                      href={activeSemester.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      onPointerMove={handleMagneticMove}
                      onPointerLeave={handleMagneticLeave}
                      className="btn-info magnetic-btn vault-drive-btn"
                    >
                      <span>click sini yee</span>
                      <Icons.ExternalLink size={14} />
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopyLink(activeSemester.id, activeSemester.link)}
                      onPointerMove={handleMagneticMove}
                      onPointerLeave={handleMagneticLeave}
                      className={`btn-copy-link magnetic-btn ${copiedId === activeSemester.id ? 'is-copied' : ''}`}
                      title="Salin Link Google Drive"
                      aria-label={`Salin link Google Drive ${activeSemester.title}`}
                    >
                      {copiedId === activeSemester.id ? <Icons.Check size={14} /> : <Icons.Copy size={14} />}
                      <span>{copiedId === activeSemester.id ? 'Disalin' : 'Salin Link'}</span>
                    </button>
                  </div>
                )}
              </div>

              {activeSemester.customMessage && (
                <div className="vault-custom-note">
                  <span className="vault-custom-note-label">catatan:</span>
                  <span>{activeSemester.customMessage}</span>
                </div>
              )}

              {activeFolderSubjects.length === 0 ? (
                <div className="vault-empty-state vault-empty-state--compact">
                  <p>
                    gaa adaa matkulnya <strong>{subjectTypeFilter}</strong> di {activeSemester.title}.
                  </p>
                  <button
                    type="button"
                    className="btn-copy-link"
                    onClick={() => handleTypeFilterChange('all')}
                  >
                    Tampilkan Semua di Folder Ini
                  </button>
                </div>
              ) : (
                <div className="vault-subject-grid">
                  {activeFolderSubjects.map((subject) => {
                    const isPinned = pinnedKeys.has(`${activeSemester.id}::${subject}`);
                    const isPraktikum = isPraktikumSubject(subject);

                    return (
                      <button
                        key={subject}
                        type="button"
                        aria-pressed={isPinned}
                        className={`vault-subject-row ${isPinned ? 'is-pinned' : ''}`}
                        onClick={() => togglePinSubject(activeSemester, subject)}
                      >
                        <span className="vault-subject-star">
                          <Icons.Star size={14} filled={isPinned} />
                        </span>
                        <span className="vault-subject-text">{subject}</span>
                        {isPraktikum && (
                          <span className="vault-pract-tag">Praktikum</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default MasteranPage;
