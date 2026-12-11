// Coordinates are barycentric, so the marks stay on their face as it turns.
const cache=new Map();
function marks(type,face){
 const key=type+':'+face;if(cache.has(key))return cache.get(key);
 let n=Math.imul(face,374761393)>>>0;
 const rand=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
 const rows=[];
 const line=(u,v,x,y,color,width)=>rows.push({u,v,x,y,color,width});
 if(type==='grid'||type==='brushed'){
  const grid=type==='grid',step=grid?.19:.09;
  for(let k=step;k<.87;k+=step){
   line(k,.04,k,.93-k,grid?'#b1ddff66':'#ffe6c83d',grid?.7:.45);
   if(grid)line(.04,k,.93-k,k,'#b1ddff66',.7);
  }
 }else if(['galaxy','resin','speckle'].includes(type)){
  for(let j=0;j<(type==='galaxy'?12:9);j++){
   let u=.09+.71*rand(),v=.09+.71*rand();
   if(u+v>.88){u=.89-u;v=.89-v;}
   const galaxy=type==='galaxy',bright=galaxy&&j%4===0,grain=type==='speckle';
   const color=galaxy?(bright?'#fff6dbb0':j%3?'#a88aff9c':'#68baf78c'):grain?(j%2?'#c8f0d06b':'#09241c88'):'#ffe7a166';
   const width=bright?1.29:grain?1.1:type==='resin'?1:.7;
   line(u,v,Math.min(u+(type==='resin'?.12:bright?.025:.006),.96-v),v,color,width);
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
