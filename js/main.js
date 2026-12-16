/* Umar Hayat - Portfolio scripts */
const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s);

// marquee loop
const tr=$('#track'); tr.innerHTML+=tr.innerHTML;

// mobile menu
const menu=$('#menu'),burger=$('#burger');
const setMenu=open=>{menu.classList.toggle('open',open);burger.classList.toggle('open',open);
  burger.setAttribute('aria-expanded',open);burger.setAttribute('aria-label',open?'Close menu':'Open menu')};
burger.onclick=()=>setMenu(!menu.classList.contains('open'));
$$('#menu a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false)});
document.addEventListener('click',e=>{if(!e.target.closest('.nav'))setMenu(false)});

// in-page links: scroll to the section but keep the address bar clean (no #home, #contact)
const cleanUrl=()=>history.replaceState(null,'',location.pathname+location.search);
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');
  if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;
  const t=document.getElementById(a.getAttribute('href').slice(1));
  if(!t)return;
  e.preventDefault();
  if(!t.hasAttribute('tabindex'))t.setAttribute('tabindex','-1');
  t.focus({preventScroll:true});t.scrollIntoView();cleanUrl();
});
addEventListener('load',()=>{if(location.hash)cleanUrl()});

// sliding indicator behind the active link (desktop)
const ind=$('#ind');
const moveInd=a=>{
  if(!a||getComputedStyle(ind).display==='none'){ind.style.opacity=0;return}
  ind.style.width=a.offsetWidth+'px';ind.style.transform=`translateX(${a.offsetLeft}px)`;ind.style.opacity=1;
};

// scroll progress + active nav + compact header
const secs=[...$$('#menu a')].map(a=>({a,s:$(a.getAttribute('href'))}));
let curA=null;
const onScroll=()=>{
  const h=document.documentElement;
  $('#progress').style.width=(h.scrollTop/(h.scrollHeight-h.clientHeight)*100)+'%';
  $('#hdr').classList.toggle('scrolled',h.scrollTop>40);
  let cur=null;secs.forEach(o=>{if(o.s&&o.s.getBoundingClientRect().top<innerHeight*.4)cur=o});
  secs.forEach(o=>o.a.classList.toggle('act',o===cur));
  curA=cur&&cur.a;moveInd(curA);
};
addEventListener('scroll',onScroll,{passive:true});
addEventListener('resize',()=>moveInd(curA));
// the pill changes width on scroll, so re-measure once its transition ends
$('.nav').addEventListener('transitionend',e=>{if(e.propertyName==='max-width')moveInd(curA)});
document.fonts&&document.fonts.ready.then(()=>moveInd(curA));
onScroll();

// reveal
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.1});
$$('.rv').forEach((el,i)=>{el.style.transitionDelay=(i%3)*.08+'s';io.observe(el)});

// counters
const co=new IntersectionObserver(es=>es.forEach(e=>{
  if(!e.isIntersecting)return;co.unobserve(e.target);
  const el=e.target,end=+el.dataset.n,suf=el.dataset.s;let s=null;
  const f=t=>{s=s||t;const p=Math.min((t-s)/1400,1);el.textContent=Math.round(end*p)+(p<1?'':suf);if(p<1)requestAnimationFrame(f)};
  requestAnimationFrame(f);
}),{threshold:.6});
$$('[data-n]').forEach(el=>co.observe(el));

// typing roles
const roles=['UI/UX Designer','Web Interface Designer','Mobile App Designer','Dashboard Designer','Front-End Developer'];
let ri=0,ci=0,del=false;const rEl=$('#role');
(function type(){
  const w=roles[ri];ci+=del?-1:1;rEl.textContent=w.slice(0,ci);
  let d=del?40:85;
  if(!del&&ci===w.length){d=1500;del=true}else if(del&&ci===0){del=false;ri=(ri+1)%roles.length;d=400}
  setTimeout(type,d);
})();

// project filter
$('#filters').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  $$('#filters button').forEach(x=>x.classList.toggle('on',x===b));
  $$('.proj').forEach(p=>p.classList.toggle('hide',b.dataset.f!=='all'&&!p.dataset.c.split(' ').includes(b.dataset.f)));
});

// approach steps
$$('.step').forEach(s=>{
  const on=()=>{$$('.step').forEach(x=>x.classList.remove('on'));s.classList.add('on')};
  s.addEventListener('mouseenter',on);s.addEventListener('focus',on);s.addEventListener('click',on);
});

// copy email
$('#copy').onclick=async function(){
  try{await navigator.clipboard.writeText($('#mail').textContent);this.textContent='Copied!'}catch{this.textContent='Press Ctrl+C'}
  setTimeout(()=>this.textContent='Copy',1800);
};

// form: counter, validation, email (via FormSubmit.co)
const INQUIRY_EMAIL='umarhayatcreative@gmail.com';
const FORM_ID='2c166bb7142534787035c41b04910d82'; // FormSubmit form key (keeps the email out of the request)
$('#msg').addEventListener('input',e=>$('#cnt').textContent=e.target.value.length);
$('#inquiry').addEventListener('submit',e=>{
  e.preventDefault();
  if($('#hp').value)return; // honeypot
  let ok=true;
  [['name',v=>v.trim()],['email',v=>/^\S+@\S+\.\S+$/.test(v)],['type',v=>v],['msg',v=>v.trim()]].forEach(([id,t])=>{
    const el=$('#'+id),good=t(el.value);ok=ok&&!!good;
    el.classList.toggle('invalid',!good);
    const er=el.parentElement.querySelector('.err');if(er)er.style.display=good?'none':'block';
  });
  if(!ok)return;
  const v=id=>$('#'+id).value.trim()||'-';
  const form=e.target,btn=$('#sendBtn'),box=$('#ok'),label=btn.innerHTML;
  const show=(msg,fail)=>{box.textContent=msg;box.classList.toggle('fail',!!fail);box.style.display='block'};
  if(location.protocol==='file:'){show('This form only works when the site is opened over http/https (e.g. VS Code Live Server or the live website), not as a local file.',true);return}
  btn.disabled=true;btn.innerHTML='Sending… <i class="fas fa-spinner fa-spin"></i>';box.style.display='none';
  fetch('https://formsubmit.co/ajax/'+FORM_ID,{
    method:'POST',
    headers:{'Content-Type':'application/json',Accept:'application/json'},
    body:JSON.stringify({
      _subject:`New project inquiry from ${v('name')}`,
      _replyto:v('email'),
      _template:'table',
      _captcha:'false',
      Name:v('name'),Email:v('email'),'Project type':v('type'),
      Budget:v('budget'),Timeline:v('timeline'),Details:v('msg')
    })
  }).then(r=>r.text().then(t=>{let d={};try{d=JSON.parse(t)}catch{}
      if(!r.ok||String(d.success)!=='true'){const err=new Error(d.message||('HTTP '+r.status));err.server=true;throw err}}))
    .then(()=>{show("Thanks! Your inquiry has been sent — I'll get back to you soon.");form.reset();$('#cnt').textContent=0})
    .catch(err=>{console.error('Inquiry send failed:',err);
      show(/activat/i.test(err.message)
        ? 'Almost there: the form needs a one-time activation. Check '+INQUIRY_EMAIL+' (and spam) for the FormSubmit "Activate Form" email, click it, then submit again.'
        : `Sorry, something went wrong (${err.server?err.message:'network error – check your connection or ad-blocker'}). Please email me directly at ${INQUIRY_EMAIL}.`,true)})
    .finally(()=>{btn.disabled=false;btn.innerHTML=label});
});

// footer year
const yr=$('#yr');if(yr)yr.textContent=new Date().getFullYear();

// project cards: eye icon (bottom-left) opens the full preview on its own page
$$('.proj').forEach(card=>{
  const box=card.querySelector('.img'); if(!box)return;
  const m=/url\(['"]?([^'")]+)['"]?\)/.exec(box.getAttribute('style')||''); if(!m)return;
  const eye=document.createElement('span');
  eye.className='eye'; eye.setAttribute('role','link'); eye.tabIndex=0;
  eye.setAttribute('aria-label','Preview '+card.querySelector('h3').textContent);
  eye.innerHTML='<i class="fas fa-eye"></i><b>Preview</b>';
  const go=e=>{
    e.preventDefault(); e.stopPropagation();
    const q=new URLSearchParams({img:card.dataset.preview||m[1],t:card.querySelector('h3').textContent});
    window.open('preview.html?'+q,'_blank','noopener');
  };
  eye.addEventListener('click',go);
  eye.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')go(e)});
  box.appendChild(eye);
});
