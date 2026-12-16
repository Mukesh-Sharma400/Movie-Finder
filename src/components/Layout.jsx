import { Link, NavLink, Outlet, ScrollRestoration } from "react-router";
import { useFavourites } from "../useFavourites";

export default function Layout() {
  const favourites = useFavourites();
  const count = favourites.favourites.length;

  return (
    <>
      <header className="top">
        <Link to="/" className="brand">
          <img src="/icon.svg" alt="" width="32" height="32" />
          Movie Finder
        </Link>
        <NavLink to="/favourites" className="top-link">
          Favourites{count > 0 && ` (${count})`}
        </NavLink>
      </header>
      <main>
        {/* Pages read this with useOutletContext() */}
        <Outlet context={favourites} />
      </main>
      <footer>
        <p>
          Designed and developed by{" "}
          <a href="https://mukesh-sharma.vercel.app/">Mukesh Sharma</a>
        </p>
        <p>
          Movie data from <a href="https://www.omdbapi.com/">OMDb</a>
        </p>
      </footer>
      <ScrollRestoration />
    </>
  );
}
