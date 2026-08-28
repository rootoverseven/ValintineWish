import { test } from 'node:test';
import assert from 'node:assert';
import postcss from 'postcss';

test('postcss parses and stringifies CSS', async () => {
  const result = await postcss().process('a { color: red; }', { from: undefined });
  assert.strictEqual(result.css, 'a { color: red; }');
});

test('postcss plugin API transforms declarations', async () => {
  const plugin = () => ({
    postcssPlugin: 'demo-transform',
    Declaration(decl) {
      if (decl.prop === 'color') {
        decl.value = 'blue';
      }
    }
  });
  plugin.postcss = true;

  const result = await postcss([plugin]).process('a { color: red; }', { from: undefined });
  assert.strictEqual(result.css, 'a { color: blue; }');
});

test('postcss result exposes warnings and AST', async () => {
  const result = await postcss().process('a { color: red; }', { from: undefined });
  assert.ok(Array.isArray(result.warnings()));
  assert.strictEqual(result.warnings().length, 0);
  assert.strictEqual(result.root.type, 'root');
  assert.strictEqual(result.root.first.type, 'rule');
  assert.strictEqual(result.root.first.first.prop, 'color');
});