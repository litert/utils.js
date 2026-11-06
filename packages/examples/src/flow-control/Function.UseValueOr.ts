import * as UtilFlowControl from '@litert/utils-flow-control';

// Keep a configured port only when it is valid, otherwise choose a default.
function isValidPort(value: number): boolean {

    return Number.isInteger(value) && value > 0 && value <= 65_535;
}

console.log('Configured port:', UtilFlowControl.useValueOr(8080, isValidPort, 3000));
console.log('Invalid port fallback:', UtilFlowControl.useValueOr(-1, isValidPort, 3000));
console.log('Fallback:', UtilFlowControl.useValueOr(70_000, isValidPort, 3000));
