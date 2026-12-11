import {projectedTexture} from './die-textures.mjs?v=dice-gallery-1';
import {throwPose} from './roll-stage.mjs';
// Canvas 2D projection of a numbered icosahedron. No shaders, assets, or physics downloads.
const phi=(1+Math.sqrt(5))/2;
const vertices=[];
for(const a of [-1,1])for(const b of [-phi,phi])vertices.push([0,a,b],[a,b,0],[b,0,a]);
const minus=(a,b)=>a.map((v,i)=>v-b[i]);
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0);
const unit=a=>{const m=Math.hypot(...a);return a.map(v=>v/m);};
const adjacent=(a,b)=>Math.abs(Math.hypot(...minus(vertices[a],vertices[b]))-2)<1e-8;
const mesh=[];
for(let a=0;a<vertices.length;a++)for(let b=a+1;b<vertices.length;b++)for(let c=b+1;c<vertices.length;c++){
 if(adjacent(a,b)&&adjacent(b,c)&&adjacent(c,a)){
  const normal=unit(cross(minus(vertices[b],vertices[a]),minus(vertices[c],vertices[a])));
  mesh.push({indices:[a,b,c],normal:dot(normal,vertices[a])>0?normal:normal.map(v=>-v)});
 }
}
// Number opposing faces to add to 21, as on a physical d20.
export const faces=Array(20);
const assigned=new Set();
let number=1;
for(const f of mesh){
 if(assigned.has(f))continue;
 const opposite=mesh.find(g=>dot(f.normal,g.normal)<-.9999);
 assigned.add(f);assigned.add(opposite);
 faces[number-1]=f;faces[20-number]=opposite;
 number++;
}
export function landingFrame(face){
 const f=faces[face-1];if(!f)throw new RangeError('Invalid d20 face');
 const z=f.normal;
 let x=unit(minus(vertices[f.indices[1]],vertices[f.indices[0]])),y=cross(z,x);
 if(dot(y,minus(vertices[f.indices[2]],vertices[f.indices[0]]))<0){
  x=x.map(v=>-v);y=y.map(v=>-v);
 }
 return v=>[dot(v,x),dot(v,y),dot(v,z)];
}
function rotate([x,y,z],ax,ay,az=0){
 const c=Math.cos(ax),s=Math.sin(ax),u=Math.cos(ay),v=Math.sin(ay);
 const q=y*c-z*s,r=y*s+z*c;
 const X=x*u+r*v,C=Math.cos(az),S=Math.sin(az);
 return [X*C-q*S,X*S+q*C,-x*v+r*u];
}
function shade(hex,amount){
 const n=parseInt(hex.slice(1),16);
 const f=x=>Math.max(0,Math.min(255,Math.round(x*amount)));
 return 'rgb('+[f(n>>16),f(n>>8&255),f(n&255)].join(',')+')';
}
function project(base,norm,cx,cy,radius,ax,ay,az=0){
 const points=base.map(p=>rotate(p,ax,ay,az));
 return faces.map((f,i)=>({f,i,z:rotate(norm[i],ax,ay,az)})).filter(row=>row.z[2]>0)
  .sort((a,b)=>a.z[2]-b.z[2]).map(({f,i,z})=>({
   number:i+1,normal:z,
   screen:f.indices.map(n=>{const [x,y,depth]=points[n],s=radius*.58*(5/(5-depth*.44));return [cx+x*s,cy-y*s];})
  }));
}
export function settledDie(face,cx,cy,radius){
 const land=landingFrame(face);
 return project(vertices.map(land),faces.map(f=>land(f.normal)),cx,cy,radius,0,0);
}
export function portableRoll(slot,face,theme,{duration=880,travel=.23,hero=false,kind=null,simple=false,onLand=()=>{}}={}){
 const canvas=document.createElement('canvas');
 const w=slot.clientWidth,h=slot.clientHeight;
 if(!w||!h)return false;
 const d=simple?1:Math.min(2,window.devicePixelRatio||1);
 canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
 canvas.className='portable-d20';canvas.setAttribute('aria-hidden','true');
 const ctx=canvas.getContext('2d');
 if(!ctx)return false;
 ctx.scale(d,d);
 const land=landingFrame(face), baseRadius=Math.min(w,h)*(hero ? .36 : .265), start=performance.now();
 const base=vertices.map(land),norm=faces.map(f=>land(f.normal));
 const render=t=>{
  const motion=Math.pow(1-t,1.6),ax=motion*7.1,ay=motion*11.7;
  const p=kind?throwPose(t,w,h,kind):{x:w*(.5-motion*travel),y:h*.47-Math.abs(Math.sin(t*Math.PI*3))*Math.min(24,h*.16)*motion,radius:baseRadius,ax,ay,az:0,shadow:1};
  const {x:cx,y:cy,radius}=p;
  ctx.clearRect(0,0,w,h);
  ctx.fillStyle='#0c102077';ctx.beginPath();
  ctx.ellipse(cx,h*(kind ? .80 : hero ? .79 : .74),radius*.78*p.shadow,radius*.17*p.shadow,0,0,Math.PI*2);ctx.fill();
  for(const {number,normal:z,screen} of project(base,norm,cx,cy,radius,p.ax,p.ay,p.az)){
   ctx.beginPath();
   screen.forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y));
   ctx.closePath();
   const light=.79+.18*z[2]+.20*z[1]-.13*z[0];
   if(kind&&!simple){
    const grad=ctx.createLinearGradient(cx-radius,cy-radius,cx+radius,cy+radius);
    const finish=theme.texture;
    const highlight=finish==='grid'?.065:finish==='resin'?.30:finish==='brushed'?.23:.16;
    const shadow=finish==='grid'?.05:finish==='resin'?.22:.13;
    grad.addColorStop(0,shade(theme.background,light+highlight));
    if(finish==='brushed')grad.addColorStop(.42,shade(theme.background,light+.06));
    grad.addColorStop(1,shade(theme.background,light-shadow));
    ctx.fillStyle=grad;
   }else ctx.fillStyle=shade(theme.background,light);
   ctx.fill();
   if(!simple&&theme.texture&&typeof Path2D==='function'){
    ctx.save();ctx.clip();ctx.lineCap='round';
    for(const mark of projectedTexture(theme.texture,number,screen)){
     const stroke=new Path2D();stroke.moveTo(...mark.from);stroke.lineTo(...mark.to);
     ctx.strokeStyle=mark.color;ctx.lineWidth=mark.width;ctx.stroke(stroke);
    }
    ctx.restore();
   }
   ctx.strokeStyle=theme.edge;ctx.lineWidth=hero ? .7 : 1.1;ctx.stroke();
   if(z[2]<.43)continue;
   const [x,y]=screen.reduce(([x,y],p)=>[x+p[0]/3,y+p[1]/3],[0,0]);
   const clearance=Math.min(...screen.map(([a,b],i)=>{
    const [c,d]=screen[(i+1)%3],dx=c-a,dy=d-b;
    return Math.abs(dx*(y-b)-dy*(x-a))/Math.hypot(dx,dy);
   }));
   const fontSize=Math.floor(Math.min(radius*(.23+.27*z[2]),clearance*1.8)*(kind&&z[2]<.95?.75:1));
   if(fontSize<6)continue;
   ctx.save();ctx.clip();
   ctx.font='bold '+fontSize+'px Georgia, serif';
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=theme.foreground;
   if(kind&&z[2]<.95)ctx.globalAlpha=.82;
   ctx.lineJoin='round';ctx.strokeStyle='#151821';ctx.lineWidth=Math.max(1,fontSize*.115);
   ctx.strokeText(String(number),x,y);
   ctx.fillText(String(number),x,y);
   ctx.restore();
  }
 };
 render(duration>0?0:1);
 slot.append(canvas);slot.dataset.renderer='portable';
 if(duration<=0){onLand();return true;}
 function frame(now){
  if(!canvas.isConnected)return;
  try{const t=Math.min(1,(now-start)/duration);render(t);if(t<1)requestAnimationFrame(frame);else onLand();}
  catch{canvas.remove();delete slot.dataset.renderer;onLand();}
 }
 requestAnimationFrame(frame);
 return true;
}
