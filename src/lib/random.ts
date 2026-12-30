export function between(low: number, high: number) {
  return low + Math.random() * (high - low);
}

export function pick<T>(list: readonly T[]) {
  return list[Math.floor(Math.random() * list.length)];
}

export function shuffle<T>(list: readonly T[]) {
  const mixed = [...list];
  for (let i = mixed.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [mixed[i], mixed[j]] = [mixed[j], mixed[i]];
  }
  return mixed;
}
