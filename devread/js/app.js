// Main SPA entry for DevRead 8:1:1 (strict textContent rendering, zero-onboarding home)
import { api, isStaticMode } from "./api.js";
import { SessionController } from "./session.js";

function el(tag, attrs = {}, text = null) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "className") node.className = v;
    else if (k === "disabled") node.disabled = Boolean(v);
    else if (k === "selected") node.selected = Boolean(v);
    else if (k === "value") node.value = v;
    else node.setAttribute(k, String(v));
  }
  if (text !== null) node.textContent = String(text);
  return node;
}

const appRoot = document.getElementById("app");
const popoverEl = document.getElementById("popover");
const toastEl = document.getElementById("toast");
const themeToggle = document.getElementById("themeToggle");
const brandBtn = document.getElementById("brandBtn");

let state = null;
let currentView = "home";
let activeSession = null;
let toastTimer = null;

function showToast(msg) {
  toastEl.textContent = String(msg || "");
  toastEl.classList.remove("hidden");
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add("hidden"), 2800);
}

function openPopover(rect, contentNode) {
  popoverEl.replaceChildren(contentNode);
  popoverEl.classList.remove("hidden");
  const top = Math.min(window.innerHeight - 220, rect.bottom + 8);
  const left = Math.min(window.innerWidth - 360, Math.max(12, rect.left));
  popoverEl.style.top = `${Math.max(12, top)}px`;
  popoverEl.style.left = `${left}px`;
}

function hidePopover() {
  popoverEl.classList.add("hidden");
  popoverEl.replaceChildren();
}

document.addEventListener("click", (ev) => {
  if (!popoverEl.classList.contains("hidden") && !popoverEl.contains(ev.target)) {
    hidePopover();
  }
});

// Theme init
const savedTheme = localStorage.getItem("devread_theme") || "light";
if (savedTheme === "dark") {
  document.documentElement.setAttribute("data-theme", "dark");
  themeToggle.textContent = "라이트";
}
themeToggle.addEventListener("click", () => {
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  if (isDark) {
    document.documentElement.removeAttribute("data-theme");
    localStorage.setItem("devread_theme", "light");
    themeToggle.textContent = "다크";
  } else {
    document.documentElement.setAttribute("data-theme", "dark");
    localStorage.setItem("devread_theme", "dark");
    themeToggle.textContent = "라이트";
  }
});

function setActiveNav(view) {
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === view);
  });
}

async function refreshState() {
  state = await api.getState();
}

async function startLesson(lessonId) {
  try {
    const res = await api.getLesson(lessonId);
    if (activeSession) activeSession.destroy();
    const completed = (state.completed_lessons || []).includes(lessonId);
    setActiveNav("");
    activeSession = new SessionController({
      root: appRoot,
      appState: state,
      lesson: res.lesson,
      isAlreadyCompleted: completed,
      showToast,
      openPopover,
      hidePopover,
      onFinished: async () => {
        activeSession = null;
        try {
          await refreshState();
        } catch (err) {
          showToast(err.message);
        }
        switchView("home");
      },
    });
  } catch (err) {
    showToast(err.message);
  }
}

async function switchView(view) {
  const hadSession = Boolean(activeSession);
  if (activeSession) {
    activeSession.destroy();
    activeSession = null;
  }
  hidePopover();
  currentView = view;
  setActiveNav(view);
  if (hadSession) {
    try {
      await refreshState();
    } catch (err) {
      showToast(err.message);
    }
  }
  renderCurrentView();
}

const cleanupOnExit = () => {
  if (activeSession) {
    activeSession.destroy();
    activeSession = null;
  }
};
window.addEventListener("pagehide", cleanupOnExit);
window.addEventListener("beforeunload", cleanupOnExit);

function renderCurrentView() {
  if (!state) return;
  if (currentView === "home") renderHome();
  else if (currentView === "curriculum") renderCurriculum();
  else if (currentView === "custom") renderCustomForm();
  else if (currentView === "vocab") renderVocabBank();
}

function renderHome() {
  appRoot.replaceChildren();
  const st = state.stats;
  const rec = state.recommended_lesson;

  const statsGrid = el("div", { className: "stats-grid" });
  const cards = [
    { label: "연속 학습일", value: `${st.streak}일`, note: `누적 세션 ${st.total_sessions}회` },
    { label: "오늘 복습 단어", value: `${state.due_cards.length}장`, note: `전체 ${st.total_srs_cards}장 (일 상한 ${state.max_daily_reviews})` },
    { label: "완료 레슨", value: `${st.completed_lesson_count}편`, note: `내장+커스텀 총 ${state.lessons.length}편` },
    {
      label: "실측 주제 비율",
      value: st.domain_mix.dev_count + st.domain_mix.ops_count > 0 ? `${st.domain_mix.dev_pct}% : ${st.domain_mix.ops_pct}%` : "목표 70 : 30",
      note: `개발 ${st.domain_mix.dev_count} · 운영 ${st.domain_mix.ops_count}`,
    },
  ];
  for (const c of cards) {
    const sc = el("div", { className: "stat-card" });
    sc.append(el("div", { className: "stat-label" }, c.label));
    sc.append(el("div", { className: "stat-value" }, c.value));
    sc.append(el("div", { className: "stat-note" }, c.note));
    statsGrid.appendChild(sc);
  }
  appRoot.appendChild(statsGrid);

  const hero = el("div", { className: "card hero" });
  const left = el("div");
  if (rec) {
    const row = el("div", { className: "row" });
    row.appendChild(el("span", { className: "badge" }, `오늘 추천 · ${rec.id}`));
    row.appendChild(el("span", { className: `badge ${rec.domain === "ops" ? "ops" : ""}` }, rec.domain === "ops" ? "심사·운영 (30%)" : "개발·기술 (70%)"));
    left.appendChild(row);
    left.appendChild(el("h1", {}, rec.title));
    left.appendChild(el("p", { className: "muted" }, `${rec.grammar_focus} · 약 ${rec.word_count}단어 · 하루 30분(독해 24분 / 리스닝 3분 / 스피킹 3분)`));
  } else {
    left.appendChild(el("h1", {}, "준비된 레슨이 없습니다."));
    left.appendChild(el("p", { className: "muted" }, "내 문서 추가 탭에서 실무 영문 문서를 붙여넣어 바로 학습을 시작하세요."));
  }
  const right = el("div", { className: "stack" });
  if (rec) {
    const startBtn = el("button", { type: "button", className: "btn primary lg" }, rec.completed ? "오늘 레슨 다시 학습 (30분)" : "오늘 30분 공부 시작하기 →");
    startBtn.addEventListener("click", () => startLesson(rec.id));
    right.appendChild(startBtn);
  }
  const customShortcut = el("button", { type: "button", className: "btn" }, "+ 내 실무 문서 붙여넣기");
  customShortcut.addEventListener("click", () => switchView("custom"));
  right.appendChild(customShortcut);
  hero.append(left, right);
  appRoot.appendChild(hero);

  // Ratio visualization bar
  const ratioCard = el("div", { className: "card" });
  const rPct = st.total_sec > 0 ? st.ratio_811.reading_pct : 80;
  const lPct = st.total_sec > 0 ? st.ratio_811.listening_pct : 10;
  const sPct = st.total_sec > 0 ? st.ratio_811.speaking_pct : 10;
  ratioCard.appendChild(el("strong", {}, st.total_sec > 0 ? "실측 8:1:1 학습 시간 비율" : "목표 8:1:1 학습 시간 비율 (세션 완료 시 실측 반영)"));
  const bar = el("div", { className: "ratio-bar" });
  const segR = el("div", { className: "ratio-r", style: `width:${rPct}%` });
  const segL = el("div", { className: "ratio-l", style: `width:${lPct}%` });
  const segS = el("div", { className: "ratio-s", style: `width:${sPct}%` });
  bar.append(segR, segL, segS);
  ratioCard.appendChild(bar);
  ratioCard.appendChild(el("div", { className: "small muted" }, `독해 ${rPct}% (${st.reading_sec}초) · 리스닝 ${lPct}% (${st.listening_sec}초) · 스피킹 ${sPct}% (${st.speaking_sec}초)`));
  appRoot.appendChild(ratioCard);

  if (state.recent_sessions && state.recent_sessions.length > 0) {
    const recCard = el("div", { className: "card" });
    recCard.appendChild(el("h3", { style: "margin-top:0;" }, "최근 완료 세션"));
    const wrap = el("div", { className: "table-wrap" });
    const table = el("table");
    const thead = el("thead");
    const hr = el("tr");
    for (const h of ["날짜", "레슨", "영역", "퀴즈", "1줄 요약"]) hr.appendChild(el("th", {}, h));
    thead.appendChild(hr);
    const tbody = el("tbody");
    for (const s of state.recent_sessions.slice(0, 5)) {
      const tr = el("tr");
      tr.appendChild(el("td", {}, s.local_date));
      tr.appendChild(el("td", {}, `${s.lesson_id} ${s.lesson_title}`));
      tr.appendChild(el("td", {}, s.domain));
      tr.appendChild(el("td", {}, `${s.quiz_score}/${s.quiz_total}`));
      tr.appendChild(el("td", {}, s.summary_text || "-"));
      tbody.appendChild(tr);
    }
    table.append(thead, tbody);
    wrap.appendChild(table);
    recCard.appendChild(wrap);
    appRoot.appendChild(recCard);
  }

  if (isStaticMode()) {
    const syncCard = el("div", { className: "card" });
    syncCard.appendChild(el("h3", { style: "margin-top:0;" }, "모바일 진도 백업 · 복원"));
    syncCard.appendChild(
      el("p", { className: "small muted" }, "이 페이지는 브라우저에 저장됩니다. 기기 변경·PC 이동 시 JSON 백업으로 진도를 옮길 수 있습니다.")
    );
    const btnRow = el("div", { className: "row" });
    const exportBtn = el("button", { type: "button", className: "btn sm primary" }, "JSON 백업 다운로드");
    exportBtn.addEventListener("click", () => {
      try {
        const data = api.exportProgressData();
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `devread-progress-${state.today || "backup"}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        showToast("진도 백업 파일을 다운로드했습니다.");
      } catch (err) {
        showToast(err.message);
      }
    });

    const importLabel = el("label", { className: "btn sm", style: "cursor:pointer;" }, "JSON 백업 불러오기");
    const fileInput = el("input", { type: "file", accept: "application/json,.json", style: "display:none;" });
    fileInput.addEventListener("change", async () => {
      const file = fileInput.files && fileInput.files[0];
      if (!file) return;
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        const res = api.importProgressData(parsed);
        await refreshState();
        showToast(`복원 완료: 세션 ${res.sessions}건 · 단어 ${res.cards}장`);
        renderHome();
      } catch (err) {
        showToast(`불러오기 실패: ${err.message}`);
      } finally {
        fileInput.value = "";
      }
    });
    importLabel.appendChild(fileInput);
    btnRow.append(exportBtn, importLabel);
    syncCard.appendChild(btnRow);
    appRoot.appendChild(syncCard);
  }
}

function renderCurriculum() {
  appRoot.replaceChildren();
  const card = el("div", { className: "card" });
  card.appendChild(el("h2", { style: "margin-top:0;" }, "12주 실전 커리큘럼"));
  card.appendChild(el("p", { className: "small muted" }, "현재 워크스페이스에 로드된 내장 레슨과 내가 추가한 실무 문서를 선택해 바로 학습할 수 있습니다."));

  const list = el("div", { className: "lesson-list" });
  for (const l of state.lessons) {
    const item = el("div", { className: "lesson-item" });
    const info = el("div");
    const badges = el("div", { className: "row" });
    badges.appendChild(el("span", { className: "badge" }, l.source === "custom" ? "CUSTOM" : `W${l.week} · ${l.id}`));
    badges.appendChild(el("span", { className: `badge ${l.domain === "ops" ? "ops" : ""}` }, l.domain === "ops" ? "운영·심사" : "개발·기술"));
    if (l.completed) badges.appendChild(el("span", { className: "badge success" }, "완료"));
    info.appendChild(badges);
    info.appendChild(el("div", { style: "font-weight:700;margin-top:4px;" }, l.title));
    info.appendChild(el("div", { className: "small muted" }, `${l.grammar_focus} · ${l.word_count}단어`));

    const actions = el("div", { className: "row" });
    const openBtn = el("button", { type: "button", className: "btn sm primary" }, l.completed ? "복습하기" : "시작");
    openBtn.addEventListener("click", () => startLesson(l.id));
    actions.appendChild(openBtn);
    if (l.source === "custom") {
      const delBtn = el("button", { type: "button", className: "btn sm danger" }, "삭제");
      delBtn.addEventListener("click", async () => {
        try {
          await api.deleteCustomLesson(l.id);
          await refreshState();
          showToast("커스텀 레슨을 삭제했습니다.");
          renderCurriculum();
        } catch (err) {
          showToast(err.message);
        }
      });
      actions.appendChild(delBtn);
    }
    item.append(info, actions);
    list.appendChild(item);
  }
  card.appendChild(list);
  appRoot.appendChild(card);

  // Render full 12-week roadmap overview (Phases 1-3 & Weeks 5-12 planned focus)
  const curr = state.curriculum || {};
  const weeks = (curr.weeks || []).filter((w) => w.phase >= 2);
  if (weeks.length > 0) {
    const planCard = el("div", { className: "card" });
    planCard.appendChild(el("h3", { style: "margin-top:0;" }, "Phase 2~3 예정 로드맵 (5~12주차)"));
    planCard.appendChild(el("p", { className: "small muted" }, "Phase 1(20레슨) 완주 후 실무 문서를 붙여넣거나 AI로 레슨을 추가해 이어갈 주차별 목표입니다."));
    const wrap = el("div", { className: "table-wrap" });
    const table = el("table");
    const thead = el("thead");
    const hr = el("tr");
    for (const h of ["주차", "단계", "핵심 구문 목표", "타겟 어휘"]) hr.appendChild(el("th", {}, h));
    thead.appendChild(hr);
    const tbody = el("tbody");
    for (const w of weeks) {
      const tr = el("tr");
      tr.appendChild(el("td", {}, `W${w.week}`));
      tr.appendChild(el("td", {}, `Phase ${w.phase}`));
      tr.appendChild(el("td", {}, w.grammar_focus || "-"));
      tr.appendChild(el("td", {}, (w.target_vocab || []).join(", ") || "-"));
      tbody.appendChild(tr);
    }
    table.append(thead, tbody);
    wrap.appendChild(table);
    planCard.appendChild(wrap);
    appRoot.appendChild(planCard);
  }
}

function renderCustomForm() {
  appRoot.replaceChildren();
  const card = el("div", { className: "card" });
  card.appendChild(el("h2", { style: "margin-top:0;" }, "내 실무 문서 즉시 레슨화"));
  card.appendChild(el("p", { className: "small muted" }, "작업 중 만난 공식 문서, MCP 스펙, 에러 로그, App Store 심사 메일을 붙여넣으면 자동으로 문장 분리·구문 청킹·핵심 동사 매칭이 적용된 레슨이 생성됩니다. (최대 12,000자)"));

  const form = el("form", { className: "stack" });
  const titleInput = el("input", { type: "text", className: "input", placeholder: "예: Cloudflare KV Eventual Consistency Note", maxlength: "160" });
  const domainSel = el("select", { className: "select" });
  domainSel.appendChild(el("option", { value: "dev", selected: true }, "개발·기술 영어 (dev)"));
  domainSel.appendChild(el("option", { value: "ops" }, "심사·글로벌 운영 영어 (ops)"));
  const textArea = el("textarea", { className: "textarea", placeholder: "영문 원문을 여기에 붙여넣으세요..." });
  const counter = el("div", { className: "small muted" }, "0 / 12,000자");
  textArea.addEventListener("input", () => {
    counter.textContent = `${textArea.value.length.toLocaleString()} / 12,000자`;
  });

  const submitBtn = el("button", { type: "submit", className: "btn primary" }, "레슨 생성하고 바로 공부 시작 →");
  form.append(
    el("label", { className: "small" }, "레슨 제목"),
    titleInput,
    el("label", { className: "small" }, "주제 영역"),
    domainSel,
    el("label", { className: "small" }, "영문 원문"),
    textArea,
    counter,
    submitBtn
  );

  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    try {
      const res = await api.createCustomLesson({
        title: titleInput.value,
        domain: domainSel.value,
        text: textArea.value,
      });
      await refreshState();
      showToast("실무 문서 레슨을 생성했습니다!");
      startLesson(res.lesson.id);
    } catch (err) {
      showToast(err.message);
    }
  });
  card.appendChild(form);
  appRoot.appendChild(card);
}

function renderVocabBank() {
  appRoot.replaceChildren();
  const card = el("div", { className: "card" });
  card.appendChild(el("h2", { style: "margin-top:0;" }, `복습 단어장 (${state.all_srs_cards.length}개)`));
  card.appendChild(el("p", { className: "small muted" }, `오늘 복습 예정: ${state.due_total}장 (세션당 최대 ${state.max_daily_reviews}장 자동 배분). 모든 카드는 notes/vocab_bank.md에 자동 동기화됩니다.`));

  if (!state.all_srs_cards.length) {
    card.appendChild(el("p", { className: "muted" }, "아직 저장된 단어가 없습니다. 레슨을 읽으며 단어를 클릭하거나 3회독에서 핵심 표현을 등록해 보세요."));
    appRoot.appendChild(card);
    return;
  }

  const wrap = el("div", { className: "table-wrap" });
  const table = el("table");
  const thead = el("thead");
  const hr = el("tr");
  for (const h of ["표현", "품사", "기술 뜻", "출처", "다음 복습일", "간격", "EF"]) {
    hr.appendChild(el("th", {}, h));
  }
  thead.appendChild(hr);
  const tbody = el("tbody");
  for (const c of state.all_srs_cards) {
    const tr = el("tr");
    tr.appendChild(el("td", {}, c.term));
    tr.appendChild(el("td", {}, c.pos));
    tr.appendChild(el("td", {}, c.tech_meaning || "-"));
    tr.appendChild(el("td", {}, c.source_lesson_id || "-"));
    tr.appendChild(el("td", {}, c.due_date));
    tr.appendChild(el("td", {}, `${c.interval}일`));
    tr.appendChild(el("td", {}, Number(c.ease_factor || 2.5).toFixed(2)));
    tbody.appendChild(tr);
  }
  table.append(thead, tbody);
  wrap.appendChild(table);
  card.appendChild(wrap);
  appRoot.appendChild(card);
}

document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => switchView(btn.dataset.view));
});
brandBtn.addEventListener("click", () => switchView("home"));

(async () => {
  try {
    await refreshState();
    renderHome();
  } catch (err) {
    appRoot.replaceChildren(
      el("div", { className: "card" }, `서버 상태를 불러오지 못했습니다: ${err.message}`)
    );
  }
})();
