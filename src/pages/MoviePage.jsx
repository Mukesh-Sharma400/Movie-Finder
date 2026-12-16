import { useOutletContext, useParams } from "react-router";
import { ErrorMessage } from "../components/Message";
import Poster from "../components/Poster";
import { getTypeName } from "../types";
import { useMovies } from "../useMovies";

export default function MoviePage() {
  const { id } = useParams();
  const { data: movie, error } = useMovies({ id });
  const { isFavourite, toggleFavourite } = useOutletContext();

  if (error) {
    return (
      <>
        <title>Movie Finder</title>
        <ErrorMessage error={error} />
      </>
    );
  }
  if (!movie) {
    return (
      <div className="movie" role="status">
        <div className="poster loading" />
        <p>Loading...</p>
      </div>
    );
  }

  const summary = [
    movie.year,
    getTypeName(movie.type),
    movie.runtime,
    movie.seasons &&
      `${movie.seasons} ${movie.seasons === "1" ? "season" : "seasons"}`,
    movie.rated,
  ].filter(Boolean);
  const trailerSearch = new URLSearchParams({
    search_query: `${movie.title} ${movie.year ?? ""} trailer`,
  });

  return (
    <article className="movie">
      <title>{`${movie.title} – Movie Finder`}</title>
      <Poster movie={movie} />
      <div>
        <h1>{movie.title}</h1>
        <p>{summary.join(" · ")}</p>
        {movie.genres.length > 0 && <p>{movie.genres.join(", ")}</p>}

        {movie.ratings.length > 0 && (
          <dl className="ratings">
            {movie.ratings.map(({ source, value }) => (
              <div key={source}>
                <dd>{value}</dd>
                <dt>{source}</dt>
              </div>
            ))}
          </dl>
        )}

        <div className="actions">
          <button type="button" onClick={() => toggleFavourite(movie)}>
            {isFavourite(id) ? "♥ Remove from favourites" : "♡ Add to favourites"}
          </button>
          <a href={`https://www.youtube.com/results?${trailerSearch}`}>
            Find trailer
          </a>
          <a href={`https://www.imdb.com/title/${id}/`}>View on IMDb</a>
        </div>

        {movie.plot && <p className="plot">{movie.plot}</p>}

        <dl className="facts">
          {movie.facts.map(([name, value]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </article>
  );
}
