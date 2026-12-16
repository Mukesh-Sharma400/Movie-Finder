import { useState } from "react";

const STORAGE_KEY = "movie-finder-favourites";

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved.filter((movie) => movie?.id) : [];
  } catch {
    return [];
  }
}

// Favourites are kept in this browser only
export function useFavourites() {
  const [favourites, setFavourites] = useState(load);

  const isFavourite = (id) => favourites.some((movie) => movie.id === id);

  function toggleFavourite({ id, title, year, type, poster }) {
    const next = isFavourite(id)
      ? favourites.filter((movie) => movie.id !== id)
      : [{ id, title, year, type, poster }, ...favourites];
    setFavourites(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage can be turned off: favourites then last until the page is closed
    }
  }

  return { favourites, isFavourite, toggleFavourite };
}
