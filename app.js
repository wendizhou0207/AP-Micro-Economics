(function () {
  'use strict';

  const EXAMS = window.AP_MICRO_EXAMS || {};
  const BANK = window.AP_MICRO_BANK || { mcqs: [], frqs: [] };
  const KB = window.AP_MICRO_KB || { index: {}, files: {} };
  const UNITS = window.AP_MICRO_UNITS || [];
  const GRAPHS = window.AP_MICRO_GRAPHS || { catalog: [], render: () => ({ svg: '', caption: '' }) };

  const STORAGE_PREFIX = 'ap_micro_state_';
  const STORAGE_VER = '_v1';

  const state = {
    libraryFilter: 'all',
    librarySearch: '',
    selectedExamId: Object.keys(EXAMS)[0] || null,
    activeExam: null,
    mode: 'full', // full | mcq | frq | single-frq | study
    section: 'mcq', // mcq | frq
    items: [], // current section questions
    currentIndex: 0,
    answers: {}, // { [qId]: 'A' }
    eliminated: {}, // { [qId]: { A: true } }
    flagged: {}, // { [qId]: true }
    frqResponses: {}, // { [frqId]: { a: '', b: '', ... } }
    frqSelfScores: {}, // { [frqId]: number }
    studyRevealed: {}, // { [qId]: true }
    timerSeconds: 0,
    timerHidden: false,
    timerHandle: null,
    breakSeconds: 600,
    breakHandle: null,
    annotateActive: false,
    highlightColor: '#fef08a',
    lineFocusActive: false,
    fontSize: 16,
    mcqReviewFilter: 'all',
    mcqReviewUnit: 'all',
  };

  // ==================== HELPERS ====================
  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function renderMarkdown(md) {
    if (!md) return '';
    const lines = String(md).split('\n');
    let html = '';
    let inList = false;
    let inTable = false;

    const inlineFmt = (txt) =>
      esc(txt)
        .replace(/\$\$([^$]+)\$\$/g, '<code class="math-inline">$1</code>')
        .replace(/\$([^$]+)\$/g, '<code class="math-inline">$1</code>')
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/\*([^*]+)\*/g, '<em>$1</em>')
        .replace(/`([^`]+)`/g, '<code>$1</code>');

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trimEnd();
      if (line.startsWith('|') && line.endsWith('|')) {
        if (inList) { html += '</ul>'; inList = false; }
        if (/^\|[\s\-:|]+\|$/.test(line)) continue;
        const cells = line.slice(1, -1).split('|').map((c) => c.trim());
        if (!inTable) {
          html += '<table><thead><tr>' + cells.map((c) => `<th>${inlineFmt(c)}</th>`).join('') + '</tr></thead><tbody>';
          inTable = true;
        } else {
          html += '<tr>' + cells.map((c) => `<td>${inlineFmt(c)}</td>`).join('') + '</tr>';
        }
        continue;
      }
      if (inTable) { html += '</tbody></table>'; inTable = false; }

      if (/^#{1,4}\s+/.test(line)) {
        if (inList) { html += '</ul>'; inList = false; }
        const lvl = line.match(/^(#+)/)[1].length;
        html += `<h${lvl}>${inlineFmt(line.replace(/^#+\s+/, ''))}</h${lvl}>`;
      } else if (/^[\*\-]\s+/.test(line.trim())) {
        if (!inList) { html += '<ul>'; inList = true; }
        html += `<li>${inlineFmt(line.trim().replace(/^[\*\-]\s+/, ''))}</li>`;
      } else if (line.trim() === '') {
        if (inList) { html += '</ul>'; inList = false; }
      } else {
        if (inList) { html += '</ul>'; inList = false; }
        html += `<p>${inlineFmt(line)}</p>`;
      }
    }
    if (inList) html += '</ul>';
    if (inTable) html += '</tbody></table>';
    return html;
  }

  function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach((el) => el.classList.remove('active'));
    $(screenId).classList.add('active');
  }

  function storageKey(examId) {
    return `${STORAGE_PREFIX}${examId}${STORAGE_VER}`;
  }

  function saveState() {
    if (!state.activeExam) return;
    const payload = {
      examId: state.activeExam.id,
      title: state.activeExam.title,
      mode: state.mode,
      section: state.section,
      currentIndex: state.currentIndex,
      answers: state.answers,
      eliminated: state.eliminated,
      flagged: state.flagged,
      frqResponses: state.frqResponses,
      frqSelfScores: state.frqSelfScores,
      timerSeconds: state.timerSeconds,
      updatedAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(storageKey(state.activeExam.id), JSON.stringify(payload));
    } catch (_) {}
  }

  function loadAllSaved() {
    const out = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(STORAGE_PREFIX) && k.endsWith(STORAGE_VER)) {
        try {
          out.push({ key: k, data: JSON.parse(localStorage.getItem(k)) });
        } catch (_) {}
      }
    }
    return out.sort((a, b) => (b.data.updatedAt || '').localeCompare(a.data.updatedAt || ''));
  }

  // ==================== LOBBY ====================
  function renderLobby() {
    renderExamList();
    renderExamDetail();
    renderSavedList();
    renderUnitPills();
  }

  function renderExamList() {
    const container = $('examList');
    const q = (state.librarySearch || '').trim().toLowerCase();
    const list = Object.values(EXAMS).filter((ex) => {
      const tags = ex.tags || [ex.category];
      if (state.libraryFilter !== 'all' && !tags.includes(state.libraryFilter)) return false;
      if (q) {
        const hay = `${ex.title} ${ex.subtitle} ${ex.year || ''} ${tags.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (!list.length) {
      container.innerHTML = '<p class="muted-sm" style="padding:12px;">No exams match this filter.</p>';
      return;
    }

    if (!state.selectedExamId || !EXAMS[state.selectedExamId] || !list.some((e) => e.id === state.selectedExamId)) {
      state.selectedExamId = list[0].id;
    }

    container.innerHTML = list
      .map(
        (ex) => `
      <button class="exam-item ${ex.id === state.selectedExamId ? 'active' : ''}" data-id="${esc(ex.id)}" type="button">
        <div class="exam-item-title">${esc(ex.title)}</div>
        <div class="exam-item-sub">${esc(ex.subtitle)}</div>
      </button>`
      )
      .join('');

    container.querySelectorAll('.exam-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedExamId = btn.dataset.id;
        renderExamList();
        renderExamDetail();
      });
    });
  }

  function renderExamDetail() {
    const ex = EXAMS[state.selectedExamId];
    if (!ex) return;

    $('detailBadge').textContent = ex.badgeLabel || (ex.category === 'past' ? 'Past Official Exam' : 'Generated Mock · KB-Linked');
    $('detailBadge').className = `badge ${ex.badgeClass || (ex.category === 'past' ? 'badge-gold' : 'badge-blue')}`;
    $('detailTitle').textContent = ex.title;
    $('detailSubtitle').textContent = ex.subtitle;

    const mcqCount = (ex.mcqs || []).length;
    const frqCount = (ex.frqs || []).length;
    $('ovMcq').textContent = mcqCount ? `${mcqCount} MCQs · ${Math.round((mcqCount / 60) * 70)} min` : 'No MCQs in this set';
    $('ovFrq').textContent = frqCount ? `${frqCount} FRQs · ${ex.examOverview?.frqMinutes || 60} min` : 'No FRQs in this set';

    document.querySelectorAll('.mode-btn').forEach((btn) => {
      const m = btn.dataset.mode;
      if (m === 'full') btn.disabled = !(mcqCount && frqCount);
      else if (m === 'mcq') btn.disabled = !mcqCount;
      else if (m === 'frq') btn.disabled = !frqCount;
      else btn.disabled = !(mcqCount || frqCount);
    });

    const singleRow = $('singleFrqRow');
    const singleBtns = $('singleFrqButtons');
    if (frqCount > 0) {
      singleRow.classList.remove('hidden');
      singleBtns.innerHTML = ex.frqs
        .map(
          (f, idx) =>
            `<button class="btn btn-outline btn-sm" data-frq-idx="${idx}" type="button">Q${f.number}: ${esc(f.type)} (${f.suggestedMinutes}m)</button>`
        )
        .join('');
      singleBtns.querySelectorAll('button').forEach((b) => {
        b.addEventListener('click', () => startExam(ex, 'single-frq', Number(b.dataset.frqIdx)));
      });
    } else {
      singleRow.classList.add('hidden');
    }
  }

  function renderSavedList() {
    const saved = loadAllSaved();
    const box = $('savedProgressList');
    if (!saved.length) {
      box.innerHTML = '<p class="muted-sm">No saved attempts yet.</p>';
      return;
    }
    box.innerHTML = saved
      .map(
        ({ key, data }) => `
      <div class="saved-item">
        <div>
          <strong>${esc(data.title || data.examId)}</strong>
          <div class="muted-sm">${esc(data.mode)} · ${Object.keys(data.answers || {}).length} MCQs</div>
        </div>
        <div class="saved-item-actions">
          <button class="btn btn-primary btn-sm resume-btn" data-key="${esc(key)}" type="button">Resume</button>
          <button class="btn btn-outline btn-sm del-btn" data-key="${esc(key)}" type="button">✕</button>
        </div>
      </div>`
      )
      .join('');

    box.querySelectorAll('.resume-btn').forEach((b) => {
      b.addEventListener('click', () => {
        const raw = JSON.parse(localStorage.getItem(b.dataset.key));
        const ex = EXAMS[raw.examId];
        if (!ex) return;
        resumeSavedExam(ex, raw);
      });
    });
    box.querySelectorAll('.del-btn').forEach((b) => {
      b.addEventListener('click', () => {
        localStorage.removeItem(b.dataset.key);
        renderSavedList();
      });
    });
  }

  function renderUnitPills() {
    $('unitPillsRow').innerHTML = UNITS.map(
      (u) => `<div class="unit-pill">${esc(u.tag)}: ${esc(u.name)} <strong>(${esc(u.target)})</strong></div>`
    ).join('');
  }

  // ==================== EXAM ENGINE ====================
  function clearTimers() {
    if (state.timerHandle) clearInterval(state.timerHandle);
    if (state.breakHandle) clearInterval(state.breakHandle);
    state.timerHandle = null;
    state.breakHandle = null;
  }

  function startExam(exam, mode, singleFrqIdx = 0) {
    clearTimers();
    state.activeExam = exam;
    state.mode = mode;
    state.answers = {};
    state.eliminated = {};
    state.flagged = {};
    state.frqResponses = {};
    state.frqSelfScores = {};
    state.studyRevealed = {};
    state.currentIndex = 0;

    if (mode === 'frq') {
      setupSection('frq', exam.frqs);
    } else if (mode === 'single-frq') {
      const target = exam.frqs[singleFrqIdx];
      setupSection('frq', [target]);
    } else if (mode === 'study') {
      if (exam.mcqs && exam.mcqs.length) setupSection('mcq', exam.mcqs);
      else setupSection('frq', exam.frqs);
    } else {
      setupSection('mcq', exam.mcqs);
    }

    showScreen('examScreen');
    renderQuestion();
  }

  function resumeSavedExam(exam, saved) {
    clearTimers();
    state.activeExam = exam;
    state.mode = saved.mode || 'full';
    state.answers = saved.answers || {};
    state.eliminated = saved.eliminated || {};
    state.flagged = saved.flagged || {};
    state.frqResponses = saved.frqResponses || {};
    state.frqSelfScores = saved.frqSelfScores || {};
    state.studyRevealed = {};
    const sec = saved.section || 'mcq';
    const items = sec === 'frq' ? exam.frqs : exam.mcqs;
    setupSection(sec, items, saved.timerSeconds);
    state.currentIndex = Math.min(saved.currentIndex || 0, Math.max(0, items.length - 1));
    showScreen('examScreen');
    renderQuestion();
  }

  function setupSection(sec, items, overrideSeconds = null) {
    clearTimers();
    state.section = sec;
    state.items = items || [];
    state.currentIndex = 0;

    $('examTitleLabel').textContent = state.activeExam.title;
    $('examSectionLabel').textContent =
      state.mode === 'study'
        ? 'Untimed Study Mode'
        : sec === 'mcq'
        ? 'Section I: Multiple Choice'
        : 'Section II: Free Response';

    if (state.mode === 'study') {
      $('timerDisplay').textContent = 'Untimed';
      $('timerDisplay').classList.remove('low');
    } else {
      const defaultSec =
        sec === 'mcq'
          ? Math.max(60, Math.round((state.items.length / 60) * 70 * 60))
          : Math.max(60, Math.round(state.items.reduce((acc, f) => acc + (f.suggestedMinutes || 15), 0) * 60));
      state.timerSeconds = overrideSeconds !== null ? overrideSeconds : defaultSec;
      updateTimerUI();
      state.timerHandle = setInterval(() => {
        state.timerSeconds--;
        updateTimerUI();
        if (state.timerSeconds <= 0) {
          clearTimers();
          submitCurrentSection();
        }
      }, 1000);
    }
  }

  function updateTimerUI() {
    const el = $('timerDisplay');
    if (state.timerHidden) {
      el.textContent = 'Hidden';
    } else {
      el.textContent = formatTime(state.timerSeconds);
      el.classList.toggle('low', state.timerSeconds <= 300);
    }
  }

  function renderQuestion() {
    const item = state.items[state.currentIndex];
    if (!item) return;

    $('navCurrentNum').textContent = state.currentIndex + 1;
    $('navTotalNum').textContent = state.items.length;
    $('prevBtn').disabled = state.currentIndex === 0;
    $('nextBtn').textContent = state.currentIndex === state.items.length - 1 ? 'Review & Submit →' : 'Next →';

    const isFlagged = !!state.flagged[item.id];
    $('markReviewBtn').textContent = isFlagged ? '⚑ Marked for Review' : '⚑ Mark for Review';
    $('markReviewBtn').classList.toggle('btn-accent', isFlagged);

    if (state.section === 'mcq') renderMcqQuestion(item);
    else renderFrqQuestion(item);

    saveState();
  }

  function renderMcqQuestion(m) {
    const left = $('leftPaneContent');
    const right = $('rightPaneContent');

    const stimText = m.stimulus || m.stem || '';
    const qText = m.stimulus ? m.question || m.stem : m.stem;

    left.innerHTML = `
      <div style="margin-bottom:10px;">
        <span class="badge badge-blue">${esc(m.unitTag)}</span>
        <span class="badge badge-gold">${esc(m.questionType || 'MCQ')}</span>
      </div>
      <div class="stimulus-text">${renderMarkdown(stimText)}</div>
      ${(m.images || []).map((src) => `<img src="${esc(src)}" alt="Question Graph Stimulus" style="max-width:100%;border:1px solid var(--border);border-radius:8px;margin:10px 0;" />`).join('')}
      ${m.graphNote ? `<div class="zh-note-box"><strong>Graph / Visual Note:</strong> ${esc(m.graphNote)}</div>` : ''}
    `;

    const selected = state.answers[m.id];
    const elimMap = state.eliminated[m.id] || {};
    const revealed = !!state.studyRevealed[m.id];

    const choicesHtml = Object.entries(m.choices || {})
      .map(([letter, text]) => {
        let cls = 'choice-btn';
        if (selected === letter) cls += ' selected';
        if (elimMap[letter]) cls += ' eliminated';
        if (revealed) {
          if (letter === m.answer) cls += ' correct-reveal';
          else if (selected === letter && letter !== m.answer) cls += ' wrong-reveal';
        }
        return `
          <div class="choice-row">
            <button class="${cls}" data-letter="${letter}" type="button">
              <span class="choice-letter">${letter}</span>
              <span>${esc(text)}</span>
            </button>
            <button class="elim-btn ${elimMap[letter] ? 'active' : ''}" data-elim="${letter}" type="button" title="Eliminate ${letter}">ABC</button>
          </div>`;
      })
      .join('');

    let studyHtml = '';
    if (state.mode === 'study') {
      if (!revealed) {
        studyHtml = `<div class="study-check-box">
          <button id="studyCheckBtn" class="btn btn-primary btn-sm" type="button">Check Answer &amp; KB Hint</button>
        </div>`;
      } else {
        const hasKey = !!m.answer;
        const isCorrect = hasKey && selected === m.answer;
        const graph = GRAPHS.render(m.graphType);
        studyHtml = `<div class="study-check-box">
          <div style="margin-bottom:8px;">
            <span class="badge ${!hasKey ? 'badge-gold' : isCorrect ? 'badge-green' : 'badge-red'}">${!hasKey ? 'Answer Key Pending' : isCorrect ? 'Correct!' : `Incorrect · Answer: ${m.answer}`}</span>
          </div>
          ${m.zhNote ? `<div class="zh-note-box"><strong>中文精析:</strong> ${esc(m.zhNote)}</div>` : ''}
          ${hasKey && m.explanations && m.explanations[m.answer] ? `<p><strong>Explanation:</strong> ${esc(m.explanations[m.answer])}</p>` : ''}
          <div class="graph-card">${graph.svg}<div class="graph-caption">${esc(graph.caption)}</div></div>
        </div>`;
      }
    }

    right.innerHTML = `
      <div class="q-header-row">
        <span class="q-num-badge">Question ${state.currentIndex + 1}</span>
        <span class="muted-sm">${esc(m.skillLabel || m.unitTag)}</span>
      </div>
      <div class="q-stem">${renderMarkdown(qText)}</div>
      <div class="choices-list">${choicesHtml}</div>
      ${studyHtml}
    `;

    right.querySelectorAll('.choice-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.answers[m.id] = btn.dataset.letter;
        renderMcqQuestion(m);
        saveState();
      });
    });

    right.querySelectorAll('.elim-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const l = btn.dataset.elim;
        state.eliminated[m.id] = state.eliminated[m.id] || {};
        state.eliminated[m.id][l] = !state.eliminated[m.id][l];
        renderMcqQuestion(m);
        saveState();
      });
    });

    if ($('studyCheckBtn')) {
      $('studyCheckBtn').addEventListener('click', () => {
        state.studyRevealed[m.id] = true;
        renderMcqQuestion(m);
      });
    }
  }

  function renderFrqQuestion(f) {
    const left = $('leftPaneContent');
    const right = $('rightPaneContent');
    const parts = f.parts || [];

    left.innerHTML = `
      <div style="margin-bottom:10px;">
        <span class="badge badge-gold">${esc(f.type)} (${f.points} pts · ~${f.suggestedMinutes} min)</span>
        <span class="badge badge-blue">${esc(f.unitTag)}</span>
      </div>
      <h3>${esc(f.promptTitle || f.title)}</h3>
      ${f.graphImage ? `<img src="${esc(f.graphImage)}" alt="Official FRQ Stimulus" style="max-width:100%;border:1px solid var(--border);border-radius:8px;margin:10px 0;" />` : ''}
      ${f.graphDescription ? `<div class="zh-note-box"><strong>Visual Stimulus:</strong> ${esc(f.graphDescription)}</div>` : ''}
      <div class="stimulus-text">
        ${renderMarkdown(f.promptIntro)}
        ${renderMarkdown(f.promptBody)}
        <p><strong>${esc(f.promptTask)}</strong></p>
      </div>
      ${parts
        .map(
          (p) => `
        <div class="frq-part-card">
          <div class="frq-part-head"><span>(${esc(p.part)})</span><span>${p.points || 1} pt(s)</span></div>
          <div>${renderMarkdown(p.prompt)}</div>
        </div>`
        )
        .join('')}
    `;

    const resp = state.frqResponses[f.id] || {};
    const editorParts = parts.length
      ? parts.map((p) => ({ key: p.part, label: `Part (${p.part})`, placeholder: p.graphRequirements ? 'Describe your graph labels/curves and show calculations...' : 'Type your explanation and work...' }))
      : [{ key: 'full', label: 'Free-Response Answer', placeholder: 'Write your complete response here...' }];

    right.innerHTML = `
      <div class="q-header-row">
        <span class="q-num-badge">FRQ ${state.currentIndex + 1}</span>
        <div style="display:flex;align-items:center;gap:8px;">
          <button id="frqWorkspaceAiGradeBtn" class="btn btn-accent btn-sm" type="button">✦ AI 实时批改 / Grade FRQ</button>
          <span class="muted-sm">Auto-saved locally</span>
        </div>
      </div>
      ${editorParts
        .map(
          (ep) => `
        <div class="frq-part-card">
          <label class="frq-part-head" for="frq_${esc(ep.key)}">${esc(ep.label)}</label>
          <textarea class="frq-textarea" id="frq_${esc(ep.key)}" data-part="${esc(ep.key)}" placeholder="${esc(ep.placeholder)}">${esc(resp[ep.key] || '')}</textarea>
        </div>`
        )
        .join('')}
    `;

    right.querySelectorAll('.frq-textarea').forEach((ta) => {
      ta.addEventListener('input', () => {
        state.frqResponses[f.id] = state.frqResponses[f.id] || {};
        state.frqResponses[f.id][ta.dataset.part] = ta.value;
        saveState();
      });
    });

    if ($('frqWorkspaceAiGradeBtn')) {
      $('frqWorkspaceAiGradeBtn').addEventListener('click', () => openAiGradeModal(f.id));
    }
  }

  // ==================== CHECK WORK & BREAK ====================
  function openCheckWork() {
    $('checkWorkTitle').textContent = `Check Your Work — ${state.section === 'mcq' ? 'Section I (MCQ)' : 'Section II (FRQ)'}`;
    const grid = $('checkWorkGrid');
    grid.innerHTML = state.items
      .map((it, idx) => {
        const isAns =
          state.section === 'mcq'
            ? !!state.answers[it.id]
            : Object.values(state.frqResponses[it.id] || {}).some((v) => v && v.trim().length > 0);
        const isFlag = !!state.flagged[it.id];
        return `<button class="grid-tile ${isAns ? 'answered' : ''} ${isFlag ? 'flagged' : ''}" data-idx="${idx}" type="button">${idx + 1}</button>`;
      })
      .join('');

    grid.querySelectorAll('.grid-tile').forEach((b) => {
      b.addEventListener('click', () => {
        state.currentIndex = Number(b.dataset.idx);
        showScreen('examScreen');
        renderQuestion();
      });
    });

    showScreen('checkWorkScreen');
  }

  function submitCurrentSection() {
    clearTimers();
    if (state.mode === 'full' && state.section === 'mcq' && (state.activeExam.frqs || []).length > 0) {
      startBreakScreen();
    } else {
      showResults();
    }
  }

  function startBreakScreen() {
    state.breakSeconds = 600;
    $('breakTimerDisplay').textContent = formatTime(state.breakSeconds);
    showScreen('breakScreen');
    state.breakHandle = setInterval(() => {
      state.breakSeconds--;
      $('breakTimerDisplay').textContent = formatTime(state.breakSeconds);
      if (state.breakSeconds <= 0) {
        clearTimers();
        beginFrqSection();
      }
    }, 1000);
  }

  function beginFrqSection() {
    clearTimers();
    setupSection('frq', state.activeExam.frqs);
    showScreen('examScreen');
    renderQuestion();
  }

  // ==================== RESULTS (4 TABS) ====================
  function showResults() {
    clearTimers();
    $('resultsTitle').textContent = state.activeExam.title;
    renderSummaryTab();
    renderMcqReviewTab();
    renderFrqReviewTab();
    renderExportTab();
    showScreen('resultsScreen');
  }

  function computeScores() {
    const mcqs = state.mode === 'frq' || state.mode === 'single-frq' ? [] : state.activeExam.mcqs || [];
    const frqs = state.mode === 'mcq' ? [] : state.mode === 'single-frq' ? state.items : state.activeExam.frqs || [];

    let mcqCorrect = 0;
    mcqs.forEach((m) => {
      if (state.answers[m.id] === m.answer) mcqCorrect++;
    });

    let frqMax = 0;
    let frqEarned = 0;
    frqs.forEach((f) => {
      frqMax += f.points || 5;
      frqEarned += Number(state.frqSelfScores[f.id] || 0);
    });

    // Composite out of 90 (60 MCQ + 30 FRQ)
    let composite = 0;
    if (mcqs.length && frqs.length) {
      composite = (mcqCorrect / mcqs.length) * 60 + (frqEarned / frqMax) * 30;
    } else if (mcqs.length) {
      composite = (mcqCorrect / mcqs.length) * 90;
    } else if (frqs.length) {
      composite = (frqEarned / frqMax) * 90;
    }

    const cutoffs = state.activeExam.cutoffs || { '5': 72, '4': 58, '3': 44, '2': 32 };
    let apScore = 1;
    if (composite >= cutoffs['5']) apScore = 5;
    else if (composite >= cutoffs['4']) apScore = 4;
    else if (composite >= cutoffs['3']) apScore = 3;
    else if (composite >= cutoffs['2']) apScore = 2;

    return { mcqs, mcqCorrect, frqs, frqMax, frqEarned, composite: Math.round(composite * 10) / 10, apScore };
  }

  function renderSummaryTab() {
    const s = computeScores();
    const unitStats = UNITS.map((u) => {
      const qs = s.mcqs.filter((m) => m.unitTag === u.tag);
      const ok = qs.filter((m) => state.answers[m.id] === m.answer).length;
      return { ...u, total: qs.length, ok };
    });

    $('tabSummary').innerHTML = `
      <div class="score-hero">
        <div class="score-card">
          <div class="ov-label">Estimated AP Score</div>
          <div class="score-big">${s.apScore} / 5</div>
          <div class="muted-sm">Composite: ${s.composite} / 90 (Cutoffs: 5≥72, 4≥58, 3≥44, 2≥32)</div>
        </div>
        <div class="score-card">
          <div class="ov-label">Section I · MCQ</div>
          <div class="score-big">${s.mcqs.length ? `${s.mcqCorrect}/${s.mcqs.length}` : 'N/A'}</div>
          <div class="muted-sm">${s.mcqs.length ? `${Math.round((s.mcqCorrect / s.mcqs.length) * 100)}% accuracy (66.67% weight)` : 'Not taken'}</div>
        </div>
        <div class="score-card">
          <div class="ov-label">Section II · FRQ (Self-Scored)</div>
          <div class="score-big">${s.frqs.length ? `${s.frqEarned}/${s.frqMax}` : 'N/A'}</div>
          <div class="muted-sm">Adjust FRQ rubric scores in Tab 3 (33.33% weight)</div>
        </div>
      </div>

      <div class="review-card">
        <h3>Unit 1–6 Mastery Breakdown</h3>
        ${unitStats
          .map((u) => {
            const pct = u.total ? Math.round((u.ok / u.total) * 100) : 0;
            return `
            <div style="margin-bottom:12px;">
              <div style="display:flex;justify-content:space-between;font-size:0.88rem;font-weight:600;">
                <span>${esc(u.tag)}: ${esc(u.name)} (${esc(u.target)})</span>
                <span>${u.total ? `${u.ok}/${u.total} (${pct}%)` : 'No MCQs'}</span>
              </div>
              <div style="height:8px;background:#e2e8f0;border-radius:99px;margin-top:5px;overflow:hidden;">
                <div style="width:${pct}%;height:100%;background:var(--blue);"></div>
              </div>
            </div>`;
          })
          .join('')}
      </div>
    `;
  }

  function renderMcqReviewTab() {
    const mcqs = state.mode === 'frq' || state.mode === 'single-frq' ? [] : state.activeExam.mcqs || [];
    if (!mcqs.length) {
      $('tabMcq').innerHTML = '<div class="review-card"><p class="muted">No MCQs were included in this session.</p></div>';
      return;
    }

    const filtered = mcqs.filter((m) => {
      const userAns = state.answers[m.id];
      if (state.mcqReviewFilter === 'wrong' && (!userAns || userAns === m.answer)) return false;
      if (state.mcqReviewFilter === 'skipped' && userAns) return false;
      if (state.mcqReviewFilter === 'flagged' && !state.flagged[m.id]) return false;
      if (state.mcqReviewUnit !== 'all' && m.unitTag !== state.mcqReviewUnit) return false;
      return true;
    });

    $('tabMcq').innerHTML = `
      <div class="review-card" style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;align-items:center;">
        <div class="filter-pills" id="mcqRevFilterPills">
          <button class="pill ${state.mcqReviewFilter === 'all' ? 'active' : ''}" data-f="all" type="button">All (${mcqs.length})</button>
          <button class="pill ${state.mcqReviewFilter === 'wrong' ? 'active' : ''}" data-f="wrong" type="button">Incorrect</button>
          <button class="pill ${state.mcqReviewFilter === 'skipped' ? 'active' : ''}" data-f="skipped" type="button">Skipped</button>
          <button class="pill ${state.mcqReviewFilter === 'flagged' ? 'active' : ''}" data-f="flagged" type="button">Flagged</button>
        </div>
        <select id="mcqRevUnitSel" class="select-input" style="width:auto;">
          <option value="all">All Units</option>
          ${UNITS.map((u) => `<option value="${esc(u.tag)}" ${state.mcqReviewUnit === u.tag ? 'selected' : ''}>${esc(u.tag)}</option>`).join('')}
        </select>
      </div>
      ${filtered
        .map((m) => {
          const ua = state.answers[m.id];
          const ok = ua === m.answer;
          const graph = GRAPHS.render(m.graphType);
          return `
          <div class="review-card">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
              <div>
                <span class="q-num-badge">Q${m.number}</span>
                <span class="badge ${ok ? 'badge-green' : 'badge-red'}">${ok ? 'Correct' : ua ? `Your Answer: ${ua} · Key: ${m.answer}` : `Skipped · Key: ${m.answer}`}</span>
                <span class="badge badge-blue">${esc(m.unitTag)}</span>
              </div>
              ${(m.kbRefs || []).map((r) => `<button class="btn btn-outline btn-sm kb-jump-btn" data-file="${esc(r.file)}" type="button">📚 ${esc(r.concept || r.section || 'View KB')}</button>`).join('')}
            </div>
            <div style="margin-top:10px;">${renderMarkdown(m.stem)}</div>
            <div class="review-grid-2col">
              <div>
                ${m.zhNote ? `<div class="zh-note-box"><strong>中文精析:</strong> ${esc(m.zhNote)}</div>` : ''}
                ${(m.stepByStep || []).length ? `<ul>${m.stepByStep.map((st) => `<li>${esc(st)}</li>`).join('')}</ul>` : ''}
                <div style="font-size:0.88rem;">
                  ${Object.entries(m.explanations || {})
                    .map(([k, v]) => (v ? `<p><strong>${k}${k === m.answer ? ' ✓' : ''}:</strong> ${esc(v)}</p>` : ''))
                    .join('')}
                </div>
              </div>
              <div class="graph-card">
                ${graph.svg}
                <div class="graph-caption">${esc(graph.caption)}</div>
              </div>
            </div>
          </div>`;
        })
        .join('')}
    `;

    $('mcqRevFilterPills').querySelectorAll('.pill').forEach((b) => {
      b.addEventListener('click', () => {
        state.mcqReviewFilter = b.dataset.f;
        renderMcqReviewTab();
      });
    });
    $('mcqRevUnitSel').addEventListener('change', (e) => {
      state.mcqReviewUnit = e.target.value;
      renderMcqReviewTab();
    });
    $('tabMcq').querySelectorAll('.kb-jump-btn').forEach((b) => {
      b.addEventListener('click', () => openKnowledgeBase(b.dataset.file));
    });
  }

  function renderFrqReviewTab() {
    const frqs = state.mode === 'mcq' ? [] : state.mode === 'single-frq' ? state.items : state.activeExam.frqs || [];
    if (!frqs.length) {
      $('tabFrq').innerHTML = '<div class="review-card"><p class="muted">No FRQs were included in this session.</p></div>';
      return;
    }

    $('tabFrq').innerHTML = frqs
      .map((f) => {
        const resp = state.frqResponses[f.id] || {};
        const graph = GRAPHS.render(f.graphType);
        const maxPts = f.points || 5;
        const curScore = Number(state.frqSelfScores[f.id] || 0);
        return `
        <div class="review-card">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <div>
              <span class="q-num-badge">FRQ ${f.number}</span>
              <span class="badge badge-gold">${esc(f.type)} (${maxPts} pts)</span>
              <span class="badge badge-blue">${esc(f.unitTag)}</span>
            </div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <button class="btn btn-accent btn-sm frq-review-ai-btn" data-fid="${esc(f.id)}" type="button">✦ AI 在线批改</button>
              <label style="font-size:0.86rem;font-weight:700;">Self-Score: <span id="fscore_${esc(f.id)}">${curScore}</span> / ${maxPts}</label>
              <input type="range" min="0" max="${maxPts}" step="1" value="${curScore}" class="frq-score-slider" data-fid="${esc(f.id)}" />
            </div>
          </div>
          <h3 style="margin-top:10px;">${esc(f.title)}</h3>
          <div class="review-grid-2col">
            <div>
              <h4>Your Response</h4>
              ${Object.keys(resp).length ? Object.entries(resp).map(([k, v]) => `<p><strong>(${esc(k)}):</strong> ${esc(v || '(blank)')}</p>`).join('') : '<p class="muted-sm">No response entered.</p>'}
              <h4>Official / Model Answer</h4>
              <div style="background:var(--surface-alt);padding:12px;border-radius:8px;border:1px solid var(--border);">
                ${renderMarkdown(f.modelAnswer)}
              </div>
              ${f.zhNote ? `<div class="zh-note-box"><strong>中文考点精析:</strong> ${esc(f.zhNote)}</div>` : ''}
              ${f.analysis ? `<p>${renderMarkdown(f.analysis)}</p>` : ''}
            </div>
            <div>
              <div class="graph-card">${graph.svg}<div class="graph-caption">${esc(graph.caption)}</div></div>
              ${(f.parts || []).length ? `<h4>Scoring Rubric</h4><ul>${f.parts.map((p) => `<li><strong>(${esc(p.part)}) [${p.points} pt]:</strong> ${esc(p.scoringGuidelines)}</li>`).join('')}</ul>` : ''}
              ${(f.commonPitfalls || []).length ? `<h4>Common Pitfalls</h4><ul>${f.commonPitfalls.map((cp) => `<li>${esc(cp)}</li>`).join('')}</ul>` : ''}
            </div>
          </div>
        </div>`;
      })
      .join('');

    $('tabFrq').querySelectorAll('.frq-score-slider').forEach((sl) => {
      sl.addEventListener('input', () => {
        const fid = sl.dataset.fid;
        state.frqSelfScores[fid] = Number(sl.value);
        $(`fscore_${fid}`).textContent = sl.value;
        saveState();
        renderSummaryTab();
      });
    });

    $('tabFrq').querySelectorAll('.frq-review-ai-btn').forEach((btn) => {
      btn.addEventListener('click', () => openAiGradeModal(btn.dataset.fid));
    });
  }

  function renderExportTab() {
    const s = computeScores();
    const tutorPrompt = buildTutorPrompt(s);
    $('tabExport').innerHTML = `
      <div class="review-card">
        <h3>Export Study Report &amp; AI Tutor Grading</h3>
        <p class="muted">Download your attempt or copy a structured prompt with your FRQ answers and official rubrics for instant AI grading.</p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin:14px 0;">
          <button id="exportMdBtn" class="btn btn-primary" type="button">⬇ Download Markdown Report (.md)</button>
          <button id="exportJsonBtn" class="btn btn-outline" type="button">⬇ Download Raw Data (.json)</button>
          <button id="copyPromptBtn" class="btn btn-accent" type="button">📋 Copy AI Tutor Grading Prompt</button>
        </div>
        <textarea id="tutorPromptPreview" class="frq-textarea" style="min-height:240px;font-family:var(--font-mono);font-size:0.82rem;" readonly>${esc(tutorPrompt)}</textarea>
      </div>
    `;

    $('exportMdBtn').addEventListener('click', () => {
      downloadFile(`ap_micro_report_${state.activeExam.id}.md`, tutorPrompt, 'text/markdown');
    });
    $('exportJsonBtn').addEventListener('click', () => {
      downloadFile(
        `ap_micro_attempt_${state.activeExam.id}.json`,
        JSON.stringify({ examId: state.activeExam.id, scores: s, answers: state.answers, frqResponses: state.frqResponses }, null, 2),
        'application/json'
      );
    });
    $('copyPromptBtn').addEventListener('click', () => {
      navigator.clipboard?.writeText(tutorPrompt);
      $('copyPromptBtn').textContent = '✓ Copied to Clipboard!';
      setTimeout(() => ($('copyPromptBtn').textContent = '📋 Copy AI Tutor Grading Prompt'), 2000);
    });
  }

  function buildTutorPrompt(s) {
    let md = `# AP Microeconomics Practice Report: ${state.activeExam.title}\n`;
    md += `- Estimated AP Score: ${s.apScore}/5 (Composite: ${s.composite}/90)\n`;
    md += `- MCQ: ${s.mcqCorrect}/${s.mcqs.length}\n\n`;
    if (s.frqs.length) {
      md += `## FRQ Responses for Grading\nPlease grade each FRQ part against the official rubric below and point out any missing labels or calculation errors.\n\n`;
      s.frqs.forEach((f) => {
        md += `### FRQ ${f.number}: ${f.title} (${f.points} pts)\n`;
        const resp = state.frqResponses[f.id] || {};
        (f.parts || []).forEach((p) => {
          md += `- **Part (${p.part}) [${p.points} pt]**: ${p.prompt}\n  - *Student Answer*: ${resp[p.part] || '(blank)'}\n  - *Rubric*: ${p.scoringGuidelines}\n`;
        });
        md += '\n';
      });
    }
    return md;
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  // ==================== CUSTOM PRACTICE BUILDER ====================
  function updateCustomCount() {
    const fmt = document.querySelector('#customFormatChips .chip.active')?.dataset.val || 'mcq';
    const src = document.querySelector('#customSourceChips .chip.active')?.dataset.val || 'all';
    const units = Array.from(document.querySelectorAll('#customUnitChips .chip.active')).map((c) => Number(c.dataset.unit));
    const qType = $('customTypeSelect').value;

    const matchMcqs =
      fmt === 'frq'
        ? []
        : BANK.mcqs.filter((m) => {
            if (src !== 'all' && m.source !== src) return false;
            if (units.length && !units.includes(m.unit)) return false;
            if (qType !== 'all' && m.questionType !== qType) return false;
            return true;
          });

    const matchFrqs =
      fmt === 'mcq'
        ? []
        : BANK.frqs.filter((f) => {
            if (src !== 'all' && f.source !== src) return false;
            if (units.length && !units.includes(f.unit)) return false;
            if (qType !== 'all' && !(f.questionTypes || []).includes(qType)) return false;
            return true;
          });

    $('customMatchCount').textContent = `${matchMcqs.length} MCQs + ${matchFrqs.length} FRQs`;
    return { matchMcqs, matchFrqs };
  }

  function launchCustomPractice() {
    const { matchMcqs, matchFrqs } = updateCustomCount();
    if (!matchMcqs.length && !matchFrqs.length) {
      alert('No questions match your current filters. Try widening the units or question type.');
      return;
    }
    const modeSel = $('customModeSelect').value;
    const customExam = {
      id: `custom-${Date.now()}`,
      category: 'generated',
      title: 'Custom Practice Set',
      subtitle: `${matchMcqs.length} MCQs + ${matchFrqs.length} FRQs`,
      cutoffs: { '5': 72, '4': 58, '3': 44, '2': 32 },
      mcqs: matchMcqs.map((m, i) => ({ ...m, number: i + 1 })),
      frqs: matchFrqs.map((f, i) => ({ ...f, number: i + 1 })),
    };
    $('customModal').classList.add('hidden');
    const launchMode = modeSel === 'study' ? 'study' : matchMcqs.length && matchFrqs.length ? 'full' : matchMcqs.length ? 'mcq' : 'frq';
    startExam(customExam, launchMode);
  }

  // ==================== KNOWLEDGE BASE & GRAPH LAB ====================
  function openKnowledgeBase(targetFile = null) {
    const files = Object.keys(KB.files || {});
    const sidebar = $('kbSidebar');
    const navItems = [
      ...files.map((f) => ({
        id: f,
        label: f.replace('knowledge_base/', '').replace('.md', '').replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      })),
      { id: '__graph_lab__', label: '📊 Interactive Graph Lab (All 9 SVG)' },
    ];

    const activeId = targetFile && KB.files[targetFile] ? targetFile : navItems[0]?.id || '__graph_lab__';

    const renderKbBody = (id) => {
      sidebar.querySelectorAll('.kb-nav-btn').forEach((b) => b.classList.toggle('active', b.dataset.id === id));
      if (id === '__graph_lab__') {
        $('kbContent').innerHTML = `
          <h2>Interactive Economic Graph Lab</h2>
          <p class="muted">Essential AP Microeconomics diagrams for FRQ drawing &amp; MCQ analysis.</p>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:16px;">
            ${GRAPHS.catalog
              .map((g) => {
                const r = GRAPHS.render(g.id);
                return `<div class="graph-card"><h4>${esc(g.unit)}: ${esc(g.title)}</h4>${r.svg}<div class="graph-caption">${esc(r.caption)}</div></div>`;
              })
              .join('')}
          </div>`;
      } else {
        $('kbContent').innerHTML = renderMarkdown(KB.files[id] || 'No content found.');
      }
    };

    sidebar.innerHTML = navItems.map((n) => `<button class="kb-nav-btn" data-id="${esc(n.id)}" type="button">${esc(n.label)}</button>`).join('');
    sidebar.querySelectorAll('.kb-nav-btn').forEach((b) => {
      b.addEventListener('click', () => renderKbBody(b.dataset.id));
    });

    renderKbBody(activeId);
    $('kbOverlay').classList.remove('hidden');
  }

  // ==================== AI ONLINE FRQ GRADING ====================
  const AI_CFG_KEY = 'ap_micro_ai_cfg_v1';
  const AI_SECRET_KEY = 'ap_micro_ai_secret_v1';
  let lastAiReportMd = '';

  function getAiConfig() {
    try {
      const cfg = JSON.parse(localStorage.getItem(AI_CFG_KEY) || '{}');
      const secret = sessionStorage.getItem(AI_SECRET_KEY) || localStorage.getItem(AI_SECRET_KEY) || '';
      return {
        provider: cfg.provider || 'gemini',
        endpoint: cfg.endpoint || '',
        model: cfg.model || 'gpt-4o-mini',
        publicPc: !!cfg.publicPc,
        secret,
      };
    } catch (_) {
      return { provider: 'gemini', endpoint: '', model: 'gpt-4o-mini', publicPc: false, secret: '' };
    }
  }

  function saveAiConfig() {
    const provider = $('aiProviderSelect').value;
    const endpoint = $('aiEndpointInput').value.trim();
    const model = $('aiModelInput').value.trim() || 'gpt-4o-mini';
    const publicPc = $('aiPublicPcChk').checked;
    const secret = $('aiSecretInput').value.trim();

    localStorage.setItem(AI_CFG_KEY, JSON.stringify({ provider, endpoint, model, publicPc }));
    if (publicPc) {
      localStorage.removeItem(AI_SECRET_KEY);
      if (secret) sessionStorage.setItem(AI_SECRET_KEY, secret);
    } else {
      sessionStorage.setItem(AI_SECRET_KEY, secret);
      if (secret) localStorage.setItem(AI_SECRET_KEY, secret);
    }
  }

  function syncAiProviderFields() {
    const p = $('aiProviderSelect').value;
    $('aiEndpointGroup').classList.toggle('hidden', p === 'gemini');
    $('aiModelGroup').classList.toggle('hidden', p !== 'openai');
    if (p === 'worker') {
      $('aiEndpointLabel').textContent = 'Cloudflare Worker URL';
      $('aiEndpointInput').placeholder = 'https://ap-micro-grader.your-name.workers.dev';
      $('aiSecretLabel').textContent = 'Access Passcode (可选)';
      $('aiSecretInput').placeholder = '若 Worker 设置了口令请填写';
    } else if (p === 'openai') {
      $('aiEndpointLabel').textContent = 'API Base URL';
      $('aiEndpointInput').placeholder = 'https://api.openai.com/v1';
      $('aiSecretLabel').textContent = 'API Key';
      $('aiSecretInput').placeholder = 'sk-...';
    } else {
      $('aiSecretLabel').textContent = 'Google Gemini API Key';
      $('aiSecretInput').placeholder = 'AIza... (从 aistudio.google.com 获取)';
    }
  }

  function getActiveFrqsList() {
    return state.mode === 'single-frq' ? state.items : state.activeExam?.frqs || [];
  }

  function updateAiMetaStrip() {
    const frqs = getActiveFrqsList();
    const fid = $('aiFrqSelect').value;
    const f = frqs.find((x) => x.id === fid) || frqs[0];
    if (!f) return;
    const resp = state.frqResponses[f.id] || {};
    const totalChars = Object.values(resp).reduce((acc, v) => acc + String(v || '').trim().length, 0);
    $('aiMetaExam').textContent = state.activeExam?.title || 'AP Micro';
    $('aiMetaLength').textContent = `${totalChars} chars · ${f.points || 5} pts max`;
  }

  function openAiGradeModal(targetFrqId = null) {
    const frqs = getActiveFrqsList();
    if (!frqs.length) return;

    $('aiFrqSelect').innerHTML = frqs
      .map((f) => `<option value="${esc(f.id)}">FRQ ${f.number}: ${esc(f.title)} (${f.points || 5} pts)</option>`)
      .join('');
    if (targetFrqId && frqs.some((f) => f.id === targetFrqId)) {
      $('aiFrqSelect').value = targetFrqId;
    }

    const cfg = getAiConfig();
    $('aiProviderSelect').value = cfg.provider;
    $('aiEndpointInput').value = cfg.endpoint;
    $('aiModelInput').value = cfg.model;
    $('aiPublicPcChk').checked = cfg.publicPc;
    $('aiSecretInput').value = cfg.secret;
    syncAiProviderFields();

    if (cfg.secret || (cfg.provider === 'worker' && cfg.endpoint)) {
      $('aiSettingsBox').removeAttribute('open');
    } else {
      $('aiSettingsBox').setAttribute('open', '');
    }

    $('aiErrorBox').classList.add('hidden');
    $('aiInstantReport').innerHTML = '';
    $('aiReportActions').classList.add('hidden');
    $('aiHealthStatus').textContent = '';
    updateAiMetaStrip();
    $('aiGradeModal').classList.remove('hidden');
  }

  function buildAiGradingPromptClient(frq, studentResp) {
    const partsDesc = (frq.parts || [])
      .map(
        (p) =>
          `Part (${p.part}) [${p.points || 1} pt(s)]: ${p.prompt}\n` +
          `Official Rubric: ${p.scoringGuidelines || 'Standard AP Microeconomics rubric'}\n` +
          `Student Answer: ${(studentResp && studentResp[p.part]) || '(blank)'}`
      )
      .join('\n\n');

    return `You are an official College Board AP Microeconomics Exam Reader.
Grade the student's Free-Response Question (FRQ) strictly against the official rubric and model answer.
Apply official AP Microeconomics Reader Scoring Rules:
- State & Explain: If a part asks to "explain", a correct conclusion without a valid economic explanation earns 0 pts for that point.
- Graph/Shift Descriptions: When graphing is required, verify the student explicitly states the curve(s), shift direction, new equilibrium P/Q, and shaded areas (profit/loss/DWL).
- Consistency Rule (Error Carried Forward): If a student makes an error in an earlier part, award full credit in subsequent parts if their reasoning/calculation is consistent with their earlier result.

Exam: ${state.activeExam?.title || 'AP Microeconomics'}
Question: FRQ ${frq.number} — ${frq.title} (${frq.type}, ${frq.points || 5} pts total)
Prompt Context:
${frq.promptIntro || ''}
${frq.promptBody || ''}

Official Model Answer:
${frq.modelAnswer || 'See rubric per part.'}

Student Responses by Part:
${partsDesc || `Full Response: ${(studentResp && studentResp.full) || '(blank)'}`}

Return ONLY valid JSON matching this exact schema:
{
  "total_earned": <number>,
  "total_max": ${Number(frq.points || 5)},
  "ap_band": "<e.g. 5 - Extremely Well Qualified | 4 - Well Qualified | 3 - Qualified | 2 - Possibly Qualified | 1 - No Recommendation>",
  "summary_zh": "<2-3 sentence Chinese summary of overall performance, strengths, and key errors>",
  "part_feedback": [
    {
      "part": "<a|b|c|...>",
      "earned": <number>,
      "max": <number>,
      "status": "<correct|partial|incorrect>",
      "student_quote": "<short quote or '(blank)'>",
      "rubric_rule": "<specific AP Micro rule or calculation requirement>",
      "explanation_en": "<why points were awarded or deducted>",
      "explanation_zh": "<concise Chinese explanation of right/wrong>",
      "expected_answer": "<concise correct answer / formula / graph shift>"
    }
  ],
  "top_fixes": ["<fix 1>", "<fix 2>", "<fix 3>"],
  "next_practice_focus": "<recommended Unit/topic to review next>"
}`;
  }

  async function testAiConnection() {
    saveAiConfig();
    const cfg = getAiConfig();
    const st = $('aiHealthStatus');
    st.textContent = 'Testing...';
    try {
      if (cfg.provider === 'worker') {
        if (!cfg.endpoint) throw new Error('请填写 Cloudflare Worker URL');
        const res = await fetch(`${cfg.endpoint.replace(/\/+$/, '')}/health`);
        const data = await res.json();
        if (!res.ok || !data.ok) throw new Error(data.error || `HTTP ${res.status}`);
        st.textContent = `✓ Worker OK (${data.default_model})`;
      } else if (cfg.provider === 'gemini') {
        if (!cfg.secret) throw new Error('请填写 Gemini API Key');
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash?key=${encodeURIComponent(cfg.secret)}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        st.textContent = '✓ Gemini Key Valid';
      } else {
        if (!cfg.secret) throw new Error('请填写 API Key');
        const base = (cfg.endpoint || 'https://api.openai.com/v1').replace(/\/+$/, '');
        const res = await fetch(`${base}/models`, { headers: { Authorization: `Bearer ${cfg.secret}` } });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        st.textContent = '✓ OpenAI Endpoint OK';
      }
    } catch (err) {
      st.textContent = `✕ ${err.message}`;
    }
  }

  async function runAiGrade() {
    saveAiConfig();
    const cfg = getAiConfig();
    const frqs = getActiveFrqsList();
    const f = frqs.find((x) => x.id === $('aiFrqSelect').value) || frqs[0];
    if (!f) return;

    const resp = state.frqResponses[f.id] || {};
    $('aiErrorBox').classList.add('hidden');
    $('aiLoadingBox').classList.remove('hidden');
    $('aiInstantReport').innerHTML = '';
    $('aiRunGradeBtn').disabled = true;

    try {
      let report;
      if (cfg.provider === 'worker') {
        if (!cfg.endpoint) throw new Error('请先在设置中填写 Cloudflare Worker URL，或切换为 Direct Gemini API Key。');
        const res = await fetch(`${cfg.endpoint.replace(/\/+$/, '')}/grade`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(cfg.secret ? { 'X-Passcode': cfg.secret } : {}),
          },
          body: JSON.stringify({
            exam_id: state.activeExam?.id,
            exam_title: state.activeExam?.title,
            frq: f,
            student_responses: resp,
          }),
        });
        const data = await res.json();
        if (res.status === 401) {
          $('aiSettingsBox').setAttribute('open', '');
          throw new Error('口令错误 (401 Unauthorized)，请检查 Access Passcode。');
        }
        if (!res.ok || !data.ok) throw new Error(data.error || `HTTP ${res.status}`);
        report = data.report;
      } else if (cfg.provider === 'gemini') {
        if (!cfg.secret) throw new Error('请先在设置中填写 Google Gemini API Key。');
        const prompt = buildAiGradingPromptClient(f, resp);
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(cfg.secret)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ role: 'user', parts: [{ text: prompt }] }],
              generationConfig: { temperature: 0.2, responseMimeType: 'application/json' },
            }),
          }
        );
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error?.message || `Gemini HTTP ${res.status}`);
        const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
        report = JSON.parse(rawText);
      } else {
        if (!cfg.secret) throw new Error('请先在设置中填写 API Key。');
        const base = (cfg.endpoint || 'https://api.openai.com/v1').replace(/\/+$/, '');
        const prompt = buildAiGradingPromptClient(f, resp);
        const res = await fetch(`${base}/chat/completions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${cfg.secret}`,
          },
          body: JSON.stringify({
            model: cfg.model || 'gpt-4o-mini',
            temperature: 0.2,
            response_format: { type: 'json_object' },
            messages: [{ role: 'user', content: prompt }],
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error?.message || `API HTTP ${res.status}`);
        report = JSON.parse(data?.choices?.[0]?.message?.content || '{}');
      }

      $('aiSettingsBox').removeAttribute('open');
      renderAiReport(f, report);
    } catch (err) {
      $('aiErrorBox').textContent = `批改失败：${err.message}`;
      $('aiErrorBox').classList.remove('hidden');
    } finally {
      $('aiLoadingBox').classList.add('hidden');
      $('aiRunGradeBtn').disabled = false;
    }
  }

  function renderAiReport(frq, r) {
    const earned = Number(r.total_earned ?? 0);
    const maxPts = Number(r.total_max ?? frq.points ?? 5);

    // Sync AI score to FRQ self-score state & Results UI
    state.frqSelfScores[frq.id] = earned;
    saveState();
    if ($('resultsScreen').classList.contains('active')) {
      renderSummaryTab();
      const scoreSpan = $(`fscore_${frq.id}`);
      if (scoreSpan) scoreSpan.textContent = String(earned);
    }

    const parts = r.part_feedback || [];
    const pillsHtml = parts
      .map((p) => {
        const cls = p.status === 'correct' ? 'badge-green' : p.status === 'partial' ? 'badge-blue' : 'badge-red';
        const icon = p.status === 'correct' ? '✓' : p.status === 'partial' ? '◐' : '✕';
        return `<span class="badge ${cls}">${icon} (${esc(p.part)}) ${p.earned}/${p.max}</span>`;
      })
      .join(' ');

    const partsHtml = parts
      .map((p) => {
        const cls = p.status === 'correct' ? 'badge-green' : p.status === 'partial' ? 'badge-blue' : 'badge-red';
        const lbl = p.status === 'correct' ? '✓ 正确 (Full Credit)' : p.status === 'partial' ? '◐ 部分得分 (Partial)' : '✕ 扣分/错误 (Incorrect)';
        return `
        <div class="ai-part-card">
          <div class="ai-part-head">
            <strong>Part (${esc(p.part)}) · ${p.earned} / ${p.max} pts</strong>
            <span class="badge ${cls}">${lbl}</span>
          </div>
          <p class="muted-sm" style="margin:4px 0;"><strong>你的作答:</strong> ${esc(p.student_quote || '(blank)')}</p>
          <p class="muted-sm" style="margin:4px 0;"><strong>评分标准 (Rubric):</strong> ${esc(p.rubric_rule || '')}</p>
          <p style="margin:6px 0 4px;">${esc(p.explanation_en || '')}</p>
          ${p.explanation_zh ? `<div class="zh-note-box"><strong>中文诊断:</strong> ${esc(p.explanation_zh)}</div>` : ''}
          ${p.expected_answer ? `<p style="margin:6px 0 0;color:var(--success);font-size:0.88rem;"><strong>标准答案/要点:</strong> ${esc(p.expected_answer)}</p>` : ''}
        </div>`;
      })
      .join('');

    $('aiInstantReport').innerHTML = `
      <div class="ai-hero-grid">
        <div class="score-card">
          <div class="ov-label">AI Rubric Score</div>
          <div class="score-big">${earned} / ${maxPts}</div>
          <div class="muted-sm">已自动同步至成绩单</div>
        </div>
        <div class="score-card">
          <div class="ov-label">AP Band Estimate</div>
          <div style="font-size:1.1rem;font-weight:700;color:var(--navy);margin-top:6px;">${esc(r.ap_band || '')}</div>
        </div>
        <div class="score-card">
          <div class="ov-label">逐问对错 (Parts)</div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;">${pillsHtml || '<span class="muted-sm">N/A</span>'}</div>
        </div>
      </div>
      ${r.summary_zh ? `<div class="zh-note-box"><strong>总体评价:</strong> ${esc(r.summary_zh)}</div>` : ''}
      ${partsHtml}
      ${(r.top_fixes || []).length ? `<div class="ai-part-card"><strong>高性价比提分建议 (Top Fixes):</strong><ul>${r.top_fixes.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>${r.next_practice_focus ? `<p class="muted-sm"><strong>下一步巩固:</strong> ${esc(r.next_practice_focus)}</p>` : ''}</div>` : ''}
    `;

    lastAiReportMd = `# AI FRQ Grading Report: FRQ ${frq.number} — ${frq.title}\n- Score: ${earned}/${maxPts} (${r.ap_band || ''})\n- Summary: ${r.summary_zh || ''}\n\n` +
      parts.map((p) => `## Part (${p.part}) [${p.earned}/${p.max}] (${p.status})\n- Student: ${p.student_quote}\n- Rubric: ${p.rubric_rule}\n- Feedback: ${p.explanation_en}\n- 中文诊断: ${p.explanation_zh}\n- Expected: ${p.expected_answer}`).join('\n\n');

    $('aiReportActions').classList.remove('hidden');
  }

  // ==================== ANNOTATE & RESIZER ====================
  function initResizer() {
    const resizer = $('paneResizer');
    const leftPane = $('leftPane');
    let dragging = false;
    resizer.addEventListener('mousedown', () => (dragging = true));
    window.addEventListener('mousemove', (e) => {
      if (!dragging) return;
      const pct = Math.min(72, Math.max(25, (e.clientX / window.innerWidth) * 100));
      leftPane.style.width = `${pct}%`;
    });
    window.addEventListener('mouseup', () => (dragging = false));
  }

  function initHighlighter() {
    $('leftPaneContent').addEventListener('mouseup', () => {
      if (!state.annotateActive) return;
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || !sel.rangeCount) return;
      const range = sel.getRangeAt(0);
      const mark = document.createElement('mark');
      mark.className = 'user-highlight';
      mark.style.background = state.highlightColor;
      mark.title = 'Click to remove highlight';
      mark.addEventListener('click', () => mark.replaceWith(...mark.childNodes));
      try {
        range.surroundContents(mark);
        sel.removeAllRanges();
      } catch (_) {}
    });
  }

  // ==================== EVENT BINDINGS ====================
  function bindEvents() {
    $('librarySearchInput').addEventListener('input', (e) => {
      state.librarySearch = e.target.value;
      renderExamList();
      renderExamDetail();
    });

    $('libraryFilterPills').querySelectorAll('.pill').forEach((p) => {
      p.addEventListener('click', () => {
        $('libraryFilterPills').querySelectorAll('.pill').forEach((x) => x.classList.remove('active'));
        p.classList.add('active');
        state.libraryFilter = p.dataset.filter;
        renderExamList();
        renderExamDetail();
      });
    });

    document.querySelectorAll('.mode-btn').forEach((b) => {
      b.addEventListener('click', () => {
        const ex = EXAMS[state.selectedExamId];
        if (ex) startExam(ex, b.dataset.mode);
      });
    });

    $('openKbBtn').addEventListener('click', () => openKnowledgeBase());
    $('examKbBtn').addEventListener('click', () => openKnowledgeBase());
    $('resultsKbBtn').addEventListener('click', () => openKnowledgeBase());
    $('closeKbBtn').addEventListener('click', () => $('kbOverlay').classList.add('hidden'));

    $('openCustomBtn').addEventListener('click', () => {
      updateCustomCount();
      $('customModal').classList.remove('hidden');
    });

    ['customFormatChips', 'customSourceChips'].forEach((cid) => {
      $(cid).querySelectorAll('.chip').forEach((c) => {
        c.addEventListener('click', () => {
          $(cid).querySelectorAll('.chip').forEach((x) => x.classList.remove('active'));
          c.classList.add('active');
          updateCustomCount();
        });
      });
    });
    $('customUnitChips').querySelectorAll('.chip').forEach((c) => {
      c.addEventListener('click', () => {
        c.classList.toggle('active');
        updateCustomCount();
      });
    });
    $('customTypeSelect').addEventListener('change', updateCustomCount);
    $('launchCustomBtn').addEventListener('click', launchCustomPractice);

    // AI Grading modal bindings
    $('aiProviderSelect').addEventListener('change', () => {
      syncAiProviderFields();
      saveAiConfig();
    });
    $('aiFrqSelect').addEventListener('change', updateAiMetaStrip);
    $('aiTestConnBtn').addEventListener('click', testAiConnection);
    $('aiRunGradeBtn').addEventListener('click', runAiGrade);
    $('aiCopyMdBtn').addEventListener('click', () => {
      navigator.clipboard?.writeText(lastAiReportMd);
      $('aiCopyMdBtn').textContent = '✓ 已复制!';
      setTimeout(() => ($('aiCopyMdBtn').textContent = '📋 复制 Markdown 报告'), 2000);
    });
    $('aiPrintBtn').addEventListener('click', () => window.print());

    // Exam screen controls
    $('prevBtn').addEventListener('click', () => {
      if (state.currentIndex > 0) { state.currentIndex--; renderQuestion(); }
    });
    $('nextBtn').addEventListener('click', () => {
      if (state.currentIndex < state.items.length - 1) { state.currentIndex++; renderQuestion(); }
      else openCheckWork();
    });
    $('markReviewBtn').addEventListener('click', () => {
      const it = state.items[state.currentIndex];
      if (!it) return;
      state.flagged[it.id] = !state.flagged[it.id];
      renderQuestion();
    });
    $('openNavBtn').addEventListener('click', () => {
      $('navGrid').innerHTML = state.items
        .map((it, idx) => {
          const isAns = state.section === 'mcq' ? !!state.answers[it.id] : Object.values(state.frqResponses[it.id] || {}).some((v) => v && v.trim());
          const isFlag = !!state.flagged[it.id];
          return `<button class="grid-tile ${isAns ? 'answered' : ''} ${isFlag ? 'flagged' : ''}" data-idx="${idx}" type="button">${idx + 1}</button>`;
        })
        .join('');
      $('navGrid').querySelectorAll('.grid-tile').forEach((b) => {
        b.addEventListener('click', () => {
          state.currentIndex = Number(b.dataset.idx);
          $('navModal').classList.add('hidden');
          renderQuestion();
        });
      });
      $('navModal').classList.remove('hidden');
    });

    $('toggleTimerBtn').addEventListener('click', () => {
      state.timerHidden = !state.timerHidden;
      $('toggleTimerBtn').textContent = state.timerHidden ? 'Show' : 'Hide';
      if (state.mode !== 'study') updateTimerUI();
    });

    $('annotateBtn').addEventListener('click', () => {
      state.annotateActive = !state.annotateActive;
      $('annotateBtn').classList.toggle('active', state.annotateActive);
      $('annotateBar').classList.toggle('hidden', !state.annotateActive);
    });
    document.querySelectorAll('.swatch').forEach((sw) => {
      sw.addEventListener('click', () => {
        document.querySelectorAll('.swatch').forEach((x) => x.classList.remove('active'));
        sw.classList.add('active');
        state.highlightColor = sw.dataset.color;
      });
    });
    $('clearHighlightsBtn').addEventListener('click', () => {
      $('leftPaneContent').querySelectorAll('.user-highlight').forEach((m) => m.replaceWith(...m.childNodes));
    });

    $('lineFocusBtn').addEventListener('click', () => {
      state.lineFocusActive = !state.lineFocusActive;
      $('lineFocusBtn').classList.toggle('active', state.lineFocusActive);
      $('lineFocusRuler').classList.toggle('hidden', !state.lineFocusActive);
    });
    $('fontDownBtn').addEventListener('click', () => {
      state.fontSize = Math.max(13, state.fontSize - 1);
      document.documentElement.style.setProperty('--exam-font-size', `${state.fontSize}px`);
    });
    $('fontUpBtn').addEventListener('click', () => {
      state.fontSize = Math.min(22, state.fontSize + 1);
      document.documentElement.style.setProperty('--exam-font-size', `${state.fontSize}px`);
    });

    $('directionsBtn').addEventListener('click', () => {
      $('infoModalTitle').textContent = 'AP Microeconomics Exam Directions';
      $('infoModalBody').innerHTML = `
        <p><strong>Section I (Multiple Choice):</strong> 60 questions in 70 minutes (66.67% of score).</p>
        <p><strong>Section II (Free Response):</strong> 3 questions in 60 minutes including a 10-minute reading period (33.33% of score). Q1 Long FRQ (~25 min, 10 pts); Q2 &amp; Q3 Short FRQs (~12.5 min each, 5 pts each).</p>
        <p>A four-function calculator is permitted on both sections.</p>`;
      $('infoModal').classList.remove('hidden');
    });
    $('helpBtn').addEventListener('click', () => {
      $('infoModalTitle').textContent = 'Keyboard Shortcuts';
      $('infoModalBody').innerHTML = `
        <ul>
          <li><strong>A – E:</strong> Select MCQ choice A through E</li>
          <li><strong>← / →:</strong> Previous / Next question</li>
          <li><strong>M:</strong> Mark / Unmark question for review</li>
        </ul>`;
      $('infoModal').classList.remove('hidden');
    });

    $('saveExitBtn').addEventListener('click', () => {
      saveState();
      clearTimers();
      showScreen('lobbyScreen');
      renderSavedList();
    });

    $('backToExamBtn').addEventListener('click', () => showScreen('examScreen'));
    $('submitSectionBtn').addEventListener('click', submitCurrentSection);
    $('skipBreakBtn').addEventListener('click', beginFrqSection);
    $('returnLobbyBtn').addEventListener('click', () => {
      showScreen('lobbyScreen');
      renderSavedList();
    });

    $('resultsTabs').querySelectorAll('.tab-btn').forEach((tb) => {
      tb.addEventListener('click', () => {
        $('resultsTabs').querySelectorAll('.tab-btn').forEach((x) => x.classList.remove('active'));
        tb.classList.add('active');
        document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
        const map = { summary: 'tabSummary', mcq: 'tabMcq', frq: 'tabFrq', export: 'tabExport' };
        $(map[tb.dataset.tab]).classList.add('active');
      });
    });

    document.querySelectorAll('.modal-close, [data-close]').forEach((b) => {
      b.addEventListener('click', () => {
        const target = b.dataset.close;
        if (target) $(target).classList.add('hidden');
      });
    });

    // Keyboard shortcuts during exam
    window.addEventListener('keydown', (e) => {
      if (!$('examScreen').classList.contains('active')) return;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
      if (e.key === 'ArrowRight') $('nextBtn').click();
      else if (e.key === 'ArrowLeft') $('prevBtn').click();
      else if (e.key.toLowerCase() === 'm') $('markReviewBtn').click();
      else if (state.section === 'mcq' && /^[a-eA-E]$/.test(e.key)) {
        const it = state.items[state.currentIndex];
        if (it && it.choices && it.choices[e.key.toUpperCase()]) {
          state.answers[it.id] = e.key.toUpperCase();
          renderMcqQuestion(it);
          saveState();
        }
      }
    });
  }

  // ==================== INIT ====================
  initResizer();
  initHighlighter();
  bindEvents();
  renderLobby();
})();
