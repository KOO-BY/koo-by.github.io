/**
 * 셀러가드 3일 수요검증기 (100% 브라우저 로컬 검사 · 서버 전송 0건)
 * - 식약처 식품표시광고법 / 화장품법 / 공정위 2026-06-01 AI가상인물 공개 가이드라인 기반
 * - 비법률자문 참고용: SAFE/합법 보장 라벨 금지 -> NO_PATTERN_DETECTED 사용
 */

(function (global) {
  "use strict";

  const SMOKE_CONFIG = Object.assign(
    {
      // Google Apps Script Web App 또는 Formspree POST URL (비어 있으면 로컬 백업+복사 안내 모드)
      formEndpoint: "",
      // 선택: mailto 폴백 이메일
      contactEmail: "",
      // 선택: Google Analytics 4 측정 ID (gtag 로드 시 자동 전송)
      enableGtag: true,
    },
    global.SMOKE_CONFIG || {}
  );

  const DISCLAIMER_TEXT =
    "본 결과는 식약처·공정위 공개 가이드라인을 바탕으로 사전 위험 표현 패턴을 점검한 참고 정보이며, " +
    "법률·변리·행정 자문이나 광고 심의·합법성 보장이 아닙니다. 최종 게시 전 공식 기관 가이드라인 및 전문가 확인이 필요합니다.";

  const CATEGORY_LABELS = {
    food: "일반식품",
    health_functional_food: "건강기능식품",
    cosmetics: "화장품",
  };

  // 공개 가이드라인 기반 결정론 규칙셋 (v2026.12-smoke)
  const RULES = [
    // 1. 공통 / 식품·건기식 질병 예방·치료
    {
      rule_id: "FOOD_DISEASE_CURE",
      categories: ["food", "health_functional_food"],
      severity: "CRITICAL",
      law_ref: "식품표시광고법 제8조 제1항 제1호",
      pattern: /(아토피|비염|당뇨|고혈압|관절염|위염|역류성\s*식도염|암|치매|탈모|불면증|무좀|감기|변비|지방간|방광염).{0,6}(완치|치료|예방|해소|근절)/giu,
      exceptions: ["의약품이 아닙니다", "치료제.{0,6}아닙니다", "예방.{0,6}아닙니다", "치료.{0,6}목적이 아닙니다", "대신.{0,6}없습니다"],
      reason: "질병의 예방·치료에 효능이 있는 것으로 오인할 우려가 있는 표현입니다.",
      draft_hint: "특정 질병명·치료 표현을 삭제하고, 원재료 특성이나 일상 컨디션·식습관 관리 표현으로 완화하세요.",
    },
    {
      rule_id: "FOOD_MEDICINE_IMPERSONATION",
      categories: ["food"],
      severity: "CRITICAL",
      law_ref: "식품표시광고법 제8조 제1항 제2호",
      pattern: /(먹는\s*위고비|천연\s*항생제|다이어트\s*약|간장약|수면\s*영양제|공진단|경옥고|총명탕|피로회복제|처방약.{0,6}대체)/giu,
      exceptions: ["의약품이 아닙니다", "처방약.{0,6}아닙니다"],
      reason: "일반식품을 의약품 또는 한약 처방으로 인식하게 할 우려가 있는 표현입니다.",
      draft_hint: "의약품·처방명 비유를 제거하고 식품 유형(예: 액상차, 캔디류, 기타가공품)을 명확히 표기하세요.",
    },
    {
      rule_id: "FOOD_FUNCTIONAL_CLAIM",
      categories: ["food"],
      severity: "CRITICAL",
      law_ref: "식품표시광고법 제8조 제1항 제3호",
      pattern: /(면역력\s*강화|혈액\s*순환\s*개선|체지방\s*감소|콜레스테롤\s*수치.{0,4}낮추|해독|디톡스|붓기\s*제거|숙취\s*해소\s*효과|혈당\s*강하)/giu,
      exceptions: ["건강기능식품이 아닙니다", "원료적 특성", "기능성.{0,6}아닙니다"],
      reason: "일반식품이 건강기능식품의 기능성을 가진 것으로 오인·혼동할 우려가 있습니다.",
      draft_hint: "기능성 단정 문구를 삭제하고, 영양성분·맛·섭취 편의성 등 객관적 식품 정보 중심으로 수정하세요.",
    },
    {
      rule_id: "HFF_EXCESS_GUARANTEE",
      categories: ["health_functional_food"],
      severity: "WARNING",
      law_ref: "식품표시광고법 제10조 (자율심의)",
      pattern: /(100%\s*효과|부작용\s*전혀\s*없|무조건\s*감량|먹기만\s*하면.{0,6}(빠|좋아|나아)|자율심의\s*불필요)/giu,
      exceptions: ["개인차", "심의필"],
      reason: "건강기능식품은 인정된 기능성 범위와 자율심의 문구를 초과한 단정 표현을 주의해야 합니다.",
      draft_hint: "‘~에 도움을 줄 수 있음’ 등 인정된 기능성 문구 범위 내에서 작성하고 자율심의 여부를 확인하세요.",
    },
    {
      rule_id: "COMMON_MEDICAL_AUTHORITY",
      categories: ["food", "health_functional_food", "cosmetics"],
      severity: "CRITICAL",
      law_ref: "식품표시광고법 제8조 / 화장품법 제13조",
      pattern: /(의사|약사|한의사|피부과\s*전문의|교수).{0,6}(가|도|님|의).{0,4}(추천|보증|인정|처방|개발)/giu,
      exceptions: ["의사.{0,6}상담", "전문의와\s*상의", "추천하는\s*것이\s*아닙니다"],
      reason: "의사·약사 등 전문가가 제품을 공식 추천·보증·처방한 것처럼 오인시키는 표현은 강력 단속 대상입니다.",
      draft_hint: "전문가 추천·처방 표현을 삭제하고, 실증 가능한 제조 기준·성분 함량 안내로 대체하세요.",
    },

    // 2. 화장품
    {
      rule_id: "COS_DISEASE_TREAT",
      categories: ["cosmetics"],
      severity: "CRITICAL",
      law_ref: "화장품법 제13조 제1항 제1호",
      pattern: /(아토피|여드름|습진|무좀|질염|건선|지루성\s*피부염).{0,6}(치료|예방|완치|박멸|개선|완화)/giu,
      exceptions: ["치료.{0,6}아닙니다", "여드름성\s*피부.{0,6}적합", "완화에\s*도움을\s*주는\s*기능성"],
      reason: "화장품은 피부 질환의 치료·예방 등 의학적 효능을 표방할 수 없습니다.",
      draft_hint: "질병명과 치료·완화 표현을 삭제하고, 기능성 심사 완료 여부에 따라 허용 표현만 사용하세요.",
    },
    {
      rule_id: "COS_REGENERATION",
      categories: ["cosmetics"],
      severity: "CRITICAL",
      law_ref: "화장품 표시·광고 관리 지침",
      pattern: /(피부\s*재생|세포\s*재생|세포\s*성장|DNA\s*활성|진피층\s*침투|콜라겐\s*자가\s*생성|흉터\s*제거|소염\s*작용|염증\s*치료)/giu,
      exceptions: ["재생.{0,6}아닙니다", "의학적.{0,6}아닙니다"],
      reason: "세포 단위 변화·진피 침투·재생 등 화장품 범위를 벗어난 의약품 오인 표현입니다.",
      draft_hint: "‘피부 보습’, ‘피부결 정돈’, ‘피부 장벽 보호에 도움’ 등 화장품 범위 내 표현으로 완화하세요.",
    },
    {
      rule_id: "COS_ABSOLUTE_WRINKLE",
      categories: ["cosmetics"],
      severity: "WARNING",
      law_ref: "화장품법 제13조 / 표시광고 실증",
      pattern: /(주름\s*100%\s*제거|기미\s*완전\s*제거|모공\s*완전\s*삭제|탈모\s*방지\s*보장|즉시\s*미백)/giu,
      exceptions: ["일시적", "개인차", "기능성\s*화장품"],
      reason: "영구적·절대적 효과 단정은 실증 자료 없이는 부당광고 위험이 큽니다.",
      draft_hint: "‘주름 개선에 도움(기능성 심사 시)’, ‘피부 톤 정돈’ 등 객관적 표현과 시험 조건을 병기하세요.",
    },

    // 3. 표시광고법 공통 최상급 / 과장
    {
      rule_id: "COMMON_SUPERLATIVE",
      categories: ["food", "health_functional_food", "cosmetics"],
      severity: "WARNING",
      law_ref: "표시·광고의 공정화에 관한 법률 제3조",
      pattern: /(국내\s*최초|세계\s*1위|업계\s*최고|유일한|100%\s*보장|완벽한\s*효과|최상급)/giu,
      exceptions: ["자사\s*기준", "조사\s*기관", "출처"],
      reason: "객관적 실증 자료(출처·기간·기준) 없는 최상급·절대적 표현은 기만·과장 위험이 있습니다.",
      draft_hint: "객관적 근거(조사기관·기준일)를 함께 표기하거나, ‘~에 초점을 맞춘’, ‘신경 써 만든’으로 수정하세요.",
    },

    // 4. 공정위 2026-06-01 AI 가상인물 지침 (체크박스 ON 시 집중 점검 + 텍스트 내 체험기 탐지)
    {
      rule_id: "FTC_AI_EXPERIENTIAL_CLAIM",
      categories: ["food", "health_functional_food", "cosmetics"],
      severity: "WARNING",
      law_ref: "공정위 추천·보증 심사지침 (2026.06.01 시행)",
      pattern: /(직접\s*\d*\s*(일|주|달|개월)?\s*(먹어보니|써보니|발라보니|사용해보니)|제가\s*직접|내돈내산|실제\s*후기처럼)/giu,
      exceptions: ["가상인물", "AI.{0,6}생성", "실제\s*소비자.{0,6}아닙니다"],
      reason: "AI 가상인물이 등장할 때 1인칭 체험담을 쓰면 가상인물 표기가 있어도 기만적 광고 위험이 높습니다.",
      draft_hint: "가상인물의 1인칭 사용·섭취 체험 표현을 삭제하고, 제품 정보·원재료 객관 소개로 변경하세요.",
      requireAiPersona: true,
    },
  ];

  const AI_DISCLOSURE_PATTERNS = [
    /가상\s*인물/iu,
    /AI.{0,10}(생성|기반).{0,10}(인물|모델|전문가|캐릭터|이미지)/iu,
    /인공지능.{0,8}(생성|제작)/iu,
  ];

  const SAMPLES = {
    risk: {
      food: "만성 비염과 아토피 치료에 탁월한 천연 항생제! 의사도 추천하는 100% 보장 국내 최초 포뮬러입니다.\n직접 2주 먹어보니 체지방 감소와 면역력 강화 효과가 확실했습니다.",
      health_functional_food: "당뇨 예방과 고혈압 치료에 도움! 의사도 추천하는 제품으로 무조건 감량됩니다.\n부작용 전혀 없이 직접 1달 먹어보니 수치가 확 떨어졌어요.",
      cosmetics: "아토피 완화와 여드름 치료가 되는 국내 최초 피부 재생 앰플! 진피층 침투로 콜라겐 자가 생성 및 주름 100% 제거.\n피부과 전문의가 추천하고 직접 2주 발라보니 흉터 제거까지 완벽했어요.",
    },
    safe: {
      food: "본 제품은 질병의 예방 및 치료를 위한 의약품이 아닙니다.\n일상에서 가볍게 즐기는 원재료 중심 액상차로, 합성향료 없이 깔끔한 맛을 담았습니다. (당뇨 예방 목적이 아닙니다.)",
      health_functional_food: "본 제품은 질병의 예방 및 치료를 위한 의약품이 아닙니다.\n식약처 인정 기능성 원료 배합 건강기능식품으로, 균형 잡힌 식습관과 함께 섭취하세요. (자율심의필 확인 필요)",
      cosmetics: "피부에 촉촉한 보습감을 더해 건조한 피부결 정돈에 도움을 주는 에센스입니다.\n여드름성 피부 사용에 적합한 인체적용시험 완료 (사용감에는 개인차가 있습니다).",
    },
  };

  /**
   * 개행 또는 문장 구분자(.!?。)로 분할된 동일 세그먼트와
   * 매칭 span 기준 ±40자 구간의 교집합(min) 윈도우 추출
   */
  function getProximityWindow(text, start, end, radius) {
    const isBreak = (ch) => ch === "\n" || ch === "." || ch === "!" || ch === "?" || ch === "。";
    let segStart = start;
    while (segStart > 0 && !isBreak(text[segStart - 1])) segStart--;
    let segEnd = end;
    while (segEnd < text.length && !isBreak(text[segEnd])) segEnd++;
    const winStart = Math.max(segStart, start - radius);
    const winEnd = Math.min(segEnd, end + radius);
    return text.slice(winStart, winEnd);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /**
   * 결정론적 로컬 분석 엔진 (Pure function — Node 단위 테스트 가능)
   */
  function analyzeAdCopy(rawText, category, aiPersonaChecked) {
    const text = String(rawText || "");
    const appliedCategory = CATEGORY_LABELS[category] ? category : "food";
    const findings = [];
    const seenSpanKeys = new Set();

    for (const rule of RULES) {
      if (!rule.categories.includes(appliedCategory)) continue;
      if (rule.requireAiPersona && !aiPersonaChecked) continue;

      rule.pattern.lastIndex = 0;
      let match;
      while ((match = rule.pattern.exec(text)) !== null) {
        const span = match[0];
        const start = match.index;
        const end = start + span.length;
        const key = `${rule.rule_id}:${start}:${end}`;
        if (seenSpanKeys.has(key)) continue;
        seenSpanKeys.add(key);

        const windowText = getProximityWindow(text, start, end, 40);
        let exceptionNote = null;
        if (Array.isArray(rule.exceptions)) {
          for (const ex of rule.exceptions) {
            const re = new RegExp(ex, "iu");
            const exMatch = windowText.match(re);
            if (exMatch) {
              exceptionNote = `근접 문맥에서 예외·면책 참고 표현("${exMatch[0]}")이 함께 확인되었습니다. 원본 검출은 유지되니 최종 적정성을 직접 대조하세요.`;
              break;
            }
          }
        }

        findings.push({
          rule_id: rule.rule_id,
          severity: rule.severity,
          law_ref: rule.law_ref,
          span,
          start,
          end,
          reason: rule.reason,
          draft_hint: rule.draft_hint,
          exception_note: exceptionNote,
        });
      }
    }

    // AI 가상인물 포함 체크 시 표기 누락 여부 점검
    let aiPersonaAdvisory = null;
    if (aiPersonaChecked) {
      const disclosureDetected = AI_DISCLOSURE_PATTERNS.some((re) => re.test(text));
      const experientialSuspected = findings.some((f) => f.rule_id === "FTC_AI_EXPERIENTIAL_CLAIM");
      if (!disclosureDetected || experientialSuspected) {
        const reasons = [];
        if (!disclosureDetected) {
          reasons.push("본문에서 '가상인물' 또는 'AI 생성 인물' 표기 문구가 확인되지 않았습니다.");
        }
        if (experientialSuspected) {
          reasons.push("가상인물의 1인칭 체험기 표현으로 의심되는 문구가 함께 검출되었습니다.");
        }
        aiPersonaAdvisory = {
          level: "WARNING",
          disclosure_detected: disclosureDetected,
          experiential_claim_suspected: experientialSuspected,
          reason: reasons.join(" "),
          draft_hint: "이미지 내 인물 인접 위치에 '가상인물' 자막을 상시 표시하고, 본문 상단에도 'AI 기반 가상인물 포함'을 명시하세요.",
        };
      }
    }

    // CRITICAL 우선, 위치 순 정렬
    findings.sort((a, b) => {
      if (a.severity !== b.severity) return a.severity === "CRITICAL" ? -1 : 1;
      return a.start - b.start;
    });

    const criticalCount = findings.filter((f) => f.severity === "CRITICAL").length;
    const warningCount = findings.filter((f) => f.severity === "WARNING").length;
    const exceptionCount = findings.filter((f) => Boolean(f.exception_note)).length;

    let riskScore = criticalCount * 40 + warningCount * 15 + (aiPersonaAdvisory ? 15 : 0);
    riskScore = Math.min(100, riskScore);

    let verdictStatus = "NO_PATTERN_DETECTED";
    if (criticalCount > 0) verdictStatus = "CRITICAL";
    else if (warningCount > 0 || aiPersonaAdvisory) verdictStatus = "WARNING";

    return {
      applied_category: appliedCategory,
      category_label: CATEGORY_LABELS[appliedCategory],
      verdict_status: verdictStatus,
      risk_score: riskScore,
      counts: {
        critical: criticalCount,
        warning: warningCount,
        exception_notes: exceptionCount,
      },
      findings,
      ai_persona_advisory: aiPersonaAdvisory,
      legal_disclaimer: DISCLAIMER_TEXT,
    };
  }

  function buildHighlightedHtml(text, findings) {
    if (!findings.length) return escapeHtml(text);
    // 위치 기준 정렬 및 겹침 병합 (CRITICAL 우선)
    const ranges = findings
      .slice()
      .sort((a, b) => a.start - b.start || (a.severity === "CRITICAL" ? -1 : 1));
    const merged = [];
    for (const r of ranges) {
      const prev = merged[merged.length - 1];
      if (!prev || r.start >= prev.end) {
        merged.push({ start: r.start, end: r.end, severity: r.severity });
      } else {
        prev.end = Math.max(prev.end, r.end);
        if (r.severity === "CRITICAL") prev.severity = "CRITICAL";
      }
    }

    let html = "";
    let cursor = 0;
    for (const m of merged) {
      html += escapeHtml(text.slice(cursor, m.start));
      html += `<mark class="hl-${m.severity}">${escapeHtml(text.slice(m.start, m.end))}</mark>`;
      cursor = m.end;
    }
    html += escapeHtml(text.slice(cursor));
    return html;
  }

  function buildRevisionReportText(result, brandKeyword) {
    const statusKo = {
      CRITICAL: "고위험 표현 검출",
      WARNING: "주의 표현 확인",
      NO_PATTERN_DETECTED: "위험 패턴 미검출",
    }[result.verdict_status];
    const lines = [
      `[셀러가드 상세페이지 사전 점검 요약 — 참고용]`,
      `품목: ${result.category_label} | 상태: ${statusKo} | 위험 신호 점수: ${result.risk_score}/100`,
      `고위험: ${result.counts.critical}건 / 주의: ${result.counts.warning}건 / 예외 참고: ${result.counts.exception_notes}건`,
    ];
    if (brandKeyword) {
      lines.push(`상표명(수요 확인 입력): "${brandKeyword}" (KIPRIS 자동 대조는 정식 버전 제공 예정)`);
    }
    lines.push("");
    if (result.ai_persona_advisory) {
      lines.push(`[주의 · 공정위 AI 가상인물 지침] ${result.ai_persona_advisory.reason}`);
      lines.push(`→ 권장: ${result.ai_persona_advisory.draft_hint}`);
      lines.push("");
    }
    if (!result.findings.length) {
      lines.push("- 검출된 주요 금지 표현 패턴이 없습니다. (이미지 내 텍스트·법정 필수 표시사항은 별도 확인 필요)");
    } else {
      result.findings.forEach((f, idx) => {
        const label = f.severity === "CRITICAL" ? "고위험" : "주의";
        lines.push(`${idx + 1}. [${label}] "${f.span}" (${f.law_ref})`);
        lines.push(`   사유: ${f.reason}`);
        if (f.exception_note) lines.push(`   예외 참고: ${f.exception_note}`);
        lines.push(`   수정 참고: ${f.draft_hint}`);
      });
    }
    lines.push("");
    lines.push(`※ ${result.legal_disclaimer}`);
    return lines.join("\n");
  }

  // Node 단위 테스트용 export
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { analyzeAdCopy, buildHighlightedHtml, buildRevisionReportText, getProximityWindow, escapeHtml, RULES };
  }

  // 브라우저 UI 바인딩
  if (typeof document === "undefined") return;

  const EVENTS_KEY = "sellerguard_smoke_events_v1";
  const LEADS_KEY = "sellerguard_smoke_leads_v1";
  const SESSION_KEY = "sellerguard_smoke_sid_v1";

  function getSessionId() {
    try {
      let sid = global.sessionStorage.getItem(SESSION_KEY);
      if (!sid) {
        sid =
          global.crypto && typeof global.crypto.randomUUID === "function"
            ? global.crypto.randomUUID()
            : `s-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
        global.sessionStorage.setItem(SESSION_KEY, sid);
      }
      return sid;
    } catch {
      return `s-${Date.now()}`;
    }
  }

  const SESSION_ID = getSessionId();

  function readJsonList(key) {
    try {
      const raw = global.localStorage.getItem(key);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function pushJsonList(key, item, maxLen) {
    try {
      const list = readJsonList(key);
      list.push(item);
      global.localStorage.setItem(key, JSON.stringify(list.slice(-maxLen)));
    } catch {
      // storage blocked
    }
  }

  function sendRemoteEvent(entry) {
    if (!SMOKE_CONFIG.formEndpoint) return;
    // Skip remote noise from owner's ?admin=1 checks
    if (new URLSearchParams(global.location.search).get("admin") === "1") return;
    const body = JSON.stringify({
      kind: "event",
      ts: entry.ts,
      session_id: SESSION_ID,
      event: entry.event,
      source: global.location.search || "",
      meta: entry.meta || {},
    });
    try {
      if (navigator.sendBeacon) {
        const blob = new Blob([body], { type: "text/plain;charset=utf-8" });
        if (navigator.sendBeacon(SMOKE_CONFIG.formEndpoint, blob)) return;
      }
    } catch {
      // fall through to fetch
    }
    try {
      fetch(SMOKE_CONFIG.formEndpoint, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body,
        keepalive: true,
      }).catch(() => {});
    } catch {
      // ignore network failure for non-critical telemetry
    }
  }

  function track(eventName, payload) {
    const entry = {
      event: eventName,
      ts: new Date().toISOString(),
      meta: payload || {},
    };
    pushJsonList(EVENTS_KEY, entry, 200);
    if (SMOKE_CONFIG.enableGtag && typeof global.gtag === "function") {
      global.gtag("event", eventName, payload || {});
    }
    sendRemoteEvent(entry);
  }

  let currentCategory = "food";
  let lastResult = null;
  let lastBrandKeyword = "";
  let lastSubmittedText = "";

  const tabs = document.querySelectorAll(".tab");
  const chkAiPersona = document.getElementById("chk-ai-persona");
  const adTextEl = document.getElementById("ad-text");
  const brandEl = document.getElementById("brand-keyword");
  const charCountEl = document.getElementById("char-count");
  const inlineErrorEl = document.getElementById("inline-error");
  const resultSection = document.getElementById("result-section");

  function setError(el, msg) {
    if (!msg) {
      el.hidden = true;
      el.textContent = "";
      return;
    }
    el.hidden = false;
    el.textContent = msg;
  }

  function updateCharCount() {
    charCountEl.textContent = `${adTextEl.value.length.toLocaleString("ko-KR")} / 10,000자`;
  }

  function renderResult(result, text, brandKeyword) {
    const statusPill = document.getElementById("status-pill");
    const statusLabels = {
      CRITICAL: "고위험 표현 검출",
      WARNING: "주의 표현 확인",
      NO_PATTERN_DETECTED: "위험 패턴 미검출 (참고)",
    };
    statusPill.textContent = statusLabels[result.verdict_status];
    statusPill.className = `status-pill status-${result.verdict_status}`;

    const scoreEl = document.getElementById("score-value");
    scoreEl.textContent = String(result.risk_score);
    const barEl = document.getElementById("score-bar");
    const fillEl = document.getElementById("score-fill");
    barEl.setAttribute("aria-valuenow", String(result.risk_score));
    fillEl.style.width = `${result.risk_score}%`;
    fillEl.style.background =
      result.verdict_status === "CRITICAL"
        ? "#dc2626"
        : result.verdict_status === "WARNING"
          ? "#d97706"
          : "#16a34a";

    document.getElementById("count-critical").textContent = `${result.counts.critical}건`;
    document.getElementById("count-warning").textContent = `${result.counts.warning}건`;
    document.getElementById("count-exception").textContent = `${result.counts.exception_notes}건`;
    document.getElementById("applied-category").textContent = result.category_label;
    document.getElementById("copy-toast").textContent = "";

    const brandNoteEl = document.getElementById("brand-upsell-note");
    if (brandKeyword) {
      brandNoteEl.hidden = false;
      brandNoteEl.innerHTML =
        `<strong>상표명 "${escapeHtml(brandKeyword)}" 확인 요청 감지:</strong> ` +
        `이 무료 수요검증기는 문구만 로컬 검사합니다. 정식 버전에서는 KIPRIS 니스 분류(3·5·29·30·32·35류) 상표 충돌까지 동시 조회됩니다. ` +
        `<a href="#offer" style="color:#1d4ed8;font-weight:700;">사전신청에서 'KIPRIS 상표 동시 점검'에 투표해 주세요 →</a>`;
    } else {
      brandNoteEl.hidden = true;
    }

    const aiBox = document.getElementById("ai-persona-box");
    if (result.ai_persona_advisory) {
      aiBox.hidden = false;
      aiBox.innerHTML =
        `<strong>[주의 · AI 가상인물 지침]</strong> ${escapeHtml(result.ai_persona_advisory.reason)} ` +
        `<br /><span>→ 권장 조치: ${escapeHtml(result.ai_persona_advisory.draft_hint)}</span>`;
    } else {
      aiBox.hidden = true;
    }

    document.getElementById("highlighted-text").innerHTML = buildHighlightedHtml(text, result.findings);

    const listEl = document.getElementById("findings-list");
    listEl.innerHTML = "";
    if (!result.findings.length) {
      const empty = document.createElement("div");
      empty.className = "empty-finding";
      empty.textContent =
        "입력하신 문구에서 등록된 주요 금지 표현 패턴이 검출되지 않았습니다. (주의: '합법 보장'을 의미하지 않으며, 이미지 속 글씨·하단 필수 표시사항·자율심의 여부는 별도로 확인해 주세요.)";
      listEl.appendChild(empty);
    } else {
      for (const f of result.findings) {
        const card = document.createElement("div");
        card.className = `finding-card is-${f.severity}`;
        const sevLabel = f.severity === "CRITICAL" ? "고위험" : "주의";
        const exHtml = f.exception_note
          ? `<p class="finding-exception">ℹ️ ${escapeHtml(f.exception_note)}</p>`
          : "";
        card.innerHTML =
          `<div class="finding-top">` +
          `<span class="badge badge-${f.severity}">${sevLabel}</span>` +
          `<span class="finding-span">"${escapeHtml(f.span)}"</span>` +
          `<span class="badge-law">${escapeHtml(f.law_ref)}</span>` +
          `</div>` +
          `<p class="finding-reason">${escapeHtml(f.reason)}</p>` +
          exHtml +
          `<p class="finding-draft"><strong>수정 참고 초안:</strong> ${escapeHtml(f.draft_hint)}</p>`;
        listEl.appendChild(card);
      }
    }

    resultSection.hidden = false;
    resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => {
        t.classList.remove("is-active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("is-active");
      tab.setAttribute("aria-selected", "true");
      currentCategory = tab.dataset.category;
      track("category_select", { category: currentCategory });
    });
  });

  adTextEl.addEventListener("input", updateCharCount);

  document.getElementById("btn-sample-risk").addEventListener("click", () => {
    adTextEl.value = SAMPLES.risk[currentCategory];
    chkAiPersona.checked = true;
    updateCharCount();
    setError(inlineErrorEl, "");
    track("sample_try", { kind: "risk", category: currentCategory });
  });

  document.getElementById("btn-sample-safe").addEventListener("click", () => {
    adTextEl.value = SAMPLES.safe[currentCategory];
    chkAiPersona.checked = false;
    updateCharCount();
    setError(inlineErrorEl, "");
    track("sample_try", { kind: "safe", category: currentCategory });
  });

  document.getElementById("btn-clear").addEventListener("click", () => {
    adTextEl.value = "";
    brandEl.value = "";
    chkAiPersona.checked = false;
    updateCharCount();
    resultSection.hidden = true;
    setError(inlineErrorEl, "");
  });

  document.getElementById("btn-scan").addEventListener("click", () => {
    const text = adTextEl.value.trim();
    const brandKeyword = brandEl.value.trim();
    if (!text) {
      setError(inlineErrorEl, "점검할 문구를 입력하거나 위쪽 '위반 예시 넣어보기' 버튼을 눌러 주세요.");
      adTextEl.focus();
      return;
    }
    setError(inlineErrorEl, "");
    const result = analyzeAdCopy(text, currentCategory, chkAiPersona.checked);
    lastResult = result;
    lastBrandKeyword = brandKeyword;
    renderResult(result, text, brandKeyword);
    track("scan_run", {
      category: currentCategory,
      verdict: result.verdict_status,
      critical: result.counts.critical,
      warning: result.counts.warning,
      has_brand: Boolean(brandKeyword),
      ai_persona: chkAiPersona.checked,
    });
  });

  document.getElementById("btn-copy-report").addEventListener("click", async () => {
    if (!lastResult) return;
    const report = buildRevisionReportText(lastResult, lastBrandKeyword);
    const toast = document.getElementById("copy-toast");
    try {
      await navigator.clipboard.writeText(report);
      toast.textContent = "복사 완료! 카톡·메모장에 바로 붙여넣으세요.";
    } catch {
      toast.textContent = "브라우저 복사 권한이 없어 수동 복사가 필요합니다.";
    }
    track("copy_report", { category: currentCategory, verdict: lastResult.verdict_status });
  });

  // Modal & Waitlist
  const modal = document.getElementById("waitlist-modal");
  const wlForm = document.getElementById("waitlist-form");
  const wlSuccess = document.getElementById("wl-success");
  const wlError = document.getElementById("wl-error");

  function openModal() {
    modal.hidden = false;
    wlForm.hidden = false;
    wlSuccess.hidden = true;
    setError(wlError, "");
    document.getElementById("wl-email").focus();
    track("paid_cta_click", {
      category: currentCategory,
      after_scan: Boolean(lastResult),
    });
  }

  function closeModal() {
    modal.hidden = true;
  }

  document.getElementById("btn-open-waitlist").addEventListener("click", openModal);
  document.getElementById("btn-close-modal").addEventListener("click", closeModal);
  document.getElementById("btn-done-modal").addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closeModal();
  });

  wlForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("wl-email").value.trim();
    const payPrefInput = wlForm.querySelector('input[name="pay_pref"]:checked');
    const features = Array.from(wlForm.querySelectorAll('input[name="features"]:checked')).map((el) => el.value);
    const note = document.getElementById("wl-note").value.trim();
    const consentInput = document.getElementById("wl-consent");

    if (!email || !email.includes("@")) {
      setError(wlError, "올바른 이메일 주소를 입력해 주세요.");
      return;
    }
    if (!payPrefInput) {
      setError(wlError, "결제 의사 항목을 하나 선택해 주세요.");
      return;
    }
    if (!consentInput || !consentInput.checked) {
      setError(wlError, "개인정보 수집·이용에 동의해 주세요.");
      if (consentInput) consentInput.focus();
      return;
    }
    setError(wlError, "");

    const payload = {
      kind: "lead",
      ts: new Date().toISOString(),
      session_id: SESSION_ID,
      email,
      category: currentCategory,
      features,
      pay_pref: payPrefInput.value,
      note,
      privacy_consent: true,
      had_brand_input: Boolean(brandEl.value.trim()),
      after_scan: Boolean(lastResult),
      last_verdict: lastResult ? lastResult.verdict_status : null,
      source: global.location.search || "",
    };

    const submitBtn = document.getElementById("btn-submit-wl");
    submitBtn.disabled = true;
    submitBtn.textContent = "기록 중...";

    let remoteSaved = false;
    let remoteError = "";
    if (SMOKE_CONFIG.formEndpoint) {
      try {
        // Google Apps Script Web App CORS 프리플라이트 회피용 text/plain 전송
        const res = await fetch(SMOKE_CONFIG.formEndpoint, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const textBody = await res.text();
        let parsed = null;
        try { parsed = JSON.parse(textBody); } catch { parsed = null; }
        if (parsed && parsed.ok === false) {
          throw new Error(parsed.error || "서버 저장 거부");
        }
        remoteSaved = true;
      } catch (err) {
        remoteError = err && err.message ? err.message : "네트워크 오류";
      }
    }

    pushJsonList(LEADS_KEY, payload, 100);
    track("waitlist_submit", {
      pay_pref: payload.pay_pref,
      features_count: features.length,
      remote_saved: remoteSaved,
    });
    if (payload.pay_pref === "paddle_krw_ok") track("pref_paddle_krw", {});
    if (payload.pay_pref === "tax_invoice_required") track("pref_tax_invoice", {});

    lastSubmittedText =
      `[셀러가드 사전신청]\n이메일: ${email}\n품목: ${CATEGORY_LABELS[currentCategory]}\n` +
      `필요 기능: ${features.join(", ") || "없음"}\n결제 의사: ${payload.pay_pref}\n의견: ${note || "없음"}`;

    const msgEl = document.getElementById("wl-success-msg");
    const fallbackEl = document.getElementById("wl-fallback-actions");
    const mailtoEl = document.getElementById("btn-mailto-wl");

    if (remoteSaved) {
      msgEl.textContent = "사전신청이 정상 접수되었습니다. 3일 수요검증 집계 후 출시 여부와 결과를 이메일로 안내해 드리겠습니다. (현재 결제 없음)";
      fallbackEl.hidden = true;
    } else if (!SMOKE_CONFIG.formEndpoint) {
      msgEl.textContent =
        "현재 운영자 원격 폼 엔드포인트가 연결되기 전인 '로컬 체험 모드'입니다. 이 브라우저에만 임시 기록되었으니, 아래 버튼으로 신청 내용을 복사해 운영자에게 전달해 주세요.";
      fallbackEl.hidden = false;
    } else {
      msgEl.textContent =
        `원격 저장 중 오류(${remoteError})가 발생했습니다. 신청 내용은 이 브라우저에 임시 백업되었으니 아래 버튼으로 복사해 전달해 주세요.`;
      fallbackEl.hidden = false;
    }

    if (SMOKE_CONFIG.contactEmail) {
      mailtoEl.hidden = false;
      mailtoEl.href = `mailto:${encodeURIComponent(SMOKE_CONFIG.contactEmail)}?subject=${encodeURIComponent("셀러가드 사전신청")}&body=${encodeURIComponent(lastSubmittedText)}`;
    } else {
      mailtoEl.hidden = true;
    }

    wlForm.hidden = true;
    wlSuccess.hidden = false;
    submitBtn.disabled = false;
    submitBtn.textContent = "사전신청 등록하기 (결제 없음)";
    renderAdminPanel();
  });

  document.getElementById("btn-copy-wl").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(lastSubmittedText);
      document.getElementById("btn-copy-wl").textContent = "복사 완료!";
    } catch {
      document.getElementById("btn-copy-wl").textContent = "복사 실패 (직접 선택)";
    }
  });

  // Owner-only ?admin=1 panel
  function renderAdminPanel() {
    const params = new URLSearchParams(global.location.search);
    if (params.get("admin") !== "1") return;
    const panel = document.getElementById("admin-panel");
    panel.hidden = false;

    const events = readJsonList(EVENTS_KEY);
    const leads = readJsonList(LEADS_KEY);
    const scans = events.filter((e) => e.event === "scan_run").length;
    const clicks = events.filter((e) => e.event === "paid_cta_click").length;
    const paddleOk = leads.filter((l) => l.pay_pref === "paddle_krw_ok").length;
    const taxReq = leads.filter((l) => l.pay_pref === "tax_invoice_required").length;

    document.getElementById("admin-stats").innerHTML =
      `<div class="admin-stat"><span>무료 점검</span><strong>${scans}회</strong></div>` +
      `<div class="admin-stat"><span>사전신청 클릭</span><strong>${clicks}회</strong></div>` +
      `<div class="admin-stat"><span>Paddle 결제 의사</span><strong>${paddleOk}건</strong></div>` +
      `<div class="admin-stat"><span>세금계산서 필수</span><strong>${taxReq}건</strong></div>`;

    document.getElementById("admin-log").textContent = JSON.stringify({ leads, recent_events: events.slice(-20) }, null, 2);
  }

  document.getElementById("btn-export-csv").addEventListener("click", () => {
    const leads = readJsonList(LEADS_KEY);
    const headers = ["ts", "email", "category", "pay_pref", "features", "note", "had_brand_input", "after_scan", "last_verdict"];
    const escapeCsv = (v) => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`;
    const rows = [headers.join(",")];
    for (const l of leads) {
      rows.push(
        headers
          .map((h) => escapeCsv(Array.isArray(l[h]) ? l[h].join("|") : l[h]))
          .join(",")
      );
    }
    const blob = new Blob(["\uFEFF" + rows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sellerguard-smoke-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById("btn-reset-local").addEventListener("click", () => {
    global.localStorage.removeItem(EVENTS_KEY);
    global.localStorage.removeItem(LEADS_KEY);
    renderAdminPanel();
  });

  // Init
  updateCharCount();
  track("page_view", { ref: document.referrer ? "external" : "direct" });
  renderAdminPanel();
})(typeof window !== "undefined" ? window : globalThis);
