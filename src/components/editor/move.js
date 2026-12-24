// A copy of the list with one entry swapped with its neighbour
export const move = (items, index, step) => {
  const next = [...items];
  [next[index], next[index + step]] = [next[index + step], next[index]];
  return next;
};
