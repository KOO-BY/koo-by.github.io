// Static browser-only adapter for GitHub Pages PWA mode (data-mode="static")
// Stores all progress and user-added custom lessons exclusively in localStorage.

const PROGRESS_KEY = "devread_progress_v2";
const CUSTOM_KEY = "devread_custom_lessons_v2";
const MAX_DAILY_REVIEWS = 12;
const MAX_CUSTOM_TEXT_CHARS = 12000;
const MAX_CUSTOM_SENTENCES = 80;
const MIN_EASE = 1.3;
const MAX_EASE = 3.0;
const MAX_INTERVAL = 3650;
const QUALITY_MAP = { 1: 1, 2: 3, 3: 4, 4: 5 };
const VALID_ID_RE = /^[a-zA-Z0-9_-]{1,64}$/;

const STOPWORDS = new Set([
  "about", "above", "after", "again", "against", "before", "being", "below",
  "between", "could", "during", "every", "first", "found", "great", "having",
  "however", "into", "might", "other", "should", "since", "still", "their",
  "there", "these", "thing", "think", "those", "through", "under", "until",
  "where", "which", "while", "would", "because", "cannot", "always", "never",
  "often", "using", "based", "within", "without", "across", "around", "along",
  "though", "although", "unless", "whether",
]);

const BREAK_ROLES = {
  unless: "condition_exception",
  if: "condition_exception",
  otherwise: "condition_exception",
  when: "connector",
  because: "connector",
  although: "connector",
  while: "connector",
  whereas: "connector",
  thereby: "connector",
  before: "connector",
  after: "connector",
  since: "connector",
  so: "connector",
  which: "modifier",
  where: "modifier",
  that: "modifier",
  without: "modifier",
  instead: "connector",
};

let bundleCache = null;
let formToKeyCache = null;

function todayLocalIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function addDaysIso(baseIso, days) {
  const [y, m, d] = baseIso.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
}

function diffDays(aIso, bIso) {
  const [ay, am, ad] = aIso.split("-").map(Number);
  const [by, bm, bd] = bIso.split("-").map(Number);
  const ms = Date.UTC(ay, am - 1, ad) - Date.UTC(by, bm - 1, bd);
  return Math.round(ms / 86400000);
}

function finiteOr(val, fallback) {
  if (typeof val !== "number" || !Number.isFinite(val)) return fallback;
  return val;
}

function clamp(val, low, high) {
  if (!Number.isFinite(val)) return low;
  return Math.min(high, Math.max(low, val));
}

async function loadBundle() {
  if (bundleCache) return bundleCache;
  const resp = await fetch("./static-data/bundle.json", { cache: "no-cache" });
  if (!resp.ok) {
    throw new Error(`학습 데이터를 불러오지 못했습니다 (HTTP ${resp.status})`);
  }
  bundleCache = await resp.json();
  formToKeyCache = new Map();
  const dict = bundleCache.vocab_dict || {};
  for (const [key, entry] of Object.entries(dict)) {
    const lk = key.toLowerCase();
    formToKeyCache.set(lk, lk);
    for (const f of entry.forms || []) {
      const lf = String(f).toLowerCase();
      if (!formToKeyCache.has(lf)) formToKeyCache.set(lf, lk);
    }
  }
  return bundleCache;
}

function defaultProgress() {
  const now = new Date().toISOString();
  return {
    schema_version: 2,
    completed_lessons: [],
    sessions: [],
    srs_cards: [],
    created_at: now,
    updated_at: now,
  };
}

function loadProgress() {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return defaultProgress();
    const data = JSON.parse(raw);
    if (!data || typeof data !== "object" || Array.isArray(data)) return defaultProgress();
    return {
      schema_version: 2,
      completed_lessons: Array.isArray(data.completed_lessons) ? data.completed_lessons : [],
      sessions: Array.isArray(data.sessions) ? data.sessions : [],
      srs_cards: Array.isArray(data.srs_cards) ? data.srs_cards : [],
      created_at: data.created_at || new Date().toISOString(),
      updated_at: data.updated_at || new Date().toISOString(),
    };
  } catch {
    return defaultProgress();
  }
}

function saveProgress(progress) {
  progress.updated_at = new Date().toISOString();
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  return progress;
}

function loadCustomLessons() {
  try {
    const raw = localStorage.getItem(CUSTOM_KEY);
    if (!raw) return [];
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function saveCustomLessons(list) {
  localStorage.setItem(CUSTOM_KEY, JSON.stringify(list));
}

function stemCandidates(word) {
  const clean = String(word || "").replace(/^[^a-zA-Z0-9-]+|[^a-zA-Z0-9-]+$/g, "").toLowerCase();
  if (!clean) return [];
  const list = [clean];
  if (clean.endsWith("ies") && clean.length > 4) list.push(clean.slice(0, -3) + "y");
  if (clean.endsWith("ied") && clean.length > 4) list.push(clean.slice(0, -3) + "y");
  if (clean.endsWith("es") && clean.length > 3) {
    list.push(clean.slice(0, -2));
    list.push(clean.slice(0, -1));
  }
  if (clean.endsWith("s") && !clean.endsWith("ss") && clean.length > 3) list.push(clean.slice(0, -1));
  if (clean.endsWith("ing") && clean.length > 5) {
    const base = clean.slice(0, -3);
    list.push(base, base + "e");
    if (base.length >= 2 && base[base.length - 1] === base[base.length - 2]) list.push(base.slice(0, -1));
  }
  if (clean.endsWith("ed") && clean.length > 4) {
    const base = clean.slice(0, -2);
    list.push(base, clean.slice(0, -1));
    if (base.length >= 2 && base[base.length - 1] === base[base.length - 2]) list.push(base.slice(0, -1));
  }
  if (clean.endsWith("d") && clean.length > 3) list.push(clean.slice(0, -1));
  return [...new Set(list)];
}

function computeStreak(sessions, todayIso) {
  const active = new Set();
  for (const s of sessions || []) {
    const d = String(s.local_date || "").slice(0, 10);
    if (/^\d{4}-\d{2}-\d{2}$/.test(d)) active.add(d);
  }
  if (active.size === 0) return 0;
  let cursor = active.has(todayIso) ? todayIso : addDaysIso(todayIso, -1);
  if (!active.has(cursor)) return 0;
  let streak = 0;
  while (active.has(cursor)) {
    streak += 1;
    cursor = addDaysIso(cursor, -1);
  }
  return streak;
}

function selectDueCards(cards, todayIso, limit) {
  const due = [];
  for (const card of cards || []) {
    const dueStr = String(card.due_date || todayIso).slice(0, 10);
    if (/^\d{4}-\d{2}-\d{2}$/.test(dueStr) && dueStr <= todayIso) {
      const overdue = Math.max(0, diffDays(todayIso, dueStr));
      const ef = clamp(finiteOr(card.ease_factor, 2.5), MIN_EASE, MAX_EASE);
      due.push({ overdue, ef, term: String(card.term || "").toLowerCase(), card });
    }
  }
  due.sort((a, b) => (b.overdue - a.overdue) || (a.ef - b.ef) || a.term.localeCompare(b.term));
  return due.slice(0, limit).map((x) => x.card);
}

function computeStats(progress) {
  const sessions = progress.sessions || [];
  let rSec = 0;
  let lSec = 0;
  let sSec = 0;
  let devCount = 0;
  let opsCount = 0;
  for (const s of sessions) {
    rSec += Math.max(0, Math.round(finiteOr(Number(s.reading_sec), 0)));
    lSec += Math.max(0, Math.round(finiteOr(Number(s.listening_sec), 0)));
    sSec += Math.max(0, Math.round(finiteOr(Number(s.speaking_sec), 0)));
    if (s.domain === "dev") devCount += 1;
    else if (s.domain === "ops") opsCount += 1;
  }
  const totalSec = rSec + lSec + sSec;
  const domainTotal = devCount + opsCount;
  return {
    total_sessions: sessions.length,
    completed_lesson_count: (progress.completed_lessons || []).length,
    streak: computeStreak(sessions, todayLocalIso()),
    reading_sec: rSec,
    listening_sec: lSec,
    speaking_sec: sSec,
    total_sec: totalSec,
    ratio_811: totalSec > 0
      ? {
          reading_pct: Math.round((rSec * 1000) / totalSec) / 10,
          listening_pct: Math.round((lSec * 1000) / totalSec) / 10,
          speaking_pct: Math.round((sSec * 1000) / totalSec) / 10,
        }
      : { reading_pct: 0, listening_pct: 0, speaking_pct: 0 },
    domain_mix: domainTotal > 0
      ? {
          dev_count: devCount,
          ops_count: opsCount,
          dev_pct: Math.round((devCount * 1000) / domainTotal) / 10,
          ops_pct: Math.round((opsCount * 1000) / domainTotal) / 10,
        }
      : { dev_count: 0, ops_count: 0, dev_pct: 0, ops_pct: 0 },
    total_srs_cards: (progress.srs_cards || []).length,
  };
}

function scheduleReview(card, quality, todayIso) {
  if (typeof quality !== "number" || !Number.isInteger(quality) || !(quality in QUALITY_MAP)) {
    throw new Error("quality는 1~4 사이의 정수여야 합니다.");
  }
  const q = QUALITY_MAP[quality];
  const ease = clamp(finiteOr(card.ease_factor, 2.5), MIN_EASE, MAX_EASE);
  const interval = Math.round(clamp(finiteOr(card.interval, 0), 0, MAX_INTERVAL));
  const reps = Math.max(0, Math.floor(finiteOr(card.repetitions, 0)));
  const lapses = Math.max(0, Math.floor(finiteOr(card.lapses, 0)));

  const delta = 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02);
  const newEase = clamp(ease + delta, MIN_EASE, MAX_EASE);
  let newReps = reps;
  let newInterval = interval;
  let newLapses = lapses;

  if (q < 3) {
    newReps = 0;
    newInterval = 1;
    newLapses = lapses + 1;
  } else {
    if (reps === 0) newInterval = 1;
    else if (reps === 1) newInterval = 6;
    else newInterval = Math.round(clamp(Math.round(interval * newEase), 1, MAX_INTERVAL));
    newReps = reps + 1;
  }

  return {
    ...card,
    ease_factor: Math.round(newEase * 10000) / 10000,
    interval: newInterval,
    repetitions: newReps,
    lapses: newLapses,
    due_date: addDaysIso(todayIso, newInterval),
    last_reviewed_at: todayIso,
    last_quality: quality,
  };
}

function chunkSentenceClient(sentence) {
  const norm = sentence.replace(/\s+/g, " ").trim();
  const words = norm.split(" ");
  if (words.length <= 7) return [{ text: norm, role: "subject_verb", ko: null }];
  const segs = [];
  let start = 0;
  let role = "subject_verb";
  for (let i = 3; i < words.length - 2; i += 1) {
    const clean = words[i].replace(/^[^a-zA-Z0-9-]+|[^a-zA-Z0-9-]+$/g, "").toLowerCase();
    const breakRole = BREAK_ROLES[clean] || (words[i - 1].endsWith(",") && i - start >= 4 ? "other" : null);
    if (breakRole && i - start >= 3) {
      segs.push({ text: words.slice(start, i).join(" "), role, ko: null });
      start = i;
      role = breakRole;
    }
  }
  const tail = words.slice(start).join(" ");
  if (words.length - start < 3 && segs.length > 0) {
    segs[segs.length - 1].text += ` ${tail}`;
  } else {
    segs.push({ text: tail, role, ko: null });
  }
  return segs;
}

function parseCustomLessonClient(bundle, { title, domain, text }) {
  const cleanTitle = String(title || "").replace(/\s+/g, " ").trim();
  if (!cleanTitle) throw new Error("레슨 제목을 입력해 주세요.");
  if (cleanTitle.length > 160) throw new Error("레슨 제목은 160자 이하로 입력해 주세요.");
  if (domain !== "dev" && domain !== "ops") throw new Error("domain은 dev 또는 ops여야 합니다.");
  const raw = String(text || "");
  if (!raw.trim()) throw new Error("영문 원문을 붙여넣어 주세요.");
  if (raw.length > MAX_CUSTOM_TEXT_CHARS) throw new Error(`원문은 최대 ${MAX_CUSTOM_TEXT_CHARS.toLocaleString()}자까지 지원합니다.`);

  // Protect URLs, semver, guideline numbers, and common abbreviations
  const tokens = [];
  const mask = (str, re) =>
    str.replace(re, (m) => {
      const key = `__DRT_${tokens.length}__`;
      tokens.push([key, m]);
      return key;
    });
  let masked = raw.replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim();
  masked = mask(masked, /https?:\/\/[^\s<>]+/g);
  masked = mask(masked, /\bv?\d+\.\d+(?:\.\d+)*(?:\([a-z0-9]+\))?/gi);
  masked = mask(masked, /\b(?:e\.g\.|i\.e\.|etc\.|vs\.|Dr\.|Mr\.|Ms\.)/gi);

  const unmask = (s) => {
    let out = s;
    for (let i = tokens.length - 1; i >= 0; i -= 1) {
      out = out.replaceAll(tokens[i][0], tokens[i][1]);
    }
    return out;
  };

  const paras = masked.split(/\n\s*\n+/).map((p) => p.trim()).filter(Boolean);
  const splitItems = [];
  paras.forEach((p, pIdx) => {
    const flat = p.split("\n").map((l) => l.trim()).filter(Boolean).join(" ");
    for (const part of flat.split(/(?<=[.?!;])\s+/)) {
      const restored = unmask(part).replace(/\s+/g, " ").trim();
      if (restored) splitItems.push({ pIdx, en: restored });
    }
  });
  if (splitItems.length === 0 || !splitItems.some((x) => /[A-Za-z]/.test(x.en))) {
    throw new Error("영문 단어가 포함된 원문을 입력해 주세요.");
  }

  const truncated = splitItems.length > MAX_CUSTOM_SENTENCES;
  const limited = splitItems.slice(0, MAX_CUSTOM_SENTENCES);
  const sentences = limited.map((item) => ({
    paragraph_index: item.pIdx,
    en: item.en,
    chunks: chunkSentenceClient(item.en),
    ko_literal: null,
    syntax_note: null,
  }));

  const dict = bundle.vocab_dict || {};
  const vocab = [];
  const seen = new Set();
  for (const sent of sentences) {
    for (const rawWord of sent.en.split(/\s+/)) {
      for (const cand of stemCandidates(rawWord)) {
        const key = formToKeyCache ? formToKeyCache.get(cand) : null;
        if (key && dict[key] && !seen.has(key)) {
          seen.add(key);
          const entry = dict[key];
          const re = new RegExp(`\\b${rawWord.replace(/[^a-zA-Z0-9'-]/g, "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`);
          const cloze = re.test(sent.en) ? sent.en.replace(re, "_____") : sent.en;
          vocab.push({
            term: entry.term,
            pos: entry.pos,
            forms: entry.forms || [entry.term],
            tech_meaning: entry.tech_meaning,
            nuance: entry.nuance || "",
            example: sent.en,
            cloze,
          });
          break;
        }
      }
      if (vocab.length >= 6) break;
    }
    if (vocab.length >= 6) break;
  }

  const eligible = sentences
    .map((s, idx) => ({ s, idx, alnum: s.en.match(/[A-Za-z0-9]+/g) || [] }))
    .filter((x) => x.alnum.length > 0)
    .slice(0, 3);

  const output_sentences = eligible.map(({ s, idx, alnum }) => {
    const content = alnum.filter((w) => w.length >= 5 && !STOPWORDS.has(w.toLowerCase()));
    const blank = content.length > 0 ? content.sort((a, b) => b.length - a.length)[0] : alnum[0];
    return {
      sentence_index: idx,
      en: s.en,
      blank_words: [blank],
      shadow_tip: "구문 끊어읽기(|) 위치에서 반 박자 숨을 고르고 핵심 동사에 강세를 두세요.",
    };
  });

  const stamp = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 8);
  return {
    id: `CM_${stamp}_${rand}`,
    source: "custom",
    phase: 0,
    week: 0,
    day: 0,
    domain,
    title: cleanTitle,
    level: "Custom",
    grammar_focus: "모바일 실무 문서 자동 청킹 (기기 내 localStorage 저장)",
    est_minutes: 30,
    truncated,
    created_at: new Date().toISOString(),
    sentences,
    vocab,
    quiz: [],
    output_sentences,
    summary_prompt: {
      guide_ko: "방금 읽은 실무 문서의 핵심 문제나 해결책을 영어로 1줄 요약해 보세요.",
      frame_en: "This document explains how _____ should _____ when _____.",
      target_terms: vocab.slice(0, 4).map((v) => v.term),
    },
  };
}

export const staticAdapter = {
  async getState() {
    const bundle = await loadBundle();
    const progress = loadProgress();
    const customLessons = loadCustomLessons();
    const allLessons = [...(bundle.lessons || []), ...customLessons];
    const completedSet = new Set(progress.completed_lessons || []);

    const lessons = allLessons.map((l) => ({
      id: l.id,
      source: l.source || "builtin",
      phase: l.phase || 1,
      week: l.week || 1,
      day: l.day || 1,
      domain: l.domain || "dev",
      title: l.title || "",
      level: l.level || "A2+",
      grammar_focus: l.grammar_focus || "",
      est_minutes: l.est_minutes || 30,
      word_count: (l.sentences || []).reduce((acc, s) => acc + String(s.en || "").split(/\s+/).filter(Boolean).length, 0),
      completed: completedSet.has(l.id),
    }));

    const recommended =
      lessons.find((l) => l.source === "builtin" && !l.completed) || lessons[0] || null;
    const todayIso = todayLocalIso();
    const allCards = progress.srs_cards || [];
    const dueCards = selectDueCards(allCards, todayIso, MAX_DAILY_REVIEWS);
    const dueTotal = selectDueCards(allCards, todayIso, Math.max(allCards.length, 1)).length;

    return {
      ok: true,
      mode: "static",
      today: todayIso,
      curriculum: bundle.curriculum || { phases: [], weeks: [] },
      lessons,
      recommended_lesson: recommended,
      completed_lessons: [...(progress.completed_lessons || [])],
      due_cards: dueCards,
      due_total: dueTotal,
      all_srs_cards: allCards,
      max_daily_reviews: MAX_DAILY_REVIEWS,
      recent_sessions: [...(progress.sessions || [])].slice(-10).reverse(),
      stats: computeStats(progress),
    };
  },

  async getLesson(id) {
    if (!VALID_ID_RE.test(String(id || ""))) throw new Error("올바르지 않은 레슨 ID입니다.");
    const bundle = await loadBundle();
    const all = [...(bundle.lessons || []), ...loadCustomLessons()];
    const found = all.find((l) => l.id === id);
    if (!found) throw new Error("레슨을 찾을 수 없습니다.");
    return { ok: true, lesson: found };
  },

  async lookupVocab(word, lessonId) {
    const bundle = await loadBundle();
    const cands = new Set(stemCandidates(word));
    if (cands.size === 0) return { ok: true, found: false, entry: null, queried: word };

    if (lessonId) {
      const all = [...(bundle.lessons || []), ...loadCustomLessons()];
      const lesson = all.find((l) => l.id === lessonId);
      if (lesson) {
        for (const v of lesson.vocab || []) {
          const forms = new Set((v.forms || []).map((f) => String(f).toLowerCase()));
          forms.add(String(v.term || "").toLowerCase());
          for (const c of cands) {
            if (forms.has(c)) {
              return { ok: true, found: true, entry: { ...v, source: "lesson" }, queried: word };
            }
          }
        }
      }
    }

    const dict = bundle.vocab_dict || {};
    for (const c of cands) {
      const key = formToKeyCache ? formToKeyCache.get(c) : null;
      if (key && dict[key]) {
        const d = dict[key];
        return {
          ok: true,
          found: true,
          entry: { term: d.term, pos: d.pos, tech_meaning: d.tech_meaning, nuance: d.nuance || "", example: "", cloze: "", source: "dict" },
          queried: word,
        };
      }
    }
    return { ok: true, found: false, entry: null, queried: word };
  },

  async createCustomLesson(payload) {
    const bundle = await loadBundle();
    const lesson = parseCustomLessonClient(bundle, payload || {});
    const customs = loadCustomLessons().filter((l) => l.id !== lesson.id);
    customs.unshift(lesson);
    saveCustomLessons(customs);
    return { ok: true, lesson };
  },

  async deleteCustomLesson(id) {
    const customs = loadCustomLessons();
    const remaining = customs.filter((l) => l.id !== id);
    if (remaining.length === customs.length) throw new Error("커스텀 레슨을 찾을 수 없습니다.");
    saveCustomLessons(remaining);
    return { ok: true, deleted_id: id };
  },

  async addSrsCards(rawCards) {
    const progress = loadProgress();
    const cards = progress.srs_cards || [];
    const byTerm = new Set(cards.map((c) => String(c.term || "").toLowerCase()));
    const todayIso = todayLocalIso();
    const added = [];
    let skipped = 0;

    for (const item of rawCards || []) {
      if (!item || typeof item.term !== "string") continue;
      const term = item.term.trim();
      if (!term || term.length > 100) continue;
      const lk = term.toLowerCase();
      if (byTerm.has(lk)) {
        skipped += 1;
        continue;
      }
      const id = `srs_${Date.now().toString(36)}_${cards.length + 1}`;
      const card = {
        id,
        term,
        pos: String(item.pos || "word").slice(0, 30),
        tech_meaning: String(item.tech_meaning || item.meaning || "").slice(0, 300),
        nuance: String(item.nuance || "").slice(0, 400),
        example: String(item.example || "").slice(0, 600),
        cloze: String(item.cloze || "").slice(0, 600),
        source_lesson_id: String(item.source_lesson_id || "").slice(0, 64),
        ease_factor: 2.5,
        interval: 0,
        repetitions: 0,
        lapses: 0,
        due_date: todayIso,
        created_at: todayIso,
      };
      cards.push(card);
      byTerm.add(lk);
      added.push(card);
    }
    progress.srs_cards = cards;
    saveProgress(progress);
    return { ok: true, added, added_count: added.length, skipped_count: skipped, total_cards: cards.length };
  },

  async reviewSrsCard(card_id, quality) {
    const progress = loadProgress();
    const idx = (progress.srs_cards || []).findIndex((c) => c.id === card_id);
    if (idx === -1) throw new Error("SRS 카드를 찾을 수 없습니다.");
    const updated = scheduleReview(progress.srs_cards[idx], quality, todayLocalIso());
    progress.srs_cards[idx] = updated;
    saveProgress(progress);
    return { ok: true, card: updated };
  },

  async completeSession(payload) {
    const lessonId = String((payload && payload.lesson_id) || "").trim();
    if (!VALID_ID_RE.test(lessonId)) throw new Error("올바르지 않은 레슨 ID입니다.");
    const { lesson } = await this.getLesson(lessonId);
    const reading_sec = Math.max(0, Math.round(finiteOr(Number(payload.reading_sec), 0)));
    const listening_sec = Math.max(0, Math.round(finiteOr(Number(payload.listening_sec), 0)));
    const speaking_sec = Math.max(0, Math.round(finiteOr(Number(payload.speaking_sec), 0)));
    const quiz_score = Math.max(0, Math.round(finiteOr(Number(payload.quiz_score), 0)));
    const quiz_total = Math.max(0, Math.round(finiteOr(Number(payload.quiz_total), 0)));
    const summary_text = String(payload.summary_text || "").trim().slice(0, 1000);
    const todayIso = todayLocalIso();

    const record = {
      session_id: `ses_${Date.now().toString(36)}`,
      lesson_id: lessonId,
      lesson_title: String(lesson.title || ""),
      domain: String(lesson.domain || "dev"),
      local_date: todayIso,
      completed_at: new Date().toISOString(),
      reading_sec,
      listening_sec,
      speaking_sec,
      total_sec: reading_sec + listening_sec + speaking_sec,
      quiz_score: Math.min(quiz_score, quiz_total),
      quiz_total,
      summary_text,
    };

    const progress = loadProgress();
    progress.sessions.push(record);
    if (!progress.completed_lessons.includes(lessonId)) {
      progress.completed_lessons.push(lessonId);
    }
    saveProgress(progress);
    return { ok: true, session: record, stats: computeStats(progress) };
  },

  async requestTTS(text, rate = "1.0x") {
    const bundle = await loadBundle();
    const map = bundle.audio_map || {};
    const url = map[String(text || "").trim()];
    const playbackRate = rate === "0.85x" ? 0.85 : rate === "1.15x" ? 1.15 : 1.0;
    if (url) {
      return { ok: true, url, cached: true, playback_rate: playbackRate, voice: "en-US-AndrewMultilingualNeural", rate };
    }
    return { ok: false, fallback: "browser_tts", reason: "static_miss" };
  },

  exportProgressData() {
    return {
      progress: loadProgress(),
      custom_lessons: loadCustomLessons(),
      exported_at: new Date().toISOString(),
      app: "DevRead 8:1:1",
    };
  },

  importProgressData(raw) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      throw new Error("유효한 JSON 백업 파일이 아닙니다.");
    }
    // Accept either wrapper format { progress, custom_lessons } or raw PC progress.json
    const incomingProgress = raw.progress && typeof raw.progress === "object" ? raw.progress : raw;
    if (!Array.isArray(incomingProgress.completed_lessons) || !Array.isArray(incomingProgress.sessions) || !Array.isArray(incomingProgress.srs_cards)) {
      throw new Error("progress.json 형식(completed_lessons, sessions, srs_cards)과 일치하지 않습니다.");
    }
    saveProgress({
      schema_version: 2,
      completed_lessons: incomingProgress.completed_lessons.filter((x) => typeof x === "string"),
      sessions: incomingProgress.sessions,
      srs_cards: incomingProgress.srs_cards,
      created_at: incomingProgress.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
    if (Array.isArray(raw.custom_lessons)) {
      saveCustomLessons(raw.custom_lessons);
    }
    return {
      sessions: incomingProgress.sessions.length,
      cards: incomingProgress.srs_cards.length,
    };
  },
};
