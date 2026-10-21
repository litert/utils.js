/**
 * Check whether a report handler extends the expected base handler.
 */

import * as UtilObject from '@litert/utils-object';
import { isSubclassOf } from '@litert/utils-object/functions/IsSubclassOf';
import * as LibUtils from '@litert/utils';

class Report {

    public format = 'text';
}

class CsvReport extends Report {

    public delimiter = ',';
}

console.log('Package:', UtilObject.isSubclassOf(CsvReport, Report));
console.log('Subpath:', isSubclassOf(CsvReport, Report));
console.log('Bundle:', LibUtils.Object.isSubclassOf(CsvReport, Report));
console.log('Reverse inheritance:', isSubclassOf(Report, CsvReport));
console.log('Same class:', isSubclassOf(Report, Report));
