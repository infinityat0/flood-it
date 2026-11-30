// Colour themes. Mirrors android/.../ui/ColorThemes.kt: same ids, colours and names.
// `id` is what gets saved, so never rename one.

const theme = (id, name, swatches) => ({
  id,
  name,
  colors: swatches.map(([hex]) => hex),
  colorNames: swatches.map(([, label]) => label),
});

// Each set keeps six hues far apart in both hue and lightness, so neighbouring
// regions stay easy to tell apart.
export const COLOR_THEMES = [
  theme("meadow", "Meadow", [
    ["#EF8A7B", "Coral"], ["#F4C95D", "Sunflower"], ["#7CC6A4", "Mint"],
    ["#6AA6DA", "Sky"], ["#A891D8", "Lilac"], ["#4F5D75", "Slate"],
  ]),
  theme("ocean", "Ocean", [
    ["#1D3557", "Navy"], ["#457B9D", "Steel blue"], ["#2A9D8F", "Teal"],
    ["#A8DADC", "Sea foam"], ["#E9C46A", "Sand"], ["#E76F51", "Coral"],
  ]),
  theme("sunset", "Sunset", [
    ["#355070", "Dusk"], ["#6D597A", "Plum"], ["#B56576", "Mauve"],
    ["#E56B6F", "Salmon"], ["#EAAC8B", "Apricot"], ["#F6D186", "Gold"],
  ]),
  theme("pastel", "Pastel", [
    ["#FFADAD", "Pink"], ["#FFD6A5", "Peach"], ["#FDFFB6", "Lemon"],
    ["#CAFFBF", "Mint"], ["#9BF6FF", "Aqua"], ["#BDB2FF", "Periwinkle"],
  ]),
  theme("classic", "Classic", [
    ["#541E32", "Plum"], ["#8E3557", "Rose"], ["#88A33E", "Moss"],
    ["#F27405", "Orange"], ["#F7F2B2", "Cream"], ["#203759", "Navy"],
  ]),
  // Okabe–Ito palette: distinguishable with the common forms of color blindness.
  theme("accessible", "Color-blind friendly", [
    ["#E69F00", "Orange"], ["#56B4E9", "Sky blue"], ["#009E73", "Green"],
    ["#F0E442", "Yellow"], ["#0072B2", "Blue"], ["#CC79A7", "Pink"],
  ]),
];

export const DEFAULT_COLOR_THEME = COLOR_THEMES[0];

export const colorThemeById = (id) => COLOR_THEMES.find((t) => t.id === id) ?? DEFAULT_COLOR_THEME;
