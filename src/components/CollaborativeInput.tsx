import { useId } from 'react';
import { cn } from '../utils';
import { useYjsField } from '../hooks/useYjsField';

interface CollaborativeInputProps {
  fieldId: string;
  label: string;
  placeholder?: string;
  className?: string;
}

export function CollaborativeInput({ fieldId, label, placeholder, className }: CollaborativeInputProps) {
  const inputId = useId();
  const { value, setValue, lockState, onFocus, onBlur, hasReleaseRequest, requestRelease } = useYjsField(fieldId);

  const isLocked = lockState.isLocked;
  const lockedBy = lockState.isLocked ? lockState.lockedBy : null;
  const vars = lockedBy ? { '--editor-color': lockedBy.color } : undefined;

  return (
    <div className="relative" style={vars}>
      <label htmlFor={inputId} className="block text-sm font-medium text-gray-700 mb-1.5">
        {label}
      </label>

      <div className="relative">
        <input
          id={inputId}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onFocus={onFocus}
          onBlur={onBlur}
          disabled={isLocked}
          placeholder={placeholder}
          className={cn(
            'w-full px-4 py-2.5 rounded-lg border-2 text-gray-900 placeholder:text-gray-400',
            isLocked
              ? 'border-gray-200 bg-gray-50 cursor-not-allowed text-gray-500'
              : 'border-gray-300 hover:border-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:ring-offset-2',
            lockedBy && 'outline outline-[3px] outline-offset-2 outline-[var(--editor-color)]',
            className
          )}
        />

        {lockedBy && (
          <div className="absolute -top-9 left-0 px-3 py-1.5 text-xs font-medium text-white rounded-md shadow-lg whitespace-nowrap z-10 bg-[var(--editor-color)]">
            <div className="absolute -bottom-1 left-4 w-2 h-2 rotate-45 bg-[var(--editor-color)]" />
            {lockedBy.name} is editing
          </div>
        )}

        {isLocked && (
          <button
            type="button"
            onClick={requestRelease}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-xs px-2.5 py-1 bg-amber-100 text-amber-800 rounded-md hover:bg-amber-200 font-medium"
          >
            Request
          </button>
        )}

      </div>

      {hasReleaseRequest && (
        <div className="mt-2 text-xs text-amber-600 font-medium animate-pulse">
          Someone is waiting for this field
        </div>
      )}
    </div>
  );
}
