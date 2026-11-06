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

import * as Lib from '@litert/utils-object/functions/IsSubclassOf';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

class Parent {

    public id = 1;
}
class Child extends Parent {}

/**
 * Accept constructors and reject values that cannot construct instances.
 *
 * @covers @litert/utils-object/functions/IsSubclassOf#isSubclassOf
 */
export function caseConstructorInputs(): void {

    const result = Lib.isSubclassOf(Child, Parent);
    expectExactType<boolean, typeof result>();
    // @ts-expect-error Instances are not constructor inputs.
    Lib.isSubclassOf(new Child(), Parent);
    // @ts-expect-error A regular arrow function has no construct signature.
    Lib.isSubclassOf(() => 1, Parent);
}
