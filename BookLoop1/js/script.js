
(function(){
  const $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>[...p.querySelectorAll(s)];
  const get=(k,fallback)=>{try{return JSON.parse(localStorage.getItem(k))??fallback}catch{return fallback}};
  const set=(k,v)=>localStorage.setItem(k,JSON.stringify(v));

  window.BookLoop=window.BookLoop||{};

  function toast(message,error=false){
    const region=$("#toast-region");
    if(!region)return;
    const el=document.createElement("div");
    el.className="toast"+(error?" error":"");
    el.textContent=message;
    region.append(el);
    setTimeout(()=>el.remove(),2800)
  }

  window.BookLoop.toast=toast;

  function escapeNav(v){
    return String(v||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]))
  }

  function header(){
    const active=document.body.dataset.page;
    const user=get("bookloop_user",null);

    $("#site-header").innerHTML=`<header class="site-header"><div class="nav-inner"><a class="brand" href="index.html"><img src="images/logo.svg" alt=""><span>BookLoop</span></a><nav class="nav-links" aria-label="Main navigation"><a class="${active==="home"?"active":""}" href="index.html">Home</a><a class="${active==="books"?"active":""}" href="books.html">Explore books</a><a class="${active==="sell"?"active":""}" href="sell.html">List a book</a><a class="${active==="about"?"active":""}" href="about.html">Our story</a></nav><div class="nav-actions"><a class="icon-btn" href="books.html" aria-label="Browse books"><img src="images/icons/search.svg" width="16" alt=""></a><button class="icon-btn" id="theme-toggle" aria-label="Toggle colour theme">◐</button><a class="icon-btn" href="wishlist.html" aria-label="Wishlist">♥</a><a class="icon-btn" href="login.html" aria-label="${user?"Account: "+escapeNav(user.name):"Account"}" title="${user?escapeNav(user.name):"Account"}">${user?escapeNav(user.name.trim().charAt(0).toUpperCase()):"♙"}</a><a class="btn btn-primary nav-cta" href="${user?"#":"login.html"}" id="account-action">${user?"Log out":"Join BookLoop"} <span>↗</span></a><button class="icon-btn menu-toggle" id="menu-toggle" aria-label="Open menu">☰</button></div></div><nav class="mobile-menu" id="mobile-menu"><a href="index.html">Home</a><a href="books.html">Explore books</a><a href="sell.html">List a book</a><a href="about.html">Our story</a><a href="wishlist.html">Wishlist</a><a href="contact.html">Contact</a></nav></header>`;

    $("#theme-toggle").addEventListener("click",toggleTheme);
    $("#menu-toggle").addEventListener("click",()=>$("#mobile-menu").classList.toggle("open"));

    $("#account-action")?.addEventListener("click",e=>{
      if(user){
        e.preventDefault();
        localStorage.removeItem("bookloop_user");
        toast("You have been logged out.");
        setTimeout(()=>location.reload(),350)
      }
    })
  }

  function footer(){
    $("#site-footer").innerHTML=`<footer class="site-footer"><div class="footer-inner"><div class="footer-brand"><a class="brand" href="index.html"><img src="images/logo.svg" alt=""><span>BookLoop</span></a><p>Give books a second life. A student-powered marketplace for affordable learning and a more thoughtful planet.</p></div><div class="footer-col"><b>Discover</b><a href="books.html">Browse books</a><a href="sell.html">List a book</a><a href="books.html?category=Engineering">Engineering shelf</a></div><div class="footer-col"><b>BookLoop</b><a href="about.html">Our story</a><a href="contact.html">Contact</a><a href="login.html">Your account</a><a href="wishlist.html">Wishlist</a></div><div class="footer-col"><b>The small print</b><a href="contact.html">Community guidelines</a><a href="about.html">Our impact</a></div></div><div class="footer-bottom"><span>© ${new Date().getFullYear()} BookLoop. Made for curious minds.</span><span>Read · Share · Repeat ↻</span></div></footer>`
  }

  function toggleTheme(){
    const next=document.documentElement.dataset.theme==="dark"?"light":"dark";
    document.documentElement.dataset.theme=next;
    localStorage.setItem("bookloop_theme",next)
  }

  function initTheme(){
    const t=localStorage.getItem("bookloop_theme");
    if(t)document.documentElement.dataset.theme=t
  }

  function wishlist(id){
    let w=get("bookloop_wishlist",[]);
    if(!Array.isArray(w))w=[];
    w=w.includes(id)?w.filter(x=>x!==id):[...w,id];
    set("bookloop_wishlist",w);
    window.BookLoopData?.renderWishlist();

    const btn=$(`[data-wishlist="${CSS.escape(id)}"]`);
    if(btn){
      btn.classList.toggle("active",w.includes(id));
      btn.textContent=w.includes(id)?"♥":"♡"
    }

    toast(w.includes(id)?"Added to your wishlist":"Removed from wishlist")
  }

  function listingForm(){
    const form=$("#listing-form");
    if(!form)return;

    const typeInputs=$$('input[name="type"]',form),priceRow=$("#price-row");

    function updatePrice(){
      const t=$('input[name="type"]:checked',form).value;
      priceRow.classList.toggle("hidden",t!=="Sale");
      const price=$('[name="price"]',form);
      price.required=t==="Sale"
    }

    typeInputs.forEach(i=>i.addEventListener("change",updatePrice));
    updatePrice();

    let imageData="";

    $("#book-image").addEventListener("change",e=>{
      const f=e.target.files[0];
      if(!f)return;

      if(!["image/jpeg","image/png","image/webp"].includes(f.type)){
        toast("Choose a JPG, PNG or WEBP image.",true);
        e.target.value="";
        return
      }

      if(f.size>4*1024*1024){
        toast("Image must be smaller than 4 MB",true);
        e.target.value="";
        return
      }

      const reader=new FileReader();
      reader.onload=()=>{
        imageData=reader.result;
        $("#image-preview").innerHTML=`<img src="${imageData}" alt="Book cover preview">`;
        $("#image-preview").classList.remove("hidden")
      };
      reader.readAsDataURL(f)
    });

    form.addEventListener("submit",e=>{
      e.preventDefault();

      const fd=new FormData(form),type=fd.get("type"),user=get("bookloop_user",null);

      const book={
        id:"u"+Date.now(),
        title:fd.get("title").trim(),
        author:fd.get("author").trim(),
        category:fd.get("category"),
        edition:fd.get("edition"),
        condition:fd.get("condition"),
        type,
        price:type==="Sale"?Number(fd.get("price")):0,
        originalPrice:Number(fd.get("originalPrice")||0),
        description:fd.get("description"),
        seller:fd.get("seller").trim(),
        location:fd.get("location"),
        email:fd.get("email"),
        image:imageData||"images/empty-state.svg",
        created:Date.now()
      };

      if(!book.title||!book.author||!book.seller||!book.email||!book.category||!book.condition||!book.description.trim()||!book.location.trim()||(type==="Sale"&&(!Number.isFinite(book.price)||book.price<=0))){
        toast("Complete all required details, including description and location.",true);
        return
      }

      if(book.originalPrice<0||book.originalPrice>100000){
        toast("Enter a valid original price.",true);
        return
      }

      try{
        BookLoopData.saveBook(book)
      }catch(err){
        toast("Could not save listing. Browser storage may be full.",true);
        return
      }

      toast("Your book is now listed. Nice one!");
      form.reset();
      $("#image-preview").classList.add("hidden");
      imageData="";
      updatePrice();
      setTimeout(()=>location.href="books.html",900)
    })
  }

  function auth(){
    const tabs=$$(".auth-tab"),login=$("#login-form"),register=$("#register-form");
    if(!login)return;

    function show(which){
      tabs.forEach(t=>t.classList.toggle("active",t.dataset.authTab===which));
      login.classList.toggle("hidden",which!=="login");
      register.classList.toggle("hidden",which!=="register")
    }

    tabs.forEach(t=>t.addEventListener("click",()=>show(t.dataset.authTab)));

    function handle(form,isRegister){
      form.addEventListener("submit",e=>{
        e.preventDefault();

        const fd=new FormData(form),email=fd.get("email").trim().toLowerCase(),password=fd.get("password");
        let users=get("bookloop_users",[]);
        if(!Array.isArray(users))users=[];

        if(isRegister){
          if(fd.get("name").trim().length<2){
            toast("Enter your name.",true);
            return
          }

          if(users.some(u=>u.email===email)){
            toast("An account with this email already exists.",true);
            return
          }

          const user={name:fd.get("name").trim(),email,password};
          users.push(user);
          set("bookloop_users",users);
          set("bookloop_user",{name:user.name,email:user.email});
          toast("Welcome to BookLoop!")
        }else{
          const user=users.find(u=>u.email===email&&u.password===password);

          if(!user){
            toast("Email or password doesn't match. Register first in this browser.",true);
            return
          }

          set("bookloop_user",{name:user.name,email:user.email});
          toast("Welcome back, "+user.name+"!")
        }

        setTimeout(()=>location.href="index.html",700)
      })
    }

    handle(login,false);
    handle(register,true)
  }

  function contact(){
    const f=$("#contact-form");
    if(!f)return;

    f.addEventListener("submit",e=>{
      e.preventDefault();

      const fd=Object.fromEntries(new FormData(f));

      if(fd.name.trim().length<2||fd.message.trim().length<5){
        toast("Please enter your name and a message of at least 5 characters.",true);
        return
      }

      let msgs=get("bookloop_messages",[]);
      if(!Array.isArray(msgs))msgs=[];
      msgs.push({...Object.fromEntries(new FormData(f)),created:Date.now()});
      set("bookloop_messages",msgs);
      f.reset();
      toast("Message saved. Thanks for reaching out!")
    })
  }

  function counters(){
    const els=$$("[data-count]");
    if(!els.length)return;

    const obs=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.isIntersecting){
        const el=entry.target,target=Number(el.dataset.count);
        let start=0;
        const step=Math.max(1,Math.ceil(target/45));
        const timer=setInterval(()=>{
          start=Math.min(target,start+step);
          el.textContent=start.toLocaleString("en-IN")+"+";
          if(start>=target)clearInterval(timer)
        },25);
        obs.unobserve(el)
      }
    }),{threshold:.5});

    els.forEach(el=>obs.observe(el))
  }

  function reveal(){
    const els=$$(".reveal");
    if(!("IntersectionObserver"in window)){
      els.forEach(e=>e.classList.add("visible"));
      return
    }

    const obs=new IntersectionObserver(entries=>entries.forEach(e=>{
      if(e.isIntersecting){
        e.target.classList.add("visible");
        obs.unobserve(e.target)
      }
    }),{threshold:.08});

    els.forEach(e=>obs.observe(e))
  }

  document.addEventListener("click",e=>{
    const w=e.target.closest("[data-wishlist]");
    if(w){
      wishlist(w.dataset.wishlist);
      return
    }

    const btn=e.target.closest(".btn");
    if(btn){
      btn.classList.remove("ripple");
      void btn.offsetWidth;
      btn.classList.add("ripple")
    }
  });

  document.addEventListener("DOMContentLoaded",()=>{
    initTheme();
    header();
    footer();
    listingForm();
    auth();
    contact();
    counters();
    reveal()
  });
})();
