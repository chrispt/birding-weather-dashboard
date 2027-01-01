import { describe, expect, test } from 'vitest';
import { escapeHtml } from './escapeHtml.js';

describe('escapeHtml', () => {
  test('escapes each HTML special character', () => {
    expect(escapeHtml('& < > " \'')).toBe('&amp; &lt; &gt; &quot; &#39;');
  });

  test('neutralizes a hostile tag', () => {
    expect(escapeHtml('<img src=x onerror=alert(1)>')).toBe('&lt;img src=x onerror=alert(1)&gt;');
  });

  test('handles a name with & and quotes', () => {
    expect(escapeHtml('Smith & Sons "Big" Marsh')).toBe('Smith &amp; Sons &quot;Big&quot; Marsh');
  });

  test('treats already-encoded input as plain text', () => {
    expect(escapeHtml('A &amp; B')).toBe('A &amp;amp; B');
  });

  test('handles null, undefined and numbers', () => {
    expect(escapeHtml(null)).toBe('');
    expect(escapeHtml(undefined)).toBe('');
    expect(escapeHtml(42)).toBe('42');
  });
});
