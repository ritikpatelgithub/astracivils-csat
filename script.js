/* ============================================================
   script.js — Core JavaScript for CSAT Master
   ============================================================ */

'use strict';

/* ── Theme Management ──────────────────────────────────────── */
const ThemeManager = (() => {
  const KEY = 'csat-theme';
  const root = document.documentElement;
  const btn  = document.getElementById('themeToggle');

  function setTheme(t) {
    root.setAttribute('data-theme', t);
    localStorage.setItem(KEY, t);
    if (btn) btn.textContent = t === 'dark' ? '☀️' : '🌙';
  }

  function toggle() {
    const cur = root.getAttribute('data-theme') || 'light';
    setTheme(cur === 'dark' ? 'light' : 'dark');
  }

  function init() {
    const saved = localStorage.getItem(KEY) ||
      (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    setTheme(saved);
    if (btn) btn.addEventListener('click', toggle);
  }

  return { init, setTheme, toggle };
})();

/* ── Navbar ────────────────────────────────────────────────── */
const NavbarManager = (() => {
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');

  function init() {
    // Scroll-shadow
    window.addEventListener('scroll', () => {
      if (!navbar) return;
      navbar.classList.toggle('scrolled', window.scrollY > 20);
    }, { passive: true });

    // Hamburger
    if (hamburger && mobileMenu) {
      hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('open');
        mobileMenu.classList.toggle('open');
      });
      // Close on link click
      mobileMenu.querySelectorAll('.nav-link').forEach(l => {
        l.addEventListener('click', () => {
          hamburger.classList.remove('open');
          mobileMenu.classList.remove('open');
        });
      });
    }

    // Active link on scroll
    setActiveNavLink();
  }

  function setActiveNavLink() {
    const sections = document.querySelectorAll('section[id]');
    if (!sections.length) return;
    const observer = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          document.querySelectorAll('.nav-link[href]').forEach(l => {
            const href = l.getAttribute('href');
            l.classList.toggle('active', href && href.includes(e.target.id));
          });
        }
      });
    }, { rootMargin: '-40% 0px -40% 0px' });
    sections.forEach(s => observer.observe(s));
  }

  return { init };
})();

/* ── Search System ─────────────────────────────────────────── */
const SearchManager = (() => {
  const overlay = document.getElementById('searchOverlay');
  const input   = document.getElementById('searchInput');
  const results = document.getElementById('searchResults');
  const btns    = document.querySelectorAll('.search-btn');
  const close   = document.getElementById('searchClose');

  const searchData = [
    // Quantitative
    { title: 'Number System', url: 'quant/number-system.html', icon: '🔢', cat: 'Quantitative Aptitude' },
    { title: 'Percentage', url: 'quant/percentage.html', icon: '📊', cat: 'Quantitative Aptitude' },
    { title: 'Ratio & Proportion', url: 'quant/ratio-proportion.html', icon: '⚖️', cat: 'Quantitative Aptitude' },
    { title: 'Profit & Loss', url: 'quant/profit-loss.html', icon: '💰', cat: 'Quantitative Aptitude' },
    { title: 'Time & Work', url: 'quant/time-work.html', icon: '⏱️', cat: 'Quantitative Aptitude' },
    { title: 'Time, Speed & Distance', url: 'quant/time-speed-distance.html', icon: '🚀', cat: 'Quantitative Aptitude' },
    { title: 'Simple & Compound Interest', url: 'quant/interest.html', icon: '🏦', cat: 'Quantitative Aptitude' },
    { title: 'Averages', url: 'quant/averages.html', icon: '📐', cat: 'Quantitative Aptitude' },
    // Logical
    { title: 'Coding-Decoding', url: 'reasoning/coding-decoding.html', icon: '🔐', cat: 'Logical Reasoning' },
    { title: 'Blood Relations', url: 'reasoning/blood-relations.html', icon: '👨‍👩‍👧', cat: 'Logical Reasoning' },
    { title: 'Direction Sense', url: 'reasoning/direction-sense.html', icon: '🧭', cat: 'Logical Reasoning' },
    { title: 'Syllogism', url: 'reasoning/syllogism.html', icon: '🎯', cat: 'Logical Reasoning' },
    { title: 'Puzzles', url: 'reasoning/puzzles.html', icon: '🧩', cat: 'Logical Reasoning' },
    // Analytical
    { title: 'Data Interpretation', url: 'analytical/data-interpretation.html', icon: '📈', cat: 'Analytical Reasoning' },
    { title: 'Data Sufficiency', url: 'analytical/data-sufficiency.html', icon: '✅', cat: 'Analytical Reasoning' },
    // RC
    { title: 'Reading Comprehension', url: 'rc/index.html', icon: '📖', cat: 'Reading Comprehension' },
    // DM
    { title: 'Decision Making', url: 'decision/index.html', icon: '⚖️', cat: 'Decision Making' },
    // Quiz
    { title: 'Mock Test', url: 'quiz/mock-test.html', icon: '📝', cat: 'Quiz' },
    { title: 'Dashboard', url: 'dashboard/index.html', icon: '📊', cat: 'Dashboard' },
  ];

  function open() {
    if (!overlay) return;
    overlay.classList.add('open');
    if (input) { input.value = ''; input.focus(); }
    renderResults('');
  }

  function close_() {
    if (overlay) overlay.classList.remove('open');
  }

  function renderResults(q) {
    if (!results) return;
    const filtered = q.trim()
      ? searchData.filter(d => d.title.toLowerCase().includes(q.toLowerCase()) ||
          d.cat.toLowerCase().includes(q.toLowerCase()))
      : searchData.slice(0, 8);

    results.innerHTML = filtered.length ? filtered.map(d => `
      <a href="${getRoot()}${d.url}" class="search-result-item" onclick="SearchManager.close()">
        <div class="search-result-icon">${d.icon}</div>
        <div>
          <div style="font-weight:600;font-size:.9rem">${d.title}</div>
          <div style="font-size:.78rem;color:var(--text-muted)">${d.cat}</div>
        </div>
        <span style="margin-left:auto;color:var(--text-muted);font-size:.8rem">→</span>
      </a>
    `).join('') : '<div style="text-align:center;padding:24px;color:var(--text-muted)">No results found</div>';
  }

  function getRoot() {
    const depth = (window.location.pathname.match(/\//g) || []).length - 1;
    return depth > 0 ? '../'.repeat(depth) : '';
  }

  function init() {
    btns.forEach(b => b.addEventListener('click', open));
    if (close) close.addEventListener('click', close_);
    if (overlay) overlay.addEventListener('click', e => { if (e.target === overlay) close_(); });
    if (input) input.addEventListener('input', e => renderResults(e.target.value));
    document.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') { e.preventDefault(); open(); }
      if (e.key === 'Escape') close_();
    });
  }

  return { init, open, close: close_ };
})();

/* ── Progress Tracker ──────────────────────────────────────── */
const ProgressTracker = (() => {
  const KEY = 'csat-progress';

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; }
    catch { return {}; }
  }

  function save(data) {
    localStorage.setItem(KEY, JSON.stringify(data));
  }

  function markComplete(topic) {
    const d = load();
    d[topic] = { done: true, ts: Date.now() };
    save(d);
    showToast('✅ Topic marked as complete!');
    updateCompletionUI();
  }

  function recordQuizScore(topic, score, total, timeSec) {
    const d = load();
    if (!d[topic]) d[topic] = {};
    if (!d[topic].quizzes) d[topic].quizzes = [];
    d[topic].quizzes.push({ score, total, timeSec, ts: Date.now() });
    d[topic].lastScore = Math.round(score / total * 100);
    save(d);
  }

  function getAll() { return load(); }

  function getTopicScore(topic) {
    const d = load();
    return d[topic]?.lastScore ?? null;
  }

  function updateCompletionUI() {
    const d = load();
    document.querySelectorAll('[data-topic]').forEach(el => {
      const t = el.dataset.topic;
      if (d[t]?.done) {
        el.classList.add('done');
        const check = el.querySelector('.topic-check');
        if (check) check.textContent = '✅';
      }
    });
  }

  function init() {
    updateCompletionUI();
    // Completion checkboxes
    document.querySelectorAll('.mark-done-btn').forEach(btn => {
      btn.addEventListener('click', () => markComplete(btn.dataset.topic));
    });
  }

  return { init, markComplete, recordQuizScore, getAll, getTopicScore, updateCompletionUI };
})();

/* ── Bookmark Manager ──────────────────────────────────────── */
const BookmarkManager = (() => {
  const KEY = 'csat-bookmarks';

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; }
    catch { return []; }
  }

  function save(data) { localStorage.setItem(KEY, JSON.stringify(data)); }

  function toggle(id, text, topic) {
    const bm    = load();
    const idx   = bm.findIndex(b => b.id === id);
    const btn   = document.querySelector(`[data-bm="${id}"]`);
    if (idx > -1) {
      bm.splice(idx, 1);
      if (btn) { btn.textContent = '🔖'; btn.classList.remove('active'); }
      showToast('🗑️ Bookmark removed');
    } else {
      bm.push({ id, text, topic, ts: Date.now() });
      if (btn) { btn.textContent = '⭐'; btn.classList.add('active'); }
      showToast('⭐ Question bookmarked!');
    }
    save(bm);
    renderBookmarkPage();
  }

  function getAll() { return load(); }

  function renderBookmarkPage() {
    const container = document.getElementById('bookmarkList');
    if (!container) return;
    const bm = load();
    if (!bm.length) {
      container.innerHTML = '<div style="text-align:center;padding:40px;color:var(--text-muted)">No bookmarks yet. Start saving questions!</div>';
      return;
    }
    container.innerHTML = bm.map(b => `
      <div class="bookmark-chip">
        <span style="font-size:1rem">⭐</span>
        <div style="flex:1">
          <div style="font-weight:600;font-size:.8rem;color:var(--text-muted);margin-bottom:3px">${b.topic || 'General'}</div>
          <div>${b.text}</div>
        </div>
        <button class="bookmark-remove" onclick="BookmarkManager.toggle('${b.id}','','')">✕</button>
      </div>
    `).join('');
  }

  function init() {
    // Restore active state on buttons
    const bm = load();
    const ids = new Set(bm.map(b => b.id));
    document.querySelectorAll('[data-bm]').forEach(btn => {
      if (ids.has(btn.dataset.bm)) {
        btn.textContent = '⭐';
        btn.classList.add('active');
      }
      btn.addEventListener('click', () => {
        const id    = btn.dataset.bm;
        const pq    = btn.closest('.pq-item');
        const text  = pq ? pq.querySelector('.pq-q')?.textContent?.trim() : '';
        const topic = document.title.replace(' — CSAT Master', '');
        toggle(id, text, topic);
      });
    });
    renderBookmarkPage();
  }

  return { init, toggle, getAll };
})();

/* ── Quiz Engine ───────────────────────────────────────────── */
const QuizEngine = (() => {
  let state = {
    questions: [],
    current: 0,
    answers: [],
    timer: null,
    secondsLeft: 0,
    topic: '',
  };

  function startQuiz(questions, topic, timeLimitSec) {
    state.questions = questions;
    state.current = 0;
    state.answers = new Array(questions.length).fill(null);
    state.topic   = topic;
    state.secondsLeft = timeLimitSec || questions.length * 75;

    const screen = document.getElementById('quizScreen');
    const result = document.getElementById('resultScreen');
    const start  = document.getElementById('startScreen');
    if (start)  start.style.display  = 'none';
    if (screen) screen.style.display = 'block';
    if (result) result.style.display = 'none';

    renderQuestion();
    startTimer();
  }

  function renderQuestion() {
    const q    = state.questions[state.current];
    if (!q) return;
    const qNum = document.getElementById('qNum');
    const qTot = document.getElementById('qTot');
    const qTxt = document.getElementById('quizQText');
    const opts = document.getElementById('quizOptions');
    const exp  = document.getElementById('quizExplanation');
    const prog = document.getElementById('quizProgress');
    const nextBtn = document.getElementById('nextBtn');

    if (qNum)  qNum.textContent  = state.current + 1;
    if (qTot)  qTot.textContent  = state.questions.length;
    if (qTxt)  qTxt.textContent  = q.q;
    if (prog)  prog.style.width  = `${(state.current / state.questions.length) * 100}%`;
    if (exp)   { exp.textContent = ''; exp.classList.remove('show'); }
    if (nextBtn) nextBtn.style.display = 'none';

    if (opts) {
      opts.innerHTML = q.options.map((o, i) => `
        <div class="quiz-option" data-idx="${i}" onclick="QuizEngine.selectOption(${i})">
          <span class="opt-label">${String.fromCharCode(65 + i)}</span>
          ${o}
        </div>
      `).join('');
    }

    // Restore if already answered
    if (state.answers[state.current] !== null) {
      showAnswer(state.answers[state.current]);
    }
  }

  function selectOption(idx) {
    if (state.answers[state.current] !== null) return; // already answered
    state.answers[state.current] = idx;

    const q = state.questions[state.current];
    showAnswer(idx);

    // Record in progress (mock topic)
    const correct = q.options.filter((_,i) => i === q.answer).length > 0;
    void correct; // tracked in showResult

    const nextBtn = document.getElementById('nextBtn');
    if (nextBtn) nextBtn.style.display = 'inline-flex';
  }

  function showAnswer(selectedIdx) {
    const q    = state.questions[state.current];
    const opts = document.querySelectorAll('.quiz-option');
    const exp  = document.getElementById('quizExplanation');

    opts.forEach((o, i) => {
      o.classList.add('disabled');
      if (i === q.answer) o.classList.add('correct');
      if (i === selectedIdx && selectedIdx !== q.answer) o.classList.add('wrong');
      if (i === selectedIdx) o.classList.add('selected');
    });

    if (exp && q.explanation) {
      exp.textContent = '💡 ' + q.explanation;
      exp.classList.add('show');
    }
  }

  function nextQuestion() {
    if (state.current < state.questions.length - 1) {
      state.current++;
      renderQuestion();
    } else {
      showResult();
    }
  }

  function startTimer() {
    clearInterval(state.timer);
    updateTimerUI();
    state.timer = setInterval(() => {
      state.secondsLeft--;
      updateTimerUI();
      if (state.secondsLeft <= 0) {
        clearInterval(state.timer);
        showResult();
      }
    }, 1000);
  }

  function updateTimerUI() {
    const el = document.getElementById('timerDisplay');
    if (!el) return;
    const m = Math.floor(state.secondsLeft / 60);
    const s = state.secondsLeft % 60;
    el.textContent = `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
    el.parentElement?.classList.remove('warning','danger');
    if (state.secondsLeft < 60)  el.parentElement?.classList.add('danger');
    else if (state.secondsLeft < 180) el.parentElement?.classList.add('warning');
  }

  function showResult() {
    clearInterval(state.timer);
    const screen = document.getElementById('quizScreen');
    const result = document.getElementById('resultScreen');
    if (screen) screen.style.display = 'none';
    if (result) result.style.display = 'block';

    const q = state.questions;
    const correct = state.answers.filter((a, i) => a === q[i].answer).length;
    const total   = q.length;
    const wrong   = state.answers.filter((a, i) => a !== null && a !== q[i].answer).length;
    const skipped = state.answers.filter(a => a === null).length;
    const acc     = total ? Math.round(correct / (correct + wrong || 1) * 100) : 0;
    const timeTaken = (state.questions.length * 75 - state.secondsLeft);
    const mins    = Math.floor(timeTaken / 60);
    const secs    = timeTaken % 60;
    const pct     = Math.round(correct / total * 100);

    setEl('resultPct',       pct + '%');
    setEl('resultCorrect',   correct);
    setEl('resultWrong',     wrong);
    setEl('resultSkipped',   skipped);
    setEl('resultAccuracy',  acc + '%');
    setEl('resultTime',      `${mins}m ${secs}s`);

    // Grade
    const grade = pct >= 80 ? '🏆 Excellent!' : pct >= 60 ? '👍 Good Job!' : pct >= 40 ? '📚 Keep Practicing' : '💪 Need More Practice';
    setEl('resultGrade', grade);

    // Save progress
    ProgressTracker.recordQuizScore(state.topic, correct, total, timeTaken);

    // Animate score ring
    const ring = document.querySelector('.result-score-ring');
    if (ring) {
      ring.style.borderTopColor = pct >= 60 ? 'var(--success)' : 'var(--danger)';
    }
  }

  function setEl(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  }

  function retryQuiz() {
    state.current = 0;
    state.answers = new Array(state.questions.length).fill(null);
    const screen  = document.getElementById('quizScreen');
    const result  = document.getElementById('resultScreen');
    if (screen) screen.style.display = 'block';
    if (result) result.style.display = 'none';
    state.secondsLeft = state.questions.length * 75;
    renderQuestion();
    startTimer();
  }

  function init() {
    const nextBtn = document.getElementById('nextBtn');
    const retryBtn = document.getElementById('retryBtn');
    if (nextBtn)  nextBtn.addEventListener('click', nextQuestion);
    if (retryBtn) retryBtn.addEventListener('click', retryQuiz);
  }

  return { init, startQuiz, selectOption, nextQuestion, retryQuiz };
})();

/* ── Practice Questions ─────────────────────────────────────── */
const PracticeManager = (() => {
  function init() {
    document.querySelectorAll('.show-ans-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const item   = btn.closest('.pq-item');
        const answer = item?.querySelector('.pq-answer');
        if (!answer) return;
        const showing = answer.classList.toggle('show');
        btn.textContent = showing ? 'Hide Answer' : 'Show Answer';
        // Mark options
        if (showing) {
          const correct = answer.dataset.correct;
          item.querySelectorAll('.pq-opt').forEach(o => {
            if (o.dataset.opt === correct) o.classList.add('correct');
          });
        } else {
          item.querySelectorAll('.pq-opt').forEach(o => o.classList.remove('correct','wrong','selected'));
        }
      });
    });

    document.querySelectorAll('.pq-opt').forEach(opt => {
      opt.addEventListener('click', () => {
        const item   = opt.closest('.pq-item');
        const answer = item?.querySelector('.pq-answer');
        const correct = answer?.dataset.correct;
        // Already answered?
        if (item.querySelector('.pq-opt.correct')) return;
        // Show result
        item.querySelectorAll('.pq-opt').forEach(o => {
          if (o.dataset.opt === correct) o.classList.add('correct');
        });
        if (opt.dataset.opt !== correct) opt.classList.add('wrong');
        opt.classList.add('selected');
        if (answer) answer.classList.add('show');
        const showBtn = item.querySelector('.show-ans-btn');
        if (showBtn) showBtn.textContent = 'Hide Answer';
      });
    });
  }

  return { init };
})();

/* ── Accordion ─────────────────────────────────────────────── */
const AccordionManager = (() => {
  function init() {
    document.querySelectorAll('.accordion-header').forEach(header => {
      header.addEventListener('click', () => {
        const item = header.closest('.accordion-item');
        const body = item.querySelector('.accordion-body');
        const isOpen = item.classList.contains('open');
        // Close all in same group
        const group = item.closest('.accordion-group');
        if (group) {
          group.querySelectorAll('.accordion-item.open').forEach(i => {
            i.classList.remove('open');
            const b = i.querySelector('.accordion-body');
            if (b) b.style.maxHeight = '0';
          });
        }
        if (!isOpen) {
          item.classList.add('open');
          if (body) body.style.maxHeight = body.scrollHeight + 'px';
        }
      });
    });
  }
  return { init };
})();

/* ── Tabs ──────────────────────────────────────────────────── */
const TabManager = (() => {
  function init() {
    document.querySelectorAll('[data-tabs]').forEach(tabGroup => {
      const id = tabGroup.dataset.tabs;
      tabGroup.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const target = btn.dataset.tab;
          tabGroup.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          document.querySelectorAll(`[data-tab-panel="${id}"]`).forEach(p => {
            p.classList.toggle('active', p.dataset.panel === target);
          });
        });
      });
    });
  }
  return { init };
})();

/* ── Toast Notification ─────────────────────────────────────── */
function showToast(msg, duration = 2800) {
  let toast = document.getElementById('globalToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'globalToast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.innerHTML = `<span class="toast-icon">${msg.slice(0,2)}</span><span>${msg.slice(2)}</span>`;
  toast.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => toast.classList.remove('show'), duration);
}

/* ── Back to Top ────────────────────────────────────────────── */
function initBackTop() {
  const btn = document.getElementById('backTop');
  if (!btn) return;
  window.addEventListener('scroll', () => {
    btn.classList.toggle('show', window.scrollY > 400);
  }, { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/* ── GSAP Scroll Animations ─────────────────────────────────── */
function initGSAP() {
  if (typeof gsap === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger);

  // Batch fade-up
  ScrollTrigger.batch('.fade-up', {
    onEnter: els => gsap.to(els, {
      opacity: 1, y: 0, duration: .7, ease: 'power2.out',
      stagger: .12
    }),
    start: 'top 88%',
  });

  // Fade-in
  ScrollTrigger.batch('.fade-in', {
    onEnter: els => gsap.to(els, {
      opacity: 1, duration: .6, ease: 'power1.out', stagger: .1
    }),
    start: 'top 90%',
  });

  // Slide right
  ScrollTrigger.batch('.slide-right', {
    onEnter: els => gsap.to(els, {
      opacity: 1, x: 0, duration: .7, ease: 'power2.out', stagger: .12
    }),
    start: 'top 88%',
  });

  // Hero animation
  const hero = document.querySelector('.hero-content');
  if (hero) {
    gsap.from(hero.children, {
      opacity: 0, y: 40, duration: 1,
      stagger: .15, ease: 'power3.out', delay: .2
    });
  }

  // Numbers counter
  document.querySelectorAll('.hero-stat-num[data-count]').forEach(el => {
    const target = parseFloat(el.dataset.count);
    gsap.fromTo({ val: 0 }, { val: target }, {
      duration: 2, ease: 'power1.out', delay: .5,
      onUpdate: function () {
        el.textContent = (Number.isInteger(target) ? Math.round(this.targets()[0].val) : this.targets()[0].val.toFixed(1)) + (el.dataset.suffix || '');
      }
    });
  });
}

/* ── Progress Fill Animation ────────────────────────────────── */
function initProgressBars() {
  document.querySelectorAll('.progress-fill[data-val]').forEach(bar => {
    const val = bar.dataset.val;
    bar.style.width = '0%';
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        bar.style.width = val + '%';
        observer.disconnect();
      }
    });
    observer.observe(bar);
  });
}

/* ── Resume Practice ────────────────────────────────────────── */
function initResume() {
  const page = window.location.pathname;
  if (page !== '/' && page !== '/index.html' && !page.endsWith('csat/') && !page.endsWith('csat/index.html')) {
    localStorage.setItem('csat-resume', page);
  }
  const resumeBtn = document.getElementById('resumeBtn');
  if (resumeBtn) {
    const last = localStorage.getItem('csat-resume');
    if (last) {
      resumeBtn.classList.remove('hidden');
      resumeBtn.addEventListener('click', () => window.location.href = last);
    }
  }
}

/* ── Dashboard ──────────────────────────────────────────────── */
function initDashboard() {
  const allTopics = [
    { key: 'number-system',        label: 'Number System',           cat: 'Quantitative' },
    { key: 'percentage',           label: 'Percentage',              cat: 'Quantitative' },
    { key: 'ratio-proportion',     label: 'Ratio & Proportion',      cat: 'Quantitative' },
    { key: 'profit-loss',          label: 'Profit & Loss',           cat: 'Quantitative' },
    { key: 'time-work',            label: 'Time & Work',             cat: 'Quantitative' },
    { key: 'time-speed-distance',  label: 'Time, Speed & Distance',  cat: 'Quantitative' },
    { key: 'interest',             label: 'Simple & Compound Interest', cat: 'Quantitative' },
    { key: 'averages',             label: 'Averages',                cat: 'Quantitative' },
    { key: 'coding-decoding',      label: 'Coding-Decoding',         cat: 'Logical' },
    { key: 'blood-relations',      label: 'Blood Relations',         cat: 'Logical' },
    { key: 'direction-sense',      label: 'Direction Sense',         cat: 'Logical' },
    { key: 'syllogism',            label: 'Syllogism',               cat: 'Logical' },
    { key: 'puzzles',              label: 'Puzzles',                 cat: 'Logical' },
    { key: 'data-interpretation',  label: 'Data Interpretation',     cat: 'Analytical' },
    { key: 'data-sufficiency',     label: 'Data Sufficiency',        cat: 'Analytical' },
    { key: 'reading-comprehension',label: 'Reading Comprehension',   cat: 'Reading' },
    { key: 'decision-making',      label: 'Decision Making',         cat: 'Decision' },
  ];

  const container = document.getElementById('dashTopics');
  if (!container) return;

  const data = ProgressTracker.getAll();
  const completed = allTopics.filter(t => data[t.key]?.done).length;
  const total     = allTopics.length;
  const pct       = Math.round(completed / total * 100);

  setEl('dashCompleted', completed);
  setEl('dashTotal',     total);
  setEl('dashPct',       pct + '%');

  const progFill = document.getElementById('overallProgress');
  if (progFill) progFill.style.width = pct + '%';

  // Scores
  const scores = allTopics.map(t => data[t.key]?.lastScore ?? null).filter(Boolean);
  const avgScore = scores.length ? Math.round(scores.reduce((a,b)=>a+b,0)/scores.length) : 0;
  setEl('dashAvgScore', avgScore ? avgScore + '%' : '—');

  // Weak / Strong
  const weak   = allTopics.filter(t => data[t.key]?.lastScore < 50).map(t=>t.label);
  const strong = allTopics.filter(t => data[t.key]?.lastScore >= 70).map(t=>t.label);

  const weakEl   = document.getElementById('weakTopics');
  const strongEl = document.getElementById('strongTopics');
  if (weakEl)   weakEl.innerHTML   = weak.length   ? weak.map(l=>`<span class="badge badge-red">${l}</span>`).join(' ')   : '<span class="text-muted">None yet</span>';
  if (strongEl) strongEl.innerHTML = strong.length ? strong.map(l=>`<span class="badge badge-green">${l}</span>`).join(' ') : '<span class="text-muted">None yet</span>';

  // Topic rows
  container.innerHTML = allTopics.map(t => {
    const d   = data[t.key] || {};
    const score = d.lastScore ?? null;
    const done  = d.done ?? false;
    const scoreColor = score === null ? 'var(--text-muted)' : score >= 70 ? 'var(--success)' : score >= 40 ? 'var(--warning)' : 'var(--danger)';
    return `
      <div class="card" style="margin-bottom:12px;padding:16px 20px">
        <div style="display:flex;align-items:center;gap:12px">
          <span style="font-size:1.1rem">${done ? '✅' : '⭕'}</span>
          <div style="flex:1">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
              <span style="font-weight:600;font-size:.92rem">${t.label}</span>
              <span style="font-size:.82rem;color:${scoreColor};font-weight:700">${score !== null ? score+'% quiz' : 'Not attempted'}</span>
            </div>
            <div class="progress-bar">
              <div class="progress-fill" style="width:${done ? '100' : score || 0}%"></div>
            </div>
          </div>
          <span class="badge badge-${t.cat==='Quantitative'?'blue':t.cat==='Logical'?'violet':t.cat==='Analytical'?'green':t.cat==='Reading'?'amber':'red'}" style="font-size:.7rem">${t.cat}</span>
        </div>
      </div>`;
  }).join('');

  function setEl(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  }
}

/* ── Main Init ──────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  ThemeManager.init();
  NavbarManager.init();
  SearchManager.init();
  ProgressTracker.init();
  BookmarkManager.init();
  QuizEngine.init();
  PracticeManager.init();
  AccordionManager.init();
  TabManager.init();
  initBackTop();
  initProgressBars();
  initResume();
  initDashboard();

  // Slight delay for GSAP (ensures DOM is painted)
  requestAnimationFrame(initGSAP);
});
