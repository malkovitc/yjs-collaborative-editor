import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import * as Y from 'yjs';
import { WebsocketProvider } from 'y-websocket';
import type { Awareness } from 'y-protocols/awareness';
import type { ConnectionState, User } from '../types';
import { generateColor, generateName } from '../utils';

interface YjsContextValue {
  ydoc: Y.Doc;
  fieldsMap: Y.Map<string>;
  awareness: Awareness;
  undoManager: Y.UndoManager;
  connectionState: ConnectionState;
  localUser: User;
}

const YjsContext = createContext<YjsContextValue | null>(null);

export function YjsProvider({ roomName, children }: { roomName: string; children: ReactNode }) {
  const [connectionState, setConnectionState] = useState<ConnectionState>({ status: 'connecting' });

  const [{ ydoc, provider, fieldsMap, awareness, localUser, undoManager }] = useState(() => {
    const doc = new Y.Doc();
    const fields = doc.getMap<string>('fields');
    // Use public Yjs demo server for simplicity
    // In production, you would deploy your own server.mjs
    const wsUrl = 'wss://demos.yjs.dev/ws';
    const prov = new WebsocketProvider(wsUrl, roomName, doc);

    const user: User = {
      id: crypto.randomUUID(),
      name: generateName(),
      color: generateColor(),
      clientId: doc.clientID,
    };

    prov.awareness.setLocalState({
      user,
      editingField: null,
      releaseRequest: null,
    });

    return {
      ydoc: doc,
      provider: prov,
      fieldsMap: fields,
      awareness: prov.awareness,
      localUser: user,
      undoManager: new Y.UndoManager(fields, { trackedOrigins: new Set([null]) }),
    };
  });

  useEffect(() => {
    const updatePeers = () => {
      setConnectionState({ status: 'connected', peers: Math.max(0, awareness.getStates().size - 1) });
    };

    const onStatus = ({ status }: { status: string }) => {
      if (status === 'connected') {
        updatePeers();
      } else {
        setConnectionState({ status: 'disconnected' });
      }
    };

    updatePeers();
    provider.on('status', onStatus);
    provider.on('sync', updatePeers);
    awareness.on('change', updatePeers);

    return () => {
      provider.off('status', onStatus);
      provider.off('sync', updatePeers);
      awareness.off('change', updatePeers);
      undoManager.destroy();
      provider.destroy();
      ydoc.destroy();
    };
  }, [provider, awareness, undoManager, ydoc]);

  const value: YjsContextValue = { ydoc, fieldsMap, awareness, undoManager, connectionState, localUser };

  return <YjsContext.Provider value={value}>{children}</YjsContext.Provider>;
}

export function useYjsContext(): YjsContextValue {
  const ctx = useContext(YjsContext);
  if (!ctx) throw new Error('useYjsContext must be used within YjsProvider');
  return ctx;
}
