// Coordinates are barycentric, so the marks stay on their face as it turns.
const cache=new Map();
function marks(type,face){
 const key=type+':'+face;if(cache.has(key))return cache.get(key);
 let n=Math.imul(face,374761393)>>>0;
 const rand=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
 const rows=[];
 const line=(u,v,x,y,color,width)=>rows.push({u,v,x,y,color,width});
 if(type==='grid'){
  for(let k=.14;k<.87;k+=.14){
   const ink=k>.40&&k<.44?'#b1ddff79':'#abd8ff48';
   line(k,.035,k,.94-k,ink,.56);
   line(.035,k,.94-k,k,ink,.56);
  }
 }else if(type==='brushed'){
  // The chipped crimson coating reveals short strokes of silver under the rim.
  for(let j=0;j<12;j++){
   const k=.07+j*.054,v=.035+rand()*.065;
   line(k,v,Math.min(k+.02+rand()*.072,.93-v),v,j%3?'#ffd4bd78':'#fff4dcbd',j%3?.63:1.05);
  }
  line(.09,.075,.16,.094,'#460b1a9a',1.4);
  line(.065,.51,.10,.54,'#ffd9c887',.68);
 }else if(type==='resin'){
  // Broken, curved bands inside the face, not a printed surface pattern.
  for(let j=0;j<3;j++){
   const offset=j*.13;
   const points=[[.045+offset,.62-offset],[.14+offset,.49-offset],[.18+offset,.32-offset],[.27+offset,.20-offset/2],[.36+offset,.09-offset/4]];
   for(let i=1;i<points.length;i++)line(...points[i-1],...points[i],['#ffcf705d','#ffb84258','#ffe5a23b'][j],3.4-j*.6);
  }
  line(.07,.76,.09,.82,'#fff1ba94',1.25);
 }else if(['galaxy','speckle'].includes(type)){
  for(let j=0;j<(type==='galaxy'?12:20);j++){
   let u=.09+.71*rand(),v=.09+.71*rand();
   if(u+v>.88){u=.89-u;v=.89-v;}
   const galaxy=type==='galaxy',bright=galaxy&&j%4===0;
   const color=galaxy?(bright?'#fff6dbb0':j%3?'#a88aff75':'#68baf766'):['#bdf3d9b0','#09241cb0','#dcf4d981'][j%3];
   line(u,v,Math.min(u+(bright?.025:.006),.96-v),v,color,galaxy?(bright?1.29:.7):.75+rand()*1.2);
   if(bright)line(u,v-.02,u,v+.02,color,.65);
  }
  if(type==='galaxy')for(const [i,t] of [.25,.35,.45].entries())line(.12,t,.42,t-.12,['#7342cf7b','#b662ce57','#6f5cdb72'][i],4.9-i*.8);
 }
 if(cache.size<100)cache.set(key,rows);
 return rows;
}
export function projectedTexture(type,face,[a,b,c]){
 const pos=(u,v)=>[a[0]+(b[0]-a[0])*u+(c[0]-a[0])*v,a[1]+(b[1]-a[1])*u+(c[1]-a[1])*v];
 return marks(type,face).map(({u,v,x,y,color,width})=>({from:pos(u,v),to:pos(x,y),color,width}));
}
