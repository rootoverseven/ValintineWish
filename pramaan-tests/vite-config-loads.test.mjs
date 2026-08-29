import { test, describe } from 'node:test'
import assert from 'node:assert'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

describe('Vite config on the new postcss version', () => {
  test('vite.config.js loads and uses the Tailwind Vite plugin', async () => {
    const configUrl = new URL('../vite.config.js', import.meta.url)
    const configModule = await import(configUrl.href)
    const config = configModule.default

    assert.ok(config, 'vite.config.js should export a config object')
    assert.ok(Array.isArray(config.plugins), 'config.plugins should be an array')

    const pluginNames = config.plugins.flatMap((plugin) => {
      if (Array.isArray(plugin)) return plugin.map((p) => p && p.name)
      return plugin && plugin.name
    })

    assert.ok(
      pluginNames.some((name) => typeof name === 'string' && name.includes('@tailwindcss/vite')),
      `expected a @tailwindcss/vite plugin, got [${pluginNames.join(', ')}]`
    )
  })

  test('App.css uses Tailwind v4 import syntax', async () => {
    const css = await readFile(join(root, 'src/App.css'), 'utf8')
    assert.ok(
      css.includes('@import "tailwindcss"') || css.includes("@import 'tailwindcss'"),
      'App.css should import tailwindcss using Tailwind v4 syntax'
    )
  })
})
