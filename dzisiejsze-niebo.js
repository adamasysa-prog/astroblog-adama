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
    '<div style="display:grid;grid-template-columns:minmax(220px,1fr) 170px;gap:14px;align-items:center;margin-top:10px">' +
    '<svg id="mapa-polski" viewBox="0 0 260 210" role="img" aria-label="Mapa zachmurzenia i opadów w Polsce" style="width:100%;max-height:330px">' +
    '<path d="M45 38 L78 24 L112 30 L137 18 L158 30 L190 24 L218 48 L211 83 L232 106 L211 132 L220 166 L190 188 L151 181 L124 199 L91 184 L68 151 L41 135 L50 102 L31 76 Z" fill="#163756" stroke="#78b7df" stroke-width="2"/>' +
    '<g id="punkty-pogody"></g></svg>' +
    '<div><div style="margin-bottom:8px"><span style="color:#56d399">●</span> dobre warunki</div><div style="margin-bottom:8px"><span style="color:#ffd166">●</span> średnie warunki</div><div><span style="color:#ff6b6b">●</span> słabe/opad</div></div></div>' +
    '<label style="display:block;margin-top:8px">Prognoza za: <strong id="mapa-krok">0 min</strong><input id="mapa-czas-slider" type="range" min="0" max="12" value="0" step="1" style="width:100%;accent-color:#42a5f5"></label>' +
    '</section>' +
    '<div aria-live="polite">Ładowanie pogody…</div>';
  const selectMiasto = box.querySelector("#niebo-miasto");
  const selectGodzina = box.querySelector("#niebo-godzina");
  const przycisk = box.querySelector("#niebo-odswiez");
  const out = box.querySelector('[aria-live="polite"]');
  const mapaSlider = box.querySelector("#mapa-czas-slider");
  const mapaKrok = box.querySelector("#mapa-krok");
  const mapaCzas = box.querySelector("#mapa-czas");
  const punktyPogody = box.querySelector("#punkty-pogody");
  selectMiasto.value = miasto;
  selectGodzina.value = godzina;

  const pozycjeMapy = {
    Warszawa: [181, 82], Kraków: [158, 174], Gdańsk: [138, 38],
    Wrocław: [95, 140], Poznań: [78, 78], Łódź: [150, 108],
    Katowice: [143, 155], Lublin: [214, 124], Białystok: [222, 66],
    Szczecin: [42, 58], Rzeszów: [213, 174]
  };
  let daneMapy = {};
  let czasOstatniejMapy = 0;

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

  function statusNieba(chmury, opad) {
    if (opad > 0.1 || chmury > 75) return { klasa: "slabe", kolor: "#ff6b6b", tekst: "słabe/opad" };
    if (chmury > 35) return { klasa: "srednie", kolor: "#ffd166", tekst: "średnie" };
    return { klasa: "dobrze", kolor: "#56d399", tekst: "dobre" };
  }

  function lokalnyTimestamp(d) {
    const czesci = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/Warsaw",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    }).formatToParts(d);
    const wartosc = typ => czesci.find(czesc => czesc.type === typ)?.value;
    return wartosc("year") + "-" + wartosc("month") + "-" + wartosc("day") +
      "T" + wartosc("hour").padStart(2, "0") + ":" +
      wartosc("minute").padStart(2, "0");
  }

  function znajdzIndeks(czasy, cel) {
    if (!Array.isArray(czasy) || czasy.length === 0) return -1;
    let indeks = czasy.findIndex(czas => czas.slice(0, 16) >= cel.slice(0, 16));
    if (indeks < 0) indeks = czasy.length - 1;
    return indeks;
  }

  function liczba(wartosc, domyslna = 0) {
    const wynik = Number(wartosc);
    return Number.isFinite(wynik) ? wynik : domyslna;
  }

  async function odswiezMapa(wymus = false) {
    const teraz = Date.now();
    if (!wymus && teraz - czasOstatniejMapy < 10 * 60 * 1000 && Object.keys(daneMapy).length) {
      renderujMape();
      return;
    }

    mapaCzas.textContent = "Ładowanie mapy…";
    const wyniki = await Promise.all(Object.entries(miasta).map(async ([nazwa, [lat, lon]]) => {
      try {
        const url = "https://api.open-meteo.com/v1/forecast?latitude=" + lat + "&longitude=" + lon +
          "&forecast_days=1&timezone=Europe%2FWarsaw&forecast_minutely_15=96" +
          "&minutely_15=cloud_cover,precipitation&hourly=cloud_cover,precipitation";
        const r = await fetch(url);
        if (!r.ok) throw new Error(r.status);
        return [nazwa, await r.json()];
      } catch (e) {
        return [nazwa, null];
      }
    }));

    daneMapy = Object.fromEntries(wyniki);
    czasOstatniejMapy = Date.now();
    renderujMape();
  }

  function renderujMape() {
    const krok = Number(mapaSlider.value);
    mapaKrok.textContent = krok === 0 ? "0 min" : krok * 30 + " min";
    const baza = new Date();
    baza.setMinutes(Math.ceil(baza.getMinutes() / 30) * 30, 0, 0);
    const cel = new Date(baza.getTime() + krok * 30 * 60 * 1000);
    mapaCzas.textContent = cel.toLocaleString("pl-PL", {
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Europe/Warsaw"
    });

    punktyPogody.innerHTML = Object.entries(pozycjeMapy).map(([nazwa, pozycja]) => {
      const dane = daneMapy[nazwa];
      let chmury = 50;
      let opad = 0;

      if (dane) {
        const celTekst = lokalnyTimestamp(cel).slice(0, 16);
        if (dane.minutely_15 && Array.isArray(dane.minutely_15.time)) {
          const indeks15 = znajdzIndeks(dane.minutely_15.time, celTekst);
          chmury = liczba(dane.minutely_15.cloud_cover?.[indeks15], chmury);
          opad = liczba(dane.minutely_15.precipitation?.[indeks15], opad);
        } else if (dane.hourly && Array.isArray(dane.hourly.time)) {
          const celGodzinowy = celTekst.slice(0, 13) + ":00";
          const indeks = znajdzIndeks(dane.hourly.time, celGodzinowy);
          chmury = liczba(dane.hourly.cloud_cover?.[indeks], chmury);
          opad = liczba(dane.hourly.precipitation?.[indeks], opad);
        }
      }

      const status = statusNieba(chmury, opad);
      const wybrane = nazwa === miasto;
      return '<g data-miasto="' + nazwa + '" role="button" tabindex="0" style="cursor:pointer">' +
        '<circle cx="' + pozycja[0] + '" cy="' + pozycja[1] + '" r="' + (wybrane ? 10 : 7) +
        '" fill="' + status.kolor + '" stroke="' + (wybrane ? "#ffffff" : "#09182b") + '" stroke-width="' + (wybrane ? 3 : 2) + '">' +
        '<title>' + nazwa + ": " + status.tekst + ", chmury " + Math.round(chmury) + "%, opad " + opad + " mm</title></circle>" +
        '<text x="' + pozycja[0] + '" y="' + (pozycja[1] - 13) + '" text-anchor="middle" fill="#ffffff" font-size="9" font-weight="bold">' +
        nazwa + '</text></g>';
    }).join("");

    punktyPogody.querySelectorAll("[data-miasto]").forEach(punkt => {
      const wybierz = () => {
        miasto = punkt.dataset.miasto;
        selectMiasto.value = miasto;
        try { localStorage.setItem("niebo-miasto", miasto); } catch (e) {}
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
