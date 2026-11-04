#!/usr/bin/env node
/**
 * Rebuilds the `exports` field in every package.json under packages/, and
 * generates Namespace re-export .ts files for the bundle package.
 *
 * Usage:
 *   node utils/rebuild-package-exports.js
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT        = path.resolve(__dirname, '..');
const PARTIALS_DIR = path.join(ROOT, 'packages', 'partials');
const BUNDLE_DIR   = path.join(ROOT, 'packages', 'bundle');

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const LICENSE_HEADER = `\
/**
 * Copyright 2026 Angus.Fenying <fenying@litert.org>
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   https://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */`;

/**
 * Build a single export entry with ESM + TypeScript types conditions.
 * Both `import` and `require` point to the same ESM files.
 *
 * @param {string} jsPath   Relative path to the .js file (e.g. './lib/index.js')
 * @param {string} dtsPath  Relative path to the .d.ts file
 */
function makeEntry(jsPath, dtsPath) {
    return {
        default: {
            types:   dtsPath,
            default: jsPath,
        },
    };
}

/**
 * Add an errors subpath when the source root has a public error module.
 * Prefer Errors.ts over Error.ts; directories are not module entrypoints.
 *
 * @param {string} srcDir Package source directory
 * @param {object} exportsMap Export map to update
 */
function addErrorsExport(srcDir, exportsMap) {
    for (const name of ['Errors', 'Error']) {
        const sourcePath = path.join(srcDir, `${name}.ts`);
        if (!fs.existsSync(sourcePath) || !fs.statSync(sourcePath).isFile()) continue;

        exportsMap['./errors'] = makeEntry(`./lib/${name}.js`, `./lib/${name}.d.ts`);
        return;
    }
}

/**
 * Scan `dir` for public .ts source files and return their base names (no ext).
 * Excludes test files, declarations, and anything starting with '_' (internals).
 * Non-.ts entries (sub-directories, etc.) are automatically skipped.
 *
 * @param {string} dir
 * @returns {string[]}
 */
function scanTsBasenames(dir) {
    if (!fs.existsSync(dir)) return [];

    return fs.readdirSync(dir, { withFileTypes: true })
        .filter(entry => entry.isFile() && entry.name.endsWith('.ts')
            && !entry.name.endsWith('.test.ts')
            && !entry.name.endsWith('.d.ts') && !entry.name.startsWith('_'))
        .map(entry => path.basename(entry.name, '.ts'));
}

/**
 * Resolve public flat and directory class entrypoints without exposing internals.
 * @param {string} dir
 * @returns {Map<string, string>}
 */
function scanClassEntries(dir) {
    const entries = new Map(scanTsBasenames(dir).map(name => [name, name]));
    if (!fs.existsSync(dir)) return entries;

    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (!entry.isDirectory() || entry.name.startsWith('_')) continue;
        const indexPath = path.join(dir, entry.name, 'index.ts');
        if (!fs.existsSync(indexPath) || !fs.statSync(indexPath).isFile()) continue;
        if (entries.has(entry.name)) {
            throw new Error('Conflicting class entrypoints: '
                + `${path.join(dir, entry.name)}.ts and ${indexPath}`);
        }
        entries.set(entry.name, `${entry.name}/index`);
    }

    return new Map([...entries].sort(([left], [right]) => left < right ? -1 : left > right ? 1 : 0));
}

/**
 * Write `exports` into a package.json, preserving all other fields.
 *
 * @param {string} pkgDir
 * @param {object} exportsMap
 */
function updatePackageJson(pkgDir, exportsMap) {
    const pkgPath = path.join(pkgDir, 'package.json');
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));

    pkg.exports = exportsMap;

    fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2), 'utf8');
    console.log(`  Updated  ${path.relative(ROOT, pkgPath)}`);
}

// ---------------------------------------------------------------------------
// Partial packages
// ---------------------------------------------------------------------------

/**
 * Build the exports map for a partial package by scanning its src/ directory.
 *
 * Generated keys:
 *   "."                  -> ./lib/index.js
 *   "./errors"           -> ./lib/Errors.js or ./lib/Error.js (when present)
 *   "./class/<Name>"     -> ./lib/Classes/<Name>.js
 *   "./functions/<Name>" -> ./lib/Functions/<Name>.js
 *
 * @param {string} pkgDir
 * @returns {object}
 */
function buildPartialExports(pkgDir) {
    const srcDir = path.join(pkgDir, 'src');
    const exports = {
        '.': makeEntry('./lib/index.js', './lib/index.d.ts'),
    };

    addErrorsExport(srcDir, exports);

    for (const [name, source] of scanClassEntries(path.join(srcDir, 'Classes'))) {
        exports[`./class/${name}`] = makeEntry(
            `./lib/Classes/${source}.js`,
            `./lib/Classes/${source}.d.ts`,
        );
    }

    for (const name of scanTsBasenames(path.join(srcDir, 'Functions'))) {
        exports[`./functions/${name}`] = makeEntry(
            `./lib/Functions/${name}.js`,
            `./lib/Functions/${name}.d.ts`,
        );
    }

    return exports;
}

// ---------------------------------------------------------------------------
// Bundle package
// ---------------------------------------------------------------------------

/**
 * Parse bundle/src/index.ts and return every `export * as Name from 'pkg'`
 * line as { namespace, pkg }.
 *
 * @returns {{ namespace: string, pkg: string }[]}
 */
function parseBundleNamespaces() {
    const indexPath = path.join(BUNDLE_DIR, 'src', 'index.ts');
    const content   = fs.readFileSync(indexPath, 'utf8');
    const result    = [];
    const re        = /^export \* as (\w+) from ['"]([^'"]+)['"]/gm;

    let m;
    while ((m = re.exec(content)) !== null) {
        result.push({ namespace: m[1], pkg: m[2] });
    }

    return result;
}

/**
 * Create (or overwrite) bundle/src/Namespaces/<Namespace>.ts, which simply
 * re-exports everything from the backing partial package.
 *
 * @param {string} namespace  PascalCase namespace name, e.g. "Array"
 * @param {string} pkg        NPM package name, e.g. "@litert/utils-array"
 */
function writeNamespaceFile(namespace, pkg) {
    const nsDir   = path.join(BUNDLE_DIR, 'src', 'Namespaces');
    fs.mkdirSync(nsDir, { recursive: true });

    const filePath = path.join(nsDir, `${namespace}.ts`);
    const content  = `${LICENSE_HEADER}\n\nexport * from '${pkg}';\n`;

    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`  Created  ${path.relative(ROOT, filePath)}`);
}

/**
 * Build the exports map for the bundle package.
 *
 * Generated keys:
 *   "."                       -> ./lib/index.js
 *   "./errors"                -> ./lib/Errors.js or ./lib/Error.js (when present)
 *   "./namespaces/<Namespace>" -> ./lib/Namespaces/<Namespace>.js
 *
 * @param {{ namespace: string }[]} namespaces
 * @returns {object}
 */
function buildBundleExports(namespaces) {
    const exports = {
        '.': makeEntry('./lib/index.js', './lib/index.d.ts'),
    };

    addErrorsExport(path.join(BUNDLE_DIR, 'src'), exports);

    for (const { namespace } of namespaces) {
        exports[`./namespaces/${namespace}`] = makeEntry(
            `./lib/Namespaces/${namespace}.js`,
            `./lib/Namespaces/${namespace}.d.ts`,
        );
    }

    return exports;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

console.log('Rebuilding package exports...\n');

// ── Partial packages ────────────────────────────────────────────────────────
console.log('Partial packages:');

// Validate every partial before changing package files or bundle namespaces.
const partials = [];

for (const entry of fs.readdirSync(PARTIALS_DIR, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;

    const pkgDir     = path.join(PARTIALS_DIR, entry.name);
    const pkgJsonPath = path.join(pkgDir, 'package.json');

    if (!fs.existsSync(pkgJsonPath)) continue;

    partials.push({ name: entry.name, pkgDir, exports: buildPartialExports(pkgDir) });
}

const namespaces = parseBundleNamespaces();

for (const partial of partials) {
    console.log(`\n  [${partial.name}]`);
    updatePackageJson(partial.pkgDir, partial.exports);
}

// ── Bundle package ──────────────────────────────────────────────────────────
console.log('\nBundle package:\n');
console.log('  [bundle]');

for (const { namespace, pkg } of namespaces) {
    writeNamespaceFile(namespace, pkg);
}

updatePackageJson(BUNDLE_DIR, buildBundleExports(namespaces));

console.log('\nDone.');
