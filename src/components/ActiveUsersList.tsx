import { cn } from '../utils';
import { useAwareness } from '../hooks/useAwareness';
import type { User } from '../types';

function UserBadge({ user, isLocal }: { user: User; isLocal: boolean }) {
  return (
    <div
      className={cn(
        'flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-all',
        'bg-[color-mix(in_srgb,var(--user-color)_10%,transparent)]',
        'text-[var(--user-color)]',
        isLocal && 'ring-2 ring-white ring-offset-2 ring-offset-[var(--user-color)]'
      )}
      style={{ '--user-color': user.color }}
    >
      <div className="w-2.5 h-2.5 rounded-full flex-shrink-0 bg-[var(--user-color)]" />
      <span className="truncate max-w-[120px]">
        {user.name}
        {isLocal && ' (you)'}
      </span>
    </div>
  );
}

const STATUS = {
  connecting: { color: 'bg-yellow-500', pulse: true, text: 'Connecting...' },
  connected: { color: 'bg-green-500', pulse: false, text: 'Connected' },
  disconnected: { color: 'bg-red-500', pulse: false, text: 'Disconnected' },
  error: { color: 'bg-red-500', pulse: false, text: 'Error' },
} as const;

function plural(n: number, word: string) {
  return `${n} ${word}${n === 1 ? '' : 's'}`;
}

function ConnectionStatus({ status, peers }: { status: keyof typeof STATUS; peers?: number }) {
  const { color, pulse, text } = STATUS[status];
  const showPeers = status === 'connected' && peers !== undefined;

  return (
    <div className="flex items-center gap-2 text-sm text-gray-600">
      <div className={cn('w-2 h-2 rounded-full', color, pulse && 'animate-pulse')} />
      <span>{showPeers ? `${text} • ${plural(peers, 'peer')}` : text}</span>
    </div>
  );
}

export function ActiveUsersList() {
  const { localUser, allUsers, connectionState } = useAwareness();

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-900">Active Users</h3>
        <ConnectionStatus
          status={connectionState.status}
          peers={connectionState.status === 'connected' ? connectionState.peers : undefined}
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {allUsers.length === 0 ? (
          <p className="text-sm text-gray-500">No users connected</p>
        ) : (
          allUsers.map((user) => (
            <UserBadge key={user.clientId} user={user} isLocal={user.id === localUser.id} />
          ))
        )}
      </div>

      <p className="mt-3 text-xs text-gray-500">
        Open this page in another tab to see real-time collaboration
      </p>
    </div>
  );
}
