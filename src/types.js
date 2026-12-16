const typeNames = { movie: "Film", series: "Series", episode: "Episode", game: "Game" };

export const getTypeName = (type) => typeNames[type];
