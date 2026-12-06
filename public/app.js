const $ = (s) => document.querySelector(s);
const shelf = $("#shelf"), count = $("#count"), message = $("#message");
let books = [];
const palette = {
  Red:["#c94f53","#fff"],Orange:["#e99a52","#392b27"],Yellow:["#f0d878","#493e28"],
  Green:["#6c9e83","#fff"],Blue:["#7297bd","#fff"],Purple:["#8b79a9","#fff"],Pink:["#d99ab0","#4b3440"]
};
function addGenreOptions(){
  const genres=[...new Set(books.flatMap(b=>b.genres||[]))].sort();
  $("#genre").innerHTML='<option value="">すべてのジャンル</option>'+genres.map(g=>`<option>${escapeHtml(g)}</option>`).join("");
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function render(){
  const q=$("#search").value.trim().toLowerCase(), g=$("#genre").value, sort=$("#sort").value;
  let list=books.filter(b=>(!q||(b.title+" "+(b.genres||[]).join(" ")+" "+(b.tags||[]).join(" ")).toLowerCase().includes(q))&&(!g||(b.genres||[]).includes(g)));
  if(sort==="title")list.sort((a,b)=>a.title.localeCompare(b.title,"ja"));
  if(sort==="favorite")list.sort((a,b)=>Number(b.favorite)-Number(a.favorite));
  if(sort==="new")list.sort((a,b)=>new Date(b.created)-new Date(a.created));
  shelf.innerHTML="";
  list.forEach((b,i)=>{
    const [bg,ink]=palette[b.color]||palette.Blue;
    const el=document.createElement("button");el.className="book";el.type="button";el.title=b.title;
    el.style.background=bg;el.style.setProperty("--ink",ink);
    if(b.spineImage){const img=document.createElement("img");img.src=b.spineImage;img.alt="";img.loading="lazy";el.append(img);}
    else {const t=document.createElement("span");t.className="spine-title";t.textContent=b.title;el.append(t);const mark=document.createElement("span");mark.className="spine-mark";mark.textContent=String(i+1).padStart(2,"0");el.append(mark);}
    el.addEventListener("click",()=>openBook(b));shelf.append(el);
  });
  count.textContent=`${list.length} NOTES`;
  message.textContent=list.length?"":"該当するノートがありません。";
}
function openBook(b){
  $("#detail-title").textContent=b.title;
  $("#detail-meta").textContent=[...(b.genres||[]),...(b.tags||[]),b.status].filter(Boolean).join(" · ");
  $("#open-notion").href=b.url;
  const cover=$("#detail-cover");cover.innerHTML="";
  if(b.coverImage){const img=document.createElement("img");img.src=b.coverImage;img.alt=b.title+"の表紙";cover.append(img);}
  else {cover.style.background=palette[b.color]?.[0]||"#7297bd";}
  $("#detail").showModal();
}
$("#close").addEventListener("click",()=>$("#detail").close());
$("#detail").addEventListener("click",e=>{if(e.target===$("#detail"))$("#detail").close();});
["search","genre","sort"].forEach(id=>$("#"+id).addEventListener("input",render));
async function init(){
  try{
    const r=await fetch("/api/books");const data=await r.json();
    if(!r.ok)throw new Error(data.error||"読み込みに失敗しました");
    books=data.books||[];addGenreOptions();render();
    message.textContent=books.length?"":"まだノートがありません。Notionのarchiveにノートを追加してください。";
  }catch(e){message.textContent=e.message;message.classList.add("error");count.textContent="—";}
}
init();