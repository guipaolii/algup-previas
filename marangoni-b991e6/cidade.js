/* As ruas de verdade (OpenStreetMap) em WebGL: cada trecho é um fio de luz, cada bairro com imóvel é um facho. */
const Cidade=(()=>{
const cv=$('#mapa'),box=$('.map'),B=MAPA.b.map(([n,x,y],i)=>({n,x,y,i,l:L.filter(z=>z.b===n).sort((a,b)=>rk(a)-rk(b))})),pai=$('#pai'),cel=()=>innerWidth<=820;
const faixa=l=>{const p=l.map(x=>x.p),a=Math.min(...p),b=Math.max(...p);return a===b?mil(a):`${mil(a)} a ${mil(b)}`},qt=l=>`${l.length} ${l.length>1?'imóveis':'imóvel'}`;
/* lista de todos, inclusive os que não estão no mapa */
if($('#li')){const g={};L.forEach(x=>(g[x.b]??=[]).push(x));for(const n of Object.keys(g).sort((a,b)=>a.localeCompare(b,'pt'))){const l=g[n],d=document.createElement('div');d.className='li';d.innerHTML=`<button aria-expanded="false">${n}<span>${qt(l)}, ${faixa(l)}</span></button><div><div><div class="cts"></div></div></div>`;const b=d.firstChild;b.onclick=()=>{const c=d.querySelector('.cts');if(!c.children.length)c.append(...l.map((x,i)=>cartao(x,i,l)));const v=d.classList.toggle('ab');b.setAttribute('aria-expanded',v)};$('#li').append(d)}}
/* rótulos */
const RT=B.map(b=>{const e=document.createElement('button');e.className='rt';e.innerHTML=`${b.n}<b>${b.l.length}</b>`;e.setAttribute('aria-label',`${b.n}, ${qt(b.l)}`);e.onclick=()=>vai(b);e.onpointerenter=()=>hov=b.i;e.onpointerleave=()=>hov=-1;$('#rot').append(e);return e});
let gl,U,nS=0,hov=-1,at=-1,ult=0,vis=false,t0=0,arr=null,giro=0;
const base=()=>cel()?{x:0,y:-350,d:9000,p:.92,g:.12}:{x:500,y:-1000,d:6300,p:.80,g:1.12};
let C=calmo?base():{x:0,y:0,d:15000,p:1.5,g:base().g-.7},A=base();
function vai(b){at=b.i;const k=cel();A={x:b.x,y:b.y,d:k?3000:2500,p:.74,g:C.g+(k?.25:.35)};box.classList.add('sel');RT.forEach((e,i)=>e.classList.toggle('on',i===at));
 pai.innerHTML=`<h2>${b.n}</h2><p>${qt(b.l)}, ${faixa(b.l)}</p><div class="fot"></div><div class="ac"><a class="bt" href="${b.l.length>1?'index.html?bairro='+encodeURIComponent(b.n)+'#imoveis':zap(`Olá! Quero visitar: ${b.l[0].t} em ${b.n}, ${rs(b.l[0].p)}${b.l[0].c?`, código ${b.l[0].c}`:''}.`)}">${b.l.length>1?'Ver todos':'Quero visitar'}</a><button class="vol">Voltar ao mapa</button></div>`;
 b.l.slice(0,5).forEach(x=>{const f=document.createElement('button');f.setAttribute('aria-label',`${x.t}, ${rs(x.p)}`);f.innerHTML=`<img src="im/${x.i}.webp" alt="">`;f.onclick=()=>{sel=b.l;abre(x)};pai.querySelector('.fot').append(f)});pai.querySelector('.vol').onclick=volta}
function volta(){at=-1;A=base();A.g=C.g;box.classList.remove('sel');RT.forEach(e=>e.classList.remove('on'))}
addEventListener('keydown',e=>{if(e.key==='Escape'&&at>=0&&!dl.open)volta()});
/* matriz */
const mul=(a,b)=>{const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o};
function mat(){const w=cv.clientWidth,h=cv.clientHeight,cp=Math.cos(C.p),sp=Math.sin(C.p),cg=Math.cos(C.g),sg=Math.sin(C.g),ex=C.x-Math.sin(C.g)*cp*C.d,ey=C.y-Math.cos(C.g)*cp*C.d,ez=sp*C.d;
 const f=[sg*cp,cg*cp,-sp],r=[cg,-sg,0],u=[sg*sp,cg*sp,cp],e=[ex,ey,ez],dt=(a)=>-(a[0]*e[0]+a[1]*e[1]+a[2]*e[2]);
 const V=new Float32Array([r[0],u[0],-f[0],0,r[1],u[1],-f[1],0,r[2],u[2],-f[2],0,dt(r),dt(u),-dt(f),1]);const fy=1/Math.tan(.36),as=w/h,n=40,F=60000;
 /* descentra: a cidade fica à direita do texto (ou embaixo, no celular) */const ox=cel()?0:-.26,oy=cel()?(at>=0?-.30:.16):0;
 return mul(new Float32Array([fy/as,0,0,0,0,fy,0,0,ox,oy,(F+n)/(n-F),-1,0,0,2*F*n/(n-F),0]),V)}
const VS=`#version 300 es
in vec2 q;in vec3 a,b;in vec2 k;uniform mat4 m;uniform vec2 T;uniform float sel,hov,rai,dpr;out vec4 c;out float l;
void main(){vec4 A=m*vec4(a,1.),B=m*vec4(b,1.);if(A.w<20.||B.w<20.){gl_Position=vec4(2.);return;}
 vec2 s=(B.xy/B.w-A.xy/A.w)*T;float n=length(s);vec2 d=n>.01?s/n:vec2(1.,0.),o=vec2(-d.y,d.x);
 vec4 P=mix(A,B,q.x);float per=clamp(3600./P.w,.62,1.9);float w,al;vec3 cor;bool bar=k.y>=0.;bool on=bar&&(k.y==sel||k.y==hov);
 if(k.x>10.5){w=(on?150.:95.)*per;cor=vec3(1.,.66,.30);al=(on?.34:.20)*(sel>=0.&&!on?.4:1.);}
 else if(k.x>9.5){w=(on?13.:9.)*per;cor=vec3(1.,.82,.50);al=(1.-q.x)*(1.-q.x)*(on?1.:.95)*(sel>=0.&&!on?.35:1.);}
 else if(k.x>8.5){w=3.4*per;cor=vec3(1.,.93,.78);al=.95;}
 else{w=(k.x<.5?1.5:k.x<1.5?2.2:k.x<2.5?2.8:3.4)*per;cor=k.x>3.5?vec3(.10,.42,.62):mix(vec3(.17,.26,.56),vec3(.42,.56,.95),clamp(k.x/2.,0.,1.));al=k.x>3.5?.5:.62;
  if(bar){cor=vec3(.95,.72,.40);al=.78;}if(on){cor=vec3(1.,.86,.56);w*=2.1;al=1.;}else if(sel>=0.)al*=.5;}
 w=max(w*dpr,1.4*dpr);gl_Position=vec4(P.xy+(o*q.y*w+d*(q.x*2.-1.)*w*.3)/T*P.w,P.zw);l=q.y;
 float R=length(P.w>0.?mix(a.xy,b.xy,q.x):a.xy);float fr=smoothstep(rai,rai-900.,R);float bor=(1.-smoothstep(rai-900.,rai,R)*0.)*exp(-pow((R-rai+500.)/420.,2.));
 c=vec4(cor*(1.+bor*2.),al*fr*(1.-smoothstep(4300.,7000.,R)));}`;
const FS=`#version 300 es
precision highp float;in vec4 c;in float l;out vec4 o;void main(){float e=abs(l),g=exp(-e*e*7.)+.0*e;o=vec4(c.rgb*c.a*g,1.);}`;
const CAR=[],nc=()=>cel()?260:520;let buf,tot,carI,facI;
function monta(){const D=[],vias=[];for(const r of MAPA.r){let x=r[2],y=r[3];const via=r[0]<=3?{p:[[x,y]],s:[0]}:null;for(let i=4;i<r.length;i+=2){const X=x+r[i],Y=y+r[i+1];D.push(x,y,0,X,Y,0,r[0],r[1]);if(via){via.p.push([X,Y]);via.s.push(via.s.at(-1)+Math.hypot(X-x,Y-y))}x=X;y=Y}if(via&&via.s.at(-1)>160&&Math.hypot(...via.p[0])<5200)vias.push(...Array(r[0]>=1?5:1).fill(via))}
 facI=D.length/8;for(const b of B)D.push(b.x,b.y,0,b.x,b.y,260+b.l.length*120,10,b.i);for(const b of B)D.push(b.x-60,b.y,0,b.x+60,b.y,0,11,b.i);carI=D.length/8;for(let i=0;i<nc();i++){const v=vias[Math.random()*vias.length|0];CAR.push({v,s:Math.random()*v.s.at(-1),d:Math.random()<.5?1:-1,k:9+Math.random()*13});D.push(0,0,0,0,0,0,9,-1)}tot=D.length/8;return new Float32Array(D)}
let dados;function liga(){gl=cv.getContext('webgl2',{antialias:false,alpha:false});if(!gl){box.classList.add('sem');RT.forEach(e=>e.remove());$('.tt p').textContent='Escolha na lista abaixo.';return}
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o},p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);gl.useProgram(p);
 const at=(n,s,st,of,dv)=>{const i=gl.getAttribLocation(p,n);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,s,gl.FLOAT,false,st,of);gl.vertexAttribDivisor(i,dv)};
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,-1,1,-1,0,1,1,1]),gl.STATIC_DRAW);at('q',2,0,0,0);
 dados=monta();buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,dados,gl.DYNAMIC_DRAW);at('a',3,32,0,1);at('b',3,32,12,1);at('k',2,32,24,1);
 U={};for(const k of['m','T','sel','hov','rai','dpr'])U[k]=gl.getUniformLocation(p,k);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.clearColor(.022,.036,.095,1);requestAnimationFrame(q)}
function carros(dt){const o=carI*8;CAR.forEach((c,i)=>{c.s+=c.d*c.k*dt*2.2;const T=c.v.s.at(-1);if(c.s>T){c.s=T;c.d=-1}if(c.s<0){c.s=0;c.d=1}const s=c.v.s;let j=1;while(j<s.length-1&&s[j]<c.s)j++;const a=c.v.p[j-1],b=c.v.p[j],f=(c.s-s[j-1])/(s[j]-s[j-1]||1),x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f,n=(s[j]-s[j-1])||1,ux=(b[0]-a[0])/n*c.d,uy=(b[1]-a[1])/n*c.d,z=o+i*8;dados[z]=x;dados[z+1]=y;dados[z+3]=x+ux*9;dados[z+4]=y+uy*9});gl.bufferSubData(gl.ARRAY_BUFFER,o*4,dados,o)}
function q(t){requestAnimationFrame(q);if(!vis||document.hidden||!gl){ult=t;return}const dt=Math.min(50,t-ult||16)/1000;ult=t;t0||=t;const T=(t-t0)/1000,rai=calmo?9e3:600+sv(.2,4,T)*8400;
 const k=1-Math.exp(-dt*(at>=0?2.6:T<5?1.15:2.2));if(!arr&&!calmo)A.g+=dt*(at>=0?.05:.016);if(giro){A.g+=giro*dt;giro*=Math.exp(-dt*3)}for(const n in C)C[n]=calmo?A[n]:C[n]+(A[n]-C[n])*k;
 const r=Math.min(devicePixelRatio||1,2),w=cv.clientWidth,h=cv.clientHeight,W=Math.round(w*r),H=Math.round(h*r);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;gl.viewport(0,0,W,H)}
 if(!calmo)carros(dt);const m=mat();gl.uniformMatrix4fv(U.m,false,m);gl.uniform2f(U.T,W/2,H/2);gl.uniform1f(U.sel,at);gl.uniform1f(U.hov,hov);gl.uniform1f(U.rai,rai);gl.uniform1f(U.dpr,r);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,calmo?carI:tot);
 /* rótulos: os maiores ganham o lugar; quem bate some */
 const oc=[],or=B.map(b=>b.i).sort((a,b)=>(b===at)-(a===at)||(b===hov)-(a===hov)||B[b].l.length-B[a].l.length);const x0=cel()?0:at>=0?Math.min(430,w*.38)+80:w*.36,y0=cel()?(at>=0?90:260):80,y1=cel()&&at>=0?h*.46:h-50;
 for(const i of or){const b=B[i],z=260+b.l.length*120,e=RT[i],c=m[3]*b.x+m[7]*b.y+m[11]*z+m[15],x=((m[0]*b.x+m[4]*b.y+m[8]*z+m[12])/c+1)/2*w,y=(1-(m[1]*b.x+m[5]*b.y+m[9]*z+m[13])/c)/2*h;e.w||=e.offsetWidth;const ew=i===at?e.w*1.45:e.w,cx=x-ew/2,cy=y-42,ok=c>0&&T>2.2&&cx>x0&&cx+ew<w-6&&cy>y0&&cy<y1&&!oc.some(o=>cx<o[0]+o[2]&&cx+ew>o[0]&&cy<o[1]+32&&cy+32>o[1]);if(ok)oc.push([cx,cy,ew]);e.style.transform=`translate(${cx.toFixed(1)}px,${cy.toFixed(1)}px)`;e.classList.toggle('v',ok||calmo&&ok);e.tabIndex=ok?0:-1}}
function perto(X,Y){const r=cv.getBoundingClientRect(),m=mat();let k=-1,d=46;B.forEach(b=>{const c=m[3]*b.x+m[7]*b.y+m[15],x=((m[0]*b.x+m[4]*b.y+m[12])/c+1)/2*r.width+r.left,y=(1-(m[1]*b.x+m[5]*b.y+m[13])/c)/2*r.height+r.top,e=Math.hypot(X-x,Y-y);if(e<d){d=e;k=b.i}});return k}
cv.addEventListener('pointerdown',e=>{arr={x:e.clientX,m:0};cv.setPointerCapture(e.pointerId)});cv.addEventListener('pointermove',e=>{if(arr){const d=e.clientX-arr.x;arr.x=e.clientX;arr.m+=Math.abs(d);A.g+=d*.0042;giro=d*.12}else if(e.pointerType!=='touch'){hov=perto(e.clientX,e.clientY);cv.style.cursor=hov>=0?'pointer':'grab'}});
cv.addEventListener('pointerup',e=>{const a=arr;arr=null;if(a&&a.m<8){const k=perto(e.clientX,e.clientY);if(k>=0)vai(B[k])}});cv.addEventListener('pointercancel',()=>arr=null);
new IntersectionObserver(([e])=>vis=e.isIntersecting).observe(cv);addEventListener('resize',()=>{if(at<0){const g=A.g;A=base();A.g=g}});liga();
return{B,vai,volta}})();
