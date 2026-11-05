#!/usr/bin/env node
/**
 * Add missing Apache-2.0 headers to TypeScript files in selected directories.
 *
 * Usage: node utils/update-license.js <directory> [directory...]
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');

/**
 * Check leading comments for an existing Apache-2.0 license notice.
 */
function hasApacheLicenseHeader(source) {

    const commentPattern = /^\s*(\/\*[\s\S]*?\*\/|\/\/[^\r\n]*)/;
    let comment = commentPattern.exec(source);

    while (comment) {

        if (/apache\.org\/licenses\/LICENSE-2\.0\b|SPDX-License-Identifier:\s*Apache-2\.0\b/.test(comment[1])) {

            return true;
        }

        source = source.slice(comment[0].length);
        comment = commentPattern.exec(source);
    }

    return false;
}

/**
 * Add an Apache-2.0 header without changing an existing license or source text.
 *
 * The year is read when a header is added. A BOM and shebang remain at the
 * beginning of the file, and the header uses the original newline style.
 *
 * @param {string} source The original file contents.
 * @returns {string} The contents with an Apache-2.0 header.
 */
function addLicenseHeader(source) {

    const newline = source.match(/\r\n|\n|\r/)?.[0] ?? '\n';
    const bom = source.startsWith('\uFEFF') ? '\uFEFF' : '';
    let body = source.slice(bom.length);
    let prefix = bom;
    const shebang = /^#![^\r\n]*(?:\r\n|\n|\r|$)/.exec(body);

    if (shebang) {

        prefix += shebang[0];

        if (!/[\r\n]$/.test(prefix)) {

            prefix += newline;
        }

        body = body.slice(shebang[0].length);
    }

    if (hasApacheLicenseHeader(body)) {

        return source;
    }

    const header = `/**
 * Copyright ${new Date().getFullYear()} Angus.Fenying <fenying@litert.org>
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
 */`.replace(/\n/g, newline);

    return `${prefix}${header}${newline}${newline}${body}`;
}

/**
 * Add missing license headers to regular TypeScript files in a directory.
 *
 * Test files, dependency directories and symbolic links are skipped.
 * Filesystem errors are passed to the caller.
 *
 * @param {string} directory The directory to scan recursively.
 * @returns {{scanned: number, updated: number}} File counts for this scan.
 */
function updateLicenses(directory) {

    let scanned = 0;
    let updated = 0;

    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {

        if (entry.name === 'node_modules' || entry.isSymbolicLink()) {

            continue;
        }

        const file = path.join(directory, entry.name);

        if (entry.isDirectory()) {

            const counts = updateLicenses(file);
            scanned += counts.scanned;
            updated += counts.updated;
            continue;
        }

        if (!entry.isFile() || !entry.name.endsWith('.ts') || entry.name.endsWith('.test.ts')) {

            continue;
        }

        const source = fs.readFileSync(file, 'utf8');
        const next = addLicenseHeader(source);
        scanned++;

        if (next !== source) {

            fs.writeFileSync(file, next, 'utf8');
            updated++;
        }
    }

    return { scanned, updated };
}

module.exports = { addLicenseHeader, updateLicenses };

if (require.main === module) {

    const targets = process.argv.slice(2);

    if (targets.length === 0 || targets.some(directory => directory.length === 0)) {

        console.error('Usage: node utils/update-license.js <directory> [directory...]');
        process.exitCode = 1;
    }
    else {

        const directories = targets.map(directory => path.resolve(directory));

        for (const directory of directories) {

            if (!fs.statSync(directory).isDirectory()) {

                throw new TypeError(`Target must be a directory: ${directory}`);
            }
        }

        const counts = { scanned: 0, updated: 0 };

        for (const directory of directories) {

            const result = updateLicenses(directory);
            counts.scanned += result.scanned;
            counts.updated += result.updated;
        }

        console.log(`Scanned ${counts.scanned} TypeScript files; added ${counts.updated} license headers.`);
    }
}
