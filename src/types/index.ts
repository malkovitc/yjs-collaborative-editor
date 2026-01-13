export interface User {
  id: string;
  name: string;
  color: string;
  clientId: number;
}

export type ConnectionState =
  | { status: 'connecting' }
  | { status: 'connected'; peers: number }
  | { status: 'disconnected'; reason?: string }
  | { status: 'error'; error: Error };

export type FieldLockState = { isLocked: false } | { isLocked: true; lockedBy: User };

export interface LocalAwarenessState {
  user: User;
  editingField: string | null;
  releaseRequest?: { fromUserId: string; fromUserName: string; forField: string; timestamp: number } | null;
}

export interface UseYjsFieldReturn {
  value: string;
  setValue: (v: string) => void;
  lockState: FieldLockState;
  onFocus: () => void;
  onBlur: () => void;
  hasReleaseRequest: boolean;
  requestRelease: () => void;
}

export interface UseAwarenessReturn {
  localUser: User;
  allUsers: User[];
  connectionState: ConnectionState;
  getFieldEditor: (fieldId: string) => User | null;
  hasReleaseRequestFor: (fieldId: string) => boolean;
}

export interface UseUndoRedoReturn {
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}
