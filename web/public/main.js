import { COLOR_COUNT, SIZES, createGame, floodRegion, play, restart } from "./engine.js";
import { COLOR_THEMES, colorThemeById } from "./themes.js";

const $ = (id) => document.getElementById(id);
const boardEl = $("board");
const paletteEl = $("palette");
const movesEl = $("moves");
const filledEl = $("filled");
const boardSizeEl = $("boardSize");
const messageEl = $("message");
const menu = $("menu");
const rules = $("rules");

const START_MESSAGE = "Tap a color below to start flooding.";

// ---- Settings: saved in localStorage so they survive reloads and restarts ----

const KEYS = { theme: "colorflood.theme", appearance: "colorflood.appearance", size: "colorflood.size" };

const storage = {
  get(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      /* storage unavailable: settings just won't persist */
    }
  },
};

const APPEARANCES = ["system", "light", "dark"];

const settings = {
  theme: colorThemeById(storage.get(KEYS.theme)),
  appearance: APPEARANCES.includes(storage.get(KEYS.appearance)) ? storage.get(KEYS.appearance) : "system",
  // Fall back to the size saved by the older version of this page.
  size: [storage.get(KEYS.size), storage.get("flood-it.size")].find((s) => s in SIZES) ?? "medium",
};

function applyAppearance() {
  const root = document.documentElement;
  if (settings.appearance === "system") delete root.dataset.theme;
  else root.dataset.theme = settings.appearance;
}

// ---- Game ----

let game;
let cellEls = [];

function setMessage(text, kind = "") {
  messageEl.textContent = text;
  messageEl.className = `message ${kind}`;
}

function buildPalette() {
  paletteEl.replaceChildren();
  for (let i = 0; i < COLOR_COUNT; i++) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "swatch";
    btn.dataset.color = i;
    btn.innerHTML = `<kbd>${i + 1}</kbd>`;
    paletteEl.append(btn);
  }
}

function buildBoard() {
  boardEl.replaceChildren();
  boardEl.style.setProperty("--size", game.size);
  cellEls = game.cells.map(() => {
    const span = document.createElement("span");
    boardEl.append(span);
    return span;
  });
}

function newBoard() {
  game = createGame(SIZES[settings.size]);
  buildBoard();
  setMessage(START_MESSAGE);
  render();
}

function render() {
  const { colors, colorNames } = settings.theme;
  game.cells.forEach((c, i) => {
    cellEls[i].style.backgroundColor = colors[c];
  });
  const filled = floodRegion(game.cells, game.size).length;
  const percent = `${Math.max(1, Math.floor((filled / game.cells.length) * 100))}%`;
  movesEl.textContent = `${game.moves} / ${game.limit}`;
  filledEl.textContent = percent;
  boardSizeEl.textContent = `${game.size}×${game.size}`;
  boardEl.classList.toggle("won", game.status === "won");
  boardEl.setAttribute("aria-label", `Color board, ${percent} flooded`);
  for (const btn of paletteEl.children) {
    const c = Number(btn.dataset.color);
    const current = c === game.cells[0];
    btn.style.background = colors[c];
    btn.classList.toggle("current", current);
    btn.disabled = game.status !== "playing";
    btn.setAttribute("aria-pressed", String(current));
    btn.setAttribute("aria-label", `${colorNames[c]} (key ${c + 1})${current ? ", current color" : ""}`);
  }
}

function choose(color) {
  const before = game;
  game = play(game, color);
  if (game === before) return;
  if (game.status === "won") {
    const spare = game.limit - game.moves;
    setMessage(
      spare > 0 ? `Flooded in ${game.moves} moves, ${spare} to spare!` : "Flooded with the last move!",
      "win",
    );
  } else if (game.status === "lost") {
    setMessage("Out of moves. Retry this board or start a new one.", "lose");
  } else {
    const left = game.limit - game.moves;
    setMessage(left <= 3 ? `${left} move${left === 1 ? "" : "s"} left.` : "");
  }
  navigator.vibrate?.(game.status === "playing" ? 8 : 30);
  render();
}

// ---- Settings menu ----

function buildThemeList() {
  const list = $("themes");
  list.replaceChildren();
  for (const t of COLOR_THEMES) {
    const label = document.createElement("label");
    label.className = "theme-option";
    label.innerHTML = `
      <input type="radio" name="theme" value="${t.id}" />
      <span class="theme-text">
        <span class="theme-name">${t.name}</span>
        <span class="theme-swatches" aria-hidden="true">${t.colors
          .map((c) => `<i style="background:${c}"></i>`)
          .join("")}</span>
      </span>`;
    list.append(label);
  }
}

function syncMenu() {
  menu.querySelector(`input[name=theme][value="${settings.theme.id}"]`).checked = true;
  menu.querySelector(`input[name=appearance][value="${settings.appearance}"]`).checked = true;
  menu.querySelector(`input[name=size][value="${settings.size}"]`).checked = true;
}

menu.addEventListener("change", (e) => {
  const { name, value } = e.target;
  if (name === "theme") {
    settings.theme = colorThemeById(value);
    storage.set(KEYS.theme, value);
    render();
  } else if (name === "appearance") {
    settings.appearance = value;
    storage.set(KEYS.appearance, value);
    applyAppearance();
  } else if (name === "size") {
    settings.size = value;
    storage.set(KEYS.size, value);
    newBoard();
  }
});

$("openMenu").addEventListener("click", () => {
  syncMenu();
  menu.showModal();
});
menu.querySelector("[data-close]").addEventListener("click", () => menu.close());
// Clicking the dimmed backdrop (the dialog element itself, outside its body) closes it.
for (const dialog of [menu, rules]) {
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });
}
$("openRules").addEventListener("click", () => {
  menu.close();
  rules.showModal();
});

// ---- Input ----

paletteEl.addEventListener("click", (e) => {
  const btn = e.target.closest(".swatch");
  if (btn) choose(Number(btn.dataset.color));
});

document.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || menu.open || rules.open) return;
  const n = Number(e.key);
  if (n >= 1 && n <= COLOR_COUNT) choose(n - 1);
});

$("retry").addEventListener("click", () => {
  game = restart(game);
  setMessage("Same board, fresh start.");
  render();
});
$("new").addEventListener("click", newBoard);

applyAppearance();
buildPalette();
buildThemeList();
newBoard();
