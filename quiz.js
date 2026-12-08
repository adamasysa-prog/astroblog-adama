
(() => {
  "use strict";

  const ROOT_ID = "astro-quiz";
  const SOURCE_SELECTOR = "a[data-quiz-source]";
  const QUESTION_SELECTOR = "script.quiz-questions[type='application/json']";
  const QUESTIONS_PER_GAME = 10;

  const styles = `
    #astro-quiz .quiz-progress {
      text-align: center;
      color: #a9c5ff;
      font-weight: bold;
      margin: 20px 0;
    }

    #astro-quiz .quiz-track {
      height: 8px;
      background: #263656;
      border-radius: 10px;
      overflow: hidden;
      margin: 12px 0 24px;
    }

    #astro-quiz .quiz-track-fill {
      height: 100%;
      background: #83aaff;
      transition: width .25s;
    }

    #astro-quiz .quiz-question {
      font-size: 1.25rem;
      line-height: 1.5;
      margin: 20px 0;
      color: #ffffff;
    }

    #astro-quiz .quiz-answers {
      display: grid;
      gap: 12px;
    }

    #astro-quiz .quiz-answer {
      width: 100%;
      padding: 15px;
      border: 1px solid #536b9d;
      border-radius: 10px;
      background: #202e50;
      color: white;
      text-align: left;
      font-size: 1rem;
      cursor: pointer;
      line-height: 1.5;
    }

    #astro-quiz .quiz-answer:hover:not(:disabled) {
      background: #304777;
      border-color: #a9c5ff;
    }

    #astro-quiz .quiz-answer:disabled {
      cursor: default;
      opacity: 1;
    }

    #astro-quiz .quiz-answer.correct {
      background: #174b39;
      border-color: #54d6a0;
    }

    #astro-quiz .quiz-answer.incorrect {
      background: #572b39;
      border-color: #ff8296;
    }

    #astro-quiz .quiz-feedback {
      margin-top: 18px;
      padding: 16px;
      border-radius: 10px;
      background: rgba(100, 130, 190, .16);
      line-height: 1.6;
      color: #eaf2ff;
    }

    #astro-quiz .quiz-button {
      display: block;
      margin: 24px auto 0;
      padding: 13px 25px;
      border: 0;
      border-radius: 10px;
      background: #83aaff;
      color: #101b35;
      font-weight: bold;
      font-size: 1rem;
      cursor: pointer;
    }

    #astro-quiz .quiz-button:hover {
      background: #b1caff;
    }

    #astro-quiz .quiz-result {
      text-align: center;
      padding: 15px 0;
    }

    #astro-quiz .quiz-score {
      color: #b9d5ff;
      font-size: 2.5rem;
      font-weight: bold;
      margin: 18px 0;
    }

    #astro-quiz .quiz-message {
      line-height: 1.7;
      color: #dce6ff;
    }

    #astro-quiz .quiz-error {
      color: #ffb4c0;
      text-align: center;
      line-height: 1.6;
      padding: 15px;
    }

    #astro-quiz .quiz-loading {
      text-align: center;
      color: #b9d5ff;
      padding: 25px 0;
    }

    #astro-quiz .quiz-small {
      text-align: center;
      color: #b9c9e8;
      font-size: .9rem;
    }
  `;

  let root = null;
  let allQuestions = [];
  let gameQuestions = [];
  let currentQuestion = 0;
  let score = 0;
  let answered = false;

  function installStyles() {
    if (document.getElementById("astro-quiz-styles")) {
      return;
    }

    const style = document.createElement("style");
    style.id = "astro-quiz-styles";
    style.textContent = styles;
    document.head.appendChild(style);
  }

  function getRoot() {
    let element = document.getElementById(ROOT_ID);

    if (element) {
      return element;
    }

    element = document.createElement("section");
    element.id = ROOT_ID;
    element.setAttribute("aria-label", "Wielki quiz astronomiczny");

    const main = document.querySelector("main");

    if (main) {
      main.appendChild(element);
    } else {
      document.body.appendChild(element);
    }

    return element;
  }

  function shuffle(array) {
    const result = [...array];

    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => {
      const entities = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
      };

      return entities[character];
    });
  }

  function normalizeQuestion(question, sourceName) {
    if (!question || typeof question !== "object") {
      return null;
    }

    const text = typeof question.question === "string"
      ? question.question.trim()
      : "";

    const answers = Array.isArray(question.answers)
      ? question.answers
      : [];

    const correctAnswer = Number(question.correct);

    if (
      !text ||
      answers.length < 2 ||
      !Number.isInteger(correctAnswer) ||
      correctAnswer < 0 ||
      correctAnswer >= answers.length
    ) {
      return null;
    }

    const cleanedAnswers = answers.map(answer =>
      typeof answer === "string" ? answer.trim() : ""
    );

    if (cleanedAnswers.some(answer => !answer)) {
      return null;
    }

    if (new Set(cleanedAnswers).size !== cleanedAnswers.length) {
      return null;
    }

    return {
      question: text,
      answers: cleanedAnswers,
      correct: correctAnswer,
      explanation: typeof question.explanation === "string"
        ? question.explanation.trim()
        : "",
      source: sourceName
    };
  }

  async function loadQuestions() {
    const links = Array.from(
      document.querySelectorAll(SOURCE_SELECTOR)
    );

    if (links.length === 0) {
      throw new Error(
        "Nie znaleziono artykułów oznaczonych jako źródła pytań."
      );
    }

    const collected = [];

    for (const link of links) {
      const address = link.getAttribute("href");

      if (!address) {
        continue;
      }

      const sourceName =
        link.textContent.trim() || address;

      let response;

      try {
        response = await fetch(address, {
          method: "GET",
          cache: "no-cache"
        });
      } catch (error) {
        console.error("Błąd pobierania artykułu:", address, error);
        continue;
      }

      if (!response.ok) {
        console.error(
          "Nie udało się pobrać artykułu:",
          address,
          response.status
        );
        continue;
      }

      const html = await response.text();

      const parser = new DOMParser();
      const articleDocument = parser.parseFromString(
        html,
        "text/html"
      );

      const banks = articleDocument.querySelectorAll(
        QUESTION_SELECTOR
      );

      for (const bank of banks) {
        try {
          const parsed = JSON.parse(bank.textContent);

          if (!Array.isArray(parsed)) {
            continue;
          }

          for (const item of parsed) {
            const question = normalizeQuestion(
              item,
              sourceName
            );

            if (question) {
              collected.push(question);
            }
          }
        } catch (error) {
          console.error(
            "Nieprawidłowy bank pytań w artykule:",
            address,
            error
          );
        }
      }
    }

    const unique = [];
    const seen = new Set();

    for (const question of collected) {
      const key = question.question.toLowerCase();

      if (!seen.has(key)) {
        seen.add(key);
        unique.push(question);
      }
    }

    return unique;
  }

  function renderError(message) {
    root.innerHTML = `
      <h2>🧠 Wielki Quiz Astronomiczny</h2>
      <p class="quiz-error">${escapeHTML(message)}</p>
      <p class="quiz-small">
        Sprawdź, czy artykuły zawierają banki pytań
        i czy ich adresy są poprawne.
      </p>
      <button class="quiz-button" id="quiz-retry">
        Spróbuj ponownie
      </button>
    `;

    root.querySelector("#quiz-retry").addEventListener(
      "click",
      initialize
    );
  }

  function startGame() {
    if (allQuestions.length < QUESTIONS_PER_GAME) {
      renderError(
        "Zebraliśmy tylko " + allQuestions.length +
        " poprawnych pytań. Potrzeba co najmniej " +
        QUESTIONS_PER_GAME + ", aby rozpocząć quiz."
      );
      return;
    }

    gameQuestions = shuffle(allQuestions).slice(
      0,
      QUESTIONS_PER_GAME
    );

    currentQuestion = 0;
    score = 0;
    answered = false;

    renderQuestion();
  }

  function renderQuestion() {
    const question = gameQuestions[currentQuestion];

    if (!question) {
      renderResult();
      return;
    }

    answered = false;

    const shuffledAnswers = shuffle(
      question.answers.map((answer, index) => ({
        text: answer,
        originalIndex: index
      }))
    );

    const progress = currentQuestion + 1;
    const percentage =
      (currentQuestion / QUESTIONS_PER_GAME) * 100;

    root.innerHTML = `
      <h2>🧠 Wielki Quiz Astronomiczny</h2>

      <p class="quiz-progress">
        Pytanie ${progress} z ${QUESTIONS_PER_GAME}
      </p>

      <div
        class="quiz-track"
        role="progressbar"
        aria-valuenow="${progress}"
        aria-valuemin="0"
        aria-valuemax="${QUESTIONS_PER_GAME}"
      >
        <div
          class="quiz-track-fill"
          style="width: ${percentage}%"
        ></div>
      </div>

      <p class="quiz-question">
        ${escapeHTML(question.question)}
      </p>

      <div class="quiz-answers">
        ${shuffledAnswers.map((answer, index) => `
          <button
            class="quiz-answer"
            type="button"
            data-answer="${answer.originalIndex}"
          >
            ${String.fromCharCode(65 + index)}.
            ${escapeHTML(answer.text)}
          </button>
        `).join("")}
      </div>

      <div
        class="quiz-feedback"
        id="quiz-feedback"
        hidden
        aria-live="polite"
      ></div>

      <p class="quiz-small">
        Pytanie z artykułu: ${escapeHTML(question.source)}
      </p>

      <button
        class="quiz-button"
        id="quiz-next"
        type="button"
        hidden
      >
        ${progress === QUESTIONS_PER_GAME
          ? "Zobacz wynik"
          : "Następne pytanie"}
      </button>
    `;

    root.querySelectorAll(".quiz-answer").forEach(button => {
      button.addEventListener("click", () => {
        checkAnswer(button, question);
      });
    });

    root.querySelector("#quiz-next").addEventListener(
      "click",
      () => {
        currentQuestion++;

        if (currentQuestion >= QUESTIONS_PER_GAME) {
          renderResult();
        } else {
          renderQuestion();
        }
      }
    );
  }

  function checkAnswer(selectedButton, question) {
    if (answered) {
      return;
    }

    answered = true;

    const selectedIndex = Number(
      selectedButton.dataset.answer
    );

    const isCorrect = selectedIndex === question.correct;

    if (isCorrect) {
      score++;
    }

    const buttons = root.querySelectorAll(".quiz-answer");

    buttons.forEach(button => {
      button.disabled = true;

      const answerIndex = Number(
        button.dataset.answer
      );

      if (answerIndex === question.correct) {
        button.classList.add("correct");
      } else if (button === selectedButton && !isCorrect) {
        button.classList.add("incorrect");
      }
    });

    const feedback = root.querySelector("#quiz-feedback");
    const correctText = question.answers[question.correct];

    feedback.hidden = false;

    feedback.innerHTML = `
      <strong>
        ${isCorrect
          ? "✅ Dobra odpowiedź!"
          : "❌ Tym razem niepoprawnie."}
      </strong>

      <p>
        Poprawna odpowiedź:
        <strong>${escapeHTML(correctText)}</strong>
      </p>

      ${question.explanation
        ? `<p>${escapeHTML(question.explanation)}</p>`
        : ""}
    `;

    root.querySelector("#quiz-next").hidden = false;
  }

  function renderResult() {
    const percentage = Math.round(
      (score / QUESTIONS_PER_GAME) * 100
    );

    let message;

    if (score === 10) {
      message = "Niesamowicie! Masz kosmiczną wiedzę!";
    } else if (score >= 8) {
      message = "Świetny wynik! Znasz się na astronomii!";
    } else if (score >= 6) {
      message = "Bardzo dobrze! Twoja wiedza o kosmosie rośnie.";
    } else if (score >= 4) {
      message = "Nieźle! Warto jeszcze poczytać artykuły.";
    } else {
      message = "To dobry początek! Odkrywaj kosmos i spróbuj ponownie.";
    }

    root.innerHTML = `
      <div class="quiz-result">
        <h2>🏆 Koniec quizu!</h2>

        <p class="quiz-score">
          ${score} / ${QUESTIONS_PER_GAME}
        </p>

        <p class="quiz-message">
          ${escapeHTML(message)}
        </p>

        <p class="quiz-message">
          Poprawne odpowiedzi: ${percentage}%
        </p>

        <button
          class="quiz-button"
          id="quiz-restart"
          type="button"
        >
          🔄 Zagraj ponownie
        </button>
      </div>
    `;

    root.querySelector("#quiz-restart").addEventListener(
      "click",
      startGame
    );
  }

  async function initialize() {
    installStyles();
    root = getRoot();

    root.innerHTML = `
      <h2>🧠 Wielki Quiz Astronomiczny</h2>
      <p class="quiz-loading">
        Pobieramy pytania z artykułów...
      </p>
    `;

    try {
      allQuestions = await loadQuestions();

      if (allQuestions.length < QUESTIONS_PER_GAME) {
        renderError(
          "Znaleźliśmy " + allQuestions.length +
          " poprawnych pytań. Potrzeba co najmniej " +
          QUESTIONS_PER_GAME +
          ". Najpierw dodajemy banki pytań do artykułów."
        );
        return;
      }

      startGame();
    } catch (error) {
      console.error("Błąd uruchamiania quizu:", error);

      renderError(
        "Nie udało się przygotować quizu. " +
        "Sprawdź połączenie ze stroną i spróbuj ponownie."
      );
    }
  }

  function start() {
    installStyles();
    root = getRoot();
    initialize();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
