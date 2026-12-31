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

  box.style.cssText = "margin:0 0 25px;padding:14px;border:1px solid #42a5f5;border-radius:16px;background:linear-gradient(150deg,#0f2440,#1b1740);color:#e5efff;text-align:left";
  box.innerHTML = '<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center">' +
    '<label>Miejscowość: <select id="niebo-miasto" style="padding:6px;border-radius:6px">' + Object.keys(miasta).map(m => "<option>" + m + "</option>").join("") + "</select></label>" +
    '<label>Godzina prognozy: <select id="niebo-godzina" style="padding:6px;border-radius:6px">' + godziny.map(g => '<option value="' + g + '">' + g + ":00</option>").join("") + "</select></label>" +
    '<button id="niebo-odswiez" type="button" style="padding:7px 12px;border:1px solid #42a5f5;border-radius:6px;background:#2580cc;color:#fff;cursor:pointer">Odśwież pogodę</button>' +
    "</div>" +
    '<h3 style="color:#80c4ff;margin:18px 0 8px">🛰️ Mapa chmur na żywo</h3>' +
    '<div id="mapa-przyciski" style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
    [["clouds", "☁️ Chmury"], ["radar", "📡 Radar"], ["rain", "🌧️ Deszcz"], ["polska", "🇵🇱 Cała Polska"]]
      .map(p => '<button type="button" data-mapa="' + p[0] + '" style="padding:9px 14px;border:1px solid #42a5f5;border-radius:8px;background:#12304f;color:#fff;cursor:pointer;font-size:15px">' + p[1] + "</button>").join("") +
    "</div>" +
    '<iframe id="mapa-windy" title="Mapa chmur i opadów (Windy.com)" allowfullscreen style="display:block;width:100%;height:75vh;min-height:460px;max-height:800px;border:1px solid #42a5f5;border-radius:12px;background:#050b14"></iframe>' +
    '<small style="display:block;color:#a9bfd8">Przeciągaj mapę i przybliżaj ją. Przycisk odtwarzania na dole pokazuje, jak zmienia się pogoda. Chmury i deszcz to prognoza, radar pokazuje opady, nie chmury. Mapa: <a style="color:#80c4ff" href="https://www.windy.com/" target="_blank" rel="noopener">Windy.com</a></small>' +
    '<div id="niebo-wynik" aria-live="polite">Ładowanie pogody…</div>';
  const selectMiasto = box.querySelector("#niebo-miasto");
  const selectGodzina = box.querySelector("#niebo-godzina");
  const przycisk = box.querySelector("#niebo-odswiez");
  const out = box.querySelector("#niebo-wynik");
  selectMiasto.value = miasto;
  selectGodzina.value = godzina;

  const mapa = box.querySelector("#mapa-windy");
  const przyciskiMapy = box.querySelectorAll("[data-mapa]");
  let warstwa = "clouds";
  let calaPolska = true;

  function pokazMape() {
    const [lat, lon] = calaPolska ? [52.0, 19.3] : miasta[miasto];
    mapa.src = "https://embed.windy.com/embed2.html?lat=" + lat + "&lon=" + lon +
      "&detailLat=" + miasta[miasto][0] + "&detailLon=" + miasta[miasto][1] +
      "&zoom=" + (calaPolska ? 6 : 8) + "&level=surface&overlay=" + warstwa +
      "&menu=&message=true&marker=true&calendar=now&pressure=&type=map&location=coordinates&detail=&metricWind=km%2Fh&metricTemp=%C2%B0C&radarRange=-1";
    przyciskiMapy.forEach(b => {
      if (b.dataset.mapa !== "polska") b.style.background = b.dataset.mapa === warstwa ? "#2580cc" : "#12304f";
    });
  }

  przyciskiMapy.forEach(b => b.addEventListener("click", () => {
    if (b.dataset.mapa === "polska") calaPolska = true;
    else warstwa = b.dataset.mapa;
    pokazMape();
  }));
  pokazMape();

  function ksiezyc(d) {
    const okres = 29.530588853;
    const wiek = (((d / 86400000 + 2440587.5 - 2451550.26) % okres) + okres) % okres;
    const jasnosc = Math.round((1 - Math.cos(2 * Math.PI * wiek / okres)) * 50);
    const nazwa = jasnosc < 3 ? "nów" : jasnosc > 97 ? "pełnia" : (wiek < okres / 2 ? "przybywa" : "ubywa");
    return { jasnosc, nazwa };
  }

  // 0 = zima, 1 = wiosna, 2 = lato, 3 = jesień
  const poraRoku = d => Math.floor(((d.getMonth() + 1) % 12) / 3);

  function porady(chmury, opad, prawdopodobienstwoOpadu, ks, d) {
    const p = [];
    if (opad > 0 || prawdopodobienstwoOpadu >= 50 || chmury > 75) p.push("W wybranej godzinie niebo może być zasłonięte lub mokre. To dobry wieczór na artykuł lub quiz.");
    else if (chmury > 35) p.push("Szukaj przerw w chmurach: najłatwiej dojrzysz Księżyc i jasne planety.");
    else p.push("Zapowiada się niezłe niebo. Daj oczom 20 minut na przyzwyczajenie się do ciemności.");
    const pogodnie = opad === 0 && prawdopodobienstwoOpadu < 50 && chmury <= 75;
    const cele = ["Plejady i Wielką Mgławicę w Orionie (M42)", "gromadę Żłóbek (M44) w Raku", "gromadę M13 w Herkulesie", "Galaktykę Andromedy (M31)"][poraRoku(d)];
    if (pogodnie) p.push(ks.jasnosc > 60 ? "Księżyc jest jasny, więc słabe mgławice i galaktyki będą trudniejsze do zobaczenia."
      : "Księżyc nie przeszkadza zbyt mocno: spróbuj dojrzeć " + cele + " przez lornetkę.");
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
    ][poraRoku(d)];
    const lista = sezon.concat([["Wielki Wóz i Gwiazda Polarna", "Widoczne z Polski przez cały rok. Gwiazda Polarna wskazuje północ."]]);
    if (dzien >= 20261201 && dzien <= 20270331) {
      lista.push(["Jowisz", "Bardzo jasny, przez lornetkę widać jego największe księżyce."], ["Mars", "Pomarańczowy punkt, najlepiej późnym wieczorem i w nocy."]);
    }
    if (dzien >= 20261201 && dzien <= 20270228) lista.push(["Saturn", "Wieczorem po zachodniej stronie nieba. Pierścienie zobaczysz w teleskopie."]);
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

  async function odswiez() {
    const [lat, lon] = miasta[miasto];
    const wybraneMiasto = miasto;
    const wybranaGodzina = godzina;
    przycisk.disabled = true;
    przycisk.textContent = "Odświeżanie…";
    out.textContent = "Aktualizowanie prognozy…";
    try {
      const r = await fetch("https://api.open-meteo.com/v1/forecast?latitude=" + lat + "&longitude=" + lon +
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
      const godzinaTeraz = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Warsaw", hour: "2-digit", hourCycle: "h23" }).format(teraz));
      const minela = godzinaTeraz > Number(wybranaGodzina)
        ? "<p><em>Godzina " + wybranaGodzina + ":00 już dziś minęła. Wybierz późniejszą, jeśli jest na liście.</em></p>"
        : "";
      out.innerHTML = minela + '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:14px 0">' +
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
    calaPolska = false;
    pokazMape();
    odswiez();
  });
  selectGodzina.addEventListener("change", () => {
    godzina = selectGodzina.value;
    try { localStorage.setItem("niebo-godzina", godzina); } catch (e) {}
    odswiez();
  });
  przycisk.addEventListener("click", () => odswiez());
  odswiez();
  setInterval(odswiez, 10 * 60 * 1000);
})();
