// FOLDVALE crease journal: a traveller's log of every fold made this journey.
// Press J to open or close it. The journal watches the live world state,
// records each new fold and unfold with the regions involved, notes special
// pairings such as the Rimefell thaw, and keeps running totals a player can
// use to plan the next crossing. It stores nothing outside the page and it
// never changes game state; it only reads what the world already exposes.
(function () {
  'use strict';

  var MAX_ENTRIES = 60;
  var entries = [];
  var totals = { folds: 0, unfolds: 0, thaws: 0, crossings: 0 };
  var lastSignature = null;
  var panel = null;
  var listEl = null;
  var summaryEl = null;
  var open = false;
  var startedAt = Date.now();

  function regionName(data, id) {
    if (!data || !data.regions || !data.regions[id]) return 'region ' + id;
    return data.regions[id].name || ('region ' + id);
  }

  function clockText() {
    var seconds = Math.floor((Date.now() - startedAt) / 1000);
    var minutes = Math.floor(seconds / 60);
    var rest = seconds % 60;
    return minutes + ':' + (rest < 10 ? '0' : '') + rest;
  }

  function isThawPair(data, anchorId, incomingId) {
    var a = regionName(data, anchorId).toLowerCase();
    var b = regionName(data, incomingId).toLowerCase();
    var icy = a.indexOf('rime') >= 0 || b.indexOf('rime') >= 0;
    var warm = a.indexOf('saffron') >= 0 || b.indexOf('saffron') >= 0 ||
      a.indexOf('amber') >= 0 || b.indexOf('amber') >= 0;
    return icy && warm;
  }

  function note(kind, text) {
    entries.unshift({ kind: kind, text: text, at: clockText() });
    if (entries.length > MAX_ENTRIES) entries.length = MAX_ENTRIES;
    render();
  }

  function signatureOf(state) {
    if (!state) return 'none';
    var fold = state.fold || state.activeFold || null;
    if (!fold) return 'flat';
    var anchor = fold.anchorId != null ? fold.anchorId : fold.anchor;
    var incoming = fold.incomingId != null ? fold.incomingId : fold.incoming;
    return 'fold:' + anchor + '>' + incoming;
  }

  function observe() {
    var api = window.__FOLDVALE__;
    if (!api || !api.state) return;
    var sig = signatureOf(api.state);
    if (sig === lastSignature) return;
    var previous = lastSignature;
    lastSignature = sig;
    if (previous === null) return;
    if (sig === 'flat') {
      totals.unfolds += 1;
      note('unfold', 'The sheet lies flat again; old roads return.');
      return;
    }
    var parts = sig.slice(5).split('>');
    var anchorId = Number(parts[0]);
    var incomingId = Number(parts[1]);
    totals.folds += 1;
    totals.crossings += 1;
    var anchor = regionName(api.data, anchorId);
    var incoming = regionName(api.data, incomingId);
    note('fold', incoming + ' folded beside ' + anchor + '; walk the gold crease.');
    if (isThawPair(api.data, anchorId, incomingId)) {
      totals.thaws += 1;
      note('thaw', 'Ice meets warm land: meltwater runs down the crease.');
    }
  }

  function buildPanel() {
    panel = document.createElement('section');
    panel.setAttribute('aria-label', 'Crease journal');
    panel.style.cssText = [
      'position:fixed', 'right:18px', 'top:76px', 'width:300px',
      'max-height:62vh', 'overflow:auto', 'z-index:40', 'display:none',
      'background:rgba(16,42,58,0.92)', 'color:#fff6df',
      'border:2px solid #e8b34b', 'border-radius:14px',
      'padding:14px 16px', 'font:14px/1.45 Georgia,serif',
      'box-shadow:0 12px 32px rgba(0,0,0,0.35)'
    ].join(';');
    var title = document.createElement('h2');
    title.textContent = 'Crease Journal';
    title.style.cssText = 'margin:0 0 4px;font-size:20px;letter-spacing:0.04em';
    summaryEl = document.createElement('p');
    summaryEl.style.cssText = 'margin:0 0 10px;color:#f4d58a';
    listEl = document.createElement('ol');
    listEl.style.cssText = 'margin:0;padding-left:20px';
    var hint = document.createElement('p');
    hint.textContent = 'J closes this journal. Folds are logged as you make them.';
    hint.style.cssText = 'margin:10px 0 0;color:#cfe3ea;font-size:12px';
    panel.appendChild(title);
    panel.appendChild(summaryEl);
    panel.appendChild(listEl);
    panel.appendChild(hint);
    document.body.appendChild(panel);
  }

  function render() {
    if (!panel) return;
    summaryEl.textContent =
      totals.folds + ' folds · ' + totals.unfolds + ' unfolds · ' +
      totals.thaws + ' thaws · ' + totals.crossings + ' crossings planned';
    listEl.innerHTML = '';
    if (!entries.length) {
      var empty = document.createElement('li');
      empty.textContent = 'No fold yet. Open the atlas with M and press F.';
      listEl.appendChild(empty);
      return;
    }
    entries.forEach(function (entry) {
      var item = document.createElement('li');
      item.style.marginBottom = '7px';
      var stamp = document.createElement('strong');
      stamp.textContent = entry.at + ' ';
      stamp.style.color = entry.kind === 'thaw' ? '#9fe3ff' : '#f4d58a';
      item.appendChild(stamp);
      item.appendChild(document.createTextNode(entry.text));
      listEl.appendChild(item);
    });
  }

  function toggle(force) {
    open = typeof force === 'boolean' ? force : !open;
    if (!panel) buildPanel();
    panel.style.display = open ? 'block' : 'none';
    if (open) render();
  }

  function onKey(event) {
    if (event.repeat) return;
    var tag = event.target && event.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (event.key === 'j' || event.key === 'J') toggle();
    if (event.key === 'Escape' && open) toggle(false);
  }

  function journalApi() {
    return {
      entries: function () { return entries.slice(); },
      totals: function () {
        return {
          folds: totals.folds,
          unfolds: totals.unfolds,
          thaws: totals.thaws,
          crossings: totals.crossings
        };
      },
      toggle: toggle,
      isOpen: function () { return open; }
    };
  }

  function start() {
    buildPanel();
    render();
    document.addEventListener('keydown', onKey);
    window.setInterval(observe, 400);
    observe();
    if (window.__FOLDVALE__) window.__FOLDVALE__.journal = journalApi();
    else window.__FOLDVALE_JOURNAL__ = journalApi();
  }

  var TIPS = [
    'Fold ice beside warm land and a meltwater river opens.',
    'A fold cuts the incoming region\'s old roads; plan the walk back.',
    'Silk prices move after a fold: buy low, sell across the crease.',
    'Ferries cost two gold and skip the ridge entirely.',
    'The crease ridge is walkable; carts run fastest on solid bridges.',
    'Unfolding restores every road and the local weather with it.',
    'Cave folds hide a one-time cache at the centre of the crease.',
    'Storm kites love the wind that a fresh fold stirs up.',
    'Menus pause the Storm Fold clock; the atlas is safe to study.',
    'Bind the seals with a fold active for the Gentle Continent.',
    'Three links on one hub and three cargoes sold court an empire.',
    'Leave the sheet flat at the binding for the Wild Sheet ending.'
  ];

  function tipFor(index) {
    var n = Math.abs(Number(index) || 0) % TIPS.length;
    return TIPS[n];
  }

  function nextTip() {
    return tipFor(totals.folds + totals.unfolds + entries.length);
  }

  function describeJourney() {
    if (!totals.folds) return 'The planet is still flat and waiting.';
    var parts = [];
    parts.push(totals.folds + (totals.folds === 1 ? ' fold' : ' folds'));
    if (totals.thaws) parts.push(totals.thaws + ' thaw');
    if (totals.unfolds) parts.push(totals.unfolds + ' unfold');
    return 'Journey so far: ' + parts.join(', ') + '.';
  }

  function exportLog() {
    return entries.map(function (entry) {
      return '[' + entry.at + '] ' + entry.kind + ': ' + entry.text;
    }).join('\n');
  }

  window.__FOLDVALE_JOURNAL_TIPS__ = {
    all: function () { return TIPS.slice(); },
    tipFor: tipFor,
    nextTip: nextTip,
    describeJourney: describeJourney,
    exportLog: exportLog
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
