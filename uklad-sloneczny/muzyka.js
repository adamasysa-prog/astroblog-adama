/*
  Muzyka kosmiczna do animacji Układu Słonecznego — ASTROBLOG ADAMA
  Spokojna i trochę tajemnicza. To nie jest plik z nagraniem: przeglądarka
  sama ją "gra" na żywo (Web Audio API), więc nic nie trzeba pobierać
  i nie ma problemu z prawami autorskimi.

  - Przycisk 🎵/🔇 w nagłówku (obok "Opis") włącza i wyłącza muzykę.
  - Przeglądarki nie pozwalają stronie samej włączyć dźwięku,
    więc muzyka startuje dopiero po kliknięciu.
  - Wybór jest wspólny z resztą bloga: jeśli muzyka grała na blogu,
    tu zagra po pierwszym kliknięciu w stronę.

  Do zabawy: GLOSNOSC (0–1), AKORDY, CZAS_AKORDU, DZWONKI poniżej.
*/
(function () {
  const GLOSNOSC = 0.22;
  // powolne, "zawieszone" akordy (d-moll z jasnym, tajemniczym B-dur z fis)
  const AKORDY = [
    ["D2", "A2", "F3", "C4", "E4"],
    ["A#1", "F2", "D3", "A3", "E4"],
    ["G1", "D2", "A#2", "F3", "A3"],
    ["A1", "E2", "D3", "G3", "E4"]
  ];
  const CZAS_AKORDU = 18;   // sekundy na jeden akord
  const DZWONKI = ["D5", "E5", "F5", "A5", "C6", "D6", "E6"]; // dalekie "gwiazdy"
  const PAMIEC = "astroblog-muzyka"; // ta sama pamięć co na blogu

  const NUTY = { C: 0, "C#": 1, D: 2, "D#": 3, E: 4, F: 5, "F#": 6, G: 7, "G#": 8, A: 9, "A#": 10, B: 11 };
  function hz(nazwa) {
    const m = nazwa.match(/^([A-G]#?)(\d)$/);
    return 440 * Math.pow(2, (NUTY[m[1]] + (Number(m[2]) + 1) * 12 - 69) / 12);
  }

  let ctx = null, master = null, pogłos = null, padFiltr = null;
  let gra = false, timerAkord = null, timerDzwonek = null, ktoryAkord = 0;
  let glosy = [];

  function pamietaj(v) { try { localStorage.setItem(PAMIEC, v); } catch (e) {} }
  function czyWlaczona() { try { return localStorage.getItem(PAMIEC) === "on"; } catch (e) { return false; } }

  // długi pogłos jak w ogromnej, pustej przestrzeni
  function zrobPoglos(sekundy) {
    const dl = Math.floor(ctx.sampleRate * sekundy);
    const bufor = ctx.createBuffer(2, dl, ctx.sampleRate);
    for (let k = 0; k < 2; k++) {
      const d = bufor.getChannelData(k);
      for (let i = 0; i < dl; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / dl, 3);
    }
    const c = ctx.createConvolver();
    c.buffer = bufor;
    return c;
  }

  function zbudujDzwiek() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    pogłos = zrobPoglos(6);
    const mokry = ctx.createGain();
    mokry.gain.value = 0.8;
    pogłos.connect(mokry).connect(master);

    // miękki filtr na akordach, który bardzo powoli "oddycha"
    padFiltr = ctx.createBiquadFilter();
    padFiltr.type = "lowpass";
    padFiltr.frequency.value = 700;
    padFiltr.Q.value = 1.5;
    const lfo = ctx.createOscillator(), lfoG = ctx.createGain();
    lfo.frequency.value = 0.03;
    lfoG.gain.value = 350;
    lfo.connect(lfoG).connect(padFiltr.frequency);
    lfo.start();
    const suchy = ctx.createGain();
    suchy.gain.value = 0.55;
    padFiltr.connect(suchy).connect(master);
    padFiltr.connect(pogłos);

    // kosmiczny "wiatr": cichy szum przez wąski filtr, który powoli płynie
    const szumDl = ctx.sampleRate * 4;
    const szumB = ctx.createBuffer(1, szumDl, ctx.sampleRate);
    const sd = szumB.getChannelData(0);
    for (let i = 0; i < szumDl; i++) sd[i] = Math.random() * 2 - 1;
    const szum = ctx.createBufferSource();
    szum.buffer = szumB;
    szum.loop = true;
    const wiatrF = ctx.createBiquadFilter();
    wiatrF.type = "bandpass";
    wiatrF.frequency.value = 500;
    wiatrF.Q.value = 8;
    const wLfo = ctx.createOscillator(), wLfoG = ctx.createGain();
    wLfo.frequency.value = 0.02;
    wLfoG.gain.value = 300;
    wLfo.connect(wLfoG).connect(wiatrF.frequency);
    wLfo.start();
    const wiatrG = ctx.createGain();
    wiatrG.gain.value = 0.035;
    szum.connect(wiatrF).connect(wiatrG);
    wiatrG.connect(pogłos);
    szum.start();
  }

  function zagrajAkord() {
    const teraz = ctx.currentTime;
    // stary akord bardzo powoli gaśnie, nowy wyłania się z ciszy
    glosy.forEach(g => {
      g.gain.gain.cancelScheduledValues(teraz);
      g.gain.gain.setValueAtTime(g.gain.gain.value, teraz);
      g.gain.gain.linearRampToValueAtTime(0, teraz + 9);
      g.osc.forEach(o => o.stop(teraz + 9.2));
    });
    glosy = [];

    AKORDY[ktoryAkord].forEach((nuta, i) => {
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, teraz);
      gain.gain.linearRampToValueAtTime((i === 0 ? 0.16 : 0.07) / (1 + i * 0.2), teraz + 8);
      const panorama = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      if (panorama) panorama.pan.value = i === 0 ? 0 : (i % 2 ? -0.5 : 0.5);
      const osc = [-7, 0, 7].map(rozstrojenie => {
        const o = ctx.createOscillator();
        o.type = i === 0 ? "sine" : "sawtooth";
        o.frequency.value = hz(nuta);
        o.detune.value = rozstrojenie;
        o.connect(gain);
        o.start(teraz);
        return o;
      });
      if (panorama) gain.connect(panorama).connect(padFiltr); else gain.connect(padFiltr);
      glosy.push({ gain, osc });
    });
    ktoryAkord = (ktoryAkord + 1) % AKORDY.length;
  }

  // pojedyncze, dalekie dźwięki jak dzwonki z głębi kosmosu
  function dzwonek() {
    if (!gra) return;
    const teraz = ctx.currentTime;
    const f = hz(DZWONKI[Math.floor(Math.random() * DZWONKI.length)]);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, teraz);
    g.gain.linearRampToValueAtTime(0.04, teraz + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, teraz + 6);
    [1, 2.76].forEach((mn, i) => { // dwa tony = brzmienie trochę jak szklany dzwonek
      const o = ctx.createOscillator();
      const og = ctx.createGain();
      o.type = "sine";
      o.frequency.value = f * mn;
      og.gain.value = i === 0 ? 1 : 0.25;
      o.connect(og).connect(g);
      o.start(teraz);
      o.stop(teraz + 6.1);
    });
    const panorama = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (panorama) { panorama.pan.value = Math.random() * 1.6 - 0.8; g.connect(panorama); panorama.connect(pogłos); }
    else g.connect(pogłos);
    const suchy = ctx.createGain();
    suchy.gain.value = 0.3;
    g.connect(suchy).connect(master);
    timerDzwonek = setTimeout(dzwonek, 4000 + Math.random() * 7000);
  }

  function start() {
    if (gra) return;
    if (!ctx) zbudujDzwiek();
    ctx.resume();
    gra = true;
    const teraz = ctx.currentTime;
    master.gain.cancelScheduledValues(teraz);
    master.gain.setValueAtTime(master.gain.value, teraz);
    master.gain.linearRampToValueAtTime(GLOSNOSC, teraz + 4);
    zagrajAkord();
    timerAkord = setInterval(zagrajAkord, CZAS_AKORDU * 1000);
    timerDzwonek = setTimeout(dzwonek, 3000);
    pamietaj("on");
    odswiezPrzycisk();
  }

  function stop() {
    if (!gra) return;
    gra = false;
    clearInterval(timerAkord);
    clearTimeout(timerDzwonek);
    const teraz = ctx.currentTime;
    master.gain.cancelScheduledValues(teraz);
    master.gain.setValueAtTime(master.gain.value, teraz);
    master.gain.linearRampToValueAtTime(0, teraz + 1.5);
    setTimeout(() => { if (!gra) ctx.suspend(); }, 1600);
    pamietaj("off");
    odswiezPrzycisk();
  }

  const btn = document.getElementById("musicBtn");
  if (!btn) return;
  btn.addEventListener("click", e => { e.stopPropagation(); gra ? stop() : start(); });

  function odswiezPrzycisk() {
    const pl = (document.documentElement.lang || "pl").startsWith("pl");
    btn.textContent = gra ? "🎵" : "🔇";
    btn.setAttribute("aria-pressed", gra);
    const opis = pl ? (gra ? "Wyłącz muzykę" : "Włącz muzykę") : (gra ? "Turn music off" : "Turn music on");
    btn.title = opis;
    btn.setAttribute("aria-label", opis);
  }
  odswiezPrzycisk();
  // po zmianie języka (PL/EN) odśwież opis przycisku
  new MutationObserver(odswiezPrzycisk).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  // jeśli muzyka grała na blogu — zagraj po pierwszym kliknięciu lub klawiszu
  if (czyWlaczona()) {
    const wznow = e => {
      if (e.target === btn) return;
      start();
      document.removeEventListener("pointerdown", wznow);
      document.removeEventListener("keydown", wznow);
    };
    document.addEventListener("pointerdown", wznow);
    document.addEventListener("keydown", wznow);
  }
})();
