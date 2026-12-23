// Sekcja „Dzisiejsze niebo”. Pogoda: Open-Meteo (bez klucza), odświeżanie co 15 minut.
(function () {
  const box = document.getElementById("dzisiejsze-niebo");
  if (!box) return;
  const miasta = { Warszawa: [52.23, 21.01], Kraków: [50.06, 19.94], Gdańsk: [54.35, 18.65], Wrocław: [51.11, 17.04], Poznań: [52.41, 16.93], Łódź: [51.76, 19.46], Katowice: [50.26, 19.02], Lublin: [51.25, 22.57], Białystok: [53.13, 23.16], Szczecin: [53.43, 14.55], Rzeszów: [50.04, 22.0] };
  let miasto = "Warszawa";
  try { const m = localStorage.getItem("niebo-miasto"); if (miasta[m]) miasto = m; } catch (e) {}

  box.style.cssText = "max-width:900px;margin:25px auto;padding:22px;border:1px solid #42a5f5;border-radius:16px;background:linear-gradient(150deg,#0f2440,#1b1740);color:#e5efff;text-align:left";
  box.innerHTML = '<h2 style="margin:0 0 10px;color:#80c4ff">🌌 Dzisiejsze niebo</h2>' +
    '<label>Miejscowość: <select style="padding:6px;border-radius:6px">' + Object.keys(miasta).map(m => "<option>" + m + "</option>").join("") + "</select></label>" +
    '<div aria-live="polite">Ładowanie pogody…</div>';
  const select = box.querySelector("select"), out = box.querySelector("div");
  select.value = miasto;

  function ksiezyc(d) {
    const okres = 29.530588853;
    const wiek = (((d / 86400000 + 2440587.5 - 2451550.26) % okres) + okres) % okres;
    const jasnosc = Math.round((1 - Math.cos(2 * Math.PI * wiek / okres)) * 50);
    const nazwa = jasnosc < 3 ? "nów" : jasnosc > 97 ? "pełnia" : (wiek < okres / 2 ? "przybywa" : "ubywa");
    return { jasnosc, nazwa };
  }

  function porady(chmury, opad, ks, d) {
    const p = [];
    if (opad > 0 || chmury > 75) p.push("Dziś niebo raczej zasłonięte. To dobry wieczór na artykuł lub quiz.");
    else if (chmury > 35) p.push("Szukaj przerw w chmurach: najłatwiej dojrzysz Księżyc i jasne planety.");
    else p.push("Zapowiada się niezłe niebo. Daj oczom 20 minut na przyzwyczajenie się do ciemności.");
    p.push(ks.jasnosc > 60 ? "Księżyc świeci mocno: obejrzyj go przez lornetkę. Słabe mgławice będą trudniejsze."
      : "Księżyc nie przeszkadza zbyt mocno: spróbuj dojrzeć Plejady i Wielką Mgławicę w Andromedzie.");
    const mies = d.getMonth();
    p.push(["Zimą szukaj Oriona, Syriusza i Plejad.", "Wiosną szukaj Lwa i Arktura.", "Latem szukaj Trójkąta Letniego i Drogi Mlecznej.", "Jesienią szukaj Kwadratu Pegaza i Andromedy."][Math.floor(((mies + 1) % 12) / 3)]);
    const dzien = d.getFullYear() * 10000 + (mies + 1) * 100 + d.getDate();
    if (dzien >= 20261201 && dzien <= 20270331) p.push("Planety: jasny Jowisz wieczorem i w nocy, Saturn wieczorem.");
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
    return '<h3>🔭 Co jest dziś na niebie?</h3><p>Te obiekty są tam także wtedy, gdy zasłaniają je chmury. Wróć do nich przy lepszej pogodzie.</p><ul>' +
      lista.map(o => "<li><strong>" + o[0] + "</strong>: " + o[1] + "</li>").join("") + "</ul>";
  }

  const kafel = (nazwa, wartosc) => '<div style="background:#ffffff12;border-radius:10px;padding:10px">' + nazwa + '<br><strong style="font-size:22px">' + wartosc + "</strong></div>";

  async function odswiez() {
    const [lat, lon] = miasta[miasto], wybrane = miasto;
    try {
      const r = await fetch("https://api.open-meteo.com/v1/forecast?latitude=" + lat + "&longitude=" + lon +
        "&current=temperature_2m,relative_humidity_2m,cloud_cover,wind_speed_10m,precipitation&hourly=cloud_cover&daily=sunset&timezone=Europe%2FWarsaw&forecast_days=1");
      if (!r.ok) throw new Error(r.status);
      const j = await r.json();
      if (wybrane !== miasto) return;
      const c = j.current, teraz = new Date(), ks = ksiezyc(teraz);
      const wieczor = j.hourly.cloud_cover[21];
      const warunki = c.precipitation > 0 || c.cloud_cover > 75 ? "słabe" : c.cloud_cover > 35 ? "średnie" : "dobre";
      out.innerHTML = '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:14px 0">' +
        kafel("🌡️ Temperatura", Math.round(c.temperature_2m) + " °C") + kafel("💧 Wilgotność", c.relative_humidity_2m + "%") +
        kafel("☁️ Chmury teraz", c.cloud_cover + "%") + kafel("🕘 Chmury ok. 21:00", wieczor + "%") +
        kafel("💨 Wiatr", Math.round(c.wind_speed_10m) + " km/h") + kafel("🌙 Księżyc (" + ks.nazwa + ")", ks.jasnosc + "%") +
        kafel("🌇 Zachód Słońca", j.daily.sunset[0].slice(11, 16)) + kafel("🔭 Warunki teraz", warunki) + "</div>" +
        "<strong>Co dziś obserwować?</strong><ul>" + porady(wieczor, c.precipitation, ks, teraz).map(t => "<li>" + t + "</li>").join("") + "</ul>" +
        obiekty(teraz) + '<small>Aktualizacja: ' + teraz.toLocaleString("pl-PL") + ' · Pogoda: <a style="color:#80c4ff" href="https://open-meteo.com/">Open-Meteo</a></small>';
    } catch (e) {
      out.innerHTML = "<p>Nie udało się pobrać pogody. Spróbujemy ponownie za kilka minut.</p>" + obiekty(new Date());
    }
  }

  select.addEventListener("change", () => {
    miasto = select.value;
    try { localStorage.setItem("niebo-miasto", miasto); } catch (e) {}
    out.textContent = "Ładowanie pogody…";
    odswiez();
  });
  odswiez();
  setInterval(odswiez, 15 * 60 * 1000);
})();
