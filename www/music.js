/* Muziek-logica: noten lezen, namen geven, MIDI-bestanden inlezen. Geen afhankelijkheden. */
(function () {
  'use strict';

  var KB_LOW = 36;   // C2  - laagste toets van een keyboard met 61 toetsen
  var KB_HIGH = 96;  // C7  - hoogste toets
  var LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  var LETTER_PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  var SOLFEGE = { C: 'Do', D: 'Re', E: 'Mi', F: 'Fa', G: 'Sol', A: 'La', B: 'Si' };
  var SOLFEGE_IN = { do: 'C', re: 'D', mi: 'E', fa: 'F', sol: 'G', so: 'G', la: 'A', si: 'B', ti: 'B' };
  var SHARP_SPELL = [['C', 0], ['C', 1], ['D', 0], ['D', 1], ['E', 0], ['F', 0], ['F', 1], ['G', 0], ['G', 1], ['A', 0], ['A', 1], ['B', 0]];
  var FLAT_SPELL = [['C', 0], ['D', -1], ['D', 0], ['E', -1], ['E', 0], ['F', 0], ['G', -1], ['G', 0], ['A', -1], ['A', 0], ['B', -1], ['B', 0]];

  function isBlack(midi) { return [1, 3, 6, 8, 10].indexOf(((midi % 12) + 12) % 12) >= 0; }
  function octaveOf(midi) { return Math.floor(midi / 12) - 1; }

  /* Spelling = { letter: 'C'..'B', acc: -1|0|1 } */
  function spell(midi, preferFlats) {
    var s = (preferFlats ? FLAT_SPELL : SHARP_SPELL)[((midi % 12) + 12) % 12];
    return { letter: s[0], acc: s[1] };
  }

  function accText(acc) { return acc > 0 ? '♯' : acc < 0 ? '♭' : ''; }

  /* Naam voor op het scherm. opts: { solfege, octave } */
  function noteName(ev, opts) {
    var base = opts && opts.solfege ? SOLFEGE[ev.letter] : ev.letter;
    var name = base + accText(ev.acc);
    if (opts && opts.octave) name += octOf(ev);
    return name;
  }

  /* Octaaf zoals geschreven (Cb4 blijft octaaf 4, ook al klinkt hij als B3). */
  function octOf(ev) { return typeof ev.octave === 'number' ? ev.octave : octaveOf(ev.midi); }

  /* Eén token lezen: C4, c#4, Bb3, Fis4, Bes3, Sol4, Re#5, R, -, met optioneel :duur */
  var TOKEN = /^(do|re|mi|fa|sol|so|la|si|ti|[a-g])(is|es|s|#|b|♯|♭)?(-?\d)?$/i;

  function parseToken(tok, lastOctave) {
    var dur = 1;
    var parts = tok.split(':');
    if (parts.length > 2) return null;
    if (parts.length === 2) {
      var d = parseFloat(parts[1].replace(',', '.'));
      if (!(d > 0) || d > 32) return null;
      dur = d;
    }
    var body = parts[0];
    if (/^(r|rust|-|_|x)$/i.test(body)) return { rest: true, dur: dur };
    var m = TOKEN.exec(body);
    if (!m) return null;
    var head = m[1].toLowerCase();
    var letter = head.length > 1 ? SOLFEGE_IN[head] : head.toUpperCase();
    var accTok = (m[2] || '').toLowerCase();
    var acc = 0;
    if (accTok === '#' || accTok === 'is' || accTok === '♯') acc = 1;
    else if (accTok === 'b' || accTok === 'es' || accTok === 's' || accTok === '♭') acc = -1;
    var octave = m[3] !== undefined ? parseInt(m[3], 10) : lastOctave;
    var midi = (octave + 1) * 12 + LETTER_PC[letter] + acc;
    return { midi: midi, letter: letter, acc: acc, dur: dur, octave: octave };
  }

  /* Hele notenregel lezen. Geeft { events, errors, lines } terug.
     Een octaaf dat je weglaat, neemt het vorige over (begint bij 4). */
  function parseNotes(text) {
    var events = [];
    var errors = [];
    var line = 0;
    var lastOctave = 4;
    var raw = String(text || '').replace(/\r/g, '').split('\n');
    raw.forEach(function (rawLine, li) {
      if (li > 0 && events.length && events[events.length - 1].line === line) line++;
      rawLine.replace(/[,;]/g, ' ').split(/\s+/).forEach(function (tok) {
        if (!tok) return;
        if (tok === '|' || tok === '/') {
          if (events.length && events[events.length - 1].line === line) line++;
          return;
        }
        var bars = tok.split('|');
        bars.forEach(function (t, bi) {
          if (bi > 0 && events.length && events[events.length - 1].line === line) line++;
          if (!t) return;
          var ev = parseToken(t, lastOctave);
          if (!ev) { errors.push(t); return; }
          if (!ev.rest) {
            lastOctave = ev.octave;
            if (ev.midi < KB_LOW || ev.midi > KB_HIGH) { errors.push(t + ' (buiten de 61 toetsen)'); return; }
          }
          ev.line = line;
          ev.index = events.length;
          events.push(ev);
        });
      });
    });
    return { events: events, errors: errors, lines: events.length ? events[events.length - 1].line + 1 : 0 };
  }

  /* Terug naar tekst (voor de editor en na MIDI-import). */
  function fmtDur(d) {
    var r = Math.round(d * 100) / 100;
    return r === 1 ? '' : ':' + String(r);
  }
  function eventsToText(events) {
    var out = [];
    var line = -1;
    events.forEach(function (ev) {
      if (line >= 0 && ev.line !== line) out.push('|');
      line = ev.line;
      if (ev.rest) out.push('R' + fmtDur(ev.dur));
      else out.push(ev.letter + (ev.acc > 0 ? '#' : ev.acc < 0 ? 'b' : '') + octOf(ev) + fmtDur(ev.dur));
    });
    return out.join(' ').replace(/ \| /g, ' |\n');
  }

  /* Transponeren in halve tonen. Houdt het liedje binnen de 61 toetsen. */
  function transpose(events, semis, preferFlats) {
    if (!semis) return events;
    return events.map(function (ev) {
      if (ev.rest) return ev;
      var midi = ev.midi + semis;
      while (midi < KB_LOW) midi += 12;
      while (midi > KB_HIGH) midi -= 12;
      var s = spell(midi, preferFlats);
      return { midi: midi, letter: s.letter, acc: s.acc, dur: ev.dur, line: ev.line, index: ev.index };
    });
  }

  function range(events) {
    var lo = Infinity, hi = -Infinity;
    events.forEach(function (ev) { if (!ev.rest) { lo = Math.min(lo, ev.midi); hi = Math.max(hi, ev.midi); } });
    return lo === Infinity ? null : { lo: lo, hi: hi };
  }

  /* ---------- MIDI-bestanden ---------- */

  function parseMidiFile(buffer) {
    var d = new DataView(buffer);
    var p = 0;
    function need(n) { if (p + n > d.byteLength) throw new Error('Het MIDI-bestand is onvolledig.'); }
    function str(n) { need(n); var s = ''; for (var i = 0; i < n; i++) s += String.fromCharCode(d.getUint8(p + i)); p += n; return s; }
    function u8() { need(1); return d.getUint8(p++); }
    function u16() { need(2); var v = d.getUint16(p); p += 2; return v; }
    function u32() { need(4); var v = d.getUint32(p); p += 4; return v; }
    function vlq() { var v = 0, b, n = 0; do { b = u8(); v = (v * 128) + (b & 0x7f); n++; } while ((b & 0x80) && n < 4); return v; }

    if (str(4) !== 'MThd') throw new Error('Dit is geen MIDI-bestand (.mid / .midi).');
    var hlen = u32();
    var format = u16();
    var ntracks = u16();
    var division = u16();
    p += hlen - 6;
    if (division & 0x8000) throw new Error('Dit MIDI-bestand gebruikt SMPTE-tijd; dat wordt niet ondersteund.');

    var parts = {}; // sleutel: spoor-kanaal
    var trackNames = [];
    var tempo = 0;  // microseconden per kwartnoot
    for (var t = 0; t < ntracks && p + 8 <= d.byteLength; t++) {
      var id = str(4);
      var len = u32();
      var end = Math.min(p + len, d.byteLength);
      if (id !== 'MTrk') { p = end; continue; }
      var tick = 0, status = 0, name = '';
      var open = {};
      while (p < end) {
        tick += vlq();
        var b = d.getUint8(p);
        if (b & 0x80) { status = b; p++; }
        else if (!status) { p++; continue; }
        if (status === 0xFF) {
          var type = u8(); var l = vlq();
          if (type === 0x03 && !name) { name = str(Math.min(l, 64)); p += Math.max(0, l - 64); }
          else if (type === 0x51 && l === 3 && !tempo) { tempo = (u8() << 16) | (u8() << 8) | u8(); }
          else p += l;
          status = 0;
          if (type === 0x2F) break;
        } else if (status === 0xF0 || status === 0xF7) {
          p += vlq(); status = 0;
        } else {
          var hi = status & 0xF0, ch = status & 0x0F;
          var a = u8();
          var v = (hi === 0xC0 || hi === 0xD0) ? 0 : u8();
          if (hi === 0x90 || hi === 0x80) {
            var key = t + '-' + ch;
            var part = parts[key] || (parts[key] = { track: t, channel: ch, notes: [] });
            var nk = ch * 128 + a;
            if (hi === 0x90 && v > 0) {
              var n = { midi: a, start: tick, end: -1 };
              part.notes.push(n);
              (open[nk] = open[nk] || []).push(n);
            } else if (open[nk] && open[nk].length) {
              open[nk].shift().end = tick;
            }
          }
        }
      }
      p = end;
      Object.keys(open).forEach(function (k) { open[k].forEach(function (n) { if (n.end < 0) n.end = tick; }); });
      trackNames[t] = name.replace(/[^\x20-\x7e -ÿ]/g, '').trim();
    }

    var list = Object.keys(parts).map(function (k) {
      var pt = parts[k];
      var sum = 0; pt.notes.forEach(function (n) { sum += n.midi; });
      pt.avg = pt.notes.length ? sum / pt.notes.length : 0;
      pt.name = trackNames[pt.track] || '';
      pt.drums = pt.channel === 9;
      return pt;
    }).filter(function (pt) { return pt.notes.length > 0; });
    list.sort(function (a, b) { return a.track - b.track || a.channel - b.channel; });
    if (!list.length) throw new Error('Er staan geen noten in dit MIDI-bestand.');
    var bpm = tempo ? Math.round(60000000 / tempo) : 100;
    return { format: format, division: division, parts: list, bpm: Math.max(40, Math.min(220, bpm)) };
  }

  /* Beste gok voor de melodie: spoor met een naam als "melody", anders het hoogste spoor met genoeg noten. */
  function guessMelodyPart(midi) {
    var parts = midi.parts.filter(function (p) { return !p.drums; });
    if (!parts.length) return -1;
    var named = parts.filter(function (p) { return /melod|lead|vocal|voice|zang|solo|right|rechts|tune/i.test(p.name); });
    if (named.length) return midi.parts.indexOf(named[0]);
    var max = Math.max.apply(null, parts.map(function (p) { return p.notes.length; }));
    var best = null;
    parts.forEach(function (p) {
      if (p.notes.length >= max * 0.2 && (!best || p.avg > best.avg)) best = p;
    });
    return midi.parts.indexOf(best);
  }

  /* Melodie maken: per aanslag de hoogste noot, duur afgerond op zestienden. partIndex -1 = alle sporen samen. */
  function extractMelody(midi, partIndex, maxNotes) {
    maxNotes = maxNotes || 1500;
    var src = [];
    midi.parts.forEach(function (p, i) {
      if (p.drums) return;
      if (partIndex >= 0 && i !== partIndex) return;
      src = src.concat(p.notes);
    });
    if (!src.length) return { events: [], truncated: false, shifted: 0 };
    src.sort(function (a, b) { return a.start - b.start || b.midi - a.midi; });
    var div = midi.division;
    var tol = div / 16;
    var onsets = [];
    src.forEach(function (n) {
      var last = onsets[onsets.length - 1];
      if (last && n.start - last.start <= tol) { if (n.midi > last.midi) { last.midi = n.midi; last.end = n.end; } }
      else onsets.push({ midi: n.midi, start: n.start, end: n.end });
    });
    var truncated = onsets.length > maxNotes;
    if (truncated) onsets = onsets.slice(0, maxNotes);

    function q(x) { return Math.max(0.25, Math.round(x * 4) / 4); }
    var events = [];
    var line = 0, beatsInLine = 0, notesInLine = 0;
    onsets.forEach(function (n, i) {
      var next = onsets[i + 1];
      var gap = next ? (next.start - n.start) / div : Math.max(1, (n.end - n.start) / div);
      var sound = Math.min(gap, Math.max(0.25, (n.end - n.start) / div));
      var rest = gap - sound;
      var noteDur = rest >= 0.5 ? q(sound) : q(gap);
      events.push({ midi: n.midi, dur: noteDur, line: line });
      beatsInLine += noteDur; notesInLine++;
      if (rest >= 0.5 && next) {
        events.push({ rest: true, dur: q(rest), line: line });
        beatsInLine += q(rest);
      }
      if (next && ((beatsInLine >= 16 && notesInLine >= 6) || (rest >= 1 && notesInLine >= 4))) {
        line++; beatsInLine = 0; notesInLine = 0;
      }
    });
    if (events.length && events[events.length - 1].rest) events.pop();

    // In het bereik van 61 toetsen schuiven (per octaaf).
    var notes = events.filter(function (e) { return !e.rest; });
    var lo = Math.min.apply(null, notes.map(function (e) { return e.midi; }));
    var hi = Math.max.apply(null, notes.map(function (e) { return e.midi; }));
    var shift = 0;
    while (hi + shift > KB_HIGH && lo + shift - 12 >= KB_LOW) shift -= 12;
    while (lo + shift < KB_LOW && hi + shift + 12 <= KB_HIGH) shift += 12;
    events.forEach(function (e, i) {
      e.index = i;
      if (e.rest) return;
      var m = e.midi + shift;
      while (m < KB_LOW) m += 12;
      while (m > KB_HIGH) m -= 12;
      var s = spell(m, false);
      e.midi = m; e.letter = s.letter; e.acc = s.acc;
    });
    return { events: events, truncated: truncated, shifted: shift / 12 };
  }

  window.KHMusic = {
    KB_LOW: KB_LOW, KB_HIGH: KB_HIGH, LETTERS: LETTERS,
    isBlack: isBlack, octaveOf: octaveOf, spell: spell, noteName: noteName, accText: accText,
    parseNotes: parseNotes, eventsToText: eventsToText, transpose: transpose, range: range,
    parseMidiFile: parseMidiFile, guessMelodyPart: guessMelodyPart, extractMelody: extractMelody
  };
})();
