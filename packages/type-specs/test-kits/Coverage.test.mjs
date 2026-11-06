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

import * as Test from 'node:test';
import * as Assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import ts from 'typescript';
import { compilerOptionDiagnostics, coverageDiagnostics, documentedCases, exportedTargets, publicEntries } from './Coverage.mjs';

Test.describe('Public compiler-contract coverage', () => {

    Test.it('B-M-00001: enumerates runtime exports, types and nested namespaces', () => {

        const filename = '/contracts/index.d.ts';
        const source = ts.createSourceFile(filename, `
            export declare const limit: number;
            export type Identifier = string;
            export declare namespace Units {
                class Converter { convert(): number; }
                interface Options { precision: number; }
            }
        `, ts.ScriptTarget.Latest, true);
        const host = ts.createCompilerHost({ noLib: true });
        host.getSourceFile = name => name === filename ? source : undefined;
        host.fileExists = name => name === filename;
        host.readFile = name => name === filename ? source.text : undefined;
        const program = ts.createProgram([filename], { noLib: true }, host);
        const result = exportedTargets(program, [{ specifier: '@example/library', declaration: filename }]);
        Assert.deepEqual([...result.targets].sort(), [
            '@example/library#Identifier',
            '@example/library#Units.Converter',
            '@example/library#Units.Options',
            '@example/library#limit',
        ]);
        Assert.deepEqual(result.errors, []);

        // Bundle routing has one target per namespace, not per namespace member.
        const bundle = exportedTargets(program, [{ specifier: '@litert/utils', declaration: filename }]);
        Assert.deepEqual([...bundle.targets].sort(), [
            '@litert/utils#Identifier', '@litert/utils#Units', '@litert/utils#limit',
        ]);
        const subpath = exportedTargets(program, [{
            specifier: '@litert/utils/namespaces/Units', declaration: filename,
        }]);
        Assert.deepEqual([...subpath.targets], ['@litert/utils/namespaces/Units#*']);
        Assert.ok(subpath.declarations.get('@litert/utils/namespaces/Units#*').size > 0);
    });

    Test.it('B-M-00002: collects each documented case and its coverage targets', () => {

        const source = ts.createSourceFile('Contract.ts', `
            /**
             * Preserve string input and numeric output for the parsing overload.
             * @covers @example/library#parse
             * @covers @example/library#IOptions
             * @covers @example/library#*
             */
            export function caseParsing(): void {}
        `, ts.ScriptTarget.Latest, true);
        const result = documentedCases([source]);
        Assert.equal(result.cases, 1);
        Assert.deepEqual([...result.covered], [
            '@example/library#parse', '@example/library#IOptions', '@example/library#*',
        ]);
        Assert.deepEqual(result.errors, []);
    });

    Test.it('B-M-00003: accepts complete reviewed symbol coverage', () => {

        const targets = new Set(['@example/library#parse']);
        Assert.deepEqual(coverageDiagnostics(targets, new Set(targets)), []);
    });

    Test.it('B-F-00001: reports an uncovered export and stale case metadata', () => {

        const errors = coverageDiagnostics(
            new Set(['@example/library#current']),
            new Set(['@example/library#removed']),
        );
        Assert.equal(errors.length, 2);
        Assert.match(errors[0], /Missing.*#current/);
        Assert.match(errors[1], /Stale.*#removed/);
    });

    Test.it('B-F-00002: rejects cases without a per-case JSDoc explanation', () => {

        const source = ts.createSourceFile('Contract.ts', `
            export function caseUndocumented(): void {}
            /** @covers @example/library#parse */
            export function caseOnlyTag(): void {}
        `, ts.ScriptTarget.Latest, true);
        const result = documentedCases([source]);
        Assert.equal(result.cases, 2);
        Assert.equal(result.errors.length, 2);
    });

    Test.it('B-F-00003: rejects an invalid public target annotation', () => {

        const source = ts.createSourceFile('Contract.ts', `
            /**
             * Reject missing package and symbol identifiers.
             * @covers not-a-target
             */
            export function caseMalformed(): void {}
        `, ts.ScriptTarget.Latest, true);
        Assert.match(documentedCases([source]).errors[0], /Invalid @covers/);
    });

    Test.it('B-F-00004: reports unavailable public declaration outputs', () => {

        const program = ts.createProgram([], { noLib: true });
        const result = exportedTargets(program, [{ specifier: '@example/library', declaration: '/missing.d.ts' }]);
        Assert.match(result.errors[0], /Cannot read public declarations/);
    });

    Test.it('B-E-00001: recognizes nested cases while ignoring fixture helpers', () => {

        const source = ts.createSourceFile('Contract.ts', `
            function helper(): void {}
            function scenario(): void {
                /**
                 * Keep the nested nullable result explicit.
                 * @covers @example/library#parse
                 */
                function caseNested(): void {}
            }
        `, ts.ScriptTarget.Latest, true);
        const result = documentedCases([source]);
        Assert.equal(result.cases, 1);
        Assert.deepEqual(result.errors, []);
    });

    Test.it('B-F-00005: rejects empty annotated cases and unwrapped validation', () => {

        const declaration = '/contracts/index.d.ts';
        const filename = '/contracts/case.ts';
        const texts = {
            [declaration]: 'export declare function parse(input: string): number;',
            [filename]: `
                import { parse } from './index.js';
                /** An empty case cannot cover the parser.
                 * @covers @example/library#parse
                 */
                export function caseEmpty(): void {}
                export function scenario(): void { parse('x'); }
                export const scenarioArrow = () => parse('x');
                parse('x');
            `,
        };
        const host = ts.createCompilerHost({ noLib: true });
        host.getSourceFile = name => texts[name] === undefined ? undefined : ts.createSourceFile(name, texts[name], ts.ScriptTarget.Latest, true);
        host.fileExists = name => texts[name] !== undefined;
        host.readFile = name => texts[name];
        const program = ts.createProgram([declaration, filename], { noLib: true, moduleResolution: ts.ModuleResolutionKind.Node10 }, host);
        const surface = exportedTargets(program, [{ specifier: '@example/library', declaration }]);
        const result = documentedCases([program.getSourceFile(filename)], program.getTypeChecker(), surface.declarations);
        Assert.equal(result.covered.size, 0);
        Assert.match(result.errors.join('\n'), /does not reference/);
        Assert.match(result.errors.join('\n'), /must be named case/);
        Assert.match(result.errors.join('\n'), /must use a case\* function declaration/);
        Assert.match(result.errors.join('\n'), /Top-level validation expression/);
    });

    Test.it('B-M-00004: follows an independently declared fixture into its public class', () => {

        const filename = '/contracts/fixture.ts';
        const text = `
            export class Service {}
            class Fixture extends Service {}
            const fixture = new Fixture();
            /** Verify the service through a derived fixture.
             * @covers @example/library#Service
             */
            export function caseFixture(): void { void fixture; }
        `;
        const host = ts.createCompilerHost({ noLib: true });
        host.getSourceFile = name => name === filename ? ts.createSourceFile(name, text, ts.ScriptTarget.Latest, true) : undefined;
        host.fileExists = name => name === filename;
        host.readFile = name => name === filename ? text : undefined;
        const program = ts.createProgram([filename], { noLib: true }, host);
        const surface = exportedTargets(program, [{ specifier: '@example/library', declaration: filename }]);
        const result = documentedCases([program.getSourceFile(filename)], program.getTypeChecker(), surface.declarations);
        Assert.deepEqual([...result.covered], ['@example/library#Service']);
        Assert.deepEqual(result.errors, []);
    });

    Test.it('B-M-00006: follows an imported alias to its public declaration', () => {

        const declaration = '/contracts/index.d.ts';
        const filename = '/contracts/alias.ts';
        const texts = {
            [declaration]: 'export declare function parse(input: string): number;',
            [filename]: `
                import { parse as decode } from './index.js';
                /** Validate the aliased function.
                 * @covers @example/library#parse
                 */
                export function caseAlias(): void { decode('x'); }
            `,
        };
        const host = ts.createCompilerHost({ noLib: true });
        host.getSourceFile = name => texts[name] === undefined ? undefined : ts.createSourceFile(name, texts[name], ts.ScriptTarget.Latest, true);
        host.fileExists = name => texts[name] !== undefined;
        host.readFile = name => texts[name];
        host.resolveModuleNames = () => [{ resolvedFileName: declaration, extension: ts.Extension.Dts }];
        const program = ts.createProgram([declaration, filename], { noLib: true }, host);
        const surface = exportedTargets(program, [{ specifier: '@example/library', declaration }]);
        const result = documentedCases([program.getSourceFile(filename)], program.getTypeChecker(), surface.declarations);
        Assert.deepEqual([...result.covered], ['@example/library#parse']);
        Assert.deepEqual(result.errors, []);
    });

    Test.it('B-F-00006: rejects missing or weakened strict compiler options', () => {

        const valid = {
            strict: true, noEmit: true, composite: false, skipLibCheck: false,
            module: ts.ModuleKind.NodeNext, moduleResolution: ts.ModuleResolutionKind.NodeNext,
        };
        Assert.deepEqual(compilerOptionDiagnostics(valid), []);
        for (const [key, value] of Object.entries(valid)) {

            const invalid = { ...valid, [key]: typeof value === 'boolean' ? !value : 0 };
            Assert.match(compilerOptionDiagnostics(invalid).join('\n'), new RegExp(key));
        }
        Assert.match(compilerOptionDiagnostics({ ...valid, strictNullChecks: false }).join('\n'), /strictNullChecks/);
        Assert.match(compilerOptionDiagnostics({ ...valid, noImplicitAny: false }).join('\n'), /noImplicitAny/);
    });

    Test.it('B-M-00005: discovers declaration entries and rejects divergent conditions', () => {

        const repository = fs.mkdtempSync(path.join(os.tmpdir(), 'contract-surface-'));
        try {

            for (const directory of ['packages/partials/example', 'packages/bundle']) {

                const target = path.join(repository, directory);
                fs.mkdirSync(target, { recursive: true });
                fs.writeFileSync(path.join(target, 'package.json'), JSON.stringify({
                    name: directory.endsWith('bundle') ? '@example/bundle' : '@example/library',
                    exports: { '.': { default: { types: './lib/index.d.ts' } } },
                }));
            }
            Assert.equal(publicEntries(repository).length, 2);
            const manifest = path.join(repository, 'packages/partials/example/package.json');
            fs.writeFileSync(manifest, JSON.stringify({ name: '@example/library', exports: { '.': {
                import: { types: './lib/esm.d.ts' }, require: { types: './lib/cjs.d.ts' },
            } } }));
            Assert.throws(() => publicEntries(repository), /divergent declaration targets/);
            fs.writeFileSync(manifest, JSON.stringify({ name: '@example/library', exports: { '.': {
                types: './lib/index.d.ts', import: { types: './lib/other.d.ts' },
            } } }));
            Assert.throws(() => publicEntries(repository), /divergent declaration targets/);
            fs.writeFileSync(manifest, JSON.stringify({ name: '@example/library', exports: { '.': './index.js' } }));
            Assert.throws(() => publicEntries(repository), /no declaration target/);
        }
        finally {

            fs.rmSync(repository, { recursive: true, force: true });
        }
    });
});
