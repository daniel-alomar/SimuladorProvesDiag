const QUIZ_TOPIC_BUTTONS = {
  all: 'btnFilterAll',
  cutoff: 'btnFilterCutoff',
  matrix: 'btnFilterMatrix',
  prevalence: 'btnFilterPrev',
  roc: 'btnFilterRoc',
  pr: 'btnFilterPr',
  bayes: 'btnFilterBayes',
  sequence: 'btnFilterSequence'
};
const QUIZ_SIM_TARGETS = {
  cutoff: 'overview',
  matrix: 'matrix',
  prevalence: 'probability',
  roc: 'curves',
  pr: 'curves',
  bayes: 'probability'
};
const quizSession = {
  mode: 'learn',
  learningList: false,
  learningQuestion: null,
  assessments: new Map(),
  ready: false
};

function quizElement(id) {
  return document.getElementById(id);
}

function quizQuestions(category = state.activeFilter) {
  return QUIZ_BANK.filter(q => category === 'all' || q.category === category);
}

function quizAttempt() {
  if (!quizSession.assessments.has(state.activeFilter)) {
    quizSession.assessments.set(state.activeFilter, {
      questions: quizQuestions(),
      answers: {},
      question: null,
      list: false,
      submitted: false,
      reviewErrors: false,
      retry: false
    });
  }
  return quizSession.assessments.get(state.activeFilter);
}

function quizStats(questions, answers) {
  const answered = questions.filter(q => Number.isInteger(answers[q.id])).length;
  const correct = questions.filter(q => answers[q.id] === q.correct).length;
  const accuracy = answered
    ? new Intl.NumberFormat(state.lang, { style: 'percent', maximumFractionDigits: 1 }).format(correct / answered)
    : '—';
  return { answered, correct, accuracy };
}

function quizSetPressed(button, isPressed) {
  button.setAttribute('aria-pressed', String(isPressed));
  button.classList.toggle('active', isPressed);
}

function quizButton(label, action, className = 'btn-link') {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.textContent = label;
  button.addEventListener('click', action);
  return button;
}

function quizGuideTarget(q) {
  if (q.guideTarget) return [q.guideTarget, 'sec-clinical'];
  if (q.sequenceMode === 'sample') return quizElement('sec-samples') ? ['sec-samples'] : ['sampleMath', 'sec-clinical'];
  const topics = {
    cutoff: ['sec-intrinsic'],
    matrix: quizElement('sec-matrix') ? ['sec-matrix'] : ['sec-intro'],
    prevalence: ['sec-predictive'],
    roc: ['sec-roc'],
    pr: ['sec-roc'],
    bayes: ['sec-bayes'],
    sequence: quizElement('sec-sequence') ? ['sec-sequence'] : ['seqExample', 'sec-bayes']
  };
  if (q.id === 'Q2') return ['sec-clinical'];
  return topics[q.category];
}

function quizOpenGuide(q) {
  rememberQuestion(q.id);
  openHandbookSection(...quizGuideTarget(q));
}

function quizCard(q, answers, attempt) {
  const t = I18N[state.lang];
  const answered = Number.isInteger(answers[q.id]);
  const reveal = attempt ? attempt.submitted : answered;
  const correct = answers[q.id] === q.correct;
  const card = document.createElement('article');
  card.className = 'challenge-card';
  if (reveal && answered) card.classList.add(correct ? 'answered-correct' : 'answered-wrong');
  card.id = `card-${q.id}`;
  const header = document.createElement('div');
  header.className = 'quiz-card-topic';
  const number = document.createElement('span');
  number.className = 'section-eyebrow';
  number.textContent = q.id;
  const topic = document.createElement('p');
  topic.textContent = t[QUIZ_TOPIC_BUTTONS[q.category]];
  header.append(number, topic);
  const title = document.createElement('h3');
  title.className = 'quiz-question';
  title.id = `question-${q.id}`;
  title.tabIndex = -1;
  title.textContent = q.question[state.lang];
  card.setAttribute('aria-labelledby', title.id);
  const options = document.createElement('div');
  options.setAttribute('role', 'group');
  options.setAttribute('aria-labelledby', title.id);
  q.options[state.lang].forEach((text, index) => {
    const chosen = answers[q.id] === index;
    const option = quizButton('', () => handleQuizAnswer(q.id, index), 'quiz-option');
    option.id = `answer-${q.id}-${index}`;
    option.setAttribute('aria-pressed', String(chosen));
    option.disabled = Boolean(attempt?.submitted);
    if (reveal && index === q.correct) option.classList.add('selected-correct');
    else if (reveal && chosen) option.classList.add('selected-wrong');

    const letter = document.createElement('span');
    letter.className = 'quiz-option-letter';
    letter.textContent = `${String.fromCharCode(65 + index)}.`;
    const detail = document.createElement('span');
    detail.textContent = text;
    if (reveal && (chosen || index === q.correct)) {
      const marker = document.createElement('span');
      marker.className = 'quiz-option-marker';
      marker.textContent = [chosen && t.quizSelected, index === q.correct && t.quizSolution].filter(Boolean).join(' · ');
      detail.appendChild(marker);
    }
    option.append(letter, detail);
    options.appendChild(option);
  });
  const feedback = document.createElement('p');
  feedback.id = `feedback-${q.id}`;
  feedback.className = 'quiz-feedback';
  feedback.hidden = !reveal;
  if (reveal) {
    feedback.classList.add(!answered ? 'is-unanswered' : correct ? 'is-correct' : 'is-wrong');
    const label = !answered ? t.quizUnanswered : correct ? t.correctLabel : t.incorrectLabel;
    feedback.textContent = `${label} ${q.explanation[state.lang]}`;
  }
  card.append(header, title, options, feedback);
  if (!attempt || attempt.submitted) {
    const actions = document.createElement('div');
    actions.className = 'quiz-actions';
    if (q.scenario) {
      const load = quizButton(q.sequenceMode === 'sample' ? t.sampleLoad : t.btnLoadScenario, () => loadScenarioParams(q.id));
      load.id = `load-${q.id}`;
      actions.appendChild(load);
    }
    const label = q.guideTarget === 'sampleIdentity' ? t.seqIdentity : q.guideTarget ? t.seqBiopsy : t.quizHandbook;
    const guide = quizButton(label, () => quizOpenGuide(q));
    guide.id = q.guideTarget ? `load-${q.id}` : `guide-${q.id}`;
    actions.appendChild(guide);
    card.appendChild(actions);
  }
  return card;
}

function quizRenderResults(attempt) {
  const panel = quizElement('quizResults');
  panel.replaceChildren();
  panel.hidden = !attempt?.submitted;
  if (panel.hidden) return;
  const t = I18N[state.lang];
  panel.className = 'quiz-results-panel';
  const title = document.createElement('h3');
  title.id = 'quizResultsHeading';
  title.tabIndex = -1;
  title.textContent = t.quizResultsTitle;
  const stats = quizStats(attempt.questions, attempt.answers);
  const metrics = document.createElement('dl');
  metrics.className = 'quiz-results-metrics';
  [
    [t.quizAnswered, `${stats.answered} / ${attempt.questions.length}`],
    [t.quizCorrect, stats.correct],
    [t.quizAccuracy, stats.accuracy]
  ].forEach(([name, value]) => {
    const item = document.createElement('div');
    const label = document.createElement('dt');
    const number = document.createElement('dd');
    label.textContent = name;
    number.textContent = value;
    item.append(label, number);
    metrics.appendChild(item);
  });

  const subtitle = document.createElement('h4');
  subtitle.textContent = t.quizResultsByTopic;
  subtitle.id = 'quizResultsByTopicHeading';
  const table = document.createElement('table');
  table.className = 'quiz-topic-results';
  table.setAttribute('aria-labelledby', subtitle.id);
  const header = table.createTHead().insertRow();
  [t.lblQuizTopics, t.quizAnswered, t.quizCorrect, t.quizAccuracy].forEach(label => {
    const cell = document.createElement('th');
    cell.scope = 'col';
    cell.textContent = label;
    header.appendChild(cell);
  });
  const rows = table.createTBody();
  for (const [category, label] of Object.entries(QUIZ_TOPIC_BUTTONS)) {
    const questions = attempt.questions.filter(q => q.category === category);
    if (!questions.length) continue;
    const group = quizStats(questions, attempt.answers);
    const row = rows.insertRow();
    const cell = document.createElement('th');
    cell.scope = 'row';
    cell.textContent = t[label];
    row.appendChild(cell);
    [`${group.answered} / ${questions.length}`, group.correct, group.accuracy].forEach(value => {
      row.insertCell().textContent = value;
    });
  }

  const actions = document.createElement('div');
  actions.className = 'quiz-actions';
  const missed = quizMissed(attempt);
  if (missed.length) {
    const review = quizButton(attempt.reviewErrors ? t.quizReviewAll : t.quizReviewErrors, () => {
      attempt.reviewErrors = !attempt.reviewErrors;
      renderQuizList();
      quizElement('quizReviewToggle').focus();
    });
    review.id = 'quizReviewToggle';
    review.setAttribute('aria-pressed', String(attempt.reviewErrors));
    actions.append(review, quizButton(t.quizRetryErrors, () => quizStartRetry(missed, true)));
  }
  actions.appendChild(quizButton(t.quizRetryAll, () => quizStartRetry(quizQuestions())));
  panel.append(title, metrics, subtitle, table, actions);
}

function quizMissed(attempt) {
  return attempt.questions.filter(q => attempt.answers[q.id] !== q.correct);
}

function quizStartRetry(questions, retry = false) {
  quizSession.assessments.delete(state.activeFilter);
  const attempt = quizAttempt();
  attempt.questions = questions;
  attempt.retry = retry;
  renderQuizList();
  quizFocus(questions[0]?.id);
}

function quizSetPosition(id) {
  if (quizSession.mode === 'assess') quizAttempt().question = id;
  else quizSession.learningQuestion = id;
}

function quizFocus(id) {
  const target = quizElement(`question-${id}`);
  if (!target) return;
  target.focus({ preventScroll: true });
  target.scrollIntoView({ block: 'center' });
}

function setupQuiz() {
  if (quizSession.ready) return;
  quizSession.ready = true;
  quizElement('quizModeLearn').addEventListener('click', () => {
    quizSession.mode = 'learn';
    renderQuizList();
  });
  quizElement('quizModeAssess').addEventListener('click', () => {
    quizSession.mode = 'assess';
    renderQuizList();
  });
  quizElement('quizFilters').addEventListener('click', event => {
    const pill = event.target.closest('[data-category]');
    if (!pill) return;
    if (state.activeFilter !== pill.dataset.category) quizSession.learningQuestion = null;
    state.activeFilter = pill.dataset.category;
    renderQuizList();
  });
  quizElement('quizListToggle').addEventListener('click', () => {
    if (quizSession.mode === 'assess') {
      const attempt = quizAttempt();
      attempt.list = !attempt.list;
    } else quizSession.learningList = !quizSession.learningList;
    renderQuizList();
  });
  quizElement('quizRetryLearn').addEventListener('click', () => {
    if (!window.confirm(I18N[state.lang].quizResetConfirmation)) return;
    const questions = quizQuestions();
    questions.forEach(q => delete state.answers[q.id]);
    quizSession.learningQuestion = questions[0]?.id;
    renderQuizList();
    quizFocus(quizSession.learningQuestion);
  });
  quizElement('quizSubmit').addEventListener('click', () => {
    const attempt = quizAttempt();
    if (attempt.submitted || !quizStats(attempt.questions, attempt.answers).answered) return;
    attempt.submitted = true;
    attempt.list = true;
    renderQuizList();
    quizElement('quizResultsHeading').focus();
  });
}

function renderQuizList() {
  setupQuiz();
  const container = quizElement('quizListContainer');
  const focusedId = container.contains(document.activeElement) || quizElement('quizResults').contains(document.activeElement)
    ? document.activeElement.id : null;
  const t = I18N[state.lang];
  const attempt = quizSession.mode === 'assess' ? quizAttempt() : null;
  const answers = attempt ? attempt.answers : state.answers;
  const questions = attempt ? attempt.questions : quizQuestions();
  const shown = attempt?.reviewErrors ? quizMissed(attempt) : questions;
  const list = attempt ? attempt.list : quizSession.learningList;
  const selected = attempt ? attempt.question : quizSession.learningQuestion;
  const index = Math.max(0, shown.findIndex(q => q.id === selected));
  const rendered = list ? shown : shown.slice(index, index + 1);
  const stats = quizStats(questions, answers);

  for (const [category, id] of Object.entries(QUIZ_TOPIC_BUTTONS)) {
    const pill = quizElement(id);
    pill.textContent = `${t[id]} (${quizQuestions(category).length})`;
    quizSetPressed(pill, category === state.activeFilter);
  }
  quizSetPressed(quizElement('quizModeLearn'), !attempt);
  quizSetPressed(quizElement('quizModeAssess'), Boolean(attempt));
  setDomText('quizModeDescription', attempt ? t.quizAssessDescription : t.quizLearnDescription);
  const score = [`${attempt?.retry ? t.quizRetryTitle + ' · ' : ''}${t.quizAnswered} ${stats.answered} / ${questions.length}`];
  if (!attempt || attempt.submitted) score.push(`${t.quizCorrect} ${stats.correct}`, `${t.quizAccuracy} ${stats.accuracy}`);
  setDomText('quizScoreText', score.join(' · '));
  setDomText('quizListToggle', list ? t.quizShowOne : t.quizShowList);
  quizElement('quizListToggle').setAttribute('aria-pressed', String(list));
  setDomText('quizRetryLearn', t.quizRetryLearn);
  quizElement('quizRetryLearn').hidden = Boolean(attempt) || !stats.answered;
  quizElement('quizSubmitRow').hidden = !attempt || attempt.submitted;
  quizElement('quizSubmit').disabled = !stats.answered;
  quizRenderResults(attempt);

  container.classList.toggle('quiz-single', !list);
  container.replaceChildren(...rendered.map(q => quizCard(q, answers, attempt)));
  quizElement('quizNavigation').hidden = list || shown.length < 2;
  setDomText('quizPosition', t.quizPositionLabel.replace('{current}', index + 1).replace('{total}', shown.length));
  for (const [button, direction] of [['quizPrevious', -1], ['quizNext', 1]]) {
    const nav = quizElement(button);
    const neighbor = shown[index + direction];
    nav.disabled = !neighbor;
    nav.onclick = () => {
      if (!neighbor) return;
      quizSetPosition(neighbor.id);
      renderQuizList();
      quizFocus(neighbor.id);
    };
  }
  if (focusedId) quizElement(focusedId)?.focus({ preventScroll: true });
}

function handleQuizAnswer(qId, selectedIdx) {
  const attempt = quizSession.mode === 'assess' ? quizAttempt() : null;
  const questions = attempt ? attempt.questions : quizQuestions();
  const question = questions.find(q => q.id === qId);
  if (attempt?.submitted || !question || !Number.isInteger(selectedIdx) || !question.options[state.lang][selectedIdx]) return;
  const answers = attempt ? attempt.answers : state.answers;
  answers[qId] = selectedIdx;
  quizSetPosition(qId);
  renderQuizList();
  setDomText('quizAnnouncement', attempt ? I18N[state.lang].quizAnswerSaved : quizElement(`feedback-${qId}`).textContent);
}

function loadScenarioParams(qId) {
  const q = QUIZ_BANK.find(item => item.id === qId);
  if (!q) return;
  if (q.guideTarget) return quizOpenGuide(q);
  if (!q.scenario) return;
  rememberQuestion(q.id);
  if (q.sequenceMode === 'sample') return showSampleExample(q.id === 'Q30');
  if (q.sequenceMode) return loadSequenceExample(q.scenario, q.sequenceMode);
  const preset = Object.keys(PRESETS).find(key => PRESETS[key] === q.scenario);
  applyScenario(q.scenario, preset);
  switchTab('sim', q.id === 'Q33' ? 'overview' : QUIZ_SIM_TARGETS[q.category]);
}

function openQuizTopic(category) {
  state.activeFilter = Object.hasOwn(QUIZ_TOPIC_BUTTONS, category) ? category : 'all';
  quizSession.mode = 'learn';
  quizSession.learningQuestion = null;
  switchTab('cases');
  renderQuizList();
  quizFocus(quizQuestions()[0]?.id);
}

function resumeQuiz(id) {
  const question = QUIZ_BANK.find(q => q.id === id);
  if (!question) return;
  if (quizSession.mode === 'assess' && !quizAttempt().questions.includes(question)) quizSession.mode = 'learn';
  if (!quizQuestions().includes(question)) state.activeFilter = question.category;
  if (quizSession.mode === 'assess') quizAttempt().reviewErrors = false;
  quizSetPosition(id);
  switchTab('cases');
  renderQuizList();
  quizFocus(id);
}
