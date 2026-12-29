(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],R=document.documentElement;
const parado=new URLSearchParams(location.search).has('estatico'),calmo=parado||matchMedia('(prefers-reduced-motion:reduce)').matches;
const lim=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,suave=k=>k*k*(3-2*k),longe=k=>1-Math.pow(1-k,4);
R.classList.add('js');
const som=new Audio('som/estalo.m4a');som.preload='auto';
const estala=()=>{som.currentTime=0;som.play().catch(()=>{})};
const lenis=!calmo&&window.Lenis?new Lenis({lerp:.075,wheelMultiplier:.9,anchors:{duration:1.8},autoRaf:false}):null;
const N=12;

/* abertura: só a figura é fatiada, numa tela única. Parada até alguém ajustar. */
const abre=$('#abre'),quadroA=$('.quadro'),fig=$('#fig'),luz=$('.luz'),fimg=fig.firstElementChild;let cf,fx,feito=false,anima=0;
const DF=[-2,1.5,4.5,2.5,-2.5,-6,-3.5,2,6,3,-3,1];/* % da largura da figura */
function desenhaF(k){const W=cf.width,H=cf.height,w=W/1.24,x0=(W-w)/2,sh=fimg.naturalHeight/N;fx.clearRect(0,0,W,H);
 for(let i=0;i<N;i++){const y=Math.round(i*H/N),y2=Math.round((i+1)*H/N);fx.drawImage(fimg,0,i*sh,fimg.naturalWidth,sh,x0+DF[i]/100*w*k[i],y,w,y2-y)}}
function medeF(){if(!cf)return;const d=Math.min(2,devicePixelRatio||1),W=Math.round(fig.offsetWidth*1.24*d),H=Math.round(fig.offsetHeight*d);if(cf.width===W&&cf.height===H)return;cf.width=W;cf.height=H;if(!anima)desenhaF(Array(N).fill(1))}
function monta(){cf=document.createElement('canvas');cf.setAttribute('aria-hidden','true');fx=cf.getContext('2d');fig.append(cf);medeF();fimg.style.visibility='hidden'}
const mola=t=>t<=0?1:t>=1?0:Math.exp(-6.5*t)*Math.cos(9*t)*(1-t);
function ajusta(comSom){if(feito)return;feito=true;quadroA.classList.add('feito');$('.ant').setAttribute('aria-hidden','true');$('.dep').removeAttribute('aria-hidden');
 if(!cf)return;const ini=performance.now();anima=1;let tocou=!comSom;
 /* aperta um pouco, depois encaixa vértebra por vértebra, de baixo para cima */
 (function f(t){const e=t-ini,k=DF.map((_,i)=>e<260?1+.35*suave(lim(e/260)):1.35*mola((e-260-(N-1-i)*32)/900));if(!tocou&&e>250){tocou=true;estala()}
  desenhaF(k);if(e<260+N*32+900)return requestAnimationFrame(f);fimg.style.visibility='';requestAnimationFrame(()=>{cf.remove();cf=null})})(ini)}
if(calmo){feito=true;quadroA.classList.add('feito')}else{fimg.decode().catch(()=>{}).then(()=>{if(!feito)monta()});$('#ajusta').onclick=()=>ajusta(true)}
const bandas=c=>{const o=$(c+' .bandas'),l=[];for(let i=0;i<N;i++){const b=document.createElement('i');b.style.top=`calc(${i*100/N}% - .5px)`;b.style.height=`calc(${100/N}% + 1px)`;b.style.transformOrigin=i%2?'right':'left';o.append(b);l.push(b)}return l};
const bA=bandas('#abre'),bC=bandas('#chegar');

/* títulos e fotos: entram uma vez */
if(calmo)$$('.corte,.foto4').forEach(c=>c.classList.add('ok'));
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){(e.target.querySelector('.corte')||e.target).classList.add('ok');io.unobserve(e.target)}}),{rootMargin:'0px 0px -22% 0px'});
$$('#rafa li').forEach((l,i)=>l.style.setProperty('--n',i));$$('.corte,.foto4,#rafa ul').forEach(c=>io.observe(c.matches('.corte')?c.parentElement:c));

/* vídeos: tocam só à vista */
const toca=v=>{const ok=v.dataset.v&&!calmo&&(!v.closest('.tela')||v.classList.contains('on'));ok?v.paused&&v.play().catch(()=>{}):v.pause()};
const vv=new IntersectionObserver(es=>es.forEach(e=>{e.target.dataset.v=e.isIntersecting?1:'';toca(e.target)}),{rootMargin:'25% 0px'});$$('video').forEach(v=>vv.observe(v));

/* coluna */
const reg=[[.2,'Pescoço','Pescoço duro, ombro pesado, muitas horas no computador.'],[.52,'Meio das costas','Aquele peso entre as escápulas no fim do dia.'],[.8,'Lombar','A queixa mais comum aqui na clínica.'],[9,'Articulações','Ombro, cotovelo e artrose de joelho também são atendidos aqui.']];
const onde=$('#onde'),palco=$('#onde .palco'),osso=$('#onde .osso'),lin=$('#onde .linha i'),mid=[...$('#rtela').children],nome=$('#rnome'),txt=$('#rtxt');let ra=0;
const troca=r=>{ra=r;nome.innerHTML=`<span class="rola"><b>${reg[r][1]}</b></span>`;txt.textContent=reg[r][2];txt.classList.remove('troca');void txt.offsetWidth;txt.classList.add('troca');mid.forEach((m,i)=>{m.classList.toggle('on',i===r);if(m.play)toca(m)})};

const pars=$$('.foto4 .par');

/* onda do estalo */
const A=[.07,.08,.08,.07,.09,.08,.08,.09,.08,.08,.09,.08,.08,.08,.09,.09,.08,.08,.07,.07,.07,.09,.08,.09,.1,.07,.09,.09,.09,.1,.1,.11,.1,.1,.13,.1,.11,.1,.09,.1,.09,.08,.08,.08,.08,.1,.11,.08,.08,.07,.08,.08,.08,.1,.08,.08,.07,.09,.08,.07,.08,.07,.08,.06,.07,.07,.06,.06,.15,.1,.08,.07,.08,.07,.08,.07,.07,.12,.08,.08,.24,1,.22,.16,.11,.1,.1,.1,.09,.09,.08,.08,.08,.08,.1,.08,.08,.07,.08,.09,.1,.19,.16,.13,.15,.13,.12,.13,.12,.11,.11,.11,.09,.11,.08,.11,.1,.12,.15,.23],PK=A.indexOf(1);
const onda=$('#onda'),oc=onda.firstElementChild,ox=oc.getContext('2d');let ov=false,mxo=-1,mk=0,mkA=0,golpe=-1e9,chega=0,oW=0,oH=0;
new IntersectionObserver(e=>{ov=e[0].isIntersecting}).observe(onda);
onda.addEventListener('pointermove',e=>{const b=onda.getBoundingClientRect();mxo=(e.clientX-b.left)/b.width;mkA=1});onda.addEventListener('pointerleave',()=>mkA=0);
function desenha(t,e){
 const pas=oW<600?2:1,n=Math.ceil(A.length/pas),px=PK/A.length;mk=mix(mk,mkA,1-Math.exp(-e/160));chega=mix(chega,1,1-Math.exp(-e/650));ox.clearRect(0,0,oW,oH);
 const g=(t-golpe)/1000,lw=oW/n*.52;ox.lineCap='round';
 for(let j=0;j<n;j++){let i=j*pas;const pico=i<=PK&&PK<i+pas;if(pico)i=PK;const u=(j+.5)/n,d=Math.abs(u-px);
  let v=A[i]*(pico?1:.9+.35*Math.sin(t/620+j*.34));
  v+=mk*.42*Math.exp(-((u-mxo)**2)/.0022)*(pico?0:1);
  if(g<2.6){const fr=d-g*.62;v+=.75*Math.exp(-(fr*fr)/.0016)*Math.exp(-g*1.5)+.12*Math.exp(-g*2.4)*Math.abs(Math.sin(g*26-d*46))}
  v*=lim(chega*1.7-d*.8);const h=Math.max(lw,lim(v)*(oH-lw));
  ox.strokeStyle=pico?'#EDBE1D':'#E9ECE8';ox.lineWidth=pico?lw*1.25:lw;ox.beginPath();ox.moveTo(u*oW,oH/2-h/2+lw/2);ox.lineTo(u*oW,oH/2+h/2-lw/2);ox.stroke()}}
const ouve=()=>{estala();golpe=performance.now();if(calmo)desenha(golpe,1e4)};
onda.onclick=ouve;$('#ouvir').onclick=ouve;

/* medidas guardadas: nada de ler layout a cada quadro */
const foto=$('#rafa .foto'),fv=foto.firstElementChild,cheg=$('#chegar'),tit=$('.cena .tit'),pe=$('#abre .pe'),topo=$('header');let M={},H=1;
const topY=e=>{let y=0;while(e){y+=e.offsetTop;e=e.offsetParent}return y};
function mede(){medeF();H=innerHeight;M={a:abre.offsetHeight-H,p:topY(palco),ph:palco.offsetHeight,o:topY(onde),c:topY($('#consulta')),f:pars.map(p=>[topY(p.parentElement),p.parentElement.offsetHeight]),r:topY(foto),g:topY(cheg),e:topY($('#estalo'))};
 const d=Math.min(2,devicePixelRatio||1);oW=onda.clientWidth;oH=onda.clientHeight;oc.width=oW*d;oc.height=oH*d;ox.setTransform(d,0,0,d,0,0);if(calmo){chega=1;desenha(0,1e4)}}
new ResizeObserver(mede).observe(document.body);addEventListener('resize',mede);document.fonts.ready.then(mede);mede();

let y=scrollY,ant=y,mx=0,my=0,tx=0,ty=0,velha=0;
if(matchMedia('(hover:hover)').matches)addEventListener('pointermove',e=>{tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1},{passive:true});
function passo(t){
 const e=Math.min(60,t-velha||16);velha=t;if(lenis)lenis.raf(t);
 const alv=scrollY;y=calmo?alv:mix(y,alv,1-Math.exp(-e/(lenis&&lenis.isSmooth!==false?45:85)));if(Math.abs(alv-y)<.1)y=alv;
 topo.classList.toggle('some',alv>ant+1&&alv>H*.6?true:alv<ant-1||alv<H*.6?false:topo.classList.contains('some'));ant=alv;
 topo.classList.toggle('dia',(y>M.a*.6&&y<M.c-30)||y>M.g-30);
 /* abertura */
 if(y<M.a+H){
  const s=lim(y/M.a);if(!feito&&y>H*.1)ajusta(false);
  if(!calmo){mx=mix(mx,tx,1-Math.exp(-e/320));my=mix(my,ty,1-Math.exp(-e/320));const z=suave(s);
   fig.style.transform=`translate3d(${(-mx*12).toFixed(2)}px,${(-my*7).toFixed(2)}px,0) scale(${(1+z*.6).toFixed(4)})`;luz.style.transform=`translate3d(${(mx*24).toFixed(2)}px,0,0)`;
   const o=(1-lim(s*4)).toFixed(3);tit.style.opacity=o;tit.style.transform=`translate3d(0,${(-z*90).toFixed(1)}px,0)`;pe.style.opacity=o;pe.style.visibility=o>0?'':'hidden'}
  bA.forEach((b,i)=>b.style.transform=`scaleX(${suave(lim((s-.26)/.24-Math.abs(i-5.5)*.12+.02)).toFixed(4)})`)}
 /* coluna */
 if(y>M.o-H&&y<M.c+H){
  const k=(y+H/2-M.p)/M.ph;let r=reg.findIndex(x=>k<x[0]);if(r<0)r=3;if(r!==ra)troca(r);
  if(!calmo){osso.style.transform=`rotate(${mix(-2.4,2.4,lim(k)).toFixed(3)}deg)`;lin.style.transform=`scaleX(${longe(lim((y-M.o+H*.45)/(H*.6))).toFixed(4)})`}}
 /* consulta */
 if(!calmo&&y>M.c-H&&y<M.e)pars.forEach((p,i)=>{const k=lim((y+H-M.f[i][0])/(H+M.f[i][1]));p.style.transform=`translate3d(0,${((k-.5)*10).toFixed(3)}%,0)`});
 /* quem atende: a janela abre */
 if(!calmo&&y>M.r-H*1.2&&y<M.r+H*1.5){const k=longe(lim((y-M.r+H*.95)/(H*.95)));foto.style.clipPath=k>=1?'none':`inset(${((1-k)*24).toFixed(2)}% ${((1-k)*34).toFixed(2)}%)`;fv.style.transform=`scale(${(1.32-k*.32).toFixed(4)})`}
 /* endereço: as vértebras amarelas sobem antes */
 if(y>M.g-H*1.6){const k=calmo?0:lim((y-M.g+H*1.05)/(H*.8));bC.forEach((b,i)=>b.style.transform=`scaleX(${k>=1?1:suave(lim(k*2.1-(N-1-i)*.1)).toFixed(4)})`)}
 if(ov&&!calmo)desenha(t,e);
 requestAnimationFrame(passo)}
requestAnimationFrame(passo);
})();
