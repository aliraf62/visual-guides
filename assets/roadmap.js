async function loadRoadmap(json){
  const cfg = await fetch(json).then(r=>r.json());
  const app = document.getElementById('app'); app.innerHTML='';

  /* === frame === */
  app.append(
    h('header',{},cfg.title),
    h('div',{class:'sidebar',id:'sb'}),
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

  /* === sidebar + arrows + invisible road-boxes (keep for animation) === */
  const sb = document.getElementById('sb');
  cfg.steps.forEach((s,idx)=>{
    const n = idx+1;

    /* sidebar item */
    sb.append(
      h('div',{id:`side${n}`,class:'sidebar-step'},`${n}. ${s.short}`)
    );

    /* hidden “road” boxes only for arrow alignment / pulse */
    const side = n%2 ? 'left:260px' : 'left:610px';
    const top  = 120 + idx*90;
    app.append(
      h('div',{id:`s${n}`,class:'step',style:`top:${top}px;${side};background:var(--c-step${n})`},
        [h('i',{},s.emoji)])
    );
    if(n<cfg.steps.length)
      app.append(h('div',{id:`a${n}`,class:'arrow',style:`top:${top+60}px;left:calc(50% + 85px)`}));
  });

  /* === state / render === */
  let cur=1,total=cfg.steps.length;
  const bar=document.getElementById('bar'),
        num=document.getElementById('num'),
        pTitle=document.getElementById('pTitle'),
        typebox=document.getElementById('typebox'),
        steps=[...app.querySelectorAll('.step')],
        arrows=[...app.querySelectorAll('.arrow')],
        sideItems=[...sb.querySelectorAll('.sidebar-step')],
        nextBtn=document.getElementById('next'),
        prevBtn=document.getElementById('prev');

  function render(){
    steps.forEach((el,i)=>{
      el.style.opacity = i+1===cur ? 1 : 0;          // keep pulse only for current
      el.classList.toggle('showpulse',i+1===cur);
      arrows[i]?.style && (arrows[i].style.opacity = i+1<cur ? 1:0);
    });
    sideItems.forEach((el,i)=>el.classList.toggle('active',i+1===cur));

    bar.style.width=(cur/total*100)+'%';
    num.textContent=cur;
    prevBtn.disabled = cur===1; nextBtn.disabled = cur===total;

    pTitle.textContent = cfg.steps[cur-1].short;
    typeWriter(typebox,cfg.steps[cur-1].long);
  }

  nextBtn.onclick = ()=>{ if(cur<total){cur++;render();} };
  prevBtn.onclick = ()=>{ if(cur>1){cur--;render();} };
  document.addEventListener('keydown',e=>{
    if(['ArrowRight','d'].includes(e.key)&&cur<total){cur++;render();}
    if(['ArrowLeft','a'].includes(e.key)&&cur>1){cur--;render();}
  });
  render();
}
