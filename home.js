'use strict';
const get = selector => document.querySelector(selector);
const search = get('input[type=search]');
const apps = [...document.querySelectorAll('[data-search]')];
const picker = [...document.querySelectorAll('[data-choice]')];
const messages = {
  axiom: 'Axiom installiert die CLI und bietet die VS-Code-Erweiterung optional an.',
  nabla: 'Nabla baut den Solver mit CMake und einem C++20-Compiler und installiert die Beispielprojekte.',
  other: 'Unterstützt werden Repositories von os-spaces und DotNaos mit einem get.sh im Hauptverzeichnis.',
};
let choice = 'axiom';
let timer;

get('#date').textContent = new Intl.DateTimeFormat('de-CH', {
  weekday: 'long', day: 'numeric', month: 'long',
}).format(new Date());
if (!/Mac|iPhone|iPad/.test(navigator.platform)) get('kbd').textContent = 'Ctrl K';

function showCommand() {
  clearTimeout(timer);
  get('#copy').textContent = 'Kopieren';
  const custom = choice === 'other';
  get('#custom').hidden = !custom;
  const value = custom ? get('#custom input').value.trim() : 'DotNaos/' + choice;
  const valid = /^(?:(?:os-spaces|DotNaos)\/)?[a-zA-Z0-9_][a-zA-Z0-9_.-]*$/.test(value);
  get('#cmd').textContent = valid
    ? 'curl -fsSL https://os-spaces.github.io/install.sh | bash -s ' + value
    : 'Bitte einen gültigen Projektnamen eingeben.';
  get('#info').textContent = messages[choice];
  get('#copy').disabled = !valid;
  for (const button of picker) button.setAttribute('aria-pressed', String(button.dataset.choice === choice));
}

function filter() {
  const query = search.value.trim().toLowerCase();
  get('#discovery').hidden = !!query;
  get('#list-title').textContent = query ? 'Suchergebnisse' : 'Alle Apps';
  for (const app of apps) app.hidden = !app.dataset.search.includes(query);
  get('#empty').hidden = apps.some(app => !app.hidden);
}

function navigate() {
  const hash = location.hash || '#entdecken';
  for (const link of document.querySelectorAll('nav a')) {
    if (link.hash === hash) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  search.value = '';
  filter();
  if (hash === '#entdecken') window.scrollTo(0, 0);
  else if (hash === '#installer' || hash === '#apps') get(hash).scrollIntoView();
}

get('#custom input').addEventListener('input', showCommand);
for (const button of picker) button.onclick = () => {
  choice = button.dataset.choice;
  showCommand();
  if (choice === 'other') get('#custom input').focus();
};
for (const button of document.querySelectorAll('[data-install]')) button.onclick = () => {
  choice = button.dataset.install;
  showCommand();
  location.hash = 'installer';
  navigate();
  get('#copy').focus({ preventScroll: true });
};
get('#copy').onclick = async () => {
  const code = get('#cmd');
  try {
    await navigator.clipboard.writeText(code.textContent);
    get('#copy').textContent = 'Kopiert ✓';
  } catch {
    window.getSelection().selectAllChildren(code);
    get('#copy').textContent = 'Manuell kopieren';
  }
  clearTimeout(timer);
  timer = setTimeout(() => { get('#copy').textContent = 'Kopieren'; }, 2500);
};
search.oninput = () => { filter(); window.scrollTo(0, 0); };
document.addEventListener('keydown', event => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    search.focus();
  }
});
for (const link of document.querySelectorAll('nav a')) link.onclick = () => {
  if (location.hash === link.hash) navigate();
};
window.addEventListener('hashchange', navigate);
navigate();
