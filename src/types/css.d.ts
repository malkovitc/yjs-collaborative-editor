import 'react';

declare module 'react' {
  interface CSSProperties {
    '--user-color'?: string;
    '--editor-color'?: string;
  }
}
