#!/usr/bin/env node

/**
 * Y-WebSocket Server
 *
 * Simple WebSocket server for Yjs synchronization.
 * Run with: node server.mjs
 */

import { WebSocketServer } from 'ws';
import http from 'http';
import * as Y from 'yjs';
import * as syncProtocol from 'y-protocols/sync';
import * as awarenessProtocol from 'y-protocols/awareness';
import * as encoding from 'lib0/encoding';
import * as decoding from 'lib0/decoding';

const port = process.env.PORT || 1234;
const host = process.env.HOST || 'localhost';

const messageSync = 0;
const messageAwareness = 1;

/** @type {Map<string, { doc: Y.Doc, awareness: awarenessProtocol.Awareness, conns: Map<WebSocket, Set<number>> }>} */
const rooms = new Map();

const getRoom = (roomName) => {
  let room = rooms.get(roomName);
  if (!room) {
    const doc = new Y.Doc();
    const awareness = new awarenessProtocol.Awareness(doc);

    awareness.on('update', ({ added, updated, removed }) => {
      const changedClients = added.concat(updated, removed);
      const encoder = encoding.createEncoder();
      encoding.writeVarUint(encoder, messageAwareness);
      encoding.writeVarUint8Array(encoder, awarenessProtocol.encodeAwarenessUpdate(awareness, changedClients));
      const message = encoding.toUint8Array(encoder);

      room.conns.forEach((_, conn) => {
        send(conn, message);
      });
    });

    room = { doc, awareness, conns: new Map() };
    rooms.set(roomName, room);
  }
  return room;
};

const send = (conn, message) => {
  if (conn.readyState === 1) {
    conn.send(message);
  }
};

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('y-websocket server running\n');
});

const wss = new WebSocketServer({ server });

wss.on('connection', (conn, req) => {
  const roomName = req.url?.slice(1) || 'default';
  const room = getRoom(roomName);

  const controlledIds = new Set();
  room.conns.set(conn, controlledIds);

  conn.binaryType = 'arraybuffer';

  // Send sync step 1
  const encoder = encoding.createEncoder();
  encoding.writeVarUint(encoder, messageSync);
  syncProtocol.writeSyncStep1(encoder, room.doc);
  send(conn, encoding.toUint8Array(encoder));

  // Send current awareness states
  const awarenessStates = room.awareness.getStates();
  if (awarenessStates.size > 0) {
    const encoder2 = encoding.createEncoder();
    encoding.writeVarUint(encoder2, messageAwareness);
    encoding.writeVarUint8Array(encoder2, awarenessProtocol.encodeAwarenessUpdate(room.awareness, Array.from(awarenessStates.keys())));
    send(conn, encoding.toUint8Array(encoder2));
  }

  conn.on('message', (data) => {
    const message = new Uint8Array(data);
    const decoder = decoding.createDecoder(message);
    const messageType = decoding.readVarUint(decoder);

    switch (messageType) {
      case messageSync: {
        const syncEncoder = encoding.createEncoder();
        encoding.writeVarUint(syncEncoder, messageSync);
        syncProtocol.readSyncMessage(decoder, syncEncoder, room.doc, conn);
        if (encoding.length(syncEncoder) > 1) {
          send(conn, encoding.toUint8Array(syncEncoder));
        }
        break;
      }
      case messageAwareness: {
        const update = decoding.readVarUint8Array(decoder);
        // Track which client IDs this connection controls
        const decoder2 = decoding.createDecoder(update);
        const len = decoding.readVarUint(decoder2);
        for (let i = 0; i < len; i++) {
          const clientID = decoding.readVarUint(decoder2);
          controlledIds.add(clientID);
        }
        awarenessProtocol.applyAwarenessUpdate(room.awareness, update, conn);
        break;
      }
    }
  });

  // Listen for doc updates and broadcast to all clients
  const docUpdateHandler = (update, origin) => {
    const encoder = encoding.createEncoder();
    encoding.writeVarUint(encoder, messageSync);
    syncProtocol.writeUpdate(encoder, update);
    const message = encoding.toUint8Array(encoder);

    room.conns.forEach((_, c) => {
      if (c !== origin) send(c, message);
    });
  };
  room.doc.on('update', docUpdateHandler);

  conn.on('close', () => {
    room.conns.delete(conn);
    room.doc.off('update', docUpdateHandler);

    if (controlledIds.size > 0) {
      awarenessProtocol.removeAwarenessStates(room.awareness, Array.from(controlledIds), null);
    }

    if (room.conns.size === 0) {
      room.awareness.destroy();
      rooms.delete(roomName);
    }
  });
});

server.listen(port, host, () => {
  console.log(`\n🚀 y-websocket server running at ws://${host}:${port}\n`);
});
