import type * as UtilTypes from '@litert/utils-ts-types';
import type * as LibUtils from '@litert/utils';

// A notification handler may finish silently or provide an acknowledgement.
function acknowledge(shouldReply: boolean): UtilTypes.IMaybeVoid<string> {

    if (shouldReply) {

        return 'Order accepted';
    }
}

const reply: LibUtils.IMaybeVoid<string> = acknowledge(true);
console.log('Acknowledgement:', reply ?? '(no reply)');
console.log('Silent notification:', acknowledge(false) ?? '(no reply)');
