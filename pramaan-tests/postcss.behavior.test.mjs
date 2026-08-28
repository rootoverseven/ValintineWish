import { describe, test } from 'node:test';
import assert from 'node:assert';
import postcss from 'postcss';

describe('postcss 8.5.23 adaptation', () => {
  test('parses CSS into a Root AST', () => {
    const root = postcss.parse('a { color: red; }');
    assert.strictEqual(root.type, 'root');
    assert.strictEqual(root.first.type, 'rule');
    assert.strictEqual(root.first.selector, 'a');
    assert.strictEqual(root.first.first.prop, 'color');
    assert.strictEqual(root.first.first.value, 'red');
  });

  test('runs a plugin and transforms declarations', async () => {
    const plugin = () => ({
      postcssPlugin: 'swap-red-to-blue',
      Declaration(decl) {
        if (decl.prop === 'color' && decl.value === 'red') {
          decl.value = 'blue';
        }
      }
    });

    const result = await postcss([plugin()]).process('a { color: red; }', {
      from: undefined
    });

    assert.strictEqual(result.css, 'a { color: blue; }');
  });

  test('preserves rule ordering and trailing semicolons', async () => {
    const result = await postcss([]).process('a { color: red; }\nb { display: block; }', {
      from: undefined
    });

    assert.strictEqual(result.css, 'a { color: red; }\nb { display: block; }');
  });

  test('generates a source map when requested', async () => {
    const result = await postcss([]).process('a { color: red; }', {
      from: 'input.css',
      to: 'output.css',
      map: { inline: false }
    });

    assert.ok(result.map);
    const map = result.map.toJSON();
    assert.ok(Array.isArray(map.sources));
    assert.strictEqual(map.sources[0], 'input.css');
  });
});