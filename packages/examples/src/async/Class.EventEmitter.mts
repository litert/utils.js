import * as UtilAsync from '@litert/utils-async';
import { EventEmitter } from '@litert/utils-async/class/EventEmitter';
import * as LibUtils from '@litert/utils';

interface IPaymentEvents {

    'paid': [orderId: string, amount: number];
    'error': [error: Error];
}

interface IImportEvents {

    'imported': [lineNumber: number, name: string];
    'completed': [importedCount: number];
    'error': [error: Error];
}

/**
 * Imports names while allowing callers to choose how to report progress.
 *
 * @event imported Reports each accepted name and its source line.
 * @event completed Reports the count after all rows have been imported.
 * @event error Reports an invalid row. Callers must register an error listener.
 */
class NameImporter extends EventEmitter<IImportEvents> {

    /**
     * Imports names in order, stopping at the first empty row.
     *
     * @param names The input rows to trim and import.
     */
    public run(names: readonly string[]): void {

        let importedCount = 0;

        for (const row of names) {

            const name = row.trim();
            const lineNumber = importedCount + 1;

            if (!name) {

                this.emit('error', new Error(`Row ${lineNumber} is empty.`));
                return;
            }

            importedCount++;
            this.emit('imported', lineNumber, name);
        }

        this.emit('completed', importedCount);
    }
}

function subscribeToPayments(): void {

    console.log('\n1. Typed subscriptions, ordering and cleanup');

    const payments = new UtilAsync.EventEmitter<IPaymentEvents>();

    // Keep this callback reference: off() must receive the registered function.
    function updateDashboard(orderId: string, amount: number): void {

        console.log('Dashboard:', orderId, amount);
    }

    payments.on('paid', updateDashboard);
    payments.on('paid', (orderId, amount) => {

        console.log('Receipt:', orderId, amount);
    });

    // prependListener runs before the ordinary listeners above.
    payments.prependListener('paid', orderId => {

        console.log('Audit:', orderId);
    });

    // This is a one-time CALLBACK subscription. Promise waiting is in Function.Once.
    payments.once('paid', orderId => {

        console.log('First payment:', orderId);
    });

    // All listeners run before emit returns; their argument types come from IPaymentEvents.
    console.log('Before payment');
    const handled = payments.emit('paid', 'order-001', 29);
    console.log('After payment, handled:', handled);

    // The receipt and dashboard run again; the first-payment callback does not.
    payments.emit('paid', 'order-002', 49);

    payments.off('paid', updateDashboard);
    console.log('Dashboard unsubscribed');
    payments.emit('paid', 'order-003', 19); // Audit and receipt still run.

    // This example owns the bus, so it can release every paid subscription.
    payments.removeAllListeners('paid');
    console.log('Handled after cleanup:', payments.emit('paid', 'order-004', 9)); // false
}

function publishFromABusinessClass(): void {

    console.log('\n2. A business class publishes typed events');

    const importer = new NameImporter();

    // The caller handles reporting; the importer only publishes its business events.
    importer.on('imported', (lineNumber, name) => {

        console.log('Imported:', lineNumber, name);
    });
    importer.on('completed', importedCount => {

        console.log('Import completed:', importedCount);
    });
    importer.on('error', error => {

        console.log('Import stopped:', error.message);
    });

    importer.run([' Alice ', ' Bob ']); // Imported: 1 Alice, 2 Bob; completed: 2.
    importer.run([' Carol ', '']); // Reports an error on row 2; no completed event.
}

function handleSynchronousErrors(): void {

    console.log('\n3. Error events and thrown listener exceptions');

    const payments = new LibUtils.Async.EventEmitter<IPaymentEvents>();

    payments.on('error', error => {

        console.log('Payment error event:', error.message);
    });

    // An explicitly emitted error goes to the registered error listener.
    payments.emit('error', new Error('Payment gateway is unavailable.'));

    const failure = new Error('Receipt storage is unavailable.');

    payments.on('paid', () => {

        throw failure;
    });

    // A listener exception escapes emit() synchronously; it does not emit error.
    try {

        payments.emit('paid', 'order-005', 59);
    }
    catch (error) {

        if (error !== failure) {

            throw error;
        }

        console.log('Caught by the emit caller:', failure.message);
    }
}

subscribeToPayments();
publishFromABusinessClass();
handleSynchronousErrors();
