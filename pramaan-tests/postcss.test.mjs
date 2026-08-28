import { test } from 'node:test';
import assert from 'node:assert';
import postcss from 'postcss';

test('postcss parses and stringifies CSS', () => {
  const css = 'a { color: red; }';
  const root = postcss.parse(css);
  assert.strictEqual(root.toString(), css);
});

test('postcss processes a function plugin', async () => {
  const changeColor = (root) => {
    root.walkDecls('color', (decl) => {
      decl.value = 'blue';
    });
  };

  const result = await postcss([changeColor]).process('a { color: red; }', { from: undefined });
  assert.strictEqual(result.css, 'a { color: blue; }');
});