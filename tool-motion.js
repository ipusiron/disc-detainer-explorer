/* Tool lesson using the same disc as the key lesson. The straight T-shaped tip
 * is an educational geometry, not a reproduction of a commercial tip.
 * The front view shows its offset crossbar only, already within disc 3.
 * Depth affects the separate tool view; passage through a stack is omitted. */
(function (global) {
  'use strict';
  const D = global.DiscGeometry || (typeof require==='function' ? require('./disc-geometry.js') : null);
  const DEG = Math.PI / 180;
  const G = Object.freeze({holeRadius:D.holeRadius,contactRadius:41,contactAngle:20,
    tipHalfWidth:41*Math.cos(20*DEG),tipNear:41*Math.sin(20*DEG),tipThickness:10,gate:-54,maxAngle:90});
  const CONTACT = G.contactAngle;
  const rotatePoint = ([x,y],angle) => [x*Math.cos(angle*DEG)-y*Math.sin(angle*DEG),x*Math.sin(angle*DEG)+y*Math.cos(angle*DEG)];
  const clamp = (v,lo,hi) => Math.max(lo,Math.min(hi,v));
  const finite = (v,fallback=0) => Number.isFinite(Number(v)) ? Number(v) : fallback;
  const initial = () => ({depth:0.35,angle:0,discAngle:0});
  function turn(previous, angle) {
    const next=clamp(finite(angle,previous.angle),0,G.maxAngle);
    // A rate-independent play constraint. Reversing the pick first consumes
    // the aperture clearance; it does not reverse the previous animation.
    const disc=clamp(finite(previous.discAngle),next-CONTACT,next+CONTACT);
    return {depth:clamp(finite(previous.depth,0.35),0,1),angle:next,discAngle:disc};
  }
  function slide(previous, depth) {return {...previous,depth:clamp(finite(depth,previous.depth),0,1)};}
  function tipPoints(angle=0) {
    const a=G.tipHalfWidth,near=G.tipNear,far=near+G.tipThickness;
    return [[-a,-far],[a,-far],[a,-near],[-a,-near]].map(p=>rotatePoint(p,angle));
  }
  const tipPath=()=>D.path(tipPoints().map(p=>p.map(v=>Number(v.toFixed(3)))));
  function contactPoint(angle,discAngle) {
    const relative=angle-discAngle;
    if(Math.abs(Math.abs(relative)-CONTACT)>1e-6)return null;
    return rotatePoint([relative>=0?G.tipHalfWidth:-G.tipHalfWidth,-G.tipNear],angle);
  }
  function projectedHead(angle) {
    const scale=20/G.tipHalfWidth;
    const shape=tipPoints(angle).map(([x,z])=>[x*scale,z*scale]);
    const face=(pts,i)=>({i,z:pts.reduce((s,p)=>s+p[2],0)/pts.length,points:pts.map(p=>p.slice(0,2))});
    const layer=y=>shape.map(([x,z])=>[180+x,46+y+z*.35,z]);
    const top=layer(-5),bottom=layer(5),faces=[face(top,2),face(bottom,3)];
    for(let i=0;i<shape.length;i++){const j=(i+1)%shape.length;faces.push(face([top[i],top[j],bottom[j],bottom[i]],i%2?4:1));}
    // The neck joins the crossbar behind this contact plane. The front view
    // intentionally omits it rather than drawing a shaft through disc metal.
    const [nx,nz]=rotatePoint([0,-G.tipNear-G.tipThickness/2],angle);
    const ax=180+nx*scale,ay=51+nz*scale*.35;
    faces.push({i:3,z:-100,points:[[176,60],[184,60],[ax+4,ay],[ax-4,ay]]});
    return faces.sort((a,b)=>a.z-b.z);
  }
  const DISC=D.contour(G.gate);
  const model=Object.freeze({geometry:G,contactAngle:CONTACT,initial,turn,slide,tipPoints,tipPath,contactPoint,projectedHead,discPath:DISC,holePath:D.holePath});
  if(typeof module==='object'&&module.exports){module.exports=model;return;}

  let saved=initial(), activeCleanup=null;
  // This explanatory sequence is separate from the pick-contact model.
  // Its stages show causality, not force magnitude or a physical simulation.
  const tensionSaved={stage:0,aligned:false};
  const tensionWords={
    ja:{title:'テンションの力はどこへ伝わる？',intro:'青い外側の働きだけを、3段階の模式図で見ます。橙色のピックとは別の役割です。',play:'力の流れを見る',pause:'一時停止',replay:'もう一度見る',result:'結果を見る',progress:'説明の段階',compare:'比較：全ゲートをそろえた例',ready:'1枚だけゲートがずれた例です。再生すると、回す力が伝わる順に図を強調します。',readyAligned:'全ゲートをそろえた例です。再生すると、同じ回す力での結果を見られます。',steps:['青い外側から内筒へ','溝の斜面がバーを押す','ゲートが逃げ場所になる'],captions:['青い握り・本体・短筒から、内筒を回そうとする力が伝わります。','内筒が回ろうとすると、外筒の溝の斜面がサイドバーをディスク側へ押します。','1枚でもずれていると、その外周がバーを支えます。バーが退避できず、内筒は回れません。'],open:'全ゲートがそろうと、バーがその溝へ退避できます。外筒との引っ掛かりが外れ、内筒が回れる状態になります。',handle:'青い握りと短筒',plug:'内筒へトルク',wall:'外筒溝の斜面',bar:'サイドバー',inside:'ディスク側',gates:'5枚のゲートを横から見る',blocked:'3番で止まる',clear:'全5枚へ退避できる',scope:'説明のため部品と移動量を単純化しています。チェックは比較用の配置変更で、テンションだけでゲートがそろう動きではありません。力の強さ・摩擦は計算していません。',still:'回す力があっても、回れないことがあります。',contactView:'外筒溝とバーの接点を拡大しています。ディスクは左側にあり、この図では省略しています。',gateView:'丸いディスク5枚の外周の一部分を、横から拡大した模式図です。点線はゲートの空間。ずれた3番では、ゲートが別の向きにあります。',reference:'参考：EP0528513A1 図2'},
    en:{title:'Where does tension go?',intro:'Follow the blue outer assembly in three schematic stages. Its job is separate from the orange pick.',play:'Follow the force',pause:'Pause',replay:'Replay',result:'Show result',progress:'Explanation stage',compare:'Compare: all gates aligned',ready:'One gate is out of line. Play to highlight the path of the turning force in sequence.',readyAligned:'All gates are aligned. Play to see the result with the same turning force.',steps:['Outer assembly to plug','Groove slope presses the bar','Gates provide room'],captions:['The blue handles, body and sleeve transmit torque that tries to turn the plug.','As the plug tries to turn, the sloped housing groove presses the sidebar towards the discs.','One misaligned disc supports the bar at its rim. The bar cannot retract, so the plug cannot turn.'],open:'When all gates align, the bar can retract into their channel. It clears the housing, allowing the plug to turn.',handle:'Blue handles and sleeve',plug:'Torque to the plug',wall:'Housing groove slope',bar:'Sidebar',inside:'Towards the discs',gates:'Five disc rims, side view',blocked:'Blocked at disc 3',clear:'Room across all five',scope:'Parts and travel are simplified. The checkbox changes the example layout; tension alone does not align the gates. Force magnitude and friction are not calculated.',still:'Turning force does not always produce rotation.',contactView:'Close-up of the housing groove and sidebar contact. The discs lie to the left and are omitted.',gateView:'An enlarged side view of a small part of five round disc rims. Dashed outlines mark gate space. In the misaligned example, disc 3 has its gate facing elsewhere.',reference:'Source: EP0528513A1, Fig. 2'}
  };
  function tensionMarkup(lang){
    const w=tensionWords[lang]||tensionWords.ja;
    return `<details class="tool-tension" data-tension><summary>${w.title}</summary><div class="tool-tension-content"><p>${w.intro}</p>
      <label class="tool-tension-compare"><input type="checkbox" data-tension-aligned${tensionSaved.aligned?' checked':''}><span>${w.compare}</span></label>
      <div class="tool-motion-controls"><button type="button" data-tension-play>${w.play}</button></div>
      <label class="tool-tension-progress">${w.progress}<output data-tension-output></output><input type="range" min="0" max="3" step="1" value="${tensionSaved.stage}" aria-label="${w.progress}" data-tension-stage></label>
      <p class="tool-tension-status" data-tension-status role="status" aria-live="polite"></p>
      <ol class="tool-tension-flow">
        <li data-tension-step="1"><h4>1. ${w.steps[0]}</h4><svg viewBox="0 0 240 190" width="240" height="190" aria-hidden="true" focusable="false"><rect width="240" height="190" fill="#fff"/><g fill="#287fb6" stroke="#15547c" stroke-width="2"><rect x="109" y="47" width="22" height="57" rx="3"/><rect x="53" y="102" width="134" height="19" rx="5"/><rect x="101" y="96" width="38" height="42" rx="5"/></g><g data-tension-torque><path d="M74 68A54 54 0 0 1 164 45L170 51" fill="none" stroke="#15547c" stroke-width="4"/><polygon points="165,56 175,46 180,61" fill="#15547c"/></g><text x="120" y="164" text-anchor="middle" font-size="15" fill="#17343d">${w.handle}</text><text x="120" y="26" text-anchor="middle" font-size="15" fill="#17343d">${w.plug}</text></svg><p>${w.captions[0]}</p></li>
        <li data-tension-step="2"><h4>2. ${w.steps[1]}</h4><svg viewBox="0 0 240 190" width="240" height="190" aria-hidden="true" focusable="false"><rect width="240" height="190" fill="#fff"/><path d="M30 43H210V111H183L153 80H30Z" fill="#d5dfe3" stroke="#657e89" stroke-width="2"/><text x="120" y="66" text-anchor="middle" font-size="15" fill="#17343d">${w.wall}</text><g data-tension-wall-bar><rect x="117.5" y="90" width="48" height="22" rx="5" fill="#168579" stroke="#075b53" stroke-width="2"/><text x="141.5" y="135" text-anchor="middle" font-size="15" fill="#17343d">${w.bar}</text></g><circle cx="164" cy="91.5" r="3.5" fill="#17343d" stroke="#fff" stroke-width="1"/><g data-tension-inward><path d="M165 147H99" fill="none" stroke="#075b53" stroke-width="4"/><polygon points="99,140 99,154 86,147" fill="#075b53"/></g><text x="120" y="177" text-anchor="middle" font-size="15" fill="#17343d">${w.inside}</text></svg><p>${w.captions[1]}</p><p class="tool-motion-note">${w.contactView}</p></li>
        <li data-tension-step="3"><h4>3. ${w.steps[2]}</h4><svg viewBox="0 0 240 190" width="240" height="190" aria-hidden="true" focusable="false"><rect width="240" height="190" fill="#fff"/><text x="120" y="23" text-anchor="middle" font-size="14" fill="#17343d">${w.gates}</text><g data-tension-gates></g><rect data-tension-gate-bar x="22" y="44" width="196" height="13" rx="4" fill="#168579" stroke="#075b53" stroke-width="2"/><text data-tension-gate-result x="120" y="170" text-anchor="middle" font-size="15" fill="#17343d"></text></svg><p data-tension-result-caption></p><p class="tool-motion-note">${w.gateView}</p></li>
      </ol><p class="tool-motion-note">${w.still}</p><p class="tool-motion-note">${w.scope}</p><p class="tool-motion-note"><a href="https://patents.google.com/patent/EP0528513A1/fr" target="_blank" rel="noopener noreferrer">${w.reference}</a></p></div></details>`;
  }
  const words={
    ja:{title:'工具の2つの動きを試す',hint:'左の工具を上下にドラッグすると前後へ、左右にドラッグすると回転します。右の正面図は先端を回して操作できます。',mobileHint:'工具は上下ドラッグで前後、左右ドラッグで回転。正面図でも先端を回せます。',
      outer:'青い外側：テンション担当',inner:'橙色の内側：ピック担当',body:'工具単体を動かす',front:'正面：合鍵と同じ3番のディスク',
      bodyHelp:'上下ドラッグまたは上下矢印で前後移動。左右ドラッグまたは左右矢印で回転。Homeで最初へ。',frontHelp:'中心の周りにドラッグ、または左右矢印で先端を回す。Homeで最初へ。',
      play:'再生',pause:'一時停止',replay:'もう一度',result:'結果を見る',reset:'最初へ',keyboard:'スライダーで動かす',depth:'内側を前後に動かす',angle:'内側を回す',
      near:'手前',far:'奥',bodyCaption:'青い横の握りと短筒はテンション用。下の橙色つまみはピック操作用です。ここでは青を固定表示し、橙の動きを観察します。',
      scope:'金色のディスクと半円孔は、合鍵の図と同じです。橙は孔内にあるT字先端の横棒、赤点は接触位置。軸はこの断面から省き、前後移動は工具単体の図で確認します。',
      ready:'合鍵の代わりに、工具の先端で同じディスクを回してみましょう。',moving:'内側のつまみ・軸・先端が、一緒に前後へ動きます。',free:'先端が孔の縁に触れるまでは、ディスクは回りません。',contact:'先端の端が半円孔の直線の縁を押し、ディスクと外周ゲートが一緒に回ります。',returning:'逆向きでは遊びを経て、先端の反対の端が直線の縁を押します。',
      shapeNote:'T字の横棒を孔の片側へ寄せた教材用の形です。重なった孔を通す経路や実物への適合は再現していません。',
      reduced:'動きを減らす設定では、再生の途中を省いて結果を表示します。',resetNote:'「最初へ」は教材の状態を戻す操作です。実物の復帰動作ではありません。'},
    en:{title:'Try the tool’s two motions',hint:'Drag the tool vertically to slide, or horizontally to turn. In the front view, drag around the centre to turn the tip.',mobileHint:'Drag the tool vertically to slide, or horizontally to turn. You can also turn the tip in the front view.',
      outer:'Blue outer assembly: tension',inner:'Orange inner assembly: picking',body:'Move the tool on its own',front:'Front view: the same disc 3 as in the key tab',
      bodyHelp:'Drag vertically or use Up/Down to slide. Drag horizontally or use Left/Right to turn. Home resets the lesson.',frontHelp:'Drag around the centre or use Left/Right to turn the tip. Home resets the lesson.',
      play:'Play',pause:'Pause',replay:'Replay',result:'Show result',reset:'Reset',keyboard:'Use sliders',depth:'Slide the inner assembly',angle:'Turn the inner assembly',
      near:'Near',far:'Far',bodyCaption:'The blue cross-handles and sleeve apply tension; the orange knob below controls the pick. This view holds blue still so you can observe orange moving.',
      scope:'The gold disc and semicircular opening match the key view. Orange shows the T-tip’s crossbar inside the opening; a red dot marks contact. The shaft is omitted at this section. Sliding is shown separately in the tool view.',
      ready:'Try turning the same disc with the tool tip instead of the key.',moving:'The inner knob, shaft and tip slide together.',free:'The disc stays still until the tip touches an edge of the opening.',contact:'One end of the tip pushes the straight edge of the semicircular opening. The disc and its rim gate turn together.',returning:'When turned back, the tip moves through the free play before its other end pushes the straight edge.',
      shapeNote:'This teaching T-tip offsets its crossbar into one side of the opening. Passage through a disc stack and compatibility with a real lock are not simulated.',
      reduced:'With reduced motion, playback skips directly to the result.',resetNote:'Reset restores the teaching model; it does not demonstrate a real lock’s return mechanism.'}
  };
  function toolSVG(){
    const grips=[35,252].map(x=>`<rect x="${x}" y="248" width="73" height="40" rx="9" fill="#287fb6" stroke="#15547c" stroke-width="2"/>${[13,22,31,40,49,58].map(d=>`<path d="M${x+d} 254V282" stroke="#15547c" stroke-width="1.6"/>`).join('')}`).join('');
    const knobLines=[372,385,398,411,424].map(y=>`<path d="M154 ${y}H206" stroke="#89470f" stroke-width="1.5"/>`).join('');
    return `<svg viewBox="0 0 360 480" width="360" height="480" aria-hidden="true" focusable="false" class="tool-motion-body-svg"><rect width="360" height="480" fill="#fff"/>
      <g data-tool-outer><rect x="76" y="260" width="208" height="15" rx="4" fill="#287fb6" stroke="#15547c" stroke-width="2"/>${grips}</g>
      <g data-tool-inner><rect x="176" y="49" width="8" height="317" rx="1" fill="#df842b" stroke="#89470f" stroke-width="1.6"/><g data-tool-head></g><rect x="166" y="323" width="28" height="36" rx="2" fill="#df842b" stroke="#89470f" stroke-width="2"/><path d="M155 355H205L213 363V432L205 442H155L147 432V363Z" fill="#df842b" stroke="#89470f" stroke-width="2"/>${knobLines}<path data-tool-knob-mark d="M180 365V432" stroke="#fff2dd" stroke-width="3"/></g>
      <g data-tool-cover><path d="M139 228H221Q227 228 227 235V279Q225 287 212 305L201 323H159L148 305Q135 287 133 279V235Q133 228 139 228Z" fill="#287fb6" stroke="#15547c" stroke-width="2.2"/><path d="M160 173Q160 169 164 169H171V194Q180 204 189 194V169H196Q200 169 200 173V230H160Z" fill="#287fb6" stroke="#15547c" stroke-width="2.2"/><path d="M144 237V278M163 207V225" stroke="#bcdfee" stroke-width="1.4"/></g></svg>`;
  }
  function frontSVG(){return `<svg viewBox="0 0 360 330" width="360" height="330" aria-hidden="true" focusable="false" class="tool-motion-front-svg"><rect width="360" height="330" fill="#fff"/><g transform="translate(180 165)"><g data-tool-disc><path data-disc-outline d="${DISC}" fill="#e6bf69" stroke="#886523" stroke-width="2"/><path data-disc-hole d="${D.holePath}" fill="#fff" stroke="#886523" stroke-width="1.6"/></g><g data-tool-front-head><path d="${tipPath()}" fill="#df842b" stroke="#89470f" stroke-width="1.5"/></g><g data-tool-contacts></g><circle r="2.5" fill="#17343d"/></g><text x="180" y="316" font-size="22" text-anchor="middle" fill="#17343d">3</text></svg>`;}
  function markup({lang='ja'}={}){
    const w=words[lang]||words.ja;
    return `<section class="tool-motion" data-tool-motion><h3>${w.title}</h3><p class="tool-motion-hint">${w.mobileHint}</p>
      <div class="tool-motion-controls"><button type="button" data-tool-action="play">${w.play}</button><button type="button" data-tool-action="reset">${w.reset}</button></div>
      <p class="tool-motion-status" data-tool-status role="status" aria-live="polite">${w.ready}</p>
      <ul class="tool-motion-legend"><li><span class="tool-motion-outer-swatch" aria-hidden="true"></span>${w.outer}</li><li><span class="tool-motion-inner-swatch" aria-hidden="true"></span>${w.inner}</li></ul>
      <div class="tool-motion-views"><figure><h4>${w.body}</h4><div class="tool-motion-drag" data-tool-drag="body" tabindex="0" role="group" aria-label="${w.bodyHelp}">${toolSVG()}</div><figcaption>${w.bodyCaption}</figcaption></figure><figure><h4>${w.front}</h4><div class="tool-motion-drag" data-tool-drag="contact" tabindex="0" role="group" aria-label="${w.frontHelp}">${frontSVG()}</div><figcaption>${w.scope}</figcaption></figure></div>
      <details class="tool-motion-sliders"><summary>${w.keyboard}</summary><div class="tool-motion-range-fields"><label for="tool-motion-depth">${w.depth}<output data-tool-depth-output></output><input type="range" min="0" max="100" step="1" value="35" id="tool-motion-depth" data-tool-range="depth"><span class="tool-motion-range-ends"><span>${w.near}</span><span>${w.far}</span></span></label><label for="tool-motion-angle">${w.angle}<output data-tool-angle-output></output><input type="range" min="0" max="90" step="1" value="0" id="tool-motion-angle" data-tool-range="angle"></label></div></details>
      <p class="tool-motion-note">${w.shapeNote}</p><p class="tool-motion-note" data-tool-reduced hidden>${w.reduced}</p><p class="tool-motion-note">${w.resetNote}</p>${tensionMarkup(lang)}</section>`;
  }
  function mount(root,{lang='ja',onStateChange}={}){
    if(activeCleanup)activeCleanup();
    const el=root?.matches?.('[data-tool-motion]')?root:root?.querySelector?.('[data-tool-motion]');
    if(!el)return ()=>{};
    const w=words[lang]||words.ja,q=s=>el.querySelector(s),listeners=[];
    const reduced=global.matchMedia('(prefers-reduced-motion: reduce)');
    let disposed=false,playing=false,raf=0,plan=null,drag=null,lastMessage='';
    const play=q('[data-tool-action="play"]'),reset=q('[data-tool-action="reset"]');
    const depthRange=q('[data-tool-range="depth"]'),angleRange=q('[data-tool-range="angle"]');
    function on(target,type,fn,options){target.addEventListener(type,fn,options);listeners.push(()=>target.removeEventListener(type,fn,options));}
    const tw=tensionWords[lang]||tensionWords.ja,tension=q('[data-tension]'),tensionPlay=q('[data-tension-play]'),tensionRange=q('[data-tension-stage]');
    let tensionPlaying=false,tensionRaf=0,tensionStart=0,tensionFrom=0,lastTensionMessage='';
    function paintTension(){
      if(disposed)return;
      const s=tensionSaved.stage,aligned=tensionSaved.aligned;
      tension.dataset.stage=String(s);tension.dataset.playing=String(tensionPlaying);tension.dataset.aligned=String(aligned);
      for(const card of el.querySelectorAll('[data-tension-step]')){
        const active=Number(card.dataset.tensionStep)===s;
        card.classList.toggle('tool-tension-current',active);
        if(active)card.setAttribute('aria-current','step');else card.removeAttribute('aria-current');
      }
      tensionPlay.textContent=reduced.matches?tw.result:tensionPlaying?tw.pause:s===3?tw.replay:tw.play;
      tensionPlay.setAttribute('aria-pressed',String(tensionPlaying));
      tensionRange.value=String(s);q('[data-tension-output]').textContent=`${s} / 3`;
      tensionRange.setAttribute('aria-valuetext',s===0?(aligned?tw.readyAligned:tw.ready):`${s}. ${tw.steps[s-1]}`);
      q('[data-tension-torque]').setAttribute('opacity',s>=1?'1':'.25');
      q('[data-tension-inward]').setAttribute('opacity',s>=2?'1':'.25');
      q('[data-tension-gates]').innerHTML=Array.from({length:5},(_,i)=>{
        const x=30+i*39,notch=aligned||i!==2;
        return `${notch?`<path d="M${x} 96V68H${x+24}V96" fill="none" stroke="#886523" stroke-width="1.5" stroke-dasharray="3 3"/>`:''}<path d="M${x} ${notch?96:68}H${x+24}V124H${x}Z" fill="#e6bf69" stroke="#886523" stroke-width="2"/><text x="${x+12}" y="145" text-anchor="middle" font-size="15" fill="#17343d">${i+1}</text>`;
      }).join('');
      q('[data-tension-gate-bar]').setAttribute('y',s===3?(aligned?'80':'55'):'44');
      q('[data-tension-gate-result]').textContent=s===3?(aligned?tw.clear:tw.blocked):'';
      q('[data-tension-result-caption]').textContent=aligned?tw.open:tw.captions[2];
      const message=s===0?(aligned?tw.readyAligned:tw.ready):s===3?(aligned?tw.open:tw.captions[2]):tw.captions[s-1];
      if(message!==lastTensionMessage){q('[data-tension-status]').textContent=message;lastTensionMessage=message;}
    }
    function pauseTension(){tensionPlaying=false;if(tensionRaf)global.cancelAnimationFrame(tensionRaf);tensionRaf=0;paintTension();}
    function tensionFrame(now){
      tensionRaf=0;if(disposed||!tensionPlaying)return;
      const next=Math.min(3,tensionFrom+Math.floor((now-tensionStart)/1700));
      if(next!==tensionSaved.stage){tensionSaved.stage=next;paintTension();}
      if(next===3){pauseTension();return;}
      tensionRaf=global.requestAnimationFrame(tensionFrame);
    }
    on(tensionPlay,'click',()=>{
      if(tensionPlaying){pauseTension();return;}
      releaseDrag();pause();
      if(reduced.matches){tensionSaved.stage=3;paintTension();return;}
      if(tensionSaved.stage===3)tensionSaved.stage=0;
      tensionSaved.stage=Math.max(1,tensionSaved.stage);tensionFrom=tensionSaved.stage;
      tensionStart=global.performance.now();tensionPlaying=true;paintTension();tensionRaf=global.requestAnimationFrame(tensionFrame);
    });
    on(tensionRange,'input',()=>{const stage=Number(tensionRange.value);releaseDrag();pause();tensionSaved.stage=stage;paintTension();});
    on(q('[data-tension-aligned]'),'change',event=>{releaseDrag();pause();tensionSaved.aligned=event.target.checked;paintTension();});
    on(tension,'toggle',()=>{if(!tension.open)pauseTension();});
    function emit(){if(typeof onStateChange==='function')onStateChange({...saved,playing});}
    function status(message){if(message!==lastMessage){q('[data-tool-status]').textContent=message;lastMessage=message;}}
    function contactStatus(){const relative=saved.angle-saved.discAngle;return Math.abs(Math.abs(relative)-CONTACT)<1e-6?(relative>=0?w.contact:w.returning):w.free;}
    function atEnd(){return saved.depth===1 && saved.angle===90;}
    function paint(message){
      if(disposed)return;
      el.dataset.depth=saved.depth.toFixed(5);el.dataset.angle=saved.angle.toFixed(5);el.dataset.discAngle=saved.discAngle.toFixed(5);el.dataset.playing=String(playing);
      q('[data-tool-inner]').setAttribute('transform',`translate(0 ${(0.5-saved.depth)*48})`);
      q('[data-tool-head]').innerHTML=projectedHead(saved.angle).map(f=>`<polygon points="${f.points.map(p=>p.join(',')).join(' ')}" fill="${['#c86d18','#df842b','#f5b86f','#b25a13','#df842b','#e99b4b'][f.i]}" stroke="#89470f" stroke-width="1.1"/>`).join('');
      const mark=180+25*Math.sin(saved.angle*DEG);q('[data-tool-knob-mark]').setAttribute('d',`M${mark} 365V432`);
      q('[data-tool-disc]').setAttribute('transform',`rotate(${saved.discAngle})`);
      q('[data-tool-front-head]').setAttribute('transform',`rotate(${saved.angle})`);
      const point=contactPoint(saved.angle,saved.discAngle),contacts=q('[data-tool-contacts]');
      if(point){
        contacts.innerHTML=`<circle cx="${point[0]}" cy="${point[1]}" r="4.5" fill="#ac2d2a" stroke="#fff" stroke-width="1.2"/>`;
      }else contacts.replaceChildren();
      depthRange.value=String(Math.round(saved.depth*100));angleRange.value=String(saved.angle);
      q('[data-tool-depth-output]').textContent=`${Math.round(saved.depth*100)}%`;
      q('[data-tool-angle-output]').textContent=`${Math.round(saved.angle)}°`;
      depthRange.setAttribute('aria-valuetext',`${w.near} 0 – ${w.far} 100: ${Math.round(saved.depth*100)}%`);
      play.textContent=reduced.matches?w.result:playing?w.pause:atEnd()?w.replay:w.play;
      play.setAttribute('aria-pressed',String(playing));q('[data-tool-reduced]').hidden=!reduced.matches;
      if(message)status(message);emit();
    }
    function pause(){playing=false;plan=null;if(raf)global.cancelAnimationFrame(raf);raf=0;pauseTension();paint();}
    function releaseDrag(){
      const old=drag;drag=null;
      if(old&&old.target.hasPointerCapture?.(old.id)){try{old.target.releasePointerCapture(old.id);}catch(_){/* capture may already be released */}}
      el.classList.remove('tool-motion-is-dragging');
    }
    function resetAll(){releaseDrag();pause();saved=initial();paint(w.ready);}
    function manual(kind,value){pause();saved=kind==='depth'?slide(saved,value):turn(saved,value);paint(kind==='depth'?w.moving:contactStatus());}
    function frame(now){
      raf=0;if(!playing||disposed||!plan)return;
      const elapsed=now-plan.start;
      if(elapsed<plan.slideTime){const t=clamp(elapsed/plan.slideTime,0,1),ease=t*t*(3-2*t);saved=slide(saved,plan.fromDepth+(1-plan.fromDepth)*ease);paint(w.moving);}
      else {saved=slide(saved,1);const t=clamp((elapsed-plan.slideTime)/plan.turnTime,0,1),ease=t*t*(3-2*t);saved=turn(saved,plan.fromAngle+(90-plan.fromAngle)*ease);paint(contactStatus());if(t>=1){playing=false;plan=null;paint(contactStatus());return;}}
      raf=global.requestAnimationFrame(frame);
    }
    function start(){
      pauseTension();
      releaseDrag();if(playing){pause();return;}
      if(atEnd())saved=initial();
      if(reduced.matches){saved=turn(slide(saved,1),90);paint(contactStatus());return;}
      playing=true;plan={start:global.performance.now(),fromDepth:saved.depth,fromAngle:saved.angle,slideTime:Math.max(1,(1-saved.depth)*1800),turnTime:Math.max(1,(90-saved.angle)/90*3500)};
      paint();raf=global.requestAnimationFrame(frame);
    }
    on(play,'click',start);on(reset,'click',resetAll);
    on(depthRange,'pointerdown',()=>{releaseDrag();pause();});
    on(angleRange,'pointerdown',()=>{releaseDrag();pause();});
    on(depthRange,'input',()=>manual('depth',Number(depthRange.value)/100));
    on(angleRange,'input',()=>manual('angle',Number(angleRange.value)));
    for(const target of el.querySelectorAll('[data-tool-drag]')){
      on(target,'pointerdown',e=>{
        if(e.button!==0||!e.isPrimary||drag)return;
        pause();target.focus({preventScroll:true});
        const b=target.getBoundingClientRect(),front=target.dataset.toolDrag==='contact';
        drag={id:e.pointerId,target,x:e.clientX,y:e.clientY,depth:saved.depth,angle:saved.angle,axis:null,front,cx:b.left+b.width/2,cy:b.top+b.height/2,lastPolar:Math.atan2(e.clientY-(b.top+b.height/2),e.clientX-(b.left+b.width/2))};
        target.setPointerCapture(e.pointerId);el.classList.add('tool-motion-is-dragging');e.preventDefault();
      });
      on(target,'pointermove',e=>{
        if(!drag||e.pointerId!==drag.id)return;
        const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
        if(drag.front){
          if(Math.hypot(e.clientX-drag.cx,e.clientY-drag.cy)<12)return;
          const a=Math.atan2(e.clientY-drag.cy,e.clientX-drag.cx);let d=(a-drag.lastPolar)/DEG;d=((d+540)%360)-180;drag.lastPolar=a;
          saved=turn(saved,saved.angle+d);paint(contactStatus());
        }else{
          if(!drag.axis&&Math.hypot(dx,dy)>=4)drag.axis=Math.abs(dx)>Math.abs(dy)?'angle':'depth';
          if(drag.axis==='depth'){saved=slide(saved,drag.depth-dy/160);paint(w.moving);}
          else if(drag.axis==='angle'){saved=turn(saved,drag.angle+dx*0.65);paint(contactStatus());}
        }
        e.preventDefault();
      });
      on(target,'pointerup',e=>{if(drag?.id===e.pointerId)releaseDrag();});
      on(target,'pointercancel',e=>{if(drag?.id===e.pointerId){releaseDrag();pause();}});
      on(target,'lostpointercapture',e=>{if(drag?.id===e.pointerId)releaseDrag();});
      on(target,'keydown',e=>{
        if(e.altKey||e.ctrlKey||e.metaKey)return;
        if(e.key==='Home'){e.preventDefault();resetAll();return;}
        if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();releaseDrag();manual('angle',saved.angle+(e.key==='ArrowRight'?2:-2));}
        else if(target.dataset.toolDrag==='body'&&(e.key==='ArrowUp'||e.key==='ArrowDown')){e.preventDefault();releaseDrag();manual('depth',saved.depth+(e.key==='ArrowUp'?0.05:-0.05));}
      });
    }
    on(global.document,'visibilitychange',()=>{if(global.document.hidden){releaseDrag();pause();}});
    on(global,'blur',()=>{releaseDrag();pause();});
    on(reduced,'change',()=>{pause();paint();});
    function cleanup(){if(disposed)return;releaseDrag();pause();disposed=true;listeners.forEach(off=>off());if(activeCleanup===cleanup)activeCleanup=null;}
    cleanup.pause=()=>{releaseDrag();pause();};
    activeCleanup=cleanup;paint(saved.angle===0&&saved.discAngle===0?w.ready:contactStatus());paintTension();
    return cleanup;
  }
  global.ToolMotion=Object.freeze({markup,mount});
})(typeof window!=='undefined'?window:globalThis);
