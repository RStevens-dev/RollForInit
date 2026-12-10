import {colorSet} from './themes.mjs';
export const notation=face=>{
 if(!Number.isInteger(face)||face<1||face>20)throw new RangeError('Invalid d20 face');
 return '1d20@'+face;
};
let box, canvasMount, activeTheme, library, unavailable=false, active=false;
export function rendererMode({reduced=false,touch=false,lightweight=false}={}){
 return reduced?'static':touch||lightweight?'portable':'physics';
}
function deadline(promise,ms){
 let timer;
 return Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Dice did not settle')),ms);})]).finally(()=>clearTimeout(timer));
}
function attach(slot){
 if(!canvasMount){
  canvasMount=document.createElement('div');
  canvasMount.id='physics-d20';
  canvasMount.setAttribute('aria-hidden','true');
 }
 slot.append(canvasMount);
}
export function parkDice(){canvasMount?.remove();}
export function preloadDice(){
 if(!unavailable&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  library??=import('./vendor/dice-box-threejs-0.0.12.mjs');
  library.catch(()=>{unavailable=true;});
 }
}
export async function tumble(slot,face,theme){
 if(unavailable||active||!slot?.isConnected||matchMedia('(prefers-reduced-motion: reduce)').matches)return false;
 const expected=notation(face);
 active=true;
 try{
  attach(slot);
  const w=canvasMount.clientWidth,h=canvasMount.clientHeight;
  if(!w||!h)throw Error('Empty dice tray');
  if(!box){
   library??=import('./vendor/dice-box-threejs-0.0.12.mjs');
   const {default:DiceBox}=await deadline(library,2500);
   if(!slot.isConnected){parkDice();return false;}
   box=new DiceBox('#physics-d20',{sounds:false,shadows:true,theme_surface:'green-felt',
    theme_customColorset:colorSet(theme),baseScale:Math.max(50,Math.min(95,Math.min(w,h)*.41)),strength:.72,light_intensity:.8});
   // The slot is reparented between tickets. Size it just before each throw.
   box.resizeWorld=()=>{};
   await deadline(box.initialize(),1200);
   box.renderer.domElement.addEventListener('webglcontextlost',()=>{unavailable=true;}, {once:true});
   activeTheme=theme.id;
  }else{
   if(box.renderer.domElement.width!==w||box.renderer.domElement.height!==h)box.setDimensions({x:w,y:h});
   if(activeTheme!==theme.id){
    await deadline(box.updateConfig({theme_customColorset:colorSet(theme)}),1200);
    activeTheme=theme.id;
   }
  }
  if(!slot.isConnected){parkDice();return false;}
  slot.dataset.renderer='webgl';
  const result=await deadline(box.roll(expected),6000);
  if(result?.total!==face||unavailable)throw Error('Dice face did not match the game result');
  return true;
 }catch{
  unavailable=true;
  if(box){box.running=false;box.rolling=false;}
  parkDice();
  delete slot.dataset.renderer;
  return false;
 }finally{active=false;}
}
