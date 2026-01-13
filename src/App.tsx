import { YjsProvider } from './providers/YjsProvider';
import { CollaborativeForm } from './components/CollaborativeForm';

const ROOM = 'yjs-collaborative-demo-room';

export default function App() {
  return (
    <YjsProvider roomName={ROOM}>
      <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12 px-4">
        <CollaborativeForm />
      </main>
    </YjsProvider>
  );
}
