/**
 * OMEN — Daily Vibe Check
 * Loads /reports/YYYY-MM-DD.json from the same GitHub Pages repo
 * and renders: DEFCON level, signals, tarot pull, translation,
 * current affairs analysis, and sky/astro context.
 */

const REPORTS_PATH = './reports/';

// ── State ──────────────────────────────────────────────

let currentDate = todayString();

function todayString() {
  const d = new Date();
  return formatDate(d);
}

function formatDate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function shiftDate(dateStr, days) {
  const d = new Date(dateStr + 'T00:00:00');
  d.setDate(d.getDate() + days);
  return formatDate(d);
}

function displayDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

// ── DOM refs ───────────────────────────────────────────

const loadingEl       = document.getElementById('loading');
const errorEl         = document.getElementById('error');
const errorMsgEl      = document.getElementById('error-message');
const reportBodyEl    = document.getElementById('report-body');
const dateDisplayEl   = document.getElementById('current-date-display');
const prevBtn         = document.getElementById('prev-day');
const nextBtn         = document.getElementById('next-day');

const defconLevelEl   = document.getElementById('defcon-level');
const defconBarEl     = document.getElementById('defcon-bar');
const signalsListEl   = document.getElementById('signals-list');
const tarotNameEl     = document.getElementById('tarot-name');
const tarotOrientEl   = document.getElementById('tarot-orientation');
const tarotReadEl     = document.getElementById('tarot-read');
const translationEl   = document.getElementById('translation-text');
const analysisSectEl  = document.getElementById('analysis-section');
const analysisBodyEl  = document.getElementById('analysis-body');
const astroSectEl     = document.getElementById('astro-section');
const astroBodyEl     = document.getElementById('astro-body');
const timestampEl     = document.getElementById('report-timestamp');

// ── Fetch & render ─────────────────────────────────────

async function loadReport(dateStr) {
  setLoadingState();
  dateDisplayEl.textContent = displayDate(dateStr);
  nextBtn.disabled = dateStr >= todayString();

  const url = `${REPORTS_PATH}${dateStr}.json`;

  try {
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) throw new Error(`${res.status}`);
    const data = await res.json();
    renderReport(data, dateStr);
  } catch (e) {
    if (e.message.startsWith('4')) {
      showError('No report found for this date.');
    } else {
      showError('Could not load report. Check your connection or try again.');
    }
  }
}

function renderReport(data, dateStr) {
  // DEFCON
  const level = parseFloat(data.defcon_level ?? data.defcon ?? 3);
  const levelDisplay = Number.isInteger(level) ? String(level) : level.toFixed(1);
  defconLevelEl.textContent = levelDisplay;

  // Color state on body
  document.body.className = '';
  const d = Math.round(level);
  if (d >= 1 && d <= 5) document.body.classList.add(`d${d}`);

  // Bar: level 1 = 100%, level 5 = 20%
  const barPct = Math.max(10, Math.min(100, ((5 - level) / 4) * 80 + 20));
  setTimeout(() => { defconBarEl.style.width = barPct + '%'; }, 80);

  // Signals
  signalsListEl.innerHTML = '';
  const signals = data.signals ?? [];
  signals.forEach(s => {
    const li = document.createElement('li');
    li.textContent = s;
    signalsListEl.appendChild(li);
  });

  // Tarot
  if (data.tarot) {
    tarotNameEl.textContent = data.tarot.card ?? '—';
    tarotOrientEl.textContent = data.tarot.orientation ?? '';
    tarotReadEl.textContent = data.tarot.read ?? '';
  } else {
    tarotNameEl.textContent = '—';
    tarotOrientEl.textContent = '';
    tarotReadEl.textContent = '';
  }

  // Translation
  translationEl.textContent = data.translation ?? '';

  // Current affairs analysis
  const analysis = data.analysis ?? [];
  if (analysis.length) {
    analysisBodyEl.innerHTML = '';
    analysis.forEach(item => {
      const div = document.createElement('div');
      div.className = 'analysis-item';
      div.innerHTML = `
        <h3>${escHtml(item.headline ?? item.topic ?? '')}</h3>
        <p>${escHtml(item.body ?? item.text ?? '')}</p>
      `;
      analysisBodyEl.appendChild(div);
    });
    analysisSectEl.classList.remove('hidden');
  } else {
    analysisSectEl.classList.add('hidden');
  }

  // Astro / sky context
  if (data.astro || data.sky) {
    astroBodyEl.textContent = data.astro ?? data.sky ?? '';
    astroSectEl.classList.remove('hidden');
  } else {
    astroSectEl.classList.add('hidden');
  }

  // Timestamp
  if (data.generated_at) {
    timestampEl.textContent = `generated ${data.generated_at}`;
  } else {
    timestampEl.textContent = dateStr;
  }

  // Show report
  loadingEl.classList.add('hidden');
  errorEl.classList.add('hidden');
  reportBodyEl.classList.remove('hidden');

  // Re-trigger animations
  document.querySelectorAll('#report-body section').forEach((el, i) => {
    el.style.animation = 'none';
    el.offsetHeight; // reflow
    el.style.animation = '';
    el.style.animationDelay = `${i * 0.07}s`;
  });
}

// ── UI states ──────────────────────────────────────────

function setLoadingState() {
  loadingEl.classList.remove('hidden');
  errorEl.classList.add('hidden');
  reportBodyEl.classList.add('hidden');
  defconBarEl.style.width = '0';
  document.body.className = '';
}

function showError(msg) {
  loadingEl.classList.add('hidden');
  errorEl.classList.remove('hidden');
  reportBodyEl.classList.add('hidden');
  errorMsgEl.textContent = msg;
}

// ── Nav ────────────────────────────────────────────────

prevBtn.addEventListener('click', () => {
  currentDate = shiftDate(currentDate, -1);
  loadReport(currentDate);
});

nextBtn.addEventListener('click', () => {
  if (currentDate < todayString()) {
    currentDate = shiftDate(currentDate, 1);
    loadReport(currentDate);
  }
});

// ── Helpers ────────────────────────────────────────────

function escHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ── Init ───────────────────────────────────────────────

loadReport(currentDate);
