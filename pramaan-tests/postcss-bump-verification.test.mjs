import { test, describe } from 'node:test'
import assert from 'node:assert'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

describe('postcss dependency bump', () => {
  test('installed postcss satisfies the package.json range', async () => {
    const pkg = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'))
    const postcssPkg = JSON.parse(await readFile(join(root, 'node_modules/postcss/package.json'), 'utf8'))

    const range = pkg.devDependencies.postcss
    assert.ok(range, 'postcss should be declared in devDependencies')
    assert.match(range, /^\^8\.5\.23$/)

    const version = postcssPkg.version
    assert.ok(version, 'installed postcss should have a version')
    assert.ok(version.startsWith('8.'), `expected postcss 8.x, got ${version}`)

    const [major, minor, patch] = version.split('.').map(Number)
    assert.strictEqual(major, 8)
    const minMinor = 5
    const minPatch = 23
    assert.ok(
      minor > minMinor || (minor === minMinor && patch >= minPatch),
      `expected postcss >= 8.5.23, got ${version}`
    )
  })

  test('postcss is not referenced in repository source or config files', async () => {
    const files = [
      'vite.config.js',
      'eslint.config.js',
      'index.html',
      'src/App.css',
      'src/index.css',
      'src/App.jsx',
      'src/main.jsx',
      'src/ValentineExperience.jsx',
    ]

    for (const file of files) {
      const content = await readFile(join(root, file), 'utf8')
      assert.ok(
        !content.includes('postcss') && !content.includes('autoprefixer'),
        `${file} should not reference postcss or autoprefixer directly`
      )
    }
  })
})
