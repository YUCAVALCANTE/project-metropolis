// Idioma: ?lang= na URL, depois a escolha salva (a mesma da página inicial), depois o navegador.
const raiz = document.documentElement;
const META = JSON.parse(document.getElementById('meta-idiomas').textContent);
const L = (pt, en) => (raiz.lang === 'en' ? en : pt);
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const nf = (v, d = 0) => v.toLocaleString(raiz.lang === 'en' ? 'en-US' : 'pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
const redesenhar = [];
function aplicarIdioma(id) {
  raiz.lang = id === 'en' ? 'en' : 'pt-BR';
  document.title = META[id].titulo;
  $('meta[name="description"]').content = META[id].descricao;
  for (const b of $$('.idiomas button')) b.setAttribute('aria-pressed', String(b.dataset.lang === id));
  for (const el of $$('[data-en]')) {
    const attr = el.dataset.attr || 'alt';
    if (el.dataset.pt === undefined) el.dataset.pt = el.getAttribute(attr);
    el.setAttribute(attr, id === 'en' ? el.dataset.en : el.dataset.pt);
  }
  redesenhar.forEach((f) => f());
}
let salvo = null;
try { salvo = localStorage.getItem('idioma'); } catch (e) { /* armazenamento bloqueado */ }
const daUrl = new URLSearchParams(location.search).get('lang');
const inicial = [daUrl, salvo].find((x) => x === 'pt' || x === 'en') || ((navigator.language || 'pt').toLowerCase().startsWith('pt') ? 'pt' : 'en');
for (const b of $$('.idiomas button')) b.addEventListener('click', () => {
  aplicarIdioma(b.dataset.lang);
  try { localStorage.setItem('idioma', b.dataset.lang); } catch (e) { /* ignora */ }
  const u = new URL(location.href);
  if (u.searchParams.has('lang')) { u.searchParams.set('lang', b.dataset.lang); history.replaceState(null, '', u); }
});
const pouco = matchMedia('(prefers-reduced-motion: reduce)').matches;

// 7 pessoas por minuto, 45 vagas por ônibus, ciclo de 60 minutos. Números fictícios.
let intervalo = 10;
function pontos(total, embarca, col) {
  const passo = 1000 / col, alto = passo * 2.1, e = passo / 24, lin = Math.ceil(total / col);
  let s = '';
  for (let i = 0; i < total; i++) s += `<path transform="translate(${((i % col) * passo).toFixed(1)} ${(Math.floor(i / col) * alto).toFixed(1)}) scale(${e.toFixed(3)})" fill="${i < embarca ? '#dd9d2c' : '#e8543a'}" d="M12 0a5 5 0 1 1 0 10a5 5 0 1 1 0-10ZM7 11H17Q20 11 20 14V29H17V46H12.8V31H11.2V46H7V29H4V14Q4 11 7 11Z"/>`;
  return `<svg viewBox="0 0 1000 ${(lin * alto).toFixed(1)}" aria-hidden="true">${s}</svg>`;
}
function desenhar() {
  const novos = intervalo * 7, col = innerWidth < 700 ? 25 : 45; let fila = 0, s = '', ultimo = 0;
  for (let i = 1; i <= 3; i++) {
    const total = fila + novos, sobe = Math.min(45, total); fila = total - sobe; ultimo = fila;
    s += `<li><div class="h"><b>${L(`${i * intervalo} min`, `${i * intervalo} min`)}</b><span>${L(`${total} no ponto, ${sobe} embarcam, ${fila} ficam`, `${total} at the stop, ${sobe} board, ${fila} stay`)}</span></div>${pontos(total, sobe, col)}</li>`;
  }
  $('#partidas').innerHTML = s;
  const frota = 60 / intervalo;
  $('#ver').textContent = ultimo === 0
    ? L(`Com um ônibus a cada ${intervalo} minutos, todo mundo embarca no primeiro que passa. Com uma volta de 60 minutos, a linha precisa de ${frota} veículos.`, `With a bus every ${intervalo} minutes, everyone boards the first one. With a 60-minute round trip, the line needs ${frota} vehicles.`)
    : L(`Com um ônibus a cada ${intervalo} minutos, ${ultimo} pessoas continuam no ponto depois do terceiro. A linha usa ${frota} veículos. Para todos embarcarem no primeiro, seriam 10, um a cada 6 minutos.`, `With a bus every ${intervalo} minutes, ${ultimo} people are still at the stop after the third one. The line uses ${frota} vehicles. For everyone to board the first bus it would need 10, one every 6 minutes.`);
}
for (const x of $$('.lab .bt')) x.addEventListener('click', () => { intervalo = +x.dataset.n; $$('.lab .bt').forEach((y) => y.setAttribute('aria-pressed', String(y === x))); desenhar(); });
let estreito = innerWidth < 700;
addEventListener('resize', () => { if (innerWidth < 700 !== estreito) { estreito = !estreito; desenhar(); } });
redesenhar.push(desenhar);

aplicarIdioma(inicial);
