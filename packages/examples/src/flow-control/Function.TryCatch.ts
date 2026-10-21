import * as UtilFlowControl from '@litert/utils-flow-control';
import { tryCatch } from '@litert/utils-flow-control/functions/TryCatch';
import * as LibUtils from '@litert/utils';

interface ISettings {
    theme: string;
}

async function main(): Promise<void> {

    // An optional JSON settings file can fall back to defaults on malformed input.
    const options: UtilFlowControl.ITryCatchOptions<ISettings, ISettings, void> = {
        'try': () => JSON.parse('{"theme":"dark"}') as ISettings,
        'catch': () => ({ 'theme': 'light' }),
        'finally': () => {

            console.log('Finished reading settings.');
        },
    };
    const settings: UtilFlowControl.ITryCatchResult<ISettings, ISettings, void> = UtilFlowControl.tryCatch(options);
    console.log('Settings:', settings);
    console.log('Malformed settings:', tryCatch({
        'try': () => JSON.parse('invalid JSON') as ISettings,
        'catch': () => ({ 'theme': 'light' }),
    }));

    // Await the expression when its operation returns a promise.
    const cachedTheme = await LibUtils.tryCatch({
        'try': (): Promise<string> => Promise.resolve(settings.theme),
        'catch': (): string => 'light',
    });
    console.log('Async theme:', cachedTheme);
}

main().catch((error: unknown) => {

    console.error(error);
    process.exitCode = 1;
});
