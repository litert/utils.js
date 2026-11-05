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
 */

'use strict';

const NodeTest = require('node:test');
const NodeAssert = require('node:assert/strict');
const NodeFs = require('node:fs');
const NodePath = require('node:path');
const NodeChildProcess = require('node:child_process');

const TEMP_ROOT = NodePath.resolve(__dirname, '../.ai/temp');

function createFixture(context) {

    NodeFs.mkdirSync(TEMP_ROOT, { recursive: true });
    const root = NodeFs.mkdtempSync(NodePath.join(TEMP_ROOT, 'update-license-'));
    const scriptPath = NodePath.join(root, 'utils/update-license.js');
    const packagesPath = NodePath.join(root, 'packages');
    NodeFs.mkdirSync(NodePath.dirname(scriptPath), { recursive: true });
    NodeFs.mkdirSync(packagesPath);
    NodeFs.copyFileSync(NodePath.join(__dirname, 'update-license.js'), scriptPath);
    context.after(() => NodeFs.rmSync(root, { recursive: true, force: true }));
    return { root, scriptPath, packagesPath };
}

function writeFixtureFile(root, name, source) {

    const filePath = NodePath.join(root, name);
    NodeFs.mkdirSync(NodePath.dirname(filePath), { recursive: true });
    NodeFs.writeFileSync(filePath, source, 'utf8');
    return filePath;
}

NodeTest.describe('Tool update-license', () => {

    NodeTest.it('B-M-00001: Should generate the repository license and preserve source', context => {

        const fixture = createFixture(context);
        const { addLicenseHeader } = require(fixture.scriptPath);
        const source = '/** Public API documentation. */\nexport const value = 1;\n';
        const output = addLicenseHeader(source);

        NodeAssert.ok(output.startsWith('/**\n'));
        NodeAssert.ok(output.includes(
            `Copyright ${new Date().getFullYear()} Angus.Fenying <fenying@litert.org>`
        ));
        NodeAssert.ok(output.includes('Licensed under the Apache License, Version 2.0'));
        NodeAssert.ok(output.includes('https://www.apache.org/licenses/LICENSE-2.0'));
        NodeAssert.ok(output.includes('WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND'));
        NodeAssert.ok(output.endsWith(source));
        NodeAssert.equal(addLicenseHeader(output), output);
    });

    NodeTest.it('B-M-00002: Should preserve Apache notices in all leading comment forms', context => {

        const fixture = createFixture(context);
        const { addLicenseHeader } = require(fixture.scriptPath);
        const sources = [
            '/* Copyright 1999 Another Author. https://www.apache.org/licenses/LICENSE-2.0 */\n'
                + 'export const value = 1;\n',
            '// Copyright 2001 Another Author.\n// SPDX-License-Identifier: Apache-2.0\nexport const value = 1;\n',
            '/** Copyright 2002 Another Author.\n * SPDX-License-Identifier: Apache-2.0\n */\n'
                + 'export const value = 1;\n',
            '/** Usage documentation. */\n/* SPDX-License-Identifier: Apache-2.0 */\nexport const value = 1;\n',
            '\uFEFF#!/usr/bin/env node\r\n// SPDX-License-Identifier: Apache-2.0\r\nconsole.log(1);\r\n'
        ];

        for (const source of sources) {

            NodeAssert.equal(addLicenseHeader(source), source);
        }
    });

    NodeTest.it('B-M-00003: Should not treat body strings or later comments as leading notices', context => {

        const fixture = createFixture(context);
        const { addLicenseHeader } = require(fixture.scriptPath);
        const sources = [
            'export const url = "https://www.apache.org/licenses/LICENSE-2.0";\n',
            'export const value = 1;\n// SPDX-License-Identifier: Apache-2.0\n'
        ];

        for (const source of sources) {

            const output = addLicenseHeader(source);
            NodeAssert.ok(output.startsWith('/**\n'));
            NodeAssert.ok(output.includes('Angus.Fenying <fenying@litert.org>'));
            NodeAssert.ok(output.endsWith(source));
        }
    });

    NodeTest.it('B-M-00004: Should scan eligible regular files and remain idempotent', context => {

        const fixture = createFixture(context);
        const { updateLicenses } = require(fixture.scriptPath);
        const source = 'export const value = 1;\n';
        const main = writeFixtureFile(fixture.packagesPath, 'main.ts', source);
        const typings = writeFixtureFile(
            fixture.packagesPath,
            'nested/types.d.ts',
            'export declare const value: number;\n'
        );
        const existingSource = '// SPDX-License-Identifier: Apache-2.0\nexport const kept = 1;\n';
        const existing = writeFixtureFile(fixture.packagesPath, 'nested/kept.ts', existingSource);
        const excluded = [
            'ignored.test.ts',
            'nested/ignored.test.ts',
            'ignored.mts',
            'ignored.js',
            'node_modules/ignored.ts',
            'nested/node_modules/ignored.ts'
        ].map(name => writeFixtureFile(fixture.packagesPath, name, source));
        const outside = writeFixtureFile(fixture.root, 'outside/value.ts', source);
        NodeFs.symlinkSync(outside, NodePath.join(fixture.packagesPath, 'linked.ts'));
        NodeFs.symlinkSync(NodePath.dirname(outside), NodePath.join(fixture.packagesPath, 'linked-directory'), 'dir');

        NodeAssert.deepEqual(updateLicenses(fixture.packagesPath), { scanned: 3, updated: 2 });
        NodeAssert.ok(NodeFs.readFileSync(main, 'utf8').endsWith(source));
        NodeAssert.ok(NodeFs.readFileSync(main, 'utf8').includes('Angus.Fenying <fenying@litert.org>'));
        NodeAssert.ok(NodeFs.readFileSync(typings, 'utf8').includes('Angus.Fenying <fenying@litert.org>'));
        NodeAssert.equal(NodeFs.readFileSync(existing, 'utf8'), existingSource);

        for (const filePath of [...excluded, outside]) {

            NodeAssert.equal(NodeFs.readFileSync(filePath, 'utf8'), source, filePath);
        }

        const afterFirstRun = NodeFs.readFileSync(main, 'utf8');
        NodeAssert.deepEqual(updateLicenses(fixture.packagesPath), { scanned: 3, updated: 0 });
        NodeAssert.equal(NodeFs.readFileSync(main, 'utf8'), afterFirstRun);
    });

    NodeTest.it('B-M-00005: Should expose functions without scanning when required', context => {

        const fixture = createFixture(context);
        const source = 'export const value = 1;\n';
        const filePath = writeFixtureFile(fixture.packagesPath, 'untouched.ts', source);
        const updater = require(fixture.scriptPath);

        NodeAssert.equal(typeof updater.addLicenseHeader, 'function');
        NodeAssert.equal(typeof updater.updateLicenses, 'function');
        NodeAssert.equal(NodeFs.readFileSync(filePath, 'utf8'), source);
    });

    NodeTest.it('B-M-00006: Should scan only explicit CLI directories resolved from cwd', context => {

        const fixture = createFixture(context);
        const source = 'export const value = 1;\n';
        const bundle = writeFixtureFile(fixture.packagesPath, 'bundle/main.ts', source);
        const partial = writeFixtureFile(fixture.packagesPath, 'partials/nested/main.ts', source);
        const example = writeFixtureFile(fixture.packagesPath, 'examples/untouched.ts', source);
        const unrelated = writeFixtureFile(fixture.root, 'other/packages/untouched.ts', source);
        const args = [
            fixture.scriptPath,
            '../packages/bundle',
            NodePath.join(fixture.packagesPath, 'partials')
        ];
        const child = NodeChildProcess.spawnSync(process.execPath, args, {
            cwd: NodePath.join(fixture.root, 'other'),
            encoding: 'utf8',
            timeout: 10_000
        });

        NodeAssert.ifError(child.error);
        NodeAssert.equal(child.status, 0, child.stderr);
        NodeAssert.match(child.stdout, /Scanned 2 TypeScript files; added 2 license headers\./);

        for (const filePath of [bundle, partial]) {

            NodeAssert.ok(NodeFs.readFileSync(filePath, 'utf8').includes('Angus.Fenying <fenying@litert.org>'));
        }

        NodeAssert.equal(NodeFs.readFileSync(example, 'utf8'), source);
        NodeAssert.equal(NodeFs.readFileSync(unrelated, 'utf8'), source);
    });

    NodeTest.it('B-F-00001: Should propagate missing-directory and invalid-directory errors', context => {

        const fixture = createFixture(context);
        const { updateLicenses } = require(fixture.scriptPath);
        const regularFile = writeFixtureFile(fixture.root, 'not-a-directory.ts', 'export {};\n');

        NodeAssert.throws(() => updateLicenses(NodePath.join(fixture.root, 'missing')), Error);
        NodeAssert.throws(() => updateLicenses(regularFile), Error);
    });

    NodeTest.it('B-F-00002: Should exit nonzero when the CLI scan fails', context => {

        const fixture = createFixture(context);
        NodeFs.rmSync(fixture.packagesPath, { recursive: true });
        const child = NodeChildProcess.spawnSync(process.execPath, [fixture.scriptPath, fixture.packagesPath], {
            cwd: fixture.root,
            encoding: 'utf8',
            timeout: 10_000
        });

        NodeAssert.ifError(child.error);
        NodeAssert.equal(typeof child.status, 'number');
        NodeAssert.notEqual(child.status, 0);
        NodeAssert.notEqual(child.stderr.trim(), '');
    });

    NodeTest.it('B-F-00003: Should print usage without scanning for absent or empty CLI arguments', context => {

        const fixture = createFixture(context);
        const source = 'export const value = 1;\n';
        const target = writeFixtureFile(fixture.packagesPath, 'untouched.ts', source);
        for (const targets of [[], [''], ['packages', '']]) {

            const child = NodeChildProcess.spawnSync(process.execPath, [fixture.scriptPath, ...targets], {
                cwd: fixture.root,
                encoding: 'utf8',
                timeout: 10_000
            });

            NodeAssert.ifError(child.error);
            NodeAssert.equal(child.status, 1, JSON.stringify(targets));
            NodeAssert.equal(child.stderr.trim(), 'Usage: node utils/update-license.js <directory> [directory...]');
            NodeAssert.equal(child.stdout.trim(), '');
            NodeAssert.equal(NodeFs.readFileSync(target, 'utf8'), source);
        }
    });

    NodeTest.it('B-F-00004: Should validate every CLI directory before modifying the first target', context => {

        const fixture = createFixture(context);
        const source = 'export const value = 1;\n';
        const target = writeFixtureFile(fixture.packagesPath, 'bundle/untouched.ts', source);
        const invalidTarget = writeFixtureFile(fixture.root, 'not-a-directory.ts', source);
        const args = [fixture.scriptPath, 'packages/bundle', invalidTarget];
        const child = NodeChildProcess.spawnSync(process.execPath, args, {
            cwd: fixture.root,
            encoding: 'utf8',
            timeout: 10_000
        });

        NodeAssert.ifError(child.error);
        NodeAssert.equal(child.status, 1);
        NodeAssert.ok(child.stderr.includes(`Target must be a directory: ${invalidTarget}`));
        NodeAssert.equal(NodeFs.readFileSync(target, 'utf8'), source);
        NodeAssert.equal(NodeFs.readFileSync(invalidTarget, 'utf8'), source);
    });

    NodeTest.it('B-E-00001: Should preserve BOM, shebang and newline styles', context => {

        const fixture = createFixture(context);
        const { addLicenseHeader } = require(fixture.scriptPath);

        for (const newline of ['\n', '\r\n', '\r']) {

            for (const bom of ['', '\uFEFF']) {

                for (const shebang of ['', `#!/usr/bin/env node${newline}`]) {

                    const prefix = bom + shebang;
                    const body = `/** Usage documentation. */${newline}export const value = 1;${newline}`;
                    const output = addLicenseHeader(prefix + body);
                    const label = JSON.stringify({ newline, bom, shebang });

                    NodeAssert.ok(output.startsWith(prefix), label);
                    NodeAssert.ok(output.endsWith(body), label);
                    NodeAssert.equal(output.startsWith('\uFEFF'), Boolean(bom), label);
                    NodeAssert.equal(/[\r\n]/.test(output.split(newline).join('')), false, label);

                    if (shebang) {

                        NodeAssert.equal(output.split(newline)[0], bom + '#!/usr/bin/env node', label);
                    }

                    NodeAssert.equal(addLicenseHeader(output), output, label);
                }
            }
        }

        const unterminated = addLicenseHeader('#!/usr/bin/env node');
        NodeAssert.ok(unterminated.startsWith('#!/usr/bin/env node\n'));
        NodeAssert.ok(unterminated.includes('Angus.Fenying <fenying@litert.org>'));
    });

    NodeTest.it('B-E-00002: Should read the current year when generating each header', context => {

        const fixture = createFixture(context);
        const { addLicenseHeader } = require(fixture.scriptPath);
        const nextYear = new Date().getFullYear() + 1;
        context.mock.timers.enable({ apis: ['Date'], now: Date.UTC(nextYear, 5, 1) });

        NodeAssert.ok(addLicenseHeader('export {};\n').includes(
            `Copyright ${nextYear} Angus.Fenying <fenying@litert.org>`
        ));
    });
});
