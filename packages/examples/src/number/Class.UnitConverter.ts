/** Convert storage sizes and durations with factors relative to the base unit. */
import * as UtilNumber from '@litert/utils-number';
import { UnitConverter } from '@litert/utils-number/class/UnitConverter';
import * as LibUtils from '@litert/utils';

const storageOptions: UtilNumber.Units.IUnitConverterOptions<string> = {
    'baseUnit': 'byte',
    'units': UtilNumber.Units.UnitConverter.makeUnitsByFactor(['KiB', 'MiB', 'GiB'], 1024),
};
const storage = new UtilNumber.Units.UnitConverter(storageOptions);
console.log('1 GiB in bytes:', storage.convert(1, 'GiB', 'byte')); // 1073741824

const upload = new UnitConverter(storageOptions);
console.log('1536 KiB in MiB:', upload.convert(1536, 'KiB', 'MiB')); // 1.5

// Factors are absolute numbers of base units, rather than adjacent-unit ratios.
const timeUnits: Array<LibUtils.Number.Units.IUnit<string>> = [
    { 'name': 'second', 'factor': 1000 },
    { 'name': 'minute', 'factor': 60_000 },
    { 'name': 'hour', 'factor': 3_600_000 },
];
const duration = new LibUtils.Number.Units.UnitConverter({
    'baseUnit': 'millisecond',
    'units': timeUnits,
});
console.log('90 seconds in minutes:', duration.convert(90, 'second', 'minute')); // 1.5
