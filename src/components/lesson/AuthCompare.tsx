'use client';

import { useState } from 'react';
import Sequence, { type SeqMsg } from './Sequence';

const SESSION: { actors: string[]; messages: SeqMsg[] } = {
  actors: ['Browser', 'Laravel', 'Database'],
  messages: [
    { from: 0, to: 1, text: 'POST /login (email, password)', note: 'The login form posts the credentials once. The `web` middleware group has started a session and checked the CSRF token.' },
    { from: 1, to: 2, text: 'find user, compare hash', note: '`Auth::attempt` loads the user by email and compares the password with the stored hash. The password is never stored or compared as plain text.' },
    { from: 1, to: 0, text: '302 + Set-Cookie: laravel_session', note: 'On success Laravel regenerates the session ID and answers with a redirect. The `Set-Cookie` header gives the browser a random ID. With `SESSION_DRIVER=database` the matching row lives in the `sessions` table.' },
    { from: 0, to: 1, text: 'GET /items + Cookie', note: 'From now on the browser attaches the cookie to every request on its own. The user never types anything again.' },
    { from: 1, to: 2, text: 'session row → user', note: 'Laravel finds the session row by ID, reads the user ID from it and loads the user. This is how `auth()->user()` and `$request->user()` get their value.' },
    { from: 1, to: 0, text: '200 HTML page', note: 'The `auth` and `active` middleware passed, so the controller renders a Blade view and sends HTML.' },
  ],
};

const TOKEN: { actors: string[]; messages: SeqMsg[] } = {
  actors: ['API client', 'Laravel', 'Database'],
  messages: [
    { from: 0, to: 1, text: 'GET /api/items + Bearer token', note: 'The client sends the token in the `Authorization` header on every call. There is no cookie and no session, so the `api` group never starts one.' },
    { from: 1, to: 2, text: 'look up hashed token', note: '`auth:sanctum` hashes the incoming token and looks for it in `personal_access_tokens`. A match gives the owning user. No match ends the request with 401.' },
    { from: 1, to: 2, text: 'load user, check is_active', note: '`api.active` runs `abort_unless($request->user()?->is_active, 403, …)`. A deactivated account fails here even though its token is still valid.' },
    { from: 1, to: 0, text: '200 JSON (or 401 / 403)', note: 'The controller authorizes `viewAny`, returns a Resource collection and Laravel sends JSON. This repo has no route that creates tokens. Tests use `Sanctum::actingAs`, and a real token would come from `$user->createToken(...)` run in `php artisan tinker`.' },
  ],
};

export default function AuthCompare() {
  const [tab, setTab] = useState<'session' | 'token'>('session');
  const d = tab === 'session' ? SESSION : TOKEN;
  return (
    <div className="widget">
      <span className="widget-title">Two ways to stay signed in</span>
      <div role="tablist" className="tabs" aria-label="Authentication style">
        <button role="tab" aria-selected={tab === 'session'} onClick={() => setTab('session')}>Browser: session cookie</button>
        <button role="tab" aria-selected={tab === 'token'} onClick={() => setTab('token')}>API client: bearer token</button>
      </div>
      <p className="hint" style={{ marginTop: 12 }}>Click an arrow to read what happens in that step.</p>
      <Sequence key={tab} actors={d.actors} messages={d.messages} label={tab === 'session' ? 'Session login sequence' : 'Token request sequence'} />
    </div>
  );
}
