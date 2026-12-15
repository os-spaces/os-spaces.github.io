// Static, reviewed entries. Keep account-only downloads on the provider.
const unix = ['macOS', 'Linux'];
const all = ['macOS', 'Windows', 'Linux'];
const linux = ['Linux'];
const windows = ['Windows'];
const github = 'https://github.com/DotNaos/';
const host = 'https://install.os-home.net/';
const bootstrap = 'https://os-spaces.github.io/install.sh';

function shell(url, platforms = unix, label = 'Bash') {
  return { platforms, label, url, command: 'curl -fsSL ' + url + ' | bash' };
}

function install(id, platforms) {
  return shell(host + id, platforms);
}

export function project(name) {
  if (!/^(?:(?:os-spaces|DotNaos)\/)?[a-zA-Z0-9_][a-zA-Z0-9_.-]*$/.test(name)) return null;
  return { ...shell(bootstrap), command: 'curl -fsSL ' + bootstrap + ' | bash -s ' + name };
}

function release(id, tag, file, platforms, label) {
  return { platforms, label, url: github + id + '/releases/download/' + tag + '/' + file };
}

function cli(id, version) {
  const file = id + '-v' + version + '-x86_64-unknown-linux-gnu.tar.gz';
  return release(id, 'v' + version, file, linux, 'CLI ' + version + ' · x86-64 · TAR.GZ');
}

const options = {
  axiom: [
    project('DotNaos/axiom'),
    release('axiom', 'build-20df48e9e628', 'axiom.vsix', all, 'VS Code · VSIX'),
  ],
  nabla: [project('DotNaos/nabla')],
  chat: [
    install('chat'),
    { platforms: windows, label: 'PowerShell', url: host + 'chat.ps1', command: 'irm ' + host + 'chat.ps1 | iex' },
    release('chat', 'browser-v0.4.9', 'dotnaos-chat-browser-0.4.9.zip', all, 'Browser-Erweiterung 0.4.9 · ZIP'),
  ],
  'ego-lite': [
    { platforms: ['macOS'], label: 'Apple Silicon · DMG', url: 'https://cdn.ego.app/setup/macos/arm64/egolite-Y7MbxKIuhzFB.dmg' },
    { platforms: ['macOS'], label: 'Intel · DMG', url: 'https://cdn.ego.app/setup/macos/x64/egolite-Y7MbxKIuhzFB.dmg' },
    { platforms: windows, label: 'x64 · EXE', url: 'https://cdn.ego.app/setup/windows/x64/egoliteSetup-Y7MbxKIuhzFB.exe' },
  ],
  'remote-space': [
    release('remote-space', 'clipboard-windows-e6a5506', 'RemoteSpaceClipboard-win-x64.zip', windows, 'Clipboard · x64 · ZIP'),
    release('remote-space', 'v0.10.0', 'remote-mcp-desktop-v0.10.0-x86_64-unknown-linux-gnu.tar.gz', linux, 'Desktop · x86-64 · TAR.GZ'),
    release('remote-space', 'v0.10.0', 'clipboard-sync-v0.10.0-x86_64-unknown-linux-gnu.tar.gz', linux, 'Clipboard Sync · x86-64 · TAR.GZ'),
  ],
  'study-space': [
    release('study-space', 'v0.19.1', 'study-linux-x86_64.tar.gz', linux, 'CLI 0.19.1 · x86-64 · TAR.GZ'),
    { platforms: linux, label: 'Server und Skript', url: github + 'study-space/releases/latest' },
  ],
  'chatgpt-companion': [
    release('chatgpt-companion', 'v0.1.3-preview.1', 'chatgpt-companion-0.1.3-preview.zip', all, 'Vorschau 0.1.3 · ZIP'),
  ],
  systems: [shell('https://systems.os-home.net/install')],
  devbox: [install('devbox', linux)],
  'agent-memory': [install('agent-memory'), cli('agent-memory', '0.2.1')],
  todo: [cli('todo', '0.6.1')],
  calendar: [cli('calendar', '0.3.1')],
  ui: [install('ui')],
  gut: [install('gut')],
  dotfiles: [install('dotfiles')],
  infrastructure: [install('infrastructure', linux)],
  architecture: [{
    platforms: linux, label: 'GitHub CLI', url: github + 'architecture/releases/latest/download/install.sh',
    command: 'gh release download --repo DotNaos/architecture --pattern install.sh --output - | sh',
  }],
};

const notes = {
  axiom: 'Der Installer richtet die CLI ein. Die VS-Code-Erweiterung lässt sich auch einzeln installieren.',
  nabla: 'Nabla baut den Solver mit CMake und einem C++20-Compiler und installiert die Beispielprojekte.',
  chat: 'Das ZIP zuerst entpacken. In Chrome unter chrome://extensions den Entwicklermodus aktivieren und „Entpackte Erweiterung laden“ wählen.',
  'ego-lite': 'Wähle die Datei für dein Betriebssystem und deinen Prozessor. Die Downloads kommen direkt von Ego.',
  'study-space': 'Für Linux x86-64. Die Serverinstallation erfordert zusätzlich Zugriff auf das private Netz.',
  'chatgpt-companion': 'Entpacke die Vorschauversion und lade den Ordner im Entwicklermodus deines Browsers.',
  systems: 'Das Skript richtet das Gerät ein. Prüfe vorher, ob das Geräteprofil passt.',
  devbox: 'Für die Einrichtung des Linux-Hosts können Administratorrechte erforderlich sein.',
  ui: 'Die Befehlszeile von VS Code muss verfügbar sein.',
  gut: 'Für den lokalen Build brauchst du Rust und Cargo.',
  dotfiles: 'Der Installer ändert deine lokale Konfiguration. Sichere vorher deine Einstellungen.',
  architecture: 'Nur für den dafür eingerichteten Linux-Host mit x86-64 und einer angemeldeten GitHub CLI.',
  ripperdoc: 'Das Konzept stammt aus dem App-Entwurf. Es gibt noch keine veröffentlichte Version.',
};

// Display names and launch targets are separate from installation packages.
const entries = [
  ['axiom', 'Axiom', 'Modelle schreiben und prüfen', 'https://axlang.dev/'],
  ['nabla', 'Nabla', 'Strömungen simulieren', '/nabla/'],
  ['chat', 'Chat', 'Nachrichten und Browser-Erweiterung', 'https://chat.os-home.net/'],
  ['study-space', 'Study Space', 'Kurse, Moodle und Unterlagen'],
  ['project-space', 'Project Space', 'Projekte und Roadmaps', 'https://projects.os-home.net/'],
  ['devbox', 'Devbox', 'Isolierte Entwicklungsumgebungen', 'https://devbox.os-home.net/'],
  ['remote-space', 'Remote Space', 'Desktop und Zwischenablage teilen'],
  ['ego-lite', 'Ego Lite', 'Browser für Agenten'],
  ['ide', 'IDE', 'Code im Browser bearbeiten', 'https://ide.os-home.net/'],
  ['design-space', 'Design Space', 'Designsystem und Komponenten', 'https://design.os-home.net/'],
  ['imagegen', 'ImageGen', 'Bilder und Cover generieren'],
  ['todo', 'To-do', 'Aufgaben verwalten', 'https://todo.os-home.net/'],
  ['calendar', 'Calendar', 'Termine im Terminal'],
  ['mail', 'Mail', 'Postfach und Nachrichten', 'https://mail.os-home.net/'],
  ['music-space', 'Music Space', 'Musik und Wiedergabe'],
  ['idea-space', 'Idea Space', 'Ideen sammeln und ausarbeiten'],
  ['make-space', 'Make Space', 'Bauprojekte und Werkstatt'],
  ['inventory', 'Inventory', 'Gegenstände wiederfinden', 'https://inventory.os-home.net/'],
  ['print-gateway', 'Print Gateway', '3D-Drucker und Druckaufträge'],
  ['systems', 'Systems', 'Geräte einrichten und verwalten'],
  ['usage-watch', 'Usage Watch', 'Verbrauch und Limits', 'https://usage.os-home.net/'],
  ['agent-memory', 'Agent Memory', 'Gemeinsamer Speicher für Agenten'],
  ['chatgpt-companion', 'ChatGPT Companion', 'Erweiterung für ChatGPT'],
  ['ui', 'UI', 'Komponenten für VS Code'],
  ['gut', 'Gut', 'Git-Werkzeug fürs Terminal'],
  ['dotfiles', 'Dotfiles', 'Persönliche Konfiguration'],
  ['architecture', 'Architecture', 'Systemarchitektur erkunden'],
  ['infrastructure', 'Infrastructure', 'Infrastruktur im Terminal'],
  ['project-template', 'Project Template', 'Neue Projekte einrichten'],
  ['os-spaces', 'os-spaces', 'App-Katalog und Installationshilfen'],
  ['auth', 'Konto', 'Anmeldung und Zugriffe', 'https://auth.os-home.net/'],
  ['ripperdoc', 'Ripperdoc', 'Fehler in Setups finden'],
];

export const apps = entries.map(([id, name, description, web]) => ({
  id, name, description, web,
  repo: id === 'ripperdoc' ? null : github + id,
  icon: 'icons/' + id + (id === 'ripperdoc' ? '.png' : '.svg'),
  options: options[id] ?? [],
  note: notes[id],
}));
