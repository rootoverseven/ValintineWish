import { test } from 'node:test';
import assert from 'node:assert';
import postcss from 'postcss';

test('postcss exposes the expected public API', () => {
  assert.equal(typeof postcss, 'function');
  assert.equal(typeof postcss.parse, 'function');
  assert.ok(postcss.list);
});

test('postcss processes simple CSS without plugins', async () => {
  const result = await postcss().process('a { color: red }', { from: undefined });
  assert.equal(result.css, 'a { color: red }');
});

test('postcss v8 plugin API transforms declarations', async () => {
  const replaceRed = {
    postcssPlugin: 'replace-red',
    Declaration(decl) {
      if (decl.prop === 'color' && decl.value === 'red') {
        decl.value = 'blue';
      }
    }
  };

  const result = await postcss([replaceRed]).process('a { color: red }', { from: undefined });
  assert.equal(result.css, 'a { color: blue }');
});

test('postcss collects plugin warnings on the result', async () => {
  const warningPlugin = {
    postcssPlugin: 'warn-plugin',
    Once(root, { result }) {
      result.warn('test warning');
    }
  };

  const result = await postcss([warningPlugin]).process('a {}', { from: undefined });
  assert.equal(result.warnings().length, 1);
  assert.equal(result.warnings()[0].text, 'test warning');
});

test('postcss generates external source maps', async () => {
  const result = await postcss().process('a { color: red }', {
    from: 'input.css',
    to: 'output.css',
    map: { inline: false }
  });

  assert.ok(result.map);
  assert.ok(result.map.toString().includes('input.css'));
});