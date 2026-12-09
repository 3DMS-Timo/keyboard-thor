/* Keyboard Hulp - schermlogica */
(function () {
  'use strict';

  var M = window.KHMusic;
  var LIB = window.KH_SONGS || [];
  var CATS = ['Mijn liedjes', 'Kinderliedjes', 'Feest', 'Kerst', 'Klassiek'];
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---------- Opslag (mag ontbreken) ---------- */
  var store = {
    get: function (k, def) { try { var v = localStorage.getItem('kh.' + k); return v == null ? def : JSON.parse(v); } catch (e) { return def; } },
    set: function (k, v) { try { localStorage.setItem('kh.' + k, JSON.stringify(v)); } catch (e) { /* geen opslag */ } }
  };

  var settings = Object.assign(
    { naming: 'letters', acc: 'sharp', octave: false, colors: true, allLabels: true, sound: true, zoom: 'auto', midiIn: false },
    store.get('settings', {})
  );
  var mySongs = store.get('songs', []);
  if (!Array.isArray(mySongs)) mySongs = [];
  mySongs.forEach(function (s) { s.own = true; s.cat = 'Mijn liedjes'; });

  var state = { song: null, base: [], events: [], pos: 0, transpose: 0, bpm: 100, playing: false, timer: 0, practice: false, spellBy: {}, done: false };

  function saveSettings() { store.set('settings', settings); }
  function saveLast() { if (state.song) store.set('last', { id: state.song.id, pos: state.pos, tr: state.transpose }); }
  function allSongs() { return mySongs.concat(LIB); }
  function findSong(id) { return allSongs().filter(function (s) { return s.id === id; })[0]; }

  /* ---------- Geluid (Web Audio, eenvoudige pianoklank) ---------- */
  var audio = (function () {
    var ctx = null, master = null;
    function ensure() {
      if (!ctx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        try { ctx = new AC(); } catch (e) { return null; }
        master = ctx.createGain();
        master.gain.value = 0.55;
        var comp = ctx.createDynamicsCompressor();
        master.connect(comp); comp.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') ctx.resume().catch(function () {});
      return ctx;
    }
    function play(midi, secs) {
      if (!settings.sound) return;
      var c = ensure();
      if (!c) return;
      secs = Math.max(0.15, Math.min(secs || 0.6, 3));
      var t = c.currentTime + 0.005;
      var f = 440 * Math.pow(2, (midi - 69) / 12);
      var g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.5, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.22, t + 0.28);
      g.gain.setValueAtTime(0.22, t + Math.max(0.3, secs));
      g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.3, secs) + 0.5);
      var filt = c.createBiquadFilter();
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(Math.min(9000, f * 9), t);
      filt.frequency.exponentialRampToValueAtTime(Math.max(400, f * 2.5), t + secs + 0.4);
      filt.connect(g); g.connect(master);
      [[1, 'triangle', 1], [2, 'sine', 0.35], [3, 'sine', 0.12]].forEach(function (h) {
        var o = c.createOscillator();
        o.type = h[1]; o.frequency.value = f * h[0];
        var og = c.createGain(); og.gain.value = h[2];
        o.connect(og); og.connect(filt);
        o.start(t); o.stop(t + Math.max(0.3, secs) + 0.6);
      });
    }
    return { play: play, ensure: ensure };
  })();

  /* ---------- Namen ---------- */
  function nameOf(ev, withOct) { return M.noteName(ev, { solfege: settings.naming === 'solfege', octave: withOct }); }
  function keyEvent(midi) {
    var s = state.spellBy[midi] || M.spell(midi, settings.acc === 'flat');
    return { midi: midi, letter: s.letter, acc: s.acc };
  }
  function octNum(ev) { return typeof ev.octave === 'number' ? ev.octave : M.octaveOf(ev.midi); }
  function cur() { return state.events[state.pos]; }

  /* ---------- Liedje laden ---------- */
  function loadSong(song, keep) {
    stop();
    state.song = song;
    state.base = M.parseNotes(song.notes).events;
    state.transpose = keep && keep.tr ? keep.tr : 0;
    state.bpm = song.bpm || 100;
    applyTranspose();
    state.pos = keep && keep.pos ? Math.max(0, Math.min(keep.pos, state.events.length - 1)) : 0;
    state.done = false;
    renderHead();
    renderKeyboard();
    renderSheet();
    $('tempo').value = state.bpm; $('tempoVal').textContent = state.bpm;
    update(false);
  }

  function applyTranspose() {
    state.events = M.transpose(state.base, state.transpose, settings.acc === 'flat');
    state.spellBy = {};
    state.events.forEach(function (ev) { if (!ev.rest && !state.spellBy[ev.midi]) state.spellBy[ev.midi] = { letter: ev.letter, acc: ev.acc }; });
  }

  function renderHead() {
    var s = state.song;
    var notes = state.events.filter(function (e) { return !e.rest; });
    var r = M.range(state.events);
    $('songTitle').textContent = s.title;
    var bits = [];
    if (s.by) bits.push(s.by);
    bits.push(notes.length + ' noten');
    if (r) bits.push('van ' + nameOf(keyEvent(r.lo), true) + ' tot ' + nameOf(keyEvent(r.hi), true));
    $('songMeta').textContent = bits.join(' · ');
    $('lcdSong').textContent = s.title;
    $('btnEdit').setAttribute('aria-label', s.own ? 'Liedje bewerken' : 'Eigen kopie van dit liedje bewerken');
    var t = state.transpose;
    $('trVal').textContent = 'Toonhoogte ' + (t > 0 ? '+' + t : t);
    document.title = s.title + ' – Keyboard Hulp';
  }

  /* ---------- Keyboard (SVG, 61 toetsen: C2 t/m C7) ---------- */
  var kb = { w: 0, h: 0, x: {}, keys: {}, width: 0, avail: 0 };

  function whiteIndex(midi) { // aantal witte toetsen links van deze toets
    var n = 0;
    for (var m = M.KB_LOW; m < midi; m++) if (!M.isBlack(m)) n++;
    return n;
  }

  function zoomMode(avail) {
    if (settings.zoom === 'all' || settings.zoom === 'song') return settings.zoom;
    return avail / 36 >= 20 ? 'all' : 'song';
  }

  function renderKeyboard() {
    var wrap = $('keysWrap');
    kb.avail = wrap.clientWidth;
    var avail = Math.max(280, kb.avail);
    var mode = zoomMode(avail);
    var r = M.range(state.events);
    var w;
    if (mode === 'song' && r) {
      var span = whiteIndex(r.hi) - whiteIndex(r.lo) + 1 + (M.isBlack(r.hi) ? 1 : 0);
      w = Math.max(24, Math.min(68, avail / Math.max(span + 2, 10)));
    } else {
      w = Math.max(14, avail / 36);
    }
    w = Math.floor(w * 10) / 10;
    var h = Math.round(Math.max(120, Math.min(230, w * 5.6)));
    var bw = w * 0.6, bh = h * 0.62;
    var W = Math.ceil(w * 36), H = h + 8;
    kb.w = w; kb.h = h; kb.width = W; kb.x = {};
    $('zoomAll').setAttribute('aria-pressed', String(mode === 'all'));
    $('zoomSong').setAttribute('aria-pressed', String(mode === 'song'));

    var inSong = {};
    state.events.forEach(function (e) { if (!e.rest) inSong[e.midi] = true; });
    var flats = settings.acc === 'flat';
    var out = ['<defs><linearGradient id="gBlack" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#2b2c31"/><stop offset="0.85" stop-color="#0d0d0f"/><stop offset="1" stop-color="#3a3b41"/></linearGradient></defs>'];
    out.push('<rect x="0" y="0" width="' + W + '" height="7" fill="var(--felt)"/>');

    function keyMarkup(m, x, kw, kh, black) {
      var ev = inSong[m] ? keyEvent(m) : { midi: m, letter: M.spell(m, flats).letter, acc: M.spell(m, flats).acc };
      var isC = m % 12 === 0;
      var showOct = settings.octave || (isC && !inSong[m]);
      var label = nameOf(ev, showOct);
      var sr = black ? Math.min(Math.max(bw * 0.46, Math.min(9.5, w * 0.45)), 14) : Math.min(w * 0.4, 17);
      var cx = x + kw / 2;
      var cy = black ? 7 + kh - sr - Math.max(4, bw * 0.25) : 7 + kh - sr - Math.max(6, w * 0.3);
      var fs = Math.min(sr * 1.05, (sr * 2.1) / Math.max(1, label.length * 0.62));
      if (!inSong[m]) fs = Math.min(black ? 10 : 13, w * 0.42, (kw * 1.05) / Math.max(1, label.length * 0.62));
      var showLabel = inSong[m] || (settings.allLabels ? (!black || bw >= 15) : isC);
      if (fs < 7) showLabel = inSong[m];
      var cls = 'key ' + (black ? 'black' : 'white') + ' n-' + ev.letter + (inSong[m] ? ' in' : '');
      var s = '<g class="' + cls + '" data-m="' + m + '">';
      s += '<rect class="k" x="' + (x + 0.5) + '" y="' + (black ? 6 : 1) + '" width="' + (kw - 1) + '" height="' + (kh + (black ? 1 : 6)) + '" rx="' + Math.min(5, kw * 0.14) + '"/>';
      if (m === 60) s += '<circle class="mid" cx="' + cx + '" cy="' + (7 + Math.min(kh * 0.62 + 12, kh - 2 * sr - 18)) + '" r="2.5"/>';
      s += '<circle class="ring" cx="' + cx + '" cy="' + cy + '" r="' + (sr + 4) + '"/>';
      s += '<circle class="st" cx="' + cx + '" cy="' + cy + '" r="' + sr + '"/>';
      if (showLabel) s += '<text class="lb' + (isC && !inSong[m] ? ' c' : '') + '" x="' + cx + '" y="' + cy + '" font-size="' + fs.toFixed(1) + '">' + esc(label) + '</text>';
      return s + '</g>';
    }

    var wi = 0, m;
    for (m = M.KB_LOW; m <= M.KB_HIGH; m++) {
      if (M.isBlack(m)) continue;
      kb.x[m] = wi * w + w / 2;
      out.push(keyMarkup(m, wi * w, w, h, false));
      wi++;
    }
    wi = 0;
    for (m = M.KB_LOW; m <= M.KB_HIGH; m++) {
      if (!M.isBlack(m)) { wi++; continue; }
      var bx = wi * w - bw / 2;
      kb.x[m] = wi * w;
      out.push(keyMarkup(m, bx, bw, bh, true));
    }
    var svg = $('keys');
    svg.setAttribute('width', W);
    svg.setAttribute('height', H);
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.innerHTML = out.join('');
    kb.keys = {};
    Array.prototype.forEach.call(svg.querySelectorAll('.key'), function (g) { kb.keys[g.getAttribute('data-m')] = g; });

    if (mode === 'song' && r) {
      var mid = (kb.x[r.lo] + kb.x[r.hi]) / 2;
      wrap.scrollLeft = Math.max(0, mid - wrap.clientWidth / 2);
    }
  }

  function markKeys() {
    var c = cur(), n = nextNote();
    Object.keys(kb.keys).forEach(function (k) {
      var g = kb.keys[k], m = +k;
      g.classList.toggle('now', !!(c && !c.rest && c.midi === m && !state.done));
      g.classList.toggle('next', !!(n && n.midi === m && !(c && c.midi === m) && !state.done));
    });
    if (c && !c.rest) {
      var wrap = $('keysWrap');
      var x = kb.x[c.midi];
      if (x < wrap.scrollLeft + kb.w * 1.5 || x > wrap.scrollLeft + wrap.clientWidth - kb.w * 1.5) {
        wrap.scrollTo({ left: Math.max(0, x - wrap.clientWidth / 2), behavior: 'smooth' });
      }
    }
  }

  function nextNote() {
    for (var i = state.pos + 1; i < state.events.length; i++) if (!state.events[i].rest) return state.events[i];
    return null;
  }

  function flashKey(midi, cls) {
    var g = kb.keys[midi];
    if (!g) return;
    g.classList.remove('hit', 'wrong');
    g.classList.add(cls);
    clearTimeout(g._t);
    g._t = setTimeout(function () { g.classList.remove(cls); }, cls === 'wrong' ? 450 : 220);
  }

  /* ---------- Alle noten (bladmuziek met letters) ---------- */
  function renderSheet() {
    var lines = [];
    state.events.forEach(function (ev) { (lines[ev.line] = lines[ev.line] || []).push(ev); });
    lines = lines.filter(Boolean);
    if (!lines.length) { $('sheet').innerHTML = '<p class="empty-sheet">Dit liedje heeft nog geen noten.</p>'; return; }
    $('sheet').innerHTML = lines.map(function (evs, li) {
      return '<div class="line"><span class="ln">' + (li + 1) + '</span><div class="chips">' + evs.map(chip).join('') + '</div></div>';
    }).join('');
  }

  function chip(ev) {
    var d = Math.min(ev.dur, 4).toFixed(2);
    var tel = ev.dur === 1 ? '1 tel' : String(ev.dur).replace('.', ',') + ' tel';
    if (ev.rest) return '<button class="chip rest" type="button" data-i="' + ev.index + '" style="--d:' + d + '" aria-label="Rust, ' + tel + '">–</button>';
    var oct = settings.octave ? '<sub>' + octNum(ev) + '</sub>' : '';
    return '<button class="chip n-' + ev.letter + '" type="button" data-i="' + ev.index + '" style="--d:' + d + '" aria-label="Noot ' + (ev.index + 1) + ': ' + esc(nameOf(ev, true)) + ', ' + tel + '">' + esc(nameOf(ev, false)) + oct + '</button>';
  }

  function markSheet() {
    var chips = $('sheet').querySelectorAll('.chip');
    Array.prototype.forEach.call(chips, function (c) {
      var i = +c.getAttribute('data-i');
      c.classList.toggle('done', i < state.pos || state.done);
      c.classList.toggle('now', i === state.pos && !state.done);
    });
  }

  /* ---------- LCD ---------- */
  function renderLcd() {
    var total = state.events.length;
    var c = cur();
    var noteEl = $('lcdNote');
    if (!total) { noteEl.textContent = '--'; $('lcdNext').textContent = ''; $('lcdPos').textContent = ''; return; }
    var nNotes = 0, nHere = 0;
    state.events.forEach(function (e, i) { if (!e.rest) { nNotes++; if (i <= state.pos) nHere++; } });
    $('lcdPos').textContent = 'noot ' + Math.max(1, nHere) + '/' + nNotes;
    if (state.done) {
      noteEl.textContent = 'Klaar!';
      $('lcdNext').textContent = 'goed gedaan';
      return;
    }
    if (c.rest) noteEl.textContent = 'Rust';
    else {
      noteEl.textContent = nameOf(c, false);
      var sm = document.createElement('small');
      sm.textContent = String(octNum(c));
      noteEl.appendChild(sm);
    }
    var nxt = [];
    for (var i = state.pos + 1; i < total && nxt.length < 4; i++) if (!state.events[i].rest) nxt.push(nameOf(state.events[i], false));
    $('lcdNext').textContent = nxt.length ? (state.practice ? 'speel deze toets · dan ' : 'daarna ') + nxt.join(' ') : (state.practice ? 'laatste noot' : 'einde');
  }

  function update(sound) {
    renderLcd();
    markKeys();
    markSheet();
    var c = cur();
    if (sound && c && !c.rest && !state.done) audio.play(c.midi, c.dur * 60 / state.bpm);
    saveLast();
  }

  /* ---------- Navigeren en afspelen ---------- */
  function go(i, sound) {
    if (!state.events.length) return;
    state.done = false;
    state.pos = Math.max(0, Math.min(i, state.events.length - 1));
    update(sound !== false);
  }

  function step(dir) {
    if (state.done && dir < 0) { state.done = false; update(true); return; }
    if (dir > 0 && state.pos >= state.events.length - 1) { finish(); return; }
    go(state.pos + dir);
  }

  function finish() {
    stop();
    state.done = true;
    update(false);
  }

  function play() {
    if (!state.events.length) return;
    audio.ensure();
    if (state.practice) setPractice(false);
    if (state.done || state.pos >= state.events.length - 1) { state.done = false; state.pos = 0; }
    state.playing = true;
    document.body.classList.add('playing');
    $('playLabel').textContent = 'Pauze';
    tick(true);
  }

  function tick(first) {
    if (!state.playing) return;
    if (!first) {
      if (state.pos >= state.events.length - 1) { finish(); return; }
      state.pos++;
    }
    update(true);
    var c = cur();
    state.timer = setTimeout(function () { tick(false); }, c.dur * 60000 / state.bpm);
  }

  function stop() {
    state.playing = false;
    clearTimeout(state.timer);
    document.body.classList.remove('playing');
    $('playLabel').textContent = 'Afspelen';
  }

  function setPractice(on) {
    state.practice = on;
    $('practice').checked = on;
    if (on) {
      stop();
      skipRests();
    }
    renderLcd();
  }

  function skipRests() {
    while (cur() && cur().rest && state.pos < state.events.length - 1) state.pos++;
    update(false);
  }

  /* Een toets is gespeeld (op het scherm of op een echt MIDI-keyboard). */
  function keyPlayed(midi, fromMidi) {
    if (!fromMidi) audio.play(midi, 0.7);
    var c = cur();
    if (!state.practice || state.done || !c) { flashKey(midi, 'hit'); return; }
    if (c.rest) skipRests();
    c = cur();
    if (c.rest) { finish(); return; }
    if (c.midi === midi) {
      flashKey(midi, 'hit');
      if (state.pos >= state.events.length - 1) { finish(); toast('Goed gedaan! Je hebt het hele liedje gespeeld.'); return; }
      state.pos++;
      while (cur().rest && state.pos < state.events.length - 1) state.pos++;
      update(false);
    } else {
      flashKey(midi, 'wrong');
    }
  }

  /* ---------- Zoeken ---------- */
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }

  function search(q) {
    var nq = norm(q);
    var words = nq ? nq.split(' ') : [];
    var res = [];
    allSongs().forEach(function (s) {
      if (!words.length) { res.push({ s: s, score: 0 }); return; }
      var hay = [s.title].concat(s.aliases || []);
      var best = -1, alias = '';
      hay.forEach(function (h, i) {
        var nh = norm(h);
        if (!words.every(function (w) { return nh.indexOf(w) >= 0; })) return;
        var sc = (nh.indexOf(nq) === 0 ? 3 : nh.indexOf(nq) >= 0 ? 2 : 1) + (i === 0 ? 0.5 : 0);
        if (sc > best) { best = sc; alias = i ? h : ''; }
      });
      if (best < 0 && words.every(function (w) { return norm(hay.join(' ') + ' ' + (s.by || '')).indexOf(w) >= 0; })) best = 0.5;
      if (best >= 0) res.push({ s: s, score: best, alias: alias });
    });
    res.sort(function (a, b) { return b.score - a.score || (b.s.own ? 1 : 0) - (a.s.own ? 1 : 0) || a.s.title.localeCompare(b.s.title, 'nl'); });
    return res;
  }

  var resultIdx = -1;
  function itemHtml(r, i) {
    var s = r.s;
    var notes = M.parseNotes(s.notes).events.filter(function (e) { return !e.rest; });
    var first = notes[0];
    var sub = r.alias ? 'ook: ' + r.alias : (s.by || s.cat);
    var intro = notes.slice(0, 5).map(function (e) { return nameOf(e, false); }).join(' ');
    return '<button class="item ' + (first ? 'n-' + first.letter : '') + '" type="button" role="option" data-id="' + esc(s.id) + '" data-k="' + i + '" aria-selected="false">' +
      '<span class="dot"></span><span><span class="t">' + esc(s.title) + '</span><span class="s">' + esc(sub) + '</span></span>' +
      '<span class="n">' + esc(intro) + (notes.length > 5 ? ' …' : '') + '</span></button>';
  }

  function showResults() {
    var q = $('q').value;
    var res = search(q);
    var box = $('results');
    var html = '';
    if (!q.trim()) {
      var k = 0;
      CATS.forEach(function (cat) {
        var items = res.filter(function (r) { return r.s.cat === cat; });
        if (!items.length) return;
        html += '<h3>' + esc(cat) + '</h3>' + items.map(function (r) { return itemHtml(r, k++); }).join('');
      });
    } else if (res.length) {
      html = res.map(itemHtml).join('');
    }
    var actions = '<div class="acts"><button class="btn ghost" type="button" data-act="new">Zelf de noten invoeren</button><button class="btn ghost" type="button" data-act="midi">MIDI-bestand openen</button></div>';
    if (q.trim() && !res.length) {
      html = '<div class="empty"><p><b>“' + esc(q.trim()) + '”</b> staat nog niet in de bibliotheek.</p><p class="meta">Typ de noten zelf in, of open een MIDI-bestand van dit liedje: de app haalt er de melodie uit en zet alle noten op het keyboard.</p></div>' + actions;
    } else if (q.trim()) {
      html += '<div class="acts"><button class="btn ghost" type="button" data-act="new">Ander liedje zelf invoeren</button><button class="btn ghost" type="button" data-act="midi">MIDI-bestand openen</button></div>';
    }
    box.innerHTML = html;
    box.hidden = false;
    $('q').setAttribute('aria-expanded', 'true');
    resultIdx = -1;
  }

  function hideResults() { $('results').hidden = true; $('q').setAttribute('aria-expanded', 'false'); resultIdx = -1; }

  function moveResult(dir) {
    var items = $('results').querySelectorAll('.item');
    if (!items.length) return;
    resultIdx = (resultIdx + dir + items.length) % items.length;
    Array.prototype.forEach.call(items, function (it, i) { it.setAttribute('aria-selected', String(i === resultIdx)); });
    items[resultIdx].scrollIntoView({ block: 'nearest' });
  }

  function pickSong(id) {
    var s = findSong(id);
    if (!s) return;
    hideResults();
    $('q').value = '';
    $('q').blur();
    loadSong(s);
  }

  /* ---------- Editor (eigen liedjes en MIDI) ---------- */
  var ed = { id: null, midi: null, armed: false };

  function openEditor(o) {
    o = o || {};
    ed.id = o.id || null;
    ed.midi = o.midi || null;
    ed.armed = false;
    $('edHeading').textContent = o.heading || (ed.id ? 'Liedje bewerken' : 'Nieuw liedje');
    $('edTitle').value = o.title || '';
    $('edBy').value = o.by || '';
    $('edBpm').value = o.bpm || 100;
    $('edNotes').value = o.notes || '';
    $('edDelete').hidden = !ed.id;
    $('edDelete').textContent = 'Verwijderen';
    $('edMidi').hidden = !ed.midi;
    if (ed.midi) {
      var sel = $('edPart');
      var opts = ['<option value="-1">Alle sporen samen (bovenste noot)</option>'];
      ed.midi.parts.forEach(function (p, i) {
        if (p.drums) return;
        opts.push('<option value="' + i + '">Spoor ' + (p.track + 1) + (p.name ? ': ' + esc(p.name) : '') + ' · kanaal ' + (p.channel + 1) + ' · ' + p.notes.length + (p.notes.length === 1 ? ' noot' : ' noten') + '</option>');
      });
      sel.innerHTML = opts.join('');
      sel.value = String(M.guessMelodyPart(ed.midi));
      fromMidi();
    }
    checkNotes();
    var dlg = $('editor');
    if (!dlg.open) dlg.showModal();
    setTimeout(function () { (o.title ? $('edNotes') : $('edTitle')).focus(); }, 30);
  }

  function fromMidi() {
    var idx = +$('edPart').value;
    var res = M.extractMelody(ed.midi, idx, 1500);
    $('edNotes').value = M.eventsToText(res.events);
    var info = [];
    if (res.shifted) info.push('Een of meer octaven verschoven zodat alles op 61 toetsen past.');
    if (res.truncated) info.push('Lang bestand: alleen de eerste 1500 noten zijn overgenomen.');
    info.push('Klinkt de melodie niet juist? Kies hierboven een ander spoor.');
    $('edMidiInfo').textContent = info.join(' ');
    checkNotes();
  }

  function checkNotes() {
    var p = M.parseNotes($('edNotes').value);
    var n = p.events.filter(function (e) { return !e.rest; }).length;
    var el = $('edCheck');
    if (!$('edNotes').value.trim()) { el.className = 'check'; el.textContent = 'Nog geen noten.'; }
    else if (p.errors.length) {
      el.className = 'check bad';
      el.textContent = 'Niet begrepen: ' + p.errors.slice(0, 6).join(', ') + (p.errors.length > 6 ? ' …' : '') + '. Die worden overgeslagen.';
    } else {
      el.className = 'check ok';
      el.textContent = n + ' noten op ' + p.lines + (p.lines === 1 ? ' regel' : ' regels') + '. Alles begrepen.';
    }
    $('edSave').disabled = n === 0 || !$('edTitle').value.trim();
    return p;
  }

  function saveEditor() {
    var p = checkNotes();
    if ($('edSave').disabled) return;
    var song = {
      id: ed.id || 'mijn-' + Date.now().toString(36),
      own: true, cat: 'Mijn liedjes',
      title: $('edTitle').value.trim().slice(0, 80),
      by: $('edBy').value.trim().slice(0, 80),
      bpm: Math.max(40, Math.min(220, parseInt($('edBpm').value, 10) || 100)),
      aliases: [],
      notes: M.eventsToText(p.events)
    };
    var i = mySongs.map(function (s) { return s.id; }).indexOf(song.id);
    if (i >= 0) mySongs[i] = song; else mySongs.unshift(song);
    store.set('songs', mySongs);
    $('editor').close();
    loadSong(song);
    toast('“' + song.title + '” is bewaard bij Mijn liedjes.');
  }

  function deleteSong() {
    if (!ed.armed) { ed.armed = true; $('edDelete').textContent = 'Zeker? Klik nog eens'; return; }
    mySongs = mySongs.filter(function (s) { return s.id !== ed.id; });
    store.set('songs', mySongs);
    $('editor').close();
    if (state.song && state.song.id === ed.id) loadSong(LIB[0]);
    toast('Liedje verwijderd.');
  }

  function importMidi(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var midi = M.parseMidiFile(reader.result);
        var title = file.name.replace(/\.(mid|midi|kar)$/i, '').replace(/[_]+/g, ' ').replace(/\s+/g, ' ').trim();
        openEditor({ heading: 'MIDI importeren', title: title, midi: midi, bpm: midi.bpm, by: 'MIDI-bestand' });
      } catch (e) {
        toast(e.message || 'Dit MIDI-bestand kan niet gelezen worden.');
      }
    };
    reader.onerror = function () { toast('Het bestand kon niet gelezen worden.'); };
    reader.readAsArrayBuffer(file);
  }

  /* ---------- Instellingen ---------- */
  function openSettings() {
    var f = $('settings');
    Array.prototype.forEach.call(f.querySelectorAll('input[name=naming]'), function (r) { r.checked = r.value === settings.naming; });
    Array.prototype.forEach.call(f.querySelectorAll('input[name=acc]'), function (r) { r.checked = r.value === settings.acc; });
    $('setOctave').checked = settings.octave;
    $('setColors').checked = settings.colors;
    $('setAllLabels').checked = settings.allLabels;
    f.showModal();
  }

  function applySettings() {
    document.body.classList.toggle('mono', !settings.colors);
    saveSettings();
    if (!state.song) return;
    applyTranspose();
    renderHead();
    renderKeyboard();
    renderSheet();
    update(false);
  }

  /* ---------- Echt MIDI-keyboard (Web MIDI) ---------- */
  function midiStatus(t) { $('midiStatus').textContent = t; }
  function connectMidi(quiet) {
    if (!navigator.requestMIDIAccess) { midiStatus('Niet beschikbaar op dit toestel.'); return; }
    navigator.requestMIDIAccess().then(function (acc) {
      settings.midiIn = true; saveSettings();
      function hook() {
        var n = 0;
        acc.inputs.forEach(function (inp) { inp.onmidimessage = onMidi; n++; });
        midiStatus(n ? n + (n > 1 ? ' keyboards' : ' keyboard') + ' verbonden.' : 'Geen keyboard gevonden. Sluit er een aan via USB.');
        if (!quiet && n) toast('MIDI-keyboard verbonden. Zet Oefenen aan om mee te spelen.');
      }
      hook();
      acc.onstatechange = function () { quiet = true; hook(); };
    }, function () { midiStatus('Geen toegang tot MIDI gekregen.'); });
  }
  function onMidi(e) {
    var d = e.data;
    if (d && d.length >= 3 && (d[0] & 0xf0) === 0x90 && d[2] > 0) keyPlayed(d[1], true);
  }

  /* ---------- Back-up van eigen liedjes ---------- */
  // Gewone tekst (geen JSON), zodat hij heel blijft in mail, chat of een notitie-app.
  var isNative = !!(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform());
  var bkMode = 'export';

  function backupText() {
    var lines = ['Keyboard Hulp back-up', 'Gemaakt op ' + new Date().toLocaleDateString('nl-BE') + ', ' + mySongs.length + (mySongs.length === 1 ? ' liedje' : ' liedjes'), ''];
    mySongs.forEach(function (s) {
      lines.push('Liedje: ' + s.title);
      if (s.by) lines.push('Door: ' + s.by);
      lines.push('Tempo: ' + (s.bpm || 100));
      lines.push(String(s.notes || '').replace(/\r/g, ''));
      lines.push('Einde', '');
    });
    return lines.join('\n');
  }

  function parseBackup(text) {
    var found = [], cur = null;
    String(text || '').replace(/\r/g, '').split('\n').forEach(function (raw) {
      var line = raw.trim(), m;
      if ((m = /^liedje\s*:\s*(.*)$/i.exec(line))) { cur = { title: m[1].trim().slice(0, 80), by: '', bpm: 100, lines: [] }; found.push(cur); return; }
      if (!cur || !line) return;
      if (/^einde$/i.test(line)) { cur = null; return; }
      if ((m = /^door\s*:\s*(.*)$/i.exec(line))) { cur.by = m[1].trim().slice(0, 80); return; }
      if ((m = /^tempo\s*:\s*(\d+)/i.exec(line))) { cur.bpm = Math.max(40, Math.min(220, +m[1])); return; }
      cur.lines.push(line);
    });
    return found.map(function (s) {
      var p = M.parseNotes(s.lines.join('\n'));
      return { title: s.title, by: s.by, bpm: s.bpm, notes: M.eventsToText(p.events), count: p.events.filter(function (e) { return !e.rest; }).length };
    }).filter(function (s) { return s.title && s.count > 0; });
  }

  function restoreSongs(list) {
    var res = { added: 0, same: 0, renamed: 0 };
    var stamp = Date.now().toString(36);
    // Achterstevoren toevoegen, zodat de volgorde gelijk is aan die van de back-up.
    list.slice().reverse().forEach(function (b, i) {
      var t = b.title.toLowerCase();
      var dup = mySongs.some(function (s) { return s.notes === b.notes && s.title.toLowerCase().indexOf(t) === 0; });
      if (dup) { res.same++; return; }
      var title = b.title;
      if (mySongs.some(function (s) { return s.title.toLowerCase() === t; })) { title = (b.title + ' (uit back-up)').slice(0, 80); res.renamed++; }
      mySongs.unshift({ id: 'mijn-' + stamp + '-' + i, own: true, cat: 'Mijn liedjes', title: title, by: b.by, bpm: b.bpm, aliases: [], notes: b.notes });
      res.added++;
    });
    if (res.added) store.set('songs', mySongs);
    return res;
  }

  function bkStatus(msg, cls) { var el = $('bkCheck'); el.className = 'check' + (cls ? ' ' + cls : ''); el.textContent = msg; }

  function openBackup(mode) {
    bkMode = mode;
    var exp = mode === 'export';
    var ta = $('bkText');
    $('bkHeading').textContent = exp ? 'Back-up maken' : 'Back-up terugzetten';
    $('bkLabel').textContent = exp ? 'Je back-up' : 'Plak hier je back-up';
    $('bkFileRow').hidden = exp;
    $('bkSaveFile').hidden = !exp || isNative;
    $('bkMain').textContent = exp ? 'Kopiëren' : 'Terugzetten';
    ta.readOnly = exp;
    ta.placeholder = exp ? '' : 'Liedje: Mijn liedje\nTempo: 100\nC4 D4 E4 F4 G4:2\nEinde';
    if (exp) {
      ta.value = mySongs.length ? backupText() : '';
      $('bkIntro').textContent = mySongs.length
        ? 'Hierin staan al je eigen liedjes. Kopieer de tekst en bewaar hem ergens veilig: stuur hem naar jezelf via mail of WhatsApp, of plak hem in een notitie.'
        : 'Je hebt nog geen eigen liedjes om te bewaren. Ingebouwde liedjes hoef je niet te bewaren: die zitten altijd in de app.';
      $('bkMain').disabled = !mySongs.length;
      $('bkSaveFile').disabled = !mySongs.length;
      bkStatus(mySongs.length ? mySongs.length + (mySongs.length === 1 ? ' liedje' : ' liedjes') + ' in deze back-up.' : '');
    } else {
      ta.value = '';
      $('bkIntro').textContent = 'Plak de tekst van een back-up of kies een back-upbestand. Liedjes die je al hebt, worden overgeslagen. Niets wordt overschreven.';
      checkRestore();
    }
    if (!$('backup').open) $('backup').showModal();
  }

  function checkRestore() {
    var list = parseBackup($('bkText').value);
    $('bkMain').disabled = !list.length;
    if (!$('bkText').value.trim()) bkStatus('');
    else if (!list.length) bkStatus('Geen liedjes gevonden. Een back-up bevat regels zoals "Liedje: ..." met de noten eronder.', 'bad');
    else bkStatus(list.length + (list.length === 1 ? ' liedje' : ' liedjes') + ' gevonden: ' + list.map(function (s) { return s.title; }).slice(0, 5).join(', ') + (list.length > 5 ? ', …' : '') + '.', 'ok');
    return list;
  }

  function copyBackup() {
    var ta = $('bkText');
    function fallback() {
      ta.focus(); ta.select(); ta.setSelectionRange(0, ta.value.length);
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      return ok;
    }
    function done(ok) {
      if (ok) bkStatus('Gekopieerd. Plak de back-up nu in een mail, chat of notitie.', 'ok');
      else bkStatus('Automatisch kopiëren lukte niet. De tekst is geselecteerd: kopieer hem zelf (lang drukken of Ctrl+C).', 'bad');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(ta.value).then(function () { done(true); }, function () { done(fallback()); });
    } else done(fallback());
  }

  function saveBackupFile() {
    var d = new Date();
    function two(n) { return (n < 10 ? '0' : '') + n; }
    var name = 'keyboard-hulp-backup-' + d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()) + '.txt';
    var url = URL.createObjectURL(new Blob([$('bkText').value], { type: 'text/plain;charset=utf-8' }));
    var a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
    bkStatus('Bewaard als ' + name + '.', 'ok');
  }

  function doRestore() {
    var list = checkRestore();
    if (!list.length) return;
    var r = restoreSongs(list);
    $('backup').close();
    var parts = [];
    if (r.added) parts.push(r.added + (r.added === 1 ? ' liedje' : ' liedjes') + ' teruggezet');
    if (r.renamed) parts.push(r.renamed + ' met "(uit back-up)" in de naam omdat je al een liedje met die naam had');
    if (r.same) parts.push(r.same + (r.same === 1 ? ' liedje had je al' : ' liedjes had je al'));
    toast(parts.join(', ') + '.');
    if (r.added) { $('q').value = ''; $('q').focus(); }
  }

  /* ---------- Melding ---------- */
  var toastTimer = 0;
  function toast(msg) {
    var t = $('toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, 3200);
  }

  /* ---------- Gebeurtenissen ---------- */
  $('q').addEventListener('focus', showResults);
  $('q').addEventListener('input', showResults);
  $('q').addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); if ($('results').hidden) showResults(); moveResult(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); moveResult(-1); }
    else if (e.key === 'Escape') { hideResults(); $('q').blur(); }
    else if (e.key === 'Enter') {
      e.preventDefault();
      var items = $('results').querySelectorAll('.item');
      var it = items[resultIdx >= 0 ? resultIdx : 0];
      if (it) pickSong(it.getAttribute('data-id'));
      else if ($('q').value.trim()) { var q = $('q').value.trim(); hideResults(); openEditor({ title: q }); }
    }
  });
  $('results').addEventListener('click', function (e) {
    var it = e.target.closest('.item');
    if (it) { pickSong(it.getAttribute('data-id')); return; }
    var a = e.target.closest('[data-act]');
    if (!a) return;
    var q = $('q').value.trim();
    hideResults();
    if (a.getAttribute('data-act') === 'new') openEditor({ title: q });
    else $('midiFile').click();
  });
  document.addEventListener('pointerdown', function (e) { if (!e.target.closest('.search')) hideResults(); });

  $('btnNew').addEventListener('click', function () { openEditor({}); });
  $('btnMidi').addEventListener('click', function () { $('midiFile').click(); });
  $('midiFile').addEventListener('change', function (e) { importMidi(e.target.files[0]); e.target.value = ''; });
  $('btnSettings').addEventListener('click', openSettings);
  $('btnEdit').addEventListener('click', function () {
    var s = state.song;
    var notes = M.eventsToText(state.events);
    if (s.own) openEditor({ id: s.id, title: s.title, by: s.by, bpm: s.bpm, notes: notes });
    else openEditor({ heading: 'Kopie bewerken', title: s.title + ' (eigen versie)', by: s.by, bpm: s.bpm, notes: notes });
  });

  $('trDown').addEventListener('click', function () { setTranspose(state.transpose - 1); });
  $('trUp').addEventListener('click', function () { setTranspose(state.transpose + 1); });
  function setTranspose(t) {
    state.transpose = Math.max(-12, Math.min(12, t));
    applyTranspose(); renderHead(); renderKeyboard(); renderSheet(); update(true);
  }

  $('zoomAll').addEventListener('click', function () { settings.zoom = 'all'; saveSettings(); renderKeyboard(); markKeys(); });
  $('zoomSong').addEventListener('click', function () { settings.zoom = 'song'; saveSettings(); renderKeyboard(); markKeys(); });

  $('keys').addEventListener('click', function (e) {
    var g = e.target.closest('.key');
    if (g) keyPlayed(+g.getAttribute('data-m'), false);
  });
  $('sheet').addEventListener('click', function (e) {
    var c = e.target.closest('.chip');
    if (!c) return;
    stop();
    go(+c.getAttribute('data-i'));
  });

  $('btnPrev').addEventListener('click', function () { stop(); step(-1); });
  $('btnNext').addEventListener('click', function () { stop(); step(1); });
  $('btnPlay').addEventListener('click', function () { if (state.playing) stop(); else play(); });
  $('btnRestart').addEventListener('click', function () { stop(); state.done = false; go(0); if (state.practice) skipRests(); });
  $('practice').addEventListener('change', function (e) { setPractice(e.target.checked); if (e.target.checked) toast('Speel de toets met de ring. Een fout geeft een rode flits.'); });
  $('tempo').addEventListener('input', function (e) { state.bpm = +e.target.value; $('tempoVal').textContent = state.bpm; });
  $('sound').checked = settings.sound;
  $('sound').addEventListener('change', function (e) { settings.sound = e.target.checked; saveSettings(); if (settings.sound) audio.ensure(); });

  $('edForm').addEventListener('submit', function (e) { e.preventDefault(); saveEditor(); });
  $('edCancel').addEventListener('click', function () { $('editor').close(); });
  $('edDelete').addEventListener('click', deleteSong);
  $('edNotes').addEventListener('input', checkNotes);
  $('edTitle').addEventListener('input', checkNotes);
  $('edPart').addEventListener('change', fromMidi);

  $('settings').addEventListener('change', function (e) {
    var t = e.target;
    if (t.name === 'naming') settings.naming = t.value;
    else if (t.name === 'acc') settings.acc = t.value;
    else if (t.id === 'setOctave') settings.octave = t.checked;
    else if (t.id === 'setColors') settings.colors = t.checked;
    else if (t.id === 'setAllLabels') settings.allLabels = t.checked;
    applySettings();
  });
  $('btnMidiIn').addEventListener('click', function () { connectMidi(false); });

  $('btnBackup').addEventListener('click', function () { $('settings').close(); openBackup('export'); });
  $('btnRestore').addEventListener('click', function () { $('settings').close(); openBackup('import'); });
  $('bkForm').addEventListener('submit', function (e) { e.preventDefault(); if (bkMode === 'export') copyBackup(); else doRestore(); });
  $('bkClose').addEventListener('click', function () { $('backup').close(); });
  $('bkSaveFile').addEventListener('click', saveBackupFile);
  $('bkText').addEventListener('input', function () { if (bkMode === 'import') checkRestore(); });
  $('bkFileBtn').addEventListener('click', function () { $('bkFile').click(); });
  $('bkFile').addEventListener('change', function (e) {
    var f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    var reader = new FileReader();
    reader.onload = function () { $('bkText').value = String(reader.result || ''); checkRestore(); };
    reader.onerror = function () { bkStatus('Het bestand kon niet gelezen worden.', 'bad'); };
    reader.readAsText(f);
  });

  document.addEventListener('keydown', function (e) {
    if (e.target.closest && e.target.closest('input, textarea, select, dialog')) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); stop(); step(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); stop(); step(-1); }
    else if (e.key === ' ' && !(e.target.closest && e.target.closest('button'))) { e.preventDefault(); if (state.playing) stop(); else play(); }
    else if (e.key === 'Home') { e.preventDefault(); stop(); go(0); }
    else if (e.key === '/') { e.preventDefault(); $('q').focus(); }
  });

  var keysObserver = new ResizeObserver(function () {
    var w = $('keysWrap').clientWidth;
    if (Math.abs(w - kb.avail) < 2 || !state.song) return;
    renderKeyboard(); markKeys();
  });
  keysObserver.observe($('keysWrap'));

  /* ---------- Start ---------- */
  document.body.classList.toggle('mono', !settings.colors);
  var last = store.get('last', null);
  var startSong = (last && findSong(last.id)) || findSong('ode-an-die-freude') || LIB[0];
  loadSong(startSong, last && last.id === startSong.id ? last : null);
  if (settings.midiIn) connectMidi(true);
})();
