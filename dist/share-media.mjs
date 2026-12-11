import {getTheme} from './themes.mjs';
const colors={galaxy:['#1b1631','#d0beff'],night:['#15191f','#e5ac86'],helpdesk:['#14373a','#68e1d7'],amber:['#28170b','#ffbc65'],red:['#32151d','#ff9d90'],blueprint:['#111f3b','#a5d3ff']};
const clean=s=>String(s??'').replace(/[\u0000-\u001f\u007f]/g,' ').trim().slice(0,260);
function drawing(input,w,h,ms=null){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d');if(!g)throw Error('Image export is unavailable.');
 const selected=typeof input.theme==='string'?input.theme:input.theme?.id;
 const t={...getTheme(selected),...(typeof input.theme==='object'?input.theme:{})},[bg,ink]=colors[t.id]??colors.night;
 const compact=w<h,m=compact?60:78,ch=input.kind==='challenge',review=input.kind==='review',badge=input.kind==='badge';
 function text(s,x,y,size,color=ink,serif=false,lines=1,max=w-2*m){
  g.font='700 '+size+'px '+(serif?'Georgia, serif':'ui-monospace, monospace');g.fillStyle=color;g.textAlign='left';g.textBaseline='alphabetic';
  const rows=[];let current='';
  for(const word of clean(s).split(/\s+/)){const next=current?current+' '+word:word;if(current&&g.measureText(next).width>max){rows.push(current);current=word;}else current=next;}
  if(current)rows.push(current);
  rows.slice(0,lines).forEach((r,i)=>{let line=r+(i===lines-1&&rows.length>lines?'…':'');while(line.length>1&&g.measureText(line).width>max)line=line.slice(0,-2)+'…';g.fillText(line,x,y+i*size*1.17);});
 }
 function die(x,y,r,face,angle){
  g.save();g.translate(x,y);g.rotate(angle);g.scale(r,r);
  const p=[[-.82,-.52],[0,-.96],[.82,-.52],[.88,.48],[0,.96],[-.88,.48]],q=[-.5,-.26],u=[.5,-.26],v=[0,.58];
  const a=[[p[0],p[1],q],[p[1],u,q],[p[1],p[2],u],[p[0],q,p[5]],[p[2],p[3],u],[p[5],q,v,p[4]],[p[3],p[4],v,u],[q,u,v]];const shades=[.15,.24,.17,-.14,-.2,-.25,-.31,0];
  for(let i=0;i<a.length;i++){g.beginPath();a[i].forEach(([x,y],j)=>j?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=t.background;g.fill();g.fillStyle=(shades[i]<0?'rgba(0,0,0,':'rgba(255,255,255,')+Math.abs(shades[i])+')';g.fill();g.strokeStyle=t.edge;g.lineWidth=.018;g.stroke();}
  g.fillStyle=t.foreground;g.font='bold .43px Georgia';g.textAlign='center';g.textBaseline='middle';g.fillText(String(face),0,.002);g.restore();
 }
 function draw(elapsed=ms){
  g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=ink;g.globalAlpha=.10;
  for(let i=35;i<w;i+=29)for(let j=35;j<h;j+=29)g.fillRect(i,j,2,2);
  g.globalAlpha=1;g.strokeStyle=ink;g.lineWidth=3;g.strokeRect(28,28,w-56,h-56);
  if(badge&&!compact){
   text('NO EXPERIENCE PREFERRED',m,114,39);
   text('PERSONNEL FILE / APPOINTMENT NOTICE',m,158,23);
   g.fillStyle='#f4e6c8';g.fillRect(m,238,w-2*m,568);
   g.fillStyle='#24594a';g.fillRect(m,238,w-2*m,19);
   text('IT SERVICE DESK',m+42,332,30,'#325047');
   text('Permanent badge',m+42,459,73,'#1d2a25',true,1,w-2*m-84);
   text('APPROVED',m+42,594,75,'#24594a');
   g.fillStyle='#24594a';g.fillRect(m+42,641,w-2*m-84,2);
   text(input.badgeRecord,m+42,711,33,'#273832');
   text('FILED BY DEV / SERVICE DESK',m+42,766,23,'#325047');
   text(input.score,m,898,26);
   text('IT SERVICE DESK / PROBATION COMPLETE',m,1000,24);
   return;
  }
  g.fillStyle=ink;g.fillRect(m,171,w-m*2,2);
  const rolling=elapsed!==null&&elapsed<950,p=elapsed===null?1:Math.min(1,elapsed/950);
  text('NO EXPERIENCE PREFERRED',m,108,compact?29:38);
  text(compact?'THE D20 INCIDENT REPORT':ch?'CHALLENGE BRIEF':review?'PERSONNEL FILE / PROBATION REVIEW':'HELP DESK / INCIDENT RECEIPT',m,148,compact?21:24);
  const face=ch?'?':rolling?1+Math.floor(elapsed/52)%20:(input.face??'?');
  if(compact){
   text(input.title,m,270,52,'#fff4e0',true,2);
   text(rolling?'ROLLING D20':input.subtitle,m,414,25,ink,false,2);
   die(w/2-(1-p)*115,650-Math.abs(Math.sin(p*10))*45*(1-p),158,face,(1-p)*11);
   text(rolling?'MAKE THE CALL':('ROLLED '+face),m,940,32);
   text(rolling?'The office will remember.':input.quote,m,1000,32,'#fff4e0',true,3);
  }else{
   if(!review)die(873,324,116,face,0);
   text(input.title,m,289,review?80:67,'#fff4e0',true,2,review?w-m*2:650);
   text(input.subtitle,m,480,31,ink,false,2);
   g.fillStyle=ink;g.fillRect(m,557,5,128);
   text(ch?'Same tickets. Same dice. Your call.':input.quote,m+28,595,43,'#fff4e0',true,3,w-m*2-32);
   if(review)text(input.score,m,817,26,ink,false,2);
   text(input.code?'SHIFT '+input.code:'IT SERVICE DESK',m,941,25);
  }
  text('IT SERVICE DESK / '+t.name.toUpperCase(),m,h-55,compact?19:22);
 }
 return {c,draw};
}
export function makeCard(input){
 const {c,draw}=drawing(input,1080,1080);draw();
 return new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error('Image export failed. The challenge link still works.')),'image/png'));
}
export function canMakeClip(){
 return typeof globalThis.MediaRecorder==='function'
   && typeof globalThis.HTMLCanvasElement?.prototype.captureStream==='function';
}
export async function makeClip(input){
 const {c,draw}=drawing(input,720,1280,0);
 const fail='This browser cannot record a clip. You can still save the receipt image.';
 if(!canMakeClip())throw Error(fail);
 draw(0);const stream=c.captureStream(30);
 const type=['video/mp4','video/webm;codecs=vp8','video/webm'].find(m=>MediaRecorder.isTypeSupported?.(m));
 let rec;try{rec=new MediaRecorder(stream,type?{mimeType:type,videoBitsPerSecond:2200000}:undefined);}
 catch{stream.getTracks().forEach(t=>t.stop());throw Error(fail);}
 return new Promise((resolve,reject)=>{
  const data=[];let raf,guard,finished=false;
  const finish=(error,blob)=>{if(finished)return;finished=true;cancelAnimationFrame(raf);clearTimeout(guard);stream.getTracks().forEach(t=>t.stop());error?reject(Error(fail)):resolve(blob);};
  rec.ondataavailable=e=>{if(e.data.size)data.push(e.data);};rec.onerror=()=>finish(true);
  rec.onstop=()=>{const blob=new Blob(data,{type:rec.mimeType||type||'video/webm'});finish(!blob.size,blob);};
  guard=setTimeout(()=>finish(true),6800);
  try{rec.start();}catch{finish(true);return;}
  const start=performance.now();
  const loop=now=>{if(finished)return;try{draw(now-start);if(now-start<3250)raf=requestAnimationFrame(loop);else rec.stop();}catch{finish(true);}};
  raf=requestAnimationFrame(loop);
 });
}
export function saveBlob(blob,filename='no-experience-preferred.png'){
 if(blob.type.startsWith('video/'))filename=filename.replace(/\.[^.]+$/,'')+(blob.type.startsWith('video/mp4')?'.mp4':'.webm');
 const href=URL.createObjectURL(blob),a=document.createElement('a');a.href=href;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(href),60000);return filename;
}
// Call directly from a click so the clipboard retains user activation.
export async function copyShareText(text,api=globalThis.navigator){
 if(!api?.clipboard?.writeText)return false;
 try{await api.clipboard.writeText(text);return true;}catch{return false;}
}
export function nativeShareAvailable(data,api=globalThis.navigator){
 try{
  return typeof api?.share==='function'&&(typeof api.canShare==='function'?api.canShare(data):!data.files?.length);
 }catch{return false;}
}
export async function nativeShare(data,api=globalThis.navigator){
 if(!nativeShareAvailable(data,api))return 'unavailable';
 try{await api.share(data);return 'shared';}
 catch(e){return e?.name==='AbortError'?'cancelled':'unavailable';}
}
export async function shareLink({title='No Experience Preferred',text='',url='',files=[]}={}){
 const copy=[text,url].filter(Boolean).join('\n'),base={title,text,url};
 if(typeof navigator.share==='function'){
  try{const data=files.length&&navigator.canShare?.({...base,files})?{...base,files}:base;await navigator.share(data);return {method:'share',text:copy};}
  catch(e){if(e?.name==='AbortError')return {method:'cancel',text:copy};}
 }
 try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(copy);return {method:'copy',text:copy};}}catch{}
 return {method:'manual',text:copy};
}
