let nextId = 4;

const games = [
  {
    id: 1,
    title: "The Witcher 3: Wild Hunt",
    platform: "PC",
    genre: "RPG",
    status: "Completed",
    rating: 10
  },
  {
    id: 2,
    title: "Hades",
    platform: "Switch",
    genre: "Roguelike",
    status: "Playing",
    rating: 9
  },
  {
    id: 3,
    title: "Hollow Knight",
    platform: "PC",
    genre: "Metroidvania",
    status: "Backlog",
    rating: 8
  }
];

export const getAllGames = ({ search, status, limit } = {}) => {
  let result = [...games];

  if (search) {
    const query = search.toLowerCase();
    result = result.filter(
      (g) =>
        g.title.toLowerCase().includes(query) ||
        g.genre.toLowerCase().includes(query) ||
        g.platform.toLowerCase().includes(query)
    );
  }

  if (status) {
    const targetStatus = status.toLowerCase();
    result = result.filter((g) => g.status.toLowerCase() === targetStatus);
  }

  if (limit !== undefined) {
    const parsedLimit = Number(limit);
    if (!Number.isNaN(parsedLimit) && parsedLimit > 0) {
      result = result.slice(0, parsedLimit);
    }
  }

  return result;
};

export const getGameById = (id) => {
  return games.find((g) => g.id === id) || null;
};

export const createGame = (data) => {
  const newGame = {
    id: nextId++,
    title: data.title.trim(),
    platform: data.platform.trim(),
    genre: data.genre.trim(),
    status: data.status.trim(),
    rating: data.rating
  };
  games.push(newGame);
  return newGame;
};

export const updateGame = (id, data) => {
  const index = games.findIndex((g) => g.id === id);
  if (index === -1) return null;

  games[index] = {
    ...games[index],
    title: data.title.trim(),
    platform: data.platform.trim(),
    genre: data.genre.trim(),
    status: data.status.trim(),
    rating: data.rating
  };

  return games[index];
};

export const deleteGame = (id) => {
  const index = games.findIndex((g) => g.id === id);
  if (index === -1) return false;
  games.splice(index, 1);
  return true;
};
