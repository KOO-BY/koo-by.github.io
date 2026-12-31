// Dual-mode API client for DevRead 8:1:1 (local Python server OR static GitHub Pages PWA)
import { staticAdapter } from "./static_adapter.js";

export function isStaticMode() {
  return document.documentElement.dataset.mode === "static";
}

async function request(url, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (options.body !== undefined && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }
  const resp = await fetch(url, {
    ...options,
    headers,
  });
  let data = null;
  try {
    data = await resp.json();
  } catch {
    data = null;
  }
  if (!resp.ok) {
    const msg = (data && data.error) ? data.error : `요청 실패 (HTTP ${resp.status})`;
    throw new Error(msg);
  }
  return data;
}

export const api = {
  getState: () => (isStaticMode() ? staticAdapter.getState() : request("/api/state")),
  getLesson: (id) =>
    isStaticMode() ? staticAdapter.getLesson(id) : request(`/api/lessons/${encodeURIComponent(id)}`),
  lookupVocab: (word, lessonId) =>
    isStaticMode()
      ? staticAdapter.lookupVocab(word, lessonId)
      : request(`/api/vocab/lookup?word=${encodeURIComponent(word)}&lesson_id=${encodeURIComponent(lessonId || "")}`),
  createCustomLesson: (payload) =>
    isStaticMode()
      ? staticAdapter.createCustomLesson(payload)
      : request("/api/custom-lesson", { method: "POST", body: JSON.stringify(payload) }),
  deleteCustomLesson: (id) =>
    isStaticMode()
      ? staticAdapter.deleteCustomLesson(id)
      : request(`/api/custom-lesson/${encodeURIComponent(id)}`, { method: "DELETE" }),
  addSrsCards: (cards) =>
    isStaticMode()
      ? staticAdapter.addSrsCards(cards)
      : request("/api/srs/add", { method: "POST", body: JSON.stringify({ cards }) }),
  reviewSrsCard: (card_id, quality) =>
    isStaticMode()
      ? staticAdapter.reviewSrsCard(card_id, quality)
      : request("/api/srs/review", { method: "POST", body: JSON.stringify({ card_id, quality }) }),
  completeSession: (payload) =>
    isStaticMode()
      ? staticAdapter.completeSession(payload)
      : request("/api/session/complete", { method: "POST", body: JSON.stringify(payload) }),
  requestTTS: (text, rate = "1.0x", voice = "en-US-AndrewMultilingualNeural") =>
    isStaticMode()
      ? staticAdapter.requestTTS(text, rate, voice)
      : request("/api/tts", { method: "POST", body: JSON.stringify({ text, rate, voice }) }),
  exportProgressData: () => staticAdapter.exportProgressData(),
  importProgressData: (raw) => staticAdapter.importProgressData(raw),
};
