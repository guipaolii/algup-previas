/* Geovana Gomes Advocacia, prévia. Sem dependência externa: o GSAP é servido pelo próprio site.
   Sem GSAP, com "menos movimento" ligado ou no modo ?estatico, a página continua completa, só sem animação. */
document.documentElement.classList.add("js");
const estatico = location.search.includes("estatico");
const menosMovimento = estatico || matchMedia("(prefers-reduced-motion: reduce)").matches;
const porId = id => document.getElementById(id);

/* ---- cabeçalho sólido e botão flutuante ---- */
const topo = porId("topo"), zap = porId("zap"), nav = porId("nav"), abrirMenu = porId("abrirMenu");
function marcarTopo(){
  topo.classList.toggle("solido", scrollY > 40 || nav.classList.contains("aberto"));
  zap.classList.toggle("visivel", scrollY > innerHeight * .8);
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

/* ---- extrato: uma linha aberta por vez ---- */
const linhas = [...porId("linhas").children];
function abrirLinha(escolhida){
  linhas.forEach(linha => {
    const aberta = linha === escolhida && !linha.classList.contains("aberta");
    linha.classList.toggle("aberta", aberta);
    linha.querySelector("button").setAttribute("aria-expanded", String(aberta));
  });
}
linhas.forEach(linha => linha.querySelector("button").addEventListener("click", () => abrirLinha(linha)));

/* ---- conferidor: compara com o número publicado, sem enviar nada ---- */
const NUMEROS_DO_ESCRITORIO = {"11962826161":"o WhatsApp"};
const MINIMO_COM_DDD = 10;
/* tira o +55 e o 0 de interurbano (com ou sem o código da operadora, ex.: 0 15 11...) */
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

/* ---- movimento ---- */
if (window.gsap && window.ScrollTrigger && !menosMovimento) {
  gsap.registerPlugin(ScrollTrigger);
  const titulo = porId("titulo");

  /* abertura: a mesa sobe e o título nasce por trás dela */
  gsap.timeline({defaults:{ease:"power3.out"}})
    .from("#mesa", {y:160, duration:1.3})
    .from(titulo.children, {y:220, opacity:0, duration:1.3, stagger:.09}, .2);
  /* ao rolar, o título desce para trás da mesa */
  gsap.to(titulo, {y:() => innerHeight * .5, ease:"none",
    scrollTrigger:{trigger:".abertura", start:"top top", end:() => "+=" + innerHeight * .9, scrub:true, invalidateOnRefresh:true}});

  /* pasta: a capa azul abre e mostra quem atende */
  gsap.fromTo("#capa", {rotateY:0}, {rotateY:-96, ease:"power2.inOut",
    scrollTrigger:{trigger:"#pasta", start:"top 70%", end:"center 45%", scrub:.8}});
  gsap.from(".etiqueta", {y:24, opacity:0, duration:.7, ease:"power2.out", scrollTrigger:{trigger:"#pasta", start:"center 50%"}});

  /* extrato: o papel sai da impressora e as linhas são impressas uma a uma */
  gsap.from("#papel", {yPercent:-100, clipPath:"inset(100% 0 0 0)", ease:"none",
    scrollTrigger:{trigger:".areas", start:"top 75%", end:"top 5%", scrub:.6}});
  gsap.fromTo(".impressora", {x:0}, {x:1.5, repeat:30, yoyo:true, duration:.04, ease:"none",
    scrollTrigger:{trigger:".areas", start:"top 75%", toggleActions:"play none none none"}});

  document.fonts.ready.then(() => ScrollTrigger.refresh());
}
