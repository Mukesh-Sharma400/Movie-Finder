// The browser asks this function for movies, and this function asks OMDb.
// That keeps the API key on the server, where visitors can't see it.

const API_URL = "https://www.omdbapi.com/";
const PAGE_SIZE = 10; // set by OMDb
const LAST_PAGE = 100; // set by OMDb

class ApiError extends Error {
  constructor(status, code) {
    super(code);
    this.status = status;
    this.code = code;
  }
}

async function callOmdb(params) {
  const apikey = process.env.OMDB_API_KEY;
  if (!apikey) throw new ApiError(500, "missing-key");

  const response = await fetch(
    `${API_URL}?${new URLSearchParams({ ...params, apikey })}`
  );
  const data = await response.json();
  if (data.Response === "True") return data;

  const message = data.Error ?? "";
  if (/not found|incorrect imdb id|error getting data/i.test(message)) {
    throw new ApiError(404, "not-found");
  }
  if (/too many results/i.test(message)) throw new ApiError(400, "too-short");
  console.error("OMDb error:", response.status, message);
  if (/limit/i.test(message)) throw new ApiError(429, "limit-reached");
  throw new ApiError(502, "omdb-error");
}

// OMDb writes "N/A" when it doesn't know something
const known = (value) => (value && value !== "N/A" ? value : null);

const toCard = (movie) => ({
  id: movie.imdbID,
  title: movie.Title,
  year: known(movie.Year),
  type: movie.Type,
  poster: known(movie.Poster),
});

async function getSearch(searchParams) {
  const s = searchParams.get("search").trim().slice(0, 100);
  const type = searchParams.get("type");
  const page = Number(searchParams.get("page") ?? 1);
  if (
    !s ||
    (type && !["movie", "series"].includes(type)) ||
    !Number.isInteger(page) ||
    page < 1 ||
    page > LAST_PAGE
  ) {
    throw new ApiError(400, "bad-request");
  }

  try {
    const data = await callOmdb({ s, page, ...(type && { type }) });
    const total = Number(data.totalResults);
    // OMDb sometimes lists the same movie twice
    const movies = new Map(data.Search.map((m) => [m.imdbID, toCard(m)]));
    return {
      movies: [...movies.values()],
      total,
      pages: Math.min(Math.ceil(total / PAGE_SIZE), LAST_PAGE),
    };
  } catch (error) {
    if (error.code === "not-found") return { movies: [], total: 0, pages: 0 };
    throw error;
  }
}

async function getMovie(id) {
  if (!/^tt\d{7,10}$/.test(id)) throw new ApiError(404, "not-found");
  const movie = await callOmdb({ i: id, plot: "full" });
  return {
    ...toCard(movie),
    plot: known(movie.Plot),
    rated: known(movie.Rated),
    runtime: known(movie.Runtime),
    seasons: known(movie.totalSeasons),
    genres: known(movie.Genre)?.split(", ") ?? [],
    ratings: (movie.Ratings ?? []).map(({ Source, Value }) => ({
      source: Source === "Internet Movie Database" ? "IMDb" : Source,
      value: Value,
    })),
    facts: [
      ["Director", known(movie.Director)],
      ["Writer", known(movie.Writer)],
      ["Cast", known(movie.Actors)],
      ["Released", known(movie.Released)],
      ["Language", known(movie.Language)],
      ["Country", known(movie.Country)],
      ["Awards", known(movie.Awards)],
      ["Box office", known(movie.BoxOffice)],
    ].filter(([, value]) => value),
  };
}

// Use it like this: /api/movies?search=alien&type=movie&page=2
// or like this: /api/movies?id=tt0078748
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url, "http://localhost");
    // Extra parts in the address would each be saved, and counted, separately
    const allowed = searchParams.has("id") ? ["id"] : ["search", "type", "page"];
    if (
      (!searchParams.has("id") && !searchParams.has("search")) ||
      [...searchParams.keys()].some((name) => !allowed.includes(name))
    ) {
      throw new ApiError(400, "bad-request");
    }
    const data = searchParams.has("id")
      ? await getMovie(searchParams.get("id"))
      : await getSearch(searchParams);
    return Response.json(data, {
      headers: {
        // Vercel keeps each answer for a day, to make fewer requests
        "Cache-Control":
          "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
      },
    });
  } catch (error) {
    if (!(error instanceof ApiError)) console.error(error.message);
    return Response.json(
      { error: error.code ?? "omdb-error" },
      {
        status: error.status ?? 502,
        headers: { "Cache-Control": "no-store" },
      }
    );
  }
}
