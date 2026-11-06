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

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { compilerOptionDiagnostics, coverageDiagnostics, documentedCases, exportedTargets, publicEntries } from './Coverage.mjs';

const specRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const repository = path.resolve(specRoot, '../..');
const diagnostics = [];
const projects = fs.readdirSync(specRoot).filter(name => fs.existsSync(path.join(specRoot, name, 'package.json')));
const entries = publicEntries(repository);
const inventory = ts.createProgram({
    rootNames: entries.map(entry => entry.declaration),
    options: { module: ts.ModuleKind.NodeNext, moduleResolution: ts.ModuleResolutionKind.NodeNext, noEmit: true },
});
const surface = exportedTargets(inventory, entries);
const covered = new Set();
let caseCount = 0;

for (const name of projects) {

    const directory = path.join(specRoot, name);
    const manifest = JSON.parse(fs.readFileSync(path.join(directory, 'package.json'), 'utf8'));

    if (manifest.private !== true || manifest.type !== 'module' || manifest.license !== 'Apache-2.0') {

        throw new Error(`Specification package must be private ESM with Apache-2.0 licensing: ${name}`);
    }

    const config = ts.readConfigFile(path.join(directory, 'tsconfig.json'), ts.sys.readFile);
    const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, directory);
    for (const error of compilerOptionDiagnostics(parsed.options)) {

        console.error(`${name}: ${error}`);
        process.exitCode = 1;
    }
    const program = ts.createProgram({ rootNames: parsed.fileNames, options: parsed.options });
    diagnostics.push(...(config.error ? [config.error] : []), ...parsed.errors, ...ts.getPreEmitDiagnostics(program));
    const sources = parsed.fileNames.map(filename => program.getSourceFile(filename)).filter(Boolean);
    const contracts = documentedCases(sources, program.getTypeChecker(), surface.declarations);
    caseCount += contracts.cases;

    for (const target of contracts.covered) {

        covered.add(target);
    }

    for (const error of contracts.errors) {

        console.error(error);
    }

    if (contracts.errors.length) {

        process.exitCode = 1;
    }

    console.log(`${name}: ${parsed.fileNames.length} files, ${contracts.cases} documented cases`);
}

if (diagnostics.length) {

    console.error(ts.formatDiagnosticsWithColorAndContext(diagnostics, {
        getCanonicalFileName: filename => filename,
        getCurrentDirectory: () => repository,
        getNewLine: () => '\n',
    }));
    process.exitCode = 1;
}

const errors = [...surface.errors, ...coverageDiagnostics(surface.targets, covered)];

for (const error of errors) {

    console.error(error);
}

if (errors.length || caseCount === 0) {

    process.exitCode = 1;
}

console.log(`Public type contracts: ${projects.length} packages, ${entries.length} import paths, ` +
    `${surface.targets.size} exported targets, ${caseCount} documented cases.`);
