import { useMemo } from 'react';
import EditSidebar, { type EditSidebarProps } from './NodeEditSidebar';
import GlobalSidebar, { type GlobalSidebarProps } from './GlobalSidebar';
import { useScenario } from '../../scenario/context';
import { CloseOutlined } from '@mui/icons-material';
import type { Selection } from '../graph/Graph';

interface SidebarProps extends GlobalSidebarProps {
  /** The node or edge to edit. Without one, the scenarios and file actions are shown. */
  selection: Selection | null;
}

/** The left sidebar of every view. */
export default function Sidebar({ selection, clearSelection, ...global }: SidebarProps) {
  const { config, issues, actions } = useScenario();

  const nodeData = useMemo((): EditSidebarProps | null => {
    if (!selection) return null;
    const item = selection.isEdge ? config.edges[selection.id] : config.nodes[selection.id];
    return item
      ? { id: item.id, type: item.type, data: item.data, isEdge: selection.isEdge }
      : null;
  }, [selection, config]);

  return (
    <aside className="flex h-full w-full max-w-xs shrink-0 flex-col border-r border-gray-300 select-none">
      <div className="min-h-0 grow overflow-y-auto">
        {nodeData ? (
          <>
            <div>
              <button
                type="button"
                aria-label="Close"
                onClick={clearSelection}
                className="float-right m-5 cursor-pointer"
              >
                <CloseOutlined />
              </button>
            </div>
            <EditSidebar
              id={nodeData.id}
              type={nodeData.type}
              data={nodeData.data}
              updateNodeValue={actions.updateValue}
              issues={issues[nodeData.id] ?? []}
            />
          </>
        ) : (
          <GlobalSidebar {...global} clearSelection={clearSelection} />
        )}
      </div>
    </aside>
  );
}
