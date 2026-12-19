(function(global) {
  "use strict";

  var WEB_FUNNEL_CONFIG = {
  "siteOrigin": "https://koo-by.github.io",
  "webSlug": "dutyfree-customs",
  "mode": "full_cluster",
  "hubPath": "/dutyfree-customs/",
  "oneLinkBaseUrl": "https://koo-by.github.io/dutyfree-customs/",
  "iosLive": false,
  "appStoreId": "",
  "appStoreBaseUrl": "",
  "appStorePt": "129632161",
  "playPackageId": "com.knowledgestudio.global.app_07_dutyfree_customs",
  "playBaseUrl": "https://play.google.com/store/apps/details?id=com.knowledgestudio.global.app_07_dutyfree_customs",
  "tools": [
    {
      "slug": "customs-duty-calc",
      "path": "/dutyfree-customs/customs-duty-calc/",
      "title": "Customs Duty Calc — Free Web Tool",
      "titleKo": "Customs Duty Calc 무료 웹 도구 (일정·주기 빠른 계산기)"
    },
    {
      "slug": "japan-tax-free-calc",
      "path": "/dutyfree-customs/japan-tax-free-calc/",
      "title": "Japan Tax Free Calc — Free Web Tool",
      "titleKo": "Japan Tax Free Calc 무료 웹 도구 (목표 달성 페이스 플래너)"
    },
    {
      "slug": "allowance-checker",
      "path": "/dutyfree-customs/allowance-checker/",
      "title": "Allowance Checker — Free Web Tool",
      "titleKo": "Allowance Checker 무료 웹 도구 (루틴·조건 사전 진단기)"
    },
    {
      "slug": "fx-shopping-calc",
      "path": "/dutyfree-customs/fx-shopping-calc/",
      "title": "Fx Shopping Calc — Free Web Tool",
      "titleKo": "Fx Shopping Calc 무료 웹 도구 (시간·단위 간편 변환기)"
    }
  ]
};
  var QR_MATRICES = {
  "hub": {
    "url": "https://koo-by.github.io/dutyfree-customs/",
    "size": 35,
    "border": 3,
    "innerSize": 29,
    "rows": [
      "fef423f8",
      "829aba08",
      "bab70ae8",
      "ba745ae8",
      "bad8bae8",
      "82720208",
      "feaaabf8",
      "00570800",
      "9f93f4b8",
      "dc9771b0",
      "2f1584a0",
      "a1324848",
      "2ee89308",
      "84cb26f8",
      "63cf1528",
      "40882f28",
      "8b151d40",
      "dc9b58b0",
      "e6cb5848",
      "fd049360",
      "c631dff0",
      "009f18c0",
      "fefd5ac0",
      "82b3f880",
      "bacf1fd0",
      "baebcc08",
      "ba2fbdb8",
      "825b0768",
      "fed51b00"
    ]
  },
  "customs-duty-calc": {
    "url": "https://koo-by.github.io/dutyfree-customs/?utm_source=web_tool&utm_medium=qr&utm_content=customs-duty-calc",
    "size": 47,
    "border": 3,
    "innerSize": 41,
    "rows": [
      "fe199d4f3f8",
      "820ea678208",
      "ba911e28ae8",
      "ba83caedae8",
      "bab2fb4fae8",
      "82f9cc9ea08",
      "feaaaaaabf8",
      "00978c39000",
      "be4862cc3e0",
      "f8c3bb0bbb8",
      "ba51eed0900",
      "d8d4a621d48",
      "eec35655868",
      "b475bb497c8",
      "7bfa0eb4400",
      "c9fe963aac0",
      "122ec07c568",
      "7d005759bc8",
      "26f7063e8e0",
      "918434b98c0",
      "67a34b65120",
      "1c207f6df98",
      "47ff4e7c860",
      "41cc1e08d58",
      "4a5252651b8",
      "21a3394b7c0",
      "ead3e27e800",
      "dd651eb98c0",
      "472353cd968",
      "dd8bbb29fa8",
      "826f8e38650",
      "a9272e21fc0",
      "bf7d5bf5fa0",
      "00f3bb088c8",
      "fe5eecd1ac0",
      "82a586398d0",
      "baca2054fa0",
      "bacabd0dd78",
      "ba8d4875fe0",
      "824e55388d0",
      "fefd21f61a0"
    ]
  },
  "japan-tax-free-calc": {
    "url": "https://koo-by.github.io/dutyfree-customs/?utm_source=web_tool&utm_medium=qr&utm_content=japan-tax-free-calc",
    "size": 51,
    "border": 3,
    "innerSize": 45,
    "rows": [
      "fe84cb268bf8",
      "826ba63a9208",
      "ba86ca6352e8",
      "ba735bd15ae8",
      "ba484feabae8",
      "82d768d20208",
      "feaaaaaaabf8",
      "001428d9a000",
      "a35d1fac9128",
      "fc2e954151d8",
      "9fcecbd5d9a8",
      "8c214507f5c0",
      "02afadc6b2d0",
      "d107a6cd5548",
      "73d894c481c8",
      "f486f617bf50",
      "0a84ae8cb098",
      "38c33fd4d568",
      "73b3e0c58458",
      "5ca6557edb80",
      "efbb2fcaafc0",
      "38e878fdd8c8",
      "4a98eae3cae8",
      "18ad588de8c8",
      "ffaaefcc9f98",
      "08f95b855948",
      "02ab33485e28",
      "9cd62d119a00",
      "23afba989440",
      "f09f2ad18b48",
      "567ec9de5fa8",
      "75d47becda40",
      "f626e308bf18",
      "3da557c54f68",
      "0b5afe4c5ba8",
      "78a12d0ed758",
      "9b015fa8bf80",
      "008e989d18d8",
      "fe87bab84ae8",
      "825ad8fdf8c8",
      "ba2ddfcb8f88",
      "ba3008d50ee8",
      "bae0fa504aa8",
      "822dddc7f440",
      "feb0cfa584c8"
    ]
  },
  "allowance-checker": {
    "url": "https://koo-by.github.io/dutyfree-customs/?utm_source=web_tool&utm_medium=qr&utm_content=allowance-checker",
    "size": 47,
    "border": 3,
    "innerSize": 41,
    "rows": [
      "fe59d90f3f8",
      "826ce678208",
      "ba971e28ae8",
      "baa5caedae8",
      "bab2f94fae8",
      "82f9cc9ea08",
      "feaaaaaabf8",
      "00978c39000",
      "be4862cc3e0",
      "f8c3bb0bbb8",
      "f251eed0900",
      "58d4a621d48",
      "6ecbd6dd868",
      "f47cbbc97c8",
      "7bea8e3c400",
      "c9e6962aac0",
      "122fc06c568",
      "7d041719bc8",
      "26b3001a8e0",
      "91c616b98c0",
      "67c14b65120",
      "3c825d4ff98",
      "767f4e7c860",
      "71cc1e08d58",
      "4a5252651b8",
      "29a3394b7c0",
      "6ed3e27e800",
      "dd651eb98c0",
      "c72353c5968",
      "9d823b29fa8",
      "826f8e30650",
      "a9262fb9fc0",
      "bf7d4ae5fa0",
      "00b3bb4c8c8",
      "fe7eecf1ac0",
      "82a5a41b8d0",
      "bacc2274fa0",
      "bac8bd0fd78",
      "ba8d4875fe0",
      "824e55388d0",
      "fefd21f61a0"
    ]
  },
  "fx-shopping-calc": {
    "url": "https://koo-by.github.io/dutyfree-customs/?utm_source=web_tool&utm_medium=qr&utm_content=fx-shopping-calc",
    "size": 47,
    "border": 3,
    "innerSize": 41,
    "rows": [
      "fe9ec53ebf8",
      "82699e69a08",
      "ba0ddf86ae8",
      "bafb2963ae8",
      "ba97e53e2e8",
      "829ed0ef208",
      "feaaaaaabf8",
      "00eb6fb7000",
      "8be17ebdfc8",
      "812ca77a7c8",
      "ba780d5ea88",
      "10ed45afec0",
      "570ccaa4418",
      "09a3a738bb8",
      "f7d3edb2788",
      "c5cfe52c948",
      "bf79dd0d918",
      "79030b287b8",
      "9aad81f2b68",
      "0cbcf535b48",
      "36e63514d50",
      "5d23611c3e8",
      "db65adf2be8",
      "cd92fd86ec8",
      "1a9bce14dc8",
      "d05ea53abb0",
      "eafb01f0b88",
      "1d4d7d37b48",
      "76eccfbc518",
      "e84d27583d8",
      "064fed365d8",
      "290e5537c48",
      "da2b5694fd0",
      "00b0e77d8b8",
      "fec42d1dac8",
      "827905958d8",
      "baeb1e07fd0",
      "ba4de15e108",
      "ba758bfbc68",
      "8212b6b6b58",
      "fef2dd87dd0"
    ]
  }
};

  function escapeAttr(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getEl(target) {
    if (!target) return null;
    if (typeof target === "string") return document.getElementById(target);
    return target;
  }

  function buildAppStoreUrl(arg) {
    if (!WEB_FUNNEL_CONFIG.iosLive || !WEB_FUNNEL_CONFIG.appStoreId) return null;
    var opts = typeof arg === "string" ? { ct: arg } : (arg || {});
    var searchStr = opts.searchStr !== undefined
      ? opts.searchStr
      : (typeof window !== "undefined" && window.location ? (window.location.search || "") : "");
    var params = new URLSearchParams(searchStr);
    var ptRaw = opts.pt !== undefined ? opts.pt : WEB_FUNNEL_CONFIG.appStorePt;
    var pt = String(ptRaw || "").trim();
    var baseUrl = WEB_FUNNEL_CONFIG.appStoreBaseUrl;
    if (!baseUrl) return null;
    if (!pt) return baseUrl;
    var ctFallback = WEB_FUNNEL_CONFIG.webSlug + "-hub";
    var ct = String(opts.ct || params.get("ct") || params.get("utm_content") || params.get("utm_campaign") || ctFallback).trim();
    var query = "pt=" + encodeURIComponent(pt);
    if (ct) query += "&ct=" + encodeURIComponent(ct);
    query += "&mt=8";
    return baseUrl + "?" + query;
  }

  function buildGooglePlayUrl(arg) {
    if (!WEB_FUNNEL_CONFIG.playBaseUrl) return null;
    var opts = typeof arg === "string" ? { searchStr: arg } : (arg || {});
    var searchStr = opts.searchStr !== undefined
      ? opts.searchStr
      : (typeof window !== "undefined" && window.location ? (window.location.search || "") : "");
    var params = new URLSearchParams(searchStr);
    var utmSource = opts.utmSource || params.get("utm_source") || "web_funnel";
    var utmMedium = opts.utmMedium || params.get("utm_medium") || "web_cta";
    var utmCampaign = opts.utmCampaign || params.get("utm_campaign") || WEB_FUNNEL_CONFIG.webSlug;
    var utmContent = opts.utmContent !== undefined ? opts.utmContent : (params.get("utm_content") || "");
    var parts = [
      "utm_source=" + encodeURIComponent(utmSource),
      "utm_medium=" + encodeURIComponent(utmMedium),
      "utm_campaign=" + encodeURIComponent(utmCampaign)
    ];
    if (utmContent) parts.push("utm_content=" + encodeURIComponent(utmContent));
    return WEB_FUNNEL_CONFIG.playBaseUrl + "&referrer=" + encodeURIComponent(parts.join("&"));
  }

  function renderQrSvg(slug, options) {
    var key = QR_MATRICES[slug] ? slug : "hub";
    var data = QR_MATRICES[key];
    var opts = options || {};
    var width = opts.width || 136;
    var height = opts.height || width;
    var size = data.size;
    var border = data.border;
    var innerSize = data.innerSize;
    var rows = data.rows;
    var pathParts = [];
    for (var iy = 0; iy < innerSize; iy++) {
      var rhex = rows[iy];
      for (var ix = 0; ix < innerSize; ix++) {
        var nibble = parseInt(rhex.charAt(ix >> 2), 16);
        var bit = (nibble >> (3 - (ix & 3))) & 1;
        if (bit) {
          pathParts.push("M" + (ix + border) + "," + (iy + border) + "h1v1h-1z");
        }
      }
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + size + ' ' + size + '" width="' + width + '" height="' + height + '" shape-rendering="crispEdges" role="img" aria-label="QR Code ' + escapeAttr(key) + '" data-qr-slug="' + escapeAttr(key) + '" data-qr-url="' + escapeAttr(data.url) + '"><rect width="' + size + '" height="' + size + '" fill="#ffffff"/><path d="' + pathParts.join("") + '" fill="#0f172a"/></svg>';
  }

  function mountQr(containerOrId, slug, options) {
    var el = getEl(containerOrId);
    if (!el) return;
    el.innerHTML = renderQrSvg(slug, options);
  }

  function initLanguageTabs(containerOrId) {
    var params = new URLSearchParams(global.location ? global.location.search : "");
    var qLang = params.get("lang");
    var isQa = params.get("qa") === "1" || qLang === "ko";
    var currentLang = qLang === "ko" ? "ko" : "en";
    document.body.className = "lang-" + currentLang + (isQa ? " qa-preview" : "");
    var el = getEl(containerOrId);
    if (!el) return;
    el.innerHTML =
      '<div class="lang-tabs" role="group" aria-label="Language">' +
        '<button type="button" class="lang-btn' + (currentLang === "en" ? " active" : "") + '" data-set-lang="en">Global</button>' +
        '<button type="button" class="lang-btn' + (currentLang === "ko" ? " active" : "") + '" data-set-lang="ko">한국어 검수</button>' +
      '</div>';
    var btns = el.querySelectorAll("[data-set-lang]");
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener("click", function(ev) {
        var nextLang = ev.currentTarget.getAttribute("data-set-lang") || "en";
        document.body.className = "lang-" + nextLang + (isQa ? " qa-preview" : "");
        var all = el.querySelectorAll("[data-set-lang]");
        for (var j = 0; j < all.length; j++) {
          all[j].classList.toggle("active", all[j].getAttribute("data-set-lang") === nextLang);
        }
      });
    }
  }

  function mountStoreCtas(containerOrId, slug) {
    var el = getEl(containerOrId);
    if (!el) return;
    var isHub = !slug || slug === "hub";
    var ctValue = isHub ? (WEB_FUNNEL_CONFIG.webSlug + "-hub") : slug;
    var iosUrl = buildAppStoreUrl({ ct: ctValue });
    var playUrl = buildGooglePlayUrl({ utmContent: isHub ? "hub" : slug });
    var parts = ['<div class="cta-row">'];
    if (WEB_FUNNEL_CONFIG.iosLive && iosUrl) {
      parts.push('<a class="cta-btn" data-store="ios" href="' + escapeAttr(iosUrl) + '" rel="noopener">App Store (iOS)</a>');
    } else {
      parts.push('<div class="ios-prelive-notice" data-ios-prelive="true"><span data-lang="en">iOS App Store version coming soon (in review). Use the free web tool below.</span><span data-lang="ko">iOS App Store 출시 준비 중(심사 대기)입니다. 아래 무료 웹 도구를 먼저 이용해 보세요.</span></div>');
    }
    if (playUrl) {
      parts.push('<a class="cta-btn secondary" data-store="android" href="' + escapeAttr(playUrl) + '" rel="noopener">Google Play (Android)</a>');
    }
    parts.push('</div>');
    el.innerHTML = parts.join("");
  }

  function mountDisclaimer(containerOrId) {
    var el = getEl(containerOrId);
    if (!el) return;
    el.innerHTML =
      '<div class="f41-note">' +
        '<span data-lang="en">Reference notice (F41): Browser-only estimation utility. Results are for general guidance and do not replace certified legal, tax, or professional advice.</span>' +
        '<span data-lang="ko">참고용 면책 고지 (F41): 본 웹 도구는 브라우저 온디바이스 보조 계산용이며 공인 법적·세무·전문 자문을 대체하지 않습니다.</span>' +
      '</div>';
  }

  global.WEB_FUNNEL_CONFIG = WEB_FUNNEL_CONFIG;
  global.WebFunnelCore = {
    config: WEB_FUNNEL_CONFIG,
    qrMatrices: QR_MATRICES,
    buildAppStoreUrl: buildAppStoreUrl,
    buildGooglePlayUrl: buildGooglePlayUrl,
    renderQrSvg: renderQrSvg,
    mountQr: mountQr,
    initLanguageTabs: initLanguageTabs,
    mountStoreCtas: mountStoreCtas,
    mountDisclaimer: mountDisclaimer
  };
})(window);
