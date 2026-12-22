import type { ScenarioEntry } from './types';
import { createScenarios, parseWorkspaceFile, serializeWorkspace } from './workspace';

/** All scenarios, see {@link WorkspaceFile}. */
export const WORKSPACE_KEY = 'scenarios';

/** The saved scenarios, or one fresh scenario if nothing (valid) was saved. */
export const loadScenarios = (): ScenarioEntry[] => {
  const saved = localStorage.getItem(WORKSPACE_KEY);
  if (saved) {
    try {
      return parseWorkspaceFile(saved);
    } catch (e) {
      console.warn('Discarding unreadable saved scenarios', e);
      localStorage.removeItem(WORKSPACE_KEY);
    }
  }
  return createScenarios();
};

export const saveScenarios = (scenarios: ScenarioEntry[]) => {
  localStorage.setItem(WORKSPACE_KEY, serializeWorkspace(scenarios));
};
