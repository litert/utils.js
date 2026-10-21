import * as NodeChildProcess from 'node:child_process';
import * as NodeFs from 'node:fs';
import * as NodePath from 'node:path';
import { fileURLToPath } from 'node:url';

const packageRoot = fileURLToPath(new URL('../', import.meta.url));
const sourceRoot = NodePath.join(packageRoot, 'src');
const libraries = NodeFs.readdirSync(sourceRoot, { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .map(entry => entry.name)
    .sort();
const requestedLibrary = process.argv[2];

if (process.argv.length > 3
    || (requestedLibrary && !libraries.includes(requestedLibrary))) {

    console.error(`Usage: node scripts/Run.mjs [${libraries.join('|')}]`);
    process.exitCode = 1;
} else {

    const selectedLibraries = requestedLibrary ? [requestedLibrary] : libraries;
    let failures = 0;
    let executed = 0;

    for (const library of selectedLibraries) {

        const sourceDirectory = NodePath.join(sourceRoot, library);
        const sourceFiles = NodeFs.readdirSync(sourceDirectory).sort();
        const commonJsFiles = sourceFiles.filter(name => name.endsWith('.ts'));
        const moduleFiles = sourceFiles.filter(name => name.endsWith('.mts'));

        if (!commonJsFiles.length || commonJsFiles.length !== moduleFiles.length
            || commonJsFiles.some(name => !moduleFiles.includes(name.replace(/\.ts$/, '.mts')))) {

            console.error(`${library}: every example needs a .ts/.mts pair.`);
            failures++;
            continue;
        }

        for (const sourceFile of commonJsFiles) {

            for (const extension of ['.js', '.mjs']) {

                const outputFile = NodePath.join(
                    packageRoot, 'app', library, sourceFile.replace(/\.ts$/, extension),
                );
                const label = `${library}/${NodePath.basename(outputFile)}`;

                if (!NodeFs.existsSync(outputFile)) {

                    console.error(`${label}: missing build output; run npm run build.`);
                    failures++;
                    continue;
                }

                const args = ['--enable-source-maps'];

                // Node 22.6 needs this flag to require the ESM utility packages
                // from the compiled CommonJS examples.
                if (extension === '.js') {

                    args.push('--experimental-require-module');
                }

                if (library === 'test') {

                    args.push('--test', '--test-reporter=spec');
                }

                args.push(outputFile);
                console.log(`\n=== ${label} ===`);
                const child = NodeChildProcess.spawnSync(process.execPath, args, {
                    cwd: packageRoot,
                    stdio: 'inherit',
                    timeout: 30_000,
                });
                executed++;

                if (child.error || child.status !== 0) {

                    const reason = child.error?.message
                        ?? `exit ${child.status}, signal ${child.signal}`;
                    console.error(`${label}: ${reason}`);
                    failures++;
                }
            }
        }
    }

    console.log(`\nRan ${executed} examples; ${failures} failures.`);
    process.exitCode = failures ? 1 : 0;
}
