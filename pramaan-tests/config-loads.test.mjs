import { describe, it } from 'node:test'
import assert from 'node:assert'
import viteConfig from '../vite.config.js'
import eslintConfig from '../eslint.config.js'

describe('repository configs load on installed dependencies', () => {
  it('vite.config.js exports a config with the expected plugins', () => {
    assert.ok(viteConfig)
    assert.strictEqual(typeof viteConfig, 'object')
    assert.ok(Array.isArray(viteConfig.plugins))
    assert.strictEqual(viteConfig.plugins.length, 2)
  })

  it('eslint.config.js exports an array config', () => {
    assert.ok(Array.isArray(eslintConfig))
    assert.strictEqual(eslintConfig.length, 2)
  })
})
