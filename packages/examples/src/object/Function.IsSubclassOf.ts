/**
 * Check whether a report handler extends the expected base handler.
 */

import * as UtilObject from '@litert/utils-object';

class Report {

    public format = 'text';
}

class CsvReport extends Report {

    public delimiter = ',';
}

console.log('Result:', UtilObject.isSubclassOf(CsvReport, Report));

console.log('Reverse inheritance:', UtilObject.isSubclassOf(Report, CsvReport));
console.log('Same class:', UtilObject.isSubclassOf(Report, Report));
