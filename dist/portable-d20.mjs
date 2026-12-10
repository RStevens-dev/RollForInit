// Canvas 2D projection of a numbered icosahedron. No shaders, assets, or physics downloads.
const phi=(1+Math.sqrt(5))/2;
const vertices=[];
for(const a of [-1,1])for(const b of [-phi,phi])vertices.push([0,a,b],[a,b,0],[b,0,a]);
const minus=(a,b)=>a.map((v,i)=>v-b[i]);
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0);
const unit=a=>{const m=Math.hypot(...a);return a.map(v=>v/m);};
const adjacent=(a,b)=>Math.abs(Math.hypot(...minus(vertices[a],vertices[b]))-2)<1e-8;
export const faces=[];
for(let a=0;a<vertices.length;a++)for(let b=a+1;b<vertices.length;b++)for(let c=b+1;c<vertices.length;c++){
 if(adjacent(a,b)&&adjacent(b,c)&&adjacent(c,a)){
  const normal=unit(cross(minus(vertices[b],vertices[a]),minus(vertices[c],vertices[a])));
  faces.push({indices:[a,b,c],normal:dot(normal,vertices[a])>0?normal:normal.map(v=>-v)});
 }
}
export function landingFrame(face){
 const f=faces[face-1];if(!f)throw new RangeError('Invalid d20 face');
 const z=f.normal,x=unit(minus(vertices[f.indices[1]],vertices[f.indices[0]])),y=cross(z,x);
 return v=>[dot(v,x),dot(v,y),dot(v,z)];
}
function rotate([x,y,z],ax,ay){
 const c=Math.cos(ax),s=Math.sin(ax),u=Math.cos(ay),v=Math.sin(ay);
 const q=y*c-z*s,r=y*s+z*c;
 return [x*u+r*v,q,-x*v+r*u];
}
function shade(hex,amount){
 const n=parseInt(hex.slice(1),16);
 const f=x=>Math.max(0,Math.min(255,Math.round(x*amount)));
 return 'rgb('+[f(n>>16),f(n>>8&255),f(n&255)].join(',')+')';
}
export function portableRoll(slot,face,theme){
 const canvas=document.createElement('canvas');
 const w=slot.clientWidth,h=slot.clientHeight;
 if(!w||!h)return false;
 const d=Math.min(2,window.devicePixelRatio||1);
 canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
 canvas.className='portable-d20';canvas.setAttribute('aria-hidden','true');
 const ctx=canvas.getContext('2d');
 if(!ctx)return false;
 ctx.scale(d,d);
 const land=landingFrame(face), radius=Math.min(w,h)*.265, start=performance.now(),duration=880;
 const base=vertices.map(land),norm=faces.map(f=>land(f.normal));
 const render=t=>{
  const motion=Math.pow(1-t,1.6), ax=motion*7.1,ay=motion*11.7;
  const cx=w*(.5-motion*.23),lift=Math.abs(Math.sin(t*Math.PI*3))*24*motion,cy=h*.47-lift;
  const points=base.map(p=>rotate(p,ax,ay));
  ctx.clearRect(0,0,w,h);
  ctx.fillStyle='#08100a55';ctx.beginPath();
  ctx.ellipse(cx,h*.74,radius*.78,radius*.17,0,0,Math.PI*2);ctx.fill();
  const lit=faces.map((f,i)=>({f,i,z:rotate(norm[i],ax,ay)})).filter(row=>row.z[2]>0).sort((a,b)=>a.z[2]-b.z[2]);
  for(const {f,i,z} of lit){
   const screen=f.indices.map(n=>{const [x,y,depth]=points[n],s=radius*.58*(5/(5-depth*.44));return [cx+x*s,cy-y*s];});
   ctx.beginPath();
   screen.forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y));
   ctx.closePath();
   ctx.fillStyle=shade(theme.background,.79+.18*z[2]+.2*z[1]-.13*z[0]);ctx.fill();
   ctx.strokeStyle=theme.edge;ctx.lineWidth=1.1;ctx.stroke();
   if(z[2]<.33)continue;
   const [x,y]=screen.reduce(([x,y],p)=>[x+p[0]/3,y+p[1]/3],[0,0]);
   ctx.font='bold '+Math.round(radius*(.28+.25*z[2]))+'px Georgia, serif';
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=theme.foreground;
   ctx.fillText(String(i+1),x,y);
  }
 };
 render(0);
 slot.append(canvas);slot.dataset.renderer='portable';
 function frame(now){
  if(!canvas.isConnected)return;
  try{const t=Math.min(1,(now-start)/duration);render(t);if(t<1)requestAnimationFrame(frame);}
  catch{canvas.remove();delete slot.dataset.renderer;}
 }
 requestAnimationFrame(frame);
 return true;
}
