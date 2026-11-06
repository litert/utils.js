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

import * as Lib from '@litert/utils-string/functions/NameCase';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

type INamePredicate = (text: string) => boolean;

/**
 * Keep every naming predicate and the PascalCase alias strictly boolean.
 *
 * @covers @litert/utils-string/functions/NameCase#isUpperSnakeCase
 * @covers @litert/utils-string/functions/NameCase#isLowerSnakeCase
 * @covers @litert/utils-string/functions/NameCase#isUpperKebabCase
 * @covers @litert/utils-string/functions/NameCase#isLowerKebabCase
 * @covers @litert/utils-string/functions/NameCase#isLowerCamelCase
 * @covers @litert/utils-string/functions/NameCase#isUpperCamelCase
 * @covers @litert/utils-string/functions/NameCase#isPascalCase
 */
export function caseNamePredicates(): void {

    const upperSnake = Lib.isUpperSnakeCase('INVOICE_ID');
    const lowerSnake = Lib.isLowerSnakeCase('invoice_id');
    const upperKebab = Lib.isUpperKebabCase('INVOICE-ID');
    const lowerKebab = Lib.isLowerKebabCase('invoice-id');
    const lowerCamel = Lib.isLowerCamelCase('invoiceId');
    const upperCamel = Lib.isUpperCamelCase('InvoiceId');
    const pascal = Lib.isPascalCase('InvoiceId');
    expectExactType<boolean, typeof upperSnake>();
    expectExactType<boolean, typeof lowerSnake>();
    expectExactType<boolean, typeof upperKebab>();
    expectExactType<boolean, typeof lowerKebab>();
    expectExactType<boolean, typeof lowerCamel>();
    expectExactType<boolean, typeof upperCamel>();
    expectExactType<boolean, typeof pascal>();
    expectExactType<INamePredicate, typeof Lib.isPascalCase>();
    // @ts-expect-error Upper snake predicates require text.
    Lib.isUpperSnakeCase(1);
    // @ts-expect-error Lower snake predicates require text.
    Lib.isLowerSnakeCase(1);
    // @ts-expect-error Upper kebab predicates require text.
    Lib.isUpperKebabCase(1);
    // @ts-expect-error Lower kebab predicates require text.
    Lib.isLowerKebabCase(1);
    // @ts-expect-error Lower camel predicates require text.
    Lib.isLowerCamelCase(1);
    // @ts-expect-error Upper camel predicates require text.
    Lib.isUpperCamelCase(1);
    // @ts-expect-error The PascalCase alias requires text.
    Lib.isPascalCase(1);
}
