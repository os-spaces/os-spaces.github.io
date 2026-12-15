import { apps, project } from './catalog.js';

const get = selector => document.querySelector(selector);
const search = get('input[type=search]');
const platform = get('#platform');
const commands = get('#commands');
const tabs = [...document.querySelectorAll('[data-mode]')];
let mode = 'all';

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text) node.textContent = text;
  return node;
}

function link(label, url, cls = '') {
  const a = el('a', cls, label);
  a.href = url;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  return a;
}

const theme = get('.theme');
function setDark(on) {
  document.documentElement.classList.toggle('dark', on);
  theme.setAttribute('aria-pressed', String(on));
}
try { setDark(localStorage.getItem('theme') === 'dark'); } catch {}
theme.onclick = () => {
  const on = !document.documentElement.classList.contains('dark');
  setDark(on);
  try { localStorage.setItem('theme', on ? 'dark' : 'light'); } catch {}
};

// Preserve every space in the rendered text. Only the source string is copied.
function highlight(code, source) {
  let executable = true;
  let group = code;
  for (const token of source.split(/(\s+|\|)/)) {
    if (!token) continue;
    if (!token.trim()) { group.append(token); continue; }
    let kind = 'argument';
    if (token === '|') {
      kind = 'operator';
      group = el('span', 'pipeline');
      code.append(group);
    } else if (executable) kind = 'program';
    else if (token.startsWith('https://')) kind = 'url';
    else if (token.startsWith('-')) kind = 'flag';
    group.append(el('span', kind, token));
    executable = token === '|';
  }
}

function snippet(option) {
  const node = el('div', 'terminal');
  const code = el('code');
  code.tabIndex = 0;
  const button = el('button', 'copy');
  button.setAttribute('aria-label', 'Befehl kopieren');
  button.title = 'Befehl kopieren';
  const status = el('span', 'copy-result');
  status.setAttribute('role', 'status');
  if (!option) {
    code.textContent = 'Gib einen Projektnamen von os-spaces oder DotNaos ein.';
    button.disabled = true;
  } else highlight(code, option.command);
  let timer;
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(option.command);
      status.textContent = 'Kopiert';
    } catch {
      window.getSelection()?.selectAllChildren(code);
      status.textContent = 'Manuell kopieren';
    }
    clearTimeout(timer);
    timer = setTimeout(() => { status.textContent = ''; }, 1800);
  };
  node.append(code, button, status);
  return node;
}

const examples = apps.flatMap(app => app.options.filter(o => o.command).map(option => ({
  app, option, name: app.name + ' · ' + option.label,
})));
for (const { name } of examples) commands.add(new Option(name));
commands.add(new Option('Anderes Projekt'));
const custom = get('#custom input');

function showExample() {
  const selected = examples[commands.selectedIndex];
  get('#custom').hidden = !!selected;
  const option = selected ? selected.option : project(custom.value.trim());
  get('#snippet').replaceChildren(snippet(option));
  get('#script').href = option?.url ?? 'install.sh';
  get('#requirement').textContent = selected?.app.id === 'systems' ? 'Vorab Geräteprofil prüfen' :
    selected?.app.id === 'dotfiles' ? 'Vorab Konfiguration sichern' : 'GitHub-Zugriff erforderlich';
}
commands.onchange = () => {
  showExample();
  if (!get('#custom').hidden) custom.focus();
};
custom.oninput = showExample;
function cycle(step) {
  commands.selectedIndex = (commands.selectedIndex + step + commands.length) % commands.length;
  showExample();
}
get('#prev').onclick = () => cycle(-1);
get('#next').onclick = () => cycle(1);
showExample();

function matchesMode(app, filter) {
  if (filter === 'web') return !!app.web;
  if (filter === 'install') return app.options.length > 0;
  return true;
}

function optionsFor(app) {
  return app.options.filter(o => !platform.value || o.platforms.includes(platform.value));
}

function details(app, choices) {
  const panel = el('div', 'details');
  panel.id = 'detail-' + app.id;
  const info = el('div', 'about');
  if (app.note) info.append(el('p', '', app.note));
  if (app.web) info.append(link('Im Browser öffnen ↗', app.web, 'visit'));
  if (app.repo) info.append(link('GitHub ↗', app.repo));
  if (app.id === 'axiom') info.append(link('Playground ↗', 'https://axlang.dev/play/'));
  if (app.id === 'os-spaces') info.append(link('Installationsanleitung ↗', 'https://github.com/os-spaces/os-spaces.github.io#readme'));
  if (app.repo && !['ego-lite', 'systems'].includes(app.id)) {
    info.append(el('small', '', 'Private Dateien erfordern Zugriff auf das GitHub-Projekt.'));
  }
  panel.append(info);
  const files = el('div', 'files');
  for (const option of choices) {
    const row = el('div', 'file');
    const summary = el('div', 'file-name');
    const label = el('div');
    label.append(el('strong', '', option.label), el('small', '', option.platforms.join(' · ')));
    const title = option.command ? 'Skript ↗' : option.url.endsWith('/latest') ? 'Release ↗' : 'Laden ↗';
    summary.append(label, link(title, option.url, 'download'));
    row.append(summary);
    if (option.command) row.append(snippet(option));
    files.append(row);
  }
  if (choices.length) panel.append(files);
  else panel.classList.add('compact');
  return panel;
}

function appRow(app, index) {
  const choices = optionsFor(app);
  const item = el('article', 'item');
  const button = el('button', 'row');
  button.setAttribute('aria-expanded', 'false');
  const icon = el('img');
  icon.src = app.icon;
  icon.alt = '';
  icon.width = icon.height = 46;
  const action = choices.length ? 'Installieren' : app.web ? 'Web-App' : app.repo ? 'Projekt' : 'Entwurf';
  button.append(el('span', 'number', String(index + 1).padStart(2, '0')), icon,
    el('span', 'name', app.name), el('span', 'desc', app.description),
    el('span', 'action', action), el('span', 'plus'));
  const panel = details(app, choices);
  panel.hidden = true;
  button.setAttribute('aria-controls', panel.id);
  button.onclick = () => {
    panel.hidden = !panel.hidden;
    button.setAttribute('aria-expanded', String(!panel.hidden));
    if (!panel.hidden && button.getBoundingClientRect().top < 75) button.scrollIntoView();
  };
  item.append(button, panel);
  return item;
}

function filter() {
  const query = search.value.trim().toLowerCase();
  const visible = apps.filter(app => {
    if (!matchesMode(app, mode) || (platform.value && !optionsFor(app).length)) return false;
    const searchable = [app.id, app.name, app.description, ...app.options.flatMap(o => [o.label, ...o.platforms])];
    return searchable.join(' ').toLowerCase().includes(query);
  });
  for (const tab of tabs) tab.setAttribute('aria-pressed', String(tab.dataset.mode === mode));
  get('#list').replaceChildren(...visible.map(appRow));
  get('.empty').hidden = visible.length > 0;
  get('#result').textContent = visible.length + (visible.length === 1 ? ' App' : ' Apps');
  if (get('#apps').getBoundingClientRect().top < 0) get('#apps').scrollIntoView();
}

for (const tab of tabs) {
  tab.querySelector('span').textContent = apps.filter(a => matchesMode(a, tab.dataset.mode)).length;
  tab.onclick = () => {
    mode = tab.dataset.mode;
    platform.value = '';
    filter();
  };
}
platform.onchange = () => {
  mode = platform.value ? 'install' : 'all';
  filter();
};
search.oninput = filter;
get('.empty button').onclick = () => {
  search.value = platform.value = '';
  mode = 'all';
  filter();
  search.focus();
};
if (!/Mac|iPhone|iPad/.test(navigator.platform)) get('kbd').textContent = 'Ctrl K';
document.addEventListener('keydown', event => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    search.focus();
    search.select();
  }
});
function route() {
  if (location.hash === '#installer') {
    mode = 'install';
    platform.value = '';
  }
  filter();
}
window.addEventListener('hashchange', route);
route();
