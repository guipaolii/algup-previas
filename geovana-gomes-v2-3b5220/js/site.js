/* Geovana Gomes Advocacia, prévia escura. GSAP e Lenis servidos pelo próprio site.
   Sem eles, com "menos movimento" ligado ou no modo ?estatico, a página fica completa, só sem animação. */
const estatico = location.search.includes("estatico");
const menosMovimento = estatico || matchMedia("(prefers-reduced-motion: reduce)").matches;
const porId = id => document.getElementById(id);

/* ---- cabeçalho, barra de leitura e botão flutuante ---- */
const topo = porId("topo"), zap = porId("zap"), nav = porId("nav"), abrirMenu = porId("abrirMenu"), progresso = porId("progresso");
function marcarTopo(){
  topo.classList.toggle("solido", scrollY > 40 || nav.classList.contains("aberto"));
  zap.classList.toggle("visivel", scrollY > innerHeight * .8);
  const total = document.documentElement.scrollHeight - innerHeight;
  progresso.style.transform = `scaleX(${total > 0 ? scrollY / total : 0})`;
}
addEventListener("scroll", marcarTopo, {passive:true});
marcarTopo();

/* ---- menu do celular ---- */
function menu(aberto){
  nav.classList.toggle("aberto", aberto);
  abrirMenu.setAttribute("aria-expanded", String(aberto));
  abrirMenu.textContent = aberto ? "Fechar" : "Menu";
  marcarTopo();
}
abrirMenu.addEventListener("click", () => menu(!nav.classList.contains("aberto")));
nav.addEventListener("click", e => { if (e.target.closest("a")) menu(false); });
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && nav.classList.contains("aberto")) { menu(false); abrirMenu.focus(); }
});

/* ---- áreas: uma aberta por vez ---- */
const itens = [...porId("lista").children];
itens.forEach(item => item.querySelector("button").addEventListener("click", () => {
  itens.forEach(outro => {
    const aberto = outro === item && !outro.classList.contains("aberto");
    outro.classList.toggle("aberto", aberto);
    outro.querySelector("button").setAttribute("aria-expanded", String(aberto));
  });
}));

/* ---- perguntas: uma aberta por vez ---- */
const perguntas = [...document.querySelectorAll(".faq details")];
perguntas.forEach(d => d.addEventListener("toggle", () => { if (d.open) perguntas.forEach(o => { if (o !== d) o.open = false; }); }));

/* ---- conferidor: compara com o número publicado, sem enviar nada ---- */
const NUMEROS_DO_ESCRITORIO = {"11962826161":"o WhatsApp"};
const MINIMO_COM_DDD = 10;
function soNumero(texto){
  const digitos = texto.replace(/\D/g, "");
  if (digitos.length > 11 && digitos.startsWith("55")) return digitos.slice(2);
  if (!digitos.startsWith("0")) return digitos;
  return digitos.length > 12 ? digitos.slice(3) : digitos.slice(1);
}
porId("conferidor").addEventListener("submit", e => {
  e.preventDefault();
  const numero = soNumero(porId("numero").value), resultado = porId("resultado");
  const completo = numero.length >= MINIMO_COM_DDD;
  const oficial = NUMEROS_DO_ESCRITORIO[numero];
  resultado.className = "resultado" + (completo ? (oficial ? " sim" : " nao") : "");
  resultado.textContent = !completo ? "Digite o número completo, com DDD."
    : oficial ? `Este é ${oficial} do escritório. Mesmo assim, nunca envie senha ou código por mensagem.`
    : "Este número não é do escritório. Não pague nada e chame no (11) 96282-6161 para confirmar.";
});

/* ---- movimento: devagar e discreto ---- */
if (window.gsap && window.ScrollTrigger && !menosMovimento) {
  document.documentElement.classList.add("anima");
  gsap.registerPlugin(ScrollTrigger);

  if (window.Lenis) {
    const lenis = new Lenis({duration:1.2, smoothWheel:true});
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener("click", e => {
      const alvo = document.querySelector(a.getAttribute("href"));
      if (alvo) { e.preventDefault(); lenis.scrollTo(alvo, {offset:-84}); }
    }));
  }

  const suave = "power2.out";
  /* abertura: linhas do título sobem de dentro de uma máscara; o retrato se abre de baixo */
  document.querySelectorAll(".titulo h1 .l").forEach(l => { l.innerHTML = `<span style="display:inline-block">${l.innerHTML}</span>`; l.style.overflow = "hidden"; l.style.paddingBottom = ".06em"; });
  gsap.timeline({defaults:{ease:"power3.out"}})
    .from(".titulo h1 .l > span", {yPercent:110, duration:1.3, stagger:.12}, .15)
    .from([".sobre", ".apoio", ".acoes"], {opacity:0, y:14, duration:1.1, stagger:.1}, .5)
    .from(".filete", {scaleX:0, duration:1.6, ease:"power3.inOut"}, .35)
    .from(".abertura .fundo img", {scale:1.14, opacity:0, duration:2.4, ease:suave}, 0);
  /* 17/12: a mesa do fundo desce devagar e escurece ao rolar; o retrato agora abre na seção Escritório */
  gsap.to(".abertura .fundo img", {yPercent:12, ease:"none", scrollTrigger:{trigger:".abertura", start:"top top", end:"bottom top", scrub:true}});
  gsap.to(".abertura .titulo", {yPercent:-14, opacity:.2, ease:"none", scrollTrigger:{trigger:".abertura", start:"top top", end:"bottom top", scrub:true}});
  gsap.fromTo("#moldura", {clipPath:"inset(100% 0 0 0 round 200px 200px 6px 6px)"}, {clipPath:"inset(0% 0 0 0 round 200px 200px 6px 6px)", duration:1.6, ease:"power3.inOut", clearProps:"clipPath", scrollTrigger:{trigger:"#moldura", start:"top 82%"}});
  gsap.from("#moldura img", {scale:1.12, duration:2.2, ease:suave, scrollTrigger:{trigger:"#moldura", start:"top 82%"}});

  /* textos que entram de leve */
  gsap.utils.toArray(".sobe").forEach(el => gsap.from(el, {opacity:0, y:18, duration:1.1, ease:suave, scrollTrigger:{trigger:el, start:"top 88%"}}));


  /* áreas: as linhas se desenham uma a uma */
  gsap.from(".item", {opacity:0, y:12, duration:.9, stagger:.07, ease:suave, scrollTrigger:{trigger:"#lista", start:"top 80%"}});

  /* como funciona: o fio se preenche e acende cada passo */
  const passos = [...document.querySelectorAll(".passo")], caixa = porId("passos");
  ScrollTrigger.create({trigger:caixa, start:"top 75%", end:"bottom 55%", scrub:true, onUpdate:s => {
    caixa.style.setProperty("--fio", s.progress.toFixed(3));
    passos.forEach((p, i) => p.classList.toggle("aceso", s.progress >= i / (passos.length - 1) - .02));
  }});
  caixa.style.setProperty("--fio", 0);

  /* títulos das seções: cada palavra sobe de dentro de uma máscara */
  document.querySelectorAll("h2.sobe").forEach(h => {
    h.classList.remove("sobe");
    const andar = no => [...no.childNodes].forEach(filho => {
      if (filho.nodeType === 3) {
        const frag = document.createDocumentFragment();
        filho.textContent.split(/(\s+)/).forEach(parte => {
          if (!parte) return;
          if (/^\s+$/.test(parte)) { frag.append(parte); return; }
          const caixa = document.createElement("span"); caixa.className = "pal";
          const dentro = document.createElement("span"); dentro.textContent = parte;
          caixa.append(dentro); frag.append(caixa);
        });
        filho.replaceWith(frag);
      } else if (filho.nodeType === 1) andar(filho);
    });
    andar(h);
    gsap.from(h.querySelectorAll(".pal > span"), {yPercent:105, duration:1.1, stagger:.05, ease:"power3.out", scrollTrigger:{trigger:h, start:"top 86%"}});
  });

  /* selo do retrato gira devagar com a rolagem */
  gsap.to("#selo", {rotate:360, ease:"none", scrollTrigger:{trigger:"body", start:"top top", end:"bottom bottom", scrub:1}});
  /* retrato acompanha o mouse, bem de leve */
  const moldura = porId("moldura");
  if (matchMedia("(pointer:fine)").matches) addEventListener("mousemove", e => {
    const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
    gsap.to(moldura, {x:x * 14, y:y * 10, duration:1.2, ease:"power2.out"});
  });

  /* números contam até o valor */
  document.querySelectorAll("[data-conta]").forEach(el => {
    const alvo = +el.dataset.conta, obj = {v:0};
    gsap.to(obj, {v:alvo, duration:1.8, ease:"power2.out", scrollTrigger:{trigger:"#numeros", start:"top 85%"}, onUpdate:() => el.textContent = Math.round(obj.v)});
  });

  /* mapa: os estados acendem de Osasco para fora, com a seção presa; linhas saem de Osasco e o contador vai a 27 */
  (() => {
    const sec = porId("brasil"), estados = [...sec.querySelectorAll(".estados path")], arcos = [...sec.querySelectorAll(".arcos path")];
    const num = porId("ufs"), uf = porId("uf");
    arcos.forEach(a => { const l = a.getTotalLength(); a.style.strokeDasharray = l; a.style.strokeDashoffset = l; });
    num.textContent = "0";
    const desktop = matchMedia("(min-width:900px)").matches, conta = {i:0};
    gsap.timeline({scrollTrigger:{trigger:sec, start:desktop ? "top top" : "top 70%", end:desktop ? "+=150%" : "bottom 60%", scrub:true, pin:desktop}})
      .to(conta, {i:estados.length, ease:"none", duration:1, onUpdate:() => {
        const n = Math.round(conta.i);
        estados.forEach((p, k) => p.classList.toggle("aceso", k < n));
        num.textContent = n; uf.textContent = n ? estados[n - 1].dataset.uf : "";
      }}, 0)
      .to(arcos, {strokeDashoffset:0, ease:"none", stagger:.04, duration:.5}, .1)
      .from(sec.querySelector(".mapa svg"), {scale:.92, rotate:-3, transformOrigin:"70% 70%", ease:"none", duration:1}, 0);
  })();

  /* artigos entram em escada */
  gsap.from(".cartao", {opacity:0, y:30, duration:1.1, stagger:.12, ease:suave, scrollTrigger:{trigger:".cartoes", start:"top 82%"}});

  document.fonts.ready.then(() => ScrollTrigger.refresh());
}
