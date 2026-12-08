
(() => {
  "use strict";

  const QUESTIONS_PER_ROUND = 10;
  const SOURCE_SELECTOR = "a[data-quiz-source]";
  const QUIZ_CONTAINER_ID = "quiz-app";

  const style = document.createElement("style");
  style.textContent = `
    #quiz-app {
      max-width: 760px;
      margin: 35px auto;
      padding: 24px;
      color: #f4f4f4;
      background: rgba(15, 23, 42, 0.94);
      border: 1px solid rgba(148, 163, 184, 0.3);
      border-radius: 18px;
      font-family: inherit;
    }
    #quiz-app h2 {
      margin-top: 0;
      color: #93c5fd;
      text-align: center;
    }
    #quiz-app .quiz-info {
      color: #cbd5e1;
      text-align: center;
      margin-bottom: 20px;
    }
    #quiz-app .quiz-question {
      font-size: 1.2rem;
      font-weight: bold;
      line-height: 1.5;
      margin: 22px 0;
    }
    #quiz-app .quiz-answers {
      display: grid;
      gap: 11px;
    }
    #quiz-app button {
      font: inherit;
      cursor: pointer;
    }
    #quiz-app .quiz-answer {
      width: 100%;
      padding: 13px 16px;
      text-align: left;
      color: #f8fafc;
      background: #1e293b;
      border: 1px solid #475569;
      border-radius: 10px;
      transition: background 0.2s, border-color 0.2s;
    }
    #quiz-app .quiz-answer:hover:not(:disabled) {
      background: #334155;
      border-color: #93c5fd;
    }
    #quiz-app .quiz-answer:disabled {
      cursor: default;
      opacity: 1;
    }
    #quiz-app .quiz-answer.correct {
      background: #14532d;
      border-color: #4ade80;
    }
    #quiz-app .quiz-answer.wrong {
      background: #7f1d1d;
      border-color: #f87171;
    }
    #quiz-app .quiz-feedback {
      margin-top: 18px;
      padding: 14px;
      border-radius: 10px;
      line-height: 1.5;
      background: #1e293b;
    }
    #quiz-app .quiz-feedback.good {
      border-left: 4px solid #4ade80;
    }
    #quiz-app .quiz-feedback.bad {
      border-left: 4px solid #f87171;
    }
    #quiz-app .quiz-main-button {
      display: block;
      margin: 22px auto 0;
      padding: 12px 24px;
      color: #0f172a;
      background: #93c5fd;
      border: none;
      border-radius: 10px;
      font-weight: bold;
    }
    #quiz-app .quiz-main-button:hover {
      background: #bfdbfe;
    }
    #quiz-app .quiz-progress {
      height: 8px;
      overflow: hidden;
      background: #334155;
      border-radius: 10px;
      margin: 16px 0;
    }
    #quiz-app .quiz-progress-fill {
      height: 100%;
      width: 0;
      background: #60a5fa;
      transition: width 0.25s;
    }
    #quiz-app .quiz-result {
      text-align: center;
      padding: 15px 0;
    }
    #quiz-app .quiz-result strong {
      display: block;
      font-size: 2rem;
      color: #93c5fd;
      margin: 15px;
    }
    #quiz-app .quiz-error {
      color: #fca5a5;
      text-align: center;
    }
  `;
  document.head.appendChild(style);

  function createElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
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

  function validQuestion(question) {
    return (
      question &&
      typeof question.question === "string" &&
      Array.isArray(question.answers) &&
      question.answers.length === 4 &&
      question.answers.every(a => typeof a === "string") &&
      Number.isInteger(question.correct) &&
      question.correct >= 0 &&
      question.correct < 4 &&
      typeof question.explanation === "string"
    );
  }

  async function loadQuestions() {
    const links = [...document.querySelectorAll(SOURCE_SELECTOR)];
    const urls = [...new Set(
      links.map(link => new URL(link.href, location.href).href)
    )];

    if (urls.length === 0) {
      throw new Error(
        "Nie znaleziono artykułów oznaczonych data-quiz-source."
      );
    }

    const results = await Promise.all(
      urls.map(async url => {
        if (new URL(url).origin !== location.origin) {
          return [];
        }

        const response = await fetch(url);

        if (!response.ok) {
          throw new Error("Nie udało się pobrać artykułu: " + url);
        }

        const html = await response.text();
        const doc = new DOMParser().parseFromString(html, "text/html");

        const blocks = doc.querySelectorAll(
          'script[type="application/json"].quiz-questions'
        );

        const questions = [];

        blocks.forEach(block => {
          try {
            const parsed = JSON.parse(block.textContent);

            if (Array.isArray(parsed)) {
              questions.push(...parsed.filter(validQuestion));
            }
          } catch (error) {
            console.warn("Nieprawidłowy blok pytań w:", url, error);
          }
        });

        return questions;
      })
    );

    const allQuestions = results.flat();

    // Usuwamy ewentualne powtórzenia pytań.
    const uniqueQuestions = [];
    const seen = new Set();

    allQuestions.forEach(question => {
      const key = question.question.trim().toLowerCase();

      if (!seen.has(key)) {
        seen.add(key);
        uniqueQuestions.push(question);
      }
    });

    if (uniqueQuestions.length === 0) {
      throw new Error(
        "Nie znaleziono pytań. Najpierw dodajemy je do artykułów."
      );
    }

    return uniqueQuestions;
  }

  function startQuiz(container, questionPool) {
    const questions = shuffle(questionPool).slice(
      0,
      Math.min(QUESTIONS_PER_ROUND, questionPool.length)
    );

    let currentIndex = 0;
    let score = 0;
    let answered = false;

    function renderQuestion() {
      answered = false;
      container.replaceChildren();

      const question = questions[currentIndex];

      container.appendChild(
        createElement("h2", "", "Quiz astronomiczny")
      );

      container.appendChild(
        createElement(
          "p",
          "quiz-info",
          `Pytanie ${currentIndex + 1} z ${questions.length}`
        )
      );

      const progress = createElement("div", "quiz-progress");
      const fill = createElement("div", "quiz-progress-fill");
      fill.style.width =
        `${(currentIndex / questions.length) * 100}%`;
      progress.appendChild(fill);
      container.appendChild(progress);

      container.appendChild(
        createElement("div", "quiz-question", question.question)
      );

      const answersBox = createElement("div", "quiz-answers");
      const feedback = createElement("div", "quiz-feedback");
      feedback.hidden = true;

      const nextButton = createElement(
        "button",
        "quiz-main-button",
        currentIndex === questions.length - 1
          ? "Zobacz wynik"
          : "Następne pytanie"
      );
      nextButton.hidden = true;

      const shuffledAnswers = shuffle(
        question.answers.map((answer, index) => ({
          text: answer,
          originalIndex: index
        }))
      );

      shuffledAnswers.forEach(answer => {
        const button = createElement(
          "button",
          "quiz-answer",
          answer.text
        );

        button.type = "button";

        button.addEventListener("click", () => {
          if (answered) return;
          answered = true;

          const isCorrect =
            answer.originalIndex === question.correct;

          if (isCorrect) score++;

          [...answersBox.children].forEach((item, index) => {
            item.disabled = true;

            if (
              shuffledAnswers[index].originalIndex === question.correct
            ) {
              item.classList.add("correct");
            } else if (item === button && !isCorrect) {
              item.classList.add("wrong");
            }
          });

          feedback.hidden = false;
          feedback.className =
            "quiz-feedback " + (isCorrect ? "good" : "bad");

          const title = createElement(
            "strong",
            "",
            isCorrect ? "Dobrze! " : "Nie tym razem. "
          );

          feedback.appendChild(title);
          feedback.appendChild(
            document.createTextNode(question.explanation)
          );

          if (!isCorrect) {
            feedback.appendChild(document.createElement("br"));
            feedback.appendChild(
              document.createTextNode(
                "Poprawna odpowiedź: " +
                question.answers[question.correct]
              )
            );
          }

          nextButton.hidden = false;
        });

        answersBox.appendChild(button);
      });

      nextButton.addEventListener("click", () => {
        currentIndex++;

        if (currentIndex < questions.length) {
          renderQuestion();
        } else {
          renderResult();
        }
      });

      container.appendChild(answersBox);
      container.appendChild(feedback);
      container.appendChild(nextButton);
    }

    function renderResult() {
      container.replaceChildren();

      const result = createElement("div", "quiz-result");
      result.appendChild(
        createElement("h2", "", "Koniec quizu!")
      );

      result.appendChild(
        createElement(
          "p",
          "",
          "Twój wynik:"
        )
      );

      result.appendChild(
        createElement(
          "strong",
          "",
          `${score} / ${questions.length}`
        )
      );

      const percentage = Math.round(
        (score / questions.length) * 100
      );

      result.appendChild(
        createElement("p", "", `Poprawne odpowiedzi: ${percentage}%`)
      );

      const restartButton = createElement(
        "button",
        "quiz-main-button",
        "Zagraj ponownie"
      );

      restartButton.addEventListener("click", () => {
        startQuiz(container, questionPool);
      });

      result.appendChild(restartButton);
      container.appendChild(result);
    }

    renderQuestion();
  }

  async function init() {
    const container = document.getElementById(QUIZ_CONTAINER_ID);

    if (!container) {
      console.warn(
        `Nie znaleziono elementu #${QUIZ_CONTAINER_ID}.`
      );
      return;
    }

    container.replaceChildren(
      createElement("h2", "", "Quiz astronomiczny"),
      createElement("p", "quiz-info", "Wczytuję pytania z artykułów...")
    );

    try {
      const questions = await loadQuestions();
      startQuiz(container, questions);
    } catch (error) {
      console.error("Błąd quizu:", error);
      container.replaceChildren(
        createElement("h2", "", "Quiz astronomiczny"),
        createElement("p", "quiz-error", error.message)
      );
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

