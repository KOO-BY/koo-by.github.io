(function (global) {
  'use strict';

  const MIN_MARGIN_BPS = 0;
  const MAX_MARGIN_BPS = 9900;
  const QTY_SCALE_MILLIS = 1000;
  const RATE_SCALE_PPM = 1000000;
  const BPS_SCALE = 10000;

  function clampInt(val, min, max) {
    if (val < min) return min;
    if (val > max) return max;
    return val;
  }

  function roundHalfUpDiv(numerator, denominator) {
    if (denominator <= 0n) {
      throw new Error('Denominator must be positive');
    }
    if (numerator === 0n) return 0;
    const isNegative = numerator < 0n;
    const absNum = isNegative ? -numerator : numerator;
    const quotient = absNum / denominator;
    const remainder = absNum % denominator;
    const roundedAbs = (remainder * 2n >= denominator) ? (quotient + 1n) : quotient;
    return Number(isNegative ? -roundedAbs : roundedAbs);
  }

  function roundHalfUpMulDiv(a, b, denominator) {
    return roundHalfUpDiv(
      BigInt(Math.trunc(a)) * BigInt(Math.trunc(b)),
      BigInt(Math.trunc(denominator))
    );
  }

  function multiplyQtyMillisByCents(qtyMillis, unitPriceCents) {
    const safeQty = qtyMillis < 0 ? 0 : Math.trunc(qtyMillis);
    const safePrice = unitPriceCents < 0 ? 0 : Math.trunc(unitPriceCents);
    if (safeQty === 0 || safePrice === 0) return 0;
    return roundHalfUpMulDiv(safeQty, safePrice, QTY_SCALE_MILLIS);
  }

  function applyPpmHalfUp(basisCents, ratePpm) {
    if (basisCents <= 0 || ratePpm <= 0) return 0;
    return roundHalfUpMulDiv(basisCents, ratePpm, RATE_SCALE_PPM);
  }

  function quotePriceFromMarginBps({ costCents, marginBps }) {
    const safeCost = costCents < 0 ? 0 : Math.trunc(costCents);
    const clampedMarginBps = clampInt(Math.trunc(marginBps), MIN_MARGIN_BPS, MAX_MARGIN_BPS);
    const quotePriceCents = safeCost === 0
      ? 0
      : roundHalfUpMulDiv(safeCost, BPS_SCALE, BPS_SCALE - clampedMarginBps);
    const profitCents = quotePriceCents - safeCost;
    const effectiveMarginBps = quotePriceCents > 0
      ? roundHalfUpMulDiv(profitCents, BPS_SCALE, quotePriceCents)
      : clampedMarginBps;
    const effectiveMarkupBps = safeCost > 0
      ? roundHalfUpMulDiv(profitCents, BPS_SCALE, safeCost)
      : 0;
    return {
      costCents: safeCost,
      requestedMarginBps: clampedMarginBps,
      quotePriceCents,
      profitCents,
      effectiveMarginBps,
      effectiveMarkupBps,
      marginLeakBps: 0,
    };
  }

  function quotePriceFromMarkupBps({ costCents, markupBps, targetMarginBps = null }) {
    const safeCost = costCents < 0 ? 0 : Math.trunc(costCents);
    const safeMarkupBps = markupBps < 0 ? 0 : Math.trunc(markupBps);
    const quotePriceCents = safeCost === 0
      ? 0
      : roundHalfUpMulDiv(safeCost, BPS_SCALE + safeMarkupBps, BPS_SCALE);
    const profitCents = quotePriceCents - safeCost;
    const effectiveMarginBps = quotePriceCents > 0
      ? roundHalfUpMulDiv(profitCents, BPS_SCALE, quotePriceCents)
      : 0;
    const referenceMarginBps = targetMarginBps !== null && targetMarginBps !== undefined
      ? clampInt(Math.trunc(targetMarginBps), MIN_MARGIN_BPS, MAX_MARGIN_BPS)
      : clampInt(safeMarkupBps, MIN_MARGIN_BPS, MAX_MARGIN_BPS);
    const leakBps = referenceMarginBps > effectiveMarginBps
      ? referenceMarginBps - effectiveMarginBps
      : 0;
    return {
      costCents: safeCost,
      requestedMarginBps: referenceMarginBps,
      quotePriceCents,
      profitCents,
      effectiveMarginBps,
      effectiveMarkupBps: safeMarkupBps,
      marginLeakBps: leakBps,
    };
  }

  function isProfileLumpSumAllowed(profile) {
    if (!profile) return true;
    const region = String(profile.regionCode || '').trim().toUpperCase();
    return Boolean(profile.allowLumpSum) && region !== 'WA' && profile.taxMode !== 'allTaxable';
  }

  function isLumpSumAllowed({ activeProfile = null, regionCode = null } = {}) {
    const normalizedRegion = String(regionCode ?? activeProfile?.regionCode ?? '').trim().toUpperCase();
    if (normalizedRegion === 'WA') return false;
    if (activeProfile && !isProfileLumpSumAllowed(activeProfile)) return false;
    return true;
  }

  function resolveEffectiveTaxMode(requested, { activeProfile = null, regionCode = null } = {}) {
    if (requested === 'lumpSumZeroBilled' && !isLumpSumAllowed({ activeProfile, regionCode })) {
      return 'allTaxable';
    }
    return requested;
  }

  function calculateQuote(doc, { activeProfile = null, regionCode = null } = {}) {
    const lumpSumAllowed = isLumpSumAllowed({ activeProfile, regionCode });
    const lumpSumBlocked = doc.taxMode === 'lumpSumZeroBilled' && !lumpSumAllowed;
    const effectiveTaxMode = resolveEffectiveTaxMode(doc.taxMode, { activeProfile, regionCode });

    const lineTotalsCents = [];
    let subtotalCents = 0;
    let taxableSubtotalCents = 0;
    let nonTaxableSubtotalCents = 0;

    for (const item of (doc.lineItems || [])) {
      const lineTotal = multiplyQtyMillisByCents(item.qtyMillis, item.unitPriceCents);
      lineTotalsCents.push(lineTotal);
      subtotalCents += lineTotal;
      if (effectiveTaxMode === 'allTaxable') {
        taxableSubtotalCents += lineTotal;
      } else if (effectiveTaxMode === 'taxableItemsOnly') {
        if (item.taxable) {
          taxableSubtotalCents += lineTotal;
        } else {
          nonTaxableSubtotalCents += lineTotal;
        }
      } else {
        nonTaxableSubtotalCents += lineTotal;
      }
    }

    const rawDiscount = Math.trunc(doc.discountCents || 0);
    const appliedDiscountCents = subtotalCents <= 0 ? 0 : clampInt(rawDiscount, 0, subtotalCents);

    let taxableDiscountCents = 0;
    let nonTaxableDiscountCents = 0;
    if (subtotalCents === 0 || appliedDiscountCents === 0) {
      taxableDiscountCents = 0;
      nonTaxableDiscountCents = 0;
    } else if (taxableSubtotalCents === subtotalCents) {
      taxableDiscountCents = appliedDiscountCents;
      nonTaxableDiscountCents = 0;
    } else if (taxableSubtotalCents === 0) {
      taxableDiscountCents = 0;
      nonTaxableDiscountCents = appliedDiscountCents;
    } else {
      taxableDiscountCents = clampInt(
        roundHalfUpMulDiv(appliedDiscountCents, taxableSubtotalCents, subtotalCents),
        0,
        taxableSubtotalCents
      );
      nonTaxableDiscountCents = appliedDiscountCents - taxableDiscountCents;
    }

    const taxableBasisCents = taxableSubtotalCents - taxableDiscountCents;
    const nonTaxableBasisCents = nonTaxableSubtotalCents - nonTaxableDiscountCents;

    const safeTax1Ppm = (doc.tax1Ppm || 0) < 0 ? 0 : Math.trunc(doc.tax1Ppm || 0);
    const safeTax2Ppm = (doc.tax2Ppm || 0) < 0 ? 0 : Math.trunc(doc.tax2Ppm || 0);

    let tax1Cents = 0;
    let tax2Cents = 0;
    let totalTaxCents = 0;

    if (effectiveTaxMode !== 'lumpSumZeroBilled' && taxableBasisCents > 0) {
      if (doc.taxCalcMode === 'separateLineTaxes') {
        tax1Cents = applyPpmHalfUp(taxableBasisCents, safeTax1Ppm);
        tax2Cents = applyPpmHalfUp(taxableBasisCents, safeTax2Ppm);
        totalTaxCents = tax1Cents + tax2Cents;
      } else {
        const combinedPpm = safeTax1Ppm + safeTax2Ppm;
        totalTaxCents = applyPpmHalfUp(taxableBasisCents, combinedPpm);
        if (combinedPpm === 0 || totalTaxCents === 0) {
          tax1Cents = 0;
          tax2Cents = 0;
        } else if (safeTax2Ppm === 0) {
          tax1Cents = totalTaxCents;
          tax2Cents = 0;
        } else if (safeTax1Ppm === 0) {
          tax1Cents = 0;
          tax2Cents = totalTaxCents;
        } else {
          tax1Cents = clampInt(
            roundHalfUpMulDiv(totalTaxCents, safeTax1Ppm, combinedPpm),
            0,
            totalTaxCents
          );
          tax2Cents = totalTaxCents - tax1Cents;
        }
      }
    }

    const grandTotalCents = subtotalCents - appliedDiscountCents + totalTaxCents;
    const depositCents = (doc.depositCents || 0) < 0 ? 0 : Math.trunc(doc.depositCents || 0);
    const balanceDueCents = grandTotalCents - depositCents;
    const isCreditDue = balanceDueCents < 0;
    const creditDueCents = isCreditDue ? -balanceDueCents : 0;

    const effectiveRegion = String(regionCode ?? activeProfile?.regionCode ?? '').trim().toUpperCase();
    const mustRenderTaxLine =
      (effectiveTaxMode !== 'lumpSumZeroBilled' && (safeTax1Ppm > 0 || safeTax2Ppm > 0)) ||
      effectiveRegion === 'WA';

    const caDepositCapCents = grandTotalCents > 0
      ? Math.min(100000, roundHalfUpMulDiv(grandTotalCents, 10, 100))
      : 0;
    const caDepositCapWarning = effectiveRegion === 'CA' && grandTotalCents > 0 && depositCents > caDepositCapCents;

    return {
      effectiveTaxMode,
      lumpSumBlocked,
      subtotalCents,
      taxableSubtotalCents,
      nonTaxableSubtotalCents,
      appliedDiscountCents,
      taxableDiscountCents,
      nonTaxableDiscountCents,
      taxableBasisCents,
      nonTaxableBasisCents,
      tax1Cents,
      tax2Cents,
      totalTaxCents,
      grandTotalCents,
      depositCents,
      balanceDueCents,
      isCreditDue,
      creditDueCents,
      balanceLabelKey: isCreditDue ? 'credit_due_overpaid' : 'balance_due',
      mustRenderTaxLine,
      caDepositCapWarning,
      caDepositCapCents,
      lineTotalsCents,
    };
  }

  function groupThousands(digits) {
    if (digits.length <= 3) return digits;
    let out = '';
    for (let i = 0; i < digits.length; i++) {
      if (i > 0 && (digits.length - i) % 3 === 0) out += ',';
      out += digits[i];
    }
    return out;
  }

  function currencySymbolFor(currencyCode = 'USD') {
    const code = String(currencyCode || 'USD').trim().toUpperCase();
    if (code === 'CAD') return 'CA$';
    if (code === 'USD' || code === '') return '$';
    return `${code} `;
  }

  function formatCents(cents, { currencyCode = 'USD', includeSymbol = true } = {}) {
    const isNegative = cents < 0;
    const absCents = isNegative ? -cents : cents;
    const whole = Math.trunc(absCents / 100);
    const frac = String(absCents % 100).padStart(2, '0');
    const groupedWhole = groupThousands(String(whole));
    const prefix = includeSymbol ? currencySymbolFor(currencyCode) : '';
    const sign = isNegative ? '-' : '';
    return `${sign}${prefix}${groupedWhole}.${frac}`;
  }

  function formatBpsPercent(bps) {
    const isNegative = bps < 0;
    const abs = isNegative ? -bps : bps;
    const whole = Math.trunc(abs / 100);
    const rem = abs % 100;
    if (rem === 0) return `${isNegative ? '-' : ''}${whole}%`;
    return `${isNegative ? '-' : ''}${whole}.${String(rem).padStart(2, '0').replace(/0+$/, '')}%`;
  }

  function formatPpmPercent(ppm) {
    if (ppm === 0) return '0%';
    const isNegative = ppm < 0;
    const absPpm = isNegative ? -ppm : ppm;
    const whole = Math.trunc(absPpm / 10000);
    const rem = absPpm % 10000;
    if (rem === 0) return `${isNegative ? '-' : ''}${whole}%`;
    let frac = String(rem).padStart(4, '0').replace(/0+$/, '');
    return `${isNegative ? '-' : ''}${whole}.${frac}%`;
  }

  const STARTER_TAX_PROFILES = [
    {
      id: 'us_tx_separated',
      regionCode: 'TX',
      currencyCode: 'USD',
      label: 'TX Separated T&M (8.25% Materials)',
      taxMode: 'taxableItemsOnly',
      taxCalcMode: 'combinedSingleBasis',
      tax1Label: 'TX Sales Tax',
      tax1Ppm: 82500,
      tax2Label: '',
      tax2Ppm: 0,
      allowLumpSum: true,
    },
    {
      id: 'us_tx_commercial',
      regionCode: 'TX',
      currencyCode: 'USD',
      label: 'TX Commercial / Nonresidential (8.25% All)',
      taxMode: 'allTaxable',
      taxCalcMode: 'combinedSingleBasis',
      tax1Label: 'TX Sales Tax',
      tax1Ppm: 82500,
      tax2Label: '',
      tax2Ppm: 0,
      allowLumpSum: false,
    },
    {
      id: 'us_ny_repair',
      regionCode: 'NY',
      currencyCode: 'USD',
      label: 'NY Repair & Maintenance (8.875% All)',
      taxMode: 'allTaxable',
      taxCalcMode: 'combinedSingleBasis',
      tax1Label: 'NY Sales Tax',
      tax1Ppm: 88750,
      tax2Label: '',
      tax2Ppm: 0,
      allowLumpSum: false,
    },
    {
      id: 'us_wa_retail',
      regionCode: 'WA',
      currencyCode: 'USD',
      label: 'WA Retail Contracting (10.25% All — No Lump-Sum)',
      taxMode: 'allTaxable',
      taxCalcMode: 'combinedSingleBasis',
      tax1Label: 'WA Retail Sales Tax',
      tax1Ppm: 102500,
      tax2Label: '',
      tax2Ppm: 0,
      allowLumpSum: false,
    },
    {
      id: 'us_ca_deposit_guard',
      regionCode: 'CA',
      currencyCode: 'USD',
      label: 'CA Fixtures & Materials (8.25% + B&P §7159 Guard)',
      taxMode: 'taxableItemsOnly',
      taxCalcMode: 'combinedSingleBasis',
      tax1Label: 'CA Sales Tax',
      tax1Ppm: 82500,
      tax2Label: '',
      tax2Ppm: 0,
      allowLumpSum: true,
    },
    {
      id: 'us_fl_real_property',
      regionCode: 'FL',
      currencyCode: 'USD',
      label: 'FL Real Property Lump-Sum ($0 Tax to Customer)',
      taxMode: 'lumpSumZeroBilled',
      taxCalcMode: 'combinedSingleBasis',
      tax1Label: 'FL Sales Tax',
      tax1Ppm: 70000,
      tax2Label: '',
      tax2Ppm: 0,
      allowLumpSum: true,
    },
    {
      id: 'ca_on_hst',
      regionCode: 'CA-ON',
      currencyCode: 'CAD',
      label: 'Canada ON (13% HST)',
      taxMode: 'allTaxable',
      taxCalcMode: 'separateLineTaxes',
      tax1Label: 'HST',
      tax1Ppm: 130000,
      tax2Label: '',
      tax2Ppm: 0,
      allowLumpSum: false,
    },
    {
      id: 'ca_ns_hst',
      regionCode: 'CA-NS',
      currencyCode: 'CAD',
      label: 'Canada NS (14% HST — Apr 2025)',
      taxMode: 'allTaxable',
      taxCalcMode: 'separateLineTaxes',
      tax1Label: 'HST',
      tax1Ppm: 140000,
      tax2Label: '',
      tax2Ppm: 0,
      allowLumpSum: false,
    },
    {
      id: 'ca_qc_gst_qst',
      regionCode: 'CA-QC',
      currencyCode: 'CAD',
      label: 'Canada QC (5% GST + 9.975% QST Non-Compounded)',
      taxMode: 'allTaxable',
      taxCalcMode: 'separateLineTaxes',
      tax1Label: 'GST',
      tax1Ppm: 50000,
      tax2Label: 'QST',
      tax2Ppm: 99750,
      allowLumpSum: false,
    },
    {
      id: 'ca_bc_gst_pst',
      regionCode: 'CA-BC',
      currencyCode: 'CAD',
      label: 'Canada BC (5% GST + 7% PST Select Items)',
      taxMode: 'taxableItemsOnly',
      taxCalcMode: 'separateLineTaxes',
      tax1Label: 'GST',
      tax1Ppm: 50000,
      tax2Label: 'PST',
      tax2Ppm: 70000,
      allowLumpSum: true,
    },
    {
      id: 'ca_mb_gst_rst',
      regionCode: 'CA-MB',
      currencyCode: 'CAD',
      label: 'Canada MB (5% GST + 7% RST Select Items)',
      taxMode: 'taxableItemsOnly',
      taxCalcMode: 'separateLineTaxes',
      tax1Label: 'GST',
      tax1Ppm: 50000,
      tax2Label: 'RST',
      tax2Ppm: 70000,
      allowLumpSum: true,
    },
    {
      id: 'ca_sk_gst_pst',
      regionCode: 'CA-SK',
      currencyCode: 'CAD',
      label: 'Canada SK (5% GST + 6% PST All)',
      taxMode: 'allTaxable',
      taxCalcMode: 'separateLineTaxes',
      tax1Label: 'GST',
      tax1Ppm: 50000,
      tax2Label: 'PST',
      tax2Ppm: 60000,
      allowLumpSum: false,
    },
    {
      id: 'ca_small_supplier',
      regionCode: 'CA-SMALL',
      currencyCode: 'CAD',
      label: 'Canada Small Supplier (<$30k CAD, 0% Tax)',
      taxMode: 'lumpSumZeroBilled',
      taxCalcMode: 'separateLineTaxes',
      tax1Label: 'GST/HST',
      tax1Ppm: 0,
      tax2Label: '',
      tax2Ppm: 0,
      allowLumpSum: true,
    },
  ];

  const api = {
    roundHalfUpDiv,
    roundHalfUpMulDiv,
    multiplyQtyMillisByCents,
    applyPpmHalfUp,
    quotePriceFromMarginBps,
    quotePriceFromMarkupBps,
    isLumpSumAllowed,
    resolveEffectiveTaxMode,
    calculateQuote,
    formatCents,
    formatBpsPercent,
    formatPpmPercent,
    STARTER_TAX_PROFILES,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    global.FieldQuoteEngine = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
