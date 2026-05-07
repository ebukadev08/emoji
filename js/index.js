const DATA_URL = "https://akhil-06.github.io/emoji_project/emojiList.js";

let allEmojis = [];
let filtered = [];
let activeCategory = "All";
let searchTerm = "";

let toastTimer;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2000);
}

// ── FETCH DATA ──
async function fetchEmojis() {
  try {
    const res = await fetch(DATA_URL);
    const text = await res.text();

    // The file exports a JS variable — extract the array safely
    let data;
    try {
      // Try: it might be pure JSON array
      data = JSON.parse(text);
    } catch {
      // Extract array from JS variable assignment like: const emojiList = [...]
      const match = text.match(/=\s*(\[[\s\S]*\])/);
      if (match) {
        data = JSON.parse(match[1]);
      } else {
        // Try eval as last resort in controlled fetch context
        const cleaned = text.replace(/^[^[]*/, "").replace(/[^]]*$/, "");
        data = JSON.parse(cleaned);
      }
    }
    return Array.isArray(data) ? data : data.emojis || data.data || [];
  } catch (e) {
    console.error("Fetch error:", e);
    return null;
  }
}

// ── NORMALIZE ──
function normalize(item) {
  // Handle various shapes: {name, emoji} or {name, character} or {title, emoji} etc.
  return {
    name: item.name || item.title || item.description || item.slug || "emoji",
    emoji: item.emoji || item.character || item.symbol || item.glyph || "❓",
    category: item.category || item.group || item.type || "General",
  };
}

// ── BUILD CATEGORIES ──
function buildCategories(emojis) {
  const cats = [
    "All",
    ...new Set(emojis.map((e) => e.category).filter(Boolean)),
  ];
  categoryChips.innerHTML = "";
  cats.slice(0, 8).forEach((cat) => {
    const chip = document.createElement("button");
    chip.className = "chip" + (cat === "All" ? " active" : "");
    chip.textContent = cat;
    chip.addEventListener("click", () => {
      activeCategory = cat;
      document
        .querySelectorAll(".chip")
        .forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      applyFilter();
    });
    categoryChips.appendChild(chip);
  });
}

// ── FILTER ──
function applyFilter() {
  const q = searchTerm.toLowerCase().trim();
  filtered = allEmojis.filter((e) => {
    const matchSearch =
      !q ||
      e.name.toLowerCase().includes(q) ||
      e.category.toLowerCase().includes(q);
    const matchCat = activeCategory === "All" || e.category === activeCategory;
    return matchSearch && matchCat;
  });
  renderGrid(filtered, q);
}

// ── RENDER ──
function renderGrid(emojis, highlight = "") {
  grid.style.display = "none";
  emptyState.style.display = "none";

  if (emojis.length === 0) {
    emptyState.style.display = "block";
    countText.textContent = "No results";
    return;
  }

  countText.innerHTML = `Showing <strong>${emojis.length}</strong> emoji${emojis.length !== 1 ? "s" : ""}`;
  grid.innerHTML = "";

  emojis.forEach((e, i) => {
    const card = document.createElement("div");
    card.className = "emoji-card";
    card.style.animationDelay = `${Math.min(i * 0.015, 0.5)}s`;
    card.title = `${e.emoji} ${e.name} — click to copy`;

    // Highlight matched text
    let displayName = e.name;
    if (highlight) {
      const regex = new RegExp(
        `(${highlight.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`,
        "gi",
      );
      displayName = e.name.replace(regex, "<mark>$1</mark>");
    }

    card.innerHTML = `
      <span class="emoji-glyph">${e.emoji}</span>
      <div class="emoji-name">${displayName}</div>
      <span class="copied-badge">COPIED!</span>`;

    card.addEventListener("click", () => copyEmoji(card, e.emoji, e.name));
    grid.appendChild(card);
  });

  grid.style.display = "grid";
}

// ── COPY ──
function copyEmoji(card, emoji, name) {
  navigator.clipboard
    .writeText(emoji)
    .then(() => {
      card.classList.add("copied");
      setTimeout(() => card.classList.remove("copied"), 1200);
      showToast(`${emoji} Copied "${name}"!`);
    })
    .catch(() => {
      // fallback
      const ta = document.createElement("textarea");
      ta.value = emoji;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      card.classList.add("copied");
      setTimeout(() => card.classList.remove("copied"), 1200);
      showToast(`${emoji} Copied!`);
    });
}

// ── SEARCH ──
searchInput.addEventListener("input", () => {
  searchTerm = searchInput.value;
  clearBtn.classList.toggle("visible", searchTerm.length > 0);
  applyFilter();
});

clearBtn.addEventListener("click", () => {
  searchInput.value = "";
  searchTerm = "";
  clearBtn.classList.remove("visible");
  searchInput.focus();
  applyFilter();
});

// ── INIT ──
async function init() {
  const raw = await fetchEmojis();

  if (!raw || raw.length === 0) {
    // fallback data if API fails
    allEmojis = getFallbackEmojis();
    showToast("Using offline emoji data");
  } else {
    allEmojis = raw.map(normalize);
  }

  loadingEl.style.display = "none";
  buildCategories(allEmojis);
  applyFilter();
}

// ── FALLBACK DATA (100 popular emojis) ──
function getFallbackEmojis() {
  const data = [
    { name: "grinning face", emoji: "😀", category: "Smileys" },
    { name: "beaming face", emoji: "😁", category: "Smileys" },
    { name: "face with tears of joy", emoji: "😂", category: "Smileys" },
    { name: "rolling on floor laughing", emoji: "🤣", category: "Smileys" },
    { name: "smiling face", emoji: "😊", category: "Smileys" },
    { name: "winking face", emoji: "😉", category: "Smileys" },
    { name: "heart eyes", emoji: "😍", category: "Smileys" },
    { name: "kissing face", emoji: "😘", category: "Smileys" },
    { name: "thinking face", emoji: "🤔", category: "Smileys" },
    { name: "sunglasses face", emoji: "😎", category: "Smileys" },
    { name: "crying face", emoji: "😢", category: "Smileys" },
    { name: "loudly crying", emoji: "😭", category: "Smileys" },
    { name: "angry face", emoji: "😠", category: "Smileys" },
    { name: "party face", emoji: "🥳", category: "Smileys" },
    { name: "confused face", emoji: "😕", category: "Smileys" },
    { name: "sleepy face", emoji: "😴", category: "Smileys" },
    { name: "nauseated face", emoji: "🤢", category: "Smileys" },
    { name: "sneezing face", emoji: "🤧", category: "Smileys" },
    { name: "hot face", emoji: "🥵", category: "Smileys" },
    { name: "cold face", emoji: "🥶", category: "Smileys" },
    { name: "red heart", emoji: "❤️", category: "Hearts" },
    { name: "orange heart", emoji: "🧡", category: "Hearts" },
    { name: "yellow heart", emoji: "💛", category: "Hearts" },
    { name: "green heart", emoji: "💚", category: "Hearts" },
    { name: "blue heart", emoji: "💙", category: "Hearts" },
    { name: "purple heart", emoji: "💜", category: "Hearts" },
    { name: "black heart", emoji: "🖤", category: "Hearts" },
    { name: "broken heart", emoji: "💔", category: "Hearts" },
    { name: "sparkling heart", emoji: "💖", category: "Hearts" },
    { name: "two hearts", emoji: "💕", category: "Hearts" },
    { name: "thumbs up", emoji: "👍", category: "Gestures" },
    { name: "thumbs down", emoji: "👎", category: "Gestures" },
    { name: "clapping hands", emoji: "👏", category: "Gestures" },
    { name: "raised hands", emoji: "🙌", category: "Gestures" },
    { name: "wave hand", emoji: "👋", category: "Gestures" },
    { name: "ok hand", emoji: "👌", category: "Gestures" },
    { name: "peace sign", emoji: "✌️", category: "Gestures" },
    { name: "crossed fingers", emoji: "🤞", category: "Gestures" },
    { name: "muscle flex", emoji: "💪", category: "Gestures" },
    { name: "pointing right", emoji: "👉", category: "Gestures" },
    { name: "dog face", emoji: "🐶", category: "Animals" },
    { name: "cat face", emoji: "🐱", category: "Animals" },
    { name: "monkey face", emoji: "🐵", category: "Animals" },
    { name: "fox", emoji: "🦊", category: "Animals" },
    { name: "bear", emoji: "🐻", category: "Animals" },
    { name: "panda", emoji: "🐼", category: "Animals" },
    { name: "lion", emoji: "🦁", category: "Animals" },
    { name: "tiger", emoji: "🐯", category: "Animals" },
    { name: "unicorn", emoji: "🦄", category: "Animals" },
    { name: "penguin", emoji: "🐧", category: "Animals" },
    { name: "fire", emoji: "🔥", category: "Nature" },
    { name: "sparkles", emoji: "✨", category: "Nature" },
    { name: "rainbow", emoji: "🌈", category: "Nature" },
    { name: "sun", emoji: "☀️", category: "Nature" },
    { name: "moon", emoji: "🌙", category: "Nature" },
    { name: "star", emoji: "⭐", category: "Nature" },
    { name: "cloud", emoji: "☁️", category: "Nature" },
    { name: "snowflake", emoji: "❄️", category: "Nature" },
    { name: "wave", emoji: "🌊", category: "Nature" },
    { name: "lightning", emoji: "⚡", category: "Nature" },
    { name: "pizza", emoji: "🍕", category: "Food" },
    { name: "burger", emoji: "🍔", category: "Food" },
    { name: "sushi", emoji: "🍣", category: "Food" },
    { name: "cake", emoji: "🎂", category: "Food" },
    { name: "ice cream", emoji: "🍦", category: "Food" },
    { name: "coffee", emoji: "☕", category: "Food" },
    { name: "beer", emoji: "🍺", category: "Food" },
    { name: "watermelon", emoji: "🍉", category: "Food" },
    { name: "strawberry", emoji: "🍓", category: "Food" },
    { name: "avocado", emoji: "🥑", category: "Food" },
    { name: "rocket", emoji: "🚀", category: "Travel" },
    { name: "airplane", emoji: "✈️", category: "Travel" },
    { name: "car", emoji: "🚗", category: "Travel" },
    { name: "bicycle", emoji: "🚲", category: "Travel" },
    { name: "beach", emoji: "🏖️", category: "Travel" },
    { name: "mountain", emoji: "⛰️", category: "Travel" },
    { name: "camping", emoji: "⛺", category: "Travel" },
    { name: "city", emoji: "🏙️", category: "Travel" },
    { name: "trophy", emoji: "🏆", category: "Travel" },
    { name: "globe", emoji: "🌍", category: "Travel" },
    { name: "party", emoji: "🎉", category: "Events" },
    { name: "birthday", emoji: "🎂", category: "Events" },
    { name: "gift", emoji: "🎁", category: "Events" },
    { name: "balloon", emoji: "🎈", category: "Events" },
    { name: "confetti", emoji: "🎊", category: "Events" },
    { name: "fireworks", emoji: "🎆", category: "Events" },
    { name: "christmas tree", emoji: "🎄", category: "Events" },
    { name: "jack o lantern", emoji: "🎃", category: "Events" },
    { name: "music note", emoji: "🎵", category: "Events" },
    { name: "microphone", emoji: "🎤", category: "Events" },
    { name: "laptop", emoji: "💻", category: "Objects" },
    { name: "phone", emoji: "📱", category: "Objects" },
    { name: "camera", emoji: "📷", category: "Objects" },
    { name: "book", emoji: "📚", category: "Objects" },
    { name: "money bag", emoji: "💰", category: "Objects" },
    { name: "gem", emoji: "💎", category: "Objects" },
    { name: "lock", emoji: "🔒", category: "Objects" },
    { name: "key", emoji: "🔑", category: "Objects" },
    { name: "light bulb", emoji: "💡", category: "Objects" },
    { name: "magnifying glass", emoji: "🔍", category: "Objects" },
  ];
  return data;
}

init();
