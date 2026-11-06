import * as UtilConcurrent from '@litert/concurrent';

const options: UtilConcurrent.ISlideWindowCounterOptions = {
    'windowSizeMs': 1000,
    'windowQty': 3,
};

const counter = new UtilConcurrent.SlideWindowCounter(options);

counter.increase();
counter.increase();

console.log('Requests in the current three-second window:', counter.getTotal());
counter.reset();
console.log('Count after resetting statistics:', counter.getTotal());
