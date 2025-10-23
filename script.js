
const ACCESS_KEY = "koPlrD_ze-6zg7bmUJ7p3SdlgMc_cwDxyLOPOwL1PU8"; // Hadeel's Unsplash Access Key
const BASE = "https://api.unsplash.com/search/photos";
const PER_PAGE = 12;


const form = document.getElementById("search-form");
const input = document.getElementById("q");
const modeSel = document.getElementById("mode");
const goBtn = document.getElementById("go");
const statusEl = document.getElementById("status");
const grid = document.getElementById("results");
const prevBtn = document.getElementById("prev");
const nextBtn = document.getElementById("next");
const pageInfo = document.getElementById("pageInfo");


let page = 1;
let lastQuery = "nature";
let totalPages = 1;


function setStatus(msg) { statusEl.textContent = msg || ""; }
function setLoading(loading) { goBtn.disabled = prevBtn.disabled = nextBtn.disabled = loading; }
function imgCard(photo) {
  const aUser = `https://unsplash.com/@${photo.user.username}`;
  const aLink = photo.links.html + "?utm_source=edu_app&utm_medium=referral";
  const alt = photo.alt_description || "Unsplash photo";
  return `
    <article class="card">
      <img loading="lazy" src="${photo.urls.small}" alt="${alt}">
      <div class="meta">
        <a href="${aUser}" target="_blank" rel="noopener">${photo.user.name}</a>
        <a href="${aLink}" target="_blank" rel="noopener">Unsplash ↗</a>
      </div>
    </article>`;
}
function render(data, q) {
  totalPages = data.total_pages || 1;
  pageInfo.textContent = `Query: "${q}" • Page ${page}/${totalPages}`;
  grid.innerHTML = data.results.map(imgCard).join("") || "<p>No results found.</p>";
}


async function searchAsync(query, pageNum=1) {
  const url = `${BASE}?query=${encodeURIComponent(query)}&per_page=${PER_PAGE}&page=${pageNum}`;
  const res = await fetch(url, { headers: { Authorization: `Client-ID ${ACCESS_KEY}` }});
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return await res.json();
}

// 
function searchPromise(query, pageNum=1) {
  const url = `${BASE}?query=${encodeURIComponent(query)}&per_page=${PER_PAGE}&page=${pageNum}`;
  return fetch(url, { headers: { Authorization: `Client-ID ${ACCESS_KEY}` }})
    .then(res => { if (!res.ok) throw new Error(`HTTP ${res.status}`); return res.json(); });
}

// 
function searchXHR(query, pageNum=1) {
  const url = `${BASE}?query=${encodeURIComponent(query)}&per_page=${PER_PAGE}&page=${pageNum}`;
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("GET", url);
    xhr.setRequestHeader("Authorization", `Client-ID ${ACCESS_KEY}`);
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300)
      ? resolve(JSON.parse(xhr.responseText))
      : reject(new Error(`HTTP ${xhr.status}`));
    xhr.onerror = () => reject(new Error("Network error"));
    xhr.send();
  });
}


async function run(query, pageNum=1) {
  setLoading(true);
  setStatus("Loading images...");
  try {
    let data;
    const mode = modeSel.value;
    if (mode === "async") data = await searchAsync(query, pageNum);
    else if (mode === "promise") data = await searchPromise(query, pageNum);
    else data = await searchXHR(query, pageNum);

    render(data, query);
    setStatus(`Found ~${data.total.toLocaleString()} photos`);
  } catch (err) {
    console.error(err);
    setStatus(`Error: ${err.message}. Check your Access Key or network.`);
    grid.innerHTML = "";
  } finally {
    setLoading(false);
  }
}


form.addEventListener("submit", (e) => {
  e.preventDefault();
  page = 1;
  lastQuery = input.value.trim() || "nature";
  run(lastQuery, page);
});

prevBtn.addEventListener("click", () => {
  if (page > 1) { page--; run(lastQuery, page); }
});
nextBtn.addEventListener("click", () => {
  if (page < totalPages) { page++; run(lastQuery, page); }
});


input.value = lastQuery;
run(lastQuery, page);
