// anime.js (5.0.0, import map) is loaded once, lazily, off the critical path.
// Callers await loadAnime() and fall back to native behaviour when it resolves to null.
let animeP = null;
export const loadAnime = () => (animeP ??= import("animejs").catch(() => (animeP = null)));
