import { CollaborativeInput } from './CollaborativeInput';
import { ActiveUsersList } from './ActiveUsersList';
import { UndoRedoButtons } from './UndoRedoButtons';

export function CollaborativeForm() {
  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Yjs Collaborative Editor</h1>
        <p className="text-gray-600">Real-time collaborative form fields powered by Yjs</p>
      </div>

      <div className="mb-6">
        <ActiveUsersList />
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-900">Collaborative Form</h2>
          <UndoRedoButtons />
        </div>

        <div className="space-y-6">
          <CollaborativeInput fieldId="field1" label="First Name" placeholder="Enter your first name..." />
          <CollaborativeInput fieldId="field2" label="Last Name" placeholder="Enter your last name..." />
        </div>

        <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-100">
          <h3 className="text-sm font-semibold text-blue-900 mb-2">How to test collaboration:</h3>
          <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
            <li>Open this page in another browser tab</li>
            <li>Start typing in one of the fields</li>
            <li>Watch the changes appear in the other tab in real-time</li>
            <li>Notice the outline and tooltip when another user is editing</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
