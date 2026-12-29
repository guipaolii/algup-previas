const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],lim=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sv=(a,b,x)=>{x=lim((x-a)/(b-a));return x*x*(3-2*x)};
const FONE='551935622810',zap=t=>`https://wa.me/${FONE}?text=${encodeURIComponent(t)}`,calmo=matchMedia('(prefers-reduced-motion:reduce)').matches,rs=v=>'R$ '+v.toLocaleString('pt-BR');
const mil=v=>v>=1e6?`R$ ${(v/1e6).toLocaleString('pt-BR',{maximumFractionDigits:2})} ${v>=2e6?'milhões':'milhão'}`:`R$ ${v/1e3} mil`;
/* destaque: as fotos mais fortes primeiro */
const BOAS='4286952 282 217 4314251 307 179 247 296 162 188 4309435 306 180 364 232 4312910 181 246 295 365 171 160 206 245 226 194 311 200 324 291 214 216 230 209 321 202 290 229 225 234 270 297'.split(' '),rk=x=>(BOAS.indexOf(x.i)+99)%99;
const L=(window.IMOVEIS||[]).map((x,n)=>({...x,n})).sort((a,b)=>rk(a)-rk(b)||a.p-b.p),dl=$('#ficha');let sel=L;
$('#falar')&&($('#falar').href=zap('Olá! Vim pelo site da Marangoni.'));
const olho=new IntersectionObserver(E=>E.forEach(e=>{if(e.isIntersecting){e.target.classList.add('v');olho.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
function cartao(x,i=0,l){const b=document.createElement('button');b.type='button';b.className='ct1';b.style.setProperty('--d',i%4*.09+'s');b.innerHTML=`<span class="f"><img src="im/${x.i}.webp" alt="" loading="lazy" decoding="async"></span><b>${rs(x.p)}</b><span>${x.t}, ${x.b}${x.q?`<br>${x.q} quarto${x.q>1?'s':''}${x.s?`, ${x.s} suíte${x.s>1?'s':''}`:''}`:''}</span>`;b.onclick=()=>{if(l)sel=l;abre(x)};calmo?b.classList.add('v'):olho.observe(b);return b}
function abre(x){const li=[x.q&&`${x.q} quarto${x.q>1?'s':''}`,x.s&&`${x.s} suíte${x.s>1?'s':''}`,x.v&&`${x.v} vaga${x.v>1?'s':''}`,x.a&&`${x.a.toLocaleString('pt-BR')} m² construídos`,x.e&&`${x.e.toLocaleString('pt-BR')} m² de terreno`].filter(Boolean);
  const nome=`${x.t}${x.g==='lazer'||x.g==='terreno'||x.g==='comercial'||x.g==='casa'?' em '+x.b:''}`,l=sel.includes(x)?sel:L,k=l.indexOf(x);
  dl.innerHTML=`<div class="fic"><img src="im/${x.i}.webp" alt="${nome}"><div><h3>${x.t}, ${x.b}</h3><p>${li.join(', ')}${x.c?`<br>Código ${x.c}`:''}</p><p class="pr">${rs(x.p)}</p><div class="setas"><button aria-label="Anterior">‹</button><button aria-label="Próximo">›</button></div><a class="bt" target="_blank" rel="noopener" href="${zap(`Olá! Quero visitar: ${nome}, ${rs(x.p)}${x.c?`, código ${x.c}`:''}.`)}">Quero visitar</a><a class="ot" target="_blank" rel="noopener" href="https://www.imoveismarangoni.com.br${x.u}">Ver todas as fotos</a></div></div><button class="fx" aria-label="Fechar">×</button>`;
  const [a,p]=dl.querySelectorAll('.setas button');a.onclick=()=>abre(l[(k-1+l.length)%l.length]);p.onclick=()=>abre(l[(k+1)%l.length]);dl.querySelector('.fx').onclick=()=>dl.close();if(!dl.open)dl.showModal()}
dl.addEventListener('click',e=>{if(e.target===dl)dl.close()});

