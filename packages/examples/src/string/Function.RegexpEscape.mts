/**
 * Find a literal release tag containing regular expression punctuation.
 */

import * as UtilString from '@litert/utils-string';
import { regexpEscape } from '@litert/utils-string/functions/RegexpEscape';
import * as LibUtils from '@litert/utils';

const releaseTag = 'v1.2.0+[stable]';

console.log('Package:', UtilString.regexpEscape(releaseTag));
console.log('Subpath:', regexpEscape(releaseTag));
console.log('Bundle:', LibUtils.String.regexpEscape(releaseTag));
const matcher = new RegExp(`^${regexpEscape(releaseTag)}$`);
console.log('Literal match:', matcher.test(releaseTag));
console.log('Different tag:', matcher.test('v1x2x0stable'));
