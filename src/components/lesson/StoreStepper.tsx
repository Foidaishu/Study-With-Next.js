'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import CodeBlock from '@/components/CodeBlock';
import { Rich } from '@/lib/rich';
import { codeHref as c } from '@/lib/paths';
import { policyAllows, type Role } from '../../data/routes';

const CATEGORIES = ['Electronics', 'Mechanical Parts', 'Raw Materials', 'Consumables', 'Packaging'];

interface Props { validatedCode: string }

export default function StoreStepper({ validatedCode }: Props) {
  const [role, setRole] = useState<Role>('staff');
  const [name, setName] = useState('Hex bolt M8');
  const [unit, setUnit] = useState('100 pcs');
  const [cat, setCat] = useState('Mechanical Parts');
  const [wantsJson, setWantsJson] = useState(false);
  const [step, setStep] = useState(0);

  const run = useMemo(() => {
    const auth = policyAllows(role, 'create', false);
    // role middleware runs before the controller for this route
    const mwOk = role === 'admin' || role === 'staff';
    const errors: Record<string, string> = {};
    if (!name.trim()) errors.item_name = 'The item name field is required.';
    else if (name.length > 255) errors.item_name = 'The item name field must not be greater than 255 characters.';
    if (unit.length > 255) errors.unit_size = 'The unit size field must not be greater than 255 characters.';
    if (!cat) errors.category = 'The category field is required.';
    else if (!CATEGORIES.includes(cat)) errors.category = 'The selected category is invalid.';
    return { auth, mwOk, errors, valid: Object.keys(errors).length === 0 };
  }, [role, name, unit, cat]);

  const stopAt = !run.mwOk ? 0 : !run.valid ? 2 : -1; // step index where it ends (0 = gate, 2 = validation)
  const reached = (i: number) => stopAt === -1 || i <= stopAt;

  const STEPS = [
    {
      title: 'Gate: role middleware and policy',
      code: "Gate::authorize('create', Item::class);",
      body: run.mwOk
        ? `The route already passed \`role:admin,staff\`. Then \`Gate::authorize('create', Item::class)\` calls \`ItemPolicy::create\`. ${run.auth.reason}`
        : `The \`role:admin,staff\` middleware on this route stops a ${role} before the controller runs, so \`Gate::authorize\` is never reached. The policy would refuse as well: ${run.auth.reason}`,
      result: run.mwOk ? 'Allowed. Continue.' : '403 Forbidden. Nothing is validated or saved.',
      ok: run.mwOk,
    },
    {
      title: 'Read the request',
      code: '// $request holds the posted form fields\n$request->all();',
      body: 'Laravel has already parsed the posted form into the `Request` object. Nothing is trusted yet: these are just strings from the browser.',
      result: `item_name="${name}", unit_size="${unit}", category="${cat || ''}"`,
      ok: true,
    },
    {
      title: 'Validate',
      code: validatedCode,
      body: 'Each field has a list of rules, checked left to right. If any rule fails, Laravel throws a validation exception and the controller stops. Only fields named in the rules come back from `validate()`, so extra fields a client sends are dropped here as well.',
      result: run.valid
        ? 'All rules pass. Returns item_name, tech_spec, unit_size and category.'
        : wantsJson ? '422 Unprocessable Content with an errors object.' : '302 back to the form with errors and the old input in the session.',
      ok: run.valid,
    },
    {
      title: 'Save',
      code: 'Item::create($this->validated($request));',
      body: '`create` builds an `Item` from the validated array, fills only the `$fillable` columns, runs the `creating` hook that stamps `user_id`, and inserts the row. The next section looks at both.',
      result: 'One new row in `items`, owned by the signed-in user.',
      ok: true,
    },
    {
      title: 'Redirect',
      code: "return redirect()->route('items.index')\n    ->with('status', 'Item added.');",
      body: 'After a successful post the server answers with a redirect rather than a page. The browser then makes a fresh `GET /items`, so pressing refresh cannot post the form a second time. `with(\'status\', …)` stores a one-time flash message that the next page shows once.',
      result: '302 to /items. The list shows “Item added.”',
      ok: true,
    },
  ];
  const cur = STEPS[step];
  const dead = !reached(step);

  return (
    <div className="widget">
      <span className="widget-title">Follow a form post</span>
      <p className="hint">Fill in the form like a user would, then step through <code>ItemController::store</code>. Break a rule on purpose.</p>
      <div className="step-io">
        <div>
          <div className="field-row">
            <div className="field">
              <label htmlFor="ss-role">Signed in as</label>
              <select id="ss-role" value={role} onChange={(e) => { setRole(e.target.value as Role); setStep(0); }}>
                <option value="admin">Admin</option><option value="staff">Staff</option><option value="viewer">Viewer</option>
              </select>
            </div>
          </div>
          <div className="field" style={{ marginBottom: 10 }}>
            <label htmlFor="ss-name">item_name</label>
            <input id="ss-name" type="text" value={name} onChange={(e) => setName(e.target.value)} style={{ width: '100%' }} />
            {step >= 2 && reached(2) && run.errors.item_name && <p className="field-error-msg">{run.errors.item_name}</p>}
          </div>
          <div className="field" style={{ marginBottom: 10 }}>
            <label htmlFor="ss-unit">unit_size (optional)</label>
            <input id="ss-unit" type="text" value={unit} onChange={(e) => setUnit(e.target.value)} style={{ width: '100%' }} />
          </div>
          <div className="field" style={{ marginBottom: 10 }}>
            <label htmlFor="ss-cat">category</label>
            <select id="ss-cat" value={cat} onChange={(e) => setCat(e.target.value)}>
              <option value="">(none selected)</option>
              {CATEGORIES.map((x) => <option key={x}>{x}</option>)}
              <option value="Gadgets">Gadgets (not in the list)</option>
            </select>
            {step >= 2 && reached(2) && run.errors.category && <p className="field-error-msg">{run.errors.category}</p>}
          </div>
          <label className="chk"><input type="checkbox" checked={wantsJson} onChange={(e) => setWantsJson(e.target.checked)} /> Client asked for JSON (<code>Accept: application/json</code>)</label>
        </div>
        <div className="detail" aria-live="polite">
          <h4>Step {step + 1} of {STEPS.length}: {cur.title}</h4>
          {dead ? (
            <p><strong>Not reached.</strong> The request already ended at step {stopAt + 1}.</p>
          ) : (
            <>
              <CodeBlock code={cur.code} />
              <p><Rich text={cur.body} /></p>
              <p><strong>Result.</strong> <Rich text={cur.result} /></p>
              {step === 2 && !run.valid && wantsJson && (
                <pre className="json">{JSON.stringify({ message: Object.values(run.errors)[0] + (Object.keys(run.errors).length > 1 ? ` (and ${Object.keys(run.errors).length - 1} more error${Object.keys(run.errors).length > 2 ? 's' : ''})` : ''), errors: Object.fromEntries(Object.entries(run.errors).map(([k, v]) => [k, [v]])) }, null, 2)}</pre>
              )}
            </>
          )}
          <div className="links" style={{ marginTop: 10 }}>
            <Link href={c('app/Http/Controllers/ItemController.php', 'store')}>ItemController::store</Link>
            <Link href={c('app/Http/Controllers/ItemController.php', 'validated')}>Rules</Link>
          </div>
        </div>
      </div>
      <div className="stepper" style={{ marginTop: 14, display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <button type="button" className="btn sm ghost" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
        <button type="button" className="btn sm tape" disabled={step === STEPS.length - 1} onClick={() => setStep(step + 1)}>Next step</button>
        <span className="ui muted" style={{ fontSize: '.85rem' }}>Step {step + 1} of {STEPS.length}</span>
      </div>
    </div>
  );
}
