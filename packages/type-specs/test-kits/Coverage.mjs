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
import ts from 'typescript';

/**
 * Collect declaration targets from a package export's nested conditions.
 */
function declarationTarget(entry) {

    if (!entry || typeof entry !== 'object') {

        return undefined;
    }

    const targets = [...new Set([
        ...(typeof entry.types === 'string' ? [entry.types] : []),
        ...Object.entries(entry)
            .filter(([condition]) => condition !== 'types')
            .map(([, condition]) => declarationTarget(condition))
            .filter(Boolean),
    ])];

    if (targets.length > 1) {

        throw new Error(`Export conditions have divergent declaration targets: ${targets.join(', ')}`);
    }

    return targets[0];
}

/**
 * Discover public declaration entrypoints from the authoritative export maps.
 */
export function publicEntries(repository) {

    const partials = path.join(repository, 'packages/partials');
    const directories = fs.readdirSync(partials).map(name => path.join(partials, name));
    directories.push(path.join(repository, 'packages/bundle'));
    const entries = [];

    for (const directory of directories) {

        const manifest = JSON.parse(fs.readFileSync(path.join(directory, 'package.json'), 'utf8'));

        for (const [subpath, conditions] of Object.entries(manifest.exports)) {

            const declaration = declarationTarget(conditions);

            if (!declaration) {

                throw new Error(`Export has no declaration target: ${manifest.name}${subpath.slice(1)}`);
            }

            entries.push({
                specifier: manifest.name + subpath.slice(1),
                declaration: path.resolve(directory, declaration),
            });
        }
    }

    return entries;
}

/**
 * Enumerate exported types, values and namespace leaves without snapshotting their types.
 */
export function exportedTargets(program, entries) {

    const checker = program.getTypeChecker();
    const targets = new Set();
    const declarations = new Map();
    const errors = [];

    function visitExports(module, prefix, ancestors, recurse = true) {

        for (const exported of checker.getExportsOfModule(module)) {

            const name = `${prefix}${exported.name}`;
            const resolved = exported.flags & ts.SymbolFlags.Alias
                ? checker.getAliasedSymbol(exported)
                : exported;

            if (recurse && (resolved.flags & ts.SymbolFlags.Module) && !ancestors.has(resolved)) {

                const children = checker.getExportsOfModule(resolved);

                if (children.length) {

                    visitExports(resolved, `${name}.`, new Set([...ancestors, resolved]));
                    continue;
                }
            }

            targets.add(name);
            declarations.set(name, declarationKeys(resolved));
        }
    }

    for (const entry of entries) {

        const source = program.getSourceFile(entry.declaration);
        const module = source && checker.getSymbolAtLocation(source);

        if (!module) {

            errors.push(`Cannot read public declarations: ${entry.specifier} (${entry.declaration})`);
            continue;
        }

        if (entry.specifier.startsWith('@litert/utils/namespaces/')) {

            const target = `${entry.specifier}#*`;
            targets.add(target);
            declarations.set(target, declarationKeys(module));
        }
        else {

            visitExports(module, `${entry.specifier}#`, new Set([module]), entry.specifier !== '@litert/utils');
        }
    }

    return { targets, errors, declarations };
}

/**
 * Identify declarations consistently across independent TypeScript programs.
 */
function declarationKeys(symbol) {

    return new Set((symbol?.declarations ?? []).map(declaration => {

        const source = declaration.getSourceFile();
        const filename = fs.existsSync(source.fileName)
            ? (ts.sys.realpath?.(source.fileName) ?? source.fileName)
            : source.fileName;
        return `${filename}:${declaration.pos}:${declaration.end}`;
    }));
}

/**
 * Reject compiler settings that weaken the published type contract checks.
 */
export function compilerOptionDiagnostics(options) {

    const errors = [];
    const required = {
        strict: true,
        noEmit: true,
        composite: false,
        skipLibCheck: false,
        module: ts.ModuleKind.NodeNext,
        moduleResolution: ts.ModuleResolutionKind.NodeNext,
    };

    for (const [name, value] of Object.entries(required)) {

        if (options[name] !== value) {

            errors.push(`Compiler option ${name} must be ${value}`);
        }
    }

    for (const name of [
        'alwaysStrict', 'noImplicitAny', 'noImplicitThis', 'strictBindCallApply',
        'strictBuiltinIteratorReturn', 'strictFunctionTypes', 'strictNullChecks',
        'strictPropertyInitialization', 'useUnknownInCatchVariables',
    ]) {

        if (options[name] === false) {

            errors.push(`Strict compiler option ${name} must not be disabled`);
        }
    }

    return errors;
}

/**
 * Require meaningful JSDoc and coverage annotations on each compile-only case.
 */
export function documentedCases(sources, checker, declarations) {

    const covered = new Set();
    const errors = [];
    let cases = 0;

    for (const source of sources) {

        const fixtureFiles = new Set(sources.map(item => item.fileName));

        function referencedDeclarations(body) {

            const references = new Set();
            const visited = new Set();

            function inspect(node) {

                if (ts.isIdentifier(node)) {

                    let symbol = checker.getSymbolAtLocation(node);

                    if (symbol?.flags & ts.SymbolFlags.Alias) {

                        symbol = checker.getAliasedSymbol(symbol);
                    }

                    for (const key of declarationKeys(symbol)) {

                        references.add(key);
                    }

                    for (const declaration of symbol?.declarations ?? []) {

                        const topLevelVariable = ts.isVariableDeclaration(declaration) &&
                            ts.isVariableDeclarationList(declaration.parent) &&
                            ts.isVariableStatement(declaration.parent.parent) &&
                            ts.isSourceFile(declaration.parent.parent.parent);

                        if (
                            fixtureFiles.has(declaration.getSourceFile().fileName) &&
                            !visited.has(declaration) &&
                            declaration !== body &&
                            !ts.isParameter(declaration) &&
                            (!ts.isVariableDeclaration(declaration) || topLevelVariable)
                        ) {

                            visited.add(declaration);
                            inspect(declaration);
                        }
                    }
                }

                ts.forEachChild(node, inspect);
            }

            inspect(body);
            return references;
        }

        function visit(node) {

            if (
                ts.isFunctionDeclaration(node) &&
                node.modifiers?.some(modifier => modifier.kind === ts.SyntaxKind.ExportKeyword) &&
                !node.name?.text.startsWith('case')
            ) {

                errors.push(`Exported verification function must be named case*: ${source.fileName}:${node.getStart()}`);
            }

            if (ts.isExpressionStatement(node) && node.parent === source) {

                errors.push(`Top-level validation expression must be inside a documented case: ${source.fileName}:${node.getStart()}`);
            }

            if (
                ts.isVariableStatement(node) &&
                node.modifiers?.some(modifier => modifier.kind === ts.SyntaxKind.ExportKeyword) &&
                node.declarationList.declarations.some(declaration => declaration.initializer && (
                    ts.isArrowFunction(declaration.initializer) || ts.isFunctionExpression(declaration.initializer)
                ))
            ) {

                errors.push(`Exported verification function must use a case* function declaration: ${source.fileName}:${node.getStart()}`);
            }

            if (ts.isFunctionDeclaration(node) && node.name?.text.startsWith('case')) {

                cases++;
                const location = `${source.fileName}:${source.getLineAndCharacterOfPosition(node.getStart()).line + 1}`;
                const docs = node.jsDoc ?? [];
                const description = docs.map(doc => typeof doc.comment === 'string' ? doc.comment : '').join(' ').trim();
                // Scoped package names start with @, which the JSDoc parser treats
                // as another tag. Read coverage identifiers from the original text.
                const tags = docs.flatMap(doc => [...doc.getText(source).matchAll(/@covers\s+(\S+)/g)]);
                const references = checker && node.body ? referencedDeclarations(node) : undefined;

                if (!description || tags.length === 0) {

                    errors.push(`Case requires descriptive JSDoc and @covers: ${location} (${node.name.text})`);
                }

                for (const tag of tags) {

                    const target = tag[1];

                    if (!/^@[^\s#]+#(?:[\w$.]+|\*)$/.test(target)) {

                        errors.push(`Invalid @covers target at ${location}: ${target}`);
                        continue;
                    }

                    const expected = declarations?.get(target);

                    if (expected && references && ![...expected].some(key => references.has(key))) {

                        errors.push(`Case does not reference its @covers target at ${location}: ${target}`);
                        continue;
                    }

                    covered.add(target);
                }
            }

            ts.forEachChild(node, visit);
        }

        visit(source);
    }

    return { covered, cases, errors };
}

/**
 * Compare documented contract coverage with the current public import surface.
 */
export function coverageDiagnostics(targets, covered) {

    const errors = [];

    for (const target of targets) {

        if (!covered.has(target)) {

            errors.push(`Missing public contract case: ${target}`);
        }
    }

    for (const target of covered) {

        if (!targets.has(target)) {

            errors.push(`Stale or non-public @covers target: ${target}`);
        }
    }

    return errors;
}
