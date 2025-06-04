/* ==== Generic Roadmap Engine  =====================================
   loadRoadmap('guides/slug/data.json') builds the DOM inside #app
   ================================================================== */
async function loadRoadmap(jsonPath){
  const cfg = await fetch(jsonPath).then(r=>r.json());

  // ----- build static frame -----
  const app  = document.getElementById('app');
  app.innerHTML = ''; // flush
  app.append(
    h('header',{}, cfg.title || 'Roadmap'),
    h('div',{class:'road'}),
    h('div',{class:'progress'}, h('div',{id:'bar'})),
    h('div',{class:'counter'}, ['Step ',h('span',{id:'num'}),' / ',cfg.steps.length])
  );

  // ----- add steps & arrows -----
  cfg.steps.forEach((st,idx)=>{
    const n = idx+1;
    const side = n%2 ? 'left:70px' : 'right:70px';
    const top  = 110+idx*100;
    const step = h('div',{
        id:`s${n}`,
        class:`step hidden`,
        style:`top:${top}px;${side};background:var(--step${n})`
      }, [h('i',{},st.emoji), h('div',{},[st.short,' – ',st.sub])]);
    app.append(step);

    if(n<cfg.steps.length){
      app.append( h('div',{id:`a${n}`,class:'arrow',style:`top:${top+70}px;left:calc(50% - 10px)`}) );
    }
  });

  // ----- animation helpers -----
  let cur=0, total=cfg.steps.length, intv;
  const steps=[...app.querySelectorAll('.step')];
  const arrs =[...app.querySelectorAll('.arrow')];
  const bar  = document.getElementById('bar');
  const num  = document.getElementById('num');

  function show(n){
    steps[n-1].classList.remove('hidden');
    steps[n-1].classList.add('active');
    if(n>1)arrs[n-2].style.opacity=1;
    bar.style.width=(n/total*100)+'%';
    num.textContent=n;
  }
  function reset(){
    steps.forEach(s=>s.className='step hidden');
    arrs.forEach(a=>a.style.opacity=0);
    bar.style.width='0%';num.textContent=0;cur=0;
  }
  function run(){
    intv=setInterval(()=>{
      cur++; show(cur);
      if(cur===total){clearInterval(intv);setTimeout(()=>{reset();run();},3500);}
    },1800);
  }
  app.onclick=()=>{clearInterval(intv);reset();setTimeout(run,400);}
  run();
}

/* tiny h() helper to create elements quickly */
function h(tag,attrs={},children=[]){
  const el=document.createElement(tag);
  Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v));
  (Array.isArray(children)?children:[children]).forEach(c=>{
    if(c instanceof Node) el.appendChild(c); else el.appendChild(document.createTextNode(c));
  });
  return el;
}