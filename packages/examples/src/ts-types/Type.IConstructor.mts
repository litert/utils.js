import type * as UtilTypes from '@litert/utils-ts-types';
import type * as LibUtils from '@litert/utils';

class Greeter {

    public constructor(public readonly name: string) {}

    public greet(): string {

        return `Hello, ${this.name}!`;
    }
}

// Store a class constructor in a registry and construct it later.
const registered: UtilTypes.IConstructor<Greeter> = Greeter;
const bundled: LibUtils.IConstructor<Greeter> = registered;
console.log(new registered('Alice').greet());
console.log(new bundled('Bob').greet());
