// Audio engine: edge-tts MP3 -> safe Web Speech fallback, decoupled MediaRecorder & SpeechRecognition
import { api } from "./api.js";

// Keep module-level reference to prevent Chrome GC cutting off speechSynthesis mid-utterance
let activeUtterance = null;
let currentAudioEl = null;
let playbackSeq = 0;

function splitTextChunks(text, maxLen = 190) {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return [clean];
  const sentences = clean.split(/(?<=[.?!,;:])\s+/);
  const chunks = [];
  let buf = "";
  for (const s of sentences) {
    if (!buf) {
      buf = s;
    } else if ((buf + " " + s).length <= maxLen) {
      buf += " " + s;
    } else {
      chunks.push(buf);
      buf = s;
    }
  }
  if (buf) chunks.push(buf);
  return chunks.flatMap((c) => {
    if (c.length <= maxLen) return [c];
    const parts = [];
    for (let i = 0; i < c.length; i += maxLen) parts.push(c.slice(i, i + maxLen));
    return parts;
  });
}

function waitForEnglishVoice(timeoutMs = 1500) {
  return new Promise((resolve) => {
    if (!("speechSynthesis" in window)) {
      resolve(null);
      return;
    }
    const pick = () => {
      const voices = window.speechSynthesis.getVoices() || [];
      return (
        voices.find((v) => v.lang && v.lang.toLowerCase() === "en-us") ||
        voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("en-")) ||
        null
      );
    };
    const immediate = pick();
    if (immediate) {
      resolve(immediate);
      return;
    }
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      window.speechSynthesis.removeEventListener("voiceschanged", onVoices);
      resolve(pick());
    };
    const onVoices = () => done();
    window.speechSynthesis.addEventListener("voiceschanged", onVoices);
    setTimeout(done, timeoutMs);
  });
}

export function stopAllPlayback() {
  playbackSeq += 1;
  if (currentAudioEl) {
    try {
      currentAudioEl.onended = null;
      currentAudioEl.onerror = null;
      currentAudioEl.pause();
      currentAudioEl.removeAttribute("src");
      currentAudioEl.load();
    } catch {
      // ignore
    }
    currentAudioEl = null;
  }
  if ("speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
  activeUtterance = null;
}

export async function playRecordedUrl(url) {
  stopAllPlayback();
  const token = playbackSeq;
  return new Promise((resolve, reject) => {
    const audio = new Audio(url);
    currentAudioEl = audio;
    audio.onended = () => {
      if (currentAudioEl === audio) currentAudioEl = null;
      resolve();
    };
    audio.onerror = () => {
      if (currentAudioEl === audio) currentAudioEl = null;
      if (token !== playbackSeq) resolve();
      else reject(new Error("녹음 파일을 재생할 수 없습니다."));
    };
    audio.play().catch((err) => {
      if (currentAudioEl === audio) currentAudioEl = null;
      if (token !== playbackSeq) resolve();
      else reject(err);
    });
  });
}

async function speakWithBrowserFallback(text, rateLabel, token) {
  if (!("speechSynthesis" in window)) {
    throw new Error("이 브라우저는 음성 합성을 지원하지 않습니다.");
  }
  if (token !== playbackSeq) return { engine: "cancelled" };
  const voice = await waitForEnglishVoice(1500);
  if (token !== playbackSeq) return { engine: "cancelled" };
  const rateNum = rateLabel === "0.85x" ? 0.85 : rateLabel === "1.15x" ? 1.15 : 1.0;
  const chunks = splitTextChunks(text, 190);

  for (const chunk of chunks) {
    if (token !== playbackSeq) return { engine: "cancelled" };
    await new Promise((resolve) => {
      const utt = new SpeechSynthesisUtterance(chunk);
      utt.lang = "en-US";
      utt.rate = rateNum;
      if (voice) utt.voice = voice;
      activeUtterance = utt;
      utt.onend = () => {
        if (activeUtterance === utt) activeUtterance = null;
        resolve();
      };
      utt.onerror = () => {
        if (activeUtterance === utt) activeUtterance = null;
        resolve();
      };
      window.speechSynthesis.speak(utt);
    });
  }
  return token === playbackSeq ? { engine: "browser_tts" } : { engine: "cancelled" };
}

export async function playTTS(text, rate = "1.0x", onStatus = null) {
  stopAllPlayback();
  const token = playbackSeq;
  try {
    const res = await api.requestTTS(text, rate);
    if (token !== playbackSeq) return { engine: "cancelled" };
    if (res && res.ok && res.url) {
      if (onStatus) onStatus(res.cached ? "원어민 TTS (캐시)" : "원어민 TTS 재생 중");
      const status = await new Promise((resolve, reject) => {
        const audio = new Audio(res.url);
        if (typeof res.playback_rate === "number" && Number.isFinite(res.playback_rate) && res.playback_rate >= 0.5 && res.playback_rate <= 2.0) {
          audio.playbackRate = res.playback_rate;
        }
        currentAudioEl = audio;
        audio.onended = () => {
          if (currentAudioEl === audio) currentAudioEl = null;
          resolve("done");
        };
        audio.onerror = () => {
          if (currentAudioEl === audio) currentAudioEl = null;
          if (token !== playbackSeq) resolve("cancelled");
          else reject(new Error("Audio decode error"));
        };
        audio.play().catch((err) => {
          if (currentAudioEl === audio) currentAudioEl = null;
          if (token !== playbackSeq) resolve("cancelled");
          else reject(err);
        });
      });
      if (status === "cancelled" || token !== playbackSeq) return { engine: "cancelled" };
      return { engine: "edge_tts", cached: Boolean(res.cached) };
    }
    if (token !== playbackSeq) return { engine: "cancelled" };
    if (onStatus) onStatus("브라우저 기본 음성으로 자동 전환");
    return await speakWithBrowserFallback(text, rate, token);
  } catch {
    if (token !== playbackSeq) return { engine: "cancelled" };
    if (onStatus) onStatus("브라우저 기본 음성으로 자동 전환");
    return await speakWithBrowserFallback(text, rate, token);
  }
}

// Decoupled MediaRecorder (A/B voice comparison)
export class VoiceRecorder {
  constructor() {
    this.mediaRecorder = null;
    this.stream = null;
    this.chunks = [];
    this.objectUrl = null;
    this.recording = false;
  }

  isSupported() {
    return Boolean(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  }

  async start() {
    if (!this.isSupported()) {
      throw new Error("이 환경에서는 마이크 녹음을 지원하지 않습니다.");
    }
    this.stopAndReleaseStream();
    this.revokeUrl();
    this.chunks = [];
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    this.mediaRecorder = new MediaRecorder(this.stream);
    this.mediaRecorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) this.chunks.push(ev.data);
    };
    this.mediaRecorder.start();
    this.recording = true;
  }

  stop() {
    return new Promise((resolve) => {
      if (!this.mediaRecorder || !this.recording) {
        this.stopAndReleaseStream();
        resolve(this.objectUrl);
        return;
      }
      const rec = this.mediaRecorder;
      rec.onstop = () => {
        const blob = new Blob(this.chunks, { type: rec.mimeType || "audio/webm" });
        this.revokeUrl();
        this.objectUrl = URL.createObjectURL(blob);
        this.recording = false;
        this.stopAndReleaseStream();
        resolve(this.objectUrl);
      };
      rec.stop();
    });
  }

  stopAndReleaseStream() {
    if (this.stream) {
      for (const track of this.stream.getTracks()) {
        try {
          track.stop();
        } catch {
          // ignore
        }
      }
      this.stream = null;
    }
    this.mediaRecorder = null;
    this.recording = false;
  }

  revokeUrl() {
    if (this.objectUrl) {
      try {
        URL.revokeObjectURL(this.objectUrl);
      } catch {
        // ignore
      }
      this.objectUrl = null;
    }
  }

  dispose() {
    this.stopAndReleaseStream();
    this.revokeUrl();
  }
}

// Decoupled Web Speech Recognition (never runs concurrently with MediaRecorder)
export class SpeechChecker {
  constructor() {
    this.recognition = null;
    this.active = false;
  }

  getCtor() {
    return window.SpeechRecognition || window.webkitSpeechRecognition || null;
  }

  isSupported() {
    return Boolean(this.getCtor());
  }

  start({ onResult, onError, onEnd }) {
    const Ctor = this.getCtor();
    if (!Ctor) {
      if (onError) onError("not-supported");
      return;
    }
    this.stop();
    const rec = new Ctor();
    rec.lang = "en-US";
    rec.interimResults = true;
    rec.continuous = false;
    rec.maxAlternatives = 1;

    let finalTranscript = "";
    rec.onresult = (event) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const res = event.results[i];
        if (res.isFinal) {
          finalTranscript += " " + res[0].transcript;
        } else {
          interim += " " + res[0].transcript;
        }
      }
      if (onResult) onResult((finalTranscript + " " + interim).trim());
    };
    rec.onerror = (event) => {
      this.active = false;
      const errCode = event && event.error ? event.error : "unknown";
      if (onError) onError(errCode);
    };
    rec.onend = () => {
      this.active = false;
      this.recognition = null;
      if (onEnd) onEnd(finalTranscript.trim());
    };

    this.recognition = rec;
    this.active = true;
    try {
      rec.start();
    } catch {
      this.active = false;
      this.recognition = null;
      if (onError) onError("start-failed");
    }
  }

  stop() {
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch {
        // ignore
      }
      this.recognition = null;
    }
    this.active = false;
  }
}

export function normalizeSpeechToken(tok) {
  return String(tok || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

export function compareSpokenText(targetSentence, spokenText) {
  const targetWords = String(targetSentence || "").split(/\s+/).filter(Boolean);
  const spokenNorms = new Set(
    String(spokenText || "")
      .split(/\s+/)
      .map(normalizeSpeechToken)
      .filter(Boolean)
  );
  // Allow hyphenated words split by STT (e.g., "json-rpc" -> "json", "rpc")
  const expandedSpoken = String(spokenText || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const tokenResults = targetWords.map((raw) => {
    const clean = normalizeSpeechToken(raw);
    const parts = raw.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
    const matched =
      !clean ||
      spokenNorms.has(clean) ||
      (parts.length > 1 && parts.every((p) => spokenNorms.has(p))) ||
      (clean.length >= 4 && expandedSpoken.includes(clean.slice(0, Math.max(4, clean.length - 1))));
    return { word: raw, matched };
  });
  const matchedCount = tokenResults.filter((t) => t.matched).length;
  const scorePct = targetWords.length ? Math.round((matchedCount * 100) / targetWords.length) : 0;
  return { tokenResults, matchedCount, total: targetWords.length, scorePct };
}
