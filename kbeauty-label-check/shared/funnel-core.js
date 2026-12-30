(function(global) {
  "use strict";

  var WEB_FUNNEL_CONFIG = {
  "siteOrigin": "https://koo-by.github.io",
  "webSlug": "kbeauty-label-check",
  "mode": "full_cluster",
  "hubPath": "/kbeauty-label-check/",
  "oneLinkBaseUrl": "https://koo-by.github.io/kbeauty-label-check/",
  "iosLive": false,
  "appStoreId": "",
  "appStoreBaseUrl": "",
  "appStorePt": "129632161",
  "playPackageId": "com.knowledgestudio.global.app_10_cosmetic_guard",
  "playBaseUrl": "https://play.google.com/store/apps/details?id=com.knowledgestudio.global.app_10_cosmetic_guard",
  "tools": [
    {
      "slug": "label-risk-check",
      "path": "/kbeauty-label-check/label-risk-check/",
      "title": "Label Risk Check — Free Web Tool",
      "titleKo": "Label Risk Check 무료 웹 도구 (일정·주기 빠른 계산기)"
    },
    {
      "slug": "pao-expiry-calc",
      "path": "/kbeauty-label-check/pao-expiry-calc/",
      "title": "Pao Expiry Calc — Free Web Tool",
      "titleKo": "Pao Expiry Calc 무료 웹 도구 (목표 달성 페이스 플래너)"
    },
    {
      "slug": "gs1-880-barcode-check",
      "path": "/kbeauty-label-check/gs1-880-barcode-check/",
      "title": "Gs1 880 Barcode Check — Free Web Tool",
      "titleKo": "Gs1 880 Barcode Check 무료 웹 도구 (루틴·조건 사전 진단기)"
    },
    {
      "slug": "kbeauty-brand-portals",
      "path": "/kbeauty-label-check/kbeauty-brand-portals/",
      "title": "Kbeauty Brand Portals — Free Web Tool",
      "titleKo": "Kbeauty Brand Portals 무료 웹 도구 (시간·단위 간편 변환기)"
    }
  ]
};
  var QR_MATRICES = {
  "hub": {
    "url": "https://koo-by.github.io/kbeauty-label-check/",
    "size": 39,
    "border": 3,
    "innerSize": 33,
    "rows": [
      "fe0ab33f8",
      "8241a2a08",
      "baa317ae8",
      "baa124ae8",
      "babbc9ae8",
      "82da54208",
      "feaaaabf8",
      "00cabf800",
      "be3651be0",
      "e1def9368",
      "7b0fca6b0",
      "796de84f0",
      "67e38fdd8",
      "78f161358",
      "268baa730",
      "917905ee0",
      "c72b4ad88",
      "5dc8bdb68",
      "7ed9241a0",
      "a492077f0",
      "6a6f35dc8",
      "a027cf228",
      "bb7c52270",
      "94009e670",
      "8bbc72f98",
      "00e8f88b8",
      "fe17c3ab0",
      "8294698e0",
      "baaa8efd0",
      "bac3614a8",
      "baa3cd300",
      "823f062e0",
      "feed4b910"
    ]
  },
  "label-risk-check": {
    "url": "https://koo-by.github.io/kbeauty-label-check/?utm_source=web_tool&utm_medium=qr&utm_content=label-risk-check",
    "size": 51,
    "border": 3,
    "innerSize": 45,
    "rows": [
      "fe3d94430bf8",
      "8207d2e09208",
      "baa4910cd2e8",
      "ba99ef451ae8",
      "bac3df8b3ae8",
      "82b7c8cd4208",
      "feaaaaaaabf8",
      "00be18cce800",
      "be394fc723e0",
      "490833d31898",
      "1fc232bd7770",
      "b8f76192d1a0",
      "2231f6ec2308",
      "7906425f9d48",
      "af99afa8fad0",
      "9cec134db4e0",
      "eebcf4810418",
      "dd9f725e9da8",
      "d396eba07670",
      "a1dcb064f7e0",
      "affdbfa53f90",
      "c89cd8e658f8",
      "0a86ba8cfab0",
      "18e8689da8e0",
      "7fc72fa73fd0",
      "e936fe970c48",
      "0734e024f470",
      "899451e0e760",
      "2a82e5f54298",
      "a8380a438248",
      "4abb92f27950",
      "00763f7e9b70",
      "9fd3d0550d98",
      "39927b5f0438",
      "0b252451fc10",
      "781da99eba78",
      "9b016fc70f98",
      "00bdf89798f8",
      "fe2cbac47ab0",
      "828598eab8f0",
      "bacd4fa73fd0",
      "baf5554645c8",
      "bac9f93d7930",
      "826e0f548560",
      "fe8293c90a90"
    ]
  },
  "pao-expiry-calc": {
    "url": "https://koo-by.github.io/kbeauty-label-check/?utm_source=web_tool&utm_medium=qr&utm_content=pao-expiry-calc",
    "size": 51,
    "border": 3,
    "innerSize": 45,
    "rows": [
      "fe589a7bcbf8",
      "823db16ed208",
      "ba52d67092e8",
      "ba1d9ee21ae8",
      "ba1acf9bfae8",
      "82c198ee0208",
      "feaaaaaaabf8",
      "003698c2d000",
      "96b0efdb5500",
      "8c2c031404e8",
      "6e4d3f4cb068",
      "5d1940e15e98",
      "3292e14cc180",
      "c55fbfcda4a8",
      "bfea6eae8b90",
      "ecf5e48aa890",
      "3af86cf0c318",
      "9c14cabd1390",
      "32f1659895f8",
      "4de0538acb00",
      "ff9e7fd96fd0",
      "4880a8c04888",
      "7a81cabdbaa8",
      "f8c638fe28d8",
      "4fa4cf9fdfd8",
      "655e5d1930a8",
      "1b65673885b0",
      "4c104033fb08",
      "7b6571988590",
      "79b7dabe0c60",
      "725b05d29ad8",
      "9c4ec570a390",
      "b3a386c97c58",
      "208c8b181828",
      "0ae53e203b48",
      "7991971d3480",
      "9a78ef9fef90",
      "008118f9a898",
      "fe551a980af0",
      "82a1c8ada880",
      "ba523fd6ffc8",
      "bad32ba5cbf0",
      "ba6a73059ab8",
      "8276acccb580",
      "fe93d4cb7b50"
    ]
  },
  "gs1-880-barcode-check": {
    "url": "https://koo-by.github.io/kbeauty-label-check/?utm_source=web_tool&utm_medium=qr&utm_content=gs1-880-barcode-check",
    "size": 51,
    "border": 3,
    "innerSize": 45,
    "rows": [
      "fe0bcf2e8bf8",
      "82c6d6f09208",
      "baa1910cd2e8",
      "baf4615ddae8",
      "ba4bdfca3ae8",
      "823ea8bd0208",
      "feaaaaaaabf8",
      "00af78dca800",
      "82812fc72670",
      "7183fcebfb10",
      "1fea233d7770",
      "a4be7c0e91a0",
      "6bc7b40b95d0",
      "6d465853dc58",
      "0b9fa9a0fbd0",
      "99089b755770",
      "3abef0810410",
      "45d9764edca8",
      "e720b0cdc088",
      "e11db43492a0",
      "affbbfe50fd0",
      "38fd58bf78f0",
      "0a9eda8dbab0",
      "0899088de8e0",
      "1f919fca8f88",
      "f857ba874148",
      "0724e024f070",
      "b137ffc404f8",
      "3ae28de74280",
      "9858e647c348",
      "0709d095cf88",
      "403022eeda70",
      "dbd6c1d50c98",
      "6170f4e7e6b0",
      "0b222251fc70",
      "7858abee9bb8",
      "9a29bfcadfc0",
      "00eaf8e7d8f8",
      "fe14da847ab0",
      "820658d258f8",
      "ba5d4fa73fd0",
      "ba44575604d8",
      "ba476650dfe8",
      "82776b4acc60",
      "fec2b3c50a90"
    ]
  },
  "kbeauty-brand-portals": {
    "url": "https://koo-by.github.io/kbeauty-label-check/?utm_source=web_tool&utm_medium=qr&utm_content=kbeauty-brand-portals",
    "size": 51,
    "border": 3,
    "innerSize": 45,
    "rows": [
      "fe3c94430bf8",
      "8206d2e0d208",
      "baa0916dd2e8",
      "ba97ef051ae8",
      "bacbdfcb3ae8",
      "829fa8ed8208",
      "feaaaaaaabf8",
      "00ae78cce800",
      "be012fc723e0",
      "492072d31898",
      "1fe2233d7770",
      "b4ff781ad0a0",
      "06716f622208",
      "75075c479c48",
      "4f9ba9b0fa50",
      "e1eb154db4f8",
      "7abc70810408",
      "3599725e9da8",
      "9a96eba07610",
      "f15d3004d5e0",
      "affbbfe46f90",
      "089ed88618f8",
      "0afeda8d7ab0",
      "18b8089da8e0",
      "7ff74fa73fd0",
      "e97ebe970048",
      "07ace024f470",
      "89dc71fce770",
      "3ae28de54280",
      "8819e2578248",
      "eabd0be47950",
      "d07726fe9b70",
      "4bd241d50c98",
      "e193fadf0478",
      "0b232251fc70",
      "7819affedb78",
      "9b9f6fa70f98",
      "00abf8f698f8",
      "fe14da85fab0",
      "82a598eab8f0",
      "bac54fa73fd0",
      "baa5134645d8",
      "baf9bd3d6930",
      "823e6f4a9d60",
      "fec2b3c10290"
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
