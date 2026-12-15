/* Interactive teaching model; real-product dimensions are not represented. */
(() => {
  'use strict';
  const views = [
    ['intro','導入：形と鍵の特徴','Introduction: discs and keys','intro'],
    ['initial','合鍵挿入：動かして観察','Insert and turn a key','key'],
    ['disc','ディスクのしくみ','Disc mechanism','disc'],
    ['tool','解錠ツールの操作','Explore tool motion','tool'],
    ['learn','座学','Learn','learn'],
    ['help','ヘルプ','Help','key'],
    ['en-dark','英語・ダーク表示','English · dark theme','key']
  ];
  const keyStages=['initial','inserted','contact','follow'];
  const keyCuts={A:18,B:36,C:54};
  let selectedKey='B', lastKeyStage='initial';
  let page = 'intro';
  let lang = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'ja';
  let theme = 'light';
  let introKeyViewer = null, introKeyState = null;
  let motionControllers = [];
  const viewState = new Map();
  const observed = new Set();
  const tabPages = {intro:'intro',key:'initial',tool:'tool',disc:'disc',learn:'learn'};
  const $ = id => document.getElementById(id);
  const t = (ja,en) => lang === 'en' ? en : ja;
  const link = (id,ja,en,primary=false) => `<a class="button${primary?' primary':''}" href="#${id}">${t(ja,en)}</a>`;
  function assemblyView() {
    return `<section class="card assembly-card" aria-labelledby="assembly-title"><h2 id="assembly-title">${t('部品の形と重なりを見る','See the parts and how they stack')}</h2><p>${t('ディスクは、鍵が入る方向に重なっています。外側の筒を省き、中身を斜めから見た図です。','The discs stack along the direction in which the key enters. These oblique views omit the surrounding cylinders to show the parts inside.')}</p><div class="assembly-views"><figure><h3>${t('重ねると、この配置','How the parts stack')}</h3><img src="assets/assembly-stack-${lang}.svg" width="360" height="410" alt="${t('金色のコードディスク5枚の間に灰色の薄板4枚が入り、外周側に緑色のサイドバー1本が通る斜視図。鍵は上の中央孔から入る。','Oblique view: five gold code discs with four grey spacers between them, and one green sidebar along the outside. The key enters the central opening from above.')}"><figcaption>${t('①ディスクの間に②薄板が挟まります。③サイドバーは、ディスクの外周に沿う1本の棒です。','② Spacers sit between ① discs. ③ The sidebar is one rod running along their outer edges.')}</figcaption></figure><figure><h3>${t('一部分を離して見る','Separate a few parts')}</h3><img src="assets/assembly-separated-${lang}.svg" width="360" height="410" alt="${t('ディスク、広い孔を持つスペーサー、次のディスクの3部品を、同じ斜め方向から離して見た図。','Three parts separated in the same oblique view: a code disc, a spacer with a wide opening, and the next code disc.')}"><figcaption>${t('灰色②がスペーサー（間座）です。中央に広い孔がある薄板で、ディスクと交互に重なります。破線は位置合わせの補助線です。','Grey ② is a spacer: a thin plate with a wide central opening, alternating with the discs. The dashed line is only an alignment guide.')}</figcaption></figure></div><details class="assembly-parts"><summary>${t('3つの部品を正面から見る・役割を読む','Inspect the three parts and their roles')}</summary><div class="assembly-part-list">${[
      ['disc','① コードディスク','① Code disc','鍵が中央の孔の縁に当たり、ディスクを回します。周縁の凹みがゲートです。','The key pushes the edge of the central opening to turn the disc. The notch at the rim is its gate.'],
      ['spacer','② スペーサー（間座）','② Spacer','隣り合うディスクの間に挟まる薄板です。広い中央孔は鍵を通し、周縁の凹みはバーの通り道を空けます。幅広い張り出しが内筒に収まり、向きを保ちます。','A thin plate between neighbouring discs. Its wide opening clears the key; its rim recess clears the sidebar. The broad outer projection fits the plug to retain its orientation.'],
      ['sidebar','③ サイドバー','③ Sidebar','ディスクの外周側に沿う1本の棒です。全ディスクのゲートがそろうと、ディスクの中心側へ入れるようになります。','One rod along the outside of the disc stack. When all gates align, it can move inward toward the disc centres.']
    ].map(([id,ja,en,bodyJa,bodyEn])=>`<section class="assembly-part"><img src="assets/assembly-part-${id}.svg" width="280" height="270" alt="${t(ja,en)}"><div><h3>${t(ja,en)}</h3><p>${t(bodyJa,bodyEn)}</p></div></section>`).join('')}</div></details><p class="small">${t('ゲートがそろった部品配置の見本です。操作中の鍵とは連動しません。ABLOY Classic系の一例を参考に、色・厚さ・間隔を説明用に変えています。内外筒、端部部品、鍵本体は省略しています。','This fixed layout shows aligned gates; it does not follow the current key state. It references one Classic-style example, with teaching colours, exaggerated thickness and spacing. Cylinders, end parts and the key itself are omitted.')}</p><p class="small"><a href="https://www.lockpicking101.com/viewtopic.php?f=10&amp;t=58359" target="_blank" rel="noopener noreferrer">${t('形と配置の参考：Classicの分解写真（別タブ）','Shape and layout reference: Classic teardown photos (new tab)')}</a></p></section>`;
  }

  const tabOf = id => views.find(v=>v[0]===id)?.[3] || 'key';
  const disclosure = (ja,en,body) => `<details class="local-explanation"><summary>${t(ja,en)}</summary><div class="details-body">${body}</div></details>`;

  function updateTitle() {
    document.title=`Disc Detainer Explorer - ${t('鍵とディスクの動きでわかるディスクディテイナー錠の仕組み','Explore how keys and rotating discs operate a disc-detainer lock')}`;
  }

  function shell() {
    motionControllers.forEach(c=>typeof c==='function'?c():c.dispose());motionControllers=[];
    if(introKeyViewer){introKeyState=introKeyViewer.getState();introKeyViewer.dispose();introKeyViewer=null;}
    document.documentElement.lang = lang;
    document.documentElement.dataset.theme = theme;
    updateTitle();
    const tab = views.find(v=>v[0]===page)[3];
    $('app').innerHTML = `<header><div class="header-inner"><div class="header-copy"><h1>Disc Detainer Explorer</h1><p class="small">${t('鍵とディスクの動きでわかるディスクディテイナー錠の仕組み','Explore how keys and rotating discs operate a disc-detainer lock')}</p></div><div class="header-actions"><button id="language" aria-label="${t('Switch to English','日本語に切り替える')}">${lang==='ja'?'EN':'JA'}</button><button class="icon" id="theme" aria-label="${t(theme==='light'?'ダークモードに切り替える':'ライトモードに切り替える',theme==='light'?'Switch to dark mode':'Switch to light mode')}">${theme==='light'?'☾':'☀'}</button><button class="icon" id="help-open" aria-label="${t('ヘルプを開く','Open help')}">?</button></div></div></header>
      <main id="main"><nav class="tabs" role="tablist" aria-label="${t('学習内容','Explore')}">${[['intro','intro','導入','Introduction'],['key','initial','合鍵挿入','Insert a key'],['disc','disc','ディスクのしくみ','Disc mechanism'],['tool','tool','解錠ツール挿入','Insert a tool'],['learn','learn','座学','Learn']].map(([id,route,ja,en])=>`<button role="tab" id="tab-${id}" data-tab="${id}" aria-controls="panel" aria-selected="${tab===id}" tabindex="${tab===id?0:-1}">${t(ja,en)}</button>`).join('')}</nav><section id="panel" role="tabpanel" aria-labelledby="tab-${tab}" class="panel-content">${content()}</section><p class="small">${t('架空の5枚のコードディスクを使う教材です。角度は教材値で、実製品の寸法・加工値・防御性能を表しません。','A fictional teaching model with five code discs. Angles are teaching values, not product dimensions, cutting values or security ratings.')}</p></main>
      <footer><p>© 2026 IPUSIRON</p><div class="footer-links"><a href="https://hackinglab.online/" target="_blank" rel="noopener noreferrer">${t('ハッキング・ラボ・オンライン','Hacking Lab Online')}</a><span class="footer-separator" aria-hidden="true"></span><a href="https://github.com/ipusiron/disc-detainer-explorer" target="_blank" rel="noopener noreferrer">${t('GitHub（ipusiron/disc-detainer-explorer）','GitHub (ipusiron/disc-detainer-explorer)')}</a></div></footer>
      <dialog id="help" aria-labelledby="help-title"><div class="dialog-head"><h2 id="help-title" tabindex="-1">${t('使い方','Help')}</h2><button id="help-close" class="icon" aria-label="${t('ヘルプを閉じる','Close help')}">×</button></div>${help()}</dialog>`;
    if($('intro-key-viewer') && window.Day134KeyViewer){
      introKeyViewer=window.Day134KeyViewer.mount($('intro-key-viewer'),{lang,state:introKeyState,onStateChange:state=>{introKeyState=state;}});
    }
    document.querySelectorAll('[data-learning-motion]').forEach(host=>motionControllers.push(window.LearningMotion.mount(host,{lang,key:selectedKey,onStateChange:state=>observeLesson(host.dataset.motionMode,state)})));
    const toolHost=document.querySelector('[data-tool-motion]');
    if(toolHost && window.ToolMotion){
      let previousTool=null;
      motionControllers.push(window.ToolMotion.mount(toolHost,{lang,onStateChange:state=>{
        if(state.discAngle>0)observed.add('tool-push');
        if(previousTool && previousTool.discAngle>0 && state.angle<previousTool.angle && Math.abs(state.discAngle-previousTool.discAngle)<1e-7)observed.add('tool-reverse');
        previousTool=state;paintObservations();
      }}));
    }
    const sidebarLessonHost=document.querySelector('.lesson-sidebar');
    if(sidebarLessonHost)motionControllers.push(window.SidebarLegend.mount(sidebarLessonHost,{lang}));
    paintObservations();
    const combinations=document.querySelector('.lesson-combinations');
    if(combinations)motionControllers.push(window.PatternMotion.mount(combinations,{lang}));
    $('language').addEventListener('click',()=>{rememberView();lang=lang==='ja'?'en':'ja';shell();restoreView({focusId:'language'});});
    $('theme').addEventListener('click',()=>{rememberView();theme=theme==='light'?'dark':'light';shell();restoreView({focusId:'theme'});});
    if($('key-choice'))$('key-choice').addEventListener('change',e=>{
      rememberView();selectedKey=e.target.value;
      if(page!=='initial')navigate('initial',{focusId:'key-choice'});
      else {writeHistory(location.href,true);shell();restoreView({focusId:'key-choice'});}
    });
    $('help-open').addEventListener('click',()=>{motionControllers.forEach(c=>c.pause?.());introKeyViewer?.pause?.();openHelp();});
    $('help-close').addEventListener('click',()=>$('help').close());
    $('help').addEventListener('close',()=>$('help-open').focus());
    document.querySelectorAll('[data-tab]').forEach(el=>el.addEventListener('click',()=>navigate(tabPages[el.dataset.tab],{focusId:el.id})));
    document.querySelectorAll('a[href^="#"]').forEach(el=>el.addEventListener('click',event=>{
      if(event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)return;
      event.preventDefault();
      navigate(el.hash.slice(1),{gallery:!!el.closest('#review'),focusId:el.closest('.key-controls')?'key-next':undefined,focusKey:el.dataset.focusKey});
    }));
    const tabs=[...document.querySelectorAll('[role="tab"]')];
    tabs.forEach((el,i)=>el.addEventListener('keydown',event=>{
      let n;
      if(event.key==='ArrowRight')n=(i+1)%tabs.length;
      if(event.key==='ArrowLeft')n=(i+tabs.length-1)%tabs.length;
      if(event.key==='Home')n=0;
      if(event.key==='End')n=tabs.length-1;
      if(n!==undefined){event.preventDefault();tabs.forEach((tab,j)=>tab.tabIndex=j===n?0:-1);tabs[n].focus({preventScroll:true});}
    }));
    document.querySelectorAll('button,a,summary,select,[tabindex]').forEach((el,i)=>el.dataset.focusKey=`control-${i}`);
  }

  function content() {
    if(page==='intro')return introduction();
    if(page==='learn')return lessons();
    if(page==='tool')return tool();
    if(page==='disc')return singleDisc();
    return keyView();
  }

  const observationLabels={
    'key-b':['B：5枚とも整列','B: all five align'],
    'key-a':['A：3番だけずれる','A: only gate 3 is misaligned'],
    'contact-free':['接触前：鍵だけ回る','Before contact: only the key turns'],
    'contact-push':['接触後：ディスクも回る','After contact: the disc turns too'],
    'tool-push':['先端で押して回す','Turn the disc with the tip'],
    'tool-reverse':['少し逆に回すと、遊びがある','Reverse a little: free play']
  };
  function observeLesson(mode,state){
    if(mode==='key' && state.x===1 && state.theta===90){
      if(state.key==='B' && state.aligned)observed.add('key-b');
      if(state.key==='A' && !state.aligned)observed.add('key-a');
    }
    if(mode==='contact' && state.x===1){
      if(state.theta>0 && state.theta<36 && state.delta[2]===0)observed.add('contact-free');
      if(state.theta>36 && state.delta[2]>0)observed.add('contact-push');
    }
    paintObservations();
  }
  function paintObservations(){
    document.querySelectorAll('[data-observation]').forEach(el=>{
      const id=el.dataset.observation,seen=observed.has(id),label=observationLabels[id];
      const text=(seen?'✓ ':'○ ')+t(...label)+t(seen?'（観察済み）':'（未観察）',seen?' (observed)':' (not observed)');
      if(el.textContent!==text)el.textContent=text;
      el.dataset.seen=String(seen);
    });
  }
  function practicePrompt(kind){
    const prompts={
      key:['Bで「再生」、次にAで「再生」。5枚のうち、棒の位置にそろわないゲートはどれ？','Play with B, then select A and play again. Which of the five gates fails to line up with the sidebar?'],
      contact:['鍵を少しずつ回そう。ディスクが動き始めるのは、鍵がどこに当たったとき？','Turn the key slowly. What must the key touch before the disc starts moving?'],
      tool:['先端でディスクを回してから、少し逆に回そう。ディスクはすぐ一緒に戻る？','Turn the tip until the disc moves, then turn back a little. Does the disc reverse immediately?']
    };
    return `<p class="practice-prompt"><strong>${t('まず試す','Try this first')}</strong> ${t(...prompts[kind])}</p>`;
  }
  function practiceReview(kind){
    const labels={key:['key-b','key-a'],contact:['contact-free','contact-push'],tool:['tool-push','tool-reverse']};
    const answers={
      key:['Aでは3番だけがずれます。1枚でもずれると、その外周が棒の移動を妨げるため、内筒は回せません。Bでは5枚ともそろいます。そこで「内筒を回す」を押すと、まず棒が退き、その後で内筒が回ります。','With A, only gate 3 is misaligned. One disc’s rim is enough to block the sidebar and prevent plug rotation. With B, all five gates align. Press Turn the plug: the sidebar retracts first, then the plug turns.'],
      contact:['鍵の削った面が、中央孔の直線の縁に当たったときです。接触前は鍵だけが回り、接触後はディスクも回ります。外周ゲートは鍵が押す場所ではなく、サイドバーが入る場所です。','The cut face must touch the straight edge of the central opening. Before contact, only the key turns; after contact, the disc turns too. The rim gate receives the sidebar; it is not where the key pushes.'],
      tool:['すぐには戻りません。向きを変えた直後は先端だけが遊びの分を動きます。反対の端が孔の縁に当たると、ディスクも戻り始めます。力の図では、青いテンション側の役割も比べられます。','Not immediately. When you reverse direction, the tip first moves through the free play on its own. The disc starts turning back when the other end reaches the opening’s edge. The force diagram also explains the separate role of the blue tensioning assembly.']
    };
    return `<div class="practice-review"><p class="small">${t('このページで観察した動き（再読み込みで消去）','Observed on this page (cleared on reload)')}</p><ul class="practice-observations">${labels[kind].map(id=>`<li data-observation="${id}"></li>`).join('')}</ul><details class="practice-answer"><summary>${t('自分の説明を確かめる','Check your explanation')}</summary><p>${t(...answers[kind])}</p></details></div>`;
  }

  function keyView() {
    return `<section class="card key-workbench"><div class="key-toolbar"><h2>${t('鍵を入れて、回してみよう','Insert and turn the key')}</h2><label class="key-selector" for="key-choice">${t('鍵','Key')}<select id="key-choice">${[['B','合鍵','Matching key'],['A','比較用','Comparison'],['C','比較用','Comparison']].map(([id,ja,en])=>`<option value="${id}"${selectedKey===id?' selected':''}>${id} · ${t(ja,en)}</option>`).join('')}</select></label></div><p class="small">${t('鍵を選び直すと、この操作は最初からになります。','Choosing another key restarts this scene.')}</p>${practicePrompt('key')}${window.LearningMotion.markup({id:'key-motion',mode:'key',lang})}${practiceReview('key')}</section>
      ${sidebarLesson()}
      <div class="key-more"><details class="key-assembly"><summary>${t('ディスク・スペーサーの配置を見る','See the discs, spacers and sidebar')}</summary><div class="details-body">${assemblyView()}</div></details>

      </div>`;
  }

  function singleDisc() {
    return `<section class="card disc-mechanism"><h2>${t('鍵のどこがディスクを押す？','Where does the key push the disc?')}</h2><p>${t('合鍵挿入で見た動きを、合鍵Bの3番の断面で確かめます。青い鍵の削った面が、金色のディスクの中央孔の直線部分に当たります。外周のゲートを鍵が押すわけではありません。','Revisit the key-tab motion at position 3 of matching key B. The cut face of the blue key contacts the straight edge of the gold disc’s central opening. The key does not push the peripheral gate.')}</p>${practicePrompt('contact')}${window.LearningMotion.markup({id:'disc-motion',mode:'contact',lang})}${practiceReview('contact')}<details class="motion-stills"><summary>${t('静止図で接触を見比べる','Compare the still contact diagrams')}</summary><div class="disc-contact-pair lesson-sequence">${[
      ['contact','① 接触し始める','1. Contact begins','鍵だけが遊びの分を回り、橙色の場所で孔の縁に当たります。この瞬間、ディスクはまだ回り始める直前です。','The key takes up the free play and reaches the edge of the opening at the orange contact. The disc is just about to start turning.'],
      ['follow','② 接触したまま押す','2. Pushing through contact','そこからさらに鍵を回すと、孔の縁が押されてディスクも回ります。外周のゲートも同じ1枚の一部なので、一緒に動きます。','Further key rotation pushes the edge of the opening and turns the disc. Its peripheral gate moves too, because it is part of the same disc.']
    ].map(([id,ja,en,bodyJa,bodyEn])=>`<figure><h3>${t(ja,en)}</h3><img src="assets/key-contact-B-${id}.svg" width="360" height="330" alt="${t(bodyJa,bodyEn)}"><figcaption>${t(bodyJa,bodyEn)}</figcaption></figure>`).join('')}</div></details><p>${t('接触前は鍵だけが回り、接触後は鍵とディスクが一緒に回ります。そのため、最初から数えた鍵の回転量には、遊びの分も含まれます。','Before contact only the key turns; after contact the key and disc turn together. The key’s total rotation therefore includes the initial free play.')}</p><p class="small">${t('ここでは合鍵Bを使います。合鍵挿入タブで選んだ鍵や操作位置とは独立しています。','This scene uses matching key B, independently of the selected key and position in the key tab.')}</p></section>
      <section class="card disc-cut-comparison"><h2>${t('削り方が違うと、回り始める時点が変わる','Different cuts change when rotation starts')}</h2><p>${t('同じ孔に、3番の削り方だけが違う鍵A・B・Cを入れます。開ける側のすき間が小さい鍵は早く縁に当たり、大きい鍵は遅く当たります。同じところまで鍵を回しても、ディスクが回る量に差が生まれます。','Keys A, B and C have different cuts at position 3 but enter the same opening. Less opening-side clearance means earlier contact; more clearance means later contact. Turning each key to the same final position therefore rotates the disc by different amounts.')}</p>${comparison()}</section>`;
  }

  function comparison() {
    return `<div class="comparison-example"><p>${t('3番の切削面だけを変えた例です。各図は挿入直後を示し、開ける側に残る遊びを比べます。操作中の鍵は変わりません。','Only cut position 3 differs. Each view shows the just-inserted key, making the free play in the opening direction comparable. Your selected key stays unchanged.')}</p><div class="comparison">${['A','B','C'].map(k=>`<section><h3>${t('鍵','Key')} ${k}${k==='B'?t('（合鍵）',' (matching key)'):''}</h3><img class="comparison-contact" src="assets/key-contact-${k}-inserted.svg" width="360" height="330" alt="${t('鍵','Key')} ${k}"><p>${t('接触までの鍵角','Key rotation to contact')}: ${keyCuts[k]}°</p></section>`).join('')}</div></div>`;
  }

  function tool() {
    return `<section class="card tool-operation"><h2>${t('テンションとピックの役割','Tension and picking: two separate jobs')}</h2><p>${t('この工具もテンションを使います。テンションとは、内筒を回そうとする力（トルク）のこと。1本の工具に、次の2つの役割が組み込まれています。','This tool uses tension too: torque that tries to turn the plug. The tool combines two separate jobs.')}</p><ul class="tool-role-summary"><li><strong>${t('青い外側＝テンション','Blue outer assembly = tension')}</strong><br>${t('横に広がる握りから短い筒へ、回す力を伝えます。','Turning force travels from the cross-handles through the short sleeve.')}</li><li><strong>${t('橙色の内側＝ディスクを動かすピック','Orange inner assembly = the pick that moves discs')}</strong><br>${t('後ろのつまみ（図では下側）で、細い軸と先端を動かします。','The rear knob, shown at the bottom, moves the slender shaft and tip.')}</li></ul><p>${t('ここでは、合鍵と同じ3番のディスクをピックで回します。テンションの強弱やサイドバーへの力は計算せず、青い外側は固定して表示します。','Here, the pick turns the same disc 3 used in the key view. The animation keeps the blue outer assembly fixed; it does not calculate tension strength or forces on the sidebar.')}</p>${practicePrompt('tool')}${window.ToolMotion.markup({lang})}${practiceReview('tool')}</section><section class="card tool-anatomy"><h2>${t('青い筒の中を、橙色の軸が通る','The orange shaft runs inside the blue sleeve')}</h2><p>${t('工具は、重なった2組の部品でできています。青は錠へ回す力を伝える側、橙はディスクを動かす側です。まず、それぞれがどこまでつながっているかを見てみましょう。','The tool has two nested assemblies. Blue transmits turning force to the lock; orange moves a disc. Trace each assembly from its grip to its working end.')}</p><div class="tool-shape-layout"><figure><img src="assets/tool-coaxial.svg" width="360" height="480" alt="${t('青い筒の一部を切り開き、橙のつまみ・軸・T字先端のつながりを示す。','Cutaway showing the orange knob, shaft and T-shaped tip connected inside the blue sleeve.')}"><figcaption>${t('中が見えるように、青い部品の手前側を一部切り開いています。斜線は切り口です。','The front of the blue assembly is partly cut away to reveal the inside. Hatching marks the cut surfaces.')}</figcaption></figure><div class="tool-parts tool-connection-notes">
      <section class="tool-connection-outer"><h3>${t('青：握りと短い筒がつながる','Blue: the handles connect to the sleeve')}</h3><p class="tool-connection-path">${t('① 横の握り → ② 短い筒','1 Cross-handles → 2 Short sleeve')}</p><p>${t('①を回そうとする力が、青い本体を通って②へ伝わります。この型では、短い筒を入口側の対応するディスクに当てて、錠へ回す力をかけます。これがテンションです。','Turning force from part 1 travels through the blue body to part 2. In this type of tool, the sleeve engages a compatible disc near the entrance to apply torque to the lock. This is tension.')}</p></section>
      <section class="tool-connection-inner"><h3>${t('橙：つまみから先端までつながる','Orange: the knob connects to the tip')}</h3><p class="tool-connection-path">${t('④ 後ろのつまみ → 細い軸 → ③ T字先端','4 Rear knob → Slender shaft → 3 T-shaped tip')}</p><p>${t('青い筒の中を、橙色の軸が通っています。④のつまみを動かすと、③の先端も動きます。青い部品とは別に操作できます。','The orange shaft runs through the blue sleeve. Moving knob 4 moves tip 3. This inner assembly can move independently of the blue parts.')}</p><ul class="tool-connection-actions"><li>${t('つまみを前後へ動かす → 先端の届く位置が変わる','Slide the knob → Change how far the tip reaches')}</li><li>${t('つまみを回す → 先端の向きが変わる','Turn the knob → Change the tip’s orientation')}</li></ul></section>
      </div></div>${disclosure('切り開く前の外観を見る','See the outside before the cutaway',`<div class="tool-cutaway-layout"><figure><img src="assets/tool-anatomy.svg" width="360" height="480" alt="${t('外から見た工具。青い本体に隠れる部分にも橙色の軸が続く。','External view of the tool. The orange shaft continues through the parts hidden by the blue body.')}"><figcaption>${t('同じ工具を外から見た図です。中の軸は、青い本体に隠れています。','The same tool viewed from outside. The blue body hides the inner shaft.')}</figcaption></figure><p>${t('①〜④は上の図と同じ部品です。上の図では、つまみから先端までのつながりを見せるために、手前の壁だけを省いています。実物が透明なわけではありません。','Parts 1–4 are the same as in the cutaway above. Only the front wall has been removed there, so you can trace the shaft from knob to tip. The real tool is not transparent.')}</p></div>`)}</section>
      <section class="card tool-depth"><h2>${t('丸いディスクを、横から切って見る','See the round discs in a side section')}</h2><p>${t('ディスクは、鍵穴の入口から奥へ重なっています。ここでは手前の3枚を切って、短い筒とピック先端がどこにあるかを見ます。','The discs are stacked from the keyway entrance towards the back. This section through the first three shows where the sleeve and pick tip sit.')}</p><div class="tool-section-layout"><figure><img src="assets/tool-depth${lang==='en'?'-en':''}.svg" width="360" height="820" alt="${t('丸いディスクの切る位置と側面断面を対応させ、入口の短筒とD3のピック先端を示す。','Round discs and their side sections show the sleeve near the entrance and the pick tip at D3.')}"><figcaption>${t('D1〜D3は、入口から数えたディスク番号です。工具の部品番号①〜④とは別です。','D1–D3 count discs from the entrance. They are separate from tool part numbers 1–4.')}</figcaption></figure><div class="tool-contact-notes">
      <section><h3>${t('金色の左右は、1枚のディスク','The gold pieces at each level belong to one disc')}</h3><p>${t('丸いディスクを孔が通る位置で切ると、孔の左右に金属が残ります。左右の金色は別々の部品ではなく、同じ1枚の断面です。','A section through the opening leaves metal on either side. The two gold pieces at each level are sections of the same disc, not separate parts.')}</p></section>
      <section><h3>${t('青い左右は、1本の筒の壁','The blue sides are the walls of one sleeve')}</h3><p>${t('短い筒も切って見ています。青い2本の間は筒の内側で、そこを橙色の細い軸が通ります。','The sleeve is also shown in section. The orange shaft runs through the hollow space between its blue walls.')}</p></section>
      <section><h3>${t('橙色の先端は、奥のD3に届く','The orange tip reaches disc D3 farther inside')}</h3><p>${t('青い短筒は入口側に残り、橙色の軸と先端が奥へ届きます。この例では先端をD3の位置に置いています。','The blue sleeve stays near the entrance while the orange shaft and tip reach farther inside. Here the tip is positioned at D3.')}</p></section>
      <p class="small">${t('金色：ディスク ／ 灰色：ディスクの間を空ける薄板（スペーサー）。位置を見やすくした模式図です。工具を孔に通す途中や、テンション側の接触は省略しています。先端が孔の縁を押す様子は、次の正面図で見ます。','Gold: discs. Grey: thin spacers between discs. This schematic shows positions; it omits passage through the openings and the tensioning contact. The next front views show the tip pushing the opening’s edge.')}</p></div></div></section>

<section class="card tool-contact"><h2>${t('先端は、中央孔の縁を押す','The tip pushes the edge of the central opening')}</h2><p>${t('ディスク1枚を正面から見て、先端の作用部を拡大しています。橙色はT字先端の横棒です。軸とのつながりは上の全体図で確認できます。赤い点が、横棒と孔の縁の接触位置を示します。','These front views enlarge the working part inside one disc. Orange shows the tip’s crossbar; the whole-tool view above shows how it joins the shaft. The red dot marks where the crossbar touches the opening’s edge.')}</p><div class="tool-contact-pair">${[
        ['contact','孔の縁に当たる','The tip meets the edge','横棒の片側の端が、半円孔の直線の縁に当たっています。外周のゲートへ工具を差し込むわけではありません。','One end of the crossbar meets the straight edge of the semicircular opening. The tip does not enter the gate at the rim.'],
        ['turn','接触したまま回る','Turn while in contact','先端で縁を押すとディスクも回り、同じ部品である外周のゲートも一緒に動きます。','Pushing the edge turns the disc. Its rim gate moves with it because it is part of the same disc.']
      ].map(([id,ja,en,bodyJa,bodyEn])=>`<figure><h3>${t(ja,en)}</h3><img src="assets/tool-${id}.svg" width="360" height="345" alt="${t(bodyJa,bodyEn)}"><figcaption>${t(bodyJa,bodyEn)}</figcaption></figure>`).join('')}</div><p class="small">${t('ディスクの形は他のタブと共通です。T字先端は接触を説明する教材用の形で、市販工具と特定の錠との適合を示すものではありません。','The disc shape matches the other tabs. The T-shaped tip is a teaching shape for explaining contact, not a demonstration of compatibility between a commercial tool and a particular lock.')}</p>
      ${disclosure('実物の写真と、この図の参考資料','Product photographs and sources for these drawings',`<p>${t('工具本体の配置とT字の形はSPARROWS Disc Pickの公式写真を参考にしています。ここでは横棒を半円孔内に収め、接触を見やすくした教材用の寸法・位置で描いています。SilverBulletの公式資料にも、Classic用など、錠に合わせた専用先端が別に用意されています。','The body layout and T-shaped outline draw on official SPARROWS Disc Pick photographs. The teaching crossbar is sized and positioned to fit this semicircular opening; it does not reproduce product dimensions. SilverBullet’s official documentation also lists separate tips for different locks, including Classic.')}</p><ul class="reference-links"><li><a href="https://www.sparrowslockpicks.com/products/sparrows-disc-pick" target="_blank" rel="noopener noreferrer">SPARROWS Disc Pick — ${t('公式の実物写真','official product photographs')}</a></li><li><a href="https://silverbullet.tools/products/silver-bullet-2/" target="_blank" rel="noopener noreferrer">SilverBullet — ${t('錠に合わせた専用先端と構成','lock-specific tips and configurations')}</a></li></ul><p>${t('『ハッカーの学校 鍵開けの教科書』の専用工具の実例は、LIT B116練習錠です。工具の役割を説明する参考にしましたが、Classic系との適合を示す根拠にはしていません。『サイバー忍者入門』も、ピックとテンションの役割の区別を参照しています。','The dedicated-tool example in IPUSIRON’s Japanese book 『ハッカーの学校 鍵開けの教科書』 uses a LIT B116 training lock. It informs the explanation of tool roles, not a claim of compatibility with Classic. His related book 『サイバー忍者入門』 also informs the distinction between picking and tension tools.')}</p><p>${t('この図では、復帰用0ディスクや工具によるバー復帰を描いていません。復帰の仕組みは錠の型によって異なり、今回の実物写真だけからは確定できないためです。','These drawings do not show a zero return disc or tool-driven sidebar reset. Return mechanisms depend on the lock design and cannot be established from these photographs alone.')}</p>`)}
      </section>`;
  }

  const heading=(n,ja,en)=>`<h2><span class="number">${n}</span> ${t(ja,en)}</h2>`;

  function introduction() {
    return `<section class="card lesson-intro">${heading('01','まず、ディスク（円盤）の形を見よう','Start with the disc’s shape')}<p class="small">${t('ここでは形と鍵の特徴を学びます。読み終えたら、上部の「合鍵挿入」で動きを確かめられます。','Learn the shapes and key features here. Then select Insert a key above to explore the motion.')}</p><p>${t('ディスクディテイナー錠は、薄いディスクを何枚も重ね、それぞれを鍵で回して開ける仕組みです。まず1枚を正面から見ます。','A disc-detainer lock contains a stack of thin discs. The key turns them to unlock it. Start by looking at one disc from the front.')}</p><div class="lesson-shape-layout"><figure><img src="assets/lesson-disc-shape.svg" width="360" height="330" alt="${t('金色のディスク。①中央の半円形の孔、②右下の外周の切り欠き、③左上の外周の突起。','Gold disc: 1, semicircular central opening; 2, peripheral notch at lower right; 3, outer projection at upper left.')}"><figcaption>${t('ABLOY Classic系の一例を参考にした形です。厚さは省略しています。','Shape based on one Classic-style example. Thickness is omitted.')}</figcaption></figure><div class="lesson-parts"><section><h3>${t('① 中央の孔：鍵を通す','1. Central hole: for the key')}</h3><p>${t('この例では半円形です。鍵を回すと、鍵の削った面が孔の縁を押し、ディスクが回ります。','This example has a semicircular hole. As the key turns, its cut face pushes the edge of this hole and turns the disc.')}</p></section><section><h3>${t('② 外周の切り欠き：棒が入る','2. Rim notch: for the sidebar')}</h3><p>${t('ゲートと呼ぶくぼみで、1本の棒（サイドバー）が入ります。すべてのゲートが棒の位置にそろうと、棒が内側へ退けます。これが、鍵とディスクを収める内側の筒（内筒）を回せる条件になります。','This notch is called a gate and receives a rod called the sidebar. When every gate lines up with the rod, it can move inward. This allows the inner cylinder holding the key and discs, called the plug, to turn.')}</p></section><section><h3>${t('③ 外周の突起：回る範囲を決める','3. Outer projection: limits rotation')}</h3><p>${t('この型では、突起が周囲の部品に当たって回転範囲を制限します。この先の動く正面図では、孔とゲートの動きを見やすくするため、この突起と当たり先を省略します。','In this design, the projection meets a surrounding part to limit rotation. The interactive front views omit this projection and its stop to make the opening and gate easier to follow.')}</p></section></div></div></section>
      <section class="card lesson-key">${heading('02','この鍵の特徴は、削る「角度」','This key uses angled cuts')}<p>${t('半円形の断面を持つ軸を、ディスクごとの位置で角度を付けて削っています。鍵の長さに沿った削り方の違いが、それぞれのディスクを回す量につながります。','The key starts with a semicircular shaft. Angled cuts at successive disc positions determine how far each disc will turn.')}</p><div id="intro-key-viewer"><figure><img src="assets/key-shape-B.svg" width="600" height="280" alt="${t('半円形の軸に5つの切削位置を持つ鍵。3番を強調。','A semicircular key shaft with five cut positions; position 3 is highlighted.')}"></figure></div><p class="small">${t('1〜5は、奥行き方向に並ぶディスクとの対応です。色や切削位置の幅は説明用です。','Positions 1–5 correspond to discs along the key. Colours and cut widths are illustrative.')}</p><p class="small">${t('ドラッグして、裏側や先端から切削面を見てみましょう。細部は拡大して確かめられます。ここで回すのは観察する向きで、錠を開ける操作ではありません。','Drag to inspect the cuts from the back or tip. Zoom in to examine the details. This changes your viewing angle; it does not operate the lock.')}</p><p><strong>${t('ピンを上下させる鍵に対して、ここではディスクを回すことに注目します。','Here, focus on rotating discs, rather than lifting pins.')}</strong></p><p>${t('鍵を入れただけでは、ディスクは回りません。鍵を回して開ける側のすき間（遊び）をなくすと、削った面が中央孔の縁を押します。接触の様子と削り方の違いは「ディスクのしくみ」で詳しく確かめられます。','Inserting the key does not turn the discs. Turning it takes up the opening-side clearance, or free play, until a cut face pushes the edge of the central hole. Explore contact and different cuts in Disc mechanism.')}</p></section>
      ${introQuestions()}${introFlow()}`;
  }

  function introQuestions() {
    const questions = [
      ['hole','中央の孔には、何が入りますか？','What enters the central hole?',
        '鍵が入ります。鍵は、重なったディスクの中央孔を通ります。',
        'The key enters here, passing through the central holes in the stack of discs.'],
      ['gate','外周のゲートには、何が入りますか？','What enters the gates at the rim?',
        'サイドバーという1本の棒が入ります。全ディスクのゲートが棒の位置にそろうと、棒が内側へ入る場所ができます。',
        'One rod called the sidebar enters the gates. When every gate aligns with the rod, they provide space for it to move inward.'],
      ['turn','鍵を入れただけで、ディスクは回りますか？','Does inserting the key turn the discs?',
        'まだ回りません。鍵を回して遊びがなくなり、削った面が中央孔の縁を押すと、ディスクが回り始めます。接触する時点はディスクごとに違います。',
        'Not yet. Turning the key takes up the free play. When a cut face pushes the hole’s edge, that disc starts to turn. Each disc makes contact at a different key angle.'],
      ['offset','ゲートが1つずれていたら、内筒を回せますか？','Can the plug turn if one gate is misaligned?',
        'その状態では回せません。ディスクが動いても、ずれた位置で棒の逃げ場がふさがり、棒が内外筒の境界から退けないためです。',
        'Not in that position. Even if the discs have moved, the misaligned gate blocks the rod’s path. The rod cannot withdraw from the plug–housing boundary.'],
      ['missing','1枚のディスクにゲートがなかったら、どうなりますか？','What if one disc had no gate?',
        'ほかの形や部品が同じなら、その位置に棒の逃げ場がありません。ディスク自体は回せても、棒は退けず、内筒は回せません。',
        'If all other shapes and parts stayed the same, there would be no space for the rod at that position. The disc could still turn, but the rod could not retract and the plug could not turn.']
    ];
    return `<section id="intro-questions" class="card question" aria-labelledby="intro-questions-title"><h2 id="intro-questions-title">${t('自分の言葉で説明してみよう','Explain it in your own words')}</h2><p class="small">${t('1問ずつ考えてから、その問いの答えを開いてみましょう。','Think about each question before opening its answer.')}</p><ol class="review-questions" role="list">${questions.map(([id,ja,en,answerJa,answerEn],i)=>`<li class="review-question" id="intro-question-${id}"><h3><span class="question-number">${t(`問${i+1}`,`Q${i+1}`)}</span>${t(ja,en)}</h3><details id="intro-answer-${id}"><summary aria-label="${t(`問${i+1}の答えを確認する`,`Check the answer to question ${i+1}`)}">${t('答えを確認する','Check the answer')}</summary><div class="details-body"><p>${t(answerJa,answerEn)}</p></div></details></li>`).join('')}</ol></section>`;
  }

  function introFlow() {
    const arrow = () => '<svg class="flow-arrow" width="24" height="36" viewBox="0 0 24 36" aria-hidden="true" focusable="false"><line x1="12" y1="2" x2="12" y2="20" stroke="currentColor" stroke-width="2"/><polygon points="6,20 18,20 12,29" fill="currentColor"/></svg>';
    const steps = [
      ['鍵を奥まで入れる','Insert the key fully','この時点では、まだディスクは回りません。','The discs have not turned yet.'],
      ['鍵を回す','Turn the key','各位置の遊びがなくなると、削った面が中央孔の縁に当たります。','As the free play at each position is taken up, the cut face reaches the hole’s edge.'],
      ['ディスクが回る','The discs turn','接触したディスクから回り、外周のゲートも一緒に動きます。','Each disc starts turning when contacted. Its rim gate moves with it.']
    ];
    return `<section id="intro-flow" class="card unlock-flow" aria-labelledby="intro-flow-title"><h2 id="intro-flow-title">${t('最後に、開くまでの流れを振り返ろう','Finally, trace the opening sequence')}</h2><p class="small">${t('ディスクが内筒の中で回ることと、内筒自体が回ることは別です。鍵を入れてから内筒を回せるようになるまでを振り返ります。','Turning the discs inside the plug and turning the plug itself are separate steps. Trace the sequence from inserting the key to freeing the plug to turn.')}</p><div class="flow-chart"><ol class="unlock-steps" role="list">${steps.map(([ja,en,bodyJa,bodyEn],i)=>`<li><div class="flow-node"><h3><span class="flow-step-number">${i+1}</span>${t(ja,en)}</h3><p>${t(bodyJa,bodyEn)}</p></div>${arrow()}</li>`).join('')}</ol><div id="intro-flow-decision" class="flow-node flow-decision"><p class="eyebrow">${t('ここで確認','Check the condition')}</p><h3>${t('全ゲートが、サイドバーの位置にそろった？','Are all gates aligned with the sidebar?')}</h3></div><p class="flow-branch-guide small">${t('ここからは「はい」「いいえ」のどちらかへ進みます。','From here, follow either the Yes or the No branch.')}</p><div class="flow-branches"><section id="intro-flow-yes" class="flow-path" aria-labelledby="intro-flow-yes-title"><h3 id="intro-flow-yes-title" class="flow-path-label">${t('はい','Yes')}</h3>${arrow()}<div class="flow-node"><h4>${t('棒が内側へ退く','The rod retracts inward')}</h4><p>${t('鍵をさらに回す力で、サイドバーがゲートへ入ります。','Further turning force on the key moves the sidebar into the gates.')}</p></div>${arrow()}<div class="flow-node flow-result"><h4>${t('内筒を回せる','The plug can turn')}</h4><p>${t('棒が内外筒の境界から外れ、回転の妨げがなくなります。','The rod clears the plug–housing boundary and no longer blocks rotation.')}</p></div></section><section id="intro-flow-no" class="flow-path flow-path-stop" aria-labelledby="intro-flow-no-title"><h3 id="intro-flow-no-title" class="flow-path-label">${t('いいえ','No')}</h3>${arrow()}<div class="flow-node flow-result"><h4>${t('その状態では、内筒を回せない','The plug cannot turn in that position')}</h4><p>${t('ゲートがずれている、または無い位置で棒の逃げ場がふさがり、棒が境界から退けません。','A misaligned or missing gate blocks the rod’s path, so it cannot withdraw from the boundary.')}</p></div></section></div></div></section>`;
  }

  function sidebarLesson() {
    return `<section class="card lesson-sidebar"><h2>${t('すべてのゲートが、棒の位置にそろうと','When every gate lines up with the rod')}</h2><aside class="lesson-prerequisite small">${t('シアラインがまだイメージできない方は、','If the shear line is still unclear, try ')}<a href="https://ipusiron.github.io/pin-tumbler-explorer/" target="_blank" rel="noopener noreferrer">Pin Tumbler Explorer</a>${t('で「内筒が回れる条件」を先に確かめてみてください（別タブで開きます）。',' first to explore what lets the plug turn (opens in a new tab).')}</aside><p>${t('ディスクは鍵の進む方向に重なっています。サイドバーは、その外周に沿う1本の棒です。すべてのゲートが棒の位置にそろうと、棒がディスクの中心側へ移動でき、内筒が回せるようになります。','The discs stack along the key. One sidebar runs along their outer edges. When every gate aligns with this rod, it can move toward the disc centres, allowing the inner cylinder, or plug, to turn.')}</p>${window.SidebarLegend.markup(lang)}<div class="lesson-sequence sidebar-sequence">${[
        ['blocked','① ゲートがずれている','1. Gate misaligned','棒が内筒と外筒の境界をまたぎ、回転を止めます。','The rod bridges the plug–housing boundary and blocks rotation.'],
        ['aligned','② ゲートがそろう','2. Gates aligned','棒が入る場所ができました。まだ棒が境界をまたいでいる状態です。','The gates provide space for the rod. It still bridges the boundary in this view.'],
        ['clear','③ 棒が内側へ移る','3. Rod moves inward','棒が境界から退き、内筒を回せるようになります。','The rod clears the boundary, allowing the plug to turn.']
      ].map(([id,ja,en,bodyJa,bodyEn])=>`<figure id="sidebar-figure-${id}"><h3>${t(ja,en)}</h3>${window.SidebarDiagrams.render(id,lang)}<figcaption>${t(bodyJa,bodyEn)}</figcaption></figure>`).join('')}</div><p class="small">${t('1枚のディスクの位置で切った模式図です。②③では全ディスクのゲートがそろっているものとします。','Schematic section at one disc; stages 2–3 assume every gate is aligned.')}</p><p>${t('ピンタンブラーでは、上下のピンの境目をシアラインにそろえます。この錠では、ゲートをそろえて棒が内側へ退くことで、シアラインをまたぐ妨げがなくなります。「落ちる」は、重力で下へ落下する意味ではありません。','Pin tumblers align the boundaries between key and driver pins with the shear line. Here, aligned gates let the rod retract and clear that boundary. “Drop” means moving into the gates, not falling downward under gravity.')}</p><p>${t('1枚でもずれていると、そのディスクの外周が棒の移動を妨げます。ゲート同士がそろっていても、棒と違う位置では開きません。','If even one gate is misaligned, that disc’s rim blocks the rod. Gates aligned with each other still cannot unlock the mechanism unless they also align with the rod.')}</p></section>`;
  }


  // Same central hole; different gate positions. Letters label schematic types,
  // not product codes or the A/B/C whole keys used in the interactive tabs.
  function combinationDisc(type) {
    const angle={X:-45,Y:0,Z:45}[type];
    return `<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><path d="M 91.231 58 A 42 42 0 1 1 91.231 42 L 85 42 A 8 8 0 0 0 85 58 Z" transform="rotate(${angle} 50 50)" class="combination-metal"/><path d="M 28 50 A 22 22 0 0 1 72 50 Z" class="combination-hole"/></svg>`;
  }

  function combinationSlots(fixed=false) {
    return `<ol class="combination-slots">${Array.from({length:7},(_,i)=>`<li${fixed&&i===0?' class="fixed-slot"':''}><span>${t(`${i+1}枚目`,`Disc ${i+1}`)}</span><strong>${fixed&&i===0?t('1択','1 choice'):t('3択','3 choices')}</strong>${fixed&&i===0?`<span>${t('Xに固定','Fixed at X')}</span>`:''}</li>`).join('')}</ol>`;
  }

  function keyCombinationsLesson() {
    const types=['X','Y','Z'];
    return `<section class="card lesson-combinations">${heading('02','鍵違いは何通り？','How many different key patterns?')}<p>${t('鍵違い数は、鍵のパターンが何種類あるかを表す数です。同じ形の合鍵を何本作っても、パターンは1種類です。','The number of key combinations tells you how many distinct key patterns there are. Making copies of the same key does not add new patterns.')}</p>
      <section class="combination-choices"><h3>${t('① まず、3種類のディスクを用意','1. Start with three disc types')}</h3><p>${t('この計算例では、中央の孔に対してゲートの位置が違う3種類を考えます。選んだディスクに合わせて、鍵のその位置の削り方も変えます。','For this example, imagine three disc types whose gates lie at different positions relative to the central hole. The key cut at each position must match the chosen disc type.')}</p><figure><div class="combination-types">${types.map(type=>`<div>${combinationDisc(type)}<strong>${t('種類','Type')} ${type}</strong></div>`).join('')}</div><figcaption class="small">${t('白いくぼみがゲート。X・Y・Zはこの図だけの記号で、製品の型番や実際の角度を示しません。','The white rim notch is the gate. X, Y and Z are labels for this illustration, not product codes or actual cut angles.')}</figcaption></figure></section>
      <section class="combination-matrix"><h3>${t('② 2枚なら、3 × 3 ＝ 9通り','2. Two discs give 3 × 3 = 9 patterns')}</h3><p>${t('入口側から1枚目・2枚目の順に並べます。1枚目をXにしても、2枚目にはX・Y・Zの3つを選べます。1枚目がYやZの場合も同じです。','Read from the entrance: disc 1, then disc 2. When disc 1 is X, disc 2 can be X, Y or Z. The same three choices remain when disc 1 is Y or Z.')}</p><figure><table><caption>${t('各マスが、1枚目・2枚目の組合せ','Each cell shows disc 1 followed by disc 2')}</caption><thead><tr><th scope="col"><span>${t('1枚目 ↓','Disc 1 ↓')}</span><span>${t('2枚目 →','Disc 2 →')}</span></th>${types.map(type=>`<th scope="col">${type}</th>`).join('')}</tr></thead><tbody>${types.map(first=>`<tr><th scope="row">${first}</th>${types.map(second=>`<td><div class="combination-pair">${combinationDisc(first)}${combinationDisc(second)}</div><strong>${first}–${second}</strong></td>`).join('')}</tr>`).join('')}</tbody></table><figcaption>${t('X–YとY–Xは、位置が違うので別の組合せ。X–Xのように、同じ種類を2枚使うこともできます。','X–Y and Y–X are different because their positions differ. Repeated types, such as X–X, are also allowed.')}</figcaption></figure></section>
      <details class="combination-seven"><summary>${t('③ 本の7枚の例へ広げると？','3. What about the book’s seven-disc example?')}</summary><div class="details-body"><p>${t('各位置を自由に3種類から選べるとすると、ディスクを1枚増やすたびに組合せは3倍になります。7枚なら、3を7回掛けます。','If each position can independently use any of the three types, adding one disc triples the number of patterns. For seven discs, multiply seven factors of 3.')}</p><section class="combination-count"><h3>${t('7枚すべてを選べる場合','All seven positions can vary')}</h3>${combinationSlots()}<p class="combination-math">3 × 3 × 3 × 3 × 3 × 3 × 3<br><strong>＝ ${t('2,187通り','2,187 patterns')}</strong></p><p>${t('短く書くと「3⁷」。3を7回掛ける、という意味です。','Written compactly as 3⁷: seven factors of 3.')}</p></section><section class="combination-count"><h3>${t('1枚を決まった種類に固定する場合','One position is fixed to a single type')}</h3>${combinationSlots(true)}<p class="combination-math">1 × 3 × 3 × 3 × 3 × 3 × 3<br><strong>＝ ${t('729通り','729 patterns')}</strong></p><p>${t('本の例に合わせ、入口側の1枚目をXに固定すると、そこは「1択」。自由に選べるのは残り6枚なので、3⁶＝729通りです。固定しても、ディスクは7枚のままです。','Following the book’s example, fix the first disc nearest the entrance at X. That leaves one choice there. Six positions can still vary, so 3⁶ = 729 patterns. The lock still contains seven discs.')}</p></section><p class="small">${t('これは『鍵開けの教科書』の7枚を使った理想的な計算例です。操作画面の5枚模型とは枚数が異なり、実製品で使える鍵違い数を示すものではありません。','This ideal calculation follows the seven-disc example in IPUSIRON’s Japanese lockpicking textbook 『ハッカーの学校 鍵開けの教科書』. It differs from the five-disc operating model and does not state the usable key combinations of a real product.')}</p></div></details>
      <details class="combination-products"><summary>${t('ディスク式は、鍵違い数が少ない？','Do disc-detainer locks have fewer key combinations?')}</summary><div class="details-body"><p>${t('方式全体の特徴とは言えません。鍵違い数は、使うディスクの枚数、1枚ごとの選択肢、使える組合せの制約によって変わります。上の「3種類・7枚」は、計算を理解するための例です。','That is not a general property of disc-detainer locks. The count depends on the number of discs, the choices per position and restrictions on usable combinations. The three-type, seven-disc setup above is a teaching example.')}</p><p>${t('たとえばABLOY PROTEC²のメーカー資料は、ディスク11枚、理論上の組合せ約19億通りとしています。これは上の7枚の例とは異なる製品です。実際に使える鍵違い数として公表された値ではありません。','For example, the manufacturer lists 11 discs and about 1.9 billion theoretical combinations for ABLOY PROTEC². It is a different design from the seven-disc example above. The published figure is not labelled as the number of usable key combinations.')}</p><p><a href="https://www.abloy.com/au/en/products/keying-platforms/abloy-protec2" target="_blank" rel="noopener noreferrer">${t('出典：ABLOY PROTEC²公式仕様','Source: official ABLOY PROTEC² specifications')}</a></p><p class="small">${t('理論上の組合せ数と、実際に使える鍵違い数は区別します。鍵違い数だけで、工具を使った解錠や破壊への強さも決まりません。','Keep theoretical combinations separate from usable key combinations. The number alone also does not determine resistance to manipulation or destructive attack.')}</p></div></details>
    </section>`;
  }

  function advantagesLessons() {
    const source=(url,ja,en)=>`<li><a href="${url}" target="_blank" rel="noopener noreferrer">${t(ja,en)}</a></li>`;
    const features=items=>`<div class="lesson-feature-grid">${items.map(([ja,en,bodyJa,bodyEn])=>`<section><h3>${t(ja,en)}</h3><p>${t(bodyJa,bodyEn)}</p></section>`).join('')}</div>`;
    return `<section class="card lesson-security">${heading('03','安全性：どんな攻撃への強みがある？','Security: which threats does the mechanism address?')}<p>${t('基本的なピンタンブラー錠との違いを入口に、安全性を3つの観点で見ます。','Start with the difference from a basic pin-tumbler lock, then consider three aspects of security.')}</p>${features([
      ['ピン用バンピングに構造上の利点','A structural advantage against pin bumping','一般的なバンピングは、衝撃で上下のピンを一時的に離す手法です。回転ディスクの機構にはそのピンの組がないため、同じ原理は使えません。衝撃による破壊すべてを防げる、という意味ではありません。','Conventional bumping uses impact to separate key and driver pins briefly. A rotating-disc mechanism has no such pin pairs, so that principle does not apply. This does not imply resistance to every impact or destructive attack.'],
      ['不正な操作への強さは製品で変わる','Manipulation resistance depends on the product','ディスクを工具で操作しにくくする追加機構を持つ製品もあります。ただし、「ディスク式ならピッキング不能」とはいえません。本教材の簡略模型にも、実製品のすべての対策は入っていません。','Some products add mechanisms that hinder manipulation of individual discs. The disc-detainer label does not mean picking is impossible, and this simplified model does not include every protection used in real products.'],
      ['壊しにくさと鍵の管理も見る','Also consider strength and key control','鍵穴を操作しにくくても、本体や南京錠のつるの強さは別です。材質・取付方法・製品の試験結果に加え、誰が合鍵を作れるかも確認します。方式名だけで安全性の順位は決まりません。','Resistance to keyway manipulation is separate from the strength of the body or padlock shackle. Consider materials, installation and product test results, as well as who can obtain duplicate keys. Mechanism names alone do not rank security.']
    ])}<p class="small">${t('ピンタンブラー錠にもバンピング対策品があります。「基本構造の違い」と「個々の製品の対策」を分けて比べましょう。','Pin-tumbler locks also come in bump-resistant designs. Compare the basic mechanism separately from the protections of each product.')}</p>${disclosure('安全性の根拠と、断定しないこと','Security sources and limits',`<p>${t('ABLOYは回転ディスク機構とピン用バンピングの違いを説明しています。PROTEC²のDBSは製品固有の追加対策で、本教材のClassic系模型とは区別します。メーカーの耐ピッキング表現を「絶対に開かない」とは読み替えません。','ABLOY explains why pin bumping does not apply to its rotating-disc mechanism. PROTEC²’s DBS is a product-specific addition, distinct from this Classic-style model. Manufacturer claims about picking resistance are not treated as proof that a lock can never be opened.')}</p><p>${t('認証は対象製品と試験条件に対する評価です。この教材で実物の耐攻撃試験を行ったわけではありません。','Certification applies to specified products and test conditions. This teaching tool has not performed physical attack testing.')}</p><ul class="reference-links">${source('https://www.abloy.com/gb/en/product-solutions/mechanisms','ABLOY：回転ディスクとバンピング','ABLOY: rotating discs and bumping')}${source('https://www.abloy.com/au/en/products/keying-platforms/abloy-protec2','ABLOY：PROTEC²の製品別対策','ABLOY: PROTEC² product-specific protections')}${source('https://www.masterlock.com/cms/keying/security-enhancements','Master Lock：ピンタンブラーのバンピング対策例','Master Lock: bump-resistant pin-tumbler designs')}${source('https://soldsecure.com/ratings','Sold Secure：製品ごとの試験と等級','Sold Secure: product testing and ratings')}</ul>`)}</section>
      <section class="card lesson-practical">${heading('04','耐久性と使いやすさには、どんな利点がある？','What about durability and everyday use?')}<p>${t('ディスクの仕組みによる特徴と、製品に備わる便利な機能を分けて見ます。','Distinguish features of the disc mechanism from conveniences offered by particular products.')}</p>${features([
      ['ディスクを戻す小ばねがいらない','No small return spring for each disc','この教材が参考にするABLOYの製品系列「Classic」では、鍵でディスクを戻します。各ディスクを戻す小ばねが不要なので、そのばねが弱くなる影響を受けません。錠全体にばねがない、という意味ではありません。','The mechanism used here follows ABLOY’s Classic product family, which returns the discs with the key. It needs no individual disc-return springs and is not affected by fatigue of those springs. Other parts of a complete lock may still contain springs.'],
      ['複数の錠を、少ない鍵で管理できる','Manage several locks with fewer keys','ABLOYの製品系列「PROTEC²」などには、複数の錠を同じ鍵で開ける構成や、担当者ごとに開けられる範囲を変えるマスターキーの仕組みがあります。対応する製品を選び、誰にどの錠を開けられる鍵を渡すか決めます。','Product families such as ABLOY’s PROTEC² can use the same key for several locks or a master-key plan that gives each person access to selected locks. Choose compatible products and decide who receives a key to which locks.'],
      ['表裏どちらでも挿せる製品がある','Some products accept either key orientation','PROTEC²は、表裏どちらでも挿せる対称形の鍵を備えます。向きを確かめる手間を減らせますが、すべてのディスク式が同じ鍵形状ではありません。','PROTEC² uses a symmetrical key that can be inserted either way, reducing the need to check its orientation. Not every disc-detainer system uses that key shape.']
    ])}<p>${t('マスターキーやリバーシブルキーは他方式にもあります。また、屋外での丈夫さは防水・防じんや材質にも左右されます。「ディスク式だから凍らない・手入れ不要」とは考えず、製品ごとの仕様と保守方法を確認します。','Master keying and reversible keys also exist in other mechanisms. Outdoor durability depends on materials and protection against water and dirt. Disc construction does not guarantee freedom from freezing or maintenance; check the individual product’s specifications and care instructions.')}</p>${disclosure('利点の出典と、方式・製品の区別','Sources: mechanism features versus product features',`<p>${t('ABLOYは回転ディスク機構の耐久性と厳しい環境での作動を利点として説明しています。これはメーカーの設計上の説明であり、あらゆるピン錠と同条件で比較した順位ではありません。PROTEC²の対称形キーや摩耗対策なども、Classicを含む全方式に共通とはしません。','ABLOY describes durability and operation in harsh environments as benefits of its rotating-disc design. This is a manufacturer’s design claim, not a controlled ranking against every pin lock. PROTEC² features such as its symmetrical key and wear-control system are not assumed to apply to Classic or every disc design.')}</p><ul class="reference-links">${source('https://www.abloy.com/gb/en/product-solutions/mechanisms','ABLOY：回転ディスクの特徴と鍵管理','ABLOY: mechanism features and master keying')}${source('https://www.abloy.com/au/en/products/keying-platforms/abloy-protec2','ABLOY：PROTEC²の鍵・機能','ABLOY: PROTEC² keys and features')}${source('https://assets.assaabloy.com/assets/D19000100124875.pdf','TESA：ピン方式のマスターキー・リバーシブルキー例（PDF）','TESA: pin-tumbler master keying and reversible keys (PDF)')}${source('https://www.abloy.com/global/en/external-pim-docs/pim-01/assets/D1900013059688.pdf?gw_id=705163&amp;gw_pc=mechanical-door-cylinders%2Fcylinders-accessories&amp;gw_t=ABLOY_RIVOLTA_Data_Sheet_1.pdf','ABLOY：機械式錠の保守資料（PDF）','ABLOY: maintenance for mechanical locks (PDF)')}</ul>`)}</section>`;
  }

  function lessons() {
    return `<section class="card lesson-related">${heading('01','ほかの錠前と比べる','Compare other lock mechanisms')}<p>${t('ディスク（円盤）を回してゲートをそろえる仕組みを、ほかの錠前と比べます。','Compare the rotating-disc and gate mechanism with other locks.')}</p><div class="lesson-relations"><section><h3>Day133 · Pin Tumbler Explorer</h3><p>${t('ピンを上下に動かし、上ピンと下ピンの境界をそろえます。本ツールとの違いは、そろえる部品と動く方向です。','Moves pins up and down to align the boundaries between key and driver pins. Compare which parts align and how they move.')}</p><a class="button" href="https://ipusiron.github.io/pin-tumbler-explorer/" target="_blank" rel="noopener noreferrer">${t('Day133を別タブで開く','Open Day133 in a new tab')}</a></section><section><h3>Day050 · DialSafe Simulator</h3><p>${t('円板のゲートをそろえる点は似ています。円板を回す方法や、そろった後に入る部品は異なります。','Also aligns gates in rotating wheels. The way the wheels are driven and the part entering their gates differ.')}</p><a class="button" href="https://ipusiron.github.io/dialsafe-simulator/" target="_blank" rel="noopener noreferrer">${t('Day050を別タブで開く','Open Day050 in a new tab')}</a></section></div></section>
      ${keyCombinationsLesson()}${advantagesLessons()}
      <section class="card lesson-research">${heading('05','もっと詳しく：形の違いと参考資料','Further reading: variations and sources')}${disclosure('参考図書と見た目が違う理由・製品ごとの違い','Why the book and other designs look different',`<p>${t('『ハッカーの学校 鍵開けの教科書』は、構造の理解を優先して中央孔や部品構成を単純化しています。ここでは特許と分解写真を参考に、半円孔と丸いゲートを持つ一例を描きました。鍵がディスクを回し、ゲートが棒の位置にそろうという原理は共通です。','IPUSIRON’s Japanese book 『ハッカーの学校 鍵開けの教科書』 simplifies central openings and component arrangements to explain the structure. These diagrams use one design with a semicircular central opening and rounded gates, based on patents and teardown photographs. The shared principle is key-driven rotation that aligns gates with the sidebar.')}</p><p>${t('実物には、孔やゲートの形、戻すための部品などが違う型があります。この教材の5枚構成と角度は説明用です。接触とゲートの整列を計算し、棒の退避と内筒回転は模式動作で示します。実物の復帰機構は再現していません。','Real designs differ in opening shapes, gates and return components. The five-disc layout and angles here are teaching choices. Contact and gate alignment are calculated; sidebar retraction and plug rotation are schematic. The real return mechanism is not reproduced.')}</p><ul class="reference-links"><li><a href="https://patents.google.com/patent/US1514318A/en" target="_blank" rel="noopener noreferrer">US1514318A — ${t('半円軸と角度を付けた切削','Semicircular shaft and angular cuts')}</a></li><li><a href="https://patents.google.com/patent/US3942346A/en" target="_blank" rel="noopener noreferrer">US3942346A — ${t('半円孔と接触部','Semicircular openings and contact edges')}</a></li><li><a href="https://toool.nl/images/5/58/Abloy.pdf" target="_blank" rel="noopener noreferrer">Han Fey — Discs make the difference (PDF)</a></li></ul>`)}
      </section>`;
  }

  function help() {
    return `<div class="help-body">
      <section><h3>${t('まずは図を動かす','Start by moving a diagram')}</h3><p>${t('図をドラッグして動かせます。「再生」は今の位置から動き、「一時停止」と同じボタンです。「最初へ」は、その図だけを初期状態へ戻します。','Drag a diagram to move it. Play starts from the current position and becomes Pause. Reset restores only that diagram.')}</p><p>${t('図やスライダーに触れると再生は止まります。タブ切替・日英・明暗・ヘルプでも停止し、位置は保ちます。ページの再読み込みでは初期状態に戻ります。','Touching a diagram or slider pauses playback. Tabs, language, theme and Help also pause it while retaining the position. Reloading the page resets the model.')}</p></section>
      <section><h3>${t('導入：鍵を3Dで観察する','Introduction: inspect the key in 3D')}</h3><p>${t('ドラッグで向きを変え、「見る向き」で正面や先端へ移動できます。倍率はスライダーで調整します。「再生」では長さ方向の軸を中心に1周します。これは観察する向きで、錠を開ける動作ではありません。','Drag to change the viewing angle, choose a preset view, and adjust zoom with the slider. Play rotates the key once around its long axis. This changes the view; it does not operate the lock.')}</p></section>
      <section><h3>${t('合鍵挿入：入れる → 回す','Insert a key, then turn it')}</h3><ol><li>${t('鍵A・B・Cを選びます。選び直すと、この操作は初期状態へ戻ります。','Choose key A, B or C. Changing the key resets this operation.')}</li><li>${t('横の図を右へドラッグして、鍵を奥まで入れます。','Drag the side view to the right to insert the key fully.')}</li><li>${t('正面図を円に沿って回します。Bでは5枚のゲートが棒の位置にそろいます。','Drag around the front view. With B, all five gates align with the sidebar.')}</li><li>${t('そのまま回す操作を続けると、棒が退いてから内筒が回ります。再生では整列でいったん停止し、「内筒を回す」で続きます。','Continue turning: the sidebar retracts, then the plug rotates. Playback pauses at alignment; Turn the plug continues.')}</li></ol><p>${t('棒が退く前なら、鍵を逆に回して0°へ戻し、左へドラッグして抜けます。棒が退いた後の復帰機構は省略しているため、「最初へ」で教材を戻してください。','Before the sidebar retracts, turn the key back to 0° and drag left to withdraw it. The sidebar-return mechanism is omitted; use Reset after retraction.')}</p></section>
      <section><h3>${t('工具のテンションはどこ？','Which part applies tension?')}</h3><p>${t('青い外側の横の握りと短い筒がテンション側です。図の下にある橙色のつまみはピック側で、細い軸と先端を動かします。テンションは内筒を回そうとする力のことです。このアニメーションはピックの動きを取り出したもので、テンションの強弱やサイドバーへの力は計算していません。','The blue outer cross-handles and short sleeve form the tensioning assembly. The orange knob at the bottom controls the pick shaft and tip. Tension is torque that tries to turn the plug. This animation isolates pick motion; it does not calculate tension strength or forces on the sidebar.')}</p></section><section><h3>${t('工具と鍵違いの図','Tool motion and key combinations')}</h3><p>${t('工具の全体図では、上下ドラッグで内側のピックを前後に、左右ドラッグで回転させます。正面図は他のタブと同じ半円孔のディスクで、円に沿ってドラッグすると先端を回せます。青い外側は固定、橙色の内側が動きます。座学の9マスは、なぞるか「順番に見る」で組合せを追えます。','In the whole-tool view, drag vertically for pick depth and horizontally for rotation. The front view uses the same disc with a semicircular opening as the other tabs; drag around its centre to turn the tip. The blue outer assembly stays fixed; the orange inner assembly moves. In Learn, drag across the nine cells or play through the patterns.')}</p></section>
      <section><h3>${t('キーボード・動きを減らす設定','Keyboard and reduced motion')}</h3><p>${t('図にフォーカスし、矢印キーで操作できます。細かい調整にはスライダーも使えます。タブは左右キーで選び、EnterまたはSpaceで開きます。端末の「動きを減らす」設定では、機構の再生は終点を表示し、3Dの自動回転は停止します。手動操作は使えます。','Focus a diagram and use the arrow keys, or use sliders for precise adjustments. Select tabs with arrow keys and open them with Enter or Space. With reduced motion enabled, mechanism playback shows its endpoint and automatic 3D rotation is disabled. Manual controls remain available.')}</p></section>
      <section><h3>${t('参考図書と形が違う理由','Why the shape differs from the reference book')}</h3><p>${t('『ハッカーの学校 鍵開けの教科書』では、構造理解のために中央孔や部品を単純化しています。本教材は特許や分解写真にある半円孔・丸いゲートの一例を参考にしました。見た目は違っても、鍵がディスクを回し、ゲートが棒の位置にそろう原理は共通です。','IPUSIRON’s Japanese book 『ハッカーの学校 鍵開けの教科書』 simplifies central openings and parts to explain the structure. This model draws on one design with a semicircular central opening and rounded gates from patents and teardown photographs. Both explain key-driven rotation aligning the gates with the sidebar.')}</p><details><summary>${t('参考資料と省略した部分','References and omitted mechanisms')}</summary><div class="details-body"><p>${t('5枚構成・角度・寸法は教材用です。接触は幾何モデルで計算し、棒の退避と内筒回転は順序を示す模式動作です。実物の復帰機構、工具のディスク列への挿入経路、製品ごとの適合は再現していません。','The five-disc arrangement, angles and dimensions are teaching choices. Contact uses a geometric model; sidebar retraction and plug rotation illustrate a sequence. Actual return mechanisms, tool insertion through a disc stack and product compatibility are not reproduced.')}</p><p><a href="https://patents.google.com/patent/US3942346A/en" target="_blank" rel="noopener noreferrer">US3942346A — Disc cylinder lock</a></p><p><a href="https://github.com/ipusiron/disc-detainer-explorer#readme" target="_blank" rel="noopener noreferrer">${t('README：形状と参考図書（別タブ）','README: shapes and reference books (new tab)')}</a></p></div></details></section>
      <p class="small">${t('×またはEscで閉じます。閉じた後はヘルプボタンへ戻ります。','Close with × or Esc. Focus returns to the help button.')}</p></div>`;
  }

  function openHelp() {
    const dialog=$('help');
    dialog.showModal();
    dialog.scrollTop=0;
    $('help-title').focus({preventScroll:true});
  }

  function writeHistory(url,replace=false,state={key:selectedKey,stage:lastKeyStage}) {
    try {
      if(replace)history.replaceState(state,'',url);
      else history.pushState(state,'',url);
    } catch(error) {
      // A restricted or rate-limited History API must not stop the view update.
      if(error.name!=='SecurityError')throw error;
    }
  }

  function rememberView() {
    if(!$('panel'))return;
    viewState.set(page,{
      y:scrollY,
      focusKey:document.activeElement?.dataset.focusKey,
      details:[...$('panel').querySelectorAll('details')].map(el=>el.open),
      scrolls:[...$('panel').querySelectorAll('.diagram-scroll, .motion-side-scroll')].map(el=>el.scrollLeft)
    });
    tabPages[tabOf(page)]=['help','en-dark'].includes(page)?lastKeyStage:page;
  }

  function restoreView(options={}) {
    const saved=viewState.get(page);
    if(saved){
      $('panel').querySelectorAll('details').forEach((el,i)=>el.open=!!saved.details[i]);
      $('panel').querySelectorAll('.diagram-scroll, .motion-side-scroll').forEach((el,i)=>el.scrollLeft=saved.scrolls[i]||0);
    }

    const focusKey=options.focusKey || saved?.focusKey;
    const focus=options.focusId?$(options.focusId):document.querySelector(`[data-focus-key="${focusKey}"]`);
    if(focus)focus.focus({preventScroll:true});
    const y=options.y ?? saved?.y ?? (options.gallery?0:$('main').offsetTop);
    scrollTo({top:y,behavior:'instant'});
  }

  function navigate(id,options={}) {
    if(!views.some(v=>v[0]===id) || id===page)return;
    const oldTab=tabOf(page), oldY=scrollY;
    rememberView();
    page=id;
    tabPages[tabOf(page)]=['help','en-dark'].includes(page)?lastKeyStage:page;
    if(keyStages.includes(page))lastKeyStage=page;
    writeHistory(`#${page}`);
    if(page==='en-dark'){lang='en';theme='dark';}
    shell();
    if(options.gallery){restoreView({focusId:'view-select',gallery:true,y:oldY});}
    else if(oldTab===tabOf(page)){restoreView({...options,y:oldY});}
    else {restoreView(options);}
    if(page==='help')openHelp();
  }

  function load(initial=false) {
    if(!initial)rememberView();
    const requested=location.hash.slice(1);
    const id=requested==='compare'?'disc':requested;
    if(requested==='compare')writeHistory(`#${id}`,true,history.state);
    page=views.some(v=>v[0]===id)?id:'intro';
    if(keyStages.includes(history.state?.stage))lastKeyStage=history.state.stage;
    if(keyStages.includes(page))lastKeyStage=page;
    if(keyCuts[history.state?.key]!==undefined)selectedKey=history.state.key;
    if(initial)writeHistory(location.href,true);
    tabPages[tabOf(page)]=['help','en-dark'].includes(page)?lastKeyStage:page;
    if(page==='en-dark'){lang='en';theme='dark';}
    shell();
    if(!initial)restoreView();

    if(page==='help')openHelp();
  }
  history.scrollRestoration='manual';
  window.addEventListener('popstate',()=>load());
  load(true);
})();
