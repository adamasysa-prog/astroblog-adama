(() => {
  "use strict";

  const QUESTION_COUNT = 10;
  const SOURCE_LINK_SELECTOR = "a[data-quiz-source]";
  const BANK_SELECTOR = "script.quiz-questions[type='application/json']";

  const STYLE_ID = "astro-quiz-styles";
  const ROOT_ID = "astro-quiz";

  // DODATKOWE PYTANIA ASTRONOMICZNE
  // Są dodawane do puli razem z pytaniami z artykułów.

  const EXTRA_QUESTIONS = [
    {
      question: "Która planeta jest największa w Układzie Słonecznym?",
      answers: ["Saturn", "Jowisz", "Neptun", "Uran"],
      correct: 1,
      explanation: "Jowisz jest największą planetą Układu Słonecznego."
    },
    {
      question: "Jak nazywa się najbliższa Ziemi gwiazda?",
      answers: ["Syriusz", "Proxima Centauri", "Słońce", "Wega"],
      correct: 2,
      explanation: "Słońce jest gwiazdą znajdującą się najbliżej Ziemi."
    },
    {
      question: "Która planeta jest nazywana Czerwoną Planetą?",
      answers: ["Wenus", "Mars", "Merkury", "Saturn"],
      correct: 1,
      explanation: "Mars zawdzięcza swoją nazwę charakterystycznemu czerwonawemu wyglądowi."
    },
    {
      question: "Jak nazywa się galaktyka, w której znajduje się Układ Słoneczny?",
      answers: ["Andromeda", "Droga Mleczna", "Trójkąt", "Sombrero"],
      correct: 1,
      explanation: "Układ Słoneczny znajduje się w galaktyce Droga Mleczna."
    },
    {
      question: "Co jest naturalnym satelitą Ziemi?",
      answers: ["Europa", "Tytan", "Księżyc", "Fobos"],
      correct: 2,
      explanation: "Księżyc jest jedynym naturalnym satelitą Ziemi."
    },
    {
      question: "Która planeta znajduje się najbliżej Słońca?",
      answers: ["Wenus", "Ziemia", "Mars", "Merkury"],
      correct: 3,
      explanation: "Merkury jest pierwszą planetą od Słońca."
    },
    {
      question: "Jak nazywa się teleskop kosmiczny wystrzelony w 2021 roku?",
      answers: [
        "Hubble",
        "James Webb",
        "Kepler",
        "Spitzer"
      ],
      correct: 1,
      explanation: "Kosmiczny Teleskop Jamesa Webba został wystrzelony w grudniu 2021 roku."
    },
    {
      question: "Co znajduje się w centrum Układu Słonecznego?",
      answers: ["Ziemia", "Jowisz", "Słońce", "Księżyc"],
      correct: 2,
      explanation: "Słońce znajduje się w centrum Układu Słonecznego, a planety krążą wokół niego."
    },
    {
      question: "Jak nazywa się zjawisko, podczas którego Księżyc zasłania Słońce?",
      answers: [
        "Zaćmienie Księżyca",
        "Zaćmienie Słońca",
        "Przesilenie",
        "Równonoc"
      ],
      correct: 1,
      explanation: "Zaćmienie Słońca występuje, gdy Księżyc znajdzie się między Ziemią a Słońcem."
    },
    {
      question: "Która planeta słynie z wyraźnego systemu pierścieni?",
      answers: ["Mars", "Wenus", "Saturn", "Merkury"],
      correct: 2,
      explanation: "Saturn jest szczególnie znany ze swojego rozbudowanego systemu pierścieni."
    }
  ];

  function installStyles() {
    if (document.getElementById(STYLE_ID)) return;

    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      #${ROOT_ID} {
        background: linear-gradient(145deg, #10243d, #0b192c);
        color: #e5efff;
        border: 1px solid #3475a8;
        border-radius: 18px;
        padding: 28px;
        margin: 35px auto;
        max-width: 900px;
        box-shadow: 0 12px 35px rgba(0,0,0,.25);
      }

      #${ROOT_ID} h2,
      #${ROOT_ID} h3 {
        color: #80c4ff;
        line-height: 1.4;
      }

      #${ROOT_ID} .quiz-intro {
        color: #bfd4ec;
      }

      #${ROOT_ID} .quiz-progress {
        height: 9px;
        background: #263d58;
        border-radius: 20px;
        overflow: hidden;
        margin: 18px 0;
      }

      #${ROOT_ID} .quiz-progress-bar {
        height: 100%;
        width: 0;
        background: #42a5f5;
        transition: width .25s ease;
      }

      #${ROOT_ID} .quiz-counter {
        color: #a9bfd8;
        font-size: 14px;
      }

      #${ROOT_ID} .quiz-question {
        font-size: 21px;
        font-weight: bold;
        margin: 22px 0;
        line-height: 1.5;
      }

      #${ROOT_ID} .quiz-answers {
        display: grid;
        gap: 12px;
      }

      #${ROOT_ID} .quiz-answer {
        width: 100%;
        text-align: left;
        padding: 14px 17px;
        border: 1px solid #496d91;
        border-radius: 10px;
        background: #172d48;
        color: #e5efff;
        font: inherit;
        cursor: pointer;
        transition: background .2s, border-color .2s;
      }

      #${ROOT_ID} .quiz-answer:hover:not(:disabled) {
        background: #203e60;
        border-color: #80c4ff;
      }

      #${ROOT_ID} .quiz-answer:focus-visible,
      #${ROOT_ID} button:focus-visible {
        outline: 3px solid #80c4ff;
        outline-offset: 3px;
      }

      #${ROOT_ID} .quiz-answer:disabled {
        cursor: default;
        opacity: 1;
      }

      #${ROOT_ID} .quiz-answer.correct {
        background: #174b3a;
        border-color: #4bc995;
      }

      #${ROOT_ID} .quiz-answer.incorrect {
        background: #552c36;
        border-color: #e17c8c;
      }

      #${ROOT_ID} .quiz-feedback {
        margin-top: 18px;
        padding: 16px;
        border-radius: 10px;
        background: #172d48;
        line-height: 1.6;
      }

      #${ROOT_ID} .quiz-feedback[hidden] {
        display: none;
      }

      #${ROOT_ID} .quiz-feedback strong {
        display: block;
        margin-bottom: 5px;
      }

      #${ROOT_ID} .quiz-primary {
        display: inline-block;
        margin-top: 20px;
        padding: 12px 22px;
        background: #2580cc;
        color: white;
        border: 0;
        border-radius: 9px;
        font: inherit;
        font-weight: bold;
        cursor: pointer;
      }

      #${ROOT_ID} .quiz-primary:hover {
        background: #3698e5;
      }

      #${ROOT_ID} .quiz-result {
        text-align: center;
        padding: 15px 0;
      }

      #${ROOT_ID} .quiz-score {
        font-size: 38px;
        font-weight: bold;
        color: #80c4ff;
        margin: 12px 0;
      }

      #${ROOT_ID} .quiz-error {
        color: #ffb8c2;
        background: #452b37;
        padding: 15px;
        border-radius: 10px;
      }

      @media(max-width:600px) {
        #${ROOT_ID} {
          padding: 19px;
          margin: 22px 10px;
        }

        #${ROOT_ID} .quiz-question {
          font-size: 18px;
        }
      }
    `;

    document.head.appendChild(style);
  }

  function getRoot() {
    let root = document.getElementById(ROOT_ID);

    if (!root) {
      root = document.createElement("section");
      root.id = ROOT_ID;
      root.setAttribute("aria-labelledby", "astro-quiz-title");

      const main = document.querySelector("main");

      if (main) {
        main.appendChild(root);
      } else {
        document.body.appendChild(root);
      }
    }

    return root;
  }

  function shuffle(items) {
    const result = items.slice();

    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
  }

  function normalizeQuestion(question) {
    if (!question || typeof question !== "object") return null;

    if (typeof question.question !== "string") return null;

    if (!Array.isArray(question.answers) || question.answers.length < 2) {
      return null;
    }

    if (!question.answers.every(answer => typeof answer === "string")) {
      return null;
    }

    if (
      !Number.isInteger(question.correct) ||
      question.correct < 0 ||
      question.correct >= question.answers.length
    ) {
      return null;
    }

    const answers = question.answers.map((text, index) => ({
      text,
      correct: index === question.correct
    }));

    return {
      question: question.question,
      answers: shuffle(answers),
      explanation:
        typeof question.explanation === "string"
          ? question.explanation
          : ""
    };
  }

  async function loadQuestions() {
    const links = Array.from(
      document.querySelectorAll(SOURCE_LINK_SELECTOR)
    );

    if (links.length === 0) {
      throw new Error(
        "Nie znaleziono artykułów będących źródłem pytań. Sprawdź oznaczenia data-quiz-source w index.html."
      );
    }

    const urls = [
      ...new Set(
        links.map(link =>
          new URL(link.getAttribute("href"), document.baseURI).href
        )
      )
    ];

    const results = await Promise.allSettled(
      urls.map(async url => {
        const response = await fetch(url);

        if (!response.ok) {
          throw new Error("Nie udało się pobrać: " + url);
        }

        const html = await response.text();
        const parsed = new DOMParser().parseFromString(html, "text/html");
        const bank = parsed.querySelector(BANK_SELECTOR);

        if (!bank) {
          throw new Error("Brak banku pytań w artykule: " + url);
        }

        const data = JSON.parse(bank.textContent);

        if (!Array.isArray(data)) {
          throw new Error("Nieprawidłowy bank pytań w artykule: " + url);
        }

        return data;
      })
    );

    // Najpierw dodajemy nowe pytania zapisane w tym pliku.
    // Następnie dokładamy pytania pobrane z artykułów.

    const banks = EXTRA_QUESTIONS.slice();
    const errors = [];

    results.forEach((result, index) => {
      if (result.status === "fulfilled") {
        banks.push(...result.value);
      } else {
        errors.push(result.reason);
        console.error("Błąd źródła quizu:", urls[index], result.reason);
      }
    });

    const questions = banks
      .map(normalizeQuestion)
      .filter(Boolean);

    if (questions.length === 0) {
      throw new Error(
        "Nie udało się załadować żadnych prawidłowych pytań. Sprawdź banki quizu w artykułach."
      );
    }

    if (errors.length > 0) {
      console.warn(
        "Niektóre artykuły nie zostały wczytane. Quiz działa z dostępnymi pytaniami."
      );
    }

    return {
      questions,
      warning: errors.length > 0
    };
  }

  function startQuiz(root, questions, warning) {
    const selected = shuffle(questions).slice(
      0,
      Math.min(QUESTION_COUNT, questions.length)
    );

    let currentIndex = 0;
    let score = 0;
    let answered = false;

    function renderQuestion() {
      const question = selected[currentIndex];
      answered = false;

      const progress = (currentIndex / selected.length) * 100;

      root.innerHTML = `
        <h2 id="astro-quiz-title">🌌 Wielki quiz astronomiczny</h2>
        <p class="quiz-intro">
          Sprawdź swoją wiedzę o kosmosie, teleskopach, Betelgezie i komecie Halleya!
        </p>
        ${warning ? '<p class="quiz-counter">Uwaga: nie udało się pobrać pytań ze wszystkich artykułów.</p>' : ""}
        <div class="quiz-progress" aria-label="Postęp quizu">
          <div class="quiz-progress-bar" style="width:${progress}%"></div>
        </div>
        <p class="quiz-counter">
          Pytanie ${currentIndex + 1} z ${selected.length}
        </p>
        <div class="quiz-question"></div>
        <div class="quiz-answers"></div>
        <div class="quiz-feedback" hidden aria-live="polite"></div>
        <button class="quiz-primary quiz-next" type="button" hidden>
          ${currentIndex === selected.length - 1 ? "Zobacz wynik" : "Następne pytanie"}
        </button>
      `;

      root.querySelector(".quiz-question").textContent = question.question;

      const answersContainer = root.querySelector(".quiz-answers");

      question.answers.forEach((answer, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "quiz-answer";
        button.textContent = answer.text;

        button.addEventListener("click", () => {
          if (answered) return;
          answered = true;

          const buttons = Array.from(
            answersContainer.querySelectorAll(".quiz-answer")
          );

          buttons.forEach((item, buttonIndex) => {
            item.disabled = true;

            if (question.answers[buttonIndex].correct) {
              item.classList.add("correct");
            } else if (buttonIndex === index) {
              item.classList.add("incorrect");
            }
          });

          const correct = answer.correct;

          if (correct) score++;

          const feedback = root.querySelector(".quiz-feedback");
          feedback.hidden = false;

          const heading = document.createElement("strong");
          heading.textContent = correct
            ? "✓ Dobra odpowiedź!"
            : "✗ Tym razem niepoprawnie.";

          const explanation = document.createElement("p");
          explanation.textContent = question.explanation;

          feedback.append(heading, explanation);

          root.querySelector(".quiz-next").hidden = false;
        });

        answersContainer.appendChild(button);
      });

      root.querySelector(".quiz-next").addEventListener("click", () => {
        currentIndex++;

        if (currentIndex < selected.length) {
          renderQuestion();
        } else {
          renderResult();
        }
      });
    }

    function renderResult() {
      const percentage = Math.round((score / selected.length) * 100);

      let message;

      if (percentage === 100) {
        message = "Fantastycznie! Znasz się na astronomii!";
      } else if (percentage >= 70) {
        message = "Świetny wynik! Masz dużą wiedzę o kosmosie.";
      } else if (percentage >= 40) {
        message = "Dobry początek! Warto jeszcze poczytać artykuły.";
      } else {
        message = "Nie przejmuj się! Każdy quiz to okazja do nauki.";
      }

      root.innerHTML = `
        <div class="quiz-result">
          <h2 id="astro-quiz-title">🏆 Koniec quizu!</h2>
          <div class="quiz-score">${score} / ${selected.length}</div>
          <p>${percentage}% poprawnych odpowiedzi</p>
          <h3 class="quiz-message"></h3>
          <p class="quiz-intro">Dziękujemy za udział w Wielkim Quizie Astronomicznym!</p>
          <button class="quiz-primary quiz-restart" type="button">
            Zagraj ponownie
          </button>
        </div>
      `;

      root.querySelector(".quiz-message").textContent = message;

      root.querySelector(".quiz-restart").addEventListener("click", () => {
        startQuiz(root, questions, warning);
      });
    }

    renderQuestion();
  }

  async function init() {
    installStyles();

    const root = getRoot();

    root.innerHTML = `
      <h2 id="astro-quiz-title">🌌 Wielki quiz astronomiczny</h2>
      <p class="quiz-intro">Przygotowujemy pytania z artykułów Astrobloga...</p>
    `;

    try {
      const result = await loadQuestions();
      startQuiz(root, result.questions, result.warning);
    } catch (error) {
      console.error("Nie udało się uruchomić quizu:", error);

      root.innerHTML = `
        <h2 id="astro-quiz-title">🌌 Wielki quiz astronomiczny</h2>
        <p class="quiz-error"></p>
        <p>Sprawdź, czy artykuły i ich banki pytań są dostępne na stronie.</p>
      `;

      root.querySelector(".quiz-error").textContent =
        error.message || "Wystąpił nieznany błąd podczas uruchamiania quizu.";
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
