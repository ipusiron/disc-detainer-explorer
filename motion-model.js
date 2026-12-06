/* Ideal contact geometry for the educational semicircular aperture. */
(function (global) {
  'use strict';
  const KEYS = {B:[0,54,36,72,0], A:[0,54,18,72,0], C:[0,54,54,72,0]};
  const clamp = (v,a,b) => Math.max(a,Math.min(b,Number.isFinite(v)?v:a));
  const gate0 = KEYS.B.map(a=>a-90);
  function initial(key='B',inserted=false) { return {key:KEYS[key]?key:'B',x:inserted?1:0,theta:0,delta:[0,0,0,0,0],bar:0,plug:0}; }
  function gates(s) {return s.delta.map((d,i)=>gate0[i]+d);}
  function aligned(s) {return gates(s).every(g=>Math.abs(g)<1e-7);}
  function insertion(s,x) {
    if(s.theta<1e-8 && !s.bar && !s.plug && s.delta.every(d=>d<1e-8))s.x=clamp(x,0,1);
    return s;
  }
  function turn(s,theta) {
    if(s.x<1-1e-8 || s.bar>0 || s.plug>0)return s;
    s.theta=clamp(theta,0,90);
    s.delta=s.delta.map((old,i)=>clamp(old,Math.max(0,s.theta-KEYS[s.key][i]),s.theta));
    return s;
  }
  // The post-alignment action scale is a teaching sequence, not a key angle.
  // Never reverse the sidebar: the actual return mechanism is not modelled.
  function action(s,value) {
    const v=clamp(value,0,155);
    if(s.x<1-1e-8)return s;
    if(!s.bar)turn(s,Math.min(v,90));
    if(v>90 && aligned(s))s.bar=Math.max(s.bar,clamp((v-90)/20,0,1));
    if(s.bar===1)s.plug=clamp(v-110,0,45);
    return s;
  }
  function value(s) {return s.theta+20*s.bar+s.plug;}
  function snapshot(s) {return {...s,delta:[...s.delta],gates:gates(s),aligned:aligned(s),action:value(s)};}
  const api={KEYS,gate0,clamp,initial,insertion,turn,action,value,gates,aligned,snapshot};
  global.DiscMotionModel=api;
  if(typeof module!=='undefined' && module.exports)module.exports=api;
})(globalThis);
