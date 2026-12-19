(function(global){
  'use strict';
  let saved=0;
  function mount(card,{lang='ja'}={}){
    const t=(ja,en)=>lang==='en'?en:ja,table=card.querySelector('.combination-matrix table');
    const cells=[...table.querySelectorAll('tbody td')];let index=saved,playing=false,frame=0,start=0,drag=null,disposed=false;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)'),listeners=[];
    const on=(el,name,fn)=>{el.addEventListener(name,fn);listeners.push(()=>el.removeEventListener(name,fn));};
    const controls=document.createElement('div');controls.className='pattern-motion motion-controls';
    controls.innerHTML=`<p class="small">${t('マスをなぞると、その組合せを選べます。矢印キーでも移動できます。','Drag across the cells to select a combination, or use the arrow keys.')}</p><div class="motion-actions"><button type="button" data-pattern-play>${t('順番に見る','Show in order')}</button><button type="button" data-pattern-reset>${t('最初へ','Reset')}</button></div><p data-pattern-status role="status"></p>`;
    table.closest('figure').after(controls);table.dataset.patternGrid='';table.tabIndex=0;table.setAttribute('aria-label',t('組合せを矢印キーで選ぶ','Select a combination with arrow keys'));
    const play=controls.querySelector('[data-pattern-play]'),status=controls.querySelector('[data-pattern-status]');
    function draw(){saved=index;cells.forEach((c,i)=>{c.classList.toggle('pattern-active',i===index);});status.textContent=t(`${index+1}/9通り目：${cells[index].querySelector('strong').textContent}`,`Combination ${index+1} of 9: ${cells[index].querySelector('strong').textContent}`);table.dataset.patternIndex=index;table.dataset.playing=playing;play.textContent=playing?t('一時停止','Pause'):t('順番に見る','Show in order');play.setAttribute('aria-pressed',String(playing));}
    function pause(){playing=false;cancelAnimationFrame(frame);frame=0;}
    function stopDrag(){if(drag!==null){const d=drag;drag=null;if(table.hasPointerCapture(d))table.releasePointerCapture(d);}}
    function stop(){pause();stopDrag();draw();}
    function tick(time){if(disposed||!playing)return;if(!start)start=time;if(time-start>850){start=time;if(index<8)index++;else pause();draw();}if(playing)frame=requestAnimationFrame(tick);}
    on(play,'click',()=>{if(playing){stop();return;}if(index===8)index=0;if(reduced.matches){index=8;draw();return;}playing=true;start=0;draw();frame=requestAnimationFrame(tick);});
    on(controls.querySelector('[data-pattern-reset]'),'click',()=>{stop();index=0;draw();});
    function pick(e){const cell=document.elementFromPoint(e.clientX,e.clientY)?.closest('td');const i=cells.indexOf(cell);if(i>=0){index=i;draw();}}
    on(table,'pointerdown',e=>{if(drag!==null||e.button>0)return;pause();e.preventDefault();table.focus({preventScroll:true});drag=e.pointerId;table.setPointerCapture(drag);pick(e);});
    on(table,'pointermove',e=>{if(drag===e.pointerId){e.preventDefault();pick(e);}});
    for(const event of ['pointerup','pointercancel','lostpointercapture'])on(table,event,e=>{if(drag===e.pointerId)stop();});
    on(table,'keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1,ArrowDown:3,ArrowUp:-3};if(!(e.key in d)&&e.key!=='Home'&&e.key!=='End')return;e.preventDefault();stop();const next=index+(d[e.key]||0);index=e.key==='Home'?0:e.key==='End'?8:next>=0&&next<=8?next:index;draw();});
    on(document,'visibilitychange',()=>{if(document.hidden)stop();});on(global,'blur',stop);on(reduced,'change',()=>{if(reduced.matches)stop();});draw();
    return {pause:stop,dispose(){stop();disposed=true;listeners.forEach(fn=>fn());},getState(){return {index};}};
  }
  global.PatternMotion={mount};
})(globalThis);
