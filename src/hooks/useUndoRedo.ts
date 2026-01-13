import { useState, useEffect } from 'react';
import { useYjsContext } from '../providers/YjsProvider';
import type { UseUndoRedoReturn } from '../types';

export function useUndoRedo(): UseUndoRedoReturn {
  const { undoManager: um } = useYjsContext();
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  useEffect(() => {
    const sync = () => { setCanUndo(um.undoStack.length > 0); setCanRedo(um.redoStack.length > 0); };
    sync();
    um.on('stack-item-added', sync);
    um.on('stack-item-popped', sync);
    um.on('stack-cleared', sync);
    return () => { um.off('stack-item-added', sync); um.off('stack-item-popped', sync); um.off('stack-cleared', sync); };
  }, [um]);

  return { undo: () => um.undo(), redo: () => um.redo(), canUndo, canRedo };
}
