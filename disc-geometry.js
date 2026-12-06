/* Shared, dimensionless disc geometry for the key and tool lessons. */
(function (global) {
  'use strict';
  const n=v=>Number(v.toFixed(3));
  const polar=(r,a)=>[n(r*Math.cos(a*Math.PI/180)),n(r*Math.sin(a*Math.PI/180))];
  const path=pts=>'M'+pts.map(p=>p.join(',')).join(' L')+' Z';
  function contour(gate=0,r=105) {
    const pts=[];
    for(let a=0;a<360;a+=1){
      const diff=((a-gate+540)%360-180)*Math.PI/180;
      let radius=r;
      if(Math.abs(diff)<.3){const d=18*18-r*r*Math.sin(diff)**2;if(d>=0)radius=r*Math.cos(diff)-Math.sqrt(d);}
      pts.push(polar(radius,a));
    }
    return path(pts);
  }
  const api=Object.freeze({radius:105,holeRadius:53,gateRadius:18,holePath:'M-53 0 A53 53 0 0 1 53 0 Z',contour,polar,path});
  global.DiscGeometry=api;
  if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
