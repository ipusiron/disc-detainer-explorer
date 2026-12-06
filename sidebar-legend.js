/* Highlights identify parts in the fixed three-stage lesson, without changing
 * the lock model. Only a deliberately pinned part survives a remount. */
(function (global) {
  'use strict';
  const parts = [
    ['housing', '灰：外筒', 'Grey: housing'],
    ['plug', '薄青：内筒', 'Pale blue: plug'],
    ['disc', '金：ディスク', 'Gold: disc'],
    ['sidebar', '緑：サイドバー', 'Green: sidebar'],
    ['shear', '点線：シアライン', 'Dashed: shear line']
  ];
  let pinnedPart = null;
  const words = {
    ja: {name:'図の部品を強調する', hint:'項目にフォーカスすると一時的に強調。押すと固定し、同じ項目をもう一度押すと解除します。', none:'全体の色で表示', preview:'一時表示：', pinned:'固定：', boundary:'シアラインは、内筒と外筒の境界です。'},
    en: {name:'Highlight a part', hint:'Focus an item to preview it. Press to pin the highlight; press the same item again to clear it.', none:'Showing usual colours', preview:'Preview: ', pinned:'Pinned: ', boundary:'The shear line is the boundary between the plug and housing.'}
  };
  function markup(lang) {
    const w=words[lang]||words.ja, i=lang==='en'?2:1;
    return `<div class="sidebar-legend" data-sidebar-legend><p class="small" id="sidebar-legend-hint">${w.hint}</p><div class="sidebar-legend-items" role="group" aria-label="${w.name}" aria-describedby="sidebar-legend-hint">${parts.map(p=>`<button type="button" class="sidebar-legend-item" data-sidebar-select="${p[0]}" aria-pressed="${pinnedPart===p[0]}" aria-controls="sidebar-figure-blocked sidebar-figure-aligned sidebar-figure-clear"><span class="sidebar-swatch sidebar-swatch-${p[0]}" aria-hidden="true"></span><span>${p[i]}</span></button>`).join('')}</div><p class="small sidebar-legend-status" data-sidebar-highlight-status role="status" aria-live="polite"></p><p class="small">${w.boundary}</p></div>`;
  }
  function mount(root,{lang='ja'}={}) {
    const w=words[lang]||words.ja, i=lang==='en'?2:1;
    const legend=root.querySelector('[data-sidebar-legend]');
    const buttons=[...legend.querySelectorAll('[data-sidebar-select]')];
    const diagrams=[...root.querySelectorAll('.sidebar-diagram')];
    const targets=[...root.querySelectorAll('[data-sidebar-part]')];
    const status=legend.querySelector('[data-sidebar-highlight-status]');
    let focusedPart=null, suppressedFocusPart=null;
    const buttonFrom=node=>node?.closest?.('[data-sidebar-select]');
    function paint() {
      const preview=focusedPart!==suppressedFocusPart?focusedPart:null;
      const active=preview||pinnedPart;
      root.dataset.sidebarHighlight=active||'';
      diagrams.forEach(svg=>svg.dataset.highlight=active||'');
      targets.forEach(el=>el.classList.toggle('is-highlighted',el.dataset.sidebarPart===active));
      buttons.forEach(button=>{
        const id=button.dataset.sidebarSelect;
        button.setAttribute('aria-pressed',String(id===pinnedPart));
        button.classList.toggle('is-previewed',id===active && id!==pinnedPart);
      });
      const text=active?(active===pinnedPart?w.pinned:w.preview)+parts.find(p=>p[0]===active)[i]:w.none;
      if(status.textContent!==text)status.textContent=text;
    }
    function focusin(event) {
      const button=buttonFrom(event.target);
      if(!button)return;
      focusedPart=button.dataset.sidebarSelect;suppressedFocusPart=null;paint();
    }
    function focusout(event) {
      const next=buttonFrom(event.relatedTarget);
      focusedPart=next?.dataset.sidebarSelect||null;suppressedFocusPart=null;paint();
    }
    function click(event) {
      const button=buttonFrom(event.target);
      if(!button)return;
      // Some touch browsers do not focus buttons on activation. Retain focus
      // without scrolling so a second activation can also clear the highlight.
      if(document.activeElement!==button)button.focus({preventScroll:true});
      focusedPart=button.dataset.sidebarSelect;
      if(pinnedPart===focusedPart){pinnedPart=null;suppressedFocusPart=focusedPart;}
      else {pinnedPart=focusedPart;suppressedFocusPart=null;}
      paint();
    }
    legend.addEventListener('focusin',focusin);
    legend.addEventListener('focusout',focusout);
    legend.addEventListener('click',click);
    paint();
    return {dispose(){legend.removeEventListener('focusin',focusin);legend.removeEventListener('focusout',focusout);legend.removeEventListener('click',click);}};
  }
  global.SidebarLegend=Object.freeze({markup,mount});
})(window);
