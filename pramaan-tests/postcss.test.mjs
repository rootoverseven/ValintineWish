import { test } from 'node:test';
import assert from 'node:assert';
import postcss from 'postcss';

test('postcss module exposes core API', () => {
  assert.strictEqual(typeof postcss, 'function');
  assert.strictEqual(typeof postcss.parse, 'function');
  assert.strictEqual(typeof postcss.stringify, 'function');
});

test('postcss parses CSS into AST and serializes back', () => {
  const css = 'a { color: red; }';
  const root = postcss.parse(css);
  assert.strictEqual(root.toString(), css);
});

test('postcss process applies plugins and transforms declarations', async () => {
  const plugin = () => ({
    postcssPlugin: 'colorizer',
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

test('postcss warns via result.warn in a plugin on 8.5.x', async () => {
  const plugin = () => ({
    postcssPlugin: 'warn-plugin',
    Root(root, { result }) {
      result.warn('test warning');
    }
  });
  plugin.postcss = true;

  const result = await postcss([plugin]).process('a { }', { from: undefined });
  assert.strictEqual(result.warnings().length, 1);
  assert.strictEqual(result.warnings()[0].text, 'test warning');
});

test('postcss Result messages behave as expected in 8.5.x', async () => {
  const plugin = () => ({
    postcssPlugin: 'msg-plugin',
    Root(root, { result }) {
      result.warn('message one');
      result.warn('message two');
    }
  });
  plugin.postcss = true;

  const result = await postcss([plugin]).process('a { }', { from: undefined });
  assert.strictEqual(result.messages.length, 2);
  assert.ok(result.messages.every(m => m.type === 'warning'));
});