import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { escapeHtml, sanitizeText, isSafeHttpUrl } from '../src/js/utils/sanitize.js';

describe('sanitize utilities', () => {
  it('escapes HTML special characters to prevent XSS', () => {
    assert.equal(
      escapeHtml('<script>alert("xss")</script>'),
      '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;'
    );
  });

  it('strips control characters and trims text', () => {
    assert.equal(sanitizeText('  North\u0000 Bowl  ', 50), 'North Bowl');
  });

  it('validates safe HTTP/HTTPS URLs only', () => {
    assert.equal(isSafeHttpUrl('https://avalanche.org'), true);
    assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
    assert.equal(isSafeHttpUrl('not-a-url'), false);
  });
});
