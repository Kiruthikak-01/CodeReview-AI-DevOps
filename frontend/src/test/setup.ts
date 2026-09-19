import '@testing-library/jest-dom';
import React from 'react';
import { vi } from 'vitest';

// Mock Monaco Editor for tests
vi.mock('@monaco-editor/react', () => ({
  default: ({ value, onChange }: { value: string; onChange?: (val: string) => void }) =>
    React.createElement('textarea', {
      'data-testid': 'monaco-editor',
      value: value,
      onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => onChange && onChange(e.target.value),
    }),
}));
