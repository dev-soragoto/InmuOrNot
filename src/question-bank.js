import { calibrateQuestions } from "./questions.js";

export const locales = ["zh-Hans", "zh-TW", "ja", "ko", "en", "ca-ES"];
const bankCacheMs = 2 * 60 * 1000;
const calibrationCacheMs = 5 * 60 * 1000;
const caches = new WeakMap();

function cacheFor(db) {
  let cache = caches.get(db);
  if (!cache) {
    cache = { latest: null, previous: null, refreshes: 0, calibrations: new Map() };
    caches.set(db, cache);
  }
  return cache;
}

function snapshot(revision, questions) {
  return { revision, byId: new Map(questions.map((question) => [question.id, question])) };
}

async function latestBank(db, cache) {
  const { latest } = cache;
  if (latest && (latest.until > Date.now() || cache.refreshes > 0)) return latest.bank;

  // Another warm request can use the last snapshot without sharing request-bound D1 I/O.
  cache.refreshes++;
  try {
    const row = await db.prepare("SELECT revision, questions FROM question_bank_versions ORDER BY revision DESC LIMIT 1").first();
    if (!row) throw new Error("No published question bank");
    const current = cache.latest?.bank;
    if (current && current.revision > row.revision) return current;
    const bank = current?.revision === row.revision
      ? current : snapshot(row.revision, JSON.parse(row.questions));
    if (current && current !== bank) cache.previous = current;
    cache.latest = { bank, until: Date.now() + bankCacheMs };
    return bank;
  } finally {
    cache.refreshes--;
  }
}

export async function quizSetup(db, locale) {
  const cache = cacheFor(db);
  const bank = await latestBank(db, cache);
  const entry = cache.calibrations.get(locale);
  if (entry?.revision === bank.revision && (entry.until > Date.now() || entry.refreshing)) {
    return { bank, calibration: entry.calibration };
  }

  if (entry) entry.refreshing = true;
  try {
    const raw = await db.prepare("SELECT counters FROM learning WHERE locale = ?").bind(locale).first("counters");
    const calibration = calibrateQuestions(bank.byId.values(), locale, raw ? JSON.parse(raw) : {});
    if (cache.latest.bank === bank) {
      cache.calibrations.set(locale, { revision: bank.revision, calibration, until: Date.now() + calibrationCacheMs });
    }
    return { bank, calibration };
  } finally {
    if (entry) entry.refreshing = false;
  }
}

export async function quizBank(db, session) {
  if (session.bankRevision === undefined) return null;

  const cache = cacheFor(db);
  const revision = session.bankRevision;
  if (cache.latest?.bank.revision === revision) return cache.latest.bank;
  if (cache.previous?.revision === revision) return cache.previous;
  const row = await db.prepare("SELECT questions FROM question_bank_versions WHERE revision = ?")
    .bind(revision).first("questions");
  if (!row) return null;
  const bank = snapshot(revision, JSON.parse(row));
  cache.previous = bank;
  return bank;
}
