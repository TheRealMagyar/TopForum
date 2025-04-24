export const getNonImmutableRooms = async () => {
  const response = await fetch("/api/forum/categories/getNonImmutableRooms"); // Az API útvonala
  return await response.json();
};
