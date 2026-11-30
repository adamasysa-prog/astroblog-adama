NAPRAWA RESETOWANIA HASŁA — ASTROBLOG ADAMA

1. Wgraj admin.html do głównego folderu repozytorium GitHub, zastępując stary admin.html.
2. Wgraj reset-hasla.html do tego samego głównego folderu.
3. Nie nadpisuj supabase-config.js — zachowaj działający plik konfiguracyjny na GitHubie.
4. W Supabase (rodzic/opiekun): Authentication -> URL Configuration.
   Dodaj do Redirect URLs dokładnie:
   https://adamasysa-prog.github.io/astroblog-adama/reset-hasla.html
   Zapisz zmiany.
5. Otwórz admin.html, wpisz adres e-mail administratora i kliknij
   „Wyślij link do ustawienia nowego hasła”.
6. Otwórz najnowszą wiadomość od Supabase i kliknij link. Na stronie
   reset-hasla.html wpisz nowe hasło dwa razy i kliknij „Zapisz nowe hasło”.

Nie udostępniaj nikomu hasła ani klucza service_role. Nie wgrywaj pliku
supabase-config.js z lokalnego archiwum, jeśli zawiera teksty WSTAW_TUTAJ.
