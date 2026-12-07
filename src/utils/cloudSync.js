import { STORAGE_KEY, META_STORAGE_KEY, NOTES_STORAGE_KEY } from '../data/modulesData.js';

const PINNED_STORAGE_KEY = 'lycoris_masteran_pinned';
const RULES_STAMP_KEY = 'lycoris_rules_stamped';
const RULES_SETUP_KEY = 'lycoris_rules_setup';
const SYNC_META_KEY = 'lycoris_sync_meta';

const SYNC_ENDPOINT = '/api/sync';
const PUSH_DEBOUNCE_MS = 1200;
const PULL_THROTTLE_MS = 15000;
const SECTIONS = ['modules', 'masteran', 'rules'];

let pushTimerId = null;
let pendingPush = false;
let isSyncing = false;
let changeSeq = 0;
let lastPullAt = 0;
let lastSectionJson = null;

function readJson(key, fallback) {
  if (typeof localStorage === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (Array.isArray(fallback)) {
      return Array.isArray(parsed) ? parsed : fallback;
    }
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
  }
}

function readSyncMeta() {
  const fallback = {
    sectionUpdatedAt: { modules: 0, masteran: 0, rules: 0 },
    lastEtag: null,
  };
  const parsed = readJson(SYNC_META_KEY, fallback);
  const ts = parsed.sectionUpdatedAt || {};
  return {
    sectionUpdatedAt: {
      modules: Number(ts.modules) || 0,
      masteran: Number(ts.masteran) || 0,
      rules: Number(ts.rules) || 0,
    },
    lastEtag: typeof parsed.lastEtag === 'string' && parsed.lastEtag ? parsed.lastEtag : null,
  };
}

function writeSyncMeta(meta) {
  writeJson(SYNC_META_KEY, meta);
}

function readLocalSectionData(section) {
  if (section === 'modules') {
    const notesRaw = readJson(NOTES_STORAGE_KEY, {});
    const cleanNotes = Object.fromEntries(
      Object.entries(notesRaw).filter(([, v]) => typeof v === 'string' && v.trim().length > 0)
    );
    return {
      modulesProgress: readJson(STORAGE_KEY, {}),
      modulesMeta: readJson(META_STORAGE_KEY, {}),
      modulesNotes: cleanNotes,
    };
  }
  if (section === 'masteran') {
    const pins = readJson(PINNED_STORAGE_KEY, []).filter(
      (item) => item && typeof item.key === 'string' && typeof item.subject === 'string'
    );
    return { masteranPinned: pins };
  }
  const rawStamp = readJson(RULES_STAMP_KEY, { stamps: {}, agreedAt: null });
  const stamps =
    rawStamp.stamps && typeof rawStamp.stamps === 'object' && !Array.isArray(rawStamp.stamps)
      ? rawStamp.stamps
      : {};
  const agreedAt = typeof rawStamp.agreedAt === 'string' ? rawStamp.agreedAt : null;
  return {
    rulesStamped: { stamps, agreedAt },
    rulesSetup: readJson(RULES_SETUP_KEY, {}),
  };
}

function readLocalState() {
  const meta = readSyncMeta();
  const mod = readLocalSectionData('modules');
  const mast = readLocalSectionData('masteran');
  const rules = readLocalSectionData('rules');
  const updatedAt = Math.max(
    meta.sectionUpdatedAt.modules,
    meta.sectionUpdatedAt.masteran,
    meta.sectionUpdatedAt.rules
  );

  return {
    version: 1,
    updatedAt,
    sectionUpdatedAt: { ...meta.sectionUpdatedAt },
    data: {
      ...mod,
      ...mast,
      ...rules,
    },
  };
}

function serializeSectionData(stateData, section) {
  if (section === 'modules') {
    return JSON.stringify({
      modulesProgress: stateData?.modulesProgress || {},
      modulesMeta: stateData?.modulesMeta || {},
      modulesNotes: stateData?.modulesNotes || {},
    });
  }
  if (section === 'masteran') {
    return JSON.stringify({
      masteranPinned: stateData?.masteranPinned || [],
    });
  }
  return JSON.stringify({
    rulesStamped: stateData?.rulesStamped || { stamps: {}, agreedAt: null },
    rulesSetup: stateData?.rulesSetup || {},
  });
}

function snapshotLocalSections() {
  return {
    modules: serializeSectionData(readLocalSectionData('modules'), 'modules'),
    masteran: serializeSectionData(readLocalSectionData('masteran'), 'masteran'),
    rules: serializeSectionData(readLocalSectionData('rules'), 'rules'),
  };
}

function hasAnyLocalData(state) {
  const d = state?.data || {};
  return (
    Object.values(d.modulesProgress || {}).some(Boolean) ||
    Object.keys(d.modulesMeta || {}).length > 0 ||
    Object.keys(d.modulesNotes || {}).length > 0 ||
    (d.masteranPinned || []).length > 0 ||
    Object.values(d.rulesStamped?.stamps || {}).some(Boolean) ||
    Object.values(d.rulesSetup || {}).some(Boolean)
  );
}

export function mergeSyncStates(localState, remoteState) {
  const localData = localState?.data || {};
  const remoteData = remoteState?.data || {};
  const localTimes = localState?.sectionUpdatedAt || {};
  const remoteTimes = remoteState?.sectionUpdatedAt || {};

  const mergedTimes = {};
  const mergedData = {};
  let localChanged = false;
  let remoteNeedsPush = false;

  for (const section of SECTIONS) {
    const lTs = Number(localTimes[section]) || 0;
    const rTs = Number(remoteTimes[section]) || 0;
    const lJson = serializeSectionData(localData, section);
    const rJson = serializeSectionData(remoteData, section);
    const differs = lJson !== rJson;

    const remoteWins = rTs > lTs;
    mergedTimes[section] = Math.max(lTs, rTs);

    const src = remoteWins ? remoteData : localData;
    if (section === 'modules') {
      mergedData.modulesProgress = src.modulesProgress || {};
      mergedData.modulesMeta = src.modulesMeta || {};
      mergedData.modulesNotes = src.modulesNotes || {};
    } else if (section === 'masteran') {
      mergedData.masteranPinned = src.masteranPinned || [];
    } else {
      mergedData.rulesStamped = src.rulesStamped || { stamps: {}, agreedAt: null };
      mergedData.rulesSetup = src.rulesSetup || {};
    }

    if (differs) {
      if (remoteWins) localChanged = true;
      else remoteNeedsPush = true;
    }
  }

  return {
    mergedState: {
      version: 1,
      updatedAt: Math.max(mergedTimes.modules, mergedTimes.masteran, mergedTimes.rules),
      sectionUpdatedAt: mergedTimes,
      data: mergedData,
    },
    localChanged,
    remoteNeedsPush,
  };
}

function applyMergedStateToLocal(mergedState, etag) {
  const d = mergedState.data;
  writeJson(STORAGE_KEY, d.modulesProgress);
  writeJson(META_STORAGE_KEY, d.modulesMeta);
  writeJson(NOTES_STORAGE_KEY, d.modulesNotes);
  writeJson(PINNED_STORAGE_KEY, d.masteranPinned);
  writeJson(RULES_STAMP_KEY, d.rulesStamped);
  writeJson(RULES_SETUP_KEY, d.rulesSetup);

  writeSyncMeta({
    sectionUpdatedAt: mergedState.sectionUpdatedAt,
    lastEtag: etag ?? readSyncMeta().lastEtag,
  });

  lastSectionJson = snapshotLocalSections();

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('lycoris:progress', { detail: d.modulesProgress }));
    window.dispatchEvent(new CustomEvent('lycoris:sync-hydrated', { detail: mergedState }));
  }
}

async function parseJsonIfAvailable(res) {
  const ct = (res.headers.get('content-type') || '').toLowerCase();
  if (!ct.includes('application/json')) return null;
  try {
    return await res.json();
  } catch {
    return null;
  }
}

async function pushToCloud({ keepalive = false, retryOnConflict = true } = {}) {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return;
  if (navigator.onLine === false) return;
  if (isSyncing && !keepalive) return;

  const meta = readSyncMeta();
  const seq = changeSeq;
  const payload = {
    state: readLocalState(),
    baseEtag: meta.lastEtag,
  };

  if (!keepalive) isSyncing = true;
  try {
    const res = await fetch(SYNC_ENDPOINT, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'X-Lycoris-Sync': '1',
      },
      body: JSON.stringify(payload),
      keepalive,
      cache: 'no-store',
    });

    const body = await parseJsonIfAvailable(res);
    if (!body) return;

    if (res.ok) {
      if (changeSeq === seq) pendingPush = false;
      writeSyncMeta({
        ...readSyncMeta(),
        lastEtag: body.etag ?? null,
      });
      return;
    }

    if (res.status === 409 && retryOnConflict && !keepalive) {
      const latestRemote = body.state;
      const latestEtag = body.etag ?? null;
      if (!latestRemote) {
        writeSyncMeta({ ...readSyncMeta(), lastEtag: latestEtag });
        return;
      }

      const { mergedState, localChanged, remoteNeedsPush } = mergeSyncStates(
        readLocalState(),
        latestRemote
      );

      if (localChanged) {
        applyMergedStateToLocal(mergedState, latestEtag);
      } else {
        writeSyncMeta({ ...readSyncMeta(), lastEtag: latestEtag });
      }

      if (remoteNeedsPush) {
        isSyncing = false;
        await pushToCloud({ keepalive: false, retryOnConflict: false });
      } else if (changeSeq === seq) {
        pendingPush = false;
      }
    }
  } catch {
  } finally {
    if (!keepalive) isSyncing = false;
    // An edit landed while this push was in flight: its timer fired into the isSyncing guard and was dropped. Re-arm.
    if (!keepalive && changeSeq !== seq && !pushTimerId) {
      pushTimerId = window.setTimeout(() => {
        pushTimerId = null;
        pushToCloud();
      }, PUSH_DEBOUNCE_MS);
    }
  }
}

export async function pullFromCloud({ force = false } = {}) {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return;
  if (navigator.onLine === false || isSyncing) return;

  const now = Date.now();
  if (!force && now - lastPullAt < PULL_THROTTLE_MS) return;
  lastPullAt = now;

  isSyncing = true;
  try {
    const res = await fetch(SYNC_ENDPOINT, {
      method: 'GET',
      headers: { 'X-Lycoris-Sync': '1' },
      cache: 'no-store',
    });

    if (!res.ok) return;
    const body = await parseJsonIfAvailable(res);
    if (!body || !('state' in body)) return;

    if (!body.state) {
      const localState = readLocalState();
      writeSyncMeta({ ...readSyncMeta(), lastEtag: null });
      if (hasAnyLocalData(localState)) {
        const seedTs = Date.now();
        const meta = readSyncMeta();
        for (const section of SECTIONS) {
          if (!meta.sectionUpdatedAt[section]) {
            meta.sectionUpdatedAt[section] = seedTs;
          }
        }
        writeSyncMeta(meta);
        pendingPush = true;
        isSyncing = false;
        await pushToCloud({ keepalive: false, retryOnConflict: false });
      }
      return;
    }

    const { mergedState, localChanged, remoteNeedsPush } = mergeSyncStates(
      readLocalState(),
      body.state
    );

    if (localChanged) {
      applyMergedStateToLocal(mergedState, body.etag ?? null);
    } else {
      writeSyncMeta({
        ...readSyncMeta(),
        lastEtag: body.etag ?? null,
      });
    }

    if (remoteNeedsPush || pendingPush) {
      pendingPush = true;
      isSyncing = false;
      await pushToCloud();
    }
  } catch {
  } finally {
    isSyncing = false;
  }
}

export function scheduleCloudPush(section) {
  if (typeof window === 'undefined' || !SECTIONS.includes(section)) return;
  if (!lastSectionJson) {
    lastSectionJson = snapshotLocalSections();
  }

  const currentJson = serializeSectionData(readLocalSectionData(section), section);
  if (currentJson === lastSectionJson[section]) return;

  lastSectionJson[section] = currentJson;
  const meta = readSyncMeta();
  meta.sectionUpdatedAt[section] = Date.now();
  writeSyncMeta(meta);

  changeSeq += 1;
  pendingPush = true;
  if (pushTimerId) window.clearTimeout(pushTimerId);
  pushTimerId = window.setTimeout(() => {
    pushTimerId = null;
    pushToCloud();
  }, PUSH_DEBOUNCE_MS);
}

function flushPendingPush() {
  if (!pendingPush) return;
  if (pushTimerId) {
    window.clearTimeout(pushTimerId);
    pushTimerId = null;
  }
  pushToCloud({ keepalive: true, retryOnConflict: false });
}

export function initCloudSync() {
  if (typeof window === 'undefined') return () => {};

  lastSectionJson = snapshotLocalSections();
  pullFromCloud({ force: true });

  const onVisibilityChange = () => {
    if (document.visibilityState === 'visible') {
      pullFromCloud();
    } else {
      flushPendingPush();
    }
  };

  const onOnline = () => {
    if (pendingPush) {
      flushPendingPush();
    }
    pullFromCloud({ force: true });
  };

  document.addEventListener('visibilitychange', onVisibilityChange);
  window.addEventListener('online', onOnline);
  window.addEventListener('pagehide', flushPendingPush);

  return () => {
    document.removeEventListener('visibilitychange', onVisibilityChange);
    window.removeEventListener('online', onOnline);
    window.removeEventListener('pagehide', flushPendingPush);
    if (pushTimerId) {
      window.clearTimeout(pushTimerId);
      pushTimerId = null;
    }
  };
}
