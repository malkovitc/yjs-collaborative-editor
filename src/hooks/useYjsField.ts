import { useState, useEffect, useRef } from 'react';
import type { YMapEvent } from 'yjs';
import { useYjsContext } from '../providers/YjsProvider';
import { useAwareness } from './useAwareness';
import type { UseYjsFieldReturn, FieldLockState } from '../types';

const BLUR_DELAY_MS = 2000; // Longer delay to handle browser/tab switches
const REQUEST_TTL_MS = 10000;

export function useYjsField(fieldId: string): UseYjsFieldReturn {
  const { fieldsMap, awareness } = useYjsContext();
  const { localUser, getFieldEditor, hasReleaseRequestFor } = useAwareness();
  const [value, setValue] = useState(() => fieldsMap.get(fieldId) ?? '');
  const blurTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const onChange = (e: YMapEvent<string>) => {
      if (e.keysChanged.has(fieldId)) setValue(fieldsMap.get(fieldId) ?? '');
    };
    setValue(fieldsMap.get(fieldId) ?? '');
    fieldsMap.observe(onChange);
    return () => {
      fieldsMap.unobserve(onChange);
      clearTimeout(blurTimer.current);
    };
  }, [fieldsMap, fieldId]);

  const editor = getFieldEditor(fieldId);
  const lockState: FieldLockState = editor ? { isLocked: true, lockedBy: editor } : { isLocked: false };

  const onFocus = () => {
    clearTimeout(blurTimer.current);
    awareness.setLocalStateField('editingField', fieldId);
  };

  const onBlur = () => {
    if (document.hidden || !document.hasFocus()) {
      return;
    }
    blurTimer.current = setTimeout(() => {
      awareness.setLocalStateField('editingField', null);
    }, BLUR_DELAY_MS);
  };

  const requestRelease = () => {
    if (!editor) return;
    awareness.setLocalStateField('releaseRequest', {
      fromUserId: localUser.id,
      fromUserName: localUser.name,
      forField: fieldId,
      timestamp: Date.now(),
    });
    setTimeout(() => awareness.setLocalStateField('releaseRequest', null), REQUEST_TTL_MS);
  };

  return {
    value,
    setValue: (v: string) => fieldsMap.set(fieldId, v),
    lockState,
    onFocus,
    onBlur,
    hasReleaseRequest: hasReleaseRequestFor(fieldId),
    requestRelease,
  };
}
