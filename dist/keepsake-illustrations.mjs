// Immutable crop positions for the studio prop sheets. Item IDs are independent of art.
const sheets=[
 ['mug','clip','key','beige-mouse','red-floppy','ethernet-knot','screws-tin','three-button-remote','rubber-duck','tiny-usb','console-manual','visitor-badge'],
 ['pink-spirit-level','tiny-caution-cone','brass-tape','plant-watering-can','fire-door-wedge','squeaky-cart-wheel','hazard-label-roll','visitors-bell','name-badge-blank','pocket-date-stamp','lost-and-found-glove','hold-music-cassette'],
 ['reception-number-wheel','wallphone-receiver','vip-lanyard','foam-mic-crown','vip-seating-chart','light-stick','silent-clapper','confetti-popper','audience-tally','call-sheet-clipboard','redaction-roller','rubber-approval-stamp'],
 ['conference-hourglass','emergency-gavel','escalation-envelope','budget-calculator','change-request-trophy']
];
const side=176;
const art=new Map(sheets.flatMap((ids,i)=>{
 const cols=i===3?3:4,rows=i===3?2:3;
 return ids.map((id,j)=>[id,Object.freeze({sheet:i+1,x:j%cols*side,y:Math.floor(j/cols)*side,size:side,width:cols*side,height:rows*side})]);
}));
const styles=new Set(['professional','cartoon','pencil']);
export function keepsakeSprite(id,style='professional'){
 const tile=art.get(id);
 if(!tile)return null;
 const theme=styles.has(style)?style:'professional';
 return {...tile,url:new URL('./desk-art/objects/'+theme+'-'+tile.sheet+'.webp',import.meta.url)};
}
export function keepsakeIllustration(id,style='professional'){
 const tile=keepsakeSprite(id,style);
 if(!tile)return '';
 const {url,x,y,size,width,height}=tile;
 const uri=url.href.replaceAll('&','&amp;').replaceAll('"','&quot;');
 return '<svg class="keepsake-vector" xmlns="http://www.w3.org/2000/svg" viewBox="'+[x,y,size,size].join(' ')+'" width="152" height="152" role="presentation" aria-hidden="true" focusable="false" overflow="hidden"><image href="'+uri+'" x="0" y="0" width="'+width+'" height="'+height+'"/></svg>';
}
