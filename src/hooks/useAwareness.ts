import { useState, useEffect } from 'react';
import { useYjsContext } from '../providers/YjsProvider';
import type { User, LocalAwarenessState, UseAwarenessReturn } from '../types';

type AwarenessStates = Map<number, LocalAwarenessState>;

export function useAwareness(): UseAwarenessReturn {
  const { awareness, connectionState, localUser } = useYjsContext();
  const [states, setStates] = useState<AwarenessStates>(new Map());

  useEffect(() => {
    const sync = () => setStates(new Map(awareness.getStates() as AwarenessStates));
    sync();
    awareness.on('update', sync);
    return () => awareness.off('update', sync);
  }, [awareness]);

  const allUsers: User[] = [];
  const editors = new Map<string, User>();
  const releaseRequests = new Set<string>();

  for (const [clientId, s] of states) {
    const user = { ...s.user, clientId };
    allUsers.push(user);

    if (clientId !== awareness.clientID) {
      if (s.editingField) editors.set(s.editingField, user);
      if (s.releaseRequest?.forField) releaseRequests.add(s.releaseRequest.forField);
    }
  }

  return {
    localUser,
    allUsers,
    connectionState,
    getFieldEditor: (fieldId) => editors.get(fieldId) ?? null,
    hasReleaseRequestFor: (fieldId) => releaseRequests.has(fieldId),
  };
}
