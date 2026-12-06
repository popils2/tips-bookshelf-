const colors = {
  Red:["#c96e72","#fff"], Orange:["#d98d57","#fff"], Yellow:["#e2c66e","#51452c"],
  Green:["#7eaa91","#fff"], Blue:["#7899c2","#fff"], Purple:["#9b88b8","#fff"],
  Pink:["#d99bb2","#fff"]
};
let allBooks = [];
const shelf = document.getElementById("shelf");
const search = document.getElementById("search");
const genre = document.getElementById("genre");
const sort = document.getElementById("sort");
const count = document.getElementById("count");

function render() {
  const q = search.value.trim().toLowerCase();
  const g = genre.value;
  let books = allBooks.filter(b =>
    (!q || (b.title+" "+b.genre.join(" ")+" "+b.tags.join(" ")).toLowerCase().includes(q)) &&
    (!g || b.genre.includes(g))
  );
  if (sort.value === "title") books.sort((a,b)=>a.title.localeCompare(b.title,"ja"));
  if (sort.value === "recent") books.sort((a,b)=>new Date(b.edited)-new Date(a.edited));
  if (sort.value === "favorite") books.sort((a,b)=>Number(b.favorite)-Number(a.favorite));
  count.textContent = `${String(books.length).padStart(2,"0")} NOTES`;
  if (!books.length) {
    shelf.innerHTML = '<div class="empty">該当するノートがありません。</div>';
    return;
  }
  shelf.innerHTML = books.map((b,i) => {
    const [bg,fg] = colors[b.color] || colors.Blue;
    const visual = b.cover
      ? `<img class="cover" src="${escapeHtml(b.cover)}" alt="">`
      : `<div class="spine" style="background:linear-gradient(105deg,${bg},${shade(bg)});--spine-text:${fg}">
           <div class="spine-title">${escapeHtml(b.title)}</div><div class="spine-num">${String(i+1).padStart(2,"0")}</div>
         </div>`;
    const tags = [...b.genre,...b.tags].slice(0,3).join(" · ");
    return `<a class="book" href="${escapeHtml(b.url)}" target="_blank" rel="noopener">
      <div class="book-visual">${visual}</div>
      <div class="book-meta"><div class="book-name">${escapeHtml(b.title)}${b.favorite?'<span class="heart"> ♥</span>':""}</div>
      <div class="book-tags">${escapeHtml(tags || b.status || "NOTE")}</div></div></a>`;
  }).join("");
}
function shade(hex) {
  const n=parseInt(hex.slice(1),16), r=Math.max(0,((n>>16)&255)-25),g=Math.max(0,((n>>8)&255)-25),b=Math.max(0,(n&255)-25);
  return `rgb(${r},${g},${b})`;
}
function escapeHtml(s) {
  return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
async function init() {
  try {
    const r = await fetch("/api/books");
    const data = await r.json();
    if (!r.ok) throw new Error(data.error || "読み込みに失敗しました");
    allBooks = data.books || [];
    [...new Set(allBooks.flatMap(b=>b.genre))].sort().forEach(g=>{
      const o=document.createElement("option");o.value=g;o.textContent=g;genre.appendChild(o);
    });
    render();
  } catch(e) {
    shelf.innerHTML = `<div class="error">${escapeHtml(e.message)}<br>Vercelの環境変数とNotionの共有設定を確認してください。</div>`;
    count.textContent = "NOT CONNECTED";
  }
}
[search,genre,sort].forEach(el=>el.addEventListener("input",render));
init();
