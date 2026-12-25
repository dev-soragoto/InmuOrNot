import { copy } from "./copy.js";
import { surveyOptions } from "./survey.js";

const byId = (id) => document.getElementById(id);
const picker = byId("locale");
const originalDefault = byId("original-default");
const surveyForm = byId("survey-form");
const surveyModal = byId("survey-modal");
const uniformModal = byId("uniform-modal");
const sourceModal = byId("source-modal");
const contributionForm = byId("contribution-form");
const views = ["intro", "quiz", "results"];
const answerButtons = [byId("pick-yes"), byId("pick-no")];
const prevButton = byId("prev-question");
const nextButton = byId("next-question");
const quizDuration = 120_000;
let state = null;
let stage = "intro";
let timerInterval = null;
let language = "zh-Hans";
try {
  const browserLocale = navigator.language.toLowerCase();
  const detected = /^zh-(?:tw|hk|mo|hant)/.test(browserLocale)
    ? "zh-TW"
    : /^ca(?:-|$)/.test(browserLocale)
      ? "ca-ES"
      : browserLocale.split("-")[0];
  language = localStorage.getItem("quiz-locale") ?? (detected === "zh" ? "zh-Hans" : detected);
  originalDefault.checked = localStorage.getItem("quiz-show-original") === "true";
} catch {
  // The quiz also works when browser storage is disabled.
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function setLocale(next) {
  language = Object.hasOwn(copy, next) ? next : "zh-Hans";
  const strings = copy[language];
  picker.value = language;
  document.documentElement.lang = language;
  try { localStorage.setItem("quiz-locale", language); } catch { /* Optional preference. */ }
  byId("original-option").hidden = language === "ja";

  const labels = {
    "language-label": strings.language, "intro-meta": strings.meta, "intro-copy": strings.intro,
    department: strings.department, "results-department": strings.department,
    "uniform-department": strings.department,
    story: strings.story, "original-label": strings.originalDefault,
    "quiz-title": strings.quizTitle,
    "progress-label": strings.progress(1, 10),
    "timer-label": strings.timer, "prev-question": strings.prev, "next-question": strings.next,
    "retry-answer": strings.retry, exit: strings.exit,
    "results-title": strings.results, "review-summary": strings.review,
    "survey-title": strings.survey, "survey-copy": strings.surveyLead,
    "send-survey": strings.send, "skip-survey": strings.skip, retake: strings.retake,
    "uniform-title": strings.uniform[0], "uniform-body": strings.uniform[1],
    "uniform-retake": strings.retake,
    "contact-author": strings.contribution.contact, "contribution-title": strings.contribution.title,
    "open-source": strings.source[0], "source-title": strings.source[1],
    "source-body": strings.source[2], "source-go": strings.source[3],
    "contribution-help": strings.contribution.help, "contribution-origin": strings.contribution.origin,
    "contribution-zh": strings.contribution.fields[0], "contribution-ja": strings.contribution.fields[1],
    "contribution-ko": strings.contribution.fields[2], "contribution-en": strings.contribution.fields[3],
    "contribution-zh-tw": strings.contribution.fields[4], "contribution-ca-es": strings.contribution.fields[5],
    "submit-contribution": byId("submit-contribution").disabled ? strings.working : strings.contribution.send,
  };
  for (const [id, label] of Object.entries(labels)) byId(id).textContent = label;
  answerButtons.forEach((button, index) => button.setAttribute("aria-label", strings.choices[index]));
  byId("close-survey").setAttribute("aria-label", strings.skip);
  byId("close-uniform").setAttribute("aria-label", strings.skip);
  byId("intro-title").textContent = strings.title;
  syncQuestionSizer();
  setStartLabel();
}

function setStartLabel(busy = false) {
  const arrow = element("span", "", "→");
  arrow.setAttribute("aria-hidden", "true");
  byId("start").replaceChildren(busy ? copy[language].working : copy[language].start, arrow);
  byId("start").disabled = busy;
}

function closeResultOverlays() {
  for (const id of ["review-details", "contribution-details"]) {
    byId(id).open = false;
  }
  for (const modal of [surveyModal, uniformModal, sourceModal]) {
    if (modal.open) modal.close();
  }
}

function show(view) {
  stage = view;
  if (view !== "results") closeResultOverlays();
  for (const id of views) {
    const node = byId(id);
    const active = id === view;
    node.classList.toggle("sheet-inactive", !active);
    node.inert = !active;
    if (active) node.removeAttribute("aria-hidden");
    else node.setAttribute("aria-hidden", "true");
  }
  picker.disabled = view === "quiz";
  window.scrollTo(0, 0);
  byId(view + "-title").focus({ preventScroll: true });
}

function notice(id, message = "") {
  const output = byId(id);
  output.textContent = message;
  output.hidden = !message;
}

async function post(path, body) {
  const response = await fetch("/api/" + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (response.status === 429) throw new Error("rate_limited");
  const result = await response.json();
  if (!response.ok) throw new Error(result.error);
  return result;
}

function errorMessage(error) {
  const strings = copy[language];
  if (error.message === "expired_quiz") return strings.expired;
  if (error.message === "already_submitted") return strings.submitted;
  if (error.message === "rate_limited") return strings.rateLimited;
  return strings.unavailable;
}

function originalDetails(prompt) {
  if (!prompt.original && !prompt.japanese) return null;
  const details = element("details", "original");
  details.open = originalDefault.checked;
  const strings = copy[language];
  details.append(element("summary", "", strings.original));
  if (prompt.original) {
    const original = element("p", "", prompt.original);
    if (!prompt.japanese && (prompt.kana || prompt.romaji)) original.lang = "ja";
    details.append(original);
  }
  if (prompt.japanese) {
    const japanese = element("p", "");
    const translation = element("span", "", prompt.japanese);
    translation.lang = "ja";
    japanese.append(strings.japaneseTranslation + " · ", translation);
    details.append(japanese);
  }
  if (prompt.kana || prompt.romaji) {
    const reading = element("div", "reading");
    if (prompt.kana) {
      const kana = element("span", "reading-kana", prompt.kana);
      kana.lang = "ja";
      reading.append(kana);
    }
    if (prompt.romaji) {
      reading.append(element("span", "reading-romaji", prompt.romaji));
    }
    details.append(reading);
  }
  return details;
}

function baselineSizerItem() {
  const item = element("div", "question-sizer-item");
  item.append(element("p", "question-sizer-prompt sizer-lines", "\u00A0\n\u00A0\n\u00A0"));
  if (language !== "ja") {
    const details = element("details", "original");
    details.open = originalDefault.checked;
    details.append(
      element("summary", "", copy[language].original),
      element("p", "sizer-lines", "\u00A0\n\u00A0"),
    );
    const reading = element("div", "reading");
    reading.append(
      element("span", "reading-kana", "\u00A0"),
      element("span", "reading-romaji", "\u00A0"),
    );
    details.append(reading);
    item.append(details);
  }
  return item;
}

function sizerItem(prompt) {
  const item = element("div", "question-sizer-item");
  item.append(element("p", "question-sizer-prompt", prompt.text));
  const details = originalDetails(prompt);
  if (details) item.append(details);
  return item;
}

function syncQuestionSizer(questions = state?.questions ?? []) {
  byId("question-sizer").replaceChildren(baselineSizerItem(), ...questions.map(sizerItem));
}

function formatTime(ms) {
  const total = Math.ceil(Math.max(0, ms) / 1000);
  return Math.floor(total / 60) + ":" + String(total % 60).padStart(2, "0");
}

function syncAnswerSelection(selected) {
  answerButtons.forEach((button, buttonIndex) => {
    const chosen = selected === (buttonIndex === 0);
    button.classList.toggle("is-selected", chosen);
    button.setAttribute("aria-pressed", String(chosen));
  });
}

function renderQuestion() {
  const index = state.index;
  const question = state.questions[index];
  const currentAnswer = state.answers[index];
  byId("question-number").textContent = String(index + 1).padStart(2, "0");
  byId("question-text").textContent = question.text;
  const source = byId("question-source");
  source.replaceChildren();
  const details = originalDetails(question);
  if (details) source.append(details);
  byId("progress-label").textContent = copy[language].progress(index + 1, state.questions.length);
  byId("timer-block").hidden = false;
  byId("answer-choices").hidden = false;
  byId("retry-answer").hidden = true;
  answerButtons.forEach((button) => { button.disabled = false; });
  syncAnswerSelection(currentAnswer);
  prevButton.disabled = index === 0;
  nextButton.hidden = currentAnswer === null || index >= state.questions.length - 1;
  nextButton.disabled = false;
  notice("quiz-error");
  if (stage !== "quiz") show("quiz");
  window.scrollTo(0, 0);
  byId("question-text").focus({ preventScroll: true });
}

function updateTimer() {
  if (stage !== "quiz" || !state || state.submitting) return;
  const left = Math.max(0, state.deadline - performance.now());
  const totalSeconds = Math.ceil(left / 1000);
  byId("progress").value = left;
  const timer = byId("timer");
  const display = formatTime(left);
  if (timer.textContent !== display) timer.textContent = display;
  timer.parentElement.classList.toggle("urgent", totalSeconds <= 15);
  if (left === 0) {
    clearInterval(timerInterval);
    void submitQuiz();
  }
}

async function start() {
  notice("intro-error");
  setStartLabel(true);
  picker.disabled = true;
  try {
    const { ticket, questions } = await post("quiz", { locale: language });
    clearInterval(timerInterval);
    state = {
      ticket,
      questions,
      answers: Array(questions.length).fill(null),
      index: 0,
      deadline: performance.now() + quizDuration,
      submitting: false,
    };
    byId("progress").max = quizDuration;
    syncQuestionSizer(questions);
    renderQuestion();
    timerInterval = setInterval(updateTimer, 100);
    updateTimer();
  } catch (failure) {
    notice("intro-error", errorMessage(failure));
    picker.disabled = false;
  } finally {
    setStartLabel();
  }
}

function surveyField(name, title, labels, required, columns) {
  const group = element("fieldset", "choice-group");
  group.append(element("legend", "", title));
  const grid = element("div", "choice-grid");
  grid.dataset.cols = String(columns);
  for (const [index, key] of surveyOptions[name].entries()) {
    const option = element("label", "choice-option");
    const input = element("input", "sr-only");
    input.type = "radio";
    input.name = name;
    input.value = key;
    input.required = required && index === 0;
    input.checked = key === "skip";
    option.append(input, element("span", "", labels[key]));
    grid.append(option);
  }
  group.append(grid);
  return group;
}

function gradeIcon(correct) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 16 16");
  svg.setAttribute("fill", "none");
  const path = document.createElementNS(ns, "path");
  path.setAttribute("d", correct ? "M2.8 8.4L6.3 11.9L13.2 4.3" : "M3.8 3.8L12.2 12.2M12.2 3.8L3.8 12.2");
  path.setAttribute("stroke", "currentColor");
  path.setAttribute("stroke-width", "2");
  path.setAttribute("stroke-linecap", "round");
  path.setAttribute("stroke-linejoin", "round");
  svg.append(path);
  return svg;
}

function renderResults(result) {
  clearInterval(timerInterval);
  const strings = copy[language];
  byId("score").textContent = strings.score(result.score, result.maxScore);
  const verdict = byId("verdict");
  const verdictWindow = byId("verdict-window");
  verdictWindow.dataset.verdict = result.verdict;
  const [title, message] = strings[result.verdict];
  const allWrong = result.verdict === "executed" && result.score === 0;
  verdict.replaceChildren(element("h2", "", title), element("p", "", allWrong ? strings.executedAllWrong : message));

  byId("review").replaceChildren(...result.results.map((item) => {
    const row = element("li");
    const body = element("div", "review-body");
    const prompt = element("p", "review-prompt", item.text);
    const correct = item.answer === item.inmu;
    const mark = element("span", "review-mark" + (correct ? "" : " wrong"));
    mark.setAttribute("aria-hidden", "true");
    mark.append(gradeIcon(correct));
    prompt.prepend(mark);
    const selected = item.timedOut ? strings.timeout : item.answer ? "○" : "×";
    const actual = item.inmu ? "○" : "×";
    body.append(prompt, element("p", "review-meta",
      `${strings.itemPoints(item.points)} · ${strings.yours} ${selected} · ${strings.answer} ${actual} · ${item.explanation}`));
    const details = originalDetails(item);
    if (details) body.append(details);
    row.append(body);
    return row;
  }));

  closeResultOverlays();
  notice("survey-error");
  notice("survey-status");
  notice("contribution-error");
  notice("contribution-status");
  show("results");
  if (result.verdict === "uniform") {
    uniformModal.showModal();
    byId("uniform-retake").focus();
  } else if (result.offerSurvey) {
    byId("survey-fields").replaceChildren(
      surveyField("familiarity", strings.familiarity, strings.familiarityOptions, true, 2),
      surveyField("approach", strings.approach, strings.approachOptions, true, 1),
      surveyField("nativeLanguage", strings.native, strings.languageOptions, false, 3),
    );
    surveyModal.showModal();
  }
}

function chooseAnswer(answer) {
  if (stage !== "quiz" || !state || state.submitting) return;
  if (performance.now() >= state.deadline) {
    clearInterval(timerInterval);
    void submitQuiz();
    return;
  }
  state.answers[state.index] = answer;
  if (state.index < state.questions.length - 1) {
    state.index += 1;
    renderQuestion();
  } else {
    syncAnswerSelection(answer);
    clearInterval(timerInterval);
    void submitQuiz();
  }
}

function prevQuestion() {
  if (stage !== "quiz" || !state || state.submitting || state.index === 0) return;
  state.index -= 1;
  renderQuestion();
}

function nextQuestion() {
  if (stage !== "quiz" || !state || state.submitting) return;
  if (state.answers[state.index] === null || state.index >= state.questions.length - 1) return;
  state.index += 1;
  renderQuestion();
}

async function submitQuiz() {
  if (!state || state.submitting) return;
  state.submitting = true;
  const strings = copy[language];
  const retry = byId("retry-answer");
  answerButtons.forEach((button) => { button.disabled = true; });
  prevButton.disabled = true;
  nextButton.disabled = true;
  retry.disabled = true;
  byId("exit").disabled = true;
  notice("quiz-error");
  notice("submission-status", strings.working);
  try {
    const result = await post("submit", { ticket: state.ticket, answers: state.answers });
    renderResults(result);
  } catch (failure) {
    byId("timer-block").hidden = true;
    byId("answer-choices").hidden = true;
    nextButton.hidden = true;
    notice("quiz-error", errorMessage(failure));
    retry.textContent = strings.retry;
    retry.hidden = ["expired_quiz", "already_submitted"].includes(failure.message);
  } finally {
    if (state) state.submitting = false;
    notice("submission-status");
    retry.disabled = false;
    byId("exit").disabled = false;
  }
}

surveyForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const strings = copy[language];
  const button = byId("send-survey");
  const controls = [button, byId("skip-survey"), byId("close-survey")];
  controls.forEach((control) => { control.disabled = true; });
  button.textContent = strings.working;
  notice("survey-error");
  try {
    await post("feedback", { ticket: state.ticket, ...Object.fromEntries(new FormData(surveyForm)) });
    notice("survey-status", strings.thanks);
    await new Promise((resolve) => setTimeout(resolve, 420));
    if (surveyModal.open) surveyModal.close();
    byId("retake").focus();
  } catch (failure) {
    notice("survey-error", errorMessage(failure));
  } finally {
    controls.forEach((control) => { control.disabled = false; });
    button.textContent = strings.send;
  }
});

contributionForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = byId("submit-contribution");
  if (button.disabled) return;
  const values = Object.fromEntries(new FormData(contributionForm));
  const { origin, ...texts } = values;
  notice("contribution-error");
  notice("contribution-status");
  if (!origin.trim() || !Object.values(texts).some((text) => text.trim())) {
    notice("contribution-error", copy[language].contribution.invalid);
    return;
  }
  const fields = byId("contribution-fields");
  fields.disabled = true;
  button.disabled = true;
  button.textContent = copy[language].working;
  try {
    await post("contributions", values);
    contributionForm.reset();
    notice("contribution-status", copy[language].contribution.received);
  } catch (failure) {
    const message = failure.message === "invalid_contribution"
      ? copy[language].contribution.invalid
      : errorMessage(failure);
    notice("contribution-error", message);
  } finally {
    fields.disabled = false;
    button.disabled = false;
    button.textContent = copy[language].contribution.send;
  }
});

function home() {
  clearInterval(timerInterval);
  state = null;
  byId("timer-block").hidden = false;
  byId("timer-block").classList.remove("urgent");
  byId("timer").textContent = formatTime(quizDuration);
  byId("progress").max = quizDuration;
  byId("progress").value = quizDuration;
  byId("answer-choices").hidden = false;
  byId("retry-answer").hidden = true;
  prevButton.disabled = true;
  nextButton.hidden = true;
  syncAnswerSelection(null);
  syncQuestionSizer();
  notice("quiz-error");
  notice("intro-error");
  show("intro");
}

function closeDialog(modal) {
  if (modal.open) modal.close();
  byId("retake").focus();
}

byId("start").addEventListener("click", start);
byId("exit").addEventListener("click", home);
byId("pick-yes").addEventListener("click", () => chooseAnswer(true));
byId("pick-no").addEventListener("click", () => chooseAnswer(false));
prevButton.addEventListener("click", prevQuestion);
nextButton.addEventListener("click", nextQuestion);
byId("retry-answer").addEventListener("click", submitQuiz);
byId("retake").addEventListener("click", () => { home(); void start(); });
byId("uniform-retake").addEventListener("click", () => { home(); void start(); });
byId("skip-survey").addEventListener("click", () => closeDialog(surveyModal));
byId("close-survey").addEventListener("click", () => closeDialog(surveyModal));
byId("close-uniform").addEventListener("click", () => closeDialog(uniformModal));
byId("open-source").addEventListener("click", () => sourceModal.showModal());
byId("close-source").addEventListener("click", () => closeDialog(sourceModal));
byId("source-go").addEventListener("click", () => closeDialog(sourceModal));
for (const modal of [surveyModal, uniformModal, sourceModal]) {
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeDialog(modal);
  });
}
picker.addEventListener("change", () => {
  setLocale(picker.value);
  if (stage !== "intro") home();
});
originalDefault.addEventListener("change", () => {
  try { localStorage.setItem("quiz-show-original", String(originalDefault.checked)); } catch { /* Optional preference. */ }
  for (const details of document.querySelectorAll("details.original")) details.open = originalDefault.checked;
});
document.addEventListener("keydown", (event) => {
  if (stage !== "quiz" || byId("answer-choices").hidden || answerButtons[0].disabled) return;
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  if (["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement?.tagName)) return;
  if (event.key === "1" || event.key === "o" || event.key === "O") chooseAnswer(true);
  else if (event.key === "2" || event.key === "x" || event.key === "X") chooseAnswer(false);
  else if (event.key === "ArrowLeft" || event.key === "Backspace") prevQuestion();
  else if (event.key === "ArrowRight") nextQuestion();
});
document.addEventListener("visibilitychange", updateTimer);
setLocale(language);
