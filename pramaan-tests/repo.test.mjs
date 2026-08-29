import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = join(__dirname, '..')

function read(rel) {
  return readFileSync(join(root, rel), 'utf8')
}

test('vite.config.js loads and contains the expected plugins', async () => {
  const { default: config } = await import(join(root, 'vite.config.js'))
  assert.ok(config, 'config should be exported')
  assert.ok(Array.isArray(config.plugins), 'config.plugins should be an array')
  assert.equal(config.plugins.length, 2, 'config.plugins should have two entries')

  const reactPlugins = config.plugins[0]
  const tailwindPlugins = config.plugins[1]
  assert.ok(Array.isArray(reactPlugins), 'react() should return an array of plugins')
  assert.ok(Array.isArray(tailwindPlugins), 'tailwindcss() should return an array of plugins')
  assert.ok(reactPlugins.some(p => p && p.name === 'vite:react-babel'), 'react plugin should include vite:react-babel')
  assert.ok(tailwindPlugins.some(p => p && p.name === '@tailwindcss/vite:scan'), 'tailwindcss plugin should include @tailwindcss/vite:scan')
})

test('repository CSS files exist and contain expected directives', () => {
  const appCss = read('src/App.css')
  const indexCss = read('src/index.css')
  assert.ok(appCss.includes('@import "tailwindcss"'), 'App.css should import tailwindcss')
  assert.ok(indexCss.includes(':root'), 'index.css should contain :root')
})

test('postcss is not configured directly in the repository', () => {
  const entries = readdirSync(root)
  const postcssConfig = entries.some(name => /^postcss\.config\./.test(name) || name === '.postcssrc' || name === '.postcssrc.json' || name === '.postcssrc.js')
  assert.equal(postcssConfig, false, 'there should be no postcss config file in the repo root')
})

test('postcss is a declared devDependency', () => {
  const pkg = JSON.parse(read('package.json'))
  assert.ok(pkg.devDependencies && pkg.devDependencies.postcss, 'postcss should be in devDependencies')
})
