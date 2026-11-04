/* eslint-disable */
import * as NodeTest from 'node:test';
import * as NodeAssert from 'node:assert';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import type { IMaybeVoid } from '@litert/utils-ts-types';
import {
    E_ABORTED,
    E_INVALID_EVENT_OPTIONS,
    E_INVALID_EVENT_SOURCE,
    once,
    type ICompatibleEventEmitter,
    type IEventListener
} from './index.js';

type IEventName = string | symbol;

interface IEntry {

    'eventName': IEventName;
    'listener': IEventListener<unknown[]>;
    'once': boolean;
}

const TEST_TIMEOUT_MS = 250;

class ControlledEmitter implements ICompatibleEventEmitter {

    private readonly _entries: IEntry[] = [];

    public onRegister?: (eventName: IEventName) => void;

    public throwOnRegister?: {
        'eventName': IEventName;
        'error': unknown;
    };

    public throwOnRemove?: {
        'eventName': IEventName;
        'error': unknown;
    };

    public readonly removeAttempts: IEventName[] = [];

    public once(eventName: IEventName, listener: IEventListener<unknown[]>): void {

        this._entries.push({ eventName, listener, 'once': true });
        this.onRegister?.(eventName);

        if (this.throwOnRegister?.eventName === eventName) {

            throw this.throwOnRegister.error;
        }
    }

    public removeListener(eventName: IEventName, listener: IEventListener<unknown[]>): void {

        this.removeAttempts.push(eventName);

        if (this.throwOnRemove?.eventName === eventName) {

            throw this.throwOnRemove.error;
        }

        const idx = this._entries.findIndex(entry =>
            entry.eventName === eventName && entry.listener === listener
        );

        if (idx >= 0) {

            this._entries.splice(idx, 1);
        }
    }

    public dispatch(eventName: IEventName, ...args: unknown[]): void {

        for (const entry of this._entries.slice()) {

            if (entry.eventName !== eventName || !this._entries.includes(entry)) {

                continue;
            }

            if (entry.once) {

                this._entries.splice(this._entries.indexOf(entry), 1);
            }

            entry.listener(...args);
        }
    }

    public listenerCount(eventName: IEventName): number {

        return this._entries.filter(entry => entry.eventName === eventName).length;
    }

    public clear(): void {

        this._entries.length = 0;
    }
}

function withTimeout<T>(promise: Promise<T>): Promise<T> {

    let timer: IMaybeVoid<ReturnType<typeof setTimeout>>;

    const timeout = new Promise<never>((_resolve, reject) => {

        timer = setTimeout(() => reject(new Error('The event wait timed out.')), TEST_TIMEOUT_MS);
    });

    return Promise.race([promise, timeout]).finally(() => {

        if (timer !== undefined) {

            clearTimeout(timer);
        }
    });
}

NodeTest.describe('Module Async - EventEmitter once failures', () => {

    // ─── Black-Box: Failure Flow ─────────────────────────

    NodeTest.it('B-F-00001: Invalid sources, names, options, and signals use public errors', async () => {

        await NodeAssert.rejects(
            once(null as unknown as ICompatibleEventEmitter, 'ready'),
            error => error instanceof E_INVALID_EVENT_SOURCE
        );
        await NodeAssert.rejects(
            once({} as ICompatibleEventEmitter, 'ready'),
            error => error instanceof E_INVALID_EVENT_SOURCE
        );
        await NodeAssert.rejects(
            once(new ControlledEmitter(), 7 as unknown as string),
            error => error instanceof E_INVALID_EVENT_OPTIONS
        );
        await NodeAssert.rejects(
            once(new ControlledEmitter(), 'ready', null as unknown as { signal?: AbortSignal }),
            error => error instanceof E_INVALID_EVENT_OPTIONS
        );
        await NodeAssert.rejects(
            once(new ControlledEmitter(), 'ready', { signal: {} as AbortSignal }),
            error => error instanceof E_INVALID_EVENT_OPTIONS
        );
    });

    NodeTest.it('B-F-00002: EventTarget rejects symbol event names with E_INVALID_EVENT_OPTIONS', async () => {

        const target = new EventTarget();

        await NodeAssert.rejects(
            once(target, Symbol('invalid') as unknown as string),
            error => error instanceof E_INVALID_EVENT_OPTIONS
        );
    });

    // ─── White-Box: Failure Flow ─────────────────────────

    NodeTest.it('W-F-00001: Failed error-listener registration preserves the error and cleans up', async () => {

        const emitter = new ControlledEmitter();
        const registrationError = new Error('error listener registration failed');
        emitter.throwOnRegister = { eventName: 'error', error: registrationError };

        const wait = once(emitter, 'ready');

        await NodeAssert.rejects(wait, error => error === registrationError);

        try {

            NodeAssert.strictEqual(emitter.listenerCount('ready'), 0);
            NodeAssert.strictEqual(emitter.listenerCount('error'), 0);
        }
        finally {

            emitter.clear();
        }
    });

    // ─── White-Box: Edge Cases ────────────────────────────

    NodeTest.it('W-E-00001: Reentrant source events do not leave error listeners behind', async () => {

        const emitter = new ControlledEmitter();
        emitter.onRegister = eventName => {

            if (eventName === 'ready') {

                emitter.dispatch('ready', 'during registration');
            }
        };

        const wait = once(emitter, 'ready');

        try {

            NodeAssert.deepStrictEqual(await withTimeout(wait), ['during registration']);
            NodeAssert.strictEqual(emitter.listenerCount('ready'), 0);
            NodeAssert.strictEqual(emitter.listenerCount('error'), 0);
        }
        finally {

            emitter.clear();
        }
    });

    NodeTest.it('W-E-00002: Cancellation during registration rejects and releases listeners', async () => {

        const emitter = new ControlledEmitter();
        const controller = new AbortController();
        const reason = new Error('aborted during registration');
        emitter.onRegister = eventName => {

            if (eventName === 'ready') {

                controller.abort(reason);
            }
        };

        const wait = once(emitter, 'ready', { signal: controller.signal });

        try {

            await NodeAssert.rejects(withTimeout(wait), error => {

                if (!(error instanceof E_ABORTED)) {

                    return false;
                }

                NodeAssert.strictEqual(error.origin, reason);
                return true;
            });
            NodeAssert.strictEqual(emitter.listenerCount('ready'), 0);
            NodeAssert.strictEqual(emitter.listenerCount('error'), 0);
        }
        finally {

            emitter.clear();
        }
    });

    // ─── White-Box: Failure Flow ─────────────────────────

    NodeTest.it('W-F-00002: Cleanup tries every listener and rejects with the first cleanup error', async () => {

        const emitter = new ControlledEmitter();
        const cleanupError = new Error('source cleanup failed');
        emitter.throwOnRemove = { eventName: 'ready', error: cleanupError };

        const wait = once(emitter, 'ready');

        try {

            let dispatchThrew = false;
            let dispatchError: unknown;

            try {

                emitter.dispatch('ready', 1);
            }
            catch (error) {

                dispatchThrew = true;
                dispatchError = error;
            }

            const result = await withTimeout(wait).then(
                value => ({ 'status': 'resolved', value }),
                error => ({ 'status': 'rejected', value: error })
            );

            NodeAssert.deepStrictEqual({
                'dispatchThrew': dispatchThrew,
                'dispatchError': dispatchError,
                'removeAttempts': emitter.removeAttempts,
                'resultStatus': result.status,
                'resultIsOriginalError': result.status === 'rejected' && result.value === cleanupError
            }, {
                'dispatchThrew': false,
                'dispatchError': undefined,
                'removeAttempts': ['ready', 'error'],
                'resultStatus': 'rejected',
                'resultIsOriginalError': true
            });
        }
        finally {

            emitter.clear();
        }
    });

    NodeTest.it('W-F-00003: A first registration failure removes its partial callback', async () => {

        const emitter = new ControlledEmitter();
        const registrationError = new Error('event registration failed after adding callback');
        emitter.throwOnRegister = { eventName: 'ready', error: registrationError };

        const wait = once(emitter, 'ready');

        await NodeAssert.rejects(wait, error => error === registrationError);

        try {

            NodeAssert.deepStrictEqual({
                'ready': emitter.listenerCount('ready'),
                'error': emitter.listenerCount('error')
            }, {
                'ready': 0,
                'error': 0
            });
        }
        finally {

            emitter.clear();
        }
    });

    NodeTest.it('W-F-00004: An undefined cleanup error is preserved as a rejection', async () => {

        const emitter = new ControlledEmitter();
        emitter.throwOnRemove = { eventName: 'ready', error: undefined };

        const wait = once(emitter, 'ready');

        try {

            let dispatchThrew = false;

            try {

                emitter.dispatch('ready', 1);
            }
            catch {

                dispatchThrew = true;
            }

            const result = await withTimeout(wait).then(
                value => ({ 'status': 'resolved', value }),
                error => ({ 'status': 'rejected', value: error })
            );

            NodeAssert.deepStrictEqual({
                'dispatchThrew': dispatchThrew,
                'removeAttempts': emitter.removeAttempts,
                'resultStatus': result.status,
                'resultIsUndefined': result.status === 'rejected' && result.value === undefined
            }, {
                'dispatchThrew': false,
                'removeAttempts': ['ready', 'error'],
                'resultStatus': 'rejected',
                'resultIsUndefined': true
            });
        }
        finally {

            emitter.clear();
        }
    });

    NodeTest.it('W-F-00005: Native EventTarget cleanup failures reject without uncaught errors', context => {

        const tempRoot = join(process.cwd(), '.ai', 'temp');
        mkdirSync(tempRoot, { recursive: true });
        const fixtureDir = mkdtempSync(join(tempRoot, 'event-target-once-'));
        const resultFile = join(fixtureDir, 'result.json');
        context.after(() => rmSync(fixtureDir, { recursive: true, force: true }));

        const moduleUrl = new URL('./index.js', import.meta.url).href;
        const script = [
            `import { once } from ${JSON.stringify(moduleUrl)};`,
            "import { writeFileSync } from 'node:fs';",
            'const events = [];',
            "process.on('uncaughtException', error => events.push('uncaught:' + error.message));",
            'const target = new EventTarget();',
            'const originalRemove = target.removeEventListener.bind(target);',
            "target.removeEventListener = (type, listener, options) => { if (type === 'ready') { throw new Error('native cleanup failed'); } return originalRemove(type, listener, options); };",
            "const waiting = once(target, 'ready');",
            "waiting.then(() => events.push('resolved'), error => events.push('rejected:' + error.message));",
            "target.dispatchEvent(new Event('ready'));",
            'setTimeout(() => { writeFileSync(process.argv[1], JSON.stringify(events)); }, 100);'
        ].join('\n');

        const child = spawnSync(
            process.execPath,
            ['--input-type=module', '-e', script, resultFile],
            { 'stdio': 'ignore', 'timeout': 1000 }
        );

        NodeAssert.ifError(child.error);
        NodeAssert.strictEqual(child.status, 0);
        NodeAssert.deepStrictEqual(
            JSON.parse(readFileSync(resultFile, 'utf8')),
            ['rejected:native cleanup failed']
        );
    });
});
