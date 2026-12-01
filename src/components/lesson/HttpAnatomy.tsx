'use client';

import { useState } from 'react';
import { Rich } from '@/lib/rich';

interface Seg { id: string; text: string; title: string; body: string[] }
interface Line { segs: Seg[] }

const REQUEST: Line[] = [
  { segs: [
    { id: 'verb', text: 'GET', title: 'The verb', body: ['The verb says what the client wants to do. `GET` means read and change nothing. The other verbs used in this repo are `POST` (create), `PUT` or `PATCH` (change) and `DELETE` (remove).'] },
    { id: 'path', text: ' /api/items?page=2', title: 'The path and query string', body: ['The path names the thing (`/api/items`, the item collection). Everything after `?` is the query string: extra options such as `page=2`. Laravel reads it with `request()->query()`, and `paginate()` reads `page` on its own.'] },
    { id: 'ver', text: ' HTTP/1.1', title: 'The protocol version', body: ['Which version of HTTP the client speaks. You will almost never act on it, but it is part of every request line.'] },
  ] },
  { segs: [
    { id: 'host', text: 'Host: inventory.test', title: 'Host header', body: ['One server can host many sites. `Host` says which one this request is for.'] },
  ] },
  { segs: [
    { id: 'accept', text: 'Accept: application/json', title: 'Accept header', body: ['The client asks for JSON. Laravel checks this through `expectsJson()`. In `bootstrap/app.php` the rule `$request->is(\'api/*\') || $request->expectsJson()` decides when errors render as JSON instead of an HTML page.'] },
  ] },
  { segs: [
    { id: 'auth', text: 'Authorization: Bearer 7|k3Xw…', title: 'Authorization header', body: ['The token that proves who is calling. `Bearer` means “whoever holds this token”. Sanctum looks the token up (hashed) in `personal_access_tokens`, finds the user and hands it to `auth:sanctum`.', 'A browser does not send this header. It sends a session cookie instead.'] },
  ] },
];

const RESPONSE: Line[] = [
  { segs: [
    { id: 'rver', text: 'HTTP/1.1 ', title: 'The protocol version', body: ['Same version field as in the request.'] },
    { id: 'code', text: '200 OK', title: 'The status code', body: ['A three-digit number that tells the client how it went. 2xx means it worked, 3xx means look elsewhere, 4xx means the client did something wrong, 5xx means the server broke. The next section goes through each code this repo produces.'] },
  ] },
  { segs: [
    { id: 'ctype', text: 'Content-Type: application/json', title: 'Content-Type header', body: ['Tells the client how to read the body. A web page would say `text/html`. Returning an API Resource from a controller makes Laravel set this header for you.'] },
  ] },
  { segs: [
    { id: 'body', text: '{ "data": [ { "id": 41, "item_name": "Hex bolt M8", … } ],\n  "links": { … }, "meta": { "current_page": 2, "per_page": 15, … } }', title: 'The body', body: ['The payload. `data` holds the list of items, produced by `ItemResource`. `links` and `meta` come from `paginate(15)`: URLs for next and previous pages, and counts. Section 4 shows each field.'] },
  ] },
];

export default function HttpAnatomy() {
  const [tab, setTab] = useState<'req' | 'res'>('req');
  const [sel, setSel] = useState('verb');
  const lines = tab === 'req' ? REQUEST : RESPONSE;
  const all = [...REQUEST, ...RESPONSE].flatMap((l) => l.segs);
  const cur = all.find((s) => s.id === sel) ?? all[0];
  const switchTab = (t: 'req' | 'res') => {
    setTab(t);
    setSel(t === 'req' ? 'verb' : 'code');
  };
  return (
    <div className="widget">
      <span className="widget-title">Anatomy of an HTTP message</span>
      <div role="tablist" className="tabs" aria-label="Message type">
        <button role="tab" aria-selected={tab === 'req'} onClick={() => switchTab('req')}>Request (client to server)</button>
        <button role="tab" aria-selected={tab === 'res'} onClick={() => switchTab('res')}>Response (server to client)</button>
      </div>
      <p className="hint" style={{ marginTop: 12 }}>Click any underlined part.</p>
      <div className="widget-grid">
        <pre className="http" aria-label={tab === 'req' ? 'Example request' : 'Example response'}>
          {lines.map((l, i) => (
            <span key={i}>
              {l.segs.map((s) => (
                <button key={s.id} type="button" className="seg-btn" aria-pressed={sel === s.id} onClick={() => setSel(s.id)}>
                  {s.text}
                </button>
              ))}
              {'\n'}
            </span>
          ))}
        </pre>
        <div className="detail" aria-live="polite">
          <h4>{cur.title}</h4>
          {cur.body.map((p, i) => (
            <p key={i}><Rich text={p} /></p>
          ))}
        </div>
      </div>
    </div>
  );
}
