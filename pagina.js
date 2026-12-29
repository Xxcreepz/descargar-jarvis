// Dónde está cada archivo. Vacío = todavía no está listo: el botón lo dice y no lleva a ningún sitio.
const BASE = 'https://github.com/Xxcreepz/descargar-jarvis/releases/latest/download/';
const ARCHIVOS = { mac: BASE + 'Jarvis-mac.dmg', windows: BASE + 'Jarvis-windows.exe', deb: BASE + 'Jarvis-linux-pc.deb', debarm: BASE + 'Jarvis-linux-arm.deb' };
// Lo que hay que hacer al abrirlo la primera vez, que el navegador no puede hacer por nadie.
const PASOS = {
  mac: 'En Mac: abre el archivo, arrastra Jarvis a Aplicaciones y ábrelo una vez. Luego ve a Ajustes del Sistema, Privacidad y seguridad, y pulsa «Abrir de todas formas».',
  windows: 'En Windows: abre el instalador, pulsa «Más información» y después «Ejecutar de todas formas».',
  deb: 'En Linux: abre el paquete con tu instalador de programas, o usa «sudo apt install ./Jarvis-linux-pc.deb».',
  debarm: 'En Linux: abre el paquete con tu instalador de programas, o usa «sudo apt install ./Jarvis-linux-arm.deb».',
};
const NOMBRES = { mac: 'Mac', windows: 'Windows', linux: 'Linux' };
const $ = i => document.getElementById(i);

function sistema() {
  const u = navigator.userAgent, p = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '';
  if (/Android|iPhone|iPad|iPod|Mobile/i.test(u) || (/Mac/.test(p) && navigator.maxTouchPoints > 1)) return 'movil';
  if (/Win/i.test(p) || /Windows/.test(u)) return 'windows';
  if (/Mac/i.test(p)) return 'mac';
  if (/Linux|X11|CrOS/i.test(p + u)) return 'linux';
  return '';
}
document.querySelectorAll('[data-d]').forEach(a => { const r = ARCHIVOS[a.dataset.d]; if (r) a.href = r; else a.textContent = a.closest('.mas') ? a.textContent + ': pronto' : 'Disponible pronto'; });
(function () {
  const s = sistema(), t = $('principal-t'), n = $('nota');
  if (s === 'movil') { t.textContent = 'Ver versiones'; n.textContent = 'Es para computador: Mac, Windows y Linux'; return; }
  if (!s) return;
  document.querySelector('[data-s=' + s + ']').classList.add('mio');
  const r = ARCHIVOS[s === 'linux' ? (/aarch64|arm64/i.test(navigator.userAgent) ? 'debarm' : 'deb') : s];
  if (r) { $('principal').href = r; $('principal').dataset.d = s === 'linux' ? (/aarch64|arm64/i.test(navigator.userAgent) ? 'debarm' : 'deb') : s; t.textContent = 'Descargar para ' + NOMBRES[s]; n.textContent = 'Otros sistemas'; } else { t.textContent = 'Muy pronto para ' + NOMBRES[s]; n.textContent = 'Ver todos los sistemas'; }
})();

// Antes de descargar, el cartel de beta. Sin JavaScript o sin <dialog>, el enlace descarga sin más.
document.addEventListener('click', e => {
  const a = e.target.closest('a[data-d][href]'), d = $('aviso');
  if (!a || !d.showModal) return;
  e.preventDefault(); $('aviso-si').href = a.href; $('aviso-pasos').textContent = PASOS[a.dataset.d]; d.showModal();
});
$('aviso-si').onclick = () => setTimeout(() => $('aviso').close(), 300);
$('aviso-no').onclick = () => $('aviso').close();
$('aviso').onclick = e => { if (e.target === e.currentTarget) e.currentTarget.close(); };

$('luna').onclick = () => { const h = document.documentElement; h.dataset.tema = h.dataset.tema === 'noche' ? 'claro' : 'noche'; if (window.Esfera) Esfera.tema(); };

// La demostración: ejemplos escritos de antemano, no una IA en marcha.
const EJEMPLOS = [
  ['¿Cómo está el clima en Bogotá?', 'Llovizna ligera y 17,8 °C. Si sales ahora, lleva paraguas.'],
  ['Abre la calculadora', 'Abriendo Calculadora.'],
  ['Resume este contrato', 'Doce páginas de arriendo. Ojo con la cláusula 8: para irte debes avisar 90 días antes.'],
  ['Cada día a las 8, resúmeme las noticias', 'Listo. Mañana a las 08:00 tienes el primer resumen.'],
];
const ROTULOS = { reposo: 'EN ESPERA', escucha: 'ESCUCHANDO', piensa: 'PENSANDO', habla: 'RESPONDIENDO' };
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
let turno = 0, tocado = false;
function modo(m) { $('estado').textContent = ROTULOS[m]; if (window.Esfera) Esfera.modo(m); }
const espera = ms => new Promise(r => setTimeout(r, ms));
async function teclea(e, texto, ms, mio) { if (quieto) { e.textContent = texto; return; } e.textContent = ''; for (const c of texto) { if (turno !== mio) return; e.textContent += c; await espera(ms); } }
async function ejemplo(i) {
  const mio = ++turno, [p, r] = EJEMPLOS[i];
  document.querySelectorAll('.fichas button').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  $('el').textContent = ''; modo('escucha'); await teclea($('yo'), p, 34, mio); if (turno !== mio) return;
  modo('piensa'); await espera(1100); if (turno !== mio) return;
  modo('habla'); await teclea($('el'), r, 30, mio); if (turno !== mio) return;
  await espera(900); if (turno === mio) modo('reposo');
}
document.querySelectorAll('.fichas button').forEach((b, i) => { b.onclick = () => { tocado = true; ejemplo(i); }; });
if (!quieto) setTimeout(() => { if (!tocado) ejemplo(0); }, 1600);
