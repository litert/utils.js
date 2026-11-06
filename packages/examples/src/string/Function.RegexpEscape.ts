/**
 * Find a literal release tag containing regular expression punctuation.
 */

import * as UtilString from '@litert/utils-string';

const releaseTag = 'v1.2.0+[stable]';

console.log('Result:', UtilString.regexpEscape(releaseTag));

const matcher = new RegExp(`^${UtilString.regexpEscape(releaseTag)}$`);
console.log('Literal match:', matcher.test(releaseTag));
console.log('Different tag:', matcher.test('v1x2x0stable'));
