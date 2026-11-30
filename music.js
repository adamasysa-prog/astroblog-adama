/*
  Kosmiczna muzyka w tle — ASTROBLOG ADAMA
  Muzyka nie jest plikiem: przeglądarka sama ją "gra" na żywo (Web Audio API),
  więc nie ma problemu z prawami autorskimi i nic nie trzeba pobierać.

  - Przycisk 🎵 w prawym dolnym rogu włącza / wyłącza muzykę.
  - Przeglądarki nie pozwalają stronie samej włączyć dźwięku,
    dlatego muzyka startuje dopiero po kliknięciu.
  - Strona pamięta wybór: jeśli muzyka była włączona, na kolejnej stronie
    bloga zagra po pierwszym kliknięciu gdziekolwiek.

  Do zabawy: GLOSNOSC (0–1) i AKORDY (nazwy dźwięków) poniżej.
*/
(function () {
  const GLOSNOSC = 0.18;
  const AKORDY = [
    ["A2", "E3", "B3", "C4", "G4"],
    ["F2", "C3", "G3", "A3", "E4"],
    ["C3", "G3", "D4", "E4", "B4"],
    ["G2", "D3", "A3", "B3", "F#4"]
  ];
  const CZAS_AKORDU = 12; // sekundy
  const PAMIEC = "astroblog-muzyka";

  const NUTY = { C: 0, "C#": 1, D: 2, "D#": 3, E: 4, F: 5, "F#": 6, G: 7, "G#": 8, A: 9, "A#": 10, B: 11 };
  function hz(nazwa) {
    const m = nazwa.match(/^([A-G]#?)(\d)$/);
    const nr = NUTY[m[1]] + (Number(m[2]) + 1) * 12;
    return 440 * Math.pow(2, (nr - 69) / 12);
  }

  let ctx = null, master = null, filtr = null, echo = null;
  let gra = false, timerAkord = null, timerIskra = null, ktoryAkord = 0;
  let glosy = [];

  function pamietaj(v) { try { localStorage.setItem(PAMIEC, v); } catch (e) {} }
  function czyWlaczona() { try { return localStorage.getItem(PAMIEC) === "on"; } catch (e) { return false; } }

  function zbudujDzwiek() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0;

    // ciepły filtr, który powoli "oddycha"
    filtr = ctx.createBiquadFilter();
    filtr.type = "lowpass";
    filtr.frequency.value = 900;
    filtr.Q.value = 2;
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.05;
    lfoGain.gain.value = 500;
    lfo.connect(lfoGain).connect(filtr.frequency);
    lfo.start();

    // kosmiczne echo
    echo = ctx.createDelay(2);
    echo.delayTime.value = 0.6;
    const echoPowrot = ctx.createGain();
    echoPowrot.gain.value = 0.45;
    const echoFiltr = ctx.createBiquadFilter();
    echoFiltr.type = "lowpass";
    echoFiltr.frequency.value = 2500;
    echo.connect(echoFiltr).connect(echoPowrot).connect(echo);
    echoFiltr.connect(master);

    filtr.connect(master);
    filtr.connect(echo);
    master.connect(ctx.destination);
  }

  function zagrajAkord() {
    const teraz = ctx.currentTime;
    // stare dźwięki powoli gasną
    glosy.forEach(g => {
      g.gain.gain.cancelScheduledValues(teraz);
      g.gain.gain.setValueAtTime(g.gain.gain.value, teraz);
      g.gain.gain.linearRampToValueAtTime(0, teraz + 6);
      g.osc.forEach(o => o.stop(teraz + 6.1));
    });
    glosy = [];

    AKORDY[ktoryAkord].forEach((nuta, i) => {
      const gain = ctx.createGain();
      gain.gain.value = 0;
      gain.gain.linearRampToValueAtTime(0.12 / (1 + i * 0.3), teraz + 5);
      const osc = [-6, 6].map(rozstrojenie => {
        const o = ctx.createOscillator();
        o.type = i === 0 ? "sine" : "triangle";
        o.frequency.value = hz(nuta);
        o.detune.value = rozstrojenie;
        o.connect(gain);
        o.start(teraz);
        return o;
      });
      gain.connect(filtr);
      glosy.push({ gain, osc });
    });
    ktoryAkord = (ktoryAkord + 1) % AKORDY.length;
  }

  // pojedyncze "iskierki" — wysokie, ciche dźwięki jak migające gwiazdy
  function iskra() {
    if (!gra) return;
    const akord = AKORDY[(ktoryAkord + AKORDY.length - 1) % AKORDY.length];
    const nuta = akord[Math.floor(Math.random() * akord.length)];
    const teraz = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sine";
    o.frequency.value = hz(nuta) * (Math.random() < 0.5 ? 4 : 8);
    g.gain.setValueAtTime(0, teraz);
    g.gain.linearRampToValueAtTime(0.05, teraz + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, teraz + 2.5);
    o.connect(g);
    g.connect(echo);
    g.connect(master);
    o.start(teraz);
    o.stop(teraz + 2.6);
    timerIskra = setTimeout(iskra, 1500 + Math.random() * 4000);
  }

  function start() {
    if (gra) return;
    if (!ctx) zbudujDzwiek();
    ctx.resume();
    gra = true;
    const teraz = ctx.currentTime;
    master.gain.cancelScheduledValues(teraz);
    master.gain.setValueAtTime(master.gain.value, teraz);
    master.gain.linearRampToValueAtTime(GLOSNOSC, teraz + 3);
    zagrajAkord();
    timerAkord = setInterval(zagrajAkord, CZAS_AKORDU * 1000);
    timerIskra = setTimeout(iskra, 2000);
    pamietaj("on");
    odswiezPrzycisk();
  }

  function stop() {
    if (!gra) return;
    gra = false;
    clearInterval(timerAkord);
    clearTimeout(timerIskra);
    const teraz = ctx.currentTime;
    master.gain.cancelScheduledValues(teraz);
    master.gain.setValueAtTime(master.gain.value, teraz);
    master.gain.linearRampToValueAtTime(0, teraz + 1.5);
    setTimeout(() => { if (!gra) ctx.suspend(); }, 1600);
    pamietaj("off");
    odswiezPrzycisk();
  }

  // przycisk
  const styl = document.createElement("style");
  styl.textContent =
    "#muzyka-btn{position:fixed;right:18px;bottom:18px;z-index:1000;width:52px;height:52px;" +
    "border-radius:50%;border:2px solid #75bdff;background:#102b4c;color:#eaf3ff;font-size:24px;" +
    "cursor:pointer;box-shadow:0 0 14px rgba(117,189,255,.35);transition:transform .2s,box-shadow .2s}" +
    "#muzyka-btn:hover{transform:scale(1.08)}" +
    "#muzyka-btn.gra{box-shadow:0 0 22px rgba(255,210,122,.7);border-color:#ffd27a;animation:muzyka-puls 3s ease-in-out infinite}" +
    "@keyframes muzyka-puls{50%{box-shadow:0 0 30px rgba(255,210,122,.9)}}" +
    "@media (prefers-reduced-motion:reduce){#muzyka-btn.gra{animation:none}}";
  document.head.appendChild(styl);

  const btn = document.createElement("button");
  btn.id = "muzyka-btn";
  btn.type = "button";
  btn.addEventListener("click", e => { e.stopPropagation(); gra ? stop() : start(); });
  document.body.appendChild(btn);

  function odswiezPrzycisk() {
    btn.textContent = gra ? "🎵" : "🔇";
    btn.classList.toggle("gra", gra);
    const opis = gra ? "Wyłącz kosmiczną muzykę" : "Włącz kosmiczną muzykę";
    btn.title = opis;
    btn.setAttribute("aria-label", opis);
  }
  odswiezPrzycisk();

  // jeśli muzyka była włączona na poprzedniej stronie — zagraj po pierwszym kliknięciu
  if (czyWlaczona()) {
    const wznow = e => {
      if (e.target === btn) return; // kliknięcie w sam przycisk obsługuje przycisk
      start(); document.removeEventListener("pointerdown", wznow); document.removeEventListener("keydown", wznow); };
    document.addEventListener("pointerdown", wznow);
    document.addEventListener("keydown", wznow);
  }
})();
