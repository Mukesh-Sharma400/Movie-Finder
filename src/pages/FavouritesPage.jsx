import { Link, useOutletContext } from "react-router";
import Message from "../components/Message";
import MovieGrid from "../components/MovieGrid";

export default function FavouritesPage() {
  const { favourites } = useOutletContext();

  return (
    <>
      <title>Favourites – Movie Finder</title>
      {favourites.length > 0 ? (
        <>
          <h1>Favourites</h1>
          <p className="count">Saved in this browser</p>
          <MovieGrid movies={favourites} />
        </>
      ) : (
        <Message
          title="No favourites yet"
          text="Press the heart on any film or series to keep it here."
        >
          <Link to="/">Find something to watch</Link>
        </Message>
      )}
    </>
  );
}
