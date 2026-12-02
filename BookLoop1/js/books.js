
(function(){
  const seed=[
    {id:"b1",title:"Clean Code",author:"Robert C. Martin",category:"Engineering",price:320,originalPrice:599,condition:"Good",type:"Sale",seller:"Aarav Mehta",location:"Delhi University",image:"images/books/clean-code.svg",description:"A practical guide to writing readable, maintainable software. Light pencil notes in a few chapters.",created:Date.now()-86400000*2},
    {id:"b2",title:"Atomic Habits",author:"James Clear",category:"Literature",price:250,originalPrice:499,condition:"Like New",type:"Sale",seller:"Mira Shah",location:"Pune",image:"images/books/atomic-habits.svg",description:"A lovely copy with a clean cover and crisp pages.",created:Date.now()-86400000},
    {id:"b3",title:"Data Structures with Python",author:"Michael T. Goodrich",category:"Engineering",price:0,originalPrice:0,condition:"Good",type:"Exchange",seller:"Kabir S.",location:"Bengaluru",image:"images/books/dsa-python.svg",description:"Looking to exchange for an algorithms or database book.",created:Date.now()-86400000*3},
    {id:"b4",title:"Operating Systems",author:"Galvin, Gagne",category:"Engineering",price:400,originalPrice:750,condition:"Well Used",type:"Sale",seller:"Rhea Nair",location:"Chennai",image:"images/books/operating-systems.svg",description:"Some highlighting, but all pages are intact.",created:Date.now()-86400000*4},
    {id:"b5",title:"Computer Networks",author:"Andrew S. Tanenbaum",category:"Engineering",price:280,originalPrice:550,condition:"Good",type:"Sale",seller:"Dev Patel",location:"Ahmedabad",image:"images/books/computer-networks.svg",description:"Great for semester preparation. No missing pages.",created:Date.now()-86400000*5},
    {id:"b6",title:"Database System Concepts",author:"Silberschatz et al.",category:"Engineering",price:0,originalPrice:650,condition:"Good",type:"Donation",seller:"Ishita Rao",location:"Hyderabad",image:"images/books/dbms.svg",description:"Happy to pass this on to a student who needs it.",created:Date.now()-86400000*6},
    {id:"b7",title:"Artificial Intelligence",author:"Stuart Russell",category:"Engineering",price:520,originalPrice:899,condition:"Like New",type:"Sale",seller:"Neel Verma",location:"Delhi",image:"images/books/ai-modern-approach.svg",description:"Barely used. A useful reference for AI coursework.",created:Date.now()-86400000*7},
    {id:"b8",title:"Calculus: Early Transcendentals",author:"James Stewart",category:"Engineering",price:350,originalPrice:699,condition:"Good",type:"Sale",seller:"Ananya",location:"Mumbai",image:"images/books/calculus.svg",description:"A few solved examples in pencil.",created:Date.now()-86400000*8},
    {id:"b9",title:"Physics for Scientists",author:"Serway & Jewett",category:"School",price:220,originalPrice:480,condition:"Well Used",type:"Sale",seller:"Arjun",location:"Jaipur",image:"images/books/physics.svg",description:"Useful for fundamentals and entrance exam revision.",created:Date.now()-86400000*9},
    {id:"b10",title:"Organic Chemistry",author:"Paula Yurkanis Bruice",category:"Medical",price:0,originalPrice:0,condition:"Like New",type:"Donation",seller:"Sana Khan",location:"Lucknow",image:"images/books/chemistry.svg",description:"Free for a student preparing for their first year.",created:Date.now()-86400000*10},
    {id:"b11",title:"The Art of Business",author:"Peter Drucker",category:"Business",price:180,originalPrice:350,condition:"Good",type:"Sale",seller:"Ritvik",location:"Gurugram",image:"images/categories/business.svg",description:"Compact classic on management and organisations.",created:Date.now()-86400000*11},
    {id:"b12",title:"The Great Gatsby",author:"F. Scott Fitzgerald",category:"Literature",price:100,originalPrice:199,condition:"Like New",type:"Sale",seller:"Tara",location:"Kolkata",image:"images/categories/literature.svg",description:"A neat paperback, ready for its next reader.",created:Date.now()-86400000*12}
  ];

  const KEY="bookloop_books";

  function getBooks(){
    try{
      const raw=JSON.parse(localStorage.getItem(KEY)||"[]");
      const custom=Array.isArray(raw)?raw.filter(x=>x&&x.id&&x.title):[];
      return [...custom,...seed].map(b=>({...b,edition:b.edition||"Not specified",description:b.description||"No description provided.",location:b.location||"Not specified"}))
    }catch{
      return seed.map(b=>({...b,edition:"Not specified"}))
    }
  }

  function saveBook(book){
    let list=[];
    try{
      const v=JSON.parse(localStorage.getItem(KEY)||"[]");
      if(Array.isArray(v))list=v
    }catch{}
    list.unshift(book);
    localStorage.setItem(KEY,JSON.stringify(list))
  }

  function escapeHTML(s){
    return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))
  }

  function card(book){
    let saved=[];
    try{
      const v=JSON.parse(localStorage.getItem("bookloop_wishlist")||"[]");
      if(Array.isArray(v))saved=v
    }catch{}

    const wish=saved.includes(book.id);
    const price=book.type==="Donation"||book.type==="Exchange"?"Free":`₹${Number(book.price).toLocaleString("en-IN")}`;

    return `<article class="book-card" data-id="${escapeHTML(book.id)}" tabindex="0" role="button" aria-label="View details for ${escapeHTML(book.title)}"><div class="book-cover-wrap"><img class="book-cover" src="${escapeHTML(book.image||"images/empty-state.svg")}" alt="Cover of ${escapeHTML(book.title)}" onerror="this.src='images/empty-state.svg'"><span class="book-badge">${escapeHTML(book.type)}</span><button class="wishlist-btn ${wish?"active":""}" data-wishlist="${escapeHTML(book.id)}" aria-label="Add ${escapeHTML(book.title)} to wishlist">${wish?"♥":"♡"}</button></div><div class="book-info"><span class="book-category">${escapeHTML(book.category)}</span><h3 title="${escapeHTML(book.title)}">${escapeHTML(book.title)}</h3><p class="book-author">${escapeHTML(book.author)}</p><div class="book-bottom"><span class="book-price ${price==="Free"?"free":""}">${price}</span><span class="book-condition">${escapeHTML(book.condition)}</span></div></div></article>`
  }

  function renderHome(){
    const featured=document.getElementById("featured-books");
    if(featured)featured.innerHTML=getBooks().slice(0,4).map(card).join("");

    const cats=document.getElementById("home-categories");
    if(cats){
      const names=["Engineering","Medical","Business","Literature","Law","School"];
      cats.innerHTML=names.map((n,i)=>`<a class="category-card" href="books.html?category=${encodeURIComponent(n)}"><img src="images/categories/${n.toLowerCase()}.svg" alt=""><b>${n}</b><small>Explore shelf ↗</small></a>`).join("")
    }
  }

  function renderCatalog(){
    const grid=document.getElementById("all-books");
    if(!grid)return;

    const category=document.getElementById("category-filter"),
    condition=document.getElementById("condition-filter"),
    type=document.getElementById("type-filter"),
    price=document.getElementById("price-filter"),
    search=document.getElementById("book-search"),
    sort=document.getElementById("sort-books");

    if(!category.dataset.ready){
      [...new Set(getBooks().map(b=>b.category))].sort().forEach(c=>category.add(new Option(c,c)));
      category.dataset.ready="1";
      const q=new URLSearchParams(location.search).get("category");
      if(q)category.value=q
    }

    let list=getBooks().filter(b=>(!category.value||b.category===category.value)&&(!condition.value||b.condition===condition.value)&&(!type.value||b.type===type.value)&&Number(b.price||0)<=Number(price.value)&&(!search.value||`${b.title} ${b.author} ${b.category}`.toLowerCase().includes(search.value.toLowerCase())));

    if(sort.value==="price-low")list.sort((a,b)=>(a.price||0)-(b.price||0));
    if(sort.value==="price-high")list.sort((a,b)=>(b.price||0)-(a.price||0));
    if(sort.value==="newest")list.sort((a,b)=>(b.created||0)-(a.created||0));

    grid.innerHTML=list.map(card).join("");
    document.getElementById("results-count").textContent=`${list.length} ${list.length===1?"book":"books"} found`;
    document.getElementById("empty-books").classList.toggle("hidden",list.length>0);
    document.getElementById("price-value").textContent=`₹${Number(price.value).toLocaleString("en-IN")}`;
  }

  function details(book){
    if(!book)return;

    let modal=document.getElementById("book-details-modal");

    if(!modal){
      modal=document.createElement("div");
      modal.id="book-details-modal";
      modal.className="book-modal";
      modal.innerHTML='<div class="book-modal-backdrop" data-close-modal></div><section class="book-modal-panel" role="dialog" aria-modal="true" aria-labelledby="detail-title"><button class="modal-close" type="button" aria-label="Close details" data-close-modal>×</button><div id="book-modal-content"></div></section>';
      document.body.append(modal);

      modal.addEventListener("click",e=>{
        if(e.target.closest("[data-close-modal]"))modal.remove()
      });

      modal.addEventListener("keydown",e=>{
        if(e.key==="Escape")modal.remove()
      });
    }

    const esc=escapeHTML,
    price=book.type==="Donation"||book.type==="Exchange"?"Free":`₹${Number(book.price||0).toLocaleString("en-IN")}`;

    document.getElementById("book-modal-content").innerHTML=`<div class="detail-layout"><div class="detail-cover"><img src="${esc(book.image||"images/empty-state.svg")}" alt="Cover of ${esc(book.title)}" onerror="this.src='images/empty-state.svg'"></div><div class="detail-copy"><span class="book-category">${esc(book.category)}</span><h2 id="detail-title">${esc(book.title)}</h2><p class="muted">by ${esc(book.author)}</p><div class="detail-price">${price} ${book.originalPrice?`<del>₹${Number(book.originalPrice).toLocaleString("en-IN")}</del>`:""}</div><p>${esc(book.description)}</p><dl class="detail-meta"><div><dt>Category</dt><dd>${esc(book.category)}</dd></div><div><dt>Edition</dt><dd>${esc(book.edition||"Not specified")}</dd></div><div><dt>Condition</dt><dd>${esc(book.condition)}</dd></div><div><dt>Listing</dt><dd>${esc(book.type)}</dd></div><div><dt>Seller</dt><dd>${esc(book.seller)}</dd></div><div><dt>Location</dt><dd>${esc(book.location)}</dd></div></dl><a class="btn btn-primary" href="mailto:${encodeURIComponent(book.email||"")}?subject=${encodeURIComponent("Interested in "+book.title)}" ${book.email?"":"aria-disabled=true"}>Contact seller ↗</a></div></div>`;

    modal.classList.add("open");
    modal.tabIndex=-1;
    modal.focus();

    document.addEventListener("keydown",function close(e){
      if(e.key==="Escape"){
        modal.remove();
        document.removeEventListener("keydown",close)
      }
    },{once:true});
  }

  function renderWishlist(){
    const grid=document.getElementById("wishlist-books");
    if(!grid)return;

    let ids=[];
    try{
      const x=JSON.parse(localStorage.getItem("bookloop_wishlist")||"[]");
      if(Array.isArray(x))ids=x
    }catch{}

    const books=getBooks().filter(b=>ids.includes(b.id));
    grid.innerHTML=books.map(card).join("");

    const empty=document.getElementById("wishlist-empty");
    if(empty)empty.classList.toggle("hidden",books.length>0)
  }

  document.addEventListener("click",e=>{
    const c=e.target.closest(".book-card");
    if(c&&!e.target.closest("[data-wishlist]"))details(getBooks().find(b=>b.id===c.dataset.id))
  });

  document.addEventListener("keydown",e=>{
    const c=e.target.closest?.(".book-card");
    if(c&&(e.key==="Enter"||e.key===" ")){
      e.preventDefault();
      details(getBooks().find(b=>b.id===c.dataset.id))
    }
  });

  window.BookLoopData={getBooks,saveBook,card,renderHome,renderCatalog,renderWishlist,details,escapeHTML};

  document.addEventListener("DOMContentLoaded",()=>{
    renderHome();
    renderCatalog();
    renderWishlist();

    ["category-filter","condition-filter","type-filter","price-filter","book-search","sort-books"].forEach(id=>{
      const el=document.getElementById(id);
      if(el)el.addEventListener(el.type==="range"?"input":"change",renderCatalog)
    });

    const search=document.getElementById("book-search");
    if(search)search.addEventListener("input",renderCatalog);

    const clear=()=>{
      ["category-filter","condition-filter","type-filter"].forEach(id=>document.getElementById(id).value="");
      document.getElementById("price-filter").value=2000;
      document.getElementById("book-search").value="";
      renderCatalog()
    };

    document.getElementById("clear-filters")?.addEventListener("click",clear);
    document.getElementById("empty-clear")?.addEventListener("click",clear)
  });
})();
