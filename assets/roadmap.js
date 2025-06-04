/* ------------  Utility  ---------------- */
function h(tag, attrs={}, kids=[]) {
  const el = document.createElement(tag);
  Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v));
  (Array.isArray(kids)?kids:[kids]).forEach(c=>{
    if(c!==undefined && c!==null)
      el.append(c instanceof Node ? c : document.createTextNode(c));
  });
  return el;
}
/* ------------  Typewriter  ------------- */
function typeWriter(el, txt, speed=30, cb){
  el.textContent=''; let i=0;
  (function loop(){
    if(i<txt.length){ el.textContent += txt.charAt(i++); setTimeout(loop,speed);}
    else if(cb) cb();
  })();
}

/* ------------  Main loader  ------------ */
async function loadRoadmap(json){
  const cfg = await fetch(json).then(r=>r.json());
  const app = document.getElementById('app'); app.innerHTML='';

  /* Frame */
  app.append(
    h('header',{},cfg.title),
    h('div',{class:'road'}),
    h('div',{class:'panel'},[
      h('h3',{id:'pTitle'}),
      h('div',{id:'typebox'})
    ]),
    h('div',{class:'controls'},[
      h('button',{class:'nav',id:'prev',disabled:true},'Prev'),
      h('button',{class:'nav',id:'next'},'Next')
    ]),
    h('div',{class:'progress'}, h('div',{id:'bar'})),
    h('div',{class:'counter'},['Step ',h('span',{id:'num'}),' / ',cfg.steps.length])
  );

  /* Steps + arrows */
  cfg.steps.forEach((s,idx)=>{
    const n=idx+1;
    const side = n%2 ? 'left:70px' : 'right:70px';
    const top  = 120 + idx*90;
    app.append(
      h('div',{
        id:`s${n}`,class:'step',style:`top:${top}px;${side};background:var(--c-step${n});`
      },[h('i',{},s.emoji),h('div',{},[s.short])])
    );
    if(n<cfg.steps.length)
      app.append(h('div',{id:`a${n}`,class:'arrow',style:`top:${top+60}px;left:calc(50% - 10px)`}));
  });

  /* State */
  let cur=1,total=cfg.steps.length;
  const bar = document.getElementById('bar'),
        num = document.getElementById('num'),
        pTitle=document.getElementById('pTitle'),
        typebox=document.getElementById('typebox'),
        steps=[...app.querySelectorAll('.step')],
        arrows=[...app.querySelectorAll('.arrow')],
        nextBtn=document.getElementById('next'),
        prevBtn=document.getElementById('prev');

  function render(){
    steps.forEach((el,i)=>{
      el.classList.toggle('active',i+1===cur);
      el.classList.toggle('showpulse',i+1===cur);
      arrows[i]?.style && (arrows[i].style.opacity = i+1<cur ? 1:0);
    });
    bar.style.width=(cur/total*100)+'%';
    num.textContent=cur;
    prevBtn.disabled = cur===1;
    nextBtn.disabled = cur===total;
    /* typewriter */
    pTitle.textContent = `${steps[cur-1].innerText}`;
    typeWriter(typebox,cfg.steps[cur-1].long);
  }

  nextBtn.onclick = ()=>{ if(cur<total){cur++;render();} };
  prevBtn.onclick = ()=>{ if(cur>1){cur--;render();} };
  /* keyboard */
  document.addEventListener('keydown',e=>{
    if(['ArrowRight','d'].includes(e.key) && cur<total){cur++;render();}
    if(['ArrowLeft','a'].includes(e.key) && cur>1){cur--;render();}
  });
  render();
}