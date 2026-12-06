/**
 * Digital Safety Check - application controller
 * Flow: name -> 10 questions -> certificate image (PNG)
 * No data leaves the browser.
 */
(function () {
  'use strict';

  var QUESTIONS = window.DSC.QUESTIONS;
  var BANDS = window.DSC.BANDS;
  var Certificate = window.DSC.Certificate;
  var TOTAL = QUESTIONS.length;
  var LETTERS = ['A', 'B', 'C', 'D'];
  var CHEERS = ['🚀 Great start!', '🔥 Keep going!', '💡 Nice thinking!', '🎯 Stay sharp!', '⚡ Halfway there!',
    '🧠 Brain on!', '🌟 Almost there!', '🛡️ Defend well!', '🏁 Nearly done!', '🎉 Last one!'];

  /* ---------- state ---------- */
  var advanceTimer = null;
  var state = { name: '', current: 0, answers: [], orders: [], result: null, imageUrl: null, blob: null };

  function secureRandom() {
    if (window.crypto && window.crypto.getRandomValues) {
      var a = new Uint32Array(1); window.crypto.getRandomValues(a); return a[0] / 4294967296;
    }
    return Math.random();
  }

  function shuffle(arr) {                       // Fisher-Yates
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(secureRandom() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function resetQuiz() {
    state.current = 0; state.answers = []; state.orders = []; state.result = null;
    for (var i = 0; i < TOTAL; i++) {
      state.answers.push(null);
      state.orders.push(shuffle([0, 1, 2, 3]));  // fresh option order for every attempt
    }
    clearImage();
  }

  function clearImage() {
    if (state.imageUrl) URL.revokeObjectURL(state.imageUrl);
    state.imageUrl = null; state.blob = null;
  }

  /* ---------- DOM ---------- */
  function $(id) { return document.getElementById(id); }
  var els = {
    start: $('screen-start'), quiz: $('screen-quiz'), results: $('screen-results'),
    form: $('start-form'), name: $('name-input'), nameError: $('name-error'),
    hello: $('hello'), counter: $('question-counter'), cheer: $('cheer'), chip: $('topic-chip'),
    progress: $('progress'), bar: $('progress-bar'),
    legend: $('question-legend'), options: $('options'), error: $('quiz-error'),
    btnPrev: $('btn-prev'), btnNext: $('btn-next'),
    status: $('result-status'), certImg: $('certificate-img'), certWrap: $('certificate-wrap'),
    resultMsg: $('result-message'), btnDownload: $('btn-download'), btnShare: $('btn-share'), btnRetake: $('btn-retake'),
    resultTitle: $('results-title'), scoreLine: $('score-line')
  };

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  function show(screen) {
    [els.start, els.quiz, els.results].forEach(function (s) { s.hidden = (s !== screen); });
    window.scrollTo(0, 0);
  }

  /* ---------- name ---------- */
  function cleanName(raw) {
    return raw.replace(/[\u0000-\u001F\u007F<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
  }

  function validateName(n) {
    if (n.length < 2) return 'Please enter your full name (at least 2 characters).';
    if (!/\p{L}/u.test(n)) return 'Your name should contain letters.';
    return '';
  }

  /* ---------- quiz ---------- */
  function answeredCount() {
    return state.answers.filter(function (a) { return a !== null; }).length;
  }

  function updateProgress() {
    var n = answeredCount();
    els.bar.style.width = (n / TOTAL * 100) + '%';
    els.progress.setAttribute('aria-valuenow', String(n));
    els.progress.setAttribute('aria-valuetext', n + ' of ' + TOTAL + ' questions answered');
  }

  function renderQuestion() {
    var i = state.current, q = QUESTIONS[i], order = state.orders[i];

    els.hello.textContent = '👋 Hi, ' + state.name + '!';
    els.counter.textContent = 'Question ' + (i + 1) + ' of ' + TOTAL;
    els.cheer.textContent = CHEERS[i];
    els.chip.textContent = q.emoji + ' ' + q.topic;
    els.legend.textContent = q.q;
    els.error.hidden = true;
    updateProgress();

    els.options.innerHTML = '';
    order.forEach(function (origIdx, pos) {
      var label = el('label', 'option opt-' + pos);
      var input = document.createElement('input');
      input.type = 'radio'; input.name = 'answer'; input.value = String(origIdx);
      input.checked = state.answers[i] === origIdx;
      if (input.checked) label.classList.add('selected');
      input.addEventListener('change', function () { selectAnswer(origIdx); });
      label.appendChild(input);
      label.appendChild(el('span', 'letter', LETTERS[pos]));
      label.appendChild(el('span', 'text', q.options[origIdx]));
      els.options.appendChild(label);
    });

    els.btnPrev.disabled = (i === 0);
    els.btnNext.textContent = (i === TOTAL - 1) ? '🎓 Finish & Get Certificate' : 'Next →';
    window.scrollTo(0, 0);
  }

  function selectAnswer(origIdx) {
    var i = state.current;
    state.answers[i] = origIdx;
    els.error.hidden = true;
    Array.prototype.forEach.call(els.options.children, function (label, pos) {
      label.classList.toggle('selected', state.orders[i][pos] === origIdx);
    });
    updateProgress();
    // Quick mode: after a short pause, move on automatically (not on the last question)
    if (i < TOTAL - 1) {
      clearTimeout(advanceTimer);
      advanceTimer = setTimeout(function () {
        if (state.current === i && !els.quiz.hidden) { state.current++; renderQuestion(); }
      }, 380);
    }
  }

  function showError(msg) { els.error.textContent = msg; els.error.hidden = false; }

  function goNext() {
    clearTimeout(advanceTimer);
    if (state.answers[state.current] === null) { showError('⚠️ Please choose an answer to continue.'); return; }
    if (state.current < TOTAL - 1) { state.current++; renderQuestion(); }
    else finish();
  }

  function goPrev() {
    clearTimeout(advanceTimer);
    if (state.current > 0) { state.current--; renderQuestion(); }
  }

  /* ---------- scoring ---------- */
  function compute() {
    var score = 0;
    state.answers.forEach(function (a, i) { if (a === QUESTIONS[i].answer) score++; });
    var pct = Math.round(score / TOTAL * 100);
    var band = BANDS.filter(function (b) { return pct >= b.minPct; })[0];
    return { score: score, pct: pct, band: band };
  }

  function loadLogo() {
    return new Promise(function (resolve) {
      if (!window.HAYA_LOGO) { resolve(null); return; }
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = function () { resolve(null); };
      img.src = window.HAYA_LOGO;              // data URI: keeps the canvas export-safe
    });
  }

  function loadSignature() {
    return new Promise(function (resolve) {
      if (!window.ASIF_SIGNATURE) { resolve(null); return; }
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = function () { resolve(null); };
      img.src = window.ASIF_SIGNATURE;         // data URI: keeps the canvas export-safe
    });
  }

  function finish() {
    var missing = [];
    state.answers.forEach(function (a, i) { if (a === null) missing.push(i + 1); });
    if (missing.length) {
      state.current = missing[0] - 1; renderQuestion();
      showError('⚠️ Please answer every question. Unanswered: ' + missing.join(', ') + '.');
      return;
    }
    state.takenAt = new Date();             // date the quiz was completed
    state.result = compute();
    showResults();
  }

  function showResults() {
    var r = state.result;
    els.certWrap.hidden = true;
    els.btnDownload.disabled = true; els.btnShare.disabled = true;
    els.status.hidden = false;
    els.status.textContent = '✨ Creating your certificate…';
    els.resultTitle.textContent = r.band.emoji + ' Congratulations, ' + state.name + '!';
    els.scoreLine.textContent = 'You scored ' + r.score + ' out of ' + TOTAL + ' (' + r.pct + '%) · Role: ' + r.band.role;
    els.resultMsg.textContent = r.band.msg;
    show(els.results);
    els.resultTitle.focus({ preventScroll: true });

    var fontsReady = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
    Promise.all([loadLogo(), fontsReady, loadSignature()]).then(function (res) {
      var out = Certificate.render({
        name: state.name, score: r.score, total: TOTAL, pct: r.pct, band: r.band,
        logo: res[0], signature: res[2], date: state.takenAt || new Date()
      });
      return Certificate.toBlob(out.canvas);
    }).then(function (blob) {
      clearImage();
      state.blob = blob; state.imageUrl = URL.createObjectURL(blob);
      els.certImg.src = state.imageUrl;
      els.certImg.alt = 'Certificate of ' + r.band.level +
        ' awarded to ' + state.name + ' with a score of ' + r.score + ' out of ' + TOTAL + '.';
      els.certWrap.hidden = false; els.status.hidden = true; els.btnDownload.disabled = false; els.btnShare.disabled = false;
    }).catch(function () {
      els.status.textContent = '😕 Sorry, the certificate could not be created in this browser. Please try again in Chrome, Edge, Firefox or Safari.';
    });
  }

  function fileSafe(name) {
    return name.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'Participant';
  }

  function downloadImage() {
    if (!state.imageUrl) return;
    var a = document.createElement('a');
    a.href = state.imageUrl;
    a.download = 'Digital-Safety-Certificate-' + fileSafe(state.name) + '.png';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
  }

  function shareImage() {
    if (!state.blob) return;
    var file = new File([state.blob], 'Digital-Safety-Certificate-' + fileSafe(state.name) + '.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file], title: 'My Digital Safety Certificate' }).catch(function () {});
    } else {
      downloadImage();
    }
  }

  /* ---------- events ---------- */
  els.form.addEventListener('submit', function (e) {
    e.preventDefault();
    var n = cleanName(els.name.value);
    var err = validateName(n);
    if (err) {
      els.nameError.textContent = '⚠️ ' + err; els.nameError.hidden = false; els.name.focus(); return;
    }
    els.nameError.hidden = true;
    state.name = n;
    resetQuiz();
    show(els.quiz);
    renderQuestion();
  });
  els.name.addEventListener('input', function () { els.nameError.hidden = true; });
  els.btnNext.addEventListener('click', goNext);
  els.btnPrev.addEventListener('click', goPrev);
  els.btnDownload.addEventListener('click', downloadImage);
  els.btnShare.addEventListener('click', shareImage);
  els.btnRetake.addEventListener('click', function () {
    clearImage(); els.certImg.removeAttribute('src');
    state.name = ''; els.name.value = '';
    show(els.start); els.name.focus();
  });

  resetQuiz();
})();
