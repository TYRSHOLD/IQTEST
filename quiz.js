import { QUESTIONS, CATEGORY_LABELS } from "./questions.js";

const STORAGE_KEY = "mindful_iq_session_v1";

const ENCOURAGEMENT = [
    "You are doing fine—steady and calm.",
    "No need to rush. Your pace is the right pace.",
    "A guess with intention still counts as showing up.",
    "Breathe. The next item is a fresh start.",
    "Curiosity matters more than perfection here.",
    "Trust yourself to choose and move on.",
    "Each question is one small step—not a final word.",
    "You are allowed to be unsure and still continue.",
    "Good work staying with it.",
    "Keep going; you have got this.",
    "Honest answers are the most useful ones.",
    "One item at a time is enough.",
];

const els = {
    viewPre: document.getElementById("view-pre"),
    viewQuiz: document.getElementById("view-quiz"),
    viewDebrief: document.getElementById("view-debrief"),
    viewResults: document.getElementById("view-results"),
    preUnderstand: document.getElementById("pre-understand"),
    btnBegin: document.getElementById("btn-begin"),
    progressLabel: document.getElementById("quiz-progress-label"),
    progressBar: document.getElementById("quiz-progress-bar"),
    progressFill: document.getElementById("quiz-progress-fill"),
    encouragement: document.getElementById("quiz-encouragement"),
    questionHeading: document.getElementById("quiz-question-heading"),
    optionsFieldset: document.getElementById("quiz-options"),
    btnNext: document.getElementById("btn-next"),
    btnQuitSave: document.getElementById("btn-quit-save"),
    debriefStrong: document.getElementById("debrief-strong"),
    debriefWeak: document.getElementById("debrief-weak"),
    btnToResults: document.getElementById("btn-to-results"),
    resultsScoreLine: document.getElementById("results-score-line"),
    resultsBand: document.getElementById("results-band"),
    resultsExplain: document.getElementById("results-explain"),
    btnRestart: document.getElementById("btn-restart"),
};

let state = {
    phase: "pre",
    currentIndex: 0,
    answers: [],
    encouragementOrder: [],
    encIdx: 0,
};

function loadState() {
    try {
        const raw = sessionStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        const data = JSON.parse(raw);
        if (!data || typeof data !== "object") return null;
        return data;
    } catch {
        return null;
    }
}

function saveState() {
    const payload = {
        phase: state.phase,
        currentIndex: state.currentIndex,
        answers: state.answers,
        encouragementOrder: state.encouragementOrder,
        encIdx: state.encIdx,
    };
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

function clearState() {
    sessionStorage.removeItem(STORAGE_KEY);
}

function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

function formatPrompt(text) {
    const escaped = text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
    return escaped
        .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
        .replace(/\*([^*]+)\*/g, "<em>$1</em>");
}

function showPanel(panel) {
    const panels = [els.viewPre, els.viewQuiz, els.viewDebrief, els.viewResults];
    for (const p of panels) {
        const on = p === panel;
        p.hidden = !on;
        p.setAttribute("aria-hidden", on ? "false" : "true");
    }
    if (panel === els.viewPre) document.getElementById("pre-heading").focus();
    else if (panel === els.viewQuiz) els.questionHeading.focus();
    else if (panel === els.viewDebrief) els.btnToResults.focus();
    else if (panel === els.viewResults) els.resultsScoreLine.focus();
}

function initEncouragementOrder() {
    state.encouragementOrder = shuffle(ENCOURAGEMENT.map((_, i) => i));
    state.encIdx = 0;
}

function nextEncouragement() {
    const order = state.encouragementOrder;
    if (!order.length) initEncouragementOrder();
    const idx = order[state.encIdx % order.length];
    state.encIdx += 1;
    return ENCOURAGEMENT[idx];
}

function computeScore() {
    let correct = 0;
    const byCat = {};
    for (const q of QUESTIONS) {
        if (!byCat[q.category]) byCat[q.category] = { correct: 0, total: 0 };
        byCat[q.category].total += 1;
    }
    QUESTIONS.forEach((q, i) => {
        const a = state.answers[i];
        if (a === q.correctIndex) {
            correct += 1;
            byCat[q.category].correct += 1;
        }
    });
    const total = QUESTIONS.length;
    const pct = total ? Math.round((correct / total) * 100) : 0;
    return { correct, total, pct, byCat };
}

function buildDebriefText(score) {
    const { byCat } = score;
    const cats = Object.keys(byCat);
    const rates = cats.map((c) => ({
        key: c,
        rate: byCat[c].total ? byCat[c].correct / byCat[c].total : 0,
    }));
    const values = rates.map((r) => r.rate);
    const minR = Math.min(...values);
    const maxR = Math.max(...values);
    const sameRate = maxR - minR < 0.001;

    if (cats.length === 0) {
        return {
            strong: "Thanks for completing the practice.",
            weak: "Try another run whenever you like.",
        };
    }

    if (sameRate && maxR >= 0.999) {
        return {
            strong: "You answered correctly across language, spatial, and logic on this set—steady strength in every corner we measured.",
            weak: "When you want more stretch, seek trickier puzzles or longer sessions; this quiz was only a small sample.",
        };
    }

    if (sameRate) {
        return {
            strong:
                "Your performance looked quite even across language, spatial, and logic items—balanced thinking across the board. That often means you adapt flexibly between different kinds of puzzles.",
            weak: "If you want a focus area anyway, try whichever kind of puzzle you find least fun—that is usually where practice feels most rewarding.",
        };
    }

    const strongest = rates.filter((r) => Math.abs(r.rate - maxR) < 0.001);
    const weakest = rates.filter((r) => Math.abs(r.rate - minR) < 0.001);

    const strongNames = strongest.map((r) => CATEGORY_LABELS[r.key] || r.key);
    const weakNames = weakest.map((r) => CATEGORY_LABELS[r.key] || r.key);

    const strongList =
        strongNames.length === 1
            ? strongNames[0]
            : `${strongNames.slice(0, -1).join(", ")} and ${strongNames[strongNames.length - 1]}`;

    const weakList =
        weakNames.length === 1
            ? weakNames[0]
            : `${weakNames.slice(0, -1).join(", ")} and ${weakNames[weakNames.length - 1]}`;

    const same = strongest.some((s) => weakest.some((w) => w.key === s.key));
    if (same) {
        return {
            strong: `You showed solid moments across ${strongList}.`,
            weak: "Every mix of items has easy and tricky ones—another pass after a break can shift what feels strongest.",
        };
    }

    return {
        strong: `You showed extra steadiness with ${strongList}—nice work staying sharp in those areas on this run.`,
        weak: `${weakList.charAt(0).toUpperCase() + weakList.slice(1)} had a few more misses than your other areas—that is completely normal, and that kind of thinking often loosens up with light, playful practice.`,
    };
}

function bandForPct(pct) {
    if (pct < 45) {
        return {
            title: "Warm-up territory",
            blurb: "This run might have felt rusty or unfamiliar—and that is a fine place to begin. Scores here usually say more about first exposure than fixed ability.",
        };
    }
    if (pct < 60) {
        return {
            title: "Solid foundation",
            blurb: "You are connecting patterns reliably on many items. A little consistency and rest between tries often nudges this range upward.",
        };
    }
    if (pct < 75) {
        return {
            title: "Strong stretch",
            blurb: "You handled a healthy share of twists and wording traps. That usually means focused attention—not luck.",
        };
    }
    return {
        title: "Exceptional focus",
        blurb: "You cleared most of this set with confidence. Treat it as a sign your brain was engaged today; tomorrow could feel different, and both are OK.",
    };
}

function renderResults(score) {
    const { correct, total, pct } = score;
    const band = bandForPct(pct);
    els.resultsScoreLine.textContent = `Practice score: ${correct} out of ${total} correct (${pct}%).`;
    els.resultsBand.textContent = band.title;

    const p1 = document.createElement("p");
    p1.textContent =
        "This number reflects only how you did on these twelve practice items in this browser session. It is not normed like a professional IQ test and should not be used for diagnosis, school placement, or self-worth.";

    const p2 = document.createElement("p");
    p2.textContent = band.blurb;

    const p3 = document.createElement("p");
    p3.textContent =
        "If a band felt lower than you hoped, try again after sleep or a walk—or skim the kinds of items that felt hardest. Progress here is about familiarity and calm focus, not a single snapshot.";

    els.resultsExplain.replaceChildren(p1, p2, p3);
}

function renderQuestion() {
    const i = state.currentIndex;
    const q = QUESTIONS[i];
    const n = QUESTIONS.length;

    els.progressLabel.textContent = `Question ${i + 1} of ${n}`;
    const pctProgress = Math.round(((i + 1) / n) * 100);
    els.progressBar.setAttribute("aria-valuenow", String(i + 1));
    els.progressBar.setAttribute("aria-valuemax", String(n));
    els.progressFill.style.width = `${pctProgress}%`;

    els.questionHeading.innerHTML = formatPrompt(q.prompt);

    els.encouragement.textContent = nextEncouragement();

    els.optionsFieldset.replaceChildren();
    const legend = document.createElement("legend");
    legend.className = "visually-hidden";
    legend.textContent = "Choose an answer";
    els.optionsFieldset.appendChild(legend);

    q.choices.forEach((label, j) => {
        const id = `opt-${q.id}-${j}`;
        const wrap = document.createElement("label");
        wrap.className = "quiz-option";
        wrap.setAttribute("for", id);

        const input = document.createElement("input");
        input.type = "radio";
        input.name = "quiz-answer";
        input.value = String(j);
        input.id = id;
        if (state.answers[i] === j) input.checked = true;

        const span = document.createElement("span");
        span.className = "quiz-option-text";
        span.textContent = label;

        wrap.appendChild(input);
        wrap.appendChild(span);
        els.optionsFieldset.appendChild(wrap);

        input.addEventListener("change", () => {
            els.btnNext.disabled = false;
        });
    });

    const selected = els.optionsFieldset.querySelector('input[name="quiz-answer"]:checked');
    els.btnNext.disabled = !selected;
}

function goQuiz() {
    state.phase = "quiz";
    if (state.answers.length !== QUESTIONS.length) {
        state.answers = new Array(QUESTIONS.length).fill(null);
        initEncouragementOrder();
    }
    saveState();
    showPanel(els.viewQuiz);
    renderQuestion();
    els.btnNext.focus();
}

function goDebrief() {
    state.phase = "debrief";
    saveState();
    const score = computeScore();
    const { strong, weak } = buildDebriefText(score);
    els.debriefStrong.textContent = strong;
    els.debriefWeak.textContent = weak;
    showPanel(els.viewDebrief);
}

function goResults() {
    state.phase = "results";
    saveState();
    const score = computeScore();
    renderResults(score);
    showPanel(els.viewResults);
}

function onNext() {
    const i = state.currentIndex;
    const selected = els.optionsFieldset.querySelector('input[name="quiz-answer"]:checked');
    if (!selected) return;
    state.answers[i] = parseInt(selected.value, 10);

    if (i + 1 >= QUESTIONS.length) {
        goDebrief();
        return;
    }
    state.currentIndex = i + 1;
    saveState();
    renderQuestion();
    els.btnNext.focus();
}

function hydrateFromStorage() {
    const data = loadState();
    if (!data) return;

    if (!Array.isArray(data.answers) || data.answers.length !== QUESTIONS.length) {
        clearState();
        return;
    }

    state.answers = data.answers;
    state.currentIndex = typeof data.currentIndex === "number" ? data.currentIndex : 0;
    state.encouragementOrder = Array.isArray(data.encouragementOrder) ? data.encouragementOrder : [];
    state.encIdx = typeof data.encIdx === "number" ? data.encIdx : 0;

    if (!state.encouragementOrder.length) initEncouragementOrder();

    const phase = data.phase;
    if (phase === "quiz") {
        state.phase = "quiz";
        showPanel(els.viewQuiz);
        renderQuestion();
        return;
    }
    if (phase === "debrief") {
        state.phase = "debrief";
        const score = computeScore();
        const { strong, weak } = buildDebriefText(score);
        els.debriefStrong.textContent = strong;
        els.debriefWeak.textContent = weak;
        showPanel(els.viewDebrief);
        return;
    }
    if (phase === "results") {
        state.phase = "results";
        renderResults(computeScore());
        showPanel(els.viewResults);
        return;
    }
}

function bind() {
    els.preUnderstand.addEventListener("change", () => {
        els.btnBegin.disabled = !els.preUnderstand.checked;
    });

    els.btnBegin.addEventListener("click", () => {
        state.phase = "quiz";
        state.currentIndex = 0;
        state.answers = new Array(QUESTIONS.length).fill(null);
        initEncouragementOrder();
        saveState();
        goQuiz();
    });

    els.btnNext.addEventListener("click", onNext);

    els.btnQuitSave.addEventListener("click", () => {
        saveState();
        window.location.href = "index.html";
    });

    els.btnToResults.addEventListener("click", goResults);

    els.btnRestart.addEventListener("click", () => {
        clearState();
        state = {
            phase: "pre",
            currentIndex: 0,
            answers: [],
            encouragementOrder: [],
            encIdx: 0,
        };
        els.preUnderstand.checked = false;
        els.btnBegin.disabled = true;
        showPanel(els.viewPre);
        els.btnBegin.focus();
    });
}

bind();
hydrateFromStorage();
