// 4-step DevRead 8:1:1 session controller (strict textContent rendering, no unescaped innerHTML)
import { api } from "./api.js";
import { VoiceRecorder, SpeechChecker, compareSpokenText, playRecordedUrl, playTTS, stopAllPlayback } from "./audio.js";

const ROLE_LABELS = {
  subject_verb: "주어·동사",
  object_complement: "목적어·보어",
  condition_exception: "조건·예외",
  modifier: "수식절",
  connector: "연결절",
  other: "기타 구문",
};

function el(tag, attrs = {}, text = null) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "className") node.className = v;
    else if (k === "disabled") node.disabled = Boolean(v);
    else if (k === "checked") node.checked = Boolean(v);
    else if (k === "value") node.value = v;
    else node.setAttribute(k, String(v));
  }
  if (text !== null) node.textContent = String(text);
  return node;
}

function fmtSec(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

export class SessionController {
  constructor({ root, appState, lesson, isAlreadyCompleted, showToast, openPopover, hidePopover, onFinished }) {
    this.root = root;
    this.appState = appState;
    this.lesson = lesson;
    this.isAlreadyCompleted = isAlreadyCompleted;
    this.showToast = showToast;
    this.openPopover = openPopover;
    this.hidePopover = hidePopover;
    this.onFinished = onFinished;

    this.step = 1; // 1: SRS, 2: Reading, 3: Listening, 4: Speaking
    this.readingSub = "pass1"; // pass1 | pass2 | pass3
    this.pass2Unlocked = Boolean(isAlreadyCompleted);
    this.timerPaused = false;
    this.timers = { reading_sec: 0, listening_sec: 0, speaking_sec: 0 };
    this.timerHandle = null;

    // Step 1 SRS state
    this.dueQueue = [...(appState.due_cards || [])];
    this.srsIndex = 0;
    this.srsRevealed = false;

    // Step 2 Reading state
    this.quizAnswers = {};
    this.vocabSelected = new Set((lesson.vocab || []).map((v) => v.term));

    // Step 3 Listening state
    this.blindMode = true;
    this.playbackRate = "1.0x";
    this.listenInputs = {};
    this.listenChecked = {};
    this.ttsStatus = {};

    // Step 4 Speaking state
    this.recorders = {};
    this.recordedUrls = {};
    this.sttChecker = new SpeechChecker();
    this.sttStatus = {};
    this.sttResults = {};
    this.selfChecked = {};
    this.summaryText = "";
    this.summarySttActive = false;

    this.activeRecIndex = null;
    this.startTimer();
    this.render();
  }

  startTimer() {
    this.stopTimer();
    this.timerHandle = setInterval(() => {
      if (this.timerPaused) return;
      if (this.step === 1 || this.step === 2) this.timers.reading_sec += 1;
      else if (this.step === 3) this.timers.listening_sec += 1;
      else if (this.step === 4) this.timers.speaking_sec += 1;
      const pill = this.root.querySelector("[data-timer-pill]");
      if (pill) {
        const total = this.timers.reading_sec + this.timers.listening_sec + this.timers.speaking_sec;
        pill.textContent = `독해 ${fmtSec(this.timers.reading_sec)} · 듣기 ${fmtSec(this.timers.listening_sec)} · 말하기 ${fmtSec(this.timers.speaking_sec)} (합계 ${fmtSec(total)})`;
      }
    }, 1000);
  }

  stopTimer() {
    if (this.timerHandle) {
      clearInterval(this.timerHandle);
      this.timerHandle = null;
    }
  }

  cleanupMedia() {
    stopAllPlayback();
    this.sttChecker.stop();
    this.summarySttActive = false;
    for (const rec of Object.values(this.recorders)) {
      rec.dispose();
    }
    this.recorders = {};
    this.recordedUrls = {};
    this.activeRecIndex = null;
  }

  destroy() {
    this.stopTimer();
    this.cleanupMedia();
    this.hidePopover();
  }

  goToStep(nextStep) {
    if (nextStep >= 3 && !this.pass2Unlocked) {
      this.showToast("먼저 1회독 완료 버튼을 눌러 해설과 다음 단계를 열어 주세요.");
      return;
    }
    this.cleanupMedia();
    this.hidePopover();
    this.step = nextStep;
    this.render();
  }

  render() {
    this.root.replaceChildren();

    const header = el("div", { className: "card" });
    const topRow = el("div", { className: "session-header" });
    const left = el("div");
    const badgeRow = el("div", { className: "row" });
    badgeRow.appendChild(el("span", { className: `badge ${this.lesson.domain === "ops" ? "ops" : ""}` }, this.lesson.domain === "ops" ? "심사·운영" : "개발·기술"));
    badgeRow.appendChild(el("span", { className: "badge" }, this.lesson.id));
    if (this.lesson.source === "custom") badgeRow.appendChild(el("span", { className: "badge warning" }, "내 실무 문서"));
    left.appendChild(badgeRow);
    left.appendChild(el("h2", { style: "margin:6px 0 2px;font-size:20px;" }, this.lesson.title));
    left.appendChild(el("div", { className: "small muted" }, `구문 초점: ${this.lesson.grammar_focus}`));

    const right = el("div", { className: "row" });
    const total = this.timers.reading_sec + this.timers.listening_sec + this.timers.speaking_sec;
    right.appendChild(el("span", { className: "timer-pill", "data-timer-pill": "1" }, `독해 ${fmtSec(this.timers.reading_sec)} · 듣기 ${fmtSec(this.timers.listening_sec)} · 말하기 ${fmtSec(this.timers.speaking_sec)} (합계 ${fmtSec(total)})`));
    const pauseBtn = el("button", { type: "button", className: "btn sm" }, this.timerPaused ? "재개" : "일시정지");
    pauseBtn.addEventListener("click", () => {
      this.timerPaused = !this.timerPaused;
      this.render();
    });
    const exitBtn = el("button", { type: "button", className: "btn sm ghost" }, "홈으로");
    exitBtn.addEventListener("click", () => {
      this.destroy();
      this.onFinished(false);
    });
    right.append(pauseBtn, exitBtn);
    topRow.append(left, right);
    header.appendChild(topRow);

    const tabs = el("div", { className: "step-tabs" });
    const tabDefs = [
      { num: 1, title: "1. SRS 복습", meta: `4분 · ${this.dueQueue.length}장`, unlocked: true },
      { num: 2, title: "2. 실전 독해 (3회독)", meta: "20분 · 8비중", unlocked: true },
      { num: 3, title: "3. 블라인드 리스닝", meta: "3분 · 1비중", unlocked: this.pass2Unlocked },
      { num: 4, title: "4. 스피킹 · 요약", meta: "3분 · 1비중", unlocked: this.pass2Unlocked },
    ];
    for (const t of tabDefs) {
      const btn = el("button", {
        type: "button",
        className: `step-tab ${this.step === t.num ? "active" : ""}`,
        disabled: !t.unlocked,
      });
      btn.appendChild(el("strong", {}, t.title));
      btn.appendChild(el("span", {}, t.unlocked ? t.meta : "1회독 후 열림"));
      btn.addEventListener("click", () => this.goToStep(t.num));
      tabs.appendChild(btn);
    }
    header.appendChild(tabs);
    this.root.appendChild(header);

    const body = el("div", { className: "card" });
    if (this.step === 1) this.renderStep1Srs(body);
    else if (this.step === 2) this.renderStep2Reading(body);
    else if (this.step === 3) this.renderStep3Listening(body);
    else this.renderStep4Speaking(body);
    this.root.appendChild(body);
  }

  renderStep1Srs(container) {
    container.appendChild(el("h3", { style: "margin-top:0;" }, "1단계 · 복습 워밍업 (최대 12장 / 4분)"));

    if (this.dueQueue.length === 0 || this.srsIndex >= this.dueQueue.length) {
      if (this.dueQueue.length === 0) {
        container.appendChild(el("p", { className: "muted" }, "오늘 복습할 카드가 없습니다! 대신 이번 레슨의 핵심 동사·표현을 가볍게 눈으로 훑고 본문 독해로 들어가세요."));
        const preview = el("div", { className: "stack", style: "margin:12px 0;" });
        for (const v of (this.lesson.vocab || []).slice(0, 5)) {
          const row = el("div", { className: "vocab-row" });
          row.appendChild(el("span", { className: "badge" }, v.pos));
          const info = el("div");
          info.appendChild(el("strong", {}, v.term));
          info.appendChild(el("span", { className: "muted small" }, ` — ${v.tech_meaning}`));
          row.appendChild(info);
          preview.appendChild(row);
        }
        container.appendChild(preview);
      } else {
        container.appendChild(el("p", { className: "match-ok" }, "오늘 복습 카드를 모두 완료했습니다."));
      }
      const nextBtn = el("button", { type: "button", className: "btn primary" }, "2단계 실전 독해(무번역 1회독) 시작 →");
      nextBtn.addEventListener("click", () => this.goToStep(2));
      container.appendChild(nextBtn);
      return;
    }

    const card = this.dueQueue[this.srsIndex];
    container.appendChild(el("div", { className: "small muted", style: "margin-bottom:8px;" }, `진행: ${this.srsIndex + 1} / ${this.dueQueue.length}`));

    const box = el("div", { className: "quiz-box" });
    const promptText = card.cloze && card.cloze.includes("_____") ? card.cloze : card.term;
    box.appendChild(el("div", { className: "small muted" }, card.cloze && card.cloze.includes("_____") ? "문맥 빈칸 회상" : "영한 회상"));
    box.appendChild(el("div", { style: "font-size:19px;font-weight:700;margin:10px 0;" }, promptText));

    if (!this.srsRevealed) {
      const revealBtn = el("button", { type: "button", className: "btn primary" }, "정답과 기술 뜻 보기");
      revealBtn.addEventListener("click", () => {
        this.srsRevealed = true;
        this.render();
      });
      box.appendChild(revealBtn);
    } else {
      box.appendChild(el("div", { style: "margin:8px 0;" }, `${card.term} (${card.pos}) — ${card.tech_meaning || "나만의 저장 단어"}`));
      if (card.example) box.appendChild(el("div", { className: "small muted" }, card.example));
      const ratingRow = el("div", { className: "row", style: "margin-top:12px;" });
      for (const [q, label] of [[1, "1 다시"], [2, "2 어려움"], [3, "3 적당"], [4, "4 쉬움"]]) {
        const btn = el("button", { type: "button", className: `btn sm ${q === 3 ? "primary" : ""}` }, label);
        btn.addEventListener("click", async () => {
          try {
            await api.reviewSrsCard(card.id, q);
            this.srsIndex += 1;
            this.srsRevealed = false;
            this.render();
          } catch (err) {
            this.showToast(err.message);
          }
        });
        ratingRow.appendChild(btn);
      }
      box.appendChild(ratingRow);
    }
    container.appendChild(box);
  }

  renderStep2Reading(container) {
    const subtabs = el("div", { className: "subtabs" });
    const defs = [
      { id: "pass1", label: "1회독 · 무번역", unlocked: true },
      { id: "pass2", label: "2회독 · 구문 청킹", unlocked: this.pass2Unlocked },
      { id: "pass3", label: "3회독 · 퀴즈 & 단어장", unlocked: this.pass2Unlocked },
    ];
    for (const d of defs) {
      const btn = el("button", {
        type: "button",
        className: `btn sm ${this.readingSub === d.id ? "primary" : ""}`,
        disabled: !d.unlocked,
      }, d.unlocked ? d.label : `${d.label} (잠김)`);
      btn.addEventListener("click", () => {
        this.hidePopover();
        this.readingSub = d.id;
        this.render();
      });
      subtabs.appendChild(btn);
    }
    container.appendChild(subtabs);

    if (this.readingSub === "pass1") this.renderPass1(container);
    else if (this.readingSub === "pass2") this.renderPass2(container);
    else this.renderPass3(container);
  }

  renderPass1(container) {
    container.appendChild(el("p", { className: "small muted", style: "margin-top:0;" }, "번역기와 해설 없이 끝까지 읽어 보세요. 모르는 단어를 클릭하면 문맥 힌트만 뜹니다."));

    const grouped = new Map();
    for (const s of this.lesson.sentences || []) {
      const pIdx = s.paragraph_index || 0;
      if (!grouped.has(pIdx)) grouped.set(pIdx, []);
      grouped.get(pIdx).push(s.en);
    }

    const passage = el("div", { className: "passage" });
    for (const [, sentList] of [...grouped.entries()].sort((a, b) => a[0] - b[0])) {
      const p = el("p");
      const text = sentList.join(" ");
      const tokens = text.split(/(\s+)/);
      for (const tok of tokens) {
        if (/^\s+$/.test(tok)) {
          p.appendChild(document.createTextNode(tok));
          continue;
        }
        const btn = el("button", { type: "button", className: "word-tok" }, tok);
        btn.addEventListener("click", (ev) => this.handleWordClick(ev, tok, text));
        p.appendChild(btn);
      }
      passage.appendChild(p);
    }
    container.appendChild(passage);

    const actions = el("div", { className: "row", style: "margin-top:18px;" });
    const completeBtn = el("button", { type: "button", className: "btn primary" }, "1회독 완료 — 구문 해부 열기 →");
    completeBtn.addEventListener("click", () => {
      this.pass2Unlocked = true;
      this.readingSub = "pass2";
      this.hidePopover();
      this.render();
    });
    actions.appendChild(completeBtn);

    if (!this.pass2Unlocked) {
      const bypassBtn = el("button", { type: "button", className: "btn ghost sm" }, "이미 아는 지문 — 해설 바로 열기");
      bypassBtn.addEventListener("click", () => {
        this.pass2Unlocked = true;
        this.readingSub = "pass2";
        this.render();
      });
      actions.appendChild(bypassBtn);
    }
    container.appendChild(actions);
  }

  async handleWordClick(ev, rawToken, sentenceContext) {
    ev.stopPropagation();
    // Capture bounding rect synchronously before await (currentTarget becomes null after dispatch)
    const targetRect = ev.currentTarget.getBoundingClientRect();
    const clean = rawToken.replace(/^[^a-zA-Z0-9-]+|[^a-zA-Z0-9-]+$/g, "");
    if (!clean) return;
    try {
      const res = await api.lookupVocab(clean, this.lesson.id);
      const popContent = el("div", { className: "stack", style: "gap:6px;" });
      if (res.found && res.entry) {
        popContent.appendChild(el("strong", {}, `${res.entry.term} (${res.entry.pos})`));
        popContent.appendChild(el("div", {}, res.entry.tech_meaning));
        if (res.entry.nuance) popContent.appendChild(el("div", { className: "small muted" }, res.entry.nuance));
        const saveBtn = el("button", { type: "button", className: "btn sm primary" }, "단어장(SRS)에 추가");
        saveBtn.addEventListener("click", async () => {
          try {
            await api.addSrsCards([{
              term: res.entry.term,
              pos: res.entry.pos,
              tech_meaning: res.entry.tech_meaning,
              nuance: res.entry.nuance || "",
              example: res.entry.example || sentenceContext,
              cloze: res.entry.cloze || "",
              source_lesson_id: this.lesson.id,
            }]);
            this.showToast(`'${res.entry.term}' 단어장에 저장했습니다.`);
            this.hidePopover();
          } catch (err) {
            this.showToast(err.message);
          }
        });
        popContent.appendChild(saveBtn);
      } else {
        popContent.appendChild(el("strong", {}, clean));
        popContent.appendChild(el("div", { className: "small muted" }, "사전 미등록 — 나만의 단어장(SRS) 수집 가능"));
        const meaningInput = el("input", { type: "text", className: "input", placeholder: "직접 뜻 메모 (선택)" });
        const saveBtn = el("button", { type: "button", className: "btn sm primary" }, "나만의 단어로 수집");
        saveBtn.addEventListener("click", async () => {
          try {
            await api.addSrsCards([{
              term: clean,
              pos: "word",
              tech_meaning: meaningInput.value.trim(),
              example: sentenceContext,
              source_lesson_id: this.lesson.id,
            }]);
            this.showToast(`'${clean}' 수집 완료`);
            this.hidePopover();
          } catch (err) {
            this.showToast(err.message);
          }
        });
        popContent.append(meaningInput, saveBtn);
      }
      this.openPopover(targetRect, popContent);
    } catch (err) {
      this.showToast(err.message);
    }
  }

  renderPass2(container) {
    const isCustomNoKo = this.lesson.source === "custom";
    const legend = el("div", { className: "row", style: "margin-bottom:14px;" });
    for (const [role, label] of Object.entries(ROLE_LABELS)) {
      if (role === "other") continue;
      legend.appendChild(el("span", { className: `chunk-pill role-${role}`, style: "font-size:12px;" }, label));
    }
    container.appendChild(legend);

    if (isCustomNoKo) {
      container.appendChild(el("p", { className: "small muted" }, "내 실무 문서 모드: 영문 구문 청크(|)와 사전 매칭된 핵심 기술 동사를 중심으로 보여 줍니다."));
    }

    for (const sent of this.lesson.sentences || []) {
      const card = el("div", { className: "chunk-card" });
      const line = el("div", { className: "chunk-line" });
      (sent.chunks || []).forEach((chunk, idx) => {
        if (idx > 0) line.appendChild(el("span", { className: "chunk-sep" }, "|"));
        line.appendChild(el("span", { className: `chunk-pill role-${chunk.role || "other"}` }, chunk.text));
      });
      card.appendChild(line);

      const hasKoChunks = (sent.chunks || []).some((c) => c.ko);
      if (hasKoChunks) {
        const koList = el("div", { className: "chunk-ko-list" });
        for (const chunk of sent.chunks || []) {
          if (chunk.ko) koList.appendChild(el("span", {}, `• ${chunk.ko}`));
        }
        card.appendChild(koList);
      }
      if (sent.ko_literal) {
        card.appendChild(el("div", { className: "small" }, `직독직해: ${sent.ko_literal}`));
      }
      if (sent.syntax_note) {
        card.appendChild(el("div", { className: "syntax-note" }, `구문 팁: ${sent.syntax_note}`));
      }
      container.appendChild(card);
    }

    if (isCustomNoKo && (this.lesson.vocab || []).length > 0) {
      const vocabBox = el("div", { className: "chunk-card" });
      vocabBox.appendChild(el("strong", {}, "자동 매칭된 핵심 기술 동사·표현"));
      for (const v of this.lesson.vocab || []) {
        const row = el("div", { className: "vocab-row" });
        row.appendChild(el("span", { className: "badge" }, v.pos));
        const info = el("div");
        info.appendChild(el("strong", {}, v.term));
        info.appendChild(el("span", { className: "muted small" }, ` — ${v.tech_meaning}`));
        row.appendChild(info);
        vocabBox.appendChild(row);
      }
      container.appendChild(vocabBox);
    }

    const nextBtn = el("button", { type: "button", className: "btn primary" }, "3회독 (퀴즈 & 단어장 등록) →");
    nextBtn.addEventListener("click", () => {
      this.readingSub = "pass3";
      this.render();
    });
    container.appendChild(nextBtn);
  }

  renderPass3(container) {
    const quizzes = this.lesson.quiz || [];
    if (quizzes.length === 0) {
      container.appendChild(el("p", { className: "muted" }, "이 문서는 매칭 어휘가 적어 자동 퀴즈를 생략하고 핵심 표현 저장 단계로 바로 진행합니다."));
    } else {
      container.appendChild(el("h3", { style: "margin-top:0;" }, "이해도 확인 퀴즈"));
      quizzes.forEach((q, qi) => {
        const box = el("div", { className: "quiz-box" });
        box.appendChild(el("strong", {}, `Q${qi + 1}. ${q.question}`));
        const picked = this.quizAnswers[qi];
        (q.options || []).forEach((opt, oi) => {
          let cls = "quiz-opt";
          if (picked !== undefined) {
            if (oi === q.answer_index) cls += " correct";
            else if (oi === picked) cls += " wrong";
          }
          const btn = el("button", { type: "button", className: cls }, `${oi + 1}. ${opt}`);
          btn.addEventListener("click", () => {
            this.quizAnswers[qi] = oi;
            this.render();
          });
          box.appendChild(btn);
        });
        if (picked !== undefined) {
          box.appendChild(el("div", { className: "syntax-note" }, picked === q.answer_index ? `정답! ${q.explanation}` : `아쉽네요. ${q.explanation}`));
        }
        container.appendChild(box);
      });
    }

    container.appendChild(el("h3", { style: "margin-top:20px;" }, "핵심 표현 일괄 등록 (이미 아는 단어는 체크 해제)"));
    const vocabList = this.lesson.vocab || [];
    if (vocabList.length === 0) {
      container.appendChild(el("p", { className: "small muted" }, "사전에 매칭된 핵심 표현이 없습니다. 1회독에서 단어를 직접 클릭해 수집할 수 있습니다."));
    } else {
      const addBtn = el("button", { type: "button", className: "btn sm", style: "margin-top:10px;" }, `선택한 ${this.vocabSelected.size}개 표현 단어장(SRS) 등록`);
      const updateAddBtnLabel = () => {
        addBtn.textContent = `선택한 ${this.vocabSelected.size}개 표현 단어장(SRS) 등록`;
      };
      for (const v of vocabList) {
        const row = el("label", { className: "vocab-row", style: "cursor:pointer;" });
        const cb = el("input", { type: "checkbox", checked: this.vocabSelected.has(v.term) });
        cb.addEventListener("change", () => {
          if (cb.checked) this.vocabSelected.add(v.term);
          else this.vocabSelected.delete(v.term);
          updateAddBtnLabel();
        });
        const info = el("div");
        info.appendChild(el("strong", {}, `${v.term} (${v.pos})`));
        info.appendChild(el("span", { className: "muted" }, ` — ${v.tech_meaning}`));
        if (v.nuance) info.appendChild(el("div", { className: "small muted" }, v.nuance));
        row.append(cb, info);
        container.appendChild(row);
      }
      addBtn.addEventListener("click", async () => {
        const selected = vocabList
          .filter((v) => this.vocabSelected.has(v.term))
          .map((v) => ({ ...v, source_lesson_id: this.lesson.id }));
        if (selected.length === 0) {
          this.showToast("등록할 단어를 1개 이상 선택해 주세요.");
          return;
        }
        try {
          const res = await api.addSrsCards(selected);
          this.showToast(`새 카드 ${res.added_count}개 추가 완료 (중복 ${res.skipped_count}개 제외)`);
        } catch (err) {
          this.showToast(err.message);
        }
      });
      container.appendChild(addBtn);
    }

    const nextRow = el("div", { className: "row", style: "margin-top:20px;" });
    const nextBtn = el("button", { type: "button", className: "btn primary" }, "3단계 블라인드 리스닝 (3분) →");
    nextBtn.addEventListener("click", () => this.goToStep(3));
    nextRow.appendChild(nextBtn);
    container.appendChild(nextRow);
  }

  renderStep3Listening(container) {
    const topRow = el("div", { className: "row between", style: "margin-bottom:12px;" });
    topRow.appendChild(el("h3", { style: "margin:0;" }, "3단계 · 블라인드 TTS 리스닝 (3분)"));

    const controls = el("div", { className: "row" });
    for (const r of ["0.85x", "1.0x", "1.15x"]) {
      const btn = el("button", { type: "button", className: `btn sm ${this.playbackRate === r ? "primary" : ""}` }, r);
      btn.addEventListener("click", () => {
        this.playbackRate = r;
        this.render();
      });
      controls.appendChild(btn);
    }
    const blindBtn = el("button", { type: "button", className: "btn sm" }, this.blindMode ? "자막 보기" : "자막 가리기");
    blindBtn.addEventListener("click", () => {
      this.blindMode = !this.blindMode;
      this.render();
    });
    controls.appendChild(blindBtn);
    topRow.appendChild(controls);
    container.appendChild(topRow);

    container.appendChild(el("p", { className: "small muted" }, "방금 읽은 핵심 문장을 귀로 듣고 빈칸 핵심어를 받아써 보세요. 네트워크 실패 시 브라우저 기본 음성으로 자동 전환됩니다."));

    (this.lesson.output_sentences || []).forEach((out, idx) => {
      const card = el("div", { className: "output-card" });
      const head = el("div", { className: "row between", style: "margin-bottom:8px;" });
      head.appendChild(el("strong", {}, `핵심 문장 ${idx + 1}`));
      const playRow = el("div", { className: "row" });
      const statusSpan = el("span", { className: "small muted" }, this.ttsStatus[idx] || "");
      const playBtn = el("button", { type: "button", className: "btn sm primary" }, `재생 (${this.playbackRate})`);
      playBtn.addEventListener("click", () => {
        playTTS(out.en, this.playbackRate, (msg) => {
          this.ttsStatus[idx] = msg;
          statusSpan.textContent = msg;
        }).then((r) => {
          this.ttsStatus[idx] = r.engine === "edge_tts" ? "원어민 TTS 완료" : "브라우저 음성 완료";
          statusSpan.textContent = this.ttsStatus[idx];
        });
      });
      playRow.append(statusSpan, playBtn);
      head.appendChild(playRow);
      card.appendChild(head);

      // Build blanked sentence cleanly with DOM nodes
      const line = el("div", { style: "font-size:16px;line-height:1.9;margin:8px 0;" });
      const blanks = out.blank_words || [];
      if (this.blindMode) {
        line.appendChild(el("span", { className: "muted" }, "🔇 자막이 가려져 있습니다. 먼저 듣고 아래 빈칸에 핵심어를 입력하세요."));
      } else {
        // Resolve all blank_words match spans first and sort ascending to prevent out-of-order leaks
        const spans = [];
        const usedRanges = [];
        blanks.forEach((bw, bi) => {
          const escaped = bw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
          const re = new RegExp(`\\b${escaped}\\b`, "gi");
          let m;
          while ((m = re.exec(out.en)) !== null) {
            const start = m.index;
            const end = start + m[0].length;
            const overlaps = usedRanges.some((r) => !(end <= r.start || start >= r.end));
            if (!overlaps) {
              usedRanges.push({ start, end });
              spans.push({ start, end, bi });
              break;
            }
          }
        });
        spans.sort((a, b) => a.start - b.start);
        let cursor = 0;
        for (const sp of spans) {
          if (sp.start > cursor) {
            line.appendChild(document.createTextNode(out.en.slice(cursor, sp.start)));
          }
          line.appendChild(el("span", { className: "badge warning" }, `빈칸 ${sp.bi + 1}`));
          cursor = sp.end;
        }
        if (cursor < out.en.length) {
          line.appendChild(document.createTextNode(out.en.slice(cursor)));
        }
      }
      card.appendChild(line);

      const inputRow = el("div", { className: "row", style: "margin-top:8px;" });
      blanks.forEach((bw, bi) => {
        const key = `${idx}_${bi}`;
        const inp = el("input", {
          type: "text",
          className: "inline-input",
          placeholder: `핵심어 ${bi + 1}`,
          value: this.listenInputs[key] || "",
        });
        inp.addEventListener("input", () => { this.listenInputs[key] = inp.value; });
        inputRow.appendChild(inp);
      });
      const checkBtn = el("button", { type: "button", className: "btn sm" }, "채점");
      checkBtn.addEventListener("click", () => {
        this.listenChecked[idx] = true;
        this.render();
      });
      inputRow.appendChild(checkBtn);
      card.appendChild(inputRow);

      if (this.listenChecked[idx]) {
        const resLine = el("div", { className: "small", style: "margin-top:8px;" });
        blanks.forEach((bw, bi) => {
          const key = `${idx}_${bi}`;
          const typed = (this.listenInputs[key] || "").trim().toLowerCase();
          const ok = typed === bw.toLowerCase();
          const sp = el("span", { className: ok ? "match-ok" : "match-miss", style: "margin-right:10px;" }, ok ? `✓ ${bw}` : `✗ 정답: ${bw}`);
          resLine.appendChild(sp);
        });
        card.appendChild(resLine);
      }

      container.appendChild(card);
    });

    const nextBtn = el("button", { type: "button", className: "btn primary" }, "4단계 스피킹 · 1줄 요약 (3분) →");
    nextBtn.addEventListener("click", () => this.goToStep(4));
    container.appendChild(nextBtn);
  }

  renderStep4Speaking(container) {
    container.appendChild(el("h3", { style: "margin-top:0;" }, "4단계 · 쉐도잉 스피킹 & 1줄 요약 (3분)"));
    container.appendChild(el("p", { className: "small muted" }, "핵심 2문장(3번째는 보너스)을 집중 연습하세요. 마이크 경합을 막기 위해 A/B 녹음과 STT 발음 체크는 독립 실행됩니다."));

    (this.lesson.output_sentences || []).forEach((out, idx) => {
      const card = el("div", { className: "output-card" });
      const head = el("div", { className: "row between", style: "margin-bottom:6px;" });
      head.appendChild(el("strong", {}, idx < 2 ? `집중 쉐도잉 ${idx + 1}` : "보너스 문장 3 (선택)"));
      const modelBtn = el("button", { type: "button", className: "btn sm" }, "원어민 듣기");
      modelBtn.addEventListener("click", () => playTTS(out.en, "1.0x"));
      head.appendChild(modelBtn);
      card.appendChild(head);

      card.appendChild(el("div", { style: "font-size:16px;font-weight:600;margin:6px 0;" }, out.en));
      card.appendChild(el("div", { className: "small muted", style: "margin-bottom:10px;" }, `발음 팁: ${out.shadow_tip}`));

      const btnRow = el("div", { className: "row" });

      // Mode A: MediaRecorder A/B Recording (decoupled from STT)
      const isRec = this.activeRecIndex === idx;
      const recBtn = el("button", { type: "button", className: `btn sm ${isRec ? "danger" : ""}` }, isRec ? "녹음 중지" : "A/B 내 목소리 녹음");
      recBtn.addEventListener("click", async () => {
        stopAllPlayback();
        this.sttChecker.stop();
        this.summarySttActive = false;
        if (!this.recorders[idx]) this.recorders[idx] = new VoiceRecorder();
        const rec = this.recorders[idx];
        if (this.activeRecIndex === idx) {
          const url = await rec.stop();
          this.activeRecIndex = null;
          this.recordedUrls[idx] = url;
          this.render();
          return;
        }
        if (this.activeRecIndex !== null && this.recorders[this.activeRecIndex]) {
          const prevIdx = this.activeRecIndex;
          const prevUrl = await this.recorders[prevIdx].stop();
          if (prevUrl) this.recordedUrls[prevIdx] = prevUrl;
          this.activeRecIndex = null;
        }
        try {
          await rec.start();
          this.activeRecIndex = idx;
          this.render();
        } catch (err) {
          this.activeRecIndex = null;
          this.sttStatus[idx] = "마이크 사용 불가 — 소리 내어 따라 읽고 자가체크하세요.";
          this.showToast(err.message || "마이크를 열 수 없습니다.");
          this.render();
        }
      });
      btnRow.appendChild(recBtn);

      if (this.recordedUrls[idx]) {
        const playMine = el("button", { type: "button", className: "btn sm" }, "내 녹음 재생");
        playMine.addEventListener("click", () => {
          playRecordedUrl(this.recordedUrls[idx]).catch(() => this.showToast("녹음 파일을 재생할 수 없습니다."));
        });
        btnRow.appendChild(playMine);
      }

      // Mode B: SpeechRecognition STT Check (decoupled from MediaRecorder)
      const sttBtn = el("button", { type: "button", className: "btn sm primary" }, "STT 발음 일치 체크");
      sttBtn.addEventListener("click", async () => {
        stopAllPlayback();
        this.summarySttActive = false;
        if (this.activeRecIndex !== null && this.recorders[this.activeRecIndex]) {
          const prevIdx = this.activeRecIndex;
          const prevUrl = await this.recorders[prevIdx].stop();
          if (prevUrl) this.recordedUrls[prevIdx] = prevUrl;
          this.activeRecIndex = null;
        }
        this.sttStatus[idx] = "듣는 중... 영어로 또박또박 말해 보세요.";
        this.render();
        this.sttChecker.start({
          onResult: (transcript) => {
            this.sttResults[idx] = compareSpokenText(out.en, transcript);
            this.sttStatus[idx] = `인식됨: ${transcript}`;
          },
          onError: (code) => {
            this.sttStatus[idx] = `STT 전환(${code}) — 자가체크 모드로 전환했습니다.`;
            this.render();
          },
          onEnd: () => this.render(),
        });
      });
      btnRow.appendChild(sttBtn);

      const selfLabel = el("label", { className: "row small", style: "cursor:pointer;margin-left:auto;" });
      const selfCb = el("input", { type: "checkbox", checked: Boolean(this.selfChecked[idx]) });
      selfCb.addEventListener("change", () => { this.selfChecked[idx] = selfCb.checked; });
      selfLabel.append(selfCb, document.createTextNode("소리 내어 따라 읽음"));
      btnRow.appendChild(selfLabel);
      card.appendChild(btnRow);

      if (this.sttStatus[idx]) {
        card.appendChild(el("div", { className: "small muted", style: "margin-top:8px;" }, this.sttStatus[idx]));
      }
      if (this.sttResults[idx]) {
        const res = this.sttResults[idx];
        const diff = el("div", { style: "margin-top:6px;font-size:14px;" });
        diff.appendChild(el("span", { className: "badge success", style: "margin-right:8px;" }, `일치율 ${res.scorePct}%`));
        for (const t of res.tokenResults) {
          diff.appendChild(el("span", { className: t.matched ? "match-ok" : "match-miss", style: "margin-right:4px;" }, t.word));
        }
        card.appendChild(diff);
      }

      container.appendChild(card);
    });

    // 1-line summary + target term check + optional STT dictation
    const sp = this.lesson.summary_prompt || { guide_ko: "오늘 배운 내용을 1줄로 요약해 보세요.", frame_en: "", target_terms: [] };
    const sumCard = el("div", { className: "output-card" });
    sumCard.appendChild(el("strong", {}, "오늘의 1줄 영어 요약"));
    sumCard.appendChild(el("div", { className: "small muted", style: "margin:4px 0;" }, sp.guide_ko));
    if (sp.frame_en) sumCard.appendChild(el("div", { className: "small", style: "margin-bottom:8px;" }, `프레임: ${sp.frame_en}`));

    const ta = el("textarea", { className: "textarea", style: "min-height:80px;", placeholder: "영어로 1줄 요약을 적거나 아래 버튼으로 말해 보세요." });
    ta.value = this.summaryText;
    const termBadges = el("div", { className: "row", style: "margin-top:8px;" });
    const updateBadges = () => {
      termBadges.replaceChildren();
      const low = this.summaryText.toLowerCase();
      for (const term of sp.target_terms || []) {
        const used = low.includes(term.toLowerCase().slice(0, Math.max(4, term.length - 1)));
        termBadges.appendChild(el("span", { className: `badge ${used ? "success" : ""}` }, used ? `✓ ${term}` : term));
      }
    };
    ta.addEventListener("input", () => {
      this.summaryText = ta.value;
      updateBadges();
    });
    updateBadges();
    sumCard.append(ta, termBadges);

    const sumBtnRow = el("div", { className: "row", style: "margin-top:10px;" });
    const dictBtn = el("button", { type: "button", className: "btn sm" }, this.summarySttActive ? "음성 입력 중..." : "음성으로 1줄 요약 입력");
    dictBtn.addEventListener("click", async () => {
      stopAllPlayback();
      if (this.activeRecIndex !== null && this.recorders[this.activeRecIndex]) {
        const prevIdx = this.activeRecIndex;
        const prevUrl = await this.recorders[prevIdx].stop();
        if (prevUrl) this.recordedUrls[prevIdx] = prevUrl;
        this.activeRecIndex = null;
      }
      this.summarySttActive = true;
      this.sttChecker.start({
        onResult: (transcript) => {
          this.summaryText = transcript;
          ta.value = transcript;
          updateBadges();
        },
        onError: () => {
          this.summarySttActive = false;
          this.showToast("음성 인식을 사용할 수 없어 직접 입력해 주세요.");
          this.render();
        },
        onEnd: () => {
          this.summarySttActive = false;
          this.render();
        },
      });
    });
    sumBtnRow.appendChild(dictBtn);
    sumCard.appendChild(sumBtnRow);
    container.appendChild(sumCard);

    const finishBtn = el("button", { type: "button", className: "btn primary lg" }, "오늘 세션 완료 및 Obsidian 기록 저장");
    finishBtn.addEventListener("click", async () => {
      const quizzes = this.lesson.quiz || [];
      let score = 0;
      quizzes.forEach((q, qi) => {
        if (this.quizAnswers[qi] === q.answer_index) score += 1;
      });
      try {
        await api.completeSession({
          lesson_id: this.lesson.id,
          reading_sec: this.timers.reading_sec,
          listening_sec: this.timers.listening_sec,
          speaking_sec: this.timers.speaking_sec,
          quiz_score: score,
          quiz_total: quizzes.length,
          summary_text: this.summaryText,
        });
        this.showToast("세션이 저장되고 Obsidian 노트가 업데이트되었습니다!");
        this.destroy();
        this.onFinished(true);
      } catch (err) {
        this.showToast(err.message);
      }
    });
    container.appendChild(finishBtn);
  }
}
