/* cy-skyline.js: draws the greyscale city-at-dusk picture behind the Build #3 hero (a generated SVG, so no image file is needed). */
(function(){
 function rng(seed){let a=seed>>>0||1;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
 CY.skyline=function(){const r=rng(2026),W=1200,H=600;let s='';
  s+='<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1634"/><stop offset=".55" stop-color="#2d4b8d"/><stop offset=".8" stop-color="#6f9bd6"/><stop offset="1" stop-color="#14224a"/></linearGradient><filter id="bl"><feGaussianBlur stdDeviation="14"/></filter><linearGradient id="hz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000b2e" stop-opacity=".8"/></linearGradient></defs>';
  s+='<rect width="'+W+'" height="'+H+'" fill="url(#sk)"/>';
  for(let i=0;i<7;i++){const x=r()*W,y=40+r()*220,w=120+r()*260,h=14+r()*26;s+='<ellipse cx="'+x.toFixed(0)+'" cy="'+y.toFixed(0)+'" rx="'+w.toFixed(0)+'" ry="'+h.toFixed(0)+'" fill="#9fc4f5" opacity="'+(.12+r()*.18).toFixed(2)+'" filter="url(#bl)"/>'}
  const layer=(n,minH,maxH,fill,win,off)=>{let x=off;let out='';while(x<W){const w=34+r()*58,h=minH+r()*(maxH-minH),y=H-h;out+='<rect x="'+x.toFixed(0)+'" y="'+y.toFixed(0)+'" width="'+w.toFixed(0)+'" height="'+h.toFixed(0)+'" fill="'+fill+'"/>';
    if(win){for(let wy=y+10;wy<H-8;wy+=13){for(let wx=x+6;wx<x+w-6;wx+=10){if(r()<win)out+='<rect x="'+wx.toFixed(0)+'" y="'+wy.toFixed(0)+'" width="3" height="5" fill="#cfe4ff" opacity="'+(.35+r()*.5).toFixed(2)+'"/>'}}}
    x+=w+r()*6}return out};
  s+=layer(0,70,190,'#2a3f73',0,-10);s+=layer(0,100,260,'#142351',.12,-30);
  /* the tall tower */
  s+='<g><rect x="500" y="130" width="58" height="480" fill="#0a1330"/><rect x="510" y="96" width="38" height="40" fill="#0a1330"/><rect x="520" y="62" width="18" height="40" fill="#0a1330"/><rect x="527" y="30" width="4" height="40" fill="#0a1330"/>';
  for(let wy=140;wy<590;wy+=12)for(let wx=506;wx<552;wx+=9)if(r()<.5)s+='<rect x="'+wx+'" y="'+wy+'" width="3" height="6" fill="#e2efff" opacity="'+(.4+r()*.5).toFixed(2)+'"/>';s+='</g>';
  s+=layer(0,60,150,'#070d22',.2,-5);
  s+='<rect y="'+(H-160)+'" width="'+W+'" height="160" fill="url(#hz)"/>';
  return '<svg class="sky" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="xMidYMax slice" aria-hidden="true">'+s+'</svg>'}
})();
