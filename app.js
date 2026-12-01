/**
 * Lógica Principal SPA - Simulador Examen Final Lenguajes III (UCASAL)
 * Vanilla JavaScript (ES6+) sin dependencias externas, listo para Vercel.
 */

(function () {
  "use strict";

  // =========================================================================
  // CONSTANTES DE CONFIGURACIÓN
  // =========================================================================
  const ALL_QUESTIONS = Array.isArray(window.QUESTIONS) ? window.QUESTIONS : [];
  const EXAM_QUESTION_COUNT = 12;
  const EXAM_DURATION_SECONDS = 30 * 60; // 30:00 minutos
  const EXAM_PASS_PERCENTAGE = 60; // Aprobación con >= 60%

  const TOPIC_ORDER = [
    "ALL",
    "Git",
    "HTML",
    "CSS/Bootstrap",
    "JavaScript",
    "DOM/jQuery/AJAX",
    "Backend/PHP"
  ];

  const TYPE_LABELS = {
    single: "Selección Única",
    multiple: "Selección Múltiple",
    boolean: "Verdadero / Falso"
  };

  const OPTION_LETTERS = ["a", "b", "c", "d", "e", "f", "g", "h"];

  // =========================================================================
  // ESTADO CENTRAL DE LA APLICACIÓN
  // =========================================================================
  const state = {
    activeMode: "practice", // "practice" | "study" | "exam"

    // Estado de Modo Práctica
    practice: {
      topic: "ALL",
      type: "ALL",
      search: "",
      selections: {}, // { [questionId]: number[] }
      verified: {},   // { [questionId]: boolean }
      alerts: {}      // { [questionId]: string }
    },

    // Estado de Modo Repaso
    study: {
      topic: "ALL",
      search: ""
    },

    // Estado de Modo Simulacro
    exam: {
      status: "idle", // "idle" | "running" | "finished"
      questions: [],
      currentIndex: 0,
      selections: {}, // { [questionId]: number[] }
      remainingSeconds: EXAM_DURATION_SECONDS,
      elapsedSeconds: 0,
      endTimeMs: null,
      timerId: null,
      autoSubmitted: false
    },

    // Callback activo del modal de confirmación
    modalConfirmHandler: null
  };

  // =========================================================================
  // REFERENCIAS AL DOM
  // =========================================================================
  const dom = {
    navTabs: document.querySelectorAll(".nav-tab"),
    views: {
      practice: document.getElementById("view-practice"),
      study: document.getElementById("view-study"),
      exam: document.getElementById("view-exam")
    },

    // Reloj global en el encabezado
    globalTimerPill: document.getElementById("global-timer-pill"),
    globalTimerDisplay: document.getElementById("global-timer-display"),

    // Modo Práctica
    practiceStatVerified: document.getElementById("practice-stat-verified"),
    practiceStatCorrect: document.getElementById("practice-stat-correct"),
    practiceStatWrong: document.getElementById("practice-stat-wrong"),
    practiceStatRate: document.getElementById("practice-stat-rate"),
    btnVerifyAllPractice: document.getElementById("btn-verify-all-practice"),
    btnResetPractice: document.getElementById("btn-reset-practice"),
    practiceTopicChips: document.getElementById("practice-topic-chips"),
    practiceSearchInput: document.getElementById("practice-search-input"),
    practiceTypeSelect: document.getElementById("practice-type-select"),
    practiceQuestionsList: document.getElementById("practice-questions-list"),

    // Modo Repaso
    studyTopicChips: document.getElementById("study-topic-chips"),
    studySearchInput: document.getElementById("study-search-input"),
    studyQuestionsList: document.getElementById("study-questions-list"),

    // Modo Simulacro
    examIntro: document.getElementById("exam-intro"),
    examActive: document.getElementById("exam-active"),
    examResults: document.getElementById("exam-results"),
    btnStartExam: document.getElementById("btn-start-exam"),
    examStepCounter: document.getElementById("exam-step-counter"),
    examAnsweredCounter: document.getElementById("exam-answered-counter"),
    examInlineTimerBox: document.getElementById("exam-inline-timer-box"),
    examInlineTimer: document.getElementById("exam-inline-timer"),
    examProgressFill: document.getElementById("exam-progress-fill"),
    examQuestionNav: document.getElementById("exam-question-nav"),
    examQuestionStage: document.getElementById("exam-question-stage"),
    btnExamPrev: document.getElementById("btn-exam-prev"),
    btnExamNext: document.getElementById("btn-exam-next"),
    btnFinishExam: document.getElementById("btn-finish-exam"),
    examSummaryCard: document.getElementById("exam-summary-card"),
    examResultsList: document.getElementById("exam-results-list"),

    // Modal
    confirmModal: document.getElementById("confirm-modal"),
    modalTitle: document.getElementById("modal-title"),
    modalMessage: document.getElementById("modal-message"),
    btnModalCancel: document.getElementById("btn-modal-cancel"),
    btnModalConfirm: document.getElementById("btn-modal-confirm")
  };

  // =========================================================================
  // UTILIDADES DE FORMATEO SEGURO Y VALIDACIÓN
  // =========================================================================

  /**
   * Escapa caracteres HTML especiales para evitar que etiquetas como
   * <!DOCTYPE html>, <script> o <input> rompan el DOM al renderizarse.
   */
  function escapeHTML(raw) {
    return String(raw)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /**
   * Formatea texto convirtiendo segmentos entre backticks (`...`) en etiquetas
   * <code> seguras y soportando énfasis básico (**negrita** y *cursiva*).
   */
  function formatRichText(text) {
    if (!text) return "";
    const parts = String(text).split(/(`[^`]+`)/g);
    return parts
      .map((segment) => {
        if (segment.startsWith("`") && segment.endsWith("`") && segment.length >= 2) {
          const codeContent = escapeHTML(segment.slice(1, -1));
          return `<code class="inline-code">${codeContent}</code>`;
        }
        return escapeHTML(segment)
          .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
          .replace(/\*([^*]+)\*/g, "<em>$1</em>");
      })
      .join("");
  }

  /**
   * Renderiza un bloque de código multilínea opcional con estilo de editor.
   */
  function renderCodeBlock(code) {
    if (!code) return "";
    return `
      <div class="code-block-wrapper">
        <div class="code-block-header">
          <span class="code-dots" aria-hidden="true"><span></span><span></span><span></span></span>
          <span>Código de referencia</span>
        </div>
        <pre class="code-block"><code>${escapeHTML(code)}</code></pre>
      </div>
    `;
  }

  /**
   * Determina si las opciones elegidas por el estudiante coinciden exactamente
   * con el conjunto de índices correctos de la pregunta.
   */
  function isAnswerCorrect(question, selectedIndices) {
    if (!Array.isArray(selectedIndices) || selectedIndices.length === 0) {
      return false;
    }
    if (selectedIndices.length !== question.correctas.length) {
      return false;
    }
    const sortedSelected = [...selectedIndices].sort((a, b) => a - b);
    const sortedCorrect = [...question.correctas].sort((a, b) => a - b);
    return sortedCorrect.every((val, idx) => val === sortedSelected[idx]);
  }

  /**
   * Formatea segundos en formato MM:SS (ej. 1800 -> "30:00").
   */
  function formatTimeMMSS(totalSeconds) {
    const safeSeconds = Math.max(0, Math.floor(totalSeconds));
    const mins = Math.floor(safeSeconds / 60);
    const secs = safeSeconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  /**
   * Formatea segundos en texto legible para el resumen final (ej. "12m 34s").
   */
  function formatDurationHuman(totalSeconds) {
    const safeSeconds = Math.max(0, Math.floor(totalSeconds));
    const mins = Math.floor(safeSeconds / 60);
    const secs = safeSeconds % 60;
    return `${mins}m ${String(secs).padStart(2, "0")}s`;
  }

  /**
   * Actualiza la selección de una opción según el tipo de pregunta:
   * - "single" / "boolean": selección única (radio)
   * - "multiple": conmutación de múltiples opciones (checkbox)
   */
  function computeNextSelection(question, currentSelection, optionIndex) {
    const prev = Array.isArray(currentSelection) ? [...currentSelection] : [];
    if (question.tipo === "multiple") {
      const exists = prev.includes(optionIndex);
      return exists
        ? prev.filter((idx) => idx !== optionIndex)
        : [...prev, optionIndex].sort((a, b) => a - b);
    }
    return [optionIndex];
  }

  // =========================================================================
  // NAVEGACIÓN ENTRE MODOS (SPA)
  // =========================================================================
  function switchMode(targetMode) {
    if (!dom.views[targetMode]) return;
    state.activeMode = targetMode;

    dom.navTabs.forEach((tab) => {
      const isTarget = tab.dataset.mode === targetMode;
      tab.classList.toggle("active", isTarget);
      tab.setAttribute("aria-selected", String(isTarget));
    });

    Object.entries(dom.views).forEach(([modeKey, sectionEl]) => {
      const isTarget = modeKey === targetMode;
      sectionEl.classList.toggle("active", isTarget);
      sectionEl.classList.toggle("hidden", !isTarget);
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // =========================================================================
  // FILTROS Y CHIPS DE TEMAS
  // =========================================================================
  function getAvailableTopics() {
    const dynamicTopics = new Set(ALL_QUESTIONS.map((q) => q.tema));
    const ordered = TOPIC_ORDER.filter((t) => t === "ALL" || dynamicTopics.has(t));
    dynamicTopics.forEach((t) => {
      if (!ordered.includes(t)) ordered.push(t);
    });
    return ordered;
  }

  function renderTopicChips(containerEl, activeTopic, onSelectTopic) {
    const topics = getAvailableTopics();
    containerEl.innerHTML = topics
      .map((topic) => {
        const count =
          topic === "ALL"
            ? ALL_QUESTIONS.length
            : ALL_QUESTIONS.filter((q) => q.tema === topic).length;
        const label = topic === "ALL" ? "Todos" : topic;
        const activeClass = topic === activeTopic ? "active" : "";
        return `
          <button type="button" class="topic-chip ${activeClass}" data-topic="${escapeHTML(topic)}">
            <span>${escapeHTML(label)}</span>
            <span class="chip-count">${count}</span>
          </button>
        `;
      })
      .join("");

    containerEl.querySelectorAll(".topic-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        onSelectTopic(btn.dataset.topic);
      });
    });
  }

  function filterQuestions({ topic, type = "ALL", search = "" }) {
    const normalizedQuery = search.trim().toLowerCase();
    return ALL_QUESTIONS.filter((q) => {
      const matchesTopic = topic === "ALL" || q.tema === topic;
      const matchesType = type === "ALL" || q.tipo === type;
      if (!matchesTopic || !matchesType) return false;
      if (!normalizedQuery) return true;

      const haystack = [
        q.pregunta,
        q.tema,
        q.codigo || "",
        q.justificacion,
        ...q.opciones
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(normalizedQuery);
    });
  }

  // =========================================================================
  // GENERADOR DE TARJETAS DE PREGUNTA (COMPARTIDO POR LOS 3 MODOS)
  // =========================================================================
  function buildQuestionCardHTML(question, config) {
    const {
      displayNumber,
      contextPrefix,
      selectedIndices = [],
      isLocked = false,
      showFeedback = false,
      studyHighlightOnly = false,
      alertMessage = "",
      includePracticeActions = false
    } = config;

    const inputType = question.tipo === "multiple" ? "checkbox" : "radio";
    const inputName = `${contextPrefix}-q-${question.id}`;
    const hasAnswered = selectedIndices.length > 0;
    const isCorrect = isAnswerCorrect(question, selectedIndices);

    let cardStateClass = "";
    let statusBadgeHTML = "";

    if (studyHighlightOnly) {
      statusBadgeHTML = `<span class="badge badge-status-correct">Respuesta de cátedra</span>`;
    } else if (showFeedback) {
      if (isCorrect) {
        cardStateClass = "card-correct";
        statusBadgeHTML = `<span class="badge badge-status-correct">✓ Correcta</span>`;
      } else {
        cardStateClass = "card-wrong";
        const label = hasAnswered ? "✕ Incorrecta" : "✕ Sin responder";
        statusBadgeHTML = `<span class="badge badge-status-wrong">${label}</span>`;
      }
    }

    const hintHTML =
      question.tipo === "multiple" && !studyHighlightOnly
        ? `<div class="question-hint">Seleccioná todas las opciones correctas (puede haber más de una).</div>`
        : "";

    const optionsHTML = question.opciones
      .map((optText, idx) => {
        const isSelected = selectedIndices.includes(idx);
        const isOptionRight = question.correctas.includes(idx);
        const letter =
          question.tipo === "boolean"
            ? idx === 0
              ? "V"
              : "F"
            : `${OPTION_LETTERS[idx] || idx + 1})`;

        let optionClass = "";
        let tagHTML = "";
        let checkedAttr = isSelected ? "checked" : "";

        if (studyHighlightOnly) {
          if (isOptionRight) {
            optionClass = "option-correct option-locked";
            tagHTML = `<span class="option-tag tag-correct">✓ Correcta</span>`;
            checkedAttr = "checked";
          } else {
            optionClass = "option-locked";
          }
        } else if (showFeedback) {
          optionClass = "option-locked";
          if (isSelected && isOptionRight) {
            optionClass += " option-correct";
            tagHTML = `<span class="option-tag tag-correct">✓ Acierto</span>`;
          } else if (isSelected && !isOptionRight) {
            optionClass += " option-wrong";
            tagHTML = `<span class="option-tag tag-wrong">✕ Tu elección</span>`;
          } else if (!isSelected && isOptionRight) {
            optionClass += " option-missed";
            const missedLabel = question.tipo === "multiple" && hasAnswered ? "Faltó marcar" : "Correcta";
            tagHTML = `<span class="option-tag tag-missed">✓ ${missedLabel}</span>`;
          }
        } else if (isSelected) {
          optionClass = "option-selected";
        }

        const disabledAttr = isLocked || studyHighlightOnly ? "disabled" : "";

        return `
          <label class="option-label ${optionClass}">
            <input
              type="${inputType}"
              name="${inputName}"
              class="option-input"
              value="${idx}"
              data-qid="${question.id}"
              data-opt-index="${idx}"
              ${checkedAttr}
              ${disabledAttr}
            />
            <span class="option-letter">${letter}</span>
            <span class="option-text">${formatRichText(optText)}</span>
            ${tagHTML}
          </label>
        `;
      })
      .join("");

    let practiceActionsHTML = "";
    if (includePracticeActions) {
      const actionBtnHTML = showFeedback
        ? `<button type="button" class="btn btn-outline btn-sm" data-action="retry-question" data-qid="${question.id}">
             Reintentar pregunta
           </button>`
        : `<button type="button" class="btn btn-primary btn-sm" data-action="verify-question" data-qid="${question.id}">
             Verificar respuesta
           </button>`;

      practiceActionsHTML = `
        <div class="question-actions">
          <span class="validation-alert">${escapeHTML(alertMessage)}</span>
          ${actionBtnHTML}
        </div>
      `;
    }

    let justificationHTML = "";
    if (showFeedback || studyHighlightOnly) {
      const justTone = studyHighlightOnly
        ? ""
        : isCorrect
          ? "just-correct"
          : "just-wrong";
      justificationHTML = `
        <div class="justification-box ${justTone}">
          <div class="justification-title">
            <span aria-hidden="true">💡</span>
            <span>Justificación Teórica</span>
          </div>
          <p class="justification-text">${formatRichText(question.justificacion)}</p>
        </div>
      `;
    }

    return `
      <article class="question-card ${cardStateClass}" data-card-qid="${question.id}">
        <div class="question-header">
          <div class="question-badges">
            <span class="badge badge-number">${escapeHTML(displayNumber)}</span>
            <span class="badge badge-topic">${escapeHTML(question.tema)}</span>
            <span class="badge badge-type">${escapeHTML(TYPE_LABELS[question.tipo] || question.tipo)}</span>
          </div>
          ${statusBadgeHTML}
        </div>

        <h3 class="question-title">${formatRichText(question.pregunta)}</h3>
        ${hintHTML}
        ${renderCodeBlock(question.codigo)}

        <div class="options-list">
          ${optionsHTML}
        </div>

        ${practiceActionsHTML}
        ${justificationHTML}
      </article>
    `;
  }

  // =========================================================================
  // MODO 1: PRÁCTICA GENERAL
  // =========================================================================
  function updatePracticeStats() {
    const verifiedIds = Object.keys(state.practice.verified).filter(
      (id) => state.practice.verified[id]
    );
    let correctCount = 0;
    let wrongCount = 0;

    verifiedIds.forEach((idStr) => {
      const q = ALL_QUESTIONS.find((item) => item.id === Number(idStr));
      if (!q) return;
      const selected = state.practice.selections[q.id] || [];
      if (isAnswerCorrect(q, selected)) {
        correctCount += 1;
      } else {
        wrongCount += 1;
      }
    });

    const totalVerified = verifiedIds.length;
    const rate = totalVerified > 0 ? Math.round((correctCount / totalVerified) * 100) : 0;

    dom.practiceStatVerified.textContent = `${totalVerified} / ${ALL_QUESTIONS.length}`;
    dom.practiceStatCorrect.textContent = String(correctCount);
    dom.practiceStatWrong.textContent = String(wrongCount);
    dom.practiceStatRate.textContent = `${rate}%`;
  }

  function renderPracticeSingleCard(questionId) {
    const existingCard = dom.practiceQuestionsList.querySelector(
      `[data-card-qid="${questionId}"]`
    );
    const question = ALL_QUESTIONS.find((q) => q.id === questionId);
    if (!existingCard || !question) return;

    const isVerified = Boolean(state.practice.verified[question.id]);
    const html = buildQuestionCardHTML(question, {
      displayNumber: `#${question.id}`,
      contextPrefix: "practice",
      selectedIndices: state.practice.selections[question.id] || [],
      isLocked: isVerified,
      showFeedback: isVerified,
      alertMessage: state.practice.alerts[question.id] || "",
      includePracticeActions: true
    });

    const temp = document.createElement("div");
    temp.innerHTML = html.trim();
    existingCard.replaceWith(temp.firstElementChild);
  }

  function renderPracticeMode() {
    renderTopicChips(dom.practiceTopicChips, state.practice.topic, (selectedTopic) => {
      state.practice.topic = selectedTopic;
      renderPracticeMode();
    });

    const filtered = filterQuestions({
      topic: state.practice.topic,
      type: state.practice.type,
      search: state.practice.search
    });

    if (filtered.length === 0) {
      dom.practiceQuestionsList.innerHTML = `
        <div class="empty-state">
          <p>No se encontraron preguntas para los filtros aplicados.</p>
        </div>
      `;
    } else {
      dom.practiceQuestionsList.innerHTML = filtered
        .map((q) => {
          const isVerified = Boolean(state.practice.verified[q.id]);
          return buildQuestionCardHTML(q, {
            displayNumber: `#${q.id}`,
            contextPrefix: "practice",
            selectedIndices: state.practice.selections[q.id] || [],
            isLocked: isVerified,
            showFeedback: isVerified,
            alertMessage: state.practice.alerts[q.id] || "",
            includePracticeActions: true
          });
        })
        .join("");
    }

    updatePracticeStats();
  }

  // =========================================================================
  // MODO 2: REPASO (GUÍA DE ESTUDIO)
  // =========================================================================
  function renderStudyMode() {
    renderTopicChips(dom.studyTopicChips, state.study.topic, (selectedTopic) => {
      state.study.topic = selectedTopic;
      renderStudyMode();
    });

    const filtered = filterQuestions({
      topic: state.study.topic,
      search: state.study.search
    });

    if (filtered.length === 0) {
      dom.studyQuestionsList.innerHTML = `
        <div class="empty-state">
          <p>No se encontraron preguntas en la guía para esa búsqueda.</p>
        </div>
      `;
      return;
    }

    dom.studyQuestionsList.innerHTML = filtered
      .map((q) =>
        buildQuestionCardHTML(q, {
          displayNumber: `#${q.id}`,
          contextPrefix: "study",
          studyHighlightOnly: true,
          isLocked: true
        })
      )
      .join("");
  }

  // =========================================================================
  // MODO 3: SIMULACRO DE EXAMEN FINAL
  // =========================================================================

  /**
   * Baraja un arreglo con el algoritmo imparcial de Fisher-Yates.
   */
  function shuffleArray(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  /**
   * Selecciona 12 preguntas completamente al azar garantizando mezcla real de
   * Selección Única, Selección Múltiple y Verdadero/Falso.
   */
  function drawRandomExamQuestions() {
    if (ALL_QUESTIONS.length <= EXAM_QUESTION_COUNT) {
      return shuffleArray(ALL_QUESTIONS);
    }

    for (let attempt = 0; attempt < 25; attempt += 1) {
      const candidate = shuffleArray(ALL_QUESTIONS).slice(0, EXAM_QUESTION_COUNT);
      const typesPresent = new Set(candidate.map((q) => q.tipo));
      if (
        typesPresent.has("single") &&
        typesPresent.has("multiple") &&
        typesPresent.has("boolean")
      ) {
        return candidate;
      }
    }

    return shuffleArray(ALL_QUESTIONS).slice(0, EXAM_QUESTION_COUNT);
  }

  function stopExamTimer() {
    if (state.exam.timerId) {
      clearInterval(state.exam.timerId);
      state.exam.timerId = null;
    }
  }

  function updateTimerVisuals() {
    const formatted = formatTimeMMSS(state.exam.remainingSeconds);
    dom.examInlineTimer.textContent = formatted;
    dom.globalTimerDisplay.textContent = formatted;

    const isWarning = state.exam.remainingSeconds <= 300 && state.exam.remainingSeconds > 60;
    const isCritical = state.exam.remainingSeconds <= 60;

    [dom.examInlineTimerBox, dom.globalTimerPill].forEach((el) => {
      el.classList.toggle("timer-warning", isWarning);
      el.classList.toggle("timer-critical", isCritical);
    });
  }

  function startNewExam() {
    stopExamTimer();

    state.exam.status = "running";
    state.exam.questions = drawRandomExamQuestions();
    state.exam.currentIndex = 0;
    state.exam.selections = {};
    state.exam.remainingSeconds = EXAM_DURATION_SECONDS;
    state.exam.elapsedSeconds = 0;
    state.exam.autoSubmitted = false;
    state.exam.endTimeMs = Date.now() + EXAM_DURATION_SECONDS * 1000;

    dom.examIntro.classList.add("hidden");
    dom.examResults.classList.add("hidden");
    dom.examActive.classList.remove("hidden");
    dom.globalTimerPill.classList.remove("hidden");

    updateTimerVisuals();
    renderActiveExamStep();

    state.exam.timerId = setInterval(() => {
      const msLeft = state.exam.endTimeMs - Date.now();
      const secsLeft = Math.max(0, Math.ceil(msLeft / 1000));
      state.exam.remainingSeconds = secsLeft;
      updateTimerVisuals();

      if (secsLeft <= 0) {
        closeModal();
        finalizeExam({ autoSubmitted: true });
      }
    }, 500);
  }

  function renderActiveExamStep() {
    const questions = state.exam.questions;
    const currentIdx = state.exam.currentIndex;
    const currentQuestion = questions[currentIdx];
    if (!currentQuestion) return;

    const answeredCount = questions.filter(
      (q) => (state.exam.selections[q.id] || []).length > 0
    ).length;

    const progressPercent = Math.round((answeredCount / questions.length) * 100);

    dom.examStepCounter.textContent = `Pregunta ${currentIdx + 1} de ${questions.length}`;
    dom.examAnsweredCounter.textContent = `Respondidas: ${answeredCount} de ${questions.length}`;
    dom.examProgressFill.style.width = `${progressPercent}%`;

    // Grilla numerada 1..12
    dom.examQuestionNav.innerHTML = questions
      .map((q, idx) => {
        const isAnswered = (state.exam.selections[q.id] || []).length > 0;
        const isCurrent = idx === currentIdx;
        const classes = [
          "q-nav-btn",
          isAnswered ? "answered" : "",
          isCurrent ? "current" : ""
        ]
          .filter(Boolean)
          .join(" ");

        return `
          <button
            type="button"
            class="${classes}"
            data-exam-step="${idx}"
            aria-label="Ir a la pregunta ${idx + 1}"
          >
            ${idx + 1}
          </button>
        `;
      })
      .join("");

    // Renderizar pregunta activa SIN revelar pistas ni justificación
    dom.examQuestionStage.innerHTML = buildQuestionCardHTML(currentQuestion, {
      displayNumber: `Pregunta ${currentIdx + 1} / ${questions.length}`,
      contextPrefix: "exam-live",
      selectedIndices: state.exam.selections[currentQuestion.id] || [],
      isLocked: false,
      showFeedback: false,
      includePracticeActions: false
    });

    dom.btnExamPrev.disabled = currentIdx === 0;
    dom.btnExamNext.disabled = currentIdx === questions.length - 1;
  }

  function finalizeExam({ autoSubmitted = false } = {}) {
    if (state.exam.status !== "running") return;

    stopExamTimer();
    state.exam.status = "finished";
    state.exam.autoSubmitted = autoSubmitted;
    state.exam.elapsedSeconds = Math.min(
      EXAM_DURATION_SECONDS,
      Math.max(1, EXAM_DURATION_SECONDS - state.exam.remainingSeconds)
    );

    dom.globalTimerPill.classList.add("hidden");

    // Si el tiempo expiró mientras miraba otra pestaña, llevarlo a los resultados del simulacro
    if (state.activeMode !== "exam") {
      switchMode("exam");
    }

    dom.examIntro.classList.add("hidden");
    dom.examActive.classList.add("hidden");
    dom.examResults.classList.remove("hidden");

    renderExamResults();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderExamResults() {
    const questions = state.exam.questions;
    const total = questions.length;
    let correctCount = 0;

    questions.forEach((q) => {
      const selected = state.exam.selections[q.id] || [];
      if (isAnswerCorrect(q, selected)) {
        correctCount += 1;
      }
    });

    const rawPercentage = (correctCount / total) * 100;
    const displayPercentage = Number.isInteger(rawPercentage)
      ? `${rawPercentage}%`
      : `${rawPercentage.toFixed(1)}%`;
    const passed = rawPercentage >= EXAM_PASS_PERCENTAGE;

    const statusClass = passed ? "result-pass" : "result-fail";
    const statusText = passed
      ? "✓ APROBADO ( >= 60% )"
      : "✕ DESAPROBADO ( < 60% )";

    const timeoutNotice = state.exam.autoSubmitted
      ? `<p class="result-subtitle"><strong>Tiempo agotado (00:00):</strong> El simulacro se entregó de forma automática.</p>`
      : `<p class="result-subtitle">${
          passed
            ? "¡Excelente desempeño! Alcanzaste el puntaje mínimo requerido para aprobar el Examen Final."
            : "No alcanzaste el 60% requerido. Revisá las justificaciones debajo y reforzá con el Modo Práctica."
        }</p>`;

    dom.examSummaryCard.innerHTML = `
      <div class="result-status-pill ${statusClass}">${statusText}</div>
      <div class="result-percentage">${displayPercentage}</div>
      ${timeoutNotice}

      <div class="result-stats-grid">
        <div class="result-stat-box">
          <span>Puntaje</span>
          <strong>${correctCount} / ${total}</strong>
        </div>
        <div class="result-stat-box">
          <span>Errores / Vacías</span>
          <strong>${total - correctCount}</strong>
        </div>
        <div class="result-stat-box">
          <span>Tiempo empleado</span>
          <strong>${formatDurationHuman(state.exam.elapsedSeconds)}</strong>
        </div>
      </div>

      <div class="exam-start-actions">
        <button type="button" id="btn-restart-exam" class="btn btn-primary btn-lg">
          Realizar nuevo simulacro
        </button>
      </div>
    `;

    const restartBtn = document.getElementById("btn-restart-exam");
    if (restartBtn) {
      restartBtn.addEventListener("click", startNewExam);
    }

    dom.examResultsList.innerHTML = questions
      .map((q, idx) =>
        buildQuestionCardHTML(q, {
          displayNumber: `Pregunta ${idx + 1}`,
          contextPrefix: "exam-review",
          selectedIndices: state.exam.selections[q.id] || [],
          isLocked: true,
          showFeedback: true,
          includePracticeActions: false
        })
      )
      .join("");
  }

  // =========================================================================
  // MODAL DE CONFIRMACIÓN ACCESIBLE
  // =========================================================================
  function openModal({ title, message, confirmLabel = "Confirmar", confirmVariant = "btn-primary", onConfirm }) {
    dom.modalTitle.textContent = title;
    dom.modalMessage.textContent = message;
    dom.btnModalConfirm.textContent = confirmLabel;
    dom.btnModalConfirm.className = `btn ${confirmVariant}`;
    state.modalConfirmHandler = onConfirm;
    dom.confirmModal.classList.remove("hidden");
    dom.btnModalConfirm.focus();
  }

  function closeModal() {
    dom.confirmModal.classList.add("hidden");
    state.modalConfirmHandler = null;
  }

  // =========================================================================
  // REGISTRO DE EVENTOS DEL DOM
  // =========================================================================
  function bindEvents() {
    // 1. Navegación entre las 3 pestañas
    dom.navTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        switchMode(tab.dataset.mode);
      });
    });

    // Clic en el reloj superior lleva directo al simulacro en curso
    dom.globalTimerPill.addEventListener("click", () => {
      switchMode("exam");
    });

    // 2. Eventos en Modo Práctica (selección, verificación individual y reintento)
    dom.practiceQuestionsList.addEventListener("change", (event) => {
      const input = event.target.closest(".option-input");
      if (!input) return;

      const qid = Number(input.dataset.qid);
      const optIndex = Number(input.dataset.optIndex);
      if (state.practice.verified[qid]) return;

      const question = ALL_QUESTIONS.find((q) => q.id === qid);
      if (!question) return;

      state.practice.selections[qid] = computeNextSelection(
        question,
        state.practice.selections[qid],
        optIndex
      );
      delete state.practice.alerts[qid];
      renderPracticeSingleCard(qid);
    });

    dom.practiceQuestionsList.addEventListener("click", (event) => {
      const actionBtn = event.target.closest("[data-action]");
      if (!actionBtn) return;

      const qid = Number(actionBtn.dataset.qid);
      const action = actionBtn.dataset.action;

      if (action === "verify-question") {
        const selected = state.practice.selections[qid] || [];
        if (selected.length === 0) {
          state.practice.alerts[qid] = "Seleccioná al menos una opción antes de verificar.";
          renderPracticeSingleCard(qid);
          return;
        }
        delete state.practice.alerts[qid];
        state.practice.verified[qid] = true;
        renderPracticeSingleCard(qid);
        updatePracticeStats();
      } else if (action === "retry-question") {
        delete state.practice.verified[qid];
        delete state.practice.selections[qid];
        delete state.practice.alerts[qid];
        renderPracticeSingleCard(qid);
        updatePracticeStats();
      }
    });

    // Verificar todas las preguntas que ya tengan respuesta marcada en Modo Práctica
    dom.btnVerifyAllPractice.addEventListener("click", () => {
      const answeredIds = Object.keys(state.practice.selections).filter(
        (id) => (state.practice.selections[id] || []).length > 0
      );

      if (answeredIds.length === 0) {
        openModal({
          title: "Sin respuestas seleccionadas",
          message: "Marcá al menos una pregunta en el listado para poder verificar tus respuestas.",
          confirmLabel: "Entendido",
          onConfirm: closeModal
        });
        return;
      }

      answeredIds.forEach((id) => {
        state.practice.verified[Number(id)] = true;
        delete state.practice.alerts[Number(id)];
      });
      renderPracticeMode();
    });

    // Reiniciar respuestas de Modo Práctica
    dom.btnResetPractice.addEventListener("click", () => {
      const hasProgress =
        Object.keys(state.practice.selections).length > 0 ||
        Object.keys(state.practice.verified).length > 0;

      if (!hasProgress) return;

      openModal({
        title: "Reiniciar práctica",
        message: "¿Querés borrar todas tus respuestas seleccionadas y estadísticas del Modo Práctica?",
        confirmLabel: "Sí, reiniciar",
        confirmVariant: "btn-danger",
        onConfirm: () => {
          state.practice.selections = {};
          state.practice.verified = {};
          state.practice.alerts = {};
          closeModal();
          renderPracticeMode();
        }
      });
    });

    // Filtros de búsqueda y tipo en Modo Práctica
    dom.practiceSearchInput.addEventListener("input", (event) => {
      state.practice.search = event.target.value;
      renderPracticeMode();
    });

    dom.practiceTypeSelect.addEventListener("change", (event) => {
      state.practice.type = event.target.value;
      renderPracticeMode();
    });

    // 3. Filtro de búsqueda en Modo Repaso
    dom.studySearchInput.addEventListener("input", (event) => {
      state.study.search = event.target.value;
      renderStudyMode();
    });

    // 4. Eventos del Modo Simulacro
    dom.btnStartExam.addEventListener("click", startNewExam);

    dom.examQuestionStage.addEventListener("change", (event) => {
      const input = event.target.closest(".option-input");
      if (!input || state.exam.status !== "running") return;

      const qid = Number(input.dataset.qid);
      const optIndex = Number(input.dataset.optIndex);
      const question = state.exam.questions.find((q) => q.id === qid);
      if (!question) return;

      state.exam.selections[qid] = computeNextSelection(
        question,
        state.exam.selections[qid],
        optIndex
      );
      renderActiveExamStep();
    });

    dom.examQuestionNav.addEventListener("click", (event) => {
      const navBtn = event.target.closest("[data-exam-step]");
      if (!navBtn || state.exam.status !== "running") return;
      state.exam.currentIndex = Number(navBtn.dataset.examStep);
      renderActiveExamStep();
    });

    dom.btnExamPrev.addEventListener("click", () => {
      if (state.exam.currentIndex > 0) {
        state.exam.currentIndex -= 1;
        renderActiveExamStep();
      }
    });

    dom.btnExamNext.addEventListener("click", () => {
      if (state.exam.currentIndex < state.exam.questions.length - 1) {
        state.exam.currentIndex += 1;
        renderActiveExamStep();
      }
    });

    dom.btnFinishExam.addEventListener("click", () => {
      if (state.exam.status !== "running") return;

      const total = state.exam.questions.length;
      const answered = state.exam.questions.filter(
        (q) => (state.exam.selections[q.id] || []).length > 0
      ).length;
      const pending = total - answered;

      const message =
        pending > 0
          ? `Respondiste ${answered} de ${total} preguntas (quedan ${pending} sin responder). ¿Deseás entregar y finalizar el simulacro de todos modos?`
          : `Respondiste las ${total} preguntas del examen. ¿Confirmás la entrega definitiva para ver tu calificación?`;

      openModal({
        title: "Finalizar e intentar entrega",
        message,
        confirmLabel: "Entregar examen",
        confirmVariant: "btn-danger",
        onConfirm: () => {
          closeModal();
          finalizeExam({ autoSubmitted: false });
        }
      });
    });

    // 5. Eventos del Modal
    dom.btnModalCancel.addEventListener("click", closeModal);
    dom.btnModalConfirm.addEventListener("click", () => {
      if (typeof state.modalConfirmHandler === "function") {
        state.modalConfirmHandler();
      }
    });

    dom.confirmModal.addEventListener("click", (event) => {
      if (event.target === dom.confirmModal) {
        closeModal();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !dom.confirmModal.classList.contains("hidden")) {
        closeModal();
      }
    });
  }

  // =========================================================================
  // INICIALIZACIÓN
  // =========================================================================
  function init() {
    renderPracticeMode();
    renderStudyMode();
    bindEvents();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
