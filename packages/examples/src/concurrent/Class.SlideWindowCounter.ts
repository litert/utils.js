import * as UtilConcurrent from '@litert/concurrent';
import { SlideWindowCounter } from '@litert/concurrent/class/SlideWindowCounter';
import * as LibUtils from '@litert/utils';

const options: UtilConcurrent.ISlideWindowCounterOptions = {
    'windowSizeMs': 1000,
    'windowQty': 3,
};
const counters: UtilConcurrent.ICounter[] = [
    new UtilConcurrent.SlideWindowCounter(options),
    new SlideWindowCounter(options),
    new LibUtils.Concurrent.SlideWindowCounter(options),
];

for (const counter of counters) {

    counter.increase();
    counter.increase();
    console.log('Requests in the current three-second window:', counter.getTotal());
    counter.reset();
    console.log('Count after resetting statistics:', counter.getTotal());
}
