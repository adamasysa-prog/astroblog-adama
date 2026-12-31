
(function () {
  const url = window.SUPABASE_URL;
  const key = window.SUPABASE_ANON_KEY;
  const forms = document.querySelectorAll(".comment-form");
  const lists = document.querySelectorAll(".comments-list");

  if (!url || !key || url.includes("WSTAW_TUTAJ") || key.includes("WSTAW_TUTAJ")) {
    lists.forEach(el => {
      el.textContent = "Komentarze będą dostępne po skonfigurowaniu połączenia z bazą.";
    });

    forms.forEach(form => {
      const status = form.querySelector(".comment-status");
      const button = form.querySelector("button");

      if (status) {
        status.textContent = "Administrator musi najpierw uzupełnić konfigurację Supabase.";
      }
      if (button) button.disabled = true;
    });
    return;
  }

  if (!window.supabase) {
    lists.forEach(el => {
      el.textContent = "Nie udało się załadować modułu komentarzy.";
    });
    return;
  }

  const client = window.supabase.createClient(url, key);

  const esc = value => String(value ?? "");

  const formatDate = value => {
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? "" : d.toLocaleString("pl-PL");
  };

  async function loadComments(slug, container) {
    if (!container) {
      console.error("Nie znaleziono kontenera komentarzy dla:", slug);
      return;
    }

    container.textContent = "Ładowanie komentarzy…";

    try {
      const pobierz = pola => client
        .from("comments")
        .select(pola)
        .eq("article_slug", slug)
        .eq("status", "approved")
        .order("created_at", { ascending: false })
        .limit(100);

      let { data, error } = await pobierz("nickname, body, created_at, badge");
      if (error) ({ data, error } = await pobierz("nickname, body, created_at"));

      if (error) {
        console.error("Błąd pobierania komentarzy:", error);
        container.textContent = "Nie udało się pobrać komentarzy.";
        return;
      }

      container.replaceChildren();

      if (!data || data.length === 0) {
        container.textContent =
          "Nie ma jeszcze opublikowanych komentarzy. Możesz dodać pierwszy!";
        return;
      }

      data.forEach(item => {
        const card = document.createElement("article");
        card.className = "comment-card";

        const meta = document.createElement("div");
        meta.className = "comment-meta";
        meta.textContent =
          esc(item.nickname) + (item.badge ? " " + item.badge : "") + " · " + formatDate(item.created_at);

        const body = document.createElement("p");
        body.textContent = esc(item.body);

        card.append(meta, body);
        container.append(card);
      });
    } catch (error) {
      console.error("Nieoczekiwany błąd pobierania komentarzy:", error);
      container.textContent = "Wystąpił problem z połączeniem.";
    }
  }

  forms.forEach(form => {
    const slug = form.dataset.article;
    const status = form.querySelector(".comment-status");
    const button = form.querySelector("button");
    const commentList = form.parentElement
      ? form.parentElement.querySelector(".comments-list")
      : null;

    if (!slug || !status || !button) {
      console.error("Niekompletny formularz komentarzy:", form);
      return;
    }

    const cooldownKey = "astroblog-comment-last-" + slug;

    loadComments(slug, commentList);

    form.addEventListener("submit", async event => {
      event.preventDefault();

      const nickname = form.elements.nickname.value.trim();
      const body = form.elements.body.value.trim();

      if (form.elements.website.value) return;

      if (
        !nickname ||
        nickname.length > 24 ||
        !body ||
        body.length > 1000
      ) {
        status.textContent = "Sprawdź pseudonim i treść komentarza.";
        return;
      }

      const last = Number(sessionStorage.getItem(cooldownKey) || 0);

      if (Date.now() - last < 60000) {
        status.textContent =
          "Odczekaj chwilę przed wysłaniem kolejnego komentarza.";
        return;
      }

      button.disabled = true;
      status.textContent = "Wysyłanie…";

      try {
        const { error } = await client.from("comments").insert({
          nickname,
          body,
          article_slug: slug,
          status: "pending",
          ...(localStorage.getItem("nr-token") ? { player_token: localStorage.getItem("nr-token") } : {})
        });

        if (error) {
          console.error("Błąd Supabase podczas zapisu:", {
            message: error.message,
            code: error.code,
            details: error.details,
            hint: error.hint
          });

          status.textContent =
            "Błąd zapisu komentarza. Szczegóły znajdziesz w konsoli przeglądarki.";

          return;
        }

        sessionStorage.setItem(cooldownKey, String(Date.now()));
        form.reset();

        status.textContent =
          "Dziękuję! Komentarz czeka na zatwierdzenie.";

      } catch (error) {
        console.error("Nieoczekiwany błąd wysyłania:", error);

        status.textContent =
          "Wystąpił problem z połączeniem. Spróbuj ponownie.";

      } finally {
        button.disabled = false;
      }
    });
  });
})();
