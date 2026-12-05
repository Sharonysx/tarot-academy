// A hand-drawn crescent and an engraved landscape around the card.
export function sky() {
  let seed=349
  const random=()=> (seed=seed*16807%2147483647)/2147483647
  const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
  const star=(x,y,s)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0 -12 Q1 -1 8 0 Q1 1 0 12 Q-1 1 -8 0 Q-1 -1 0 -12Z"/>`
  const mountains=(h,fill,stroke,opacity,offset)=>{
    let y=h, pts=[]
    for(let x=-10;x<=612;x+=4){
      y+=(random()-.5)*6
      let yy=y+12*Math.sin(x/33+offset)+6*Math.sin(x/13+offset)+55*Math.sin((x+offset*9)/600*Math.PI)
      pts.push([x,yy|0])
    }
    return `<g opacity="${opacity}" stroke="${stroke}" stroke-width=".85"><path fill="${fill}" d="M${pts.join(' ')} V600 H-12 Z"/>`+
      pts.map(([x,y])=>`<path opacity=".52" d="M${x} ${y+3}l${(x<300?1:-1)*(8+random()*17)|0} ${4+random()*14|0}"/>`).join('')+'</g>'
  }
  const twig=(x,y,scale,angle)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})" stroke="#83749e" fill="none" stroke-width="1.2">
  <path d="M0 0 Q13 -66 -6 -136"/>${seq(7,i=>{
    let x=6-(i-2.1)**2*.64,y=-16-i*17,a=i%2?1:-1
    return `<g transform="translate(${x} ${y}) scale(${a} 1) rotate(${20-i*4})"><path fill="#e4dff0" d="M0 0 Q1 -21 24 -31 Q21 -9 0 0Z"/><path stroke-width=".7" d="M0 0 L18 -24"/></g>`
  })}<path fill="#e4dff0" d="M-5 -131Q-20 -149 -11 -164Q0 -153 -5 -131Z"/></g>`
  return `<svg class="sky" viewBox="0 0 600 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <linearGradient id="haze" x2="0" y2="1"><stop stop-color="#e5dff6"/><stop offset=".62" stop-color="#f2ecf9"/><stop offset="1" stop-color="#fbf3e9"/></linearGradient>
    <radialGradient id="light"><stop stop-color="#fffdfa"/><stop offset="1" stop-color="#fffdfa" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="600" height="560" fill="url(#haze)"/><ellipse cx="275" cy="274" rx="308" ry="258" fill="url(#light)"/>
  <g stroke="#a28dbf" fill="none" opacity=".66" stroke-width=".85">
    <circle cx="300" cy="262" r="202"/><circle cx="300" cy="262" r="210" stroke-dasharray="1 5"/>
    <ellipse cx="300" cy="262" rx="264" ry="119" transform="rotate(-27 300 262)"/>
    <ellipse cx="300" cy="262" rx="265" ry="124" transform="rotate(26 300 262)" stroke-dasharray="3 6"/>
    ${seq(108,i=>`<path transform="rotate(${i*10/3} 300 262)" d="M300 60v${i%9===0?-24:i%3===0?-12:-4}"/>`)}
  </g>
  <path d="M101 51a28 28 0 1 0 31 40 31 31 0 0 1-31-40Z" stroke="#9d84bd" fill="#fcf7e9" stroke-width="1.2"/>
  <g fill="#a28bbf">${seq(67,()=>`<circle cx="${random()*600|0}" cy="${random()*406|0}" r="${(random()+.56).toFixed(1)}"/>`)}
  ${[[52,166,.72],[124,151,1.3],[486,199,1.26],[110,324,1.2],[500,341,.65],[558,269,1.35],[76,299,.56],[160,53,.55],[452,67,.7],[497,110,.85],[116,69,.44]].map(v=>star(...v)).join('')}</g>
  <g fill="white">${star(65,213,1.3)}${star(470,123,1.5)}${star(451,345,.84)}${star(153,96,.76)}</g>
  ${mountains(355,'#e6dff0','#b5a6cb',.72,2)}
  ${mountains(381,'#dcd4eb','#afa0c8',.84,5)}
  ${mountains(427,'#cfc6e3','#9c8fba',.83,9)}
  <path fill="#eee9f6" d="M0 462 Q116 519 263 468 T600 461V560H0Z"/>
  <g stroke="#bcb0d2" stroke-width=".85">${seq(60,()=>`<path d="M${random()*600|0} ${470+random()*99|0}h${12+random()*70|0}"/>`)}</g>
  <g opacity=".88">${twig(43,578,1.1,24)}${twig(28,557,.95,-11)}${twig(59,580,.84,53)}${twig(549,579,1.15,-27)}${twig(552,572,.96,8)}${twig(523,587,.78,-50)}</g></svg>`
}
