import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';

const MIN_WIDTH = 280;
const KEYBOARD_STEP = 20;

/** At most half the window, so the main view stays usable. */
const maxWidth = () => Math.max(MIN_WIDTH, Math.round(window.innerWidth / 2));

const loadWidth = (storageKey: string, fallback: number) => {
  const saved = Number(localStorage.getItem(storageKey));
  return saved >= MIN_WIDTH ? saved : fallback;
};

interface ResizablePanelProps {
  /** Where the width is kept in `localStorage`. */
  storageKey: string;
  defaultWidth: number;
  /** Names the drag handle for screen readers. */
  label: string;
  /** A closed panel is only hidden, so its content keeps its state. */
  open: boolean;
  children: ReactNode;
}

/** A panel on the right of the page, resized by dragging its left edge or with the arrow keys. */
export default function ResizablePanel({
  storageKey,
  defaultWidth,
  label,
  open,
  children,
}: ResizablePanelProps) {
  const [width, setWidth] = useState(() => loadWidth(storageKey, defaultWidth));
  const panelRef = useRef<HTMLElement | null>(null);
  const dragStart = useRef<{ x: number; width: number } | null>(null);

  // The shown width, which is below `width` if the window has become too small for it.
  const shownWidth = () => panelRef.current?.offsetWidth ?? width;

  const resize = (next: number) => {
    const clamped = Math.round(Math.min(maxWidth(), Math.max(MIN_WIDTH, next)));
    setWidth(clamped);
    localStorage.setItem(storageKey, String(clamped));
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    // With the pointer captured, the drag continues over the graph and the Grafana iframe.
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStart.current = { x: e.clientX, width: shownWidth() };
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const start = dragStart.current;
    if (start) resize(start.width + start.x - e.clientX);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    resize(shownWidth() + (e.key === 'ArrowLeft' ? KEYBOARD_STEP : -KEYBOARD_STEP));
  };

  return (
    <aside
      ref={panelRef}
      style={{ width, minWidth: MIN_WIDTH, maxWidth: '50vw' }}
      className={`relative min-h-0 shrink-0 flex-col overflow-hidden border-l border-gray-300 bg-white select-text ${open ? 'flex' : 'hidden'}`}
    >
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label={label}
        aria-valuenow={width}
        aria-valuemin={MIN_WIDTH}
        aria-valuemax={maxWidth()}
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onLostPointerCapture={() => (dragStart.current = null)}
        onKeyDown={onKeyDown}
        className="absolute inset-y-0 left-0 z-10 w-1.5 cursor-col-resize touch-none select-none hover:bg-emerald-300 focus-visible:bg-emerald-300 focus-visible:outline-none active:bg-emerald-500"
      />
      {children}
    </aside>
  );
}
