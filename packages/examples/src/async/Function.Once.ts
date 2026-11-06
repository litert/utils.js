import * as UtilAsync from '@litert/utils-async';

interface IExportEvents {

    'progress': [exportedCount: number, totalCount: number];
    'completed': [csv: string, rowCount: number];
    'error': [error: Error];
}

interface IStartupEvents {

    'connected': [endpoint: string];
    'ready': [queueName: string];
    'error': [error: Error];
}

async function waitForAnExport(): Promise<void> {

    console.log('\n1. Await a typed completion tuple');

    const exporter = new UtilAsync.EventEmitter<IExportEvents>();

    // Ordinary subscriptions are useful for repeated progress updates.
    exporter.on('progress', (exportedCount, totalCount) => {

        console.log('Export progress:', exportedCount, '/', totalCount);
    });

    // Create the wait BEFORE starting work: events are not buffered or replayed.
    // The signal bounds this wait if the producer never completes.
    const completion = UtilAsync.once(exporter, 'completed', {
        'signal': AbortSignal.timeout(1000),
    });

    // A microtask stands in for a producer that publishes events later.
    queueMicrotask(() => {

        const names = ['Alice', 'Bob'];
        const lines = ['name'];

        for (const name of names) {

            lines.push(name);
            exporter.emit('progress', lines.length - 1, names.length);
        }

        exporter.emit('completed', lines.join('\n'), names.length);
    });

    // Inferred types: csv is string, rowCount is number.
    const [csv, rowCount] = await completion;
    console.log('Exported rows:', rowCount);
    console.log(csv);
    console.log('Completion listeners left:', exporter.listenerCount('completed')); // 0
}

async function waitForServiceStartup(): Promise<void> {

    console.log('\n2. Register all waits before starting the producer');

    const service = new UtilAsync.EventEmitter<IStartupEvents>();
    const options = { 'signal': AbortSignal.timeout(1000) };

    // Named once and static UtilAsync.EventEmitter.once have the same waiting behavior.
    const connected = UtilAsync.once(service, 'connected', options);
    const ready = UtilAsync.EventEmitter.once(service, 'ready', options);

    queueMicrotask(() => {

        // Both events fire in one turn. A wait created after await connected would miss ready.
        service.emit('connected', 'service.example:443');
        service.emit('ready', 'invoices');
    });

    const [[endpoint], [queueName]] = await Promise.all([connected, ready]);
    console.log('Service ready:', endpoint, 'queue:', queueName);
}

async function handleAnExportFailure(): Promise<void> {

    console.log('\n3. An emitter error rejects the pending wait');

    const exporter = new UtilAsync.EventEmitter<IExportEvents>();
    const completion = UtilAsync.once(exporter, 'completed', {
        'signal': AbortSignal.timeout(1000),
    });
    const failure = new Error('The report source is unavailable.');

    // While waiting for completed, once also listens for this emitter's error event.
    queueMicrotask(() => {

        exporter.emit('error', failure);
    });

    try {

        await completion;
    }
    catch (error) {

        // The original error reaches the waiter unchanged.
        if (error !== failure) {

            throw error;
        }

        console.log('Export failed:', failure.message);
    }
}

async function cancelAnExportWait(): Promise<void> {

    console.log('\n4. Cancel a wait with options.signal');

    const exporter = new UtilAsync.EventEmitter<IExportEvents>();
    const controller = new AbortController();
    const completion = UtilAsync.once(exporter, 'completed', { 'signal': controller.signal });

    // Cancelling the wait removes its subscriptions. It does not stop the producer:
    // pass a signal to the producer separately if the operation also needs cancellation.
    controller.abort(new Error('The user closed the export dialog.'));

    try {

        await completion;
    }
    catch (error) {

        if (!(error instanceof UtilAsync.E_ABORTED)) {

            throw error;
        }

        console.log('Export wait cancelled:', error.name);
        console.log('Completion listeners left:', exporter.listenerCount('completed')); // 0
    }
}

async function waitForWebEvents(): Promise<void> {

    console.log('\n5. EventTarget and AbortSignal can also be event sources');

    const form = new EventTarget();
    const submitted = UtilAsync.once(form, 'submit', {
        'signal': AbortSignal.timeout(1000),
    });

    // An EventTarget error is an ordinary event; it does not reject a submit wait.
    form.dispatchEvent(new Event('error'));
    form.dispatchEvent(new Event('submit'));

    // EventTarget waits resolve to [Event], rather than an emitter's custom arguments.
    const [submitEvent] = await submitted;
    console.log('Form event:', submitEvent.type);

    const operation = new AbortController();

    // Here the signal is the SOURCE. Its abort event resolves the wait normally.
    // This differs from options.signal above, which rejects a wait with UtilAsync.E_ABORTED.
    const aborted = UtilAsync.once(operation.signal, 'abort', {
        'signal': AbortSignal.timeout(1000),
    });

    operation.abort('The window closed');

    const [abortEvent] = await aborted;
    console.log('Signal event:', abortEvent.type, 'reason:', operation.signal.reason);
}

async function main(): Promise<void> {

    await waitForAnExport();
    await waitForServiceStartup();
    await handleAnExportFailure();
    await cancelAnExportWait();
    await waitForWebEvents();
}

main().catch((error: unknown) => {

    console.error(error);
    process.exitCode = 1;
});
