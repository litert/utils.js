import type * as UtilTypes from '@litert/utils-ts-types';

interface IRouteHandlers {
    catalog: string;
    checkout: string;
}

// If no handler key matches, a route selection type can fall back to the login page.
type IRoute<T> = UtilTypes.IfIsNever<T, 'login', T>;
const guestRoute: IRoute<Extract<keyof IRouteHandlers, 'admin'>> = 'login';
const memberRoute: UtilTypes.IfIsNever<Extract<keyof IRouteHandlers, 'catalog'>, 'login', 'catalog'> = 'catalog';
console.log('Guest landing page:', guestRoute);
console.log('Member landing page:', memberRoute);
