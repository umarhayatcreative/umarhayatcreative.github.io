const p=new URLSearchParams(location.search);
const img=p.get('img')||'', t=p.get('t')||'Preview';
// only local images are accepted
if(/^img\/[^\:?#]+$/.test(img)&&!img.includes('..')){
  const el=document.getElementById('pvImg'); el.src=img; el.alt=t+' preview';
}
document.getElementById('pvTitle').textContent=t;
document.title=t+' — Preview';
