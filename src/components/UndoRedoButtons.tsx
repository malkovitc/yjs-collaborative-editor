import { cn } from '../utils';
import { useUndoRedo } from '../hooks/useUndoRedo';

const btnClass = (enabled: boolean) =>
  cn(
    'px-3 py-1.5 text-sm font-medium rounded-md transition-colors border border-gray-300',
    enabled ? 'bg-white text-gray-700 hover:bg-gray-50 hover:border-gray-400' : 'bg-gray-100 text-gray-400 cursor-not-allowed'
  );

export function UndoRedoButtons() {
  const { undo, redo, canUndo, canRedo } = useUndoRedo();

  return (
    <div className="flex items-center gap-2">
      <button type="button" onClick={undo} disabled={!canUndo} className={btnClass(canUndo)} aria-label="Undo">
        <span className="flex items-center gap-1.5">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
          </svg>
          Undo
        </span>
      </button>

      <button type="button" onClick={redo} disabled={!canRedo} className={btnClass(canRedo)} aria-label="Redo">
        <span className="flex items-center gap-1.5">
          Redo
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 10h-10a8 8 0 00-8 8v2M21 10l-6 6m6-6l-6-6" />
          </svg>
        </span>
      </button>
    </div>
  );
}
