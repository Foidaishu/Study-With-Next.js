// The route table of the Laravel app, written out from routes/*.php.
// Used by the route matcher in the MVC lesson and by the policy simulator.

export type Role = 'admin' | 'staff' | 'viewer';
export type Ability = 'viewAny' | 'create' | 'update' | 'delete';
export type ModuleKey = 'items' | 'vendors' | 'warehouses' | 'fleet';

export interface RouteEntry {
  id: string;
  method: string; // GET, POST, PUT|PATCH, DELETE
  uri: string; // e.g. /items/{item}/edit
  name: string;
  action: string; // ItemController@store
  middleware: string[];
  kind: 'web' | 'api';
  module?: ModuleKey;
  /** Policy ability the controller asks for, if any. */
  ability?: Ability;
  /** True when the controller really calls Gate::authorize. */
  gate: boolean;
  file: string;
  /** Chunk id in the explorer; empty when the file only mirrors another one. */
  chunk: string;
  label: string; // human name, e.g. "Open the create form"
  actionKey?: string;
}

const MODULES: { key: ModuleKey; prefix: string; ctrl: string; param: string; noun: string; gate: boolean }[] = [
  { key: 'items', prefix: 'items', ctrl: 'ItemController', param: 'item', noun: 'item', gate: true },
  { key: 'vendors', prefix: 'vendors', ctrl: 'VendorController', param: 'vendor', noun: 'vendor', gate: true },
  { key: 'warehouses', prefix: 'warehouses', ctrl: 'WarehouseController', param: 'warehouse', noun: 'warehouse', gate: true },
  { key: 'fleet', prefix: 'fleet', ctrl: 'FleetController', param: 'vehicle', noun: 'vehicle', gate: false },
];

const WEB_SIGNED_IN = ['web', 'auth', 'active'];

function moduleRoutes(): RouteEntry[] {
  const out: RouteEntry[] = [];
  for (const m of MODULES) {
    const file = `routes/modules/${m.key}.php`;
    const base = { module: m.key, kind: 'web' as const, gate: m.gate, file };
    out.push(
      { ...base, id: `${m.key}.index`, method: 'GET', uri: `/${m.prefix}`, name: `${m.key}.index`, action: `${m.ctrl}@index`, middleware: WEB_SIGNED_IN, ability: 'viewAny', chunk: m.key === 'items' ? 'read-route' : '', label: `List ${m.noun}s`, actionKey: 'list' },
      { ...base, id: `${m.key}.create`, method: 'GET', uri: `/${m.prefix}/create`, name: `${m.key}.create`, action: `${m.ctrl}@create`, middleware: [...WEB_SIGNED_IN, 'role:admin,staff'], ability: 'create', chunk: m.key === 'items' ? 'write-routes' : '', label: `Open the add-${m.noun} form`, actionKey: 'create-form' },
      { ...base, id: `${m.key}.store`, method: 'POST', uri: `/${m.prefix}`, name: `${m.key}.store`, action: `${m.ctrl}@store`, middleware: [...WEB_SIGNED_IN, 'role:admin,staff'], ability: 'create', chunk: m.key === 'items' ? 'write-routes' : '', label: `Save a new ${m.noun}`, actionKey: 'store' },
      { ...base, id: `${m.key}.edit`, method: 'GET', uri: `/${m.prefix}/{${m.param}}/edit`, name: `${m.key}.edit`, action: `${m.ctrl}@edit`, middleware: [...WEB_SIGNED_IN, 'role:admin,staff'], ability: 'update', chunk: m.key === 'items' ? 'write-routes' : '', label: `Open the edit form`, actionKey: 'edit-form' },
      { ...base, id: `${m.key}.update`, method: 'PUT|PATCH', uri: `/${m.prefix}/{${m.param}}`, name: `${m.key}.update`, action: `${m.ctrl}@update`, middleware: [...WEB_SIGNED_IN, 'role:admin,staff'], ability: 'update', chunk: m.key === 'items' ? 'write-routes' : '', label: `Save changes to a ${m.noun}`, actionKey: 'update' },
      { ...base, id: `${m.key}.destroy`, method: 'DELETE', uri: `/${m.prefix}/{${m.param}}`, name: `${m.key}.destroy`, action: `${m.ctrl}@destroy`, middleware: [...WEB_SIGNED_IN, 'role:admin,staff'], ability: 'delete', chunk: m.key === 'items' ? 'write-routes' : '', label: `Delete a ${m.noun}`, actionKey: 'delete' },
    );
  }
  return out;
}

export const ROUTES: RouteEntry[] = [
  { id: 'login.page', method: 'GET', uri: '/', name: 'login', action: 'Route::view main', middleware: ['web', 'guest'], kind: 'web', gate: false, file: 'routes/guest.php', chunk: 'login-page', label: 'Login page' },
  { id: 'login.attempt', method: 'POST', uri: '/login', name: 'login.attempt', action: 'AuthController@login', middleware: ['web', 'guest', 'throttle:10,1'], kind: 'web', gate: false, file: 'routes/guest.php', chunk: 'auth-actions', label: 'Submit the login form' },
  { id: 'register.page', method: 'GET', uri: '/register', name: 'register', action: 'AuthController@showRegister', middleware: ['web', 'guest'], kind: 'web', gate: false, file: 'routes/guest.php', chunk: 'auth-actions', label: 'Register page' },
  { id: 'register.store', method: 'POST', uri: '/register', name: 'register.store', action: 'AuthController@register', middleware: ['web', 'guest'], kind: 'web', gate: false, file: 'routes/guest.php', chunk: 'auth-actions', label: 'Submit the register form' },
  { id: 'logout', method: 'POST', uri: '/logout', name: 'logout', action: 'AuthController@logout', middleware: WEB_SIGNED_IN, kind: 'web', gate: false, file: 'routes/user.php', chunk: 'logout', label: 'Log out' },
  { id: 'dashboard', method: 'GET', uri: '/dashboard', name: 'dashboard', action: 'Route::view dashboard', middleware: WEB_SIGNED_IN, kind: 'web', gate: false, file: 'routes/user.php', chunk: 'dashboard', label: 'Dashboard' },
  { id: 'profile.show', method: 'GET', uri: '/profile', name: 'profile.show', action: 'ProfileController@show', middleware: WEB_SIGNED_IN, kind: 'web', gate: false, file: 'routes/user.php', chunk: 'profile-group', label: 'Show own profile' },
  { id: 'profile.update', method: 'PUT', uri: '/profile', name: 'profile.update', action: 'ProfileController@update', middleware: WEB_SIGNED_IN, kind: 'web', gate: false, file: 'routes/user.php', chunk: 'profile-group', label: 'Save own profile' },
  { id: 'profile.password', method: 'GET', uri: '/profile/password', name: 'profile.password', action: 'ProfileController@editPassword', middleware: WEB_SIGNED_IN, kind: 'web', gate: false, file: 'routes/user.php', chunk: 'profile-group', label: 'Password form' },
  { id: 'profile.password.update', method: 'PUT', uri: '/profile/password', name: 'profile.password.update', action: 'ProfileController@updatePassword', middleware: WEB_SIGNED_IN, kind: 'web', gate: false, file: 'routes/user.php', chunk: 'profile-group', label: 'Save a new password' },
  ...moduleRoutes(),
  { id: 'admin.users.index', method: 'GET', uri: '/admin/users', name: 'admin.users.index', action: 'UserController@index', middleware: [...WEB_SIGNED_IN, 'role:admin'], kind: 'web', gate: false, file: 'routes/admin/users.php', chunk: 'users-routes', label: 'List users (admin)' },
  { id: 'admin.users.update', method: 'PUT', uri: '/admin/users/{user}', name: 'admin.users.update', action: 'UserController@update', middleware: [...WEB_SIGNED_IN, 'role:admin'], kind: 'web', gate: false, file: 'routes/admin/users.php', chunk: 'users-routes', label: 'Change a role (admin)' },
  { id: 'api.items', method: 'GET', uri: '/api/items', name: 'api.items.index', action: 'ItemApiController@index', middleware: ['api', 'auth:sanctum', 'api.active'], kind: 'api', gate: true, ability: 'viewAny', file: 'routes/api/items.php', chunk: 'items-endpoint', label: 'List items (API)' },
  { id: 'api.vendors', method: 'GET', uri: '/api/vendors', name: 'api.vendors.index', action: 'VendorApiController@index', middleware: ['api', 'auth:sanctum', 'api.active'], kind: 'api', gate: true, ability: 'viewAny', file: 'routes/api/vendors.php', chunk: '', label: 'List vendors (API)' },
  { id: 'api.warehouses', method: 'GET', uri: '/api/warehouses', name: 'api.warehouses.index', action: 'WarehouseApiController@index', middleware: ['api', 'auth:sanctum', 'api.active'], kind: 'api', gate: true, ability: 'viewAny', file: 'routes/api/warehouses.php', chunk: '', label: 'List warehouses (API)' },
  { id: 'api.vehicles', method: 'GET', uri: '/api/vehicles', name: 'api.vehicles.index', action: 'FleetApiController@index', middleware: ['api', 'auth:sanctum', 'api.active'], kind: 'api', gate: true, ability: 'viewAny', file: 'routes/api/fleet.php', chunk: '', label: 'List vehicles (API)' },
];

/** Turns /items/{item}/edit into a regex and tests a concrete path. */
export function matchRoute(method: string, path: string): RouteEntry | null {
  const clean = ('/' + path.replace(/^https?:\/\/[^/]+/, '').split('?')[0].replace(/^\/+|\/+$/g, '')).replace(/\/$/, '') || '/';
  const verb = method.toUpperCase();
  for (const r of ROUTES) {
    if (!r.method.split('|').includes(verb)) continue;
    const re = new RegExp('^' + r.uri.replace(/\{[^}]+\}/g, '[^/]+') + '$');
    if (re.test(clean)) return r;
  }
  return null;
}

export interface Who {
  signedIn: boolean;
  role: Role;
  active: boolean;
}

export interface Check {
  name: string;
  state: 'pass' | 'fail' | 'skip';
  text: string;
  code?: string; // HTTP status when this check stops the request
}

const ROLE_LIST = (mw: string) => mw.split(':')[1].split(',');

/** Walks the middleware list in order and stops at the first failure. */
export function evaluateMiddleware(r: RouteEntry, who: Who): { checks: Check[]; stoppedAt?: Check } {
  const checks: Check[] = [];
  let stopped: Check | undefined;
  for (const mw of r.middleware) {
    if (stopped) {
      checks.push({ name: mw, state: 'skip', text: 'Never reached.' });
      continue;
    }
    let c: Check;
    if (mw === 'web') c = { name: mw, state: 'pass', text: 'Starts the session, checks the CSRF token on form posts.' };
    else if (mw === 'api') c = { name: mw, state: 'pass', text: 'API group: no session, JSON-friendly.' };
    else if (mw.startsWith('throttle')) c = { name: mw, state: 'pass', text: 'Counts attempts: ten per minute, then 429.' };
    else if (mw === 'guest')
      c = who.signedIn
        ? { name: mw, state: 'fail', text: 'Already signed in, so Laravel redirects to the dashboard.', code: '302' }
        : { name: mw, state: 'pass', text: 'Nobody is signed in, so the visitor may continue.' };
    else if (mw === 'auth')
      c = who.signedIn
        ? { name: mw, state: 'pass', text: 'A signed-in user was found.' }
        : { name: mw, state: 'fail', text: 'Not signed in. Redirect to the login route.', code: '302' };
    else if (mw === 'auth:sanctum')
      c = who.signedIn
        ? { name: mw, state: 'pass', text: 'Bearer token found in personal_access_tokens.' }
        : { name: mw, state: 'fail', text: 'No valid token in the Authorization header.', code: '401' };
    else if (mw === 'active')
      c = who.active
        ? { name: mw, state: 'pass', text: 'is_active is true.' }
        : { name: mw, state: 'fail', text: 'Account deactivated: logged out, redirect to login with an error.', code: '302' };
    else if (mw === 'api.active')
      c = who.active
        ? { name: mw, state: 'pass', text: 'is_active is true.' }
        : { name: mw, state: 'fail', text: 'abort_unless(is_active, 403).', code: '403' };
    else if (mw.startsWith('role:')) {
      const roles = ROLE_LIST(mw);
      c = roles.includes(who.role)
        ? { name: mw, state: 'pass', text: `Role "${who.role}" is in [${roles.join(', ')}].` }
        : { name: mw, state: 'fail', text: `Role "${who.role}" is not in [${roles.join(', ')}]. abort(403).`, code: '403' };
    } else c = { name: mw, state: 'pass', text: '' };
    checks.push(c);
    if (c.state === 'fail') stopped = c;
  }
  return { checks, stoppedAt: stopped };
}

export function policyAllows(role: Role, ability: Ability, owned: boolean): { allowed: boolean; reason: string } {
  switch (ability) {
    case 'viewAny':
      return { allowed: true, reason: 'viewAny returns true for every signed-in user.' };
    case 'create':
      return role === 'admin' || role === 'staff'
        ? { allowed: true, reason: `create allows admin and staff; this user is ${role}.` }
        : { allowed: false, reason: 'create allows only admin and staff.' };
    case 'update':
      if (role === 'admin') return { allowed: true, reason: 'update: admins may edit any row.' };
      if (role === 'staff') return owned
        ? { allowed: true, reason: 'update: staff may edit rows they own (user_id matches).' }
        : { allowed: false, reason: 'update: staff may edit only rows they own, and this row belongs to someone else.' };
      return { allowed: false, reason: 'update: viewers cannot edit.' };
    case 'delete':
      return role === 'admin'
        ? { allowed: true, reason: 'delete: admins only.' }
        : { allowed: false, reason: `delete: admins only, and this user is ${role}.` };
  }
}
