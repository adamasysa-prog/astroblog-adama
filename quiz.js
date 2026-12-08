
(() => {
  "use strict";

  const QUESTIONS_PER_ROUND = 10;
  const ROOT_ID = "astro-quiz";

  const styles = `
    #astro-quiz {
      max-width: 850px;
      margin: 45px auto;
      padding: 28px;
      color: #f3f5ff;
      background: rgba(13, 23, 49, .96);
      border: 1px solid rgba(125, 165, 255, .4);
      border-radius: 18px;
      box-shadow: 0 0 30px rgba(50, 90, 180, .15);
      font-family: inherit;
    }

    #astro-quiz * { box-sizing: border-box; }

    #astro-quiz h2 {
      color: #b9d5ff;
      text-align: center;
      margin: 0 0 12px;
      font-size: 2rem;
    }

    #astro-quiz .quiz-intro {
      text-align: center;
      color: #d0dcf5;
      line-height: 1.6;
      margin-bottom: 24px;
    }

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
      width: 0;
      background: #83aaff;
      transition: width .25s;
    }

    #astro-quiz .quiz-question {
      font-size: 1.25rem;
      line-height: 1.5;
      margin: 20px 0;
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
      transition: .2s;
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
    }

    #astro-quiz .quiz-loading {
      text-align: center;
      color: #b9d5ff;
      padding: 25px 0;
    }

    @media (max-width: 600px) {
      #astro-quiz {
        padding: 18px;
        margin: 25px auto;
      }

      #astro-quiz h2 { font-size: 1.6rem; }
      #astro-quiz .quiz-question { font-size: 1.1rem; }
    }
  `;

  let questions = [];
  let round = [];
  let currentIndex = 0;
  let score = 0;
  let answered = false;

  function shuffle(items) {
    const result = [...items];

    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
  }

  function getRoot() {
    let root = document.getElementById(ROOT_ID);

    if (root) return root;

    root = document.createElement("section");
    root.id = ROOT_ID;

    const style = document.createElement("style");
    style.textContent = styles;
    document.head.appendChild(style);

    return root;
  }

  function showError(message) {
    const root = getRoot();

    root.innerHTML = `
      <h2>🌌 Quiz astronomiczny</h2>
      <p class="quiz-error">${message}</p>
    `;
  }

  function getArticleLinks() {
    return [...document.querySelectorAll("a[data-quiz-source]")]
      .map(link => link.getAttribute("href"))
      .filter(Boolean)
      .map(href => new URL(href, window.location.href))
      .filter(url => url.origin === window.location.origin);
  }

  function validateQuestion(question) {
    return (
      question &&
      typeof question.question === "string" &&
      Array.isArray(question.answers) &&
      question.answers.length === 4 &&
      question.answers.every(answer => typeof answer === "string") &&
      Number.isInteger(question.correct) &&
      question.correct >= 0 &&
      question.correct < 4 &&
      typeof question.explanation === "string"
    );
  }

  async function loadQuestions() {
    const links = getArticleLinks();

    if (!links.length) {
      throw new Error(
        "Nie znaleziono artykułów oznaczonych jako źródła quizu. Dodaj do ich linków atrybut data-quiz-source."
      );
    }

    const uniqueUrls = [...new Set(links.map(url => url.href))];

    const results = await Promise.allSettled(
      uniqueUrls.map(async url => {
        const response = await fetch(url, { cache: "no-cache" });

        if (!response.ok) {
          throw new Error("Nie udało się pobrać artykułu: " + url.pathname);
        }

        const html = await response.text();
        const doc = new DOMParser().parseFromString(html, "text/html");

        const blocks = doc.querySelectorAll("script.quiz-questions");
        const articleQuestions = [];

        blocks.forEach(block => {
          try {
            const parsed = JSON.parse(block.textContent);

            if (Array.isArray(parsed)) {
              articleQuestions.push(...parsed.filter(validateQuestion));
            }
          } catch (error) {
            console.warn("Nieprawidłowy bank pytań:", url.href, error);
          }
        });

        return articleQuestions;
      })
    );

    const loaded = results
      .filter(result => result.status === "fulfilled")
      .flatMap(result => result.value);

    questions = loaded;

    if (questions.length === 0) {
      throw new Error(
        "Nie znaleziono jeszcze pytań. Dodaj banki pytań do artykułów."
      );
    }

    return questions;
  }

  function startQuiz() {
    if (!questions.length) return;

    round = shuffle(questions).slice(
      0,
      Math.min(QUESTIONS_PER_ROUND, questions.length)
    );

    currentIndex = 0;
    score = 0;
    answered = false;

    renderQuestion();
  }

  function renderQuestion() {
    const root = getRoot();
    const question = round[currentIndex];

    answered = false;

    const shuffledAnswers = shuffle(
      question.answers.map((answer, index) => ({
        text: answer,
        correct: index === question.correct
      }))
    );

    root.innerHTML = `
      <h2>🌌 Quiz astronomiczny</h2>
      <p class="quiz-intro">
        Sprawdź swoją wiedzę o kosmosie!
        Pytania pochodzą z artykułów Astrobloga Adama.
      </p>

      <div class="quiz-progress">
        Pytanie ${currentIndex + 1} z ${round.length}
      </div>

      <div class="quiz-track">
        <div class="quiz-track-fill"
          style="width:${(currentIndex / round.length) * 100}%">
        </div>
      </div>

      <div class="quiz-question"></div>
      <div class="quiz-answers"></div>
      <div class="quiz-feedback" hidden aria-live="polite"></div>
      <button class="quiz-button" id="quiz-next" hidden>
        Następne pytanie
      </button>
    `;

    root.querySelector(".quiz-question").textContent =
      question.question;

    const answersContainer = root.querySelector(".quiz-answers");

    shuffledAnswers.forEach((answer, index) => {
      const button = document.createElement("button");

      button.type = "button";
      button.className = "quiz-answer";
      button.textContent =
        String.fromCharCode(65 + index) + ". " + answer.text;

      button.addEventListener("click", () => {
        chooseAnswer(button, answer, shuffledAnswers);
      });

      answersContainer.appendChild(button);
    });

    root.querySelector("#quiz-next").addEventListener("click", () => {
      currentIndex++;

      if (currentIndex < round.length) {
        renderQuestion();
      } else {
        renderResult();
      }
    });
  }

  function chooseAnswer(selectedButton, selectedAnswer, answers) {
    if (answered) return;

    answered = true;

    const root = getRoot();
    const buttons = root.querySelectorAll(".quiz-answer");
    const feedback = root.querySelector(".quiz-feedback");

    if (selectedAnswer.correct) {
      score++;
      selectedButton.classList.add("correct");
      feedback.textContent =
        "✅ Dobra odpowiedź! " + round[currentIndex].explanation;
    } else {
      selectedButton.classList.add("incorrect");

      buttons.forEach(button => {
        const index = [...buttons].indexOf(button);

        if (answers[index].correct) {
          button.classList.add("correct");
        }
      });

      feedback.textContent =
        "❌ To nie ta odpowiedź. " +
        round[currentIndex].explanation;
    }

    buttons.forEach(button => {
      button.disabled = true;
    });

    feedback.hidden = false;

    const nextButton = root.querySelector("#quiz-next");
    nextButton.hidden = false;

    nextButton.textContent =
      currentIndex === round.length - 1
        ? "Zobacz wynik"
        : "Następne pytanie";
  }

  function renderResult() {
    const root = getRoot();
    const percentage = Math.round((score / round.length) * 100);

    let message;

    if (percentage === 100) {
      message = "Fantastycznie! Masz świetną wiedzę astronomiczną!";
    } else if (percentage >= 70) {
      message = "Bardzo dobrze! Znasz się na astronomii!";
    } else if (percentage >= 40) {
      message = "Dobry początek! Warto przeczytać kolejne artykuły.";
    } else {
      message = "Nie przejmuj się! Każdy astronom kiedyś zaczynał.";
    }

    root.innerHTML = `
      <div class="quiz-result">
        <h2>🌌 Koniec quizu!</h2>
        <div class="quiz-score">${score}/${round.length}</div>
        <p class="quiz-message">
          ${percentage}% poprawnych odpowiedzi
        </p>
        <p class="quiz-message">${message}</p>
        <button class="quiz-button" id="quiz-restart">
          Zagraj ponownie
        </button>
      </div>
    `;

    root.querySelector("#quiz-restart").addEventListener("click", startQuiz);
  }

  async function init() {
    const root = getRoot();

    root.innerHTML = `
      <h2>🌌 Quiz astronomiczny</h2>
      <p class="quiz-loading">Ładowanie pytań z artykułów...</p>
    `;

    try {
      await loadQuestions();

      root.innerHTML = `
        <h2>🌌 Quiz astronomiczny</h2>
        <p class="quiz-intro">
          Pytania z artykułów Astrobloga Adama.
          W każdej rundzie czeka na Ciebie ${Math.min(
            QUESTIONS_PER_ROUND,
            questions.length
          )} pytań.
        </p>
        <p class="quiz-intro">
          Dostępna pula: ${questions.length} pytań.
        </p>
        <button class="quiz-button" id="quiz-start">
          Rozpocznij quiz
        </button>
      `;

      root.querySelector("#quiz-start").addEventListener("click", startQuiz);
    } catch (error) {
      console.error("Quiz astronomiczny:", error);
      showError(error.message);
    }
  }

  function boot() {
    const root = getRoot();

    // Jeśli na stronie istnieje już przygotowana sekcja,
    // quiz zostanie wyświetlony właśnie w niej.
    const existing = document.getElementById(ROOT_ID);

    if (!existing) {
      const host = document.querySelector("main") || document.body;
      host.appendChild(root);
    }

    init();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
