/* Shared history backend (Supabase). Fill these two values to switch from per-browser history
   to one global history that everyone sees. The anon key is designed to be public. */
(function (g) {
  const ITMC = (g.ITMC = g.ITMC || {});
  ITMC.CONFIG = { supabaseUrl: '', supabaseKey: '' };
})(globalThis);
