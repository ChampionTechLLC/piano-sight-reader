/** Milliseconds as seconds, e.g. 334 becomes "0.334s". */
export function formatSeconds(ms: number): string {
  return `${(ms / 1000).toFixed(3)}s`
}
