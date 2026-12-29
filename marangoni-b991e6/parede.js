/* Parede redonda: os imóveis são janelas de uma sala circular. Um único shader traça a parede, o recuo das janelas e o reflexo no piso. */
const Parede=(()=>{
const cv=$('#parede'),cel=innerWidth<=820&&innerHeight>innerWidth,G=cel?{R:4,C:14,f:46,z:.60,cy:.52,s:-.33,p:.252}:{R:3,C:19,f:78,z:.56,cy:.30,s:-.10,p:.196};
const N=G.R*G.C,TAU=Math.PI*2,cel2=[];
/* as melhores fotos na fileira do meio, o resto espalhado; sobras repetem as primeiras */
{const o=L.slice();while(o.length<N)o.push(L[o.length-L.length]);const m=G.R>>1,fila=[m,...[...Array(G.R).keys()].filter(r=>r!==m)];const ini=1.15/TAU*G.C,cols=[...Array(G.C).keys()].sort((a,b)=>{const d=c=>{const e=Math.abs(c+.5-ini)%G.C;return Math.min(e,G.C-e)};return d(a)-d(b)});let k=0;for(const r of fila){cols.forEach(c=>{cel2[c*G.R+r]=o[k++]})}}
const C0=Math.floor(1.15/TAU*G.C),CEN=C0*G.R+(G.R>>1);let gl,U,tex,prog,ent=calmo?0:1,merg=0,mc=null,mb=0,dAnt=0,rolS=0,cena=()=>{},est=new Float32Array(N),alvo=new Float32Array(N).fill(1),atras=new Float32Array(N),dado=new Uint8Array(N*4),yaw=(C0+.5)*TAU/G.C,vy=0,n=calmo?1:0,t0=0,ult=0,vis=true,hov=-1,mx=0,my=0,px=0,py=0,rol=0,arr=null,moveu=0,zoom=0,zalvo=0,zc=null,esc=1.5,lento=0,pronto=false,rapido=0;
const VS=`#version 300 es
in vec2 p;out vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}`;
const FS=`#version 300 es
precision highp float;in vec2 v;out vec4 cor;uniform sampler2D A,E;uniform vec2 T;uniform vec3 O;uniform float S,yaw,n,px,t;uniform vec2 M;
const float C=${G.C}.,R=${G.R}.,P=${G.p};const float TAU=6.2831853;
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec3 foto(float i,vec2 q,float l){vec2 c=vec2(mod(i,8.),floor(i/8.));q=clamp(q,vec2(.006),vec2(.994));return textureLod(A,vec2((c.x+q.x)*512./4096.,(c.y+q.y)*292./2048.),l).rgb;}
vec4 st(float c,float r){return texelFetch(E,ivec2(int(mod(c,C)*R+r),0),0);}
vec3 parede(vec2 h,vec2 par,float lod,float dist){ /* h: coluna, linha contínuas; par: inclinação do olhar */
 float c=floor(h.x),r=floor(h.y);vec2 f=vec2(h.x-c,h.y-r);vec4 e=(r<0.||r>=R)?vec4(0.):st(c,r);float lit=e.g;
 vec2 a=vec2(.045,.075),q=(f-a)/(1.-2.*a);
 vec3 gesso=mix(vec3(.80,.82,.84),vec3(.030,.043,.105),smoothstep(.25,.95,n));gesso=mix(gesso,vec3(.86,.60,.42),(1.-abs(n*2.-1.))*.45);
 vec2 d=max(abs(q-.5)-.5,0.)*(1.-2.*a)*vec2(1.7,1.);vec3 quente=vec3(1.,.72,.38);
 float g=exp(-length(d)*13.)*lit;float vx=st(c+(f.x>.5?1.:-1.),r).g;float ry=r+(f.y>.5?1.:-1.);float vz=(ry<0.||ry>=R)?0.:st(c,ry).g;
 g+=exp(-(min(f.x,1.-f.x)+a.x)*22.)*vx*.8+exp(-(min(f.y,1.-f.y)+a.y)*13.)*vz*.8;
 vec3 o=gesso*(1.+n*g*2.2)+quente*g*.20*n;
 float aa=px*dist/(TAU/C)*1.3;vec2 ca=smoothstep(vec2(-aa,-aa*1.7),vec2(aa,aa*1.7),q)*smoothstep(vec2(-aa,-aa*1.7),vec2(aa,aa*1.7),1.-q);float cob=ca.x*ca.y;
 if(cob>0.){vec3 fora=o;
  float pf=.05;vec2 w=q+par*pf/(vec2(TAU/C,P)*(1.-2.*a));
  vec2 b=clamp(w,0.,1.);float jamba=smoothstep(0.,aa*2.,length(w-b));
  float kb=.5+.5*sin(t*.16+c*1.7+r*2.3);vec2 fz=(vec2(b.x,1.-b.y)-.5)*(1.-.09*kb-.02)+.5+vec2(sin(t*.11+c*2.1),cos(t*.09+r*1.9))*.018;vec3 im=foto(floor(e.r*255.+.5),fz,lod);
  float cz=dot(im,vec3(.3,.59,.11));vec3 apag=mix(im,mix(vec3(cz),im,.45)*vec3(.115,.15,.29),n);vec3 ac=im*mix(1.,1.12,n)+quente*.03*n;
  float vin=1.-.35*n*pow(length(q-.5)*1.25,3.);
  vec3 vid=mix(apag,ac*vin,mix(1.,lit,smoothstep(.2,.7,n)));vid*=1.+e.b*.22;
  float fund=clamp(length((w-b)*(vec2(TAU/C,P)))/pf,0.,1.);
  vec3 jb=mix(gesso*.62,mix(vec3(.05,.065,.15),vec3(1.,.74,.42)*(1.05-.55*fund),lit),smoothstep(.15,.9,n));
  o=mix(vid,jb,jamba);
  float bd=min(min(q.x,1.-q.x)*1.7,min(q.y,1.-q.y));o+=quente*(1.-smoothstep(.0,.016+aa,bd))*(lit*.4*n+e.b*.8);o=mix(fora,o,cob);
 }
 return o;}
vec3 ceu(vec3 d){float k=clamp(d.y*1.35+.05,0.,1.);vec3 dia=mix(vec3(.90,.93,.95),vec3(.50,.68,.88),k),por=mix(vec3(1.,.62,.36),vec3(.30,.30,.58),k),noi=mix(vec3(.075,.105,.24),vec3(.018,.028,.075),k);
 vec3 o=n<.5?mix(dia,por,smoothstep(.05,.5,n)):mix(por,noi,smoothstep(.5,.95,n));
 vec2 g=vec2(atan(d.x,-d.z)*40.+yaw*40.,d.y*46.),i=floor(g);float s=h1(i);if(s>.90){float b=length(fract(g)-.5-.3*(vec2(h1(i+3.),h1(i+7.))-.5));o+=vec3(.85,.9,1.)*smoothstep(.10,.0,b)*(.62+.18*sin(t*.5+s*90.))*smoothstep(.7,1.,n);}return o;}
void main(){vec3 d=normalize(vec3(v*T+vec2(0.,S),-1.));vec3 o=O;float a=dot(d.xz,d.xz),b=dot(o.xz,d.xz),c=dot(o.xz,o.xz)-1.;float t1=(-b+sqrt(max(b*b-a*c,0.)))/a;vec3 p=o+d*t1;
 float an=atan(p.x,-p.z)+yaw;vec2 nn=normalize(p.xz),tg=vec2(-nn.y,nn.x);float dn=max(dot(d.xz,nn),.12);vec2 par=vec2(-dot(d.xz,tg),0.);
 /* sentido da tangente igual ao do ângulo crescente */
 vec2 ta=vec2(-p.z,p.x)*vec2(1.,1.);par=vec2(dot(d.xz,normalize(vec2(-p.z,p.x)))/dn,d.y/dn);
 float H=R*P,lod=max(0.,log2(t1*px*512./(TAU/C*.91)));vec2 h=vec2(an/(TAU/C),p.y/P);vec3 x;
 if(p.y>H){x=ceu(d);float bo=smoothstep(.02,0.,p.y-H);x=mix(x,mix(vec3(.93),vec3(.10,.13,.25),n),bo*.9);}
 else if(p.y>=0.){x=parede(h,par,lod,t1);}
 else{float tf=-o.y/d.y;vec3 q=o+d*tf;float fr=mix(.42,.86,pow(1.-clamp(-d.y,0.,1.),3.));float yy=-p.y;
  vec3 re=vec3(0.);float bl=.012+yy*.10;for(int i=0;i<5;i++){float k=(float(i)-2.)*.5;vec2 hh=vec2(h.x+k*bl*.5,(yy+k*bl)/P);re+=yy>H?mix(vec3(.86,.89,.92),vec3(.03,.04,.10),n):parede(hh,vec2(par.x,-par.y),lod+1.+yy*4.,t1*2.);}re/=5.;
  vec3 pis=mix(vec3(.74,.77,.80),vec3(.016,.024,.062),smoothstep(.2,.9,n));pis=mix(pis,vec3(.55,.36,.30),(1.-abs(n*2.-1.))*.4);
  float so=exp(-(1.-length(q.xz))*7.);x=mix(pis,re,fr*(1.-.55*smoothstep(0.,H*1.1,yy)));x+=vec3(1.,.66,.34)*so*.07*n;}
 x+=vec3(.9,.52,.30)*.055*n*exp(-abs(p.y)*7.)*clamp(t1-.6,0.,1.);
 cor=vec4(x,1.);}`;
/* lente: brilho que vaza das janelas, rastro anamórfico, foco no centro, cor de cinema e grão */
const FB=`#version 300 es
precision highp float;in vec2 v;out vec4 cor;uniform sampler2D A;uniform vec2 d;uniform float lim;
void main(){vec2 u=v*.5+.5;vec3 s=vec3(0.);float w=0.;for(int i=-7;i<=7;i++){float f=float(i),g=exp(-f*f/18.);vec3 c=texture(A,u+d*f).rgb;if(lim>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(lim,1.05,l)*vec3(1.05,.92,.72);}s+=c*g;w+=g;}cor=vec4(s/w,1.);}`;
const FF=`#version 300 es
precision highp float;in vec2 v;out vec4 cor;uniform sampler2D A,B,D,F;uniform float n,t,K,asp,mb;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 u=v*.5+.5,c=v;float r=length(c*vec2(1.,.72));float bo=smoothstep(.62,1.25,r)*(.75-.35*K)+K*smoothstep(.35,1.,r)*.55;
 vec2 ca=c*.0011*r*r;vec3 x=vec3(texture(A,u+ca).r,texture(A,u).g,texture(A,u-ca).b);x=mix(x,texture(F,u).rgb,clamp(bo,0.,.92));
 /* obturador aberto: a imagem risca do centro para fora na velocidade da câmera */
 if(mb>.003){vec3 m=vec3(0.);float j=h(gl_FragCoord.xy+t),w=0.;for(int i=0;i<18;i++){float k=(float(i)+j)/18.-.5;vec2 q=.5+(u-.5)*(1.-mb*k*2.);vec3 z=texture(A,q).rgb;float g=1.+2.*smoothstep(.6,1.,max(z.r,z.g));m+=z*g;w+=g;}x=mix(x,m/w,smoothstep(.003,.03,mb));}
 x+=texture(B,u).rgb*(.10+.42*n);x+=texture(D,u).rgb*vec3(.55,.62,1.)*.50*n;
 /* pontos de luz fora de foco, em primeiro plano */
 for(int i=0;i<9;i++){float f=float(i);vec2 q=vec2(fract(h(vec2(f,3.))+t*.006*(1.+f*.13))*2.6-1.3,h(vec2(f,9.))*1.7-.75+sin(t*.13+f*2.)*.06);float R=.035+.075*h(vec2(f,5.)),e=length((c-q)*vec2(asp,1.))/R;x+=mix(vec3(1.,.72,.40),vec3(.55,.68,1.),step(.7,h(vec2(f,1.))))*(smoothstep(1.,.86,e)*.55+smoothstep(.75,1.,e)*smoothstep(1.08,1.,e)*.5)*.085*n*(1.-K);}
 x=max(x,0.);vec3 al=max(x-.78,0.);x=min(x,.78)+al/(1.+al*2.6);x=clamp(x,0.,1.);x=mix(x,x*x*(3.-2.*x),.30*n+.10);float l=dot(x,vec3(.3,.59,.11));x=mix(x+vec3(-.010,.004,.020)*n*(1.-l),x*vec3(1.045,1.0,.945),smoothstep(.1,.8,l)*n);
 x*=1.-(.18+.34*n)*smoothstep(.45,1.45,r);x+=(h(gl_FragCoord.xy+fract(t)*91.)-.5)*.020;cor=vec4(x,1.);}`;
let P2,P3,FBO={};
function alvoT(k,w,h){let o=FBO[k];if(o&&o.w===w&&o.h===h)return o;if(o){gl.deleteTexture(o.t);gl.deleteFramebuffer(o.f)}o={w,h,t:gl.createTexture(),f:gl.createFramebuffer()};gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,o.t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const x of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,x,gl.LINEAR);for(const x of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,x,gl.CLAMP_TO_EDGE);gl.bindFramebuffer(gl.FRAMEBUFFER,o.f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,o.t,0);return FBO[k]=o}
const tri=()=>gl.drawArrays(gl.TRIANGLES,0,3),em=o=>{gl.bindFramebuffer(gl.FRAMEBUFFER,o?o.f:null);gl.viewport(0,0,o?o.w:cv.width,o?o.h:cv.height)},usa=(i,o)=>{gl.activeTexture(gl.TEXTURE2+i);gl.bindTexture(gl.TEXTURE_2D,o.t)};
function borra(de,para,dx,dy,lim){em(para);usa(0,de);gl.uniform2f(P2.u.d,dx,dy);gl.uniform1f(P2.u.lim,lim);tri()}
function liga(){gl=cv.getContext('webgl2',{antialias:false,alpha:false});if(!gl||gl.getParameter(gl.MAX_TEXTURE_SIZE)<4096)return sem();
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o},faz=(f,us)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);gl.useProgram(p);const u={};us.forEach(k=>u[k]=gl.getUniformLocation(p,k));return{p,u}};
 P2=faz(FB,['A','d','lim']);gl.uniform1i(P2.u.A,2);P3=faz(FF,['A','B','D','F','n','t','K','asp','mb']);['A','B','D','F'].forEach((k,i)=>gl.uniform1i(P3.u[k],2+i));const p=prog=faz(FS,[]).p;
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 U={};for(const k of['A','E','T','O','S','yaw','n','px','t','M'])U[k]=gl.getUniformLocation(p,k);gl.uniform1i(U.A,0);gl.uniform1i(U.E,1);
 const im=new Image;im.onerror=sem;im.onload=()=>{gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAX_LOD,3);
  gl.activeTexture(gl.TEXTURE1);tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
  window.PAREDE=null;pronto=true;if(calmo)est.set(alvo);cv.classList.add('ok');atras.forEach((_,i)=>{const d=Math.abs(Math.floor(i/G.R)-C0),k=Math.min(d,G.C-d);atras[i]=calmo||i===CEN?0:1.7+k*.24+(i%G.R)*.09});requestAnimationFrame(q)};im.src=window.PAREDE;
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;sem()})}
function sem(){gl=null;cv.hidden=true;const d=$('.reserva');d.hidden=false;d.replaceChildren(...L.slice(0,cel?20:24).map(x=>Object.assign(new Image,{src:`im/${x.i}.webp`,alt:''})));$('.hero').classList.remove('claro')}
function cam(){const w=cv.clientWidth,h=cv.clientHeight,e=v=>v*v*(3-2*v);let tx=Math.tan(G.f*Math.PI/360),ty=tx*h/w;if(!cel&&ty<.46){ty=.46;tx=ty*w/h}
 const S=ult/1000,bx=calmo?0:Math.sin(S*.31)*.012+Math.sin(S*.73)*.004,by=calmo?0:Math.sin(S*.43+1.)*.006;
 const o=[px*.10+bx,G.cy+py*.05+by,G.z],s=cel?G.s*ty:G.s*(ty/.48),y0=((G.R>>1)+.5)*G.p;
 let K=0,y=y0,z=-.62;const q=e(zoom);
 if(zc&&q>0){K=q;y=zc.y;z=-.62}
 if(ent>K){K=ent;y=y0;z=cel?-.72:-.70}
 if(merg>K){K=merg;y=y0;z=cel?-.915:-.875}
 const v=1-K;return{w,h,tx,ty,o:[o[0]*v,o[1]*v+y*K,o[2]*v+z*K],s:s*v,K}}
const passo=(a,b,k)=>a+(b-a)*k;
function q(t){requestAnimationFrame(q);if(!gl||!vis||document.hidden){ult=t;return}const dt=Math.min(50,t-ult||16)/1000;ult=t;t0||=t;const T=(t-t0)/1000;
 if(T>1.5&&T<9){lento=passo(lento||dt,dt,.05);if(lento>.026&&esc>.8){esc=Math.max(.75,esc*.72);lento=.016;t0+=0}}
 if(!calmo)n=sv(.6,3.4,T);$('.hero').classList.toggle('claro',n<.45&&T>.05);
 if(!arr){vy=passo(vy,(hov>=0||zalvo||calmo||T<4.2||merg>.02)?0:.022,1-Math.exp(-dt*(T<7?.7:2.2)));if(!zalvo)yaw+=vy*dt}
 if(zc&&zalvo){let d=(zc.a-yaw)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;yaw+=d*(1-Math.exp(-dt*7))}
 ent=calmo?0:1-sv(.25,3.9,T);rolS=Math.abs(rol-rolS)<.0004?rol:passo(rolS,rol,1-Math.exp(-dt*9));cena(rolS);merg=calmo?0:sv(.06,.54,rolS);
 if(merg>0){if(!mc){let m=9;for(let c=0;c<G.C;c++){let d=((c+.5)*TAU/G.C-yaw)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;if(Math.abs(d)<Math.abs(m))m=d}mc={a:yaw+m}}yaw+=(mc.a-yaw)*(1-Math.exp(-dt*5))}else mc=null;
 zoom=zalvo>zoom?Math.min(1,zoom+dt/.85):Math.max(0,zoom-dt/.6);if(!zoom&&!zalvo)zc=null;
 px=passo(px,calmo?0:mx,1-Math.exp(-dt*3));py=passo(py,calmo?0:my,1-Math.exp(-dt*3));
 for(let i=0;i<N;i++){atras[i]-=dt;if(atras[i]<=0){const a=alvo[i],e=est[i];est[i]=a>e?Math.min(a,e+dt/.9):a<e?Math.max(a,e-dt/.45):e}const f=est[i]*est[i]*(3-2*est[i]);dado[i*4]=cel2[i].n;dado[i*4+1]=f*255;dado[i*4+2]=i===hov?255:Math.max(0,dado[i*4+2]-dt*900)}
 const w=cv.clientWidth,h=cv.clientHeight,W=Math.round(w*esc),H=Math.round(h*esc);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
 const c=cam(),a1=alvoT('cena',W,H),tm=(k,d)=>alvoT(k,Math.max(2,W/d|0),Math.max(2,H/d|0)),f1=tm('f1',3),f2=tm('f2',3),b1=tm('b1',4),b2=tm('b2',4),r1=tm('r1',8),r2=tm('r2',8);
 gl.useProgram(prog);em(a1);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N,1,0,gl.RGBA,gl.UNSIGNED_BYTE,dado);
 gl.uniform2f(U.T,c.tx,c.ty);gl.uniform3f(U.O,...c.o);gl.uniform1f(U.S,c.s);gl.uniform1f(U.yaw,yaw);gl.uniform1f(U.n,n);gl.uniform1f(U.px,2*c.tx/W);gl.uniform1f(U.t,T%600);tri();
 gl.useProgram(P2.p);const x=1/W,y=1/H;borra(a1,f1,x*3,0,0);borra(f1,f2,0,y*3,0);borra(a1,b1,x*5.5,0,.72);borra(b1,b2,0,y*5.5,0);borra(a1,r1,x*20,0,.90);borra(r1,r2,x*52,0,0);
 gl.useProgram(P3.p);em(null);usa(0,a1);usa(1,b2);usa(2,r2);usa(3,f2);gl.uniform1f(P3.u.n,n);gl.uniform1f(P3.u.t,T%600);gl.uniform1f(P3.u.K,c.K);gl.uniform1f(P3.u.asp,w/h);{const di=1+c.o[2],ve=Math.abs(Math.log((dAnt||di)/di))/Math.max(dt,.004);dAnt=di;mb=calmo?0:passo(mb,Math.min(.34,ve*.055),1-Math.exp(-dt*16));gl.uniform1f(P3.u.mb,mb)}tri()}
function acha(X,Y){if(!pronto||!gl)return-1;const r=cv.getBoundingClientRect(),c=cam();let d=[((X-r.left)/r.width*2-1)*c.tx,(1-(Y-r.top)/r.height*2)*c.ty+c.s,-1];const a=d[0]**2+1,b=c.o[0]*d[0]-c.o[2],e=c.o[0]**2+c.o[2]**2-1,t=(-b+Math.sqrt(b*b-a*e))/a,x=c.o[0]+d[0]*t,y=c.o[1]+d[1]*t,z=c.o[2]-t,l=Math.floor(y/G.p);if(l<0||l>=G.R)return-1;let k=Math.floor((Math.atan2(x,-z)+yaw)/(TAU/G.C));k=((k%G.C)+G.C)%G.C;return k*G.R+l}
const hero=$('.hero'),et=$('#et');
cv.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();mx=(e.clientX-r.left)/r.width*2-1;my=1-(e.clientY-r.top)/r.height*2;if(arr){const d=(e.clientX-arr.x)*2*cam().tx/r.width*.62;yaw-=d;vy=-d*30;moveu+=Math.abs(e.clientX-arr.x);arr.x=e.clientX;et.classList.remove('v');return}if(e.pointerType==='touch')return;const k=acha(e.clientX,e.clientY);hov=k;cv.style.cursor=k>=0?'pointer':'grab';if(k>=0){const x=cel2[k];et.innerHTML=`<b>${rs(x.p)}</b>${x.t}, ${x.b}`;et.style.transform=`translate(${Math.min(e.clientX-r.left+18,r.width-et.offsetWidth-14)}px,${Math.max(8,e.clientY-r.top-et.offsetHeight-14)}px)`}et.classList.toggle('v',k>=0)});
cv.addEventListener('pointerleave',()=>{hov=-1;mx=my=0;et.classList.remove('v')});
cv.addEventListener('pointerdown',e=>{arr={x:e.clientX};moveu=0;cv.setPointerCapture(e.pointerId)});
for(const k of['pointerup','pointercancel'])cv.addEventListener(k,e=>{const f=arr;arr=null;vy=lim(vy,-2.5,2.5);if(!f||k==='pointercancel'||moveu>8)return;const i=acha(e.clientX,e.clientY);if(i<0||zalvo)return;hov=-1;et.classList.remove('v');const c=Math.floor(i/G.R),r=i%G.R;zc={a:(c+.5)*TAU/G.C,y:(r+.5)*G.p};zalvo=1;setTimeout(()=>{if(!sel.includes(cel2[i]))sel=L;abre(cel2[i])},calmo?0:820)});
dl.addEventListener('close',()=>{zalvo=0});
new IntersectionObserver(([e])=>vis=e.isIntersecting).observe(cv);{const ab=$('.abre'),fi=$('.filme'),v=fi.querySelector('video');v.poster=`v/filme-${cel?'c':'d'}.webp`;v.src=`v/filme-${cel?'c':'d'}.mp4`;cena=x=>{const k=sv(.46,.62,x);fi.style.opacity=k;fi.style.visibility=k?'visible':'hidden';hero.style.setProperty('--sai',1-sv(.03,.16,x));hero.style.setProperty('--fz',1.16-.16*sv(.44,.9,x));hero.style.setProperty('--fb',sv(.6,.78,x));hero.classList.toggle('la',x>.12);const tk=k>.01&&ab.getBoundingClientRect().bottom>0;if(tk===v.paused)tk?v.play().catch(()=>{}):v.pause()};
const f=()=>{if(calmo)return;const r=ab.getBoundingClientRect();rol=lim(-r.top/(r.height-innerHeight));if(!gl||!vis){rolS=rol;cena(rol)}};addEventListener('scroll',f,{passive:true});addEventListener('resize',f);f()}
{const s=document.createElement('script');s.src=innerWidth<=820?'img/parede-m.js':'img/parede-g.js';s.onload=liga;s.onerror=sem;document.body.append(s)}
let troca=0;
/* quem combina vem para a frente: a parede apaga, reorganiza e acende do centro para fora */
function arruma(l){const dist=i=>{let d=((Math.floor(i/G.R)+.5)*TAU/G.C-yaw)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;const v=(i%G.R)-(G.R-1)/2;return Math.hypot(d/(TAU/G.C)*(cel?1.5:.8),v*.9)},c=[...Array(N).keys()].sort((a,b)=>dist(a)-dist(b)),r=L.filter(x=>!l.includes(x)),o=[...l,...r];while(o.length<N)o.push(r.length?r[o.length%r.length]:L[o.length%L.length]);c.forEach((k,i)=>{cel2[k]=o[i];alvo[k]=l.includes(o[i])?1:0;atras[k]=Math.min(i,30)*.035})}
return{acende(l){clearTimeout(troca);if(!pronto||(ult-t0)/1000<5&&!calmo){if(l.length<L.length)troca=setTimeout(()=>this.acende(l),400);return}
  if(calmo){arruma(l);est.set(alvo);return}alvo.fill(0);atras.fill(0);troca=setTimeout(()=>arruma(l),480)},get luz(){return est},get borrao(){return mb},get estado(){return{pronto,n,N,esc,yaw,zoom}},set n(v){n=v}}
})();
