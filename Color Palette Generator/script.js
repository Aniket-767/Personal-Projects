// DOM elements
const palette = document.getElementById("palette");
const countInput = document.getElementById("count");
const generateBtn = document.getElementById("generateBtn");
const copyAllBtn = document.getElementById("copyAllBtn");
const shuffleBtn = document.getElementById("shuffleBtn");

// Button events
generateBtn.addEventListener("click", generate);
copyAllBtn.addEventListener("click", copyAll);
shuffleBtn.addEventListener("click", shuffleCount);

// Generate random RGB color
function randomColor() {
  return {
    r: Math.floor(Math.random() * 256),
    g: Math.floor(Math.random() * 256),
    b: Math.floor(Math.random() * 256)
  };
}

// Convert RGB to HEX
function rgbToHex(r, g, b) {
  return "#" + [r, g, b]
    .map(x => x.toString(16).padStart(2, "0"))
    .join("");
}

// Convert RGB to HSL
function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h, s;
  const l = (max + min) / 2;

  if (max === min) {
    h = s = 0;
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }

    h /= 6;
  }

  return `hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
}

// Generate palette cards
function generate() {
  palette.innerHTML = "";
  const count = countInput.value;

  for (let i = 0; i < count; i++) {
    const { r, g, b } = randomColor();
    const hex = rgbToHex(r, g, b);
    const hsl = rgbToHsl(r, g, b);

    const card = document.createElement("div");
    card.className = "card";

    card.innerHTML = `
      <div class="color" style="background:${hex}"></div>
      <div class="info">
        <div class="hex" onclick="copyText('${hex}')">${hex}</div>
        <div onclick="copyText('rgb(${r}, ${g}, ${b})')">rgb(${r}, ${g}, ${b})</div>
        <div onclick="copyText('${hsl}')">${hsl}</div>
      </div>
    `;

    palette.appendChild(card);
  }
}

// Copy single value
function copyText(text) {
  navigator.clipboard.writeText(text);
  alert(text + " copied!");
}

// Copy all HEX values
function copyAll() {
  const hexValues = [...document.querySelectorAll(".hex")]
    .map(el => el.innerText)
    .join(", ");
  navigator.clipboard.writeText(hexValues);
  alert("All colors copied!");
}

// Randomize count and regenerate
function shuffleCount() {
  countInput.value = Math.floor(Math.random() * 10) + 1;
  generate();
}

// Keyboard commands
document.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key.toLowerCase() === "g") generate();
  if (e.key.toLowerCase() === "c") copyAll();
  if (e.key.toLowerCase() === "r") shuffleCount();

  if (e.key >= "1" && e.key <= "9") {
    countInput.value = e.key;
    generate();
  }
});

// Generate palette on page load
generate();
