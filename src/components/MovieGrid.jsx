import { Link, useOutletContext } from "react-router";
import { getTypeName } from "../types";
import Poster from "./Poster";

export default function MovieGrid({ movies }) {
  const { isFavourite, toggleFavourite } = useOutletContext();

  return (
    <ul className="grid">
      {movies.map((movie) => (
        <li key={movie.id} className="card">
          <Link to={`/title/${movie.id}`}>
            <Poster movie={movie} />
            <h2>{movie.title}</h2>
            <p>{[movie.year, getTypeName(movie.type)].filter(Boolean).join(" · ")}</p>
          </Link>
          <button
            type="button"
            className="heart"
            aria-pressed={isFavourite(movie.id)}
            aria-label={`Favourite ${movie.title}`}
            onClick={() => toggleFavourite(movie)}
          >
            {isFavourite(movie.id) ? "♥" : "♡"}
          </button>
        </li>
      ))}
    </ul>
  );
}
