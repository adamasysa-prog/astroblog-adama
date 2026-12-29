// Sekcja „Dzisiejsze niebo”. Pogoda: Open-Meteo (bez klucza), odświeżanie co 10 minut.
(function () {
  const box = document.getElementById("dzisiejsze-niebo");
  if (!box) return;
  const miasta = { Warszawa: [52.23, 21.01], Kraków: [50.06, 19.94], Gdańsk: [54.35, 18.65], Wrocław: [51.11, 17.04], Poznań: [52.41, 16.93], Łódź: [51.76, 19.46], Katowice: [50.26, 19.02], Lublin: [51.25, 22.57], Białystok: [53.13, 23.16], Szczecin: [53.43, 14.55], Rzeszów: [50.04, 22.0] };
  const godziny = ["18", "19", "20", "21", "22", "23"];
  let miasto = "Warszawa";
  let godzina = "21";
  try { const m = localStorage.getItem("niebo-miasto"); if (miasta[m]) miasto = m; } catch (e) {}
  try { const g = localStorage.getItem("niebo-godzina"); if (godziny.includes(g)) godzina = g; } catch (e) {}

  box.style.cssText = "max-width:900px;margin:25px auto;padding:22px;border:1px solid #42a5f5;border-radius:16px;background:linear-gradient(150deg,#0f2440,#1b1740);color:#e5efff;text-align:left";
  box.innerHTML = '<h2 style="margin:0 0 10px;color:#80c4ff">🌌 Dzisiejsze niebo</h2>' +
    '<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center">' +
    '<label>Miejscowość: <select id="niebo-miasto" style="padding:6px;border-radius:6px">' + Object.keys(miasta).map(m => "<option>" + m + "</option>").join("") + "</select></label>" +
    '<label>Godzina prognozy: <select id="niebo-godzina" style="padding:6px;border-radius:6px">' + godziny.map(g => '<option value="' + g + '">' + g + ":00</option>").join("") + "</select></label>" +
    '<button id="niebo-odswiez" type="button" style="padding:7px 12px;border:1px solid #42a5f5;border-radius:6px;background:#2580cc;color:#fff;cursor:pointer">Odśwież pogodę</button>' +
    "</div>" +
    '<section id="mapa-neba" style="margin-top:18px;padding:14px;border:1px solid #365a82;border-radius:12px;background:#09182b">' +
    '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">' +
    '<h3 style="margin:0;color:#80c4ff">Mapa warunków do obserwacji</h3>' +
    '<strong id="mapa-czas">Ładowanie mapy…</strong>' +
    '</div>' +
    '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-top:8px">' +
    '<small>Chmury: ciemne = małe zachmurzenie, jasne = duże; niebieski = opad</small>' +
    '<div aria-label="Sterowanie powiększeniem mapy">' +
    '<button id="mapa-pomniejsz" type="button" aria-label="Pomniejsz mapę" style="padding:7px 12px">−</button> ' +
    '<button id="mapa-powieksz" type="button" aria-label="Powiększ mapę" style="padding:7px 12px">+</button> ' +
    '<button id="mapa-reset" type="button" style="padding:7px 12px">Cała Polska</button></div></div>' +
    '<svg id="mapa-polski" viewBox="0 0 760 690" role="img" aria-label="Modelowa mapa zachmurzenia i opadów w Polsce" style="display:block;width:100%;height:auto;max-height:680px;margin:8px auto;background:#071421;border:1px solid #284967;border-radius:10px;touch-action:none">' +
    '<defs><clipPath id="mapa-granice-clip"><path id="mapa-granice-clip-path"></path></clipPath></defs>' +
    '<g id="mapa-ruch"><path id="mapa-polska-ksztalt" fill="#122d46" stroke="#b4d7e8" stroke-width="2.5"/>' +
    '<g id="mapa-pola" clip-path="url(#mapa-granice-clip)"></g>' +
    '<path id="mapa-obrys" fill="none" stroke="#c4e7f5" stroke-width="2.5" pointer-events="none"/>' +
    '<g id="mapa-miasta"></g></g></svg>' +
    '<div style="display:flex;gap:14px;flex-wrap:wrap;font-size:13px;margin:6px 0"><span><i style="color:#34475a">■</i> 0–20% chmur</span><span><i style="color:#8395a7">■</i> 21–50%</span><span><i style="color:#e0e7ed">■</i> 51–100%</span><span><i style="color:#3498db">■</i> opad</span></div>' +
    '<small id="mapa-info" aria-live="polite" style="display:block;color:#a9bfd8">Prognoza modelowa Open-Meteo, punkty siatki co ok. 0,5° (35–55 km). To nie jest zdjęcie satelitarne ani radar opadów; lokalne chmury mogą różnić się od prognozy.</small>' +
    '<label style="display:block;margin-top:8px">Prognoza za: <strong id="mapa-krok">0 min</strong><input id="mapa-czas-slider" type="range" min="0" max="12" value="0" step="1" style="width:100%;accent-color:#42a5f5"></label>' +
    '</section>' +
    '<div id="niebo-wynik" aria-live="polite">Ładowanie pogody…</div>';
  const selectMiasto = box.querySelector("#niebo-miasto");
  const selectGodzina = box.querySelector("#niebo-godzina");
  const przycisk = box.querySelector("#niebo-odswiez");
  const out = box.querySelector("#niebo-wynik");
  const mapaSlider = box.querySelector("#mapa-czas-slider");
  const mapaKrok = box.querySelector("#mapa-krok");
  const mapaCzas = box.querySelector("#mapa-czas");
  const mapaInfo = box.querySelector("#mapa-info");
  const mapaSvg = box.querySelector("#mapa-polski");
  const mapaWarstwy = box.querySelector("#mapa-ruch");
  const mapaPola = box.querySelector("#mapa-pola");
  const mapaObrys = box.querySelector("#mapa-obrys");
  const mapaKsztalt = box.querySelector("#mapa-polska-ksztalt");
  const mapaClip = box.querySelector("#mapa-granice-clip-path");
  const miastaPunkty = box.querySelector("#mapa-miasta");
  const mapaPomniejsz = box.querySelector("#mapa-pomniejsz");
  const mapaPowieksz = box.querySelector("#mapa-powieksz");
  const mapaReset = box.querySelector("#mapa-reset");
  selectMiasto.value = miasto;
  selectGodzina.value = godzina;

  const granicaPolski = [
    [14.12, 52.85], [14.25, 52.45], [14.68, 52.10], [14.78, 51.75],
    [15.02, 51.30], [15.20, 50.90], [15.45, 50.70], [16.00, 50.50],
    [16.35, 50.20], [16.80, 50.10], [17.50, 50.00], [18.00, 49.60],
    [18.30, 49.50], [18.90, 49.60], [19.10, 49.40], [19.50, 49.20],
    [20.00, 49.40], [20.40, 49.50], [21.00, 49.40], [21.50, 49.40],
    [22.00, 49.10], [22.80, 49.10], [23.50, 49.50], [24.05, 50.05],
    [23.90, 50.35], [23.70, 50.65], [23.60, 51.00], [23.90, 51.40],
    [24.00, 51.80], [23.80, 52.30], [23.90, 52.60], [23.60, 53.00],
    [23.50, 53.25], [23.65, 53.50], [23.40, 53.80], [23.10, 54.10],
    [22.90, 54.20], [22.80, 54.40], [22.60, 54.35], [22.40, 54.20],
    [22.20, 54.50], [21.70, 54.50], [21.30, 54.30], [20.80, 54.40],
    [20.30, 54.40], [19.80, 54.30], [19.20, 54.40], [18.70, 54.50],
    [18.40, 54.50], [18.00, 54.30], [17.40, 54.30], [16.90, 54.40],
    [16.40, 54.50], [15.90, 54.50], [15.40, 54.80], [14.90, 54.80],
    [14.70, 54.50], [14.30, 54.20], [14.20, 53.80], [14.20, 53.30],
    [14.12, 52.85]
  ];
  const mapa = { left: 14.0, top: 55.1 };
  const skalaX = Math.cos(52 * Math.PI / 180) * 96;
  const odstepSzerokosci = 0.5;
  const odstepDlugosci = 0.5;
  const miastaLista = Object.entries(miasta);
  const probkiMapy = [];
  for (let lat = 49.0; lat <= 54.8; lat += odstepSzerokosci) {
    for (let lon = 14.25; lon <= 24.25; lon += odstepDlugosci) {
      if (czyWPolsce(lat, lon)) probkiMapy.push([lat, lon]);
    }
  }
  let daneMapy = {};
  let czasOstatniejMapy = 0;
  let pobieranieMapy = null;
  let powiekszenieMapy = 1;
  let przesuniecieMapy = { x: 0, y: 0 };
  let przesuwanieMapy = null;

  function ksiezyc(d) {
    const okres = 29.530588853;
    const wiek = (((d / 86400000 + 2440587.5 - 2451550.26) % okres) + okres) % okres;
    const jasnosc = Math.round((1 - Math.cos(2 * Math.PI * wiek / okres)) * 50);
    const nazwa = jasnosc < 3 ? "nów" : jasnosc > 97 ? "pełnia" : (wiek < okres / 2 ? "przybywa" : "ubywa");
    return { jasnosc, nazwa };
  }

  function porady(chmury, opad, prawdopodobienstwoOpadu, ks, d) {
    const p = [];
    if (opad > 0 || prawdopodobienstwoOpadu >= 50 || chmury > 75) p.push("W wybranej godzinie niebo może być zasłonięte lub mokre. To dobry wieczór na artykuł lub quiz.");
    else if (chmury > 35) p.push("Szukaj przerw w chmurach: najłatwiej dojrzysz Księżyc i jasne planety.");
    else p.push("Zapowiada się niezłe niebo. Daj oczom 20 minut na przyzwyczajenie się do ciemności.");
    p.push(ks.jasnosc > 60 ? "Księżyc świeci mocno: obejrzyj go przez lornetkę. Słabe mgławice będą trudniejsze."
      : "Księżyc nie przeszkadza zbyt mocno: spróbuj dojrzeć Plejady i Wielką Mgławicę w Andromedzie.");
    const mies = d.getMonth();
    const dzien = d.getFullYear() * 10000 + (mies + 1) * 100 + d.getDate();
    [[20261228, 20270102, "Zbliżają się Kwadrantydy (noc 3/4 stycznia)."], [20270103, 20270104, "☄️ Kwadrantydy! Maksimum w nocy z 3 na 4 stycznia."], [20270809, 20270814, "☄️ Czas na Perseidy!"], [20270802, 20270802, "Zaćmienie Słońca! Patrz tylko przez certyfikowane okulary do zaćmień."]]
      .forEach(w => { if (dzien >= w[0] && dzien <= w[1]) p.unshift(w[2]); });
    return p;
  }

  // Obiekty nad nami dziś wieczorem i w nocy, niezależnie od chmur.
  function obiekty(d) {
    const m = d.getMonth(), dzien = d.getFullYear() * 10000 + (m + 1) * 100 + d.getDate();
    const sezon = [
      [["Orion", "Trzy gwiazdy w pasie, a pod nimi Wielka Mgławica (M42)."], ["Syriusz", "Najjaśniejsza gwiazda nocnego nieba, nisko na południu."], ["Plejady", "Mała gromada gwiazd w Byku, piękna w lornetce."], ["Betelgeza", "Czerwonawy olbrzym w Orionie."]],
      [["Lew i Regulus", "Gwiazdozbiór z „sierpem” gwiazd."], ["Arktur", "Jasna, pomarańczowa gwiazda w Wolarzu."], ["Żłóbek (M44)", "Gromada gwiazd w Raku, najlepiej przez lornetkę."]],
      [["Wega, Deneb i Altair", "Tworzą Trójkąt Letni."], ["Droga Mleczna", "Widoczna z dala od miejskich świateł."], ["M13", "Gromada kulista w Herkulesie, potrzebna lornetka."]],
      [["Kwadrat Pegaza", "Duży czworokąt, dobry punkt orientacyjny."], ["Galaktyka Andromedy (M31)", "Mglista plamka w ciemnym miejscu."], ["Kasjopeja", "Gwiazdy w kształcie litery W."]]
    ][Math.floor(((m + 1) % 12) / 3)];
    const lista = sezon.concat([["Wielki Wóz i Gwiazda Polarna", "Widoczne z Polski przez cały rok. Gwiazda Polarna wskazuje północ."]]);
    if (dzien >= 20261201 && dzien <= 20270331) {
      lista.push(["Jowisz", "Bardzo jasny, przez lornetkę widać jego największe księżyce."], ["Saturn", "Wieczorem po zachodniej stronie nieba. Pierścienie zobaczysz w teleskopie."], ["Mars", "Pomarańczowy punkt, najlepiej późnym wieczorem i w nocy."]);
    }
    if (dzien >= 20261201 && dzien <= 20270228) lista.push(["Wenus", "Bardzo jasna „gwiazda poranna”, przed wschodem Słońca na południowym wschodzie."]);
    return '<h3>🔭 Co jest dziś na niebie?</h3><p>Te obiekty są tam także wtedy, gdy zasłaniają je chmury. Wróć do nich przy lepszej pogodzie.</p><ul>' +
      lista.map(o => "<li><strong>" + o[0] + "</strong>: " + o[1] + "</li>").join("") + "</ul>";
  }

  const kafel = (nazwa, wartosc) => '<div style="background:#ffffff12;border-radius:10px;padding:10px">' + nazwa + '<br><strong style="font-size:22px">' + wartosc + "</strong></div>";

  function liczba(wartosc, domyslna = 0) {
    if (wartosc === null || wartosc === undefined || wartosc === "") return domyslna;
    const wynik = Number(wartosc);
    return Number.isFinite(wynik) ? wynik : domyslna;
  }

  function czyWPolsce(lat, lon) {
    let wewnatrz = false;
    for (let i = 0, j = granicaPolski.length - 1; i < granicaPolski.length; j = i++) {
      const [xi, yi] = granicaPolski[i];
      const [xj, yj] = granicaPolski[j];
      const przecina = (yi > lat) !== (yj > lat) &&
        lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi;
      if (przecina) wewnatrz = !wewnatrz;
    }
    return wewnatrz;
  }

  function punktMapy(lat, lon) {
    return [
      75 + (lon - mapa.left) * skalaX,
      42 + (mapa.top - lat) * 96
    ];
  }

  function sciezkaGranicy() {
    return granicaPolski.map(([lon, lat], indeks) => {
      const [x, y] = punktMapy(lat, lon);
      return (indeks === 0 ? "M" : "L") + x.toFixed(1) + " " + y.toFixed(1);
    }).join(" ") + " Z";
  }

  function lokalnyTimestamp(d) {
    const czesci = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/Warsaw",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23"
    }).formatToParts(d);
    const wartosc = typ => czesci.find(czesc => czesc.type === typ)?.value;
    return wartosc("year") + "-" + wartosc("month") + "-" + wartosc("day") +
      "T" + wartosc("hour").padStart(2, "0") + ":" +
      wartosc("minute").padStart(2, "0");
  }

  function indexPrognozy(czasy, cel) {
    if (!Array.isArray(czasy) || czasy.length === 0) return -1;
    const celMinuty = cel.slice(0, 16);
    return czasy.findIndex(czas => czas.slice(0, 16) === celMinuty);
  }

  function wartosciDlaCzasu(dane, cel) {
    if (!dane || !dane.minutely_15 || !Array.isArray(dane.minutely_15.time)) return null;
    const indeks = indexPrognozy(dane.minutely_15.time, cel);
    if (indeks < 0) return null;
    return {
      chmury: liczba(dane.minutely_15.cloud_cover?.[indeks], NaN),
      opad: liczba(dane.minutely_15.precipitation?.[indeks], NaN)
    };
  }

  function kolorPola(chmury, opad) {
    if (opad > 0.05) return { kolor: "#2d9cdb", przezroczystosc: 0.62 };
    const jasnosc = Math.min(240, Math.round(90 + chmury * 1.45));
    return {
      kolor: "rgb(" + jasnosc + "," + (jasnosc + 8) + "," + (jasnosc + 15) + ")",
      przezroczystosc: 0.08 + chmury / 100 * 0.68
    };
  }

  mapaKsztalt.setAttribute("d", sciezkaGranicy());
  mapaClip.setAttribute("d", sciezkaGranicy());
  mapaObrys.setAttribute("d", sciezkaGranicy());

  function zastosujWidokMapy() {
    const cx = 380, cy = 345;
    mapaWarstwy.setAttribute(
      "transform",
      "translate(" + przesuniecieMapy.x + " " + przesuniecieMapy.y + ")" +
      " translate(" + cx + " " + cy + ") scale(" + powiekszenieMapy + ")" +
      " translate(" + -cx + " " + -cy + ")"
    );
  }

  function zmienPowiekszenie(wartosc) {
    powiekszenieMapy = Math.max(1, Math.min(3.5, powiekszenieMapy * wartosc));
    if (powiekszenieMapy === 1) przesuniecieMapy = { x: 0, y: 0 };
    zastosujWidokMapy();
  }

  mapaPowieksz.addEventListener("click", () => zmienPowiekszenie(1.25));
  mapaPomniejsz.addEventListener("click", () => zmienPowiekszenie(0.8));
  mapaReset.addEventListener("click", () => {
    powiekszenieMapy = 1;
    przesuniecieMapy = { x: 0, y: 0 };
    zastosujWidokMapy();
  });

  mapaSvg.addEventListener("pointerdown", event => {
    if (event.target.closest("[data-miasto]")) return;
    przesuwanieMapy = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      panX: przesuniecieMapy.x,
      panY: przesuniecieMapy.y
    };
    mapaSvg.setPointerCapture(event.pointerId);
  });
  mapaSvg.addEventListener("pointermove", event => {
    if (!przesuwanieMapy || przesuwanieMapy.id !== event.pointerId) return;
    const bounds = mapaSvg.getBoundingClientRect();
    przesuniecieMapy = {
      x: przesuwanieMapy.panX + (event.clientX - przesuwanieMapy.x) * 760 / bounds.width,
      y: przesuwanieMapy.panY + (event.clientY - przesuwanieMapy.y) * 690 / bounds.height
    };
    zastosujWidokMapy();
  });
  const koniecPrzesuwania = event => {
    if (!przesuwanieMapy || przesuwanieMapy.id !== event.pointerId) return;
    przesuwanieMapy = null;
  };
  mapaSvg.addEventListener("pointerup", koniecPrzesuwania);
  mapaSvg.addEventListener("pointercancel", koniecPrzesuwania);

  async function odswiezMapa(wymus = false) {
    if (pobieranieMapy) {
      await pobieranieMapy;
      if (!wymus) return;
    }

    const teraz = Date.now();
    if (!wymus && teraz - czasOstatniejMapy < 10 * 60 * 1000 && daneMapy.length) {
      renderujMape();
      return;
    }

    mapaCzas.textContent = "Pobieranie prognozy…";
    const pobieranie = (async () => {
      try {
        const wszystkiePunkty = probkiMapy.concat(miastaLista.map(([, [lat, lon]]) => [lat, lon]));
        const params = new URLSearchParams({
          latitude: wszystkiePunkty.map(([lat]) => lat.toFixed(3)).join(","),
          longitude: wszystkiePunkty.map(([, lon]) => lon.toFixed(3)).join(","),
          minutely_15: "cloud_cover,precipitation",
          forecast_minutely_15: "1",
          timezone: "Europe/Warsaw"
        });
        const response = await fetch("https://api.open-meteo.com/v1/forecast?" + params);
        if (!response.ok) throw new Error("Open-Meteo HTTP " + response.status);
        const payload = await response.json();
        const locations = Array.isArray(payload) ? payload : [payload];
        if (locations.length !== wszystkiePunkty.length) {
          throw new Error("Niepełna siatka danych pogodowych");
        }
        const validLocations = locations.filter(location => {
          const seria = location?.minutely_15;
          return seria &&
            Array.isArray(seria.time) &&
            Array.isArray(seria.cloud_cover) &&
            Array.isArray(seria.precipitation) &&
            seria.cloud_cover.length >= seria.time.length &&
            seria.precipitation.length >= seria.time.length;
        });
        if (validLocations.length !== locations.length) {
          throw new Error("Open-Meteo nie zwróciło kompletnej prognozy 15-minutowej");
        }

        daneMapy = locations;
        czasOstatniejMapy = Date.now();
        mapaInfo.textContent = "Open-Meteo · pobrano " + new Date(czasOstatniejMapy).toLocaleTimeString("pl-PL", {
          hour: "2-digit",
          minute: "2-digit"
        }) + " · prognoza modelowa, nie obserwacja radarowa.";
        renderujMape();
      } catch (error) {
        console.error("Nie udało się pobrać mapy zachmurzenia:", error);
        mapaCzas.textContent = "Brak danych mapy";
        mapaInfo.textContent = "Nie udało się pobrać pełnej prognozy mapy. Spróbuj odświeżyć; nie pokazujemy zastępczych danych.";
        mapaPola.replaceChildren();
        miastaPunkty.replaceChildren();
      }
    })();
    pobieranieMapy = pobieranie;
    try {
      await pobieranie;
    } finally {
      if (pobieranieMapy === pobieranie) pobieranieMapy = null;
    }
  }

  function renderujMape() {
    const krok = Number(mapaSlider.value);
    mapaKrok.textContent = krok === 0 ? "0 min" : krok * 30 + " min";
    const baza = new Date();
    baza.setMinutes(Math.ceil(baza.getMinutes() / 30) * 30, 0, 0);
    const cel = new Date(baza.getTime() + krok * 30 * 60 * 1000);
    const czasCel = lokalnyTimestamp(cel);
    mapaCzas.textContent = cel.toLocaleString("pl-PL", {
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Europe/Warsaw"
    });

    const wartosciSiatki = probkiMapy.map((_, indeks) =>
      wartosciDlaCzasu(daneMapy[indeks], czasCel)
    );
    const pola = probkiMapy.map(([lat, lon], indeks) => {
      const wartosci = wartosciSiatki[indeks];
      if (!wartosci || !Number.isFinite(wartosci.chmury) || !Number.isFinite(wartosci.opad)) return "";
      const [x, y] = punktMapy(lat, lon);
      const styl = kolorPola(wartosci.chmury, wartosci.opad);
      const szerokosc = odstepDlugosci * Math.cos(52 * Math.PI / 180) * 96 + 1;
      const wysokosc = odstepSzerokosci * 96 + 1;
      return '<rect x="' + (x - szerokosc / 2).toFixed(1) + '" y="' + (y - wysokosc / 2).toFixed(1) +
        '" width="' + szerokosc.toFixed(1) + '" height="' + wysokosc.toFixed(1) + '" fill="' + styl.kolor +
        '" fill-opacity="' + styl.przezroczystosc.toFixed(2) + '">' +
        '<title>Chmury: ' + Math.round(wartosci.chmury) + "% · Opad: " + wartosci.opad.toFixed(1) + " mm/15 min</title></rect>";
    }).join("");
    mapaPola.innerHTML = pola;
    if (!wartosciSiatki.some(wartosci =>
      wartosci && Number.isFinite(wartosci.chmury) && Number.isFinite(wartosci.opad)
    )) {
      mapaCzas.textContent = "Brak prognozy dla tej godziny";
      mapaInfo.textContent = "Dostawca nie zwrócił danych dokładnie dla wybranego czasu; mapa nie pokazuje przybliżonej godziny.";
    }

    const cityOffset = probkiMapy.length;
    miastaPunkty.innerHTML = miastaLista.map(([nazwa, [lat, lon]], indeks) => {
      const [x, y] = punktMapy(lat, lon);
      const wartosci = wartosciDlaCzasu(daneMapy[cityOffset + indeks], czasCel);
      const chmury = wartosci && Number.isFinite(wartosci.chmury) ? Math.round(wartosci.chmury) : null;
      const opad = wartosci && Number.isFinite(wartosci.opad) ? wartosci.opad.toFixed(1) : null;
      const zaznaczone = nazwa === miasto;
      return '<g data-miasto="' + nazwa + '" role="button" tabindex="0" style="cursor:pointer">' +
        '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (zaznaczone ? 7 : 5) +
        '" fill="#ffd166" stroke="#081521" stroke-width="2"><title>' + nazwa +
        (chmury === null ? ": brak prognozy" : ": zachmurzenie " + chmury + "%, opad " + opad + " mm/15 min") +
        '</title></circle>' +
        '<text x="' + (x + 8).toFixed(1) + '" y="' + (y - 7).toFixed(1) +
        '" fill="#fff" font-size="13" stroke="#081521" stroke-width="2.5" paint-order="stroke">' + nazwa +
        (chmury === null ? "" : " " + chmury + "%") + "</text></g>";
    }).join("");

    miastaPunkty.querySelectorAll("[data-miasto]").forEach(punkt => {
      const wybierz = () => {
        miasto = punkt.dataset.miasto;
        selectMiasto.value = miasto;
        try { localStorage.setItem("niebo-miasto", miasto); } catch (e) {}
        renderujMape();
        odswiez();
      };
      punkt.addEventListener("click", wybierz);
      punkt.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          wybierz();
        }
      });
    });
    zastosujWidokMapy();
  }

  async function odswiez(wymus = false) {
    const [lat, lon] = miasta[miasto];
    const wybraneMiasto = miasto;
    const wybranaGodzina = godzina;
    przycisk.disabled = true;
    przycisk.textContent = "Odświeżanie…";
    out.textContent = "Aktualizowanie prognozy…";
    odswiezMapa(wymus);
    try {
      const r = await fetch("https://api.open-meteo.com/v1/forecast?latitude=" + lat + "&longitude=" + lon +
        "&current=temperature_2m,relative_humidity_2m,cloud_cover,wind_speed_10m,precipitation" +
        "&hourly=temperature_2m,relative_humidity_2m,precipitation_probability,precipitation,cloud_cover,wind_speed_10m" +
        "&daily=sunset&timezone=Europe%2FWarsaw&forecast_days=1");
      if (!r.ok) throw new Error(r.status);
      const j = await r.json();
      if (wybraneMiasto !== miasto || wybranaGodzina !== godzina) return;

      const teraz = new Date();
      const ks = ksiezyc(teraz);
      const czesciDnia = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Europe/Warsaw",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
      }).formatToParts(teraz);
      const wartoscCzesci = typ => czesciDnia.find(czesc => czesc.type === typ)?.value;
      const dzien = wartoscCzesci("year") + "-" +
        wartoscCzesci("month") + "-" +
        wartoscCzesci("day");
      const czasPrognozy = dzien + "T" + wybranaGodzina.padStart(2, "0") + ":00";
      let indeks = j.hourly.time.findIndex(czas => czas === czasPrognozy);
      if (indeks < 0) {
        indeks = j.hourly.time.findIndex(czas => czas >= czasPrognozy);
      }
      if (indeks < 0) throw new Error("Brak prognozy godzinowej");

      const liczba = (wartosc, domyslna = 0) => {
        const wynik = Number(wartosc);
        return Number.isFinite(wynik) ? wynik : domyslna;
      };
      const temperatura = liczba(j.hourly.temperature_2m[indeks]);
      const wilgotnosc = liczba(j.hourly.relative_humidity_2m[indeks]);
      const prawdopodobienstwoOpadu = liczba(j.hourly.precipitation_probability[indeks]);
      const opad = liczba(j.hourly.precipitation[indeks]);
      const chmury = liczba(j.hourly.cloud_cover[indeks]);
      const wiatr = liczba(j.hourly.wind_speed_10m[indeks]);
      const warunki = prawdopodobienstwoOpadu >= 50 || opad > 0 || chmury > 75
        ? "słabe"
        : chmury > 35 || ks.jasnosc > 60
          ? "średnie"
          : "dobre";
      out.innerHTML = '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:14px 0">' +
        kafel("🌡️ Temperatura o " + wybranaGodzina + ":00", Math.round(temperatura) + " °C") +
        kafel("💧 Wilgotność o " + wybranaGodzina + ":00", wilgotnosc + "%") +
        kafel("☁️ Chmury o " + wybranaGodzina + ":00", chmury + "%") +
        kafel("🌧️ Prawdopodobieństwo opadu", prawdopodobienstwoOpadu + "%") +
        kafel("🌧️ Opad o " + wybranaGodzina + ":00", opad + " mm") +
        kafel("💨 Wiatr o " + wybranaGodzina + ":00", Math.round(wiatr) + " km/h") +
        kafel("🌙 Księżyc (" + ks.nazwa + ")", ks.jasnosc + "%") +
        kafel("🌇 Zachód Słońca", j.daily.sunset[0].slice(11, 16)) +
        kafel("🔭 Ocena o " + wybranaGodzina + ":00", warunki) + "</div>" +
        "<strong>Co dziś obserwować?</strong><ul>" + porady(chmury, opad, prawdopodobienstwoOpadu, ks, teraz).map(t => "<li>" + t + "</li>").join("") + "</ul>" +
        obiekty(teraz) + '<small>Aktualizacja: ' + teraz.toLocaleString("pl-PL") + ' · Pogoda: <a style="color:#80c4ff" href="https://open-meteo.com/">Open-Meteo</a></small>';
    } catch (e) {
      out.innerHTML = "<p>Nie udało się pobrać pogody. Spróbujemy ponownie za kilka minut.</p>" + obiekty(new Date());
    } finally {
      if (wybraneMiasto === miasto && wybranaGodzina === godzina) {
        przycisk.disabled = false;
        przycisk.textContent = "Odśwież pogodę";
      }
    }
  }

  selectMiasto.addEventListener("change", () => {
    miasto = selectMiasto.value;
    try { localStorage.setItem("niebo-miasto", miasto); } catch (e) {}
    renderujMape();
    odswiez();
  });
  selectGodzina.addEventListener("change", () => {
    godzina = selectGodzina.value;
    try { localStorage.setItem("niebo-godzina", godzina); } catch (e) {}
    odswiez();
  });
  mapaSlider.addEventListener("input", renderujMape);
  przycisk.addEventListener("click", () => odswiez(true));
  odswiez();
  setInterval(odswiez, 10 * 60 * 1000);
})();
