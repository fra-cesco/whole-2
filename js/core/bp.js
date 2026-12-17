// WHOLE 2.0 · js/core/bp.js
// Breakpoint: unica fonte di verità. Scrive data-size="compact|regular|expanded" su <html>,
// così CSS e script reagiscono alla stessa classe di dimensione (rotazione, finestra ridimensionata).
const BP={regular:600,expanded:1024};
const sizeClass=()=>innerWidth>=BP.expanded?'expanded':innerWidth>=BP.regular?'regular':'compact';
{const set=()=>{const s=sizeClass();if(document.documentElement.dataset.size!==s){document.documentElement.dataset.size=s;dispatchEvent(new CustomEvent('whole:size',{detail:s}))}};
 set();addEventListener('resize',set,{passive:true})}
