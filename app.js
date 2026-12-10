// Renders the whole site from /content/site.json and /content/projects.json
const app=document.getElementById('app'),dlg=document.getElementById('reel'),box=document.getElementById('reel-box');
let S,P;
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

const home=()=>hero()+`<section class="work" id="work">${P.map(p=>`<a class="card" href="#/work/${esc(p.slug)}"><figure>${img(p.cover,p.title)}</figure><div class="meta"><h2>${esc(p.title)}</h2><span>${esc([p.type,p.year].filter(Boolean).join(', '))}</span></div></a>`).join('')}</section>`;

function project(slug){const i=P.findIndex(p=>p.slug===slug),p=P[i];if(!p)return home();const n=P[(i+1)%P.length];
 const v=player(p.video,p.title);
 return `<article class="page"><div class="p-head"><h1 class="t">${esc(p.title)}</h1><span>${esc([p.type,p.year,p.location].filter(Boolean).join(', '))}</span></div>
 ${v?`<div class="vid">${v}</div>`:''}
 <div class="desc">${(p.description||[]).map(t=>`<p>${esc(t)}</p>`).join('')}</div>
 <div class="stills">${(p.stills||[]).map(s=>img(s.src,s.alt||p.title,s.half?'':'full')).join('')}</div>
 ${p.credits?.length?`<dl class="credits">${p.credits.map(([k,x])=>`<dt>${esc(k)}</dt><dd>${esc(x)}</dd>`).join('')}</dl>`:''}
 <a class="next" href="#/work/${esc(n.slug)}"><span class="mute">Next project</span><b>${esc(n.title)}</b></a></article>`}

function about(){const a=S.about||{};
 return `<section class="page"><h1 class="t">About</h1><div class="about">${img(a.portrait,S.name,'',1)}<div>${(a.paragraphs||[]).map(t=>`<p>${esc(t)}</p>`).join('')}
 <dl class="facts">${(a.facts||[]).map(([k,x])=>`<dt class="mute">${esc(k)}</dt><dd>${esc(x)}</dd>`).join('')}</dl></div></div></section>`}

const links=()=>(S.links||[]).filter(l=>l.url).map(l=>`<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join('');
const contact=()=>`<section class="page contact"><h1 class="t">Contact</h1><p style="margin-top:40px;max-width:46ch">${esc(S.contactNote||'')}</p>
 <a class="big" href="mailto:${esc(S.email)}">${esc(S.email)}</a><ul>${(S.links||[]).filter(l=>l.url).map(l=>`<li><a class="link-btn" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a></li>`).join('')}</ul></section>`;

function route(){const [,v,slug]=location.hash.split('/');
 const view=v==='work'&&slug?project(slug):v==='about'?about():v==='contact'?contact():home();
 app.innerHTML=view+`<footer><span>© ${new Date().getFullYear()} ${esc(S.name)}</span><span>${esc(S.location)}</span></footer>`;
 app.classList.remove('in');void app.offsetWidth;app.classList.add('in');
 document.querySelectorAll('header nav a').forEach(a=>a.toggleAttribute('aria-current',a.hash==='#/'+(v||'')||(v==='work'&&a.hash==='#/work')));
 const sec=v==='work'&&!slug?document.getElementById('work'):null;
 sec?sec.scrollIntoView():window.scrollTo(0,0);
 const t=slug&&P.find(p=>p.slug===slug)?.title;document.title=(t||(v?v[0].toUpperCase()+v.slice(1):S.role))+' | '+S.name;
 const w=document.getElementById('watch');if(w)w.onclick=()=>{box.innerHTML=player(S.reel.full,'Reel');dlg.showModal()}}

dlg.addEventListener('close',()=>box.innerHTML='');
document.getElementById('reel-x').onclick=()=>dlg.close();
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});

Promise.all(['content/site.json','content/projects.json'].map(u=>fetch(u).then(r=>r.json()))).then(([s,p])=>{
 S=s;P=p;document.getElementById('brand').textContent=S.name;addEventListener('hashchange',route);route()})
 .catch(()=>app.innerHTML='<p class="page">Content failed to load. Check that content/site.json and content/projects.json are valid JSON.</p>');
