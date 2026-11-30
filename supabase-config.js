/*
  Publiczna konfiguracja Supabase.
  - SUPABASE_URL: sam adres projektu, BEZ końcówki /rest/v1/
  - SUPABASE_ANON_KEY: publishable key (albo starszy anon public key)
  NIGDY nie wklejaj service_role key ani hasła do bazy danych.
*/
window.SUPABASE_URL = "https://irelbanqradyautrndfm.supabase.co";
window.SUPABASE_ANON_KEY = "sb_publishable_FGMjlK4-S4y7LewT1ca48A_J2dugpwI";

// Zabezpieczenie: jeśli ktoś wklei adres z końcówką /rest/v1/ lub ukośnikiem, obetnij ją.
window.SUPABASE_URL = String(window.SUPABASE_URL).replace(/\/rest\/v1\/?$/, "").replace(/\/+$/, "");
