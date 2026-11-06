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

import * as Lib from '@litert/utils-string/class/WildcardCompiler';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

interface IWildcardOptions {

    disableQuestionMark?: boolean;
}

/**
 * Construct with optional settings and preserve both compilation result types.
 *
 * @covers @litert/utils-string/class/WildcardCompiler#WildcardCompiler
 * @covers @litert/utils-string/class/WildcardCompiler#IWildcardCompilerOptions
 */
export function caseWildcardMethods(): void {

    const options: Lib.IWildcardCompilerOptions = { 'disableQuestionMark': true };
    const defaults: Lib.IWildcardCompilerOptions = {};
    const compiler = new Lib.WildcardCompiler();
    const configured = new Lib.WildcardCompiler(options);
    const regex = compiler.compile('invoice-*.json');
    const pattern = configured.compileToString('invoice-?.json');
    expectExactType<RegExp, typeof regex>();
    expectExactType<string, typeof pattern>();
    expectExactType<boolean, typeof compiler.disableQuestionMark>();
    expectExactType<IWildcardOptions, Lib.IWildcardCompilerOptions>();
    void defaults;
    // @ts-expect-error The question-mark setting is readonly.
    compiler.disableQuestionMark = true;
    // @ts-expect-error Wildcard patterns must be strings.
    compiler.compile(1);
    // @ts-expect-error Text compilation also requires a string pattern.
    compiler.compileToString(/invoice/);
    // @ts-expect-error The question-mark switch must be boolean.
    new Lib.WildcardCompiler({ 'disableQuestionMark': 'yes' });
}
