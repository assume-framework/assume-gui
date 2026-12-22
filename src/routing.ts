/**
 * The URL holds the open view as its path and the selected scenario as a query parameter, e.g.
 * `/inspect?scenario=<id>`, so that both survive a reload. No router library, just the history API.
 */
import type { View } from './components/types';

const VIEW_PATHS: Record<View, string> = { Build: '/build', Run: '/run', Inspect: '/inspect' };
const SCENARIO_PARAM = 'scenario';

/** The view a path names, or `null` for any other path, e.g. `/`. */
function viewOfPath(pathname: string): View | null {
  const path = pathname.replace(/\/+$/, '').toLowerCase();
  return (Object.keys(VIEW_PATHS) as View[]).find((v) => VIEW_PATHS[v] === path) ?? null;
}

/** The view in the current URL, `Build` if it names none. */
export const viewFromUrl = (): View => viewOfPath(window.location.pathname) ?? 'Build';

/** The scenario id in the current URL, if any. It may name no scenario. */
export const scenarioFromUrl = (): string | null =>
  new URLSearchParams(window.location.search).get(SCENARIO_PARAM);

/**
 * Brings the URL in line with the view and scenario. Changing to another view adds a history entry,
 * so that the back button returns to the previous view. Anything else, such as another scenario or
 * a path that names no view, replaces the current entry.
 */
export function syncUrl(view: View, scenarioId: string) {
  const { pathname, search, hash } = window.location;
  const params = new URLSearchParams(search);
  params.set(SCENARIO_PARAM, scenarioId);
  const url = `${VIEW_PATHS[view]}?${params.toString()}${hash}`;
  if (url === pathname + search + hash) return;
  const current = viewOfPath(pathname);
  if (current !== null && current !== view) window.history.pushState(null, '', url);
  else window.history.replaceState(null, '', url);
}
