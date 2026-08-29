import { describe, it } from 'node:test'
import assert from 'node:assert'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import postcss from 'postcss'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

describe('repository CSS is still processed by installed postcss', () => {
  it('App.css parses and keeps its own rules', () => {
    const filePath = path.join(repoRoot, 'src', 'App.css')
    const css = fs.readFileSync(filePath, 'utf8')
    const result = postcss([]).process(css, { from: filePath })

    assert.ok(result.css.includes('@import "tailwindcss"'))
    assert.ok(result.css.includes('#root'))
    assert.ok(result.css.includes('.yes'))
    assert.ok(result.css.includes('.no'))
  })

  it('index.css parses and keeps its own rules', () => {
    const filePath = path.join(repoRoot, 'src', 'index.css')
    const css = fs.readFileSync(filePath, 'utf8')
    const result = postcss([]).process(css, { from: filePath })

    assert.ok(result.css.includes('font-family: Inter'))
    assert.ok(result.css.includes('body {'))
    assert.ok(result.css.includes('@media (prefers-color-scheme: light)'))
  })
})
