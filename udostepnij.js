/*
  Przyciski „Udostępnij” pod każdym artykułem ASTROBLOGA ADAMA.
  Zwykłe linki: nic nie jest pobierane z Facebooka ani WhatsAppa, dopóki ktoś nie kliknie.
*/
(function () {
  var miejsce = document.querySelector("section.comments-area") || document.querySelector("nav.ab-czytaj");
  if (!miejsce) return;

  var kanoniczny = document.querySelector('link[rel="canonical"]');
  var adres = kanoniczny ? kanoniczny.href : location.href.split("#")[0];
  var og = document.querySelector('meta[property="og:title"]');
  var tytul = og ? og.content : document.title;

  var ramka = document.createElement("div");
  ramka.className = "ab-udostepnij";
  var napis = document.createElement("p");
  napis.textContent = "🚀 Podoba Ci się? Pokaż to innym!";
  ramka.appendChild(napis);

  function link(tekst, href) {
    var a = document.createElement("a");
    a.textContent = tekst;
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener";
    ramka.appendChild(a);
  }
  function przycisk(tekst, akcja) {
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = tekst;
    b.addEventListener("click", function () { akcja(b); });
    ramka.appendChild(b);
  }

  // Na telefonie: systemowe okno udostępniania
  if (navigator.share) {
    przycisk("📤 Udostępnij", function () {
      navigator.share({ title: tytul, url: adres }).catch(function () {});
    });
  }
  link("WhatsApp", "https://wa.me/?text=" + encodeURIComponent(tytul + " " + adres));
  link("Facebook", "https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(adres));
  if (navigator.clipboard) {
    przycisk("🔗 Kopiuj link", function (b) {
      navigator.clipboard.writeText(adres).then(function () {
        b.textContent = "✅ Skopiowano!";
      }, function () {
        b.textContent = "Nie udało się skopiować";
      }).then(function () {
        setTimeout(function () { b.textContent = "🔗 Kopiuj link"; }, 2500);
      });
    });
  }
  miejsce.parentNode.insertBefore(ramka, miejsce);
})();
