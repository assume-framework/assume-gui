import type { Workspace } from './types';
import { createWorkspace, parseWorkspaceFile, serializeWorkspace } from './workspace';

/** All scenarios, see {@link WorkspaceFile}. */
export const WORKSPACE_KEY = 'scenarios';

/** The saved scenarios, or one fresh scenario if nothing (valid) was saved. */
export const loadWorkspace = (): Workspace => {
  const saved = localStorage.getItem(WORKSPACE_KEY);
  if (saved) {
    try {
      return parseWorkspaceFile(saved);
    } catch (e) {
      console.warn('Discarding unreadable saved scenarios', e);
      localStorage.removeItem(WORKSPACE_KEY);
    }
  }
  return createWorkspace();
};

export const saveWorkspace = (workspace: Workspace) => {
  localStorage.setItem(WORKSPACE_KEY, serializeWorkspace(workspace));
};
