import { describe, expect, it } from 'vitest';
import { stripScriptBodies } from '../../scripts/strip-script-bodies.mjs';

describe('release link check script stripping', () => {
  it('empties inline scripts so URLs inside them are not checked', () => {
    expect(stripScriptBodies('<script type="module">fetch("/missing/")</script>')).toBe('<script type="module"></script>');
  });

  it.each(['</script >', '</SCRIPT\n data-x="1">', '</script\t>'])('accepts the end tag %j', (end) => {
    const html = `<script>a = "/inside/"${end}<a href="/kept/">link</a><script>b = 1</script>`;
    const stripped = stripScriptBodies(html);
    expect(stripped).not.toContain('/inside/');
    expect(stripped).toContain('href="/kept/"');
  });
});
