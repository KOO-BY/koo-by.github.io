/* RosterDeck Static Web Engine — 1:1 parity with Flutter lib/global_shift/domain/
 * Pure client-side, zero network calls, zero external dependencies.
 */
(function (global) {
  "use strict";

  function euclideanMod(a, b) {
    var r = a % b;
    return r < 0 ? r + b : r;
  }

  function floorDiv(a, b) {
    return Math.floor(a / b);
  }

  // CivilDate represented as { y, m, d } with UTC epoch day arithmetic (zero local TZ drift)
  function toEpochDay(y, m, d) {
    return Math.floor(Date.UTC(y, m - 1, d) / 86400000);
  }

  function fromEpochDay(epochDay) {
    var dt = new Date(epochDay * 86400000);
    return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() };
  }

  function addDays(cd, delta) {
    return fromEpochDay(toEpochDay(cd.y, cd.m, cd.d) + delta);
  }

  // ISO weekday: Mon=1 .. Sun=7
  function isoWeekday(cd) {
    var wd = new Date(Date.UTC(cd.y, cd.m - 1, cd.d)).getUTCDay();
    return wd === 0 ? 7 : wd;
  }

  function pad2(n) {
    return n < 10 ? "0" + n : "" + n;
  }

  function fmtCompact(cd) {
    return "" + cd.y + pad2(cd.m) + pad2(cd.d);
  }

  function fmtIso(cd) {
    return cd.y + "-" + pad2(cd.m) + "-" + pad2(cd.d);
  }

  function parseIso(str) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec((str || "").trim());
    if (!m) return null;
    var y = parseInt(m[1], 10);
    var mo = parseInt(m[2], 10);
    var d = parseInt(m[3], 10);
    if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
    var check = fromEpochDay(toEpochDay(y, mo, d));
    if (check.y !== y || check.m !== mo || check.d !== d) return null;
    return check;
  }

  function daysInMonth(y, m) {
    return new Date(Date.UTC(y, m, 0)).getUTCDate();
  }

  function nthWeekdayOfMonth(y, m, targetIsoWd, n) {
    var first = { y: y, m: m, d: 1 };
    var firstWd = isoWeekday(first);
    var delta = euclideanMod(targetIsoWd - firstWd, 7);
    return addDays(first, delta + (n - 1) * 7);
  }

  function lastWeekdayOfMonth(y, m, targetIsoWd) {
    var lastDay = daysInMonth(y, m);
    var last = { y: y, m: m, d: lastDay };
    var lastWd = isoWeekday(last);
    var delta = euclideanMod(lastWd - targetIsoWd, 7);
    return addDays(last, -delta);
  }

  var TIMEZONES = [
    { id: "America/New_York", label: "New York / US Eastern (EST/EDT)", std: -300 },
    { id: "America/Chicago", label: "Chicago / US Central (CST/CDT)", std: -360 },
    { id: "America/Denver", label: "Denver / US Mountain (MST/MDT)", std: -420 },
    { id: "America/Los_Angeles", label: "Los Angeles / US Pacific (PST/PDT)", std: -480 },
    { id: "America/Phoenix", label: "Phoenix / Arizona (MST UTC-7, no DST)", std: -420 },
    { id: "America/Toronto", label: "Toronto / ON & QC (EST/EDT)", std: -300 },
    { id: "America/Vancouver", label: "Vancouver / BC (Permanent PCT UTC-7, 2026+)", std: -420 },
    { id: "America/Edmonton", label: "Edmonton / AB (MST/MDT)", std: -420 },
    { id: "America/Regina", label: "Regina / SK (CST UTC-6, no DST)", std: -360 },
    { id: "America/Halifax", label: "Halifax / Atlantic (AST/ADT)", std: -240 },
    { id: "Europe/London", label: "London / UK (GMT/BST)", std: 0 },
    { id: "Europe/Dublin", label: "Dublin / Ireland (GMT/IST)", std: 0 },
    { id: "Europe/Amsterdam", label: "Amsterdam / NL·BE (CET/CEST)", std: 60 },
    { id: "Australia/Sydney", label: "Sydney / NSW (AEST/AEDT)", std: 600 },
    { id: "Australia/Melbourne", label: "Melbourne / VIC (AEST/AEDT)", std: 600 },
    { id: "Australia/Brisbane", label: "Brisbane / QLD (AEST UTC+10, no DST)", std: 600 },
    { id: "Australia/Perth", label: "Perth / WA (AWST UTC+8, no DST)", std: 480 },
    { id: "Pacific/Auckland", label: "Auckland / NZ (NZST/NZDT)", std: 720 },
    { id: "UTC", label: "UTC (Fixed +00:00)", std: 0 }
  ];

  function stdOffsetMinutes(tzId) {
    for (var i = 0; i < TIMEZONES.length; i++) {
      if (TIMEZONES[i].id === tzId) return TIMEZONES[i].std;
    }
    return -300;
  }

  function northAmericaOffset(utcMinutes, year, stdOff) {
    var springLocal = toEpochDay(year, 3, nthWeekdayOfMonth(year, 3, 7, 2).d) * 1440 + 120;
    var springUtc = springLocal - stdOff;
    var fallLocal = toEpochDay(year, 11, nthWeekdayOfMonth(year, 11, 7, 1).d) * 1440 + 120;
    var fallUtc = fallLocal - (stdOff + 60);
    return utcMinutes >= springUtc && utcMinutes < fallUtc ? stdOff + 60 : stdOff;
  }

  function utcOffsetMinutesAtUtc(utcMinutes, tzId) {
    var dayFloor = floorDiv(utcMinutes, 1440);
    var year = fromEpochDay(dayFloor).y;
    switch (tzId) {
      case "UTC": return 0;
      case "America/Regina": return -360;
      case "America/Phoenix": return -420;
      case "Australia/Brisbane": return 600;
      case "Australia/Perth": return 480;
      case "America/Vancouver": {
        var cutoff = toEpochDay(2026, 3, 8) * 1440 + 600;
        if (utcMinutes >= cutoff) return -420;
        return northAmericaOffset(utcMinutes, year, -480);
      }
      case "America/Toronto":
      case "America/New_York":
        return northAmericaOffset(utcMinutes, year, -300);
      case "America/Chicago":
        return northAmericaOffset(utcMinutes, year, -360);
      case "America/Edmonton":
      case "America/Denver":
        return northAmericaOffset(utcMinutes, year, -420);
      case "America/Los_Angeles":
        return northAmericaOffset(utcMinutes, year, -480);
      case "America/Halifax":
        return northAmericaOffset(utcMinutes, year, -240);
      case "Europe/London":
      case "Europe/Dublin": {
        var bstS = toEpochDay(year, 3, lastWeekdayOfMonth(year, 3, 7).d) * 1440 + 60;
        var bstE = toEpochDay(year, 10, lastWeekdayOfMonth(year, 10, 7).d) * 1440 + 60;
        return utcMinutes >= bstS && utcMinutes < bstE ? 60 : 0;
      }
      case "Europe/Amsterdam": {
        var ceS = toEpochDay(year, 3, lastWeekdayOfMonth(year, 3, 7).d) * 1440 + 60;
        var ceE = toEpochDay(year, 10, lastWeekdayOfMonth(year, 10, 7).d) * 1440 + 60;
        return utcMinutes >= ceS && utcMinutes < ceE ? 120 : 60;
      }
      case "Pacific/Auckland": {
        var nzAprEnd = toEpochDay(year, 4, nthWeekdayOfMonth(year, 4, 7, 1).d) * 1440 - 600;
        var nzSepStart = toEpochDay(year, 9, lastWeekdayOfMonth(year, 9, 7).d) * 1440 - 600;
        return utcMinutes < nzAprEnd || utcMinutes >= nzSepStart ? 780 : 720;
      }
      case "Australia/Sydney":
      case "Australia/Melbourne": {
        var aprEnd = toEpochDay(year, 4, nthWeekdayOfMonth(year, 4, 7, 1).d) * 1440 - 480;
        var octStart = toEpochDay(year, 10, nthWeekdayOfMonth(year, 10, 7, 1).d) * 1440 - 480;
        return utcMinutes < aprEnd || utcMinutes >= octStart ? 660 : 600;
      }
      default:
        return northAmericaOffset(utcMinutes, year, -300);
    }
  }

  function localWallToUtcMinutes(cd, minuteOfDay, tzId) {
    var dayOffset = floorDiv(minuteOfDay, 1440);
    var normMin = euclideanMod(minuteOfDay, 1440);
    var normDate = addDays(cd, dayOffset);
    var localMin = toEpochDay(normDate.y, normDate.m, normDate.d) * 1440 + normMin;
    var std = stdOffsetMinutes(tzId);
    var approxUtc = localMin - std;
    var refined = utcOffsetMinutesAtUtc(approxUtc, tzId);
    return localMin - refined;
  }

  function computeShiftHours(cd, shift, tzId, mode) {
    if (!shift.isWorkday || shift.durationMinutes <= 0) {
      return {
        paidHours: 0,
        grossElapsedHours: 0,
        grossWallClockHours: 0,
        dstDeltaHours: 0,
        startDate: cd,
        startMinuteOfDay: 0,
        endDate: addDays(cd, 1),
        endMinuteOfDay: 0
      };
    }
    var endTotal = shift.startMinuteOfDay + shift.durationMinutes;
    var endDate = addDays(cd, floorDiv(endTotal, 1440));
    var endMin = euclideanMod(endTotal, 1440);
    var startUtc = localWallToUtcMinutes(cd, shift.startMinuteOfDay, tzId);
    var endUtc = localWallToUtcMinutes(endDate, endMin, tzId);
    var elapsedHours = (endUtc - startUtc) / 60;
    var wallHours = shift.durationMinutes / 60;
    var gross = mode === "actualElapsed" ? elapsedHours : wallHours;
    var paid = gross - shift.unpaidBreakMinutes / 60;
    return {
      paidHours: paid < 0 ? 0 : paid,
      grossElapsedHours: elapsedHours,
      grossWallClockHours: wallHours,
      dstDeltaHours: elapsedHours - wallHours,
      startDate: cd,
      startMinuteOfDay: shift.startMinuteOfDay,
      endDate: endDate,
      endMinuteOfDay: endMin
    };
  }

  function fmtOffset(mins) {
    var sign = mins >= 0 ? "+" : "-";
    var abs = Math.abs(mins);
    return sign + pad2(Math.floor(abs / 60)) + pad2(abs % 60);
  }

  function buildVTimezoneLines(tzId) {
    if (tzId === "America/Vancouver") {
      return [
        "BEGIN:VTIMEZONE", "TZID:America/Vancouver", "BEGIN:STANDARD",
        "DTSTART:20260308T030000", "TZOFFSETFROM:-0800", "TZOFFSETTO:-0700",
        "TZNAME:PCT", "END:STANDARD", "END:VTIMEZONE"
      ];
    }
    if (["America/Regina", "America/Phoenix", "Australia/Brisbane", "Australia/Perth", "UTC"].indexOf(tzId) >= 0) {
      var off = fmtOffset(stdOffsetMinutes(tzId));
      return [
        "BEGIN:VTIMEZONE", "TZID:" + tzId, "BEGIN:STANDARD",
        "DTSTART:19700101T000000", "TZOFFSETFROM:" + off, "TZOFFSETTO:" + off,
        "TZNAME:" + tzId.split("/").pop().toUpperCase(), "END:STANDARD", "END:VTIMEZONE"
      ];
    }
    if (tzId === "Europe/London") {
      return [
        "BEGIN:VTIMEZONE", "TZID:Europe/London",
        "BEGIN:DAYLIGHT", "TZOFFSETFROM:+0000", "TZOFFSETTO:+0100", "TZNAME:BST", "DTSTART:19810329T010000", "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU", "END:DAYLIGHT",
        "BEGIN:STANDARD", "TZOFFSETFROM:+0100", "TZOFFSETTO:+0000", "TZNAME:GMT", "DTSTART:19961027T020000", "RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU", "END:STANDARD",
        "END:VTIMEZONE"
      ];
    }
    if (tzId === "Europe/Dublin") {
      return [
        "BEGIN:VTIMEZONE", "TZID:Europe/Dublin",
        "BEGIN:DAYLIGHT", "TZOFFSETFROM:+0000", "TZOFFSETTO:+0100", "TZNAME:IST", "DTSTART:19810329T010000", "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU", "END:DAYLIGHT",
        "BEGIN:STANDARD", "TZOFFSETFROM:+0100", "TZOFFSETTO:+0000", "TZNAME:GMT", "DTSTART:19961027T020000", "RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU", "END:STANDARD",
        "END:VTIMEZONE"
      ];
    }
    if (tzId === "Europe/Amsterdam") {
      return [
        "BEGIN:VTIMEZONE", "TZID:Europe/Amsterdam",
        "BEGIN:DAYLIGHT", "TZOFFSETFROM:+0100", "TZOFFSETTO:+0200", "TZNAME:CEST", "DTSTART:19810329T020000", "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU", "END:DAYLIGHT",
        "BEGIN:STANDARD", "TZOFFSETFROM:+0200", "TZOFFSETTO:+0100", "TZNAME:CET", "DTSTART:19961027T030000", "RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU", "END:STANDARD",
        "END:VTIMEZONE"
      ];
    }
    if (tzId === "Pacific/Auckland") {
      return [
        "BEGIN:VTIMEZONE", "TZID:Pacific/Auckland",
        "BEGIN:DAYLIGHT", "TZOFFSETFROM:+1200", "TZOFFSETTO:+1300", "TZNAME:NZDT", "DTSTART:20070930T020000", "RRULE:FREQ=YEARLY;BYMONTH=9;BYDAY=-1SU", "END:DAYLIGHT",
        "BEGIN:STANDARD", "TZOFFSETFROM:+1300", "TZOFFSETTO:+1200", "TZNAME:NZST", "DTSTART:20080406T030000", "RRULE:FREQ=YEARLY;BYMONTH=4;BYDAY=1SU", "END:STANDARD",
        "END:VTIMEZONE"
      ];
    }
    if (tzId === "Australia/Sydney" || tzId === "Australia/Melbourne") {
      return [
        "BEGIN:VTIMEZONE", "TZID:" + tzId,
        "BEGIN:DAYLIGHT", "TZOFFSETFROM:+1000", "TZOFFSETTO:+1100", "TZNAME:AEDT", "DTSTART:20081005T020000", "RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=1SU", "END:DAYLIGHT",
        "BEGIN:STANDARD", "TZOFFSETFROM:+1100", "TZOFFSETTO:+1000", "TZNAME:AEST", "DTSTART:20080406T030000", "RRULE:FREQ=YEARLY;BYMONTH=4;BYDAY=1SU", "END:STANDARD",
        "END:VTIMEZONE"
      ];
    }
    var s = stdOffsetMinutes(tzId);
    return [
      "BEGIN:VTIMEZONE", "TZID:" + tzId,
      "BEGIN:DAYLIGHT", "TZOFFSETFROM:" + fmtOffset(s), "TZOFFSETTO:" + fmtOffset(s + 60), "TZNAME:DT", "DTSTART:20070311T020000", "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU", "END:DAYLIGHT",
      "BEGIN:STANDARD", "TZOFFSETFROM:" + fmtOffset(s + 60), "TZOFFSETTO:" + fmtOffset(s), "TZNAME:ST", "DTSTART:20071104T020000", "RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU", "END:STANDARD",
      "END:VTIMEZONE"
    ];
  }

  function escapeIcs(raw) {
    return String(raw)
      .replace(/\\/g, "\\\\")
      .replace(/;/g, "\\;")
      .replace(/,/g, "\\,")
      .replace(/\r\n|\n|\r/g, "\\n");
  }

  function foldIcsLine(line) {
    var encoder = new TextEncoder();
    if (encoder.encode(line).length <= 75) return line;
    var out = "";
    var cur = 0;
    var first = true;
    var chars = Array.from(line);
    for (var i = 0; i < chars.length; i++) {
      var ch = chars[i];
      var b = encoder.encode(ch).length;
      var lim = first ? 75 : 74;
      if (cur + b > lim && cur > 0) {
        out += "\r\n ";
        cur = 0;
        first = false;
      }
      out += ch;
      cur += b;
    }
    return out;
  }

  function generateIcs(opts) {
    // opts: { id, name, cycleCodes, anchorDate, shiftTypes, year, tzId, hoursMode, timeMode, includeOff }
    var start = { y: opts.year, m: 1, d: 1 };
    var end = { y: opts.year, m: 12, d: 31 };
    var totalDays = toEpochDay(end.y, end.m, end.d) - toEpochDay(start.y, start.m, start.d) + 1;
    var anchorDay = toEpochDay(opts.anchorDate.y, opts.anchorDate.m, opts.anchorDate.d);
    var cycleLen = opts.cycleCodes.length;
    var stamp = fmtCompact(start) + "T000000Z";

    var lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Jisik Gongbang//RosterDeck 2.0//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "X-WR-CALNAME:" + escapeIcs(opts.name)
    ];

    if (opts.timeMode === "explicitTzid") {
      lines.push("X-WR-TIMEZONE:" + opts.tzId);
      var vt = buildVTimezoneLines(opts.tzId);
      for (var k = 0; k < vt.length; k++) lines.push(vt[k]);
    }

    for (var i = 0; i < totalDays; i++) {
      var cd = addDays(start, i);
      var idx = euclideanMod(toEpochDay(cd.y, cd.m, cd.d) - anchorDay, cycleLen);
      var code = opts.cycleCodes[idx];
      var sh = opts.shiftTypes[code];
      if (!sh.isWorkday && !opts.includeOff) continue;

      lines.push("BEGIN:VEVENT");
      lines.push("UID:" + opts.id + "-" + fmtCompact(cd) + "-" + code + "@rosterdeck.local");
      lines.push("DTSTAMP:" + stamp);
      lines.push("SUMMARY:" + escapeIcs(sh.name + " (" + sh.code + ")"));

      if (!sh.isWorkday) {
        var nextD = addDays(cd, 1);
        lines.push("DTSTART;VALUE=DATE:" + fmtCompact(cd));
        lines.push("DTEND;VALUE=DATE:" + fmtCompact(nextD));
      } else {
        var hInfo = computeShiftHours(cd, sh, opts.tzId, opts.hoursMode);
        var sStr = fmtCompact(hInfo.startDate) + "T" + pad2(Math.floor(hInfo.startMinuteOfDay / 60)) + pad2(hInfo.startMinuteOfDay % 60) + "00";
        var eStr = fmtCompact(hInfo.endDate) + "T" + pad2(Math.floor(hInfo.endMinuteOfDay / 60)) + pad2(hInfo.endMinuteOfDay % 60) + "00";
        if (opts.timeMode === "explicitTzid") {
          lines.push("DTSTART;TZID=" + opts.tzId + ":" + sStr);
          lines.push("DTEND;TZID=" + opts.tzId + ":" + eStr);
        } else {
          lines.push("DTSTART:" + sStr);
          lines.push("DTEND:" + eStr);
        }
        lines.push("DESCRIPTION:" + escapeIcs(
          "Shift: " + sh.name + " (" + hInfo.paidHours.toFixed(2) + "h paid, " + opts.tzId + ")"
        ));
      }
      lines.push("END:VEVENT");
    }
    lines.push("END:VCALENDAR");
    return lines.map(foldIcsLine).join("\r\n") + "\r\n";
  }

  // Exact presets synced with lib/global_shift/domain/rotation_engine.dart
  var PRESETS = {
    dupont_28: {
      id: "dupont_28",
      name: "DuPont (28-day)",
      cycleCodes: [
        "N", "N", "N", "N", "O", "O", "O",
        "D", "D", "D", "O", "N", "N", "N",
        "O", "O", "O", "D", "D", "D", "D",
        "O", "O", "O", "O", "O", "O", "O"
      ],
      shiftTypes: {
        D: { code: "D", name: "Day Shift", startMinuteOfDay: 420, durationMinutes: 720, unpaidBreakMinutes: 0, isWorkday: true },
        N: { code: "N", name: "Night Shift", startMinuteOfDay: 1140, durationMinutes: 720, unpaidBreakMinutes: 0, isWorkday: true },
        O: { code: "O", name: "Off", startMinuteOfDay: 0, durationMinutes: 0, unpaidBreakMinutes: 0, isWorkday: false }
      },
      defaultTz: "America/New_York",
      weeklyOtThreshold: 40,
      annualTargetHours: null
    },
    ona_2d2n: {
      id: "ona_2d2n",
      name: "ONA 2D2N (9-day)",
      cycleCodes: ["D", "D", "N", "N", "O", "O", "O", "O", "O"],
      shiftTypes: {
        D: { code: "D", name: "Day Shift", startMinuteOfDay: 420, durationMinutes: 720, unpaidBreakMinutes: 45, isWorkday: true },
        N: { code: "N", name: "Night Shift", startMinuteOfDay: 1140, durationMinutes: 720, unpaidBreakMinutes: 45, isWorkday: true },
        O: { code: "O", name: "Off", startMinuteOfDay: 0, durationMinutes: 0, unpaidBreakMinutes: 0, isWorkday: false }
      },
      defaultTz: "America/Toronto",
      weeklyOtThreshold: 44,
      annualTargetHours: 1950.0
    }
  };

  function summarizeYear(preset, year, anchorDate, tzId, hoursMode, weekStartIsoWd) {
    var start = { y: year, m: 1, d: 1 };
    var end = { y: year, m: 12, d: 31 };
    var totalDays = toEpochDay(end.y, end.m, end.d) - toEpochDay(start.y, start.m, start.d) + 1;
    var anchorDay = toEpochDay(anchorDate.y, anchorDate.m, anchorDate.d);
    var cycleLen = preset.cycleCodes.length;

    var dayCount = 0, nightCount = 0, offCount = 0, dstShifts = 0;
    var paidHours = 0, overtimeHours = 0;
    var weekTotals = {};

    for (var i = 0; i < totalDays; i++) {
      var cd = addDays(start, i);
      var idx = euclideanMod(toEpochDay(cd.y, cd.m, cd.d) - anchorDay, cycleLen);
      var code = preset.cycleCodes[idx];
      var sh = preset.shiftTypes[code];
      if (code === "D") dayCount++;
      else if (code === "N") nightCount++;
      else offCount++;

      var h = computeShiftHours(cd, sh, tzId, hoursMode);
      paidHours += h.paidHours;
      if (Math.abs(h.dstDeltaHours) >= 0.001) dstShifts++;

      var wdDelta = euclideanMod(isoWeekday(cd) - weekStartIsoWd, 7);
      var wkStartKey = fmtIso(addDays(cd, -wdDelta));
      weekTotals[wkStartKey] = (weekTotals[wkStartKey] || 0) + h.paidHours;
    }

    var wkKeys = Object.keys(weekTotals).sort();
    for (var j = 0; j < wkKeys.length; j++) {
      var wH = weekTotals[wkKeys[j]];
      if (wH > preset.weeklyOtThreshold) {
        overtimeHours += (wH - preset.weeklyOtThreshold);
      }
    }

    return {
      totalDays: totalDays,
      dayShifts: dayCount,
      nightShifts: nightCount,
      offDays: offCount,
      paidHours: paidHours,
      overtimeHours: overtimeHours,
      dstAdjustedShifts: dstShifts,
      annualTargetHours: preset.annualTargetHours,
      annualShortfallHours: preset.annualTargetHours !== null ? Math.max(0, preset.annualTargetHours - paidHours) : null
    };
  }

  global.RosterDeckEngine = {
    TIMEZONES: TIMEZONES,
    PRESETS: PRESETS,
    toEpochDay: toEpochDay,
    fromEpochDay: fromEpochDay,
    addDays: addDays,
    isoWeekday: isoWeekday,
    euclideanMod: euclideanMod,
    daysInMonth: daysInMonth,
    fmtIso: fmtIso,
    fmtCompact: fmtCompact,
    parseIso: parseIso,
    utcOffsetMinutesAtUtc: utcOffsetMinutesAtUtc,
    computeShiftHours: computeShiftHours,
    summarizeYear: summarizeYear,
    generateIcs: generateIcs
  };
})(typeof window !== "undefined" ? window : globalThis);
