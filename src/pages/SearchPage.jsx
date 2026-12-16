import { Link, useNavigate, useSearchParams } from "react-router";
import Loading from "../components/Loading";
import Message, { ErrorMessage } from "../components/Message";
import MovieGrid from "../components/MovieGrid";
import { useMovies } from "../useMovies";

const FIRST_SEARCH = "Batman";
const types = [
  { value: "", name: "All" },
  { value: "movie", name: "Films" },
  { value: "series", name: "Series" },
];

// The search lives in the address, so it can be shared and Back works
const getLink = (q, type, page = 1) =>
  `/?${new URLSearchParams({
    q,
    ...(type && { type }),
    ...(page > 1 && { page }),
  })}`;

export default function SearchPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const q = searchParams.get("q")?.trim() ?? "";
  const type = searchParams.get("type") ?? "";
  const page = Number(searchParams.get("page") ?? 1);

  function handleSubmit(event) {
    event.preventDefault();
    const text = new FormData(event.currentTarget).get("q").trim();
    navigate(text ? getLink(text, type) : "/");
  }

  return (
    <>
      <title>{q ? `${q} – Movie Finder` : "Movie Finder"}</title>
      <form role="search" className="search" onSubmit={handleSubmit}>
        {/* The key fills the box again when you go back to an older search */}
        <input
          key={q}
          type="search"
          name="q"
          defaultValue={q}
          maxLength={100}
          placeholder="Film or series name"
          aria-label="Film or series name"
        />
        <button type="submit">Search</button>
      </form>
      <nav className="types" aria-label="Show">
        {types.map(({ value, name }) => (
          <Link
            key={value}
            to={getLink(q || FIRST_SEARCH, value)}
            aria-current={value === type ? "true" : undefined}
          >
            {name}
          </Link>
        ))}
      </nav>
      <Results q={q || FIRST_SEARCH} type={type} page={page} />
    </>
  );
}

function Results({ q, type, page }) {
  const { data, error } = useMovies({
    // "Alien" and "alien" find the same things, so let them share a saved answer
    search: q.toLowerCase(),
    ...(type && { type }),
    ...(page !== 1 && { page }),
  });

  if (error) return <ErrorMessage error={error} />;
  if (data?.movies.length === 0) {
    return (
      <Message
        title={`Nothing found for “${q}”`}
        text="Check the spelling, or try just one word from the title."
      />
    );
  }

  return (
    <>
      <h1>{q}</h1>
      <p className="count">
        {data
          ? `${data.total.toLocaleString("en")} ${data.total === 1 ? "title" : "titles"}`
          : "Searching..."}
      </p>
      {data ? <MovieGrid movies={data.movies} /> : <Loading />}
      {data?.pages > 1 && (
        <nav className="pages" aria-label="Pages">
          {page > 1 && <Link to={getLink(q, type, page - 1)}>Previous</Link>}
          <span>
            Page {page} of {data.pages}
          </span>
          {page < data.pages && <Link to={getLink(q, type, page + 1)}>Next</Link>}
        </nav>
      )}
    </>
  );
}
