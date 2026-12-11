// Hand-authored SVG keepsakes. Geometry, colors and inscription are independent of the browser state.
const hues={
 blue:['#61a0b9','#326780','#18394d'],red:['#dd7462','#ae4039','#6c272a'],
 green:['#9abe91','#54875f','#28513e'],yellow:['#f1cf7e','#c59644','#774c2c'],
 pink:['#e598bb','#b95b88','#743955'],orange:['#f5a15e','#ca6539','#843729'],
 violet:['#ad97c8','#735e91','#463759'],steel:['#c2d0d4','#8297a0','#4a5c68'],
 paper:['#f5e4c1','#d1b991','#92744b'],dark:['#77838e','#46535f','#252e3a']
};
const art={
 'beige-mouse':['paper',(p,l,c,t)=>p('M26 23C26 13 31 12 37 14S43 8 49 8s9 5 5 7c-3 2-6 0-5-2','none',2.25)+p('M15 49c0-12 3-24 11-26 11-4 20 6 22 20 2 9-5 13-17 13-10 0-16-3-16-7z',0)+l('M26 23l-1 15 21 0M33 22l-1 16')+c(30,31,2,2)+t('RETURN',29,49,4)],
 'red-floppy':['red',(p,l,c,t)=>p('M11 10h37l6 6v37H11z',0)+p('M20 11h23v17H20z','steel')+p('M33 13h6v11h-6z',2)+p('M18 34h29v17H18z','paper')+t('ONE GOOD',32,41,4)+t('COPY',32,47,4)],
 'ethernet-knot':['blue',(p,l,c)=>p('M15 41c3-9 28-3 30-18 1-11-13-11-16-4-2 5 13 10 21 18 9 14-18 21-27 11C10 34 38 26 43 40c5 11-22 14-25 10','none',7)+p('M6 33l11 2-2 11-11-2zM48 44l8-6 7 9-8 7z','steel')+l('M7 37l8 2M7 41l8 2M54 44l5 5')],
 'screws-tin':['green',(p,l,c,t)=>p('M9 27l12-10 33 6 2 21-9 7-35-5z',0)+p('M9 27l35 6 10-10M44 33l3 18','none')+p('M16 28l20 4 1 10-19-3z','paper')+t('MINTS?',27,37,4)+p('M43 18l6-1 1-3-4-1-6 5 1 5 4-1z','steel')],
 'three-button-remote':['dark',(p,l,c,t)=>p('M24 7h16l7 44c1 8-25 11-27 3z',0)+p('M27 10h11l1 6H26z','steel')+c(32,23,3,'orange')+c(32,33,3,'green')+c(33,44,3,'red')+l('M25 53h14')],
 'rubber-duck':['yellow',(p,l,c)=>p('M8 38c7 4 9 0 12 1 4-7 8-9 11-9-3-2-5-6-3-11 5-12 21-9 23 1l9 3-1 6-10 2c-2 5-4 8-6 11-3 11-28 14-35 2z',0)+p('M49 20l10 2 2 4-3 4-8-1z','orange')+p('M15 46c8 3 17 2 21-3 1-4-3-6-7-5','none')+c(43,21,1.9,2)],
 'tiny-usb':['green',(p,l,c,t)=>p('M10 27l10-10 29 7 4 19-12 7-30-7z',0)+p('M47 27l12 2 3 12-10 1z','steel')+l('M53 32l5 1m-4 4l5 1')+p('M17 25l22 5 1 11-22-5z','paper')+t('DEMO',28,34,4)+l('M14 28l1 11')],
 'console-manual':['yellow',(p,l,c,t)=>p('M13 16l29-6 11 39-33 7-11-34z',0)+p('M20 48l29-7 3 8-32 7z','paper')+l('M14 17l12 35M29 38l13-3')+c(15,21,2,'steel')+t('FIX IT',32,31,5)],
 'pink-spirit-level':['pink',(p,l,c)=>p('M7 42L52 14l7 11-45 28z',0)+p('M27 32l12-8 4 6-12 8z','green')+c(35,30,2,'paper')+l('M31 28l3 5m3-9l3 5M12 41l6-4m31-18l6 1')],
 'tiny-caution-cone':['orange',(p,l,c)=>p('M11 49l7-5 28 0 7 5-3 6H14z',2)+p('M16 48l12-33c1-3 6-3 7 0l13 33z',0)+p('M24 25h13l4 10H20z','paper')+l('M30 17l-6 26')],
 'brass-tape':['yellow',(p,l,c,t)=>p('M9 20c2-8 24-9 31 0l3 9v18l-33 4z',0)+p('M34 35l26-1v9l-26 3z','paper')+p('M57 34l4-2 1 12-5-1z','steel')+c(22,31,8,1)+c(22,31,3,2)+l('M41 35v3m5-3v5m5-5v3m4-4v4')],
 'plant-watering-can':['blue',(p,l,c)=>p('M18 30c-2-9 1-15 8-16 6-1 9 3 10 10M41 33l10-9 7-12 4 3-5 14-13 12','none',4)+p('M11 30l27-9 9 22-6 9-29 1z',0)+p('M55 9l8 4-4 6-8-4z','steel')+l('M16 41c6-6 13-7 20-7')],
 'fire-door-wedge':['red',(p,l)=>p('M6 45l29-21 20 16-3 10-38 7z',0)+p('M6 45l8 12 38-7 3-10-40 10z',2)+l('M13 40l8 7m-4-10l9 9m-4-13l9 12m-4-16l10 14m-5-18l10 16')],
 'squeaky-cart-wheel':['dark',(p,l,c)=>p('M24 24l7-11 21 5-2 17-7 6-10-2z','steel')+c(26,40,16,2)+c(26,40,10,0)+c(26,40,5,'steel')+c(26,40,1.7,2)+l('M37 19l9 2m-11 1l11 3')],
 'hazard-label-roll':['orange',(p,l,c,t)=>p('M29 17c9-8 24-3 23 10 0 13-5 19-15 21l-10-2-12 3-7-7 20-9z',0)+c(39,28,13,1)+c(39,28,7,'paper')+c(39,28,4,2)+p('M8 42l20-9 13 8-22 11z',0)+t('TEMP',24,45,4)],
 'visitors-bell':['steel',(p,l,c)=>p('M8 49h48l-3 5H11z',2)+p('M12 48c1-10 5-22 17-23h6c12 1 15 12 17 23z',0)+p('M27 22h10l2 4H25z','yellow')+l('M29 30c-7 2-10 8-12 13M49 17l6-4m-3 9l7-1')],
 'name-badge-blank':['paper',(p,l,c,t)=>p('M10 24l45-4 2 24-46 6z',0)+p('M23 24v-9l18-1v7z','steel')+p('M14 30l38-3 1 13-38 4z','blue')+t('ANYONE',34,37,5)+l('M29 18l8-1')],
 'pocket-date-stamp':['steel',(p,l,c,t)=>p('M18 23c0-12 28-12 28 0l-8 9H25z','dark')+p('M22 29h20l5 15-4 7H19l-4-6z',0)+p('M22 36h20v8H22z','paper')+t('TUE',32,42,5)+l('M21 48h21')],
 'lost-and-found-glove':['yellow',(p,l,c)=>p('M29 53c-3-7-11-12-13-16-2-4 4-7 10-3l-3-19c0-4 5-5 7-1l3 12 1-17c0-4 5-4 6 0l1 16 3-14c1-4 6-2 5 1l-2 18 4-9c2-4 6-2 5 2l-4 19-4 10z',0)+p('M29 49l20-1-2 9H29z',2)+[ [24,37],[34,34],[42,30],[40,40],[31,44],[48,36],[34,20],[48,19] ].map(([x,y])=>c(x,y,1.7,2)).join('')],
 'hold-music-cassette':['violet',(p,l,c,t)=>p('M7 16h50l3 33H4z',0)+p('M11 22h43v16H11z','paper')+p('M15 46l4-9h25l5 9z',2)+c(21,30,4,2)+c(43,30,4,2)+l('M25 30h14')+t('B',32,27,4)],
 'reception-number-wheel':['red',(p,l,c,t)=>p('M11 32c0-11 11-18 24-16 13 2 21 12 22 22l-7 10-12-3-5-6-20 3z',0)+p('M39 33l17 3-1 8-15-3z',2)+p('M42 36l16 3-2 12-16-5z','paper')+t('99',49,44,4)+l('M19 27c6-5 13-7 19-4')],
 'wallphone-receiver':['pink',(p,l,c)=>p('M9 23l8-10 13 1-1 11-7 2c4 6 11 10 20 11l2-8 12-1 5 13-9 9C29 53 13 43 9 23z',0)+l('M15 21l10 0m22 19l10-3M49 52c3 4 6 5 11 5')+c(21,19,1.3,2)+c(53,36,1.3,2)],
 'vip-lanyard':['yellow',(p,l,c,t)=>p('M21 34c-8-3-11-15-3-21S45 9 50 16c7 12-11 18-13 27','none',4)+p('M16 31l31 5-3 19-31-5z','steel')+p('M19 35l24 4-2 12-24-4z',0)+t('VIP',31,45,6)+c(26,34,1.8,2)],
 'foam-mic-crown':['orange',(p,l,c)=>p('M10 27l5-12 10 8 7-14 7 14 12-8 4 12-4 19H13z',0)+p('M13 43h38l-3 8H16z',2)+c(24,35,2,'yellow')+c(32,33,2,'violet')+c(40,35,2,'yellow')+l('M21 26l3 4m18-4l-3 4')],
 'vip-seating-chart':['paper',(p,l,c,t)=>p('M7 17l15-5 18 5 17-5v36l-17 5-18-5-15 5z',0)+p('M22 12l18 5v36l-18-5z',1)+l('M12 45l7-2m25 1l8-2')+c(16,29,5,'violet')+c(32,35,5,'violet')+c(48,27,5,'blue')+t('9',16,31,4)+t('9',32,37,4)],
 'light-stick':['yellow',(p,l,c)=>p('M12 49l35-34c3-3 8 2 5 5L18 55c-4 3-9-3-6-6z','green')+p('M49 18l4-6 3 3-4 7z',0)+l('M12 51l15-14m6-6l13-13M10 36l4 2m15-18l-1-5m23 19l7 1')],
 'silent-clapper':['dark',(p,l,c,t)=>p('M9 29h46v22H9z',0)+p('M8 25L51 10l3 6L11 31z','paper')+p('M9 29h46v7H9z',2)+l('M14 27l4-5m7 1l5-5m8 1l5-5m-28 24h35m-30 5h24')+c(11,29,2,'steel')],
 'confetti-popper':['violet',(p,l,c)=>p('M12 46l15-27 20 16-22 21z',0)+p('M17 38l15 13M22 29l17 15','none')+p('M26 20c6-6 25 7 22 14-4 6-24-7-22-14z','orange')+l('M13 46c-6 0-8 9-1 9m33-38l5-10m3 15l6-4')+c(55,12,2,'green')+c(41,9,2,'yellow')],
 'audience-tally':['steel',(p,l,c,t)=>p('M21 17l7-6c7-2 15 0 16 6l-1 6-7-1 1-5-7-1-5 7z',2)+p('M16 30c1-12 10-14 19-14 12 0 18 8 17 18-1 13-5 19-20 19-13 0-18-7-16-23z',0)+p('M22 28h24v9H22z',2)+t('9999',34,34.5,5)+c(34,43,3,'yellow')],
 'call-sheet-clipboard':['blue',(p,l,c,t)=>p('M15 13h38v43H12z',1)+p('M19 17h30v35H17z','paper')+p('M26 12l4-4h9l5 5-2 8H24z','steel')+t('8:00',33,32,6)+l('M24 37h17m-16 4h11m-11 4h16')],
 'redaction-roller':['dark',(p,l,c,t)=>p('M8 36l26-16 20 20-28 17z','paper')+p('M15 37l16-11 8 7-17 11z',2)+p('M34 16l17-1 5 9-4 10-15 1-6-5z',0)+p('M35 24l20-1-3 11-15 1z',2)+l('M28 45l12-8')],
 'rubber-approval-stamp':['red',(p,l,c,t)=>p('M19 16c4-5 20-5 26 0l-3 15H22z',0)+p('M11 31h41l3 17-5 4H13l-3-5z',2)+p('M15 41h36v8H15z','paper')+t('OK-ish',33,47,5)+l('M23 19h16')],
 'conference-hourglass':['yellow',(p,l,c)=>p('M17 13h30l-3 8H20zM17 44h30l3 7H14z',2)+p('M21 21h22c-1 7-4 10-9 12 5 3 8 6 9 11H21c1-6 4-9 9-11-5-2-8-5-9-12z','steel')+p('M24 24h16l-8 7zM26 42l6-5 6 5z',0)+c(32,34,1.2,1)],
 'emergency-gavel':['orange',(p,l,c)=>p('M13 47l33-25 5 5-33 26z',1)+p('M24 17l19-9 12 14-20 10z',0)+p('M22 17l5-4 14 17-6 5zM40 9l5-3 13 16-5 4z',2)+p('M27 50l20-4 13 4-4 7H30z',0)],
 'escalation-envelope':['yellow',(p,l,c,t)=>p('M7 23l46-8 6 29-45 10z',0)+p('M7 23l27 16 19-24z',1)+l('M14 54l13-20m32 10l-20-11')+c(33,37,4,'red')+t('PRIVATE',34,46,4)],
 'budget-calculator':['steel',(p,l,c,t)=>p('M11 23l10-9 32 5 6 31-47 4z',0)+p('M26 19l-3-11 18-1 5 13z','paper')+l('M28 12l11-1m-9 4l10-1')+p('M19 26l29-2 1 7-30 3z',2)+t('000',33,30,4)+[ [22,40],[31,39],[40,38],[49,37],[22,46],[31,45],[40,44],[49,43] ].map(([x,y])=>c(x,y,2,2)).join('')],
 'change-request-trophy':['yellow',(p,l,c,t)=>p('M18 18l-8 0c-1 9 3 12 12 15m24-15h8c1 9-3 12-12 15','none',3)+p('M18 13h28l-4 18-8 6v8h10l4 7H16l5-7h9v-8l-8-6z',0)+p('M25 46h14v5H25z','paper')+t('?',32,50,3.6)+l('M22 18h19m-15 4c0 4 1 7 4 9')]
};

const fixed={paper:'#f5e9ce',steel:'#a5adb0',orange:'#e47e4e',red:'#bf554e',green:'#74a075',yellow:'#e8bd62',blue:'#508ba9',violet:'#8874aa',dark:'#39424d'};
const pencilFixed={paper:'#eddfbf',steel:'#939191',orange:'#d78c5b',red:'#a56456',green:'#839272',yellow:'#c49e66',blue:'#71848b',violet:'#928697',dark:'#575354'};
export function keepsakeIllustration(id,style='professional'){
 if(!Object.hasOwn(art,id))return '';
 const [hue,draw]=art[id],cartoon=style==='cartoon',pencil=style==='pencil';
 const ink=cartoon?'#261d31':pencil?'#48403c':'#292a31',w=cartoon?2.15:pencil?1.1:1.25;
 const safeStyle=pencil?'pencil':cartoon?'cartoon':'professional',key='relic-'+safeStyle+'-'+id;
 const color=index=>typeof index==='number'?(
  index===0?'url(#'+key+'-light)':hues[hue][index]
 ):index==='none'?'none':((pencil?pencilFixed:fixed)[index]??ink);
 const path=(d,c=0,width=w)=>'<path d="'+d+'" fill="'+color(c)+'" stroke="'+(c==='none'&&width>=2.2&&!pencil?hues[hue][1]:ink)+'" stroke-width="'+width+'" stroke-linejoin="round" stroke-linecap="round"/>'+(pencil&&c===0?'<path d="'+d+'" fill="url(#'+key+'-grain)" opacity=".36"/>':'');
 const line=(d)=>path(d,'none',pencil?.85:1.05);
 const circ=(x,y,r,c=0)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color(c)+'" stroke="'+ink+'" stroke-width="'+Math.min(w,.85)+'"/>';
 const label=(str,x,y,size)=>'<text x="'+x+'" y="'+y+'" font-family="ui-monospace,monospace" font-size="'+size+'" font-weight="800" text-anchor="middle" fill="'+(hue==='dark'?'#f5e7cc':'#302722')+'">'+str+'</text>';
 const [hi,mid,low]=hues[hue];
 const gradient=pencil?['#eee2c9',pencilFixed[hue]??mid,'#837464']:cartoon?[hi,hi,mid]:[hi,mid,low];
 const defs='<defs><linearGradient id="'+key+'-light" x1="0" y1="0" x2=".8" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="'+gradient[0]+'"/><stop offset=".5" stop-color="'+gradient[1]+'"/><stop offset="1" stop-color="'+gradient[2]+'"/></linearGradient>'+(pencil?'<pattern id="'+key+'-grain" width="3.8" height="4" patternUnits="userSpaceOnUse"><path d="M0 3.4l3.8-2.8m-2.7 3.4l2.7-2" stroke="#53453c" stroke-width=".38" opacity=".7"/></pattern>':'')+'</defs>';
 return '<svg class="keepsake-vector" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="152" height="152" role="presentation" aria-hidden="true" focusable="false">'+defs+draw(path,line,circ,label)+'</svg>';
}
