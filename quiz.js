(() => {
  "use strict";

  const QUESTION_COUNT = 10;
  const SOURCE_LINK_SELECTOR = "a[data-quiz-source]";
  const BANK_SELECTOR = "script.quiz-questions[type='application/json']";

  const STYLE_ID = "astro-quiz-styles";
  const ROOT_ID = "astro-quiz";

  // PYTANIA NA PODSTAWIE ARTYKUŁÓW ASTROBLOGU ADAMA

  const EXTRA_QUESTIONS = [
    // BETELGEZA

    {
      question: "Do jakiego rodzaju gwiazd należy Betelgeza?",
      answers: [
        "Do czerwonych nadolbrzymów",
        "Do białych karłów",
        "Do gwiazd neutronowych",
        "Do niebieskich karłów"
      ],
      correct: 0,
      explanation: "Betelgeza jest czerwonym nadolbrzymem znajdującym się w gwiazdozbiorze Oriona."
    },
    {
      question: "W jakim gwiazdozbiorze znajduje się Betelgeza?",
      answers: [
        "W Wielkim Psie",
        "W Orionie",
        "W Byku",
        "W Bliźniętach"
      ],
      correct: 1,
      explanation: "Betelgeza jest jedną z najbardziej charakterystycznych gwiazd gwiazdozbioru Oriona."
    },
    {
      question: "Co było jednym z ważnych powodów pociemnienia Betelgezy w latach 2019–2020?",
      answers: [
        "Zasłonięcie jej światła przez obłok pyłu",
        "Zniknięcie gwiazdy za Księżycem",
        "Zmiana jej orbity",
        "Wybuch supernowej"
      ],
      correct: 0,
      explanation: "Jednym z powodów pociemnienia Betelgezy było powstanie obłoku pyłu, który częściowo przesłonił jej światło."
    },
    {
      question: "Jak według astronomów zakończy życie Betelgeza?",
      answers: [
        "Jako planeta",
        "Jako czerwony karzeł",
        "Jako supernowa",
        "Jako kometa"
      ],
      correct: 2,
      explanation: "Betelgeza jest masywną gwiazdą, która w przyszłości zakończy życie jako supernowa."
    },

    // TELESKOPY DLA POCZĄTKUJĄCYCH

    {
      question: "Co oznacza apertura teleskopu?",
      answers: [
        "Długość statywu",
        "Średnicę soczewki lub zwierciadła",
        "Maksymalną odległość obserwacji",
        "Ciężar teleskopu"
      ],
      correct: 1,
      explanation: "Apertura to średnica głównego elementu optycznego teleskopu. Ma duże znaczenie dla ilości zbieranego światła."
    },
    {
      question: "Jak działa teleskop typu refraktor?",
      answers: [
        "Wykorzystuje soczewki",
        "Wykorzystuje wyłącznie lustra",
        "Wykorzystuje fale radiowe",
        "Wykorzystuje kamery zamiast optyki"
      ],
      correct: 0,
      explanation: "Refraktor to teleskop, który wykorzystuje soczewki do zbierania i ogniskowania światła."
    },
    {
      question: "Czym wyróżnia się teleskop Newtona?",
      answers: [
        "Wykorzystuje lustra zamiast głównej soczewki",
        "Nie posiada żadnej optyki",
        "Działa tylko w dzień",
        "Nie wymaga montażu"
      ],
      correct: 0,
      explanation: "Teleskop Newtona jest reflektorem, który wykorzystuje układ zwierciadeł do zbierania i kierowania światła."
    },
    {
      question: "Co można zobaczyć przez teleskop na Jowiszu?",
      answers: [
        "Kontynenty i oceany",
        "Cztery najjaśniejsze księżyce galileuszowe",
        "Pierścienie podobne do pierścieni Saturna",
        "Powierzchnię planety z kraterami"
      ],
      correct: 1,
      explanation: "Przez teleskop można obserwować cztery największe księżyce Jowisza: Io, Europę, Ganimedesa i Kallisto."
    },

    // KOMETA HALLEYA

    {
      question: "Co zauważył Edmond Halley, analizując komety obserwowane w latach 1531, 1607 i 1682?",
      answers: [
        "Że prawdopodobnie był to ten sam obiekt",
        "Że wszystkie pochodziły z Marsa",
        "Że były księżycami Jowisza",
        "Że poruszały się po liniach prostych"
      ],
      correct: 0,
      explanation: "Edmond Halley zauważył podobieństwa orbit tych komet i przewidział ich ponowny powrót."
    },
    {
      question: "Ile wynosi przeciętny okres obiegu komety Halleya?",
      answers: [
        "Około 12 lat",
        "Około 50 lat",
        "Około 76 lat",
        "Około 150 lat"
      ],
      correct: 2,
      explanation: "Kometa Halleya powraca w okolice Słońca średnio co około 76 lat."
    },
    {
      question: "Która sonda przeleciała w pobliżu komety Halleya w 1986 roku?",
      answers: [
        "Voyager 1",
        "Giotto",
        "Juno",
        "Cassini"
      ],
      correct: 1,
      explanation: "Europejska sonda Giotto przeprowadziła bliskie obserwacje komety Halleya w 1986 roku."
    },
    {
      question: "Za jakie dwa roje meteorów odpowiada pył pozostawiony przez kometę Halleya?",
      answers: [
        "Geminidy i Perseidy",
        "Leonidy i Geminidy",
        "Eta Akwarydy i Orionidy",
        "Perseidy i Leonidy"
      ],
      correct: 2,
      explanation: "Z kometą Halleya związane są roje meteorów Eta Akwarydy i Orionidy."
    },

    // GEMINIDY 2026

    {
      question: "Z jakim obiektem związane jest pochodzenie Geminidów?",
      answers: [
        "Z kometą Halleya",
        "Z planetoidą 3200 Phaethon",
        "Z planetą Mars",
        "Z Księżycem"
      ],
      correct: 1,
      explanation: "Geminidy są związane z obiektem 3200 Phaethon, który jest planetoidą o nietypowych właściwościach."
    },
    {
      question: "W jakim gwiazdozbiorze znajduje się radiant Geminidów?",
      answers: [
        "W Orionie",
        "W Byku",
        "W Bliźniętach",
        "W Wielkim Psie"
      ],
      correct: 2,
      explanation: "Radiant Geminidów, czyli punkt, z którego pozornie nadlatują meteory, znajduje się w gwiazdozbiorze Bliźniąt."
    },
    {
      question: "Kiedy przypada maksimum Geminidów w 2026 roku?",
      answers: [
        "W nocy z 13 na 14 grudnia",
        "W nocy z 20 na 21 stycznia",
        "W nocy z 5 na 6 listopada",
        "W nocy z 1 na 2 sierpnia"
      ],
      correct: 0,
      explanation: "Maksimum aktywności Geminidów przypada w grudniu, w nocy z 13 na 14 grudnia 2026 roku."
    },
    {
      question: "Czy do obserwacji Geminidów potrzebny jest teleskop?",
      answers: [
        "Tak, zawsze",
        "Tak, ale tylko duży",
        "Nie, wystarczą oczy",
        "Potrzebny jest wyłącznie radioteleskop"
      ],
      correct: 2,
      explanation: "Geminidy najlepiej obserwować gołym okiem, ponieważ meteory mogą pojawiać się w różnych częściach nieba."
    },

    // TELESKOP NANCY GRACE ROMAN

    {
      question: "Kim była Nancy Grace Roman?",
      answers: [
        "Amerykańską astronomką",
        "Pierwszą osobą na Marsie",
        "Projektantką sondy Giotto",
        "Odkrywczynią komety Halleya"
      ],
      correct: 0,
      explanation: "Nancy Grace Roman była amerykańską astronomką i jedną z osób, które odegrały ważną rolę w rozwoju programu kosmicznych teleskopów NASA."
    },
    {
      question: "Jaka jest średnica głównego zwierciadła teleskopu Roman?",
      answers: [
        "1 metr",
        "2,4 metra",
        "5 metrów",
        "10 metrów"
      ],
      correct: 1,
      explanation: "Główne zwierciadło teleskopu Nancy Grace Roman ma średnicę 2,4 metra."
    },
    {
      question: "Co wyróżnia kamerę teleskopu Roman?",
      answers: [
        "Bardzo szerokie pole widzenia",
        "Możliwość obserwowania tylko jednej gwiazdy",
        "Działanie wyłącznie w świetle widzialnym",
        "Możliwość lądowania na planetach"
      ],
      correct: 0,
      explanation: "Teleskop Roman będzie mógł obserwować bardzo duże obszary nieba dzięki szerokiemu polu widzenia."
    },
    {
      question: "Jaką metodę Roman będzie wykorzystywał do poszukiwania części egzoplanet?",
      answers: [
        "Mikrosoczewkowanie grawitacyjne",
        "Wykrywanie fal dźwiękowych",
        "Pomiar temperatury oceanów",
        "Obserwowanie trzęsień ziemi"
      ],
      correct: 0,
      explanation: "Jedną z metod wykorzystywanych przez teleskop Roman będzie mikrosoczewkowanie grawitacyjne."
    },
    {
      question: "Co oznacza ciemna energia według artykułu?",
      answers: [
        "Zjawisko związane z przyspieszającym rozszerzaniem się Wszechświata",
        "Materię znajdującą się wyłącznie w czarnych dziurach",
        "Światło niewidoczne dla ludzkiego oka",
        "Pył znajdujący się między planetami"
      ],
      correct: 0,
      explanation: "Ciemna energia to nazwa zjawiska lub składnika Wszechświata, z którym wiąże się obserwowane przyspieszanie jego ekspansji."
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

  // WCZYTYWANIE PYTAŃ
  // Pytania pobierane są z artykułów oznaczonych data-quiz-source.
  // W razie problemu z pobraniem artykułu quiz korzysta z pytań zapasowych.

  async function loadQuestions() {
    const banks = EXTRA_QUESTIONS.slice();

    const errors = [];

    // Bank pytań umieszczony bezpośrednio na stronie quizu.
    const localBanks = Array.from(
      document.querySelectorAll(BANK_SELECTOR)
    );

    localBanks.forEach(bank => {
      try {
        const data = JSON.parse(bank.textContent);

        if (Array.isArray(data)) {
          banks.push(...data);
        }
      } catch (error) {
        console.error("Błąd lokalnego banku pytań:", error);
        errors.push(error);
      }
    });

    // Linki do artykułów.
    const links = Array.from(
      document.querySelectorAll(SOURCE_LINK_SELECTOR)
    );

    const urls = [
      ...new Set(
        links
          .map(link => link.getAttribute("href"))
          .filter(Boolean)
          .map(href => {
            try {
              return new URL(href, document.baseURI).href;
            } catch (error) {
              console.warn("Nieprawidłowy adres artykułu:", href);
              return null;
            }
          })
          .filter(Boolean)
      )
    ];

    // Pobieranie banków z artykułów.
    if (urls.length > 0) {
      const results = await Promise.allSettled(
        urls.map(async url => {
          const response = await fetch(url);

          if (!response.ok) {
            throw new Error("Nie udało się pobrać: " + url);
          }

          const html = await response.text();

          const parsed = new DOMParser().parseFromString(
            html,
            "text/html"
          );

          const articleBanks = Array.from(
            parsed.querySelectorAll(BANK_SELECTOR)
          );

          if (articleBanks.length === 0) {
            throw new Error("Brak banku pytań w artykule: " + url);
          }

          const articleQuestions = [];

          articleBanks.forEach(bank => {
            const data = JSON.parse(bank.textContent);

            if (Array.isArray(data)) {
              articleQuestions.push(...data);
            }
          });

          return articleQuestions;
        })
      );

      results.forEach((result, index) => {
        if (result.status === "fulfilled") {
          banks.push(...result.value);
        } else {
          errors.push(result.reason);

          console.error(
            "Nie udało się wczytać artykułu:",
            urls[index],
            result.reason
          );
        }
      });
    }

    // Sprawdzanie pytań i usuwanie duplikatów.
    const seen = new Set();

    const questions = banks
      .map(normalizeQuestion)
      .filter(Boolean)
      .filter(question => {
        const key = question.question.trim().toLowerCase();

        if (seen.has(key)) return false;

        seen.add(key);
        return true;
      });

    if (questions.length === 0) {
      throw new Error("Nie znaleziono żadnych prawidłowych pytań.");
    }

    console.log(
      "Liczba dostępnych pytań w quizie:",
      questions.length
    );

    return {
      questions,
      warning: errors.length > 0
    };
  }

  function startQuiz(
    root,
    questions,
    warning,
    previousQuestions = new Set()
  ) {
    const questionCount = Math.min(
      QUESTION_COUNT,
      questions.length
    );

    // Najpierw wybieramy pytania, których nie było w poprzedniej rundzie.
    let availableQuestions = questions.filter(
      question => !previousQuestions.has(question.question)
    );

    // Jeżeli zabraknie pytań, zaczynamy ponownie korzystać z całej puli.
    if (availableQuestions.length < questionCount) {
      availableQuestions = questions;
    }

    const selected = shuffle(availableQuestions).slice(
      0,
      questionCount
    );

    const usedQuestions = new Set([
      ...previousQuestions,
      ...selected.map(question => question.question)
    ]);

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
          Sprawdź swoją wiedzę o artykułach Astrobloga,
          odkryciach i astronomii!
        </p>

        ${
          warning
            ? '<p class="quiz-counter">Niektóre artykuły nie zostały pobrane. Quiz działa z pozostałymi pytaniami.</p>'
            : ""
        }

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
          ${
            currentIndex === selected.length - 1
              ? "Zobacz wynik"
              : "Następne pytanie"
          }
        </button>
      `;

      root.querySelector(".quiz-question").textContent =
        question.question;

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

          if (correct) {
            score++;
          }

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
      const percentage = Math.round(
        (score / selected.length) * 100
      );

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

          <div class="quiz-score">
            ${score} / ${selected.length}
          </div>

          <p>${percentage}% poprawnych odpowiedzi</p>

          <h3 class="quiz-message"></h3>

          <p class="quiz-intro">
            Dziękujemy za udział w Wielkim Quizie Astronomicznym!
          </p>

          <button class="quiz-primary quiz-restart" type="button">
            Zagraj ponownie
          </button>
        </div>
      `;

      root.querySelector(".quiz-message").textContent = message;

      root.querySelector(".quiz-restart").addEventListener("click", () => {
        startQuiz(
          root,
          questions,
          warning,
          usedQuestions
        );
      });
    }

    renderQuestion();
  }

  async function init() {
    installStyles();

    const root = getRoot();

    root.innerHTML = `
      <h2 id="astro-quiz-title">🌌 Wielki quiz astronomiczny</h2>

      <p class="quiz-intro">
        Przygotowujemy pytania z artykułów Astrobloga...
      </p>
    `;

    try {
      const result = await loadQuestions();

      startQuiz(
        root,
        result.questions,
        result.warning
      );
    } catch (error) {
      console.error(
        "Nie udało się uruchomić quizu:",
        error
      );

      root.innerHTML = `
        <h2 id="astro-quiz-title">🌌 Wielki quiz astronomiczny</h2>

        <p class="quiz-error"></p>

        <p>
          Sprawdź, czy kod quizu został poprawnie umieszczony na stronie.
        </p>
      `;

      root.querySelector(".quiz-error").textContent =
        error.message ||
        "Wystąpił nieznany błąd podczas uruchamiania quizu.";
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      init,
      { once: true }
    );
  } else {
    init();
  }
})();
