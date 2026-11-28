import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { act, mount, loadComponent, find, input, click, submit } from './react-test-helpers.mjs';

const Contact = await loadComponent('Contact');
const originalFetch = globalThis.fetch;
let unmount;
afterEach(async () => { if (unmount) await unmount(); unmount = undefined; globalThis.fetch = originalFetch; });
async function setup(apiBaseUrl = 'http://localhost:8080') { unmount = await mount(Contact, { apiBaseUrl }); }
async function fill() {
  await input('#full-name', ' Visitor ');
  await input('#email', 'visitor@example.test');
  await input('#message', ' Hello ');
}

test('unconfigured contact shows disabled controls and sends no request', async () => {
  let calls = 0;
  globalThis.fetch = async () => { calls++; };
  await setup('');
  assert.equal(find('fieldset').disabled, true);
  assert.match(find('#contact-availability').textContent, /unavailable/);
  await submit();
  assert.equal(calls, 0);
});

test('trims payload, blocks duplicate submissions and clear while pending, and clears only on 202', async () => {
  const calls = [];
  let resolve;
  globalThis.fetch = (...args) => { calls.push(args); return new Promise(done => { resolve = done; }); };
  await setup(); await fill(); await submit(); await submit();
  await click('.secondary-btn');
  assert.equal(calls.length, 1);
  assert.equal(calls[0][0], 'http://localhost:8080/api/contact');
  assert.deepEqual(JSON.parse(calls[0][1].body), { name: 'Visitor', email: 'visitor@example.test', message: 'Hello' });
  assert.equal(find('form').getAttribute('aria-busy'), 'true');
  assert.equal(find('#message').value, ' Hello ');
  await act(async () => resolve({ status: 202, ok: true }));
  assert.equal(find('.form-status').textContent, 'Thanks. Your message was accepted');
  assert.equal(find('#message').value, '');
  assert.equal(find('form').getAttribute('aria-busy'), 'false');
});

for (const status of [0, 429, 503, 200]) {
  test(`retains input and permits retry after ${status || 'network failure'}`, async () => {
    globalThis.fetch = async () => { if (!status) throw new Error('offline'); return { status, ok: status === 200 }; };
    await setup(); await fill(); await submit();
    assert.equal(find('#message').value, ' Hello ');
    assert.equal(find('.form-status').getAttribute('role'), 'alert');
    if (status === 429) assert.match(find('.form-status').textContent, /Too many requests/);
    assert.equal(find('[type="submit"]').disabled, false);
    globalThis.fetch = async () => ({ status: 202, ok: true });
    await submit();
    assert.equal(find('#message').value, '');
  });
}

test('validates required values, whitespace, and email before sending', async () => {
  let calls = 0;
  globalThis.fetch = async () => { calls++; };
  await setup(); await submit();
  assert.equal(document.querySelectorAll('[aria-invalid="true"]').length, 3);
  await input('#full-name', '   '); await input('#email', 'invalid'); await input('#message', '  ');
  await submit();
  assert.equal(calls, 0);
  await click('.secondary-btn');
  assert.equal(document.querySelectorAll('[aria-invalid="true"]').length, 0);
  assert.equal(find('#message-count').textContent, '0 / 5,000');
});

test('aborts the active request on unmount', async () => {
  let signal;
  globalThis.fetch = (_, options) => {
    signal = options.signal;
    return new Promise((_, reject) => signal.addEventListener('abort', () => reject(new Error('aborted'))));
  };
  await setup(); await fill(); await submit();
  await unmount(); unmount = undefined;
  assert.equal(signal.aborted, true);
});
