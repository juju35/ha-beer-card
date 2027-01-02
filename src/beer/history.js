// The last 7 days of the gravity and temperature sensors, read from Home Assistant's history and shared by the cards
// of the page. Asked again every 10 minutes, while a curve is shown.
export const WEEK_MS = 7 * 86_400_000;
const HISTORY_TTL = 600_000;
const RETRY_DELAY = 60_000;
const BUCKETS = 84; // one point every two hours

const beerHistory = {
  cards: new Set(),
  // entity → { at, rows: [[ms, state]] | null, pending }
  data: new Map(),
};

export const watchHistory = (card) => beerHistory.cards.add(card);
export const unwatchHistory = (card) => beerHistory.cards.delete(card);
export const historyOf = (id) => beerHistory.data.get(id) ?? null;

export async function ensureHistory(hass, ids, now = Date.now()) {
  if (typeof hass?.callWS !== "function") return;
  const missing = [...new Set(ids)].filter((id) => {
    const d = beerHistory.data.get(id);
    return !d || (!d.pending && now >= d.refreshAt);
  });
  if (!missing.length) return;
  for (const id of missing) beerHistory.data.set(id, { at: now, rows: null, ...beerHistory.data.get(id), pending: true });
  let answer = null;
  try {
    answer = await hass.callWS({
      type: "history/history_during_period",
      start_time: new Date(now - WEEK_MS).toISOString(),
      end_time: new Date(now).toISOString(),
      entity_ids: missing,
      include_start_time_state: true,
      significant_changes_only: false,
      minimal_response: true,
      no_attributes: true,
    });
  } catch (_e) {
    // No recorder: the card says there is no history.
  }
  for (const id of missing) {
    if (!answer) {
      // Keep the original time axis when reusing the last successful readings.
      const entry = beerHistory.data.get(id);
      entry.rows ??= [];
      entry.pending = false;
      entry.refreshAt = now + RETRY_DELAY;
      continue;
    }
    const rows = (answer[id] ?? []).map((r) => [(r.lu ?? r.lc) * 1000, r.s]);
    beerHistory.data.set(id, { at: now, rows, pending: false, refreshAt: now + HISTORY_TTL });
  }
  for (const card of beerHistory.cards) card._render();
}

// The history of an entity as [share of the week, value] points: the last value of each two hours, held to the end.
// Null until the answer is in; empty with less than two readings.
// Worked out once per answer.
export function historyPoints(entry, key, convert) {
  if (!entry?.rows) return null;
  entry.points ??= {};
  entry.points[key] ??= weekPoints(entry, convert);
  return entry.points[key];
}

function weekPoints(entry, convert) {
  const from = entry.at - WEEK_MS;
  const buckets = new Map();
  let count = 0;
  for (const [t, s] of entry.rows) {
    const v = convert(s);
    if (v == null) continue;
    count++;
    const x = Math.max(0, Math.min(1, (t - from) / WEEK_MS));
    buckets.set(Math.min(BUCKETS - 1, Math.floor(x * BUCKETS)), [x, v]);
  }
  if (count < 2) return [];
  const pts = [...buckets.entries()].sort((a, b) => a[0] - b[0]).map((e) => e[1]);
  const last = pts.at(-1);
  if (last[0] < 1) pts.push([1, last[1]]);
  return pts;
}
