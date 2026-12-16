import { useState } from "react";

// Some movies have no poster, and some poster links no longer work
export default function Poster({ movie }) {
  const [brokenPoster, setBrokenPoster] = useState(null);

  if (!movie.poster || movie.poster === brokenPoster) {
    return (
      <div className="poster poster-missing" aria-hidden="true">
        {movie.title}
      </div>
    );
  }
  return (
    <img
      className="poster"
      src={movie.poster}
      alt=""
      width="300"
      height="444"
      loading="lazy"
      onError={() => setBrokenPoster(movie.poster)}
    />
  );
}
