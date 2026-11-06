import type * as UtilTypes from '@litert/utils-ts-types';

class Greeter {

    public constructor(public readonly name: string) {}

    public greet(): string {

        return `Hello, ${this.name}!`;
    }
}

// Store a class constructor in a registry and construct it later.
const registered: UtilTypes.IConstructor<Greeter> = Greeter;
console.log(new registered('Alice').greet());
