import { getStore } from '@netlify/blobs';

const MAX_BODY_BYTES = 32 * 1024;
const MODULE_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];
const STAMP_KEYS = ['0', '1', '2'];

const RESPONSE_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store, max-age=0',
};

const isPlainObject = (val) => Boolean(val) && typeof val === 'object' && !Array.isArray(val);

const toNonNegInt = (val) => {
  const num = Number(val);
  return Number.isFinite(num) && num >= 0 ? Math.floor(num) : 0;
};

const clipString = (val, maxLen) => (typeof val === 'string' ? val.trim().slice(0, maxLen) : '');

const sanitizeHttpUrl = (val) => {
  if (typeof val !== 'string' || !val.trim()) return null;
  const trimmed = val.trim().slice(0, 300);
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? trimmed : null;
  } catch {
    return null;
  }
};

export function sanitizeSyncState(input) {
  if (!isPlainObject(input)) return null;

  const rawData = isPlainObject(input.data) ? input.data : {};
  const rawSections = isPlainObject(input.sectionUpdatedAt) ? input.sectionUpdatedAt : {};

  const modulesProgress = {};
  if (isPlainObject(rawData.modulesProgress)) {
    for (const k of MODULE_KEYS) {
      if (typeof rawData.modulesProgress[k] === 'boolean' && rawData.modulesProgress[k]) {
        modulesProgress[k] = true;
      }
    }
  }

  const modulesMeta = {};
  if (isPlainObject(rawData.modulesMeta)) {
    for (const k of MODULE_KEYS) {
      const entry = rawData.modulesMeta[k];
      if (isPlainObject(entry) && typeof entry.completedAt === 'string') {
        const completedAt = clipString(entry.completedAt, 40);
        if (completedAt) modulesMeta[k] = { completedAt };
      }
    }
  }

  const modulesNotes = {};
  if (isPlainObject(rawData.modulesNotes)) {
    for (const k of MODULE_KEYS) {
      if (typeof rawData.modulesNotes[k] === 'string') {
        const note = rawData.modulesNotes[k].slice(0, 500);
        if (note.trim()) modulesNotes[k] = note;
      }
    }
  }

  const masteranPinned = [];
  if (Array.isArray(rawData.masteranPinned)) {
    const seenKeys = new Set();
    for (const item of rawData.masteranPinned) {
      if (masteranPinned.length >= 100) break;
      if (!isPlainObject(item)) continue;
      const key = clipString(item.key, 120);
      const subject = clipString(item.subject, 120);
      if (!key || !subject || seenKeys.has(key)) continue;
      seenKeys.add(key);

      const semesterId =
        typeof item.semesterId === 'number' && Number.isFinite(item.semesterId)
          ? item.semesterId
          : clipString(String(item.semesterId ?? ''), 24);
      const semesterTitle = clipString(item.semesterTitle, 80);

      masteranPinned.push({
        key,
        semesterId,
        semesterTitle,
        subject,
        link: sanitizeHttpUrl(item.link),
      });
    }
  }

  const rawStamped = isPlainObject(rawData.rulesStamped) ? rawData.rulesStamped : {};
  const rawStamps = isPlainObject(rawStamped.stamps) ? rawStamped.stamps : {};
  const stamps = {};
  for (const k of STAMP_KEYS) {
    if (rawStamps[k] === true) stamps[k] = true;
  }
  const agreedAt =
    typeof rawStamped.agreedAt === 'string' ? clipString(rawStamped.agreedAt, 40) || null : null;

  const rawSetup = isPlainObject(rawData.rulesSetup) ? rawData.rulesSetup : {};
  const rulesSetup = {};
  if (rawSetup.figma === true) rulesSetup.figma = true;
  if (rawSetup.adobe === true) rulesSetup.adobe = true;

  const sectionUpdatedAt = {
    modules: toNonNegInt(rawSections.modules),
    masteran: toNonNegInt(rawSections.masteran),
    rules: toNonNegInt(rawSections.rules),
  };

  return {
    version: 1,
    updatedAt: Math.max(
      toNonNegInt(input.updatedAt),
      sectionUpdatedAt.modules,
      sectionUpdatedAt.masteran,
      sectionUpdatedAt.rules
    ),
    sectionUpdatedAt,
    data: {
      modulesProgress,
      modulesMeta,
      modulesNotes,
      masteranPinned,
      rulesStamped: { stamps, agreedAt },
      rulesSetup,
    },
  };
}

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: RESPONSE_HEADERS,
  });
}

export function isAuthorizedRequest(req) {
  if (req.headers.get('x-lycoris-sync') !== '1') return false;
  const site = req.headers.get('sec-fetch-site');
  if (site && site !== 'same-origin') return false;
  const origin = req.headers.get('origin');
  if (origin) {
    try {
      if (origin !== new URL(req.url).origin) return false;
    } catch {
      return false;
    }
  } else if (req.method === 'PUT') {
    // Browsers always send Origin on same-origin PUT; a PUT without it is a script, not the app.
    return false;
  }
  return true;
}

export default async function handler(req) {
  if (!isAuthorizedRequest(req)) {
    return jsonResponse({ error: 'Forbidden' }, 403);
  }

  if (req.method !== 'GET' && req.method !== 'PUT') {
    return jsonResponse({ error: 'Method Not Allowed' }, 405);
  }

  const store = getStore({ name: 'lycoris-sync', consistency: 'strong' });

  if (req.method === 'GET') {
    const entry = await store.getWithMetadata('primary', { type: 'json' });
    if (!entry) {
      return jsonResponse({ state: null, etag: null }, 200);
    }
    return jsonResponse(
      {
        state: sanitizeSyncState(entry.data),
        etag: entry.etag ?? null,
      },
      200
    );
  }

  const rawText = await req.text();
  if (new TextEncoder().encode(rawText).length > MAX_BODY_BYTES) {
    return jsonResponse({ error: 'Payload Too Large' }, 413);
  }

  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return jsonResponse({ error: 'Invalid JSON' }, 400);
  }

  const cleanState = sanitizeSyncState(parsed?.state);
  if (!cleanState) {
    return jsonResponse({ error: 'Invalid sync state' }, 400);
  }

  const baseEtag = typeof parsed?.baseEtag === 'string' && parsed.baseEtag.length > 0 ? parsed.baseEtag : null;
  const writeOpts = baseEtag ? { onlyIfMatch: baseEtag } : { onlyIfNew: true };
  const result = await store.setJSON('primary', cleanState, writeOpts);

  if (result?.modified) {
    return jsonResponse(
      {
        ok: true,
        etag: result.etag ?? null,
        state: cleanState,
      },
      200
    );
  }

  const latest = await store.getWithMetadata('primary', { type: 'json' });
  return jsonResponse(
    {
      conflict: true,
      state: latest ? sanitizeSyncState(latest.data) : null,
      etag: latest?.etag ?? null,
    },
    409
  );
}

export const config = {
  path: '/api/sync',
};
