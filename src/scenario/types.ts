/**
 * Scenario model.
 *
 * A scenario is split into two independent parts:
 *
 * - {@link ScenarioConfig}: *what* is simulated. Entities, their parameters and how they are
 *   connected. This is the only part that is sent to the backend.
 * - {@link GraphLayout}: *how it is drawn*. Node positions and edge handles. Purely cosmetic, it
 *   never leaves the browser.
 *
 * Transient UI state (selection, validation issues, measured node sizes) lives in neither.
 */
/** Editable parameters of one entity. Values are strings, exactly as the user typed them. */
export interface ConfigData {
  name: string;
  [key: string]: string;
}

export interface ConfigNode {
  id: string;
  type: string;
  data: ConfigData;
}

/**
 * A connection between two entities. The backend reads source and target from the edge id
 * (`<source>#<sourceHandle>#<target>#<targetHandle>`), see {@link edgeId}.
 */
export interface ConfigEdge {
  id: string;
  type: string;
  source: string;
  target: string;
  data: ConfigData;
}

export interface ScenarioConfig {
  nodes: Record<string, ConfigNode>;
  edges: Record<string, ConfigEdge>;
}

export interface EdgeHandles {
  sourceHandle?: string | null;
  targetHandle?: string | null;
}

export interface GraphLayout {
  nodes: Record<string, { x: number; y: number }>;
  edges: Record<string, EdgeHandles>;
}

export interface Scenario {
  config: ScenarioConfig;
  layout: GraphLayout;
}

export const SCENARIO_FORMAT = 'assume-gui/scenario';

/** What is stored in `localStorage` and in downloaded files. */
export interface ScenarioFile extends Scenario {
  format: typeof SCENARIO_FORMAT;
  version: 1;
}

/** A problem with one field of an entity, reported by validation. */
export interface ConfigIssue {
  field: string;
  message: string;
}

/** Validation issues by node or edge id. */
export type Issues = Record<string, ConfigIssue[]>;

/** One named scenario of the workspace. */
export interface ScenarioEntry {
  id: string;
  name: string;
  scenario: Scenario;
  /** Validation issues of the last submission. Not saved. */
  issues: Issues;
}

/** All scenarios the user works on, and the one shown in the editor. */
export interface Workspace {
  scenarios: ScenarioEntry[];
  activeId: string;
}

export const WORKSPACE_FORMAT = 'assume-gui/workspace';

/** What is stored in `localStorage`: every scenario, without issues. */
export interface WorkspaceFile {
  format: typeof WORKSPACE_FORMAT;
  version: 1;
  activeId: string;
  scenarios: ({ id: string; name: string } & Scenario)[];
}
