import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import { act, mount, loadComponent, loadApp, find, input, click } from './react-test-helpers.mjs';

let unmount;
afterEach(async () => { if (unmount) await unmount(); unmount = undefined; localStorage.clear(); });
test('complete portfolio mounts with all sections, certificates, and valid local asset links', async () => {
  unmount = await mount(await loadApp());
  assert.equal(document.querySelectorAll('h1').length, 1);
  assert.deepEqual([...document.querySelectorAll('main section')].map(section => section.id),
    ['home', 'about', 'experience', 'projects', 'skills', 'certificates', 'contact']);
  assert.equal(document.querySelectorAll('.certificates-box').length, 12);
  for (const element of document.querySelectorAll('img[src], a[href^="./Certificates/"]')) {
    const path = element.getAttribute('src') ?? element.getAttribute('href');
    await access(new URL(`../public/${path.replace(/^\.\//, '')}`, import.meta.url));
  }
});
test('project search combines category and keyword, supports expansion and clears empty filters', async () => {
  unmount = await mount(await loadComponent('Projects'));
  assert.equal(document.querySelectorAll('.projects-box').length, 6);
  await click('.filter-chips button:nth-child(2)');
  assert.equal(document.querySelectorAll('.projects-box').length, 2);
  await input('#project-search', 'OAuth');
  assert.equal(document.querySelectorAll('.projects-box').length, 1);
  assert.match(find('.projects-box h3').textContent, /Employee/);
  await click('.view-details-btn');
  assert.equal(find('.project-details').hidden, false);
  await input('#project-search', 'no-such-project');
  assert.ok(find('.empty-state'));
  await click('.empty-state button');
  assert.equal(document.querySelectorAll('.projects-box').length, 6);
  assert.equal(find('#project-search').value, '');
});

test('about and skills expand and collapse with accessible state', async () => {
  unmount = await mount(await loadComponent('About'));
  await click('button');
  assert.equal(find('#aboutCard').hidden, false);
  await click('button');
  assert.equal(find('#aboutCard').hidden, true);
  await unmount();
  unmount = await mount(await loadComponent('Skills'));
  await click('.skills-box button');
  assert.equal(find('#skill-details-0').hidden, false);
  assert.equal(find('.skills-box button').getAttribute('aria-expanded'), 'true');
});

test('theme cycles, persists and restores; mobile menu closes with Escape', async () => {
  const Header = await loadComponent('Header');
  unmount = await mount(Header);
  assert.equal(document.documentElement.dataset.theme, 'light');
  await click('.theme-toggle'); await click('.theme-toggle');
  assert.equal(document.documentElement.dataset.theme, 'dark');
  assert.equal(localStorage.getItem('portfolio-theme'), 'dark');
  await unmount(); unmount = await mount(Header);
  assert.equal(document.documentElement.dataset.theme, 'dark');
  await click('#menu-icon');
  assert.equal(find('#menu-icon').getAttribute('aria-expanded'), 'true');
  await act(async () => document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
  assert.equal(find('#menu-icon').getAttribute('aria-expanded'), 'false');
  await click('.theme-toggle');
  assert.equal(localStorage.getItem('portfolio-theme'), 'system');
});
