export const OPEN_SEARCH_EVENT = "changuito:buscar";

export function openSearch() {
  window.dispatchEvent(new Event(OPEN_SEARCH_EVENT));
}
