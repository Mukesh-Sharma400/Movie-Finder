import { useEffect, useState } from "react";

// Pages already seen, so that going back is instant and keeps your place
const saved = new Map();

// Gets data from api/movies.js, for example useMovies({ search: "alien" }).
// Returns { data } when it works, { error } when it doesn't, and {} while loading.
export function useMovies(params) {
  const url = `/api/movies?${new URLSearchParams(params)}`;
  const [result, setResult] = useState({});

  useEffect(() => {
    if (saved.has(url)) return;
    const controller = new AbortController();

    async function load() {
      try {
        const response = await fetch(url, { signal: controller.signal });
        const data = await response.json();
        if (response.ok) saved.set(url, { url, data });
        setResult(saved.get(url) ?? { url, error: data.error ?? "unknown" });
      } catch {
        if (!controller.signal.aborted) setResult({ url, error: "unknown" });
      }
    }

    load();
    return () => controller.abort();
  }, [url]);

  if (saved.has(url)) return saved.get(url);
  // The last result stays until the new one arrives, so don't show it on a new page
  return result.url === url ? result : {};
}
