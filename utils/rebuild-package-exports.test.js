/* eslint-disable */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { describe, it } = require('node:test');

const TEMP_DIR = path.resolve(__dirname, '..', '.ai', 'temp');
const SCRIPT_NAME = 'rebuild-package-exports.js';

function writeFixtureFile(root, relativePath, content = '') {
    const filePath = path.join(root, relativePath);
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, content);
}

function createFixture(context) {
    fs.mkdirSync(TEMP_DIR, { recursive: true });
    const root = fs.mkdtempSync(path.join(TEMP_DIR, 'package-exports-'));
    context.after(() => fs.rmSync(root, { recursive: true, force: true }));
    writeFixtureFile(root, `utils/${SCRIPT_NAME}`,
        fs.readFileSync(path.join(__dirname, SCRIPT_NAME), 'utf8'));
    writeFixtureFile(root, 'utils/update-license.js',
        fs.readFileSync(path.join(__dirname, 'update-license.js'), 'utf8'));
    fs.mkdirSync(path.join(root, 'packages', 'partials'), { recursive: true });
    writeFixtureFile(root, 'packages/bundle/package.json', JSON.stringify({
        name: '@fixture/bundle', private: true,
    }));
    writeFixtureFile(root, 'packages/bundle/src/index.ts',
        "export * as Async from '@fixture/async';\n");
    return root;
}

function addPartial(root, name, sources = []) {
    const relativeDir = `packages/partials/${name}`;
    writeFixtureFile(root, `${relativeDir}/package.json`, JSON.stringify({
        name: `@fixture/${name}`, version: '1.2.3', custom: { retained: true },
        exports: { './old': './old.js' },
    }));
    for (const source of sources) writeFixtureFile(root, `${relativeDir}/src/${source}`);
}

function runGenerator(root) {
    return spawnSync(process.execPath, [path.join(root, 'utils', SCRIPT_NAME)], {
        cwd: root, encoding: 'utf8',
    });
}

function readPackage(root, relativeDir) {
    return JSON.parse(fs.readFileSync(path.join(root, relativeDir, 'package.json'), 'utf8'));
}

function exportEntry(source) {
    return { default: { types: `${source}.d.ts`, default: `${source}.js` } };
}

describe('Package export generation CLI', () => {
    it('B-M-00001: Generates flat and directory classes, functions, and bundle namespaces', context => {
        const root = createFixture(context);
        addPartial(root, 'async', [
            'Classes/Flat.ts', 'Classes/EventEmitter/index.ts',
            'Classes/CircuitBreaker/index.ts', 'Functions/Wait.ts',
        ]);
        const run = runGenerator(root);
        assert.equal(run.status, 0, run.stderr);
        const partial = readPackage(root, 'packages/partials/async');
        assert.deepEqual(partial.exports, {
            '.': exportEntry('./lib/index'),
            './class/CircuitBreaker': exportEntry('./lib/Classes/CircuitBreaker/index'),
            './class/EventEmitter': exportEntry('./lib/Classes/EventEmitter/index'),
            './class/Flat': exportEntry('./lib/Classes/Flat'),
            './functions/Wait': exportEntry('./lib/Functions/Wait'),
        });
        assert.equal(partial.name, '@fixture/async');
        assert.equal(partial.version, '1.2.3');
        assert.deepEqual(partial.custom, { retained: true });
        const bundle = readPackage(root, 'packages/bundle');
        assert.deepEqual(bundle.exports, {
            '.': exportEntry('./lib/index'),
            './namespaces/Async': exportEntry('./lib/Namespaces/Async'),
        });
        assert.equal(bundle.private, true);
        const namespacePath = path.join(root, 'packages/bundle/src/Namespaces/Async.ts');
        assert.match(fs.readFileSync(namespacePath, 'utf8'),
            /export \* from '@fixture\/async';/);
        assert.match(fs.readFileSync(namespacePath, 'utf8'),
            new RegExp(`Copyright ${new Date().getFullYear()} Angus\\.Fenying`));
        const before = fs.readFileSync(path.join(root, 'packages/partials/async/package.json'), 'utf8');
        const namespaceBefore = fs.readFileSync(namespacePath, 'utf8');
        assert.equal(runGenerator(root).status, 0);
        assert.equal(fs.readFileSync(path.join(root, 'packages/partials/async/package.json'), 'utf8'), before);
        assert.equal(fs.readFileSync(namespacePath, 'utf8'), namespaceBefore);
    });

    it('B-M-00003: Uses the shared license method for namespace sources', context => {
        const root = createFixture(context);
        writeFixtureFile(root, 'utils/update-license.js',
            "module.exports.addLicenseHeader = source => '/* shared license method */\\n' + source;\n");

        const run = runGenerator(root);
        assert.ifError(run.error);
        assert.equal(run.status, 0, run.stderr);
        assert.equal(fs.readFileSync(path.join(root, 'packages/bundle/src/Namespaces/Async.ts'), 'utf8'),
            "/* shared license method */\nexport * from '@fixture/async';\n");
    });

    it('B-M-00002: Exports plural and singular error modules from partials and the bundle', context => {
        for (const source of ['Errors', 'Error']) {
            const root = createFixture(context);
            addPartial(root, 'async', [`${source}.ts`]);
            writeFixtureFile(root, `packages/bundle/src/${source}.ts`);

            const run = runGenerator(root);
            assert.equal(run.status, 0, run.stderr);
            const partial = readPackage(root, 'packages/partials/async');
            assert.deepEqual(partial.exports, {
                '.': exportEntry('./lib/index'),
                './errors': exportEntry(`./lib/${source}`),
            });
            assert.deepEqual(
                readPackage(root, 'packages/bundle').exports['./errors'],
                exportEntry(`./lib/${source}`),
            );
        }
    });

    it('B-E-00002: Prefers Errors.ts when both error modules exist', context => {
        const root = createFixture(context);
        addPartial(root, 'async', ['Errors.ts', 'Error.ts']);
        writeFixtureFile(root, 'packages/bundle/src/Errors.ts');
        writeFixtureFile(root, 'packages/bundle/src/Error.ts');

        const run = runGenerator(root);
        assert.equal(run.status, 0, run.stderr);
        for (const pkgDir of ['packages/partials/async', 'packages/bundle']) {
            assert.deepEqual(
                readPackage(root, pkgDir).exports['./errors'],
                exportEntry('./lib/Errors'),
            );
        }
    });

    it('B-E-00003: Ignores error entry directories and falls back to Error.ts', context => {
        const root = createFixture(context);
        addPartial(root, 'async', ['Error.ts']);
        addPartial(root, 'empty');
        fs.mkdirSync(path.join(root, 'packages/partials/async/src/Errors.ts'));
        fs.mkdirSync(path.join(root, 'packages/partials/empty/src/Errors.ts'), { recursive: true });
        fs.mkdirSync(path.join(root, 'packages/partials/empty/src/Error.ts'));
        fs.mkdirSync(path.join(root, 'packages/bundle/src/Errors.ts'));
        writeFixtureFile(root, 'packages/bundle/src/Error.ts');

        const run = runGenerator(root);
        assert.equal(run.status, 0, run.stderr);
        for (const pkgDir of ['packages/partials/async', 'packages/bundle']) {
            assert.deepEqual(
                readPackage(root, pkgDir).exports['./errors'],
                exportEntry('./lib/Error'),
            );
        }
        assert.deepEqual(readPackage(root, 'packages/partials/empty').exports, {
            '.': exportEntry('./lib/index'),
        });
    });

    it('B-E-00001: Excludes tests, declarations, private entries, and non-entry directories', context => {
        const root = createFixture(context);
        addPartial(root, 'async', [
            'Classes/Public.ts', 'Classes/Hidden.test.ts', 'Classes/Types.d.ts',
            'Classes/_Private.ts', 'Classes/_Internal/index.ts',
            'Classes/NoIndex/Class.ts', 'Classes/Nested/Child/index.ts',
            'Classes/PublicModule/index.ts', 'Classes/PublicModule/Impl.ts',
            'Functions/Run.ts', 'Functions/Run.test.ts', 'Functions/Types.d.ts',
            'Functions/_Private.ts', 'Functions/Directory/index.ts',
        ]);
        fs.mkdirSync(path.join(root, 'packages/partials/async/src/Classes/Fake.ts'));
        fs.mkdirSync(path.join(root, 'packages/partials/async/src/Classes/Invalid/index.ts'), { recursive: true });
        fs.mkdirSync(path.join(root, 'packages/partials/async/src/Functions/Fake.ts'));
        assert.equal(runGenerator(root).status, 0);
        assert.deepEqual(readPackage(root, 'packages/partials/async').exports, {
            '.': exportEntry('./lib/index'),
            './class/Public': exportEntry('./lib/Classes/Public'),
            './class/PublicModule': exportEntry('./lib/Classes/PublicModule/index'),
            './functions/Run': exportEntry('./lib/Functions/Run'),
        });
    });

    it('B-F-00001: Rejects colliding class entries before writing any package or namespace', context => {
        const root = createFixture(context);
        addPartial(root, 'a-valid', ['Classes/Flat.ts']);
        addPartial(root, 'z-conflict', ['Classes/Same.ts', 'Classes/Same/index.ts']);
        const packagePaths = ['a-valid', 'z-conflict'].map(name =>
            path.join(root, 'packages/partials', name, 'package.json'));
        packagePaths.push(path.join(root, 'packages/bundle/package.json'));
        const originalPackages = packagePaths.map(file => fs.readFileSync(file, 'utf8'));
        const run = runGenerator(root);
        assert.notEqual(run.status, 0);
        assert.match(run.stderr, /Conflicting class entrypoints:.*Same\.ts.*Same[/\\]index\.ts/);
        assert.deepEqual(packagePaths.map(file => fs.readFileSync(file, 'utf8')), originalPackages);
        assert.equal(fs.existsSync(path.join(root, 'packages/bundle/src/Namespaces')), false);
    });

    it('W-E-00001: Handles missing source categories and ignores non-package partial entries', context => {
        const root = createFixture(context);
        addPartial(root, 'empty');
        writeFixtureFile(root, 'packages/partials/README.txt');
        writeFixtureFile(root, 'packages/partials/not-package/src/Classes/Hidden.ts');
        writeFixtureFile(root, 'packages/bundle/src/index.ts', '// no namespaces\n');
        assert.equal(runGenerator(root).status, 0);
        assert.deepEqual(readPackage(root, 'packages/partials/empty').exports,
            { '.': exportEntry('./lib/index') });
        assert.deepEqual(readPackage(root, 'packages/bundle').exports,
            { '.': exportEntry('./lib/index') });
    });
});
