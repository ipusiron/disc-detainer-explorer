/* Interactive teaching scenes. State survives remounts; playback never does. */
(function (global) {
  'use strict';
  const M=global.DiscMotionModel, states=new Map(), pendingModes=new Map();
  const colour={gold:'#e6bf69',edge:'#886523',blue:'#287fb6',blueEdge:'#15547c',contact:'#d87516',bar:'#097c70',plug:'#dcecf2',housing:'#c8d1d5',ink:'#17343d'};
  const SIDE=Object.freeze({width:600,travel:230,pitch:36,firstDisc:360,axisY:120});
  const tr=(lang,ja,en)=>lang==='en'?en:ja;
  const n=v=>Number(v.toFixed(3));
  const polar=(r,a)=>[n(r*Math.cos(a*Math.PI/180)),n(r*Math.sin(a*Math.PI/180))];
  const path=pts=>'M'+pts.map(p=>p.join(',')).join(' L')+' Z';
  const contour=global.DiscGeometry.contour;
  function sector(alpha){return path([[0,0],...Array.from({length:91},(_,i)=>polar(51,180+(180-alpha)*i/90))]);}
  function front(s,i=2,full=true) {
    const delta=s.delta[i],alpha=M.KEYS[s.key][i],contact=Math.abs(s.theta-delta-alpha)<1e-6 && s.x===1;
    const returnContact=Math.abs(s.theta-delta)<1e-6 && s.x===1;
    const gate=M.gate0[i];
    const background=full?`<circle r="151" fill="${colour.housing}" stroke="${colour.ink}" stroke-width="2"/><path d="M117 -15 H147 L154 0 L147 15 H117 Z" fill="#fff"/><circle r="128" fill="${colour.plug}" stroke="${colour.ink}" stroke-width="2"/>`:'';
    const barX=131-26*s.bar;
    return `<svg class="motion-front motion-drag" data-motion-turn viewBox="0 0 360 340" tabindex="0" role="slider" aria-valuemin="0" aria-valuemax="155" aria-valuenow="${n(M.value(s))}" aria-label="${full?'':' '}"><rect width="360" height="340" fill="#fff"/><g transform="translate(180 165)">${background}<g transform="rotate(${n(s.plug)})"><g transform="rotate(${n(delta)})"><path d="${contour(gate)}" fill="${colour.gold}" stroke="${colour.edge}" stroke-width="2"/><path d="${global.DiscGeometry.holePath}" fill="#fff" stroke="${colour.edge}" stroke-width="1.6"/></g>${s.x===1?`<path d="${sector(alpha)}" transform="rotate(${n(s.theta)})" fill="${colour.blue}" stroke="${colour.blueEdge}" stroke-width="1.5"/>`:''}${returnContact?`<path d="M-49 0 H-7" transform="rotate(${n(delta)})" stroke="${colour.contact}" stroke-width="5"/>`:''}${contact?`<path d="M7 0 H49" transform="rotate(${n(delta)})" stroke="${colour.contact}" stroke-width="5"/>`:''}${full?`<circle cx="${n(barX)}" cy="0" r="11" fill="${colour.bar}" stroke="${colour.ink}" stroke-width="2"/>`:''}</g>${full?`<circle r="128" fill="none" stroke="${colour.ink}" stroke-width="1.5" stroke-dasharray="5 5"/>`:''}<circle r="2.5" fill="${colour.ink}"/></g></svg>`;
  }
  function side(s,lang) {
    const art=global.Day134KeyViewer.insertionView(M.KEYS[s.key],s.theta+s.plug);
    const scale=SIDE.pitch/(art.cutCentres[1]-art.cutCentres[0]);
    const origin=SIDE.firstDisc-SIDE.travel-scale*art.cutCentres[0];
    const discX=i=>SIDE.firstDisc+i*SIDE.pitch;
    const imageX=origin+art.x*scale,imageY=SIDE.axisY-(art.y+art.height)*scale;
    return `<svg class="motion-insertion motion-drag" data-motion-insert viewBox="0 0 ${SIDE.width} 255" tabindex="0" role="slider" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${n(s.x*100)}"><rect width="600" height="255" fill="#fff"/><path d="M340 64 H550 V177 H340" fill="${colour.plug}" fill-opacity=".45" stroke="${colour.ink}" stroke-width="2"/><path d="M340 61 V182" stroke="${colour.ink}" stroke-width="4"/>${art.cutCentres.map((_,i)=>`<g><rect x="${discX(i)-7.5}" y="72" width="15" height="97" rx="4" fill="${colour.gold}" stroke="${colour.edge}" stroke-width="2"/><text x="${discX(i)}" y="207" font-size="20" fill="${i===2?colour.contact:colour.ink}" text-anchor="middle">${i+1}</text></g>`).join('')}<g data-moving-key transform="translate(${n(SIDE.travel*s.x)} 0)"><image href="${art.href}" x="${n(imageX)}" y="${n(imageY)}" width="${n(art.width*scale)}" height="${n(art.height*scale)}"/>${art.cutCentres.map((x,i)=>{const cx=origin+x*scale,c=i===2?colour.contact:colour.ink;return `<g data-cut-position="${i+1}"><path d="M${n(cx)} 55 V96" stroke="${c}" stroke-width="1.5"/><text x="${n(cx)}" y="45" fill="${c}" font-size="20" text-anchor="middle">${i+1}</text></g>`;}).join('')}</g></svg>`;
  }
  function stack(s,lang) {
    return `<p class="small motion-gate-reference">${tr(lang,'5枚の目標：ゲートを右の緑点（棒）へ。点線の方向が0°です。下の数字は「ゲートが棒に届くまで」の角度で、鍵を回した角度とは別です。','The goal for all five discs: bring each gate to the green dot (sidebar). The dashed direction is 0°. The numbers below show how far each gate is from the sidebar, not how far you have turned the key.')}</p><div class="motion-disc-status" aria-label="${tr(lang,'棒までのゲートの位置','Gate positions relative to the sidebar')}">${M.gates(s).map((g,i)=>{
      const ready=Math.abs(g)<1e-7,amount=Math.ceil(Math.abs(g)-1e-7);
      const label=ready?tr(lang,'整列 0°','Aligned 0°'):g<0?tr(lang,`あと${amount}°`,`${amount}° to go`):tr(lang,`${amount}°行き過ぎ`,`${amount}° past`);
      return `<div class="${ready?'gate-ready':''}" data-gate-position="${i+1}"><strong>${i+1}</strong><svg viewBox="-125 -125 365 250" aria-hidden="true"><path d="${contour(g)}" fill="${colour.gold}" stroke="${colour.edge}" stroke-width="5"/><path d="M-25 0 A25 25 0 0 1 25 0 Z" transform="rotate(${s.delta[i]})" fill="#fff"/><path d="M0 0 H119" fill="none" stroke="${colour.ink}" stroke-width="3" stroke-dasharray="8 6"/><circle cx="${131-26*s.bar}" r="10" fill="${colour.bar}"/><text class="motion-zero-label" x="195" y="0" text-anchor="middle" dominant-baseline="middle" font-size="50" font-family="Meiryo, 'Yu Gothic', sans-serif" fill="${colour.ink}">0°</text></svg><span>${ready?'✓ ':''}${label}</span></div>`;
    }).join('')}</div>`;
  }
  function controls(id,lang,insert,max=155) {
    return `<div class="motion-controls"><div class="motion-actions"><button type="button" class="primary" data-motion-play>${tr(lang,'再生','Play')}</button><button type="button" data-motion-reset>${tr(lang,'最初へ','Reset')}</button></div>${insert?`<label for="${id}-insert">${tr(lang,'挿入','Insertion')} <output data-insert-value>0%</output><input id="${id}-insert" data-insert-range type="range" min="0" max="100" step="1" value="0"></label>`:''}<label for="${id}-turn">${tr(lang,max===90?'鍵の角度':'回す操作',max===90?'Key angle':'Turning sequence')} <output data-turn-value></output><input id="${id}-turn" data-turn-range type="range" min="0" max="${max}" step="1" value="0"></label></div>`;
  }
  function markup({id,mode='key',lang='ja'}) {
    const full=mode==='key';
    return `<div class="learning-motion" data-learning-motion="${id}" data-motion-mode="${mode}"><p class="motion-hint">${tr(lang,full?'鍵を横へドラッグして挿入。正面図を円に沿ってドラッグすると回せます。':'正面図を円に沿ってドラッグして、遊びから接触への変化を確かめましょう。',full?'Drag the key sideways to insert it. Drag around the front view to turn.':'Drag around the centre of the front view to see the key turn freely, then contact the disc.')}</p>${controls(id,lang,full,full?155:90)}<p class="motion-status" role="status" data-motion-status></p><div class="motion-scene-grid">${full?`<figure><h3>${tr(lang,'横から：挿入','Side view: insertion')}</h3><div data-side-host class="motion-side-scroll" tabindex="0" role="region" aria-label="${tr(lang,'挿入図。狭い画面では横スクロールできます','Insertion diagram. Scroll horizontally on narrow screens')}"></div><p class="small motion-scroll-hint">${tr(lang,'狭い画面では図の余白を横へスワイプして見渡せます。鍵を動かすときは鍵そのものをドラッグします。','On narrow screens, swipe the empty space to view the whole diagram. Drag the key itself to insert it.')}</p><figcaption class="small">${tr(lang,'導入と同じ基本形の鍵です。上の番号は切削位置、下は対応するディスクです。透明な筒は位置関係を示す模式表示です。','This key uses the same basic shape as the one in the introduction. The upper numbers mark the cuts; the lower numbers identify the corresponding discs. The transparent plug shows their layout schematically.')}</figcaption></figure>`:''}<figure><h3 class="motion-front-heading">${tr(lang,'正面：3番のディスク','Front view: disc 3')}</h3><div data-front-host></div><figcaption class="small">${tr(lang,full?'青：鍵／金：ディスク／緑：サイドバー／点線：シアライン':'青：鍵／金：ディスク／橙：接触位置',full?'Blue: key / Gold: disc / Green: sidebar / Dashed: shear line':'Blue: key / Gold: disc / Orange: contact')}</figcaption><p class="small motion-omission">${tr(lang,'導入のディスクと同じ仕組みです。回転範囲を制限する③外周の突起は、この動作図では省略しています。中央孔とゲートに注目してください。','This is the same mechanism as in the introduction. The outer stop (③), which limits disc rotation, is omitted here so you can focus on the central opening and gate.')}</p></figure></div>${full?`<div data-stack-host></div>`:''}<p class="small motion-play-hint">${tr(lang,'再生は今の位置から。図・スライダーに触れると停止します。','Playback starts from the current position. Interacting with a diagram or slider pauses it.')}</p>${full?`<p class="small">${tr(lang,'バーの退避と内筒回転は、順序を見せる模式動作です。棒を外へ戻す機構は省略しているため、復帰は「最初へ」で教材をリセットします。','Sidebar retraction and plug rotation illustrate their sequence. The return mechanism is omitted; Reset restores the teaching model.')}</p>`:''}</div>`;
  }
  function mount(root,{lang='ja',key='B',onStateChange}={}) {
    const id=root.dataset.learningMotion,full=root.dataset.motionMode==='key';
    if(!states.has(id) || states.get(id).key!==(full?key:'B')){states.set(id,M.initial(full?key:'B',!full));pendingModes.delete(id);}
    let s=states.get(id),playing=false,disposed=false,raf=0,last=0,mode=pendingModes.get(id)||'',drag=null,notice='';
    const clean=[], $=sel=>root.querySelector(sel), t=(ja,en)=>tr(lang,ja,en);
    const listen=(target,type,fn)=>{target.addEventListener(type,fn);clean.push(()=>target.removeEventListener(type,fn));};
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const play=$('[data-motion-play]'),reset=$('[data-motion-reset]'),range=$('[data-turn-range]'),ins=$('[data-insert-range]');
    function phase(){
      if(s.x<1)return t('鍵を奥まで挿入すると回せます。','Insert fully before turning.');
      if(s.bar>0 && s.plug===0)return s.bar<1?t('回す力で、棒がゲートへ退いています。','Turning force retracts the sidebar into the gates.'):t('棒が境界から退きました。内筒を回せます。','The sidebar has cleared the shear line. The plug can turn.');
      if(s.plug>0)return t(`内筒が${Math.round(s.plug)}°回っています。`,`The plug has turned ${Math.round(s.plug)}°.`);
      if(full && M.aligned(s))return t('5枚とも整列。続けて回すと棒が退きます。','All five gates align. Turn further to retract the sidebar.');
      if(full && s.theta===90)return t('3番のゲートがずれているため、棒は退けません。','Gate 3 is misaligned, so the sidebar cannot retract.');
      if(s.theta===0)return t('鍵とディスクは初期位置です。戻し側は孔の縁に接し、開く側には遊びがあります。','The key and discs are at their starting angles. The face used to turn the disc back touches the edge of the opening. In the opening direction, the key can turn freely before making contact.');
      if(s.theta>0 && Math.abs(s.theta-s.delta[2])<1e-6)return t('戻し側の面が孔の縁を押し、ディスクを戻します。','The return face pushes the edge of the opening to turn the disc back.');
      if(s.theta-s.delta[2]<M.KEYS[s.key][2]-1e-6)return t('鍵だけが回る区間です。ディスク3には回転が伝わっていません。','The key is turning freely while disc 3 stays still.');
      return t('削った面が孔の縁を押し、ディスクも回ります。','The cut face pushes the edge of the opening and turns the disc.');
    }
    function draw(){
      if(disposed)return;
      const selection=drag?.surface;
      // Keep pointer-capturing SVG nodes stable while updating their contents.
      function update(host,html){const h=$(host);if(!h)return;const old=h.firstElementChild;if(old){const tmp=document.createElement('div');tmp.innerHTML=html;old.innerHTML=tmp.firstElementChild.innerHTML;old.setAttribute('aria-valuenow',tmp.firstElementChild.getAttribute('aria-valuenow'));}else h.innerHTML=html;}
      update('[data-front-host]',front(s,2,full));
      if(full){update('[data-side-host]',side(s,lang));$('[data-stack-host]').innerHTML=stack(s,lang);ins.value=Math.round(s.x*100);$('[data-insert-value]').textContent=Math.round(s.x*100)+'%';}
      const frontNode=$('[data-motion-turn]');frontNode.setAttribute('aria-label',t('正面図を回す','Turn the key in the front view'));
      frontNode.setAttribute('aria-valuetext',phase());
      frontNode.setAttribute('aria-valuemax',full?'155':'90');
      const sideNode=$('[data-motion-insert]');if(sideNode)sideNode.setAttribute('aria-label',t('鍵を水平に挿入','Insert the key horizontally'));
      range.value=M.value(s);range.setAttribute('aria-valuetext',phase());
      $('[data-turn-value]').textContent=s.bar? t(`退避${Math.round(s.bar*100)}% · 内筒${Math.round(s.plug)}°`,`Sidebar ${Math.round(s.bar*100)}% retracted · Plug ${Math.round(s.plug)}°`):`${Math.round(s.theta)}°`;
      play.textContent=playing?t('一時停止','Pause'):full && M.aligned(s) && !s.bar?t('内筒を回す','Turn the plug'):full && s.plug===45?t('内筒を戻す','Return the plug'):s.theta===90 && !M.aligned(s)?t('もう一度再生','Replay'):!full && s.theta===90?t('もう一度再生','Replay'):t('再生','Play');
      play.setAttribute('aria-pressed',String(playing));
      $('[data-motion-status]').textContent=notice||phase();
      root.dataset.playing=String(playing);root.dataset.motionState=JSON.stringify(M.snapshot(s));
      if(selection)selection.classList.add('is-dragging');
      if(typeof onStateChange==='function')onStateChange(M.snapshot(s));
    }
    // A paused operation keeps its direction across tabs and shell remounts.
    function setMode(next){mode=next;if(next)pendingModes.set(id,next);else pendingModes.delete(id);}
    function pause(){playing=false;if(raf)cancelAnimationFrame(raf);raf=0;last=0;}
    function cancelDrag(){if(!drag)return;const d=drag;drag=null;d.surface.classList.remove('is-dragging');if(d.surface.hasPointerCapture(d.id))d.surface.releasePointerCapture(d.id);}
    function rotate(v){
      const oldBar=s.bar,oldValue=M.value(s);M.action(s,Math.min(v,full?155:90));
      if(M.value(s)!==oldValue)setMode('');
      notice=oldBar>0 && v<90+20*oldBar?t('棒を外へ戻す機構は省略しています。「最初へ」でリセットできます。','The mechanism that moves the sidebar back out is omitted. Use Reset to restore the model.'):'';
    }
    function insert(v){const old=s.x;M.insertion(s,v);if(s.x!==old)setMode('');}
    function resetState(){pause();cancelDrag();setMode('');s=M.initial(full?key:'B',!full);states.set(id,s);notice='';draw();}
    function finishMode(){
      if(mode==='prepare'){M.insertion(s,1);M.turn(s,90);}
      if(mode==='open')M.action(s,155);
      if(mode==='return')M.action(s,110);
      setMode('');pause();draw();
    }
    function tick(time){
      if(!playing || disposed)return;
      const dt=Math.min((time-last)/1000||0,.05);last=time;
      if(mode==='prepare'){
        if(s.x<1)M.insertion(s,s.x+dt*.6);else M.turn(s,Math.min(90,s.theta+dt*24));
        if(s.theta===90){finishMode();return;}
      }else if(mode==='open'){
        M.action(s,M.value(s)+dt*15);if(s.plug===45){finishMode();return;}
      }else if(mode==='return'){
        M.action(s,Math.max(110,M.value(s)-dt*22));if(s.plug===0){finishMode();notice=t('内筒は原点です。棒の復帰は「最初へ」でリセットします。','The plug is at its starting angle. Use Reset to restore the sidebar.');draw();return;}
      }
      draw();raf=requestAnimationFrame(tick);
    }
    listen(play,'click',()=>{
      if(playing){pause();draw();return;}
      cancelDrag();notice='';
      if(!mode){
        if(full && s.plug===45)setMode('return');
        else if(full && M.aligned(s))setMode('open');
        else if(s.theta===90){resetState();setMode('prepare');}
        else setMode('prepare');
      }
      if(reduced.matches){finishMode();return;}
      playing=true;last=0;draw();raf=requestAnimationFrame(tick);
    });
    listen(reset,'click',resetState);
    listen(range,'pointerdown',()=>{pause();draw();});
    listen(range,'input',()=>{pause();cancelDrag();rotate(Number(range.value));draw();});
    if(ins){listen(ins,'pointerdown',()=>{pause();draw();});listen(ins,'input',()=>{pause();cancelDrag();const old=s.x;insert(Number(ins.value)/100);notice=s.x===old && s.theta>0?t('鍵の角度を0°へ戻してから抜きます。','Return the key to 0° before withdrawing it.'):'';draw();});}
    draw();
    for(const surface of root.querySelectorAll('.motion-drag')){
      const isInsert=surface.hasAttribute('data-motion-insert');
      listen(surface,'pointerdown',e=>{
        // Empty space remains available for native scrolling on narrow screens.
        if(isInsert && !e.target.closest('[data-moving-key]'))return;
        if(drag || e.button>0)return;e.preventDefault();pause();notice='';surface.focus({preventScroll:true});
        const r=surface.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height*165/340;
        drag={id:e.pointerId,surface,insert:isInsert,start:e.clientX,x:s.x,angle:Math.atan2(e.clientY-cy,e.clientX-cx),value:M.value(s),cx,cy};
        surface.setPointerCapture(e.pointerId);draw();
      });
      listen(surface,'pointermove',e=>{
        if(!drag || drag.id!==e.pointerId)return;e.preventDefault();
        if(isInsert){const scale=surface.getBoundingClientRect().width/SIDE.width;insert(drag.x+(e.clientX-drag.start)/(SIDE.travel*scale));notice=s.theta>0?t('鍵の角度を0°へ戻してから抜きます。','Return the key to 0° before withdrawing it.'):'';}
        // Resynchronise with the model: a blocked turn must not leave a dead zone.
        else {const angle=Math.atan2(e.clientY-drag.cy,e.clientX-drag.cx);let d=(angle-drag.angle)*180/Math.PI;if(d>180)d-=360;if(d<-180)d+=360;drag.value=M.clamp(drag.value+d,0,full?155:90);drag.angle=angle;rotate(drag.value);drag.value=M.value(s);}
        draw();
      });
      const end=e=>{if(drag?.id===e.pointerId){cancelDrag();draw();}};
      listen(surface,'pointerup',end);listen(surface,'pointercancel',end);listen(surface,'lostpointercapture',end);
      listen(surface,'keydown',e=>{
        if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
        e.preventDefault();pause();cancelDrag();notice='';
        const step=e.key==='ArrowLeft'||e.key==='ArrowDown'?-1:1;
        if(isInsert)insert(e.key==='Home'?0:e.key==='End'?1:s.x+step*.05);
        else rotate(e.key==='Home'?0:e.key==='End'?(full?155:90):M.value(s)+step*(e.shiftKey?10:1));
        draw();
      });
    }
    listen(document,'visibilitychange',()=>{if(document.hidden){pause();cancelDrag();draw();}});
    listen(global,'blur',()=>{pause();cancelDrag();draw();});
    listen(reduced,'change',()=>{if(reduced.matches){pause();draw();}});
    return {pause(){pause();cancelDrag();draw();},dispose(){pause();cancelDrag();disposed=true;clean.forEach(fn=>fn());},getState(){return M.snapshot(s);}};
  }
  global.LearningMotion={markup,mount};
})(globalThis);
