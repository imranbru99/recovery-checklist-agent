export type TickRow = { done: boolean };

export function tickFraction(tasks: TickRow[]) {
  const total = tasks.length;
  const done = tasks.filter((task) => task.done).length;
  return { done, total, label: `${done} / ${total}` };
}

export function percentWidth(done: number, total: number) {
  if (total <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((done / total) * 100)));
}
