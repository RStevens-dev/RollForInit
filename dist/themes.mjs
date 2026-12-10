export const themes = Object.freeze([
 {id:'night',name:'Night Shift',desc:'Ivory resin on deep-green felt',background:'#ead9ad',foreground:'#23251e',edge:'#c5ac7b',outline:'#f3e6c3',material:'plastic',swatch:'#395846'},
 {id:'helpdesk',name:'Help Desk ’98',desc:'Teal plastic in a putty-colored tray',background:'#007e82',foreground:'#fff7db',edge:'#00454d',outline:'#002d38',material:'plastic',swatch:'#b9c2b5'},
 {id:'amber',name:'Amber Terminal',desc:'Honey-colored amber on a smoked console',background:'#d58b30',foreground:'#1f140c',edge:'#895019',outline:'#f5bb67',material:'wood',swatch:'#513116'},
 {id:'red',name:'Red Alert',desc:'Signal red with bright enamel numerals',background:'#ad292f',foreground:'#fff0db',edge:'#501014',outline:'#25080b',material:'metal',swatch:'#4c2431'},
 {id:'blueprint',name:'Blueprint',desc:'Cobalt and silver on a drafting grid',background:'#245cb1',foreground:'#f1f7ff',edge:'#10285f',outline:'#081e46',material:'metal',swatch:'#274a79'}
].map(Object.freeze));
export const getTheme=id=>themes.find(t=>t.id===id)??themes[0];
export const colorSet=t=>({name:'rfi-'+t.id,background:t.background,foreground:t.foreground,edge:t.edge,outline:t.outline,texture:'none',material:t.material});
