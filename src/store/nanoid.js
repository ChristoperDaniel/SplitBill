// Simple unique ID generator (no external dependency needed)
let counter = 0;
export const nanoid = () => {
  counter++;
  return Date.now().toString(36) + counter.toString(36) + Math.random().toString(36).slice(2, 7);
};

