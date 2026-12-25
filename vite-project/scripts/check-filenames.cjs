#!/usr/bin/env node
const fs = require('fs')
const path = require('path')

const root = path.resolve(__dirname, '..', 'src')
// Only check these subdirectories (components and pages are expected to be PascalCase)
const checkDirs = ['components', 'pages']
const allowedExt = ['.js', '.jsx']

function isPascalCase(name) {
  return /^[A-Z][a-zA-Z0-9]+$/.test(name)
}

function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  let errors = []
  for (const e of entries) {
    const full = path.join(dir, e.name)
    if (e.isDirectory()) {
      errors = errors.concat(walk(full))
      continue
    }
    const ext = path.extname(e.name)
    if (!allowedExt.includes(ext)) continue
    const base = path.basename(e.name, ext)
    // allow index.js / index.jsx
    if (base.toLowerCase() === 'index') continue
    if (!isPascalCase(base)) {
      errors.push(path.relative(root, full))
    }
  }
  return errors
}

// Collect errors only from checkDirs
let errs = []
for (const d of checkDirs) {
  const dirPath = path.join(root, d)
  if (fs.existsSync(dirPath)) {
    errs = errs.concat(walk(dirPath))
  }
}
if (errs.length) {
  console.error('Filename casing errors (expected PascalCase):')
  for (const e of errs) console.error('  -', e)
  process.exitCode = 2
} else {
  console.log('All filenames are PascalCase ✅')
}
