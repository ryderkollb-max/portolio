// Renders the whole site from /content/site.json and /content/projects.json
const app=document.getElementById('app'),dlg=document.getElementById('reel'),box=document.getElementById('reel-box');
let S,P,B;
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const isFile=u=>/\.(mp4|webm|mov)(\?|$)/i.test(u||'');
const img=(src,alt='',cls='',eager)=>src?`<img class="${cls}" src="${esc(src)}" alt="${esc(alt)}" ${eager?'':'loading="lazy"'} decoding="async" onerror="this.remove()">`:'';

// Turns a Vimeo or YouTube link into an embeddable URL. bg = silent looping background mode.
function embed(u,bg){let m;u=u||'';
 if(m=u.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/([a-z0-9]+))?/i))
  return `https://player.vimeo.com/video/${m[1]}?${m[2]?'h='+m[2]+'&':''}${bg?'background=1&autoplay=1&loop=1&muted=1':'dnt=1&title=0&byline=0&portrait=0'}`;
 if(m=u.match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/))
  return `https://www.youtube-nocookie.com/embed/${m[1]}?`+(bg?`autoplay=1&mute=1&controls=0&loop=1&playlist=${m[1]}&playsinline=1&rel=0&modestbranding=1`:'rel=0&modestbranding=1');
 return ''}
const player=(u,title)=>isFile(u)?`<video src="${esc(u)}" controls playsinline></video>`:embed(u)?`<iframe src="${esc(embed(u))}" title="${esc(title)}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe>`:'';

function hero(){const r=S.reel||{},L=r.loop||'';let m='';
 if(isFile(L))m=`<video src="${esc(L)}" poster="${esc(r.poster)}" autoplay muted loop playsinline></video>`;
 else if(embed(L,1))m=`<iframe src="${esc(embed(L,1))}" title="Reel" allow="autoplay" tabindex="-1"></iframe>`;
 else m=img(r.poster,'','',1);
 return `<section class="hero">${m}<div class="hero-in"><div><h1>${esc(S.name)}</h1><p>${esc(S.role)}</p></div>${r.full?'<button class="link-btn" id="watch">Watch reel with sound</button>':''}</div></section>`}

// Thumbnail: your cover image; if it is missing, YouTube videos fall back to YouTube's own thumbnail.
const ytId=u=>(String(u).match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/)||[])[1];
function cardImg(p){const y=ytId(p.video),f=y?`https://i.ytimg.com/vi/${y}/hqdefault.jpg`:'';
 const fb=f?`this.onerror=()=>this.remove();this.src='${f}'`:/vimeo\.com/.test(p.video||'')?`vthumb(this,'${esc(p.video)}')`:'this.remove()';
 return `<img src="${esc(p.cover||'missing.jpg')}" alt="${esc(p.title)}" loading="lazy" decoding="async" onerror="${fb}">`}
// Best-effort Vimeo thumbnail when no cover image has been uploaded
window.vthumb=(el,u)=>{el.onerror=()=>el.remove();fetch('https://vimeo.com/api/oembed.json?width=1280&url='+encodeURIComponent(u)).then(r=>r.json()).then(j=>{el.src=j.thumbnail_url}).catch(()=>el.remove())};
const card=p=>`<a class="card" href="#/work/${esc(p.slug)}"><figure data-l="${p.video?'Play':'View'}">${cardImg(p)}</figure><div class="meta"><h2>${esc(p.title)}</h2><span>${esc([p.type,p.year].filter(Boolean).join(', '))}</span></div></a>`;
const home=()=>{const f=P.filter(p=>p.featured);return hero()+`<section class="featured" id="work"><h2 class="sec">Selected work</h2><div class="grid">${(f.length?f:P).map(card).join('')}</div><a class="more" href="#/all">View all work</a></section>`};
function all(){const types=[...new Set(P.map(p=>p.type).filter(t=>t&&t!=='Commercial')),'Commercial'];
 return `<section class="page"><h1 class="t">All work</h1><div class="filters"><button class="link-btn on" data-f="">All</button>${types.map(t=>`<button class="link-btn" data-f="${esc(t)}">${esc(t)}</button>`).join('')}</div><div class="grid">${P.map(p=>`<div class="gi" data-t="${esc(p.type)}">${card(p)}</div>`).join('')}</div><p class="mute" id="none" hidden>Commercial work coming soon.</p></section>`}

function project(slug){const i=P.findIndex(p=>p.slug===slug),p=P[i];if(!p)return home();const n=P[(i+1)%P.length];
 const v=player(p.video,p.title);
 return `<article class="page"><div class="p-head"><h1 class="t">${esc(p.title)}</h1><span>${esc([p.type,p.year,p.location].filter(Boolean).join(', '))}</span></div>
 ${v?`<div class="vid">${v}</div>`:''}
 <div class="desc">${(p.description||[]).map(t=>`<p>${esc(t)}</p>`).join('')}</div>
 <div class="stills">${(p.stills||[]).map(s=>img(s.src,s.alt||p.title,s.half?'':'full')).join('')}</div>
 ${p.credits?.length?`<dl class="credits">${p.credits.map(([k,x])=>`<dt>${esc(k)}</dt><dd>${esc(x)}</dd>`).join('')}</dl>`:''}
 <a class="next" href="#/work/${esc(n.slug)}"><span class="mute">Next project</span><b>${esc(n.title)}</b></a></article>`}

const commercial=()=>{const c=P.filter(p=>p.type==='Commercial');return `<section class="page"><h1 class="t">Commercial</h1><div class="grid" style="margin-top:48px">${c.length?c.map(card).join(''):'<p class="mute">Commercial work coming soon.</p>'}</div></section>`};
const scrapbook=()=>{const ph=(B.photos||[]).map(p=>typeof p==='string'?{src:'images/scrapbook/'+p}:p);
 if(B.shuffle!==false)for(let i=ph.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ph[i],ph[j]]=[ph[j],ph[i]]}
 const W=[22,28,34,40],R=a=>a[Math.floor(Math.random()*a.length)];
 return `<section class="page"><h1 class="t">Scrapbook</h1><p class="mute" style="margin-top:20px;max-width:50ch">${esc(B.intro||'')}</p><div class="scrap">${ph.map(p=>`<img src="${esc(p.src)}" alt="${esc(p.alt||p.caption||'Photograph')}" loading="lazy" decoding="async" style="--w:${R(W)}vw;--y:${Math.round(Math.random()*90-20)}px" onerror="this.remove()">`).join('')}</div></section>`};
function about(){const a=S.about||{};
 return `<section class="page"><h1 class="t">About</h1><div class="about">${img(a.portrait,S.name,'',1)}<div>${(a.paragraphs||[]).map(t=>`<p>${esc(t)}</p>`).join('')}
 <dl class="facts">${(a.facts||[]).map(([k,x])=>`<dt class="mute">${esc(k)}</dt><dd>${esc(x)}</dd>`).join('')}</dl></div></div></section>`}

const links=()=>(S.links||[]).filter(l=>l.url).map(l=>`<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join('');
const contact=()=>`<section class="page contact"><h1 class="t">Contact</h1><p style="margin-top:40px;max-width:46ch">${esc(S.contactNote||'')}</p>
 <a class="big" href="mailto:${esc(S.email)}">${esc(S.email)}</a><ul>${(S.links||[]).filter(l=>l.url).map(l=>`<li><a class="link-btn" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a></li>`).join('')}</ul></section>`;

function route(){const [,v,slug]=location.hash.split('/');
 const view=v==='work'&&slug?project(slug):v==='all'?all():v==='commercial'?commercial():v==='scrapbook'?scrapbook():v==='about'?about():v==='contact'?contact():home();
 app.innerHTML=view+`<footer><span>© ${new Date().getFullYear()} ${esc(S.name)}</span><span>${esc(S.location)}</span></footer>`;
 app.classList.remove('in');void app.offsetWidth;app.classList.add('in');
 document.querySelectorAll('header nav a').forEach(a=>a.toggleAttribute('aria-current',a.hash==='#/'+(v||'')||(v==='work'&&a.hash==='#/work')));
 const sec=v==='work'&&!slug?document.getElementById('work'):null;
 sec?sec.scrollIntoView():window.scrollTo(0,0);
 const t=slug&&P.find(p=>p.slug===slug)?.title;document.title=(t||(v==='all'?'All work':v?v[0].toUpperCase()+v.slice(1):S.role))+' | '+S.name;
 document.querySelectorAll('.filters button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.filters button').forEach(x=>x.classList.toggle('on',x===b));document.querySelectorAll('.gi').forEach(g=>g.hidden=!!b.dataset.f&&g.dataset.t!==b.dataset.f);const n=document.getElementById('none');if(n)n.hidden=!!document.querySelector('.gi:not([hidden])')});
 document.querySelectorAll('.scrap img').forEach(i=>i.onclick=()=>{lbi.src=i.src;lb.showModal()});
 {const im=document.querySelectorAll('.scrap img');if(window.IntersectionObserver){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -6% 0px'});im.forEach(i=>io.observe(i))}else im.forEach(i=>i.classList.add('in'))}
 const w=document.getElementById('watch');if(w)w.onclick=()=>{box.innerHTML=player(S.reel.full,'Reel');dlg.showModal()}}

const lb=document.getElementById('lb'),lbi=document.getElementById('lb-img');lb.onclick=()=>lb.close();
dlg.addEventListener('close',()=>box.innerHTML='');
document.getElementById('reel-x').onclick=()=>dlg.close();
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});

Promise.all(['content/site.json','content/projects.json','content/scrapbook.json'].map(u=>fetch(u).then(r=>r.json()).catch(()=>u.includes('scrapbook')?{photos:[]}:Promise.reject()))).then(([s,p,b])=>{
 S=s;P=p;B=b;document.getElementById('brand').textContent=S.name;addEventListener('hashchange',route);route()})
 .catch(()=>app.innerHTML='<p class="page">Content failed to load. Check that content/site.json and content/projects.json are valid JSON.</p>');
