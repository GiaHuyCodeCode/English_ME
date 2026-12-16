// Tiny pixel-art toolkit for the concept: draw at low-res, CSS scales it up crisp.
const P={ink:'#0b0d18',wall:'#151a2e',wall2:'#1b2140',brick:'#222a4c',line:'#0f1326',gold:'#f1c583',gold2:'#dba536',cream:'#f6efe4',teal:'#2fa89c',tealL:'#7ff0d0',wood:'#8a5a34',woodL:'#b07a44',woodD:'#3d2514',iron:'#64707e',ruby:'#e5484d',blue:'#4f7fe0',pink:'#f2678e'};
function rnd(s){return()=> (s=(s*16807)%2147483647)/2147483647}
function spr(g,rows,map,x,y,sc=1){rows.forEach((r,j)=>[...r].forEach((c,i)=>{if(map[c]){g.fillStyle=map[c];g.fillRect(x+i*sc,y+j*sc,sc,sc)}}))}
function bricks(g,w,h){g.fillStyle=P.wall;g.fillRect(0,0,w,h);for(let y=0;y<h;y+=8){for(let x=((y/8)%2)*8-8;x<w;x+=16){g.fillStyle=((x*7+y*3)%5)?P.brick:P.wall2;g.fillRect(x+1,y+1,14,6)}}}
function vignette(g,w,h){const r=g.createRadialGradient(w/2,h*.45,h*.2,w/2,h*.45,h*.95);r.addColorStop(0,'rgba(11,13,24,0)');r.addColorStop(1,'rgba(11,13,24,.88)');g.fillStyle=r;g.fillRect(0,0,w,h)}
const CHEST=[
'..mmmmmmmmmmmm..',
'.mLLLLLLLLLLLLm.',
'mLLLLLLLLLLLLLLm',
'mLLsLLLLLLLLsLLm',
'mttttttttttttttm',
'mBBBBBttBBBBBBBm',
'mBBsBBkkBBBBsBBm',
'mBBBBBkkBBBBBBBm',
'mBBBBBBBBBBBBBBm',
'mBBsBBBBBBBBsBBm',
'.mmmmmmmmmmmmmm.'];
function chest(g,x,y,k,sc=1){const m={THUONG:{B:P.wood,L:P.woodL,t:P.iron,s:P.woodD},KHAM:{B:'#1d6b66',L:P.teal,t:P.gold2,s:'#0d3532'},SAO:{B:P.gold2,L:'#f6cf6b',t:'#fff1b8',s:'#5e4010'}}[k];
spr(g,CHEST,{m:P.ink,k:P.gold,...m},x,y,sc)}
function runes(g,cx,cy,rx,ry,col,t=0,n=12){g.strokeStyle=col;g.lineWidth=1;g.beginPath();g.ellipse(cx,cy,rx,ry,0,0,7);g.stroke();g.beginPath();g.ellipse(cx,cy,rx*.72,ry*.72,0,0,7);g.stroke();
for(let i=0;i<n;i++){const a=i/n*6.283+t,x=cx+Math.cos(a)*rx*.86,y=cy+Math.sin(a)*ry*.86;g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),2,2)}}
function motes(g,w,h,seed,col,n=40){const r=rnd(seed);for(let i=0;i<n;i++){g.fillStyle=col;g.globalAlpha=.3+r()*.7;g.fillRect(Math.floor(r()*w),Math.floor(r()*h),1,1)}g.globalAlpha=1}
function torch(g,x,y){spr(g,['..o..','.ooo.','.oyo.','..b..','..b..','..b..','..b..'],{o:'#f2783a',y:'#ffe08a',b:P.woodD},x,y);const r=g.createRadialGradient(x+2,y+2,0,x+2,y+2,34);r.addColorStop(0,'rgba(242,120,58,.35)');r.addColorStop(1,'rgba(242,120,58,0)');g.fillStyle=r;g.fillRect(x-34,y-34,70,70)}
