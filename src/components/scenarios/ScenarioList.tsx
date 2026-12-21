import {
  Add,
  ContentCopyOutlined,
  DeleteOutline,
  EditOutlined,
  ErrorOutline,
} from '@mui/icons-material';
import { useState, type KeyboardEvent } from 'react';
import { useWorkspace } from '../../scenario/workspaceContext';

interface ScenarioListProps {
  /** Called before another scenario is shown, so the editor can drop its selection. */
  onSwitch: () => void;
}

const iconButton =
  'cursor-pointer rounded p-1 text-gray-600 hover:bg-gray-200 hover:text-gray-900 disabled:cursor-not-allowed disabled:opacity-40';

/** Picks the scenario that all views work on, and adds, copies, renames and deletes scenarios. */
export default function ScenarioList({ onSwitch }: ScenarioListProps) {
  const { scenarios, activeId, actions } = useWorkspace();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');

  const startRename = (id: string, name: string) => {
    setEditingId(id);
    setDraft(name);
  };
  const finishRename = () => {
    if (editingId) actions.rename(editingId, draft);
    setEditingId(null);
  };
  const onRenameKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') finishRename();
    if (e.key === 'Escape') setEditingId(null);
    // Keep keys away from global handlers (Escape closes the editor, Delete removes nodes).
    e.stopPropagation();
  };

  const run = (action: () => void) => {
    onSwitch();
    action();
  };

  const remove = (id: string, name: string) => {
    if (!confirm(`Delete the scenario "${name}"? This cannot be undone.`)) return;
    run(() => actions.remove(id));
  };

  return (
    <section aria-labelledby="scenario-list-heading" className="px-4 py-4">
      <div className="mb-2 flex items-center justify-between px-2">
        <h2 id="scenario-list-heading" className="font-semibold">
          Scenarios
        </h2>
        <button
          type="button"
          className={iconButton}
          title="New scenario"
          aria-label="New scenario"
          onClick={() => run(() => actions.add())}
        >
          <Add fontSize="small" />
        </button>
      </div>
      <ul className="flex flex-col gap-1">
        {scenarios.map((e) => {
          const selected = e.id === activeId;
          const hasIssues = Object.keys(e.issues).length > 0;
          return (
            <li
              key={e.id}
              className={`group flex items-center rounded-lg border ${
                selected ? 'border-gray-300 bg-gray-100' : 'border-transparent hover:bg-gray-50'
              }`}
            >
              {e.id === editingId ? (
                <input
                  aria-label="Scenario name"
                  className="m-1 min-w-0 grow rounded border border-emerald-500 bg-white px-2 py-1"
                  value={draft}
                  autoFocus
                  onChange={(ev) => setDraft(ev.target.value)}
                  onBlur={finishRename}
                  onKeyDown={onRenameKey}
                />
              ) : (
                <button
                  type="button"
                  aria-current={selected ? 'true' : undefined}
                  title={
                    hasIssues
                      ? `${e.name}: has validation issues`
                      : `${e.name} (double-click to rename)`
                  }
                  className={`flex min-w-0 grow cursor-pointer items-center gap-1 px-2 py-1.5 text-left ${
                    selected ? 'font-semibold' : ''
                  }`}
                  onClick={() => run(() => actions.select(e.id))}
                  onDoubleClick={() => startRename(e.id, e.name)}
                >
                  {hasIssues && <ErrorOutline fontSize="small" className="text-red-600" />}
                  <span className="truncate">{e.name}</span>
                </button>
              )}
              <div
                className={`flex shrink-0 items-center pr-1 ${
                  selected ? '' : 'invisible group-focus-within:visible group-hover:visible'
                }`}
              >
                <button
                  type="button"
                  className={iconButton}
                  title="Rename"
                  aria-label={`Rename ${e.name}`}
                  onClick={() => startRename(e.id, e.name)}
                >
                  <EditOutlined fontSize="small" />
                </button>
                <button
                  type="button"
                  className={iconButton}
                  title="Duplicate"
                  aria-label={`Duplicate ${e.name}`}
                  onClick={() => run(() => actions.duplicate(e.id))}
                >
                  <ContentCopyOutlined fontSize="small" />
                </button>
                <button
                  type="button"
                  className={iconButton}
                  title={scenarios.length <= 1 ? 'The last scenario cannot be deleted' : 'Delete'}
                  aria-label={`Delete ${e.name}`}
                  disabled={scenarios.length <= 1}
                  onClick={() => remove(e.id, e.name)}
                >
                  <DeleteOutline fontSize="small" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
