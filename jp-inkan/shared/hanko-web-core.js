(function(global) {
  "use strict";

  var HANKO_WEB_CONFIG = {
    siteOrigin: "https://koo-by.github.io",
    hubPath: "/jp-inkan/",
    oneLinkBaseUrl: "https://koo-by.github.io/jp-inkan/",
    iosLive: true,
    playPackageId: "com.knowledgestudio.japan.app_01_denshi_inkan",
    playBaseUrl: "https://play.google.com/store/apps/details?id=com.knowledgestudio.japan.app_01_denshi_inkan&hl=ja&gl=JP",
    appStoreId: "6827110841",
    appStoreBaseUrl: "https://apps.apple.com/jp/app/id6827110841",
    // Apple Search Ads / App Store Analytics Provider Token (pt) slot.
    // Verified in App Store Connect (App Analytics -> Acquisition -> Campaigns).
    appStorePt: "129632161",
    defaultCampaign: "jp_web_tools_cluster",
    hubDefaultCampaign: "jp_android_wave1",
    qrBorder: 3,
    qrErrorCorrection: "M",
    tools: [
      {
        slug: "hanko-size-tool",
        path: "/jp-inkan/hanko-size-tool/",
        utmContent: "hanko-size-tool",
        badgeJa: "1. 実寸認印",
        badgeKo: "1. 실측 막도장",
        titleJa: "Excel・Word実寸(10.5mm)透過ハンコ作成",
        titleKo: "Excel·Word 실측(10.5mm) 투명 막도장",
        shortJa: "10.5mm実寸丸印",
        shortKo: "10.5mm 실측 원형인",
        descJa: "ExcelやWordで27cmに巨大化しないpHYs物理DPI付き1024px透過PNGを作成（10.5/12/15mm）。",
        descKo: "Excel·Word에서 27cm로 커지지 않는 pHYs 물리 DPI 1024px 투명 PNG 생성 (10.5/12/15mm).",
        hookJa: "旧字体・内蔵印章フォント4種・外部PDFへの無劣化直接押印はアプリ版『電子印鑑スタジオ』で完結します。",
        hookKo: "구자체·내장 인장 서체 4종·외부 PDF 무손실 직접 날인은 앱 버전에서 완결됩니다."
      },
      {
        slug: "ojigi-hanko",
        path: "/jp-inkan/ojigi-hanko/",
        utmContent: "ojigi-hanko",
        badgeJa: "2. お辞儀印",
        badgeKo: "2. 오지기인",
        titleJa: "お辞儀印（斜め印）-15°〜+15°作成",
        titleKo: "오지기인(기울임 도장) -15°~+15°",
        shortJa: "お辞儀印(斜め)",
        shortKo: "오지기인(기울임)",
        descJa: "左傾き10°・15°の日本商習慣「お辞儀印」を枠回転/文字回転を選んで実寸透過PNG出力。",
        descKo: "좌경사 10°·15° 일본 상거래 관례 오지기인을 테두리 고정/회전 선택 후 실측 투명 PNG 출력.",
        hookJa: "外部PDFの稟議書・承認欄へ角度を微調整して直接押印・保存するならアプリ版が最適です。",
        hookKo: "외부 PDF 결재란에 각도를 미세 조정해 직접 날인·보관하려면 앱 버전이 최적입니다."
      },
      {
        slug: "date-hanko",
        path: "/jp-inkan/date-hanko/",
        utmContent: "date-hanko",
        badgeJa: "3. 日付印",
        badgeKo: "3. 날짜인",
        titleJa: "日付データ印（和暦令和・西暦）作成",
        titleKo: "날짜 데이터인(화력 레이와/서기)",
        shortJa: "日付データ印",
        shortKo: "날짜 데이터인",
        descJa: "上段(部署)・中段(令和/西暦日付)・下段(氏名)の3段データ印を5色インキ＆実寸mmで出力。",
        descKo: "상단(부서)·중단(레이와/서기 날짜)·하단(성명) 3단 데이터인을 5색 인주 & 실측 mm 출력.",
        hookJa: "毎日自動更新される日付印の保管庫1タップ呼出と複数PDF同時押印はアプリ版で利用できます。",
        hookKo: "매일 자동 갱신되는 날짜인 보관함 1초 호출과 PDF 다중 날인은 앱에서 이용할 수 있습니다."
      },
      {
        slug: "business-stamp",
        path: "/jp-inkan/business-stamp/",
        utmContent: "business-stamp",
        badgeJa: "4. 回覧・角印",
        badgeKo: "4. 회람·스탬프",
        titleJa: "小判型回覧印＆「済・確認・領収」スタンプ",
        titleKo: "소판형 회람인 & '済·確認·領収' 스탬프",
        shortJa: "回覧印・実務印",
        shortKo: "회람인·실무스탬프",
        descJa: "小判型（楕円）回覧印や丸型・角型「済/確認/領収/検収/控/請求書在中」を実寸PNG出力。",
        descKo: "소판형(타원) 회람인 및 원형·사각 '済/確認/領収/検収/控/請求書在中' 실측 PNG 출력.",
        hookJa: "複数スタンプの同時押印、LINE/メール共有、書類スキャン連携はアプリ版でさらに効率化できます。",
        hookKo: "복수 도장 동시 날인, LINE/메일 원탭 공유, 서류 스캔 연동은 앱에서 더욱 빨라집니다."
      },
      {
        slug: "kyujitai-checker",
        path: "/jp-inkan/kyujitai-checker/",
        utmContent: "kyujitai-checker",
        badgeJa: "5. 旧字体診断",
        badgeKo: "5. 구자체 진단",
        titleJa: "旧字体・異体字（髙/﨑/邊/齋/𠮷）チェッカー",
        titleKo: "구자체·이체자(髙/﨑/邊/齋/𠮷) 진단기",
        shortJa: "旧字体チェッカー",
        shortKo: "구자체 진단기",
        descJa: "新字体↔旧字体40+組を一括変換し、OSフォントの欠落や文字崩れを即チェック。",
        descKo: "신자체↔구자체/이체자 40+쌍을 원탭 치환하고 OS 폰트 깨짐·편차를 즉시 진단.",
        hookJa: "端末依存で崩れやすい異体字も、アプリ内蔵のSIL OFL印章・書道フォント4種なら0%欠落で出力できます。",
        hookKo: "기기 폰트마다 깨지기 쉬운 이체자도 앱 내장 인장·서예 폰트 4종으로 깨짐 0% 출력합니다."
      },
      {
        slug: "corporate-pdf-preview",
        path: "/jp-inkan/corporate-pdf-preview/",
        utmContent: "corporate-pdf-preview",
        badgeJa: "6. 法人・PDF体験",
        badgeKo: "6. 법인·PDF체험",
        titleJa: "法人代表者印・角印＆PDF押印・実物スキャン体験",
        titleKo: "법인 대표자인·각인 & PDF 날인·스캔 체험",
        shortJa: "法人印・PDF体験",
        shortKo: "법인인·PDF 체험",
        descJa: "二重丸印・社判角印のプレビューと仮想見積書への押印・紙印影の背景透過をお試し体験。",
        descKo: "이중원형 대표자인·법인 각인 미리보기와 샘플 견적서 날인·종이 도장 배경투명화를 맛보기 체험.",
        hookJa: "実際の契約書PDF(20p+)無劣化直接押印・1024px法人印出力・手動クロップ実物スキャンはアプリ本品でご利用いただけます。",
        hookKo: "실제 계약서 PDF(20p+) 무손실 직접 날인·1024px 법인인 출력·수동 크롭 스캔은 앱 본품에서 제공합니다."
      }
    ]
  };

  // Exact QRCode matrices generated via Python `qrcode` (ERROR_CORRECT_M, border=3)
  var QR_MATRICES = {
    "hub": {
      url: "https://koo-by.github.io/jp-inkan/",
      size: 35,
      border: 3,
      innerSize: 29,
      rows: ["fe54f3f8", "82a3d208", "ba2692e8", "ba3722e8", "baaa7ae8", "825c3208", "feaaabf8", "0066e000", "aa6be890", "11930e48", "7f1443b8", "79d8fe90", "a3d9c658", "fccc0b48", "f772e958", "c08ed0d0", "369bda58", "5de2ee68", "afe42d18", "58f15ed0", "8e10ef80", "00d488b8", "fe1a1ad8", "826e68d8", "badbcf88", "ba5681b8", "bab4a1c8", "8276f890", "fee9dc18"]
    },
    "hanko-size-tool": {
      url: "https://koo-by.github.io/jp-inkan/?utm_source=web_tool&utm_medium=qr&utm_content=hanko-size-tool",
      size: 47,
      border: 3,
      innerSize: 41,
      rows: ["fe893a6fbf8", "82dbcfcca08", "ba723eebae8", "bab5af74ae8", "ba08b47b2e8", "8211fac5a08", "feaaaaaabf8", "00b57197000", "b727c406258", "1d9bbb4b9b8", "4eda6346230", "118c90fad98", "6728d275068", "1131471b248", "8aec2489b88", "cce59e99250", "e394b76a898", "e94acb96d00", "9e27c4fecb0", "91f4938c560", "1b982a37ea8", "5df56f4f7b8", "13db2bca7b0", "d06fa152d88", "1373c265030", "95ed10bda78", "075a74e3c48", "989b1ebbbd0", "b363365b1d0", "49a7d2f0960", "a2b1c9f8e40", "34854aae2f8", "4bbdf5b6ff0", "00cb19628c8", "fede478faf0", "82d0aec2880", "ba49368eff8", "bae230a98a8", "bab4be26918", "823d8db8ad0", "fe914d50a10"]
    },
    "ojigi-hanko": {
      url: "https://koo-by.github.io/jp-inkan/?utm_source=web_tool&utm_medium=qr&utm_content=ojigi-hanko",
      size: 47,
      border: 3,
      innerSize: 41,
      rows: ["fec93a2bbf8", "82bfcfaca08", "ba303eebae8", "baf3af14ae8", "ba4eb4592e8", "8271fac5a08", "feaaaaaabf8", "00b57197000", "b74f4406258", "95bbbb4b9b8", "06ca6346430", "199490fad98", "27215275068", "9d29470b248", "46f4a499388", "0cec1e88250", "a385b77b898", "b8cacb96d00", "9fc1c4fccb0", "90b493ec560", "3a3e2a77ea8", "6c916f4f7f8", "02192bca650", "f0cba152c88", "321dc265028", "95fc90bda78", "c75b74e3848", "1c9a1ebb9d0", "fb6a36539d0", "0db752e8960", "aeb8c9f8e40", "3c8ccabe2f8", "5fbdf5b6ff0", "00cf19268c8", "feb847a9af0", "82f4aee2880", "ba4b368cff8", "ba803089890", "baf09e26978", "8239edb8ad0", "fef78d50a10"]
    },
    "date-hanko": {
      url: "https://koo-by.github.io/jp-inkan/?utm_source=web_tool&utm_medium=qr&utm_content=date-hanko",
      size: 47,
      border: 3,
      innerSize: 41,
      rows: ["fe897e6fbf8", "82dba9caa08", "ba345889ae8", "ba978d34ae8", "ba2a96792e8", "8257fac5a08", "feaaaaaabf8", "00b17197000", "b72d4406258", "15a9bb4b9b8", "0adb6346430", "958c10faf98", "e7395afd468", "1d294f83248", "4afc3d01b88", "84ec0710250", "ff04a66a898", "e98a8fd6d00", "af61a29ecb0", "9012f58e560", "2a980857ea8", "7cb14d6f7d8", "13192bca730", "c06da152d10", "325fc265038", "9ddf90bda78", "c35374e3c48", "1c8a9ebb9d0", "737a3ed3dd0", "05b65a60960", "aeb95060640", "3094533eaf8", "57ade4b6ff0", "008f5d668c8", "fe9e21cbaf0", "82d0c882880", "ba0d14aaff8", "baa212a98b0", "baf0de26918", "823bedb8ad0", "febd2d50a50"]
    },
    "business-stamp": {
      url: "https://koo-by.github.io/jp-inkan/?utm_source=web_tool&utm_medium=qr&utm_content=business-stamp",
      size: 47,
      border: 3,
      innerSize: 41,
      rows: ["fe8d7e6bbf8", "82d9a988a08", "ba1058ebae8", "bad18d76ae8", "ba2e96592e8", "8251fac5a08", "feaaaaaabf8", "00f17197000", "b7214406258", "1d93bb4b9b8", "0adb6346230", "959590faf98", "e329daf5868", "15394f9b248", "46e5bd01b88", "8ced0711250", "7f04a66a898", "cd0a8fd6d00", "af87a298cb0", "81b2f5ae560", "1a5a0857ea8", "6dd54d4d798", "12bb2bca690", "f12da152c10", "33134265068", "15c610bda78", "434b74e3c48", "508a9ebbfd0", "7f6a3ed35d0", "09b75a70960", "a6b05070e40", "309d532e2f8", "4b3de4a7ff0", "00cf5d628c8", "fed821c9af0", "82f2c882880", "ba0b14acff8", "bac252ab8f0", "bab0be26918", "825dedb8ad0", "febf6d50a50"]
    },
    "kyujitai-checker": {
      url: "https://koo-by.github.io/jp-inkan/?utm_source=web_tool&utm_medium=qr&utm_content=kyujitai-checker",
      size: 47,
      border: 3,
      innerSize: 41,
      rows: ["fe8d7e2fbf8", "82d9a9eca08", "ba3258ebae8", "bad18d76ae8", "ba2e96792e8", "8237fac5a08", "feaaaaaabf8", "00b77197000", "b707c406258", "95b9bb4b9b8", "0ed3e346230", "159490fa998", "e3385af5068", "9131cf9b248", "86ed3d01b88", "40e50718250", "2715a66a898", "dd8e8f96d00", "afa7a2d8cb0", "b1d2f58e560", "2b1a0837ea8", "7c334d4f7b8", "121f2bca650", "d109a152d18", "3355c265070", "1df510bda78", "c34b74e3848", "50839ebb9d0", "b7723e53dd0", "45aeda70d60", "aea0d0f0640", "348cd2262f8", "4b3ce4b7ff0", "00cf5d228c8", "fedc2189af0", "8294c8e2880", "ba6d14ecff8", "bae05289888", "bad4fe26918", "827dadb8ad0", "fe9f2d50a50"]
    },
    "corporate-pdf-preview": {
      url: "https://koo-by.github.io/jp-inkan/?utm_source=web_tool&utm_medium=qr&utm_content=corporate-pdf-preview",
      size: 47,
      border: 3,
      innerSize: 41,
      rows: ["fe893e2bbf8", "82dbcfcea08", "ba103ac9ae8", "ba91ab54ae8", "ba4ab4792e8", "8211fac5a08", "feaaaaaabf8", "00b37197000", "b765c406258", "1dabbb4b9b8", "4ac2e346030", "dd8c10fab98", "ab28d275868", "1521c69b248", "8ae52489b88", "c8e59e18250", "7b84b76a898", "8ccacf92d00", "9f05c4b8cb0", "b154938e560", "3b1c2c35fa8", "5c336d6f798", "221f2bca7d0", "e12fa152c00", "1317c265020", "95d610bda78", "cf4374e3c48", "54931ebbbd0", "7b6a3e53dd0", "4da7d3f0d60", "aeb848f0640", "388dd227af8", "433cf4a7ff0", "008b1d268c8", "fe9c43afaf0", "82d0a8c2880", "ba2d32ecff8", "bae0728b8c8", "bad4be26938", "827fadb8ad0", "fed58d50a50"]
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

  function getToolBySlug(slug) {
    for (var i = 0; i < HANKO_WEB_CONFIG.tools.length; i++) {
      if (HANKO_WEB_CONFIG.tools[i].slug === slug) return HANKO_WEB_CONFIG.tools[i];
    }
    return null;
  }

  function getQrTargetUrl(slug) {
    var key = slug || "hub";
    if (key === "hub") return HANKO_WEB_CONFIG.oneLinkBaseUrl;
    return HANKO_WEB_CONFIG.oneLinkBaseUrl + "?utm_source=web_tool&utm_medium=qr&utm_content=" + encodeURIComponent(key);
  }

  function renderQrSvg(slug, options) {
    var key = QR_MATRICES[slug] ? slug : "hub";
    var data = QR_MATRICES[key];
    var opts = options || {};
    var width = opts.width || 148;
    var height = opts.height || width;
    var label = opts.ariaLabel || ("QR Code 電子印鑑スタジオ (" + key + ")");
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

    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + size + ' ' + size + '" width="' + width + '" height="' + height + '" shape-rendering="crispEdges" role="img" aria-label="' + escapeAttr(label) + '" data-qr-slug="' + escapeAttr(key) + '" data-qr-url="' + escapeAttr(data.url) + '" data-qr-size="' + size + '" data-qr-border="' + border + '"><rect width="' + size + '" height="' + size + '" fill="#ffffff"/><path d="' + pathParts.join("") + '" fill="#0f172a"/></svg>';
  }

  function mountQr(containerOrId, slug, options) {
    var el = getEl(containerOrId);
    if (!el) return;
    el.innerHTML = renderQrSvg(slug, options);
  }

  // PNG CRC32 + pHYs DPI engine
  var CRC32_TABLE = (function() {
    var tbl = new Uint32Array(256);
    for (var n = 0; n < 256; n++) {
      var c = n;
      for (var k = 0; k < 8; k++) {
        c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      }
      tbl[n] = c >>> 0;
    }
    return tbl;
  })();

  function crc32(bytes) {
    var c = 0xffffffff;
    for (var i = 0; i < bytes.length; i++) {
      c = CRC32_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    }
    return (c ^ 0xffffffff) >>> 0;
  }

  function readUint32BE(arr, off) {
    return (((arr[off] << 24) | (arr[off + 1] << 16) | (arr[off + 2] << 8) | arr[off + 3]) >>> 0);
  }

  function writeUint32BE(arr, off, val) {
    arr[off] = (val >>> 24) & 0xff;
    arr[off + 1] = (val >>> 16) & 0xff;
    arr[off + 2] = (val >>> 8) & 0xff;
    arr[off + 3] = val & 0xff;
  }

  function calcPhysMetrics(sizeMm, pixelDim) {
    var dim = pixelDim || 1024;
    var mm = Number(sizeMm) || 10.5;
    var ppm = Math.round(dim / (mm / 1000.0));
    var dpi = Math.round(ppm * 0.0254);
    return { sizeMm: mm, pixelDim: dim, ppm: ppm, dpi: dpi };
  }

  function injectPngPhysChunk(pngBytes, sizeMm, pixelDim) {
    var metrics = calcPhysMetrics(sizeMm, pixelDim);
    var ppm = metrics.ppm;

    var physPayload = new Uint8Array(9);
    writeUint32BE(physPayload, 0, ppm);
    writeUint32BE(physPayload, 4, ppm);
    physPayload[8] = 1; // unit specifier 1 = meter

    var physChunk = new Uint8Array(4 + 4 + 9 + 4);
    writeUint32BE(physChunk, 0, 9);
    physChunk[4] = 0x70; // p
    physChunk[5] = 0x48; // H
    physChunk[6] = 0x59; // Y
    physChunk[7] = 0x73; // s
    physChunk.set(physPayload, 8);
    var chunkCrc = crc32(physChunk.subarray(4, 17));
    writeUint32BE(physChunk, 17, chunkCrc);

    var parts = [pngBytes.subarray(0, 8)];
    var offset = 8;
    var injected = false;

    while (offset + 8 <= pngBytes.length) {
      var len = readUint32BE(pngBytes, offset);
      var chunkEnd = offset + 8 + len + 4;
      if (chunkEnd > pngBytes.length) {
        parts.push(pngBytes.subarray(offset));
        break;
      }
      var t0 = pngBytes[offset + 4];
      var t1 = pngBytes[offset + 5];
      var t2 = pngBytes[offset + 6];
      var t3 = pngBytes[offset + 7];
      var isIhdr = (t0 === 0x49 && t1 === 0x48 && t2 === 0x44 && t3 === 0x52);
      var isPhys = (t0 === 0x70 && t1 === 0x48 && t2 === 0x59 && t3 === 0x73);
      if (!isPhys) {
        parts.push(pngBytes.subarray(offset, chunkEnd));
        if (isIhdr && !injected) {
          parts.push(physChunk);
          injected = true;
        }
      }
      offset = chunkEnd;
    }

    var totalLen = 0;
    for (var i = 0; i < parts.length; i++) totalLen += parts[i].length;
    var out = new Uint8Array(totalLen);
    var pos = 0;
    for (var j = 0; j < parts.length; j++) {
      out.set(parts[j], pos);
      pos += parts[j].length;
    }
    return {
      bytes: out,
      ppm: ppm,
      dpi: metrics.dpi,
      sizeMm: metrics.sizeMm,
      pixelDim: metrics.pixelDim
    };
  }

  function exportCanvasToPhysPng(canvas, sizeMm, pixelDim) {
    var dim = pixelDim || (canvas ? canvas.width : 1024) || 1024;
    return new Promise(function(resolve, reject) {
      if (!canvas || typeof canvas.toBlob !== "function") {
        reject(new Error("Invalid canvas element"));
        return;
      }
      canvas.toBlob(function(blob) {
        if (!blob) {
          reject(new Error("Canvas toBlob returned null"));
          return;
        }
        var reader = new FileReader();
        reader.onload = function() {
          var raw = new Uint8Array(reader.result);
          resolve(injectPngPhysChunk(raw, sizeMm, dim));
        };
        reader.onerror = function() {
          reject(new Error("FileReader failed"));
        };
        reader.readAsArrayBuffer(blob);
      }, "image/png");
    });
  }

  function downloadPhysPng(canvas, filename, sizeMm, pixelDim) {
    return exportCanvasToPhysPng(canvas, sizeMm, pixelDim).then(function(res) {
      var blob = new Blob([res.bytes], { type: "image/png" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = filename || ("hanko_" + String(res.sizeMm).replace(".", "_") + "mm.png");
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      global.setTimeout(function() { URL.revokeObjectURL(url); }, 1500);
      return res;
    });
  }

  function buildPngInfoForQa(canvas, sizeMm, pixelDim) {
    return exportCanvasToPhysPng(canvas, sizeMm, pixelDim).then(function(res) {
      var bin = "";
      var bytes = res.bytes;
      for (var i = 0; i < bytes.length; i++) {
        bin += String.fromCharCode(bytes[i]);
      }
      return {
        sizeMm: res.sizeMm,
        ppm: res.ppm,
        dpi: res.dpi,
        byteLength: bytes.length,
        base64: btoa(bin)
      };
    });
  }

  // OS Detection & Store URL Builders
  function detectTargetPlatform(ua, platform, maxTouchPoints) {
    var u = ua !== undefined ? ua : (typeof navigator !== "undefined" ? navigator.userAgent : "");
    var p = platform !== undefined ? platform : (typeof navigator !== "undefined" ? navigator.platform : "");
    var touch = typeof maxTouchPoints === "number"
      ? maxTouchPoints
      : (typeof navigator !== "undefined" && typeof navigator.maxTouchPoints === "number" ? navigator.maxTouchPoints : 0);

    if (/Android/i.test(u)) {
      return { os: "android", shouldRedirect: true };
    }
    if (/iPhone|iPad|iPod/i.test(u) || (/Macintosh/i.test(u) && touch > 1) || (/MacIntel/i.test(p) && touch > 1)) {
      return { os: "ios", shouldRedirect: !!HANKO_WEB_CONFIG.iosLive };
    }
    return { os: "desktop", shouldRedirect: false };
  }

  function buildGooglePlayUrl(arg) {
    var opts = typeof arg === "string" ? { searchStr: arg } : (arg || {});
    var searchStr = opts.searchStr !== undefined
      ? opts.searchStr
      : (typeof window !== "undefined" && window.location ? (window.location.search || "") : "");
    var params = new URLSearchParams(searchStr);
    var referrerValue = opts.referrer !== undefined ? opts.referrer : params.get("referrer");

    if (!referrerValue) {
      var utmSource = opts.utmSource || params.get("utm_source") || params.get("src") || "onelink";
      var utmMedium = opts.utmMedium || params.get("utm_medium") || "web_redirect";
      var utmCampaign = opts.utmCampaign || params.get("utm_campaign") || HANKO_WEB_CONFIG.hubDefaultCampaign;
      var utmContent = opts.utmContent !== undefined ? opts.utmContent : (params.get("utm_content") || "");
      var utmTerm = opts.utmTerm !== undefined ? opts.utmTerm : (params.get("utm_term") || "");

      var parts = [
        "utm_source=" + encodeURIComponent(utmSource),
        "utm_medium=" + encodeURIComponent(utmMedium),
        "utm_campaign=" + encodeURIComponent(utmCampaign)
      ];
      if (utmContent) parts.push("utm_content=" + encodeURIComponent(utmContent));
      if (utmTerm) parts.push("utm_term=" + encodeURIComponent(utmTerm));
      referrerValue = parts.join("&");
    }

    return HANKO_WEB_CONFIG.playBaseUrl + "&referrer=" + encodeURIComponent(referrerValue);
  }

  function buildAppStoreUrl(arg) {
    if (!HANKO_WEB_CONFIG.iosLive) return null;
    var opts = typeof arg === "string" ? { ct: arg } : (arg || {});
    var searchStr = opts.searchStr !== undefined
      ? opts.searchStr
      : (typeof window !== "undefined" && window.location ? (window.location.search || "") : "");
    var params = new URLSearchParams(searchStr);
    var ptRaw = opts.pt !== undefined ? opts.pt : HANKO_WEB_CONFIG.appStorePt;
    var pt = String(ptRaw || "").trim();
    if (!pt) {
      return HANKO_WEB_CONFIG.appStoreBaseUrl;
    }
    var ct = String(opts.ct || params.get("ct") || params.get("utm_content") || params.get("utm_campaign") || "jp-inkan-hub").trim();
    var query = "pt=" + encodeURIComponent(pt);
    if (ct) query += "&ct=" + encodeURIComponent(ct);
    query += "&mt=8";
    return HANKO_WEB_CONFIG.appStoreBaseUrl + "?" + query;
  }

  // Relative path & QA/Lang utilities
  function resolvePath(currentSlug, targetType, targetSlug) {
    var isHub = !currentSlug || currentSlug === "hub";
    if (targetType === "hub") {
      return isHub ? "./" : "../";
    }
    if (targetType === "tool") {
      return (isHub ? "./" : "../") + targetSlug + "/";
    }
    if (targetType === "legal") {
      return (isHub ? "../" : "../../") + targetSlug;
    }
    if (targetType === "siteRoot") {
      return isHub ? "../" : "../../";
    }
    return "./";
  }

  function appendQaQuery(baseHref, targetLang, keepQa) {
    var qaQuery = targetLang === "ko" ? "lang=ko" : (keepQa ? "qa=1" : "");
    if (!qaQuery) return baseHref;
    var sep = baseHref.indexOf("?") === -1 ? "?" : "&";
    return baseHref + sep + qaQuery;
  }

  function initLanguageState() {
    var params = new URLSearchParams(global.location ? global.location.search : "");
    var qLang = params.get("lang");
    var qaParam = params.get("qa") === "1" || params.get("qa") === "true" || params.get("preview") === "1" || params.get("no_redirect") === "1";
    if (qaParam || qLang === "ko") {
      document.body.classList.add("qa-preview");
    }
    return {
      lang: qLang === "ko" ? "ko" : "ja",
      qaParam: qaParam
    };
  }

  function applyLanguage(lang, onLangChange) {
    var target = lang === "ko" ? "ko" : "ja";
    var keepQa = document.body.classList.contains("qa-preview");
    document.body.className = "lang-" + target + (keepQa ? " qa-preview" : "");
    document.documentElement.lang = target;

    var btnJa = document.getElementById("btn-ja");
    var btnKo = document.getElementById("btn-ko");
    if (btnJa) btnJa.classList.toggle("active", target === "ja");
    if (btnKo) btnKo.classList.toggle("active", target === "ko");

    var links = document.querySelectorAll("a[data-base]");
    for (var i = 0; i < links.length; i++) {
      var el = links[i];
      var base = el.getAttribute("data-base");
      if (base) {
        el.setAttribute("href", appendQaQuery(base, target, keepQa));
      }
    }

    if (typeof onLangChange === "function") {
      onLangChange(target, keepQa);
    }
    return target;
  }

  function copyText(text, toastEl, isKo) {
    var ko = isKo !== undefined ? isKo : document.body.classList.contains("lang-ko");
    var doneMsg = ko ? "✓ 링크를 복사했습니다!" : "✓ リンクをコピーしました！";
    var failMsg = ko ? "⚠️ 복사 실패 — 주소를 길게 눌러 복사하세요." : "⚠️ コピーに失敗しました。URLを長押ししてコピーしてください。";
    var toast = getEl(toastEl);

    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    var copied = false;
    try {
      copied = !!document.execCommand("copy");
    } catch (e) {
      copied = false;
    }
    document.body.removeChild(ta);
    if (copied) {
      if (toast) toast.textContent = doneMsg;
      return Promise.resolve(true);
    }
    if (global.navigator && global.navigator.clipboard && global.navigator.clipboard.writeText) {
      return global.navigator.clipboard.writeText(text).then(function() {
        if (toast) toast.textContent = doneMsg;
        return true;
      }).catch(function() {
        if (toast) toast.textContent = failMsg;
        return false;
      });
    }
    if (toast) toast.textContent = failMsg;
    return Promise.resolve(false);
  }

  // UI Mounters
  function mountTopBar(containerOrId, opts) {
    var el = getEl(containerOrId);
    if (!el) return;
    var options = opts || {};
    var currentSlug = options.currentSlug || "hub";
    var backHref = resolvePath(currentSlug, "hub");
    var setLangFnName = options.setLangFnName || "setLang";

    var pillContent = currentSlug === "hub"
      ? ('<span>Jisik Gongbang（知識工房）</span><span>•</span><span data-lang="ja">電子印鑑スタジオ 公式リンク</span><span data-lang="ko">전자도장 스튜디오 스마트 원링크</span>')
      : ('<span data-lang="ja">← 電子印鑑スタジオ 公式ハブへ</span><span data-lang="ko">← 전자도장 스튜디오 공식 허브로</span>');

    var brandHref = currentSlug === "hub" ? resolvePath("hub", "siteRoot") : backHref;
    var brandId = currentSlug === "hub" ? "link-site-root" : "back-onelink";

    el.innerHTML =
      '<div class="topbar">' +
        '<a id="' + brandId + '" class="brand-pill" href="' + escapeAttr(brandHref) + '" data-base="' + escapeAttr(brandHref) + '">' + pillContent + '</a>' +
        '<div class="lang-tabs" role="group" aria-label="Language">' +
          '<button id="btn-ja" class="lang-btn active" type="button" onclick="' + setLangFnName + '(\'ja\')">🇯🇵 日本語</button>' +
          '<button id="btn-ko" class="lang-btn" type="button" onclick="' + setLangFnName + '(\'ko\')">🇰🇷 한국어 검수</button>' +
        '</div>' +
      '</div>';
  }

  function mountClusterNav(containerOrId, currentSlug) {
    var el = getEl(containerOrId);
    if (!el) return;
    var activeSlug = currentSlug || "hub";
    var hubHref = resolvePath(activeSlug, "hub");

    var html = '<nav class="cluster-nav" aria-label="無料Webツール6種ナビゲーション">';
    html += '<a class="cluster-pill' + (activeSlug === "hub" ? " active" : "") + '" href="' + escapeAttr(hubHref) + '" data-base="' + escapeAttr(hubHref) + '">' +
      '<span data-lang="ja">🏠 アプリ公式ハブ</span>' +
      '<span data-lang="ko">🏠 앱 공식 허브</span>' +
      '</a>';

    for (var i = 0; i < HANKO_WEB_CONFIG.tools.length; i++) {
      var t = HANKO_WEB_CONFIG.tools[i];
      var href = resolvePath(activeSlug, "tool", t.slug);
      var isActive = activeSlug === t.slug;
      html += '<a class="cluster-pill' + (isActive ? " active" : "") + '" href="' + escapeAttr(href) + '" data-base="' + escapeAttr(href) + '">' +
        '<span data-lang="ja">' + escapeHtml(t.shortJa) + '</span>' +
        '<span data-lang="ko">' + escapeHtml(t.shortKo) + '</span>' +
        '</a>';
    }
    html += '</nav>';
    el.innerHTML = html;
  }

  function mountConversionWidget(containerOrId, slug, opts) {
    var el = getEl(containerOrId);
    if (!el) return;
    var tool = getToolBySlug(slug);
    var options = opts || {};
    var detected = detectTargetPlatform();
    var os = detected.os;

    var playUrl = buildGooglePlayUrl({
      utmSource: "web_tool",
      utmMedium: "web_cta",
      utmContent: slug,
      utmCampaign: HANKO_WEB_CONFIG.defaultCampaign
    });
    var iosUrl = buildAppStoreUrl({ ct: slug });
    var qrUrl = getQrTargetUrl(slug);

    var hookJa = options.hookJa || (tool ? tool.hookJa : "無劣化PDF直接押印・法人印・実物スキャンはアプリ版『電子印鑑スタジオ』でご利用いただけます。");
    var hookKo = options.hookKo || (tool ? tool.hookKo : "무손실 PDF 직접 날인·법인인·실물 스캔은 앱 버전에서 이용하실 수 있습니다.");

    var osLabelJa = os === "ios"
      ? "iPhone / iPad を検出"
      : (os === "android" ? "Android 端末を検出" : "PCブラウザ表示中（スマホは左のQR）");
    var osLabelKo = os === "ios"
      ? "iPhone / iPad 감지됨"
      : (os === "android" ? "Android 기기 감지됨" : "PC 브라우저 접속 중 (모바일은 왼쪽 QR)");

    var qrBoxId = "bridge-qr-" + slug;
    var copyBtnId = "bridge-copy-" + slug;
    var toastId = "bridge-toast-" + slug;

    el.innerHTML =
      '<section class="card app-bridge-card" aria-label="電子印鑑スタジオ アプリ連携">' +
        '<div class="bridge-head">' +
          '<span class="bridge-badge">' +
            '<span data-lang="ja">📱 アプリ版（iOS / Android 公開中）</span>' +
            '<span data-lang="ko">📱 앱 본품 전환 (iOS / Android 양대 스토어 공개 중)</span>' +
          '</span>' +
          '<span class="bridge-os-tag" data-detected-os="' + escapeAttr(os) + '">' +
            '<span data-lang="ja">' + escapeHtml(osLabelJa) + '</span>' +
            '<span data-lang="ko">' + escapeHtml(osLabelKo) + '</span>' +
          '</span>' +
        '</div>' +
        '<div class="bridge-grid">' +
          '<div class="bridge-qr-col">' +
            '<div id="' + escapeAttr(qrBoxId) + '" class="bridge-qr-box"></div>' +
            '<div class="bridge-qr-cap">' +
              '<span data-lang="ja">スマホで読み取り即起動</span>' +
              '<span data-lang="ko">스마트폰 스캔 즉시 연결</span>' +
            '</div>' +
          '</div>' +
          '<div>' +
            '<h2 class="bridge-title">' +
              '<span data-lang="ja">PDF直接押印・旧字体・保管庫を使うならアプリ版『電子印鑑スタジオ』</span>' +
              '<span data-lang="ko">PDF 직접 날인·구자체·보관함까지 쓰려면 앱 버전 『전자도장 스튜디오』</span>' +
            '</h2>' +
            '<p class="bridge-desc">' +
              '<span data-lang="ja">' + escapeHtml(hookJa) + '</span>' +
              '<span data-lang="ko">' + escapeHtml(hookKo) + '</span>' +
            '</p>' +
            '<div class="bridge-btn-row">' +
              (iosUrl
                ? '<a class="store-mini-btn ios' + (os === "ios" ? " recommended" : "") + '" href="' + escapeAttr(iosUrl) + '" target="_blank" rel="noopener">' +
                    '<span class="store-mini-small" data-lang="ja">iPhone / iPad（基本無料）</span>' +
                    '<span class="store-mini-small" data-lang="ko">App Store (JP) iOS 다운로드</span>' +
                    '<span class="store-mini-main">App Store（iOS / iPadOS）</span>' +
                  '</a>'
                : '') +
              '<a class="store-mini-btn play' + (os === "android" ? " recommended" : "") + '" href="' + escapeAttr(playUrl) + '" target="_blank" rel="noopener">' +
                '<span class="store-mini-small" data-lang="ja">Android（無料・動画パス対応）</span>' +
                '<span class="store-mini-small" data-lang="ko">Google Play (JP) UTM 추적 링크</span>' +
                '<span class="store-mini-main">Google Play（Android）</span>' +
              '</a>' +
            '</div>' +
            '<div class="bridge-meta-row">' +
              '<button id="' + escapeAttr(copyBtnId) + '" class="copy-btn" type="button">' +
                '<span data-lang="ja">📋 スマホ送信リンクをコピー</span>' +
                '<span data-lang="ko">📋 QR 추적 스마트 링크 복사</span>' +
              '</button>' +
              '<span id="' + escapeAttr(toastId) + '" class="copy-toast" aria-live="polite"></span>' +
              '<span class="url-chip">' + escapeHtml(qrUrl) + '</span>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>';

    mountQr(qrBoxId, slug, {
      width: 136,
      height: 136,
      ariaLabel: "QR Code " + slug
    });

    var copyBtn = document.getElementById(copyBtnId);
    if (copyBtn) {
      copyBtn.addEventListener("click", function() {
        copyText(qrUrl, toastId);
      });
    }
  }

  function mountToolClusterGrid(containerOrId, opts) {
    var el = getEl(containerOrId);
    if (!el) return;
    var options = opts || {};
    var currentSlug = options.currentSlug || "hub";
    var excludeSlug = options.excludeSlug || "";

    var titleJa = options.titleJa || (excludeSlug
      ? "他の無料電子印鑑Webツール（全6種シリーズ）"
      : "インストール不要の無料電子印鑑Webツール（全6種）");
    var titleKo = options.titleKo || (excludeSlug
      ? "다른 무료 전자도장 웹 도구 (총 6종 클러스터)"
      : "설치 없이 바로 쓰는 무료 웹 도구 6종 시식 코너");
    var subJa = options.subJa || "すべて100%ブラウザ内処理（サーバー送信ゼロ）。用途に合わせて使い分けできます。";
    var subKo = options.subKo || "모든 도구는 100% 브라우저 온디바이스 처리(외부 전송 0바이트)로 안전하게 동작합니다.";

    var cardsHtml = "";
    for (var i = 0; i < HANKO_WEB_CONFIG.tools.length; i++) {
      var t = HANKO_WEB_CONFIG.tools[i];
      if (excludeSlug && t.slug === excludeSlug) continue;
      var href = resolvePath(currentSlug, "tool", t.slug);
      cardsHtml +=
        '<a class="tool-hub-card" href="' + escapeAttr(href) + '" data-base="' + escapeAttr(href) + '">' +
          '<span class="tool-hub-badge">' +
            '<span data-lang="ja">' + escapeHtml(t.badgeJa) + '</span>' +
            '<span data-lang="ko">' + escapeHtml(t.badgeKo) + '</span>' +
          '</span>' +
          '<div class="tool-hub-title">' +
            '<span data-lang="ja">' + escapeHtml(t.titleJa) + '</span>' +
            '<span data-lang="ko">' + escapeHtml(t.titleKo) + '</span>' +
          '</div>' +
          '<p class="tool-hub-desc">' +
            '<span data-lang="ja">' + escapeHtml(t.descJa) + '</span>' +
            '<span data-lang="ko">' + escapeHtml(t.descKo) + '</span>' +
          '</p>' +
          '<span class="tool-hub-cta">' +
            '<span data-lang="ja">無料ツールを開く →</span>' +
            '<span data-lang="ko">무료 도구 열기 →</span>' +
          '</span>' +
        '</a>';
    }

    el.innerHTML =
      '<div class="tools-hub-section">' +
        '<h2 class="section-heading">' +
          '<span data-lang="ja">' + escapeHtml(titleJa) + '</span>' +
          '<span data-lang="ko">' + escapeHtml(titleKo) + '</span>' +
        '</h2>' +
        '<p class="section-sub">' +
          '<span data-lang="ja">' + escapeHtml(subJa) + '</span>' +
          '<span data-lang="ko">' + escapeHtml(subKo) + '</span>' +
        '</p>' +
        '<div class="tools-hub-grid">' + cardsHtml + '</div>' +
      '</div>';
  }

  function mountComplianceNotice(containerOrId) {
    var el = getEl(containerOrId);
    if (!el) return;
    el.innerHTML =
      '<div class="compliance-note" data-lang="ja">' +
        '<strong>法的効力およびセキュリティに関するご注意（電子署名法）：</strong> 本Webツールおよび『電子印鑑スタジオ』で作成される印影画像は、見積書・請求書・納品書・領収書・社内稟議書などの日常業務書類における視覚的な印影を補助するものであり、電子署名法に基づく第三者認証局の電子証明書や公的な実印登録証明を付与するものではありません。また、偽造・悪用防止のため、<strong>自治体に登録された実印や銀行届出印をスキャン・模倣して使用することはお控えください</strong>。入力したお名前や生成画像は外部サーバーへ一切送信されません。' +
      '</div>' +
      '<div class="compliance-note" data-lang="ko">' +
        '<strong>법적 효력 및 보안 고지 (일본 전자서명법 &amp; 실인 스캔 금지):</strong> 본 웹 도구 및 앱에서 생성되는 인영은 일상 업무 서류의 시각적 날인 보조 용도이며, 전자서명법상 공인 전자증명서가 아닙니다. 관공서 등록 실인(実印) 또는 은행 신고인을 스캔·모방해 사용하는 것을 금지합니다. 모든 연산은 브라우저/기기 내부에서 100% 완결됩니다.' +
      '</div>';
  }

  function mountFooter(containerOrId, opts) {
    var el = getEl(containerOrId);
    if (!el) return;
    var options = opts || {};
    var currentSlug = options.currentSlug || "hub";
    var hubHref = resolvePath(currentSlug, "hub");
    var pressHref = resolvePath(currentSlug, "legal", "press_app01_denshi_inkan.html");
    var privacyHref = resolvePath(currentSlug, "legal", "privacy.html");
    var termsHref = resolvePath(currentSlug, "legal", "terms.html");
    var tokushohoHref = resolvePath(currentSlug, "legal", "tokushoho.html");

    el.innerHTML =
      '<footer class="footer">' +
        '<span>Jisik Gongbang（知識工房） • 100% On-Device Studio</span>' +
        '<div class="footer-links">' +
          '<a id="link-home" href="' + escapeAttr(hubHref) + '" data-base="' + escapeAttr(hubHref) + '">' +
            '<span data-lang="ja">アプリ案内（/jp-inkan/）</span>' +
            '<span data-lang="ko">앱 공식 허브 (/jp-inkan/)</span>' +
          '</a>' +
          '<a id="link-press" href="' + escapeAttr(pressHref) + '" data-base="' + escapeAttr(pressHref) + '">' +
            '<span data-lang="ja">公式プレスキット</span>' +
            '<span data-lang="ko">공식 프레스킷</span>' +
          '</a>' +
          '<a id="link-privacy" href="' + escapeAttr(privacyHref) + '" data-base="' + escapeAttr(privacyHref) + '">' +
            '<span data-lang="ja">プライバシーポリシー</span>' +
            '<span data-lang="ko">개인정보처리방침</span>' +
          '</a>' +
          '<a id="link-terms" href="' + escapeAttr(termsHref) + '" data-base="' + escapeAttr(termsHref) + '">' +
            '<span data-lang="ja">利用規約</span>' +
            '<span data-lang="ko">이용약관</span>' +
          '</a>' +
          '<a id="link-tokushoho" href="' + escapeAttr(tokushohoHref) + '" data-base="' + escapeAttr(tokushohoHref) + '">' +
            '<span data-lang="ja">特定商取引法に基づく表記</span>' +
            '<span data-lang="ko">특정상거래법 표기</span>' +
          '</a>' +
        '</div>' +
      '</footer>';
  }

  global.HANKO_WEB_CONFIG = HANKO_WEB_CONFIG;
  global.HankoWebCore = {
    config: HANKO_WEB_CONFIG,
    qrMatrices: QR_MATRICES,
    getToolBySlug: getToolBySlug,
    getQrTargetUrl: getQrTargetUrl,
    renderQrSvg: renderQrSvg,
    mountQr: mountQr,
    crc32: crc32,
    calcPhysMetrics: calcPhysMetrics,
    injectPngPhysChunk: injectPngPhysChunk,
    exportCanvasToPhysPng: exportCanvasToPhysPng,
    downloadPhysPng: downloadPhysPng,
    buildPngInfoForQa: buildPngInfoForQa,
    detectTargetPlatform: detectTargetPlatform,
    buildGooglePlayUrl: buildGooglePlayUrl,
    buildAppStoreUrl: buildAppStoreUrl,
    resolvePath: resolvePath,
    appendQaQuery: appendQaQuery,
    initLanguageState: initLanguageState,
    applyLanguage: applyLanguage,
    copyText: copyText,
    mountTopBar: mountTopBar,
    mountClusterNav: mountClusterNav,
    mountConversionWidget: mountConversionWidget,
    mountToolClusterGrid: mountToolClusterGrid,
    mountComplianceNotice: mountComplianceNotice,
    mountFooter: mountFooter
  };
})(window);
