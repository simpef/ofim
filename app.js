const data = window.NOTAS_DATA;
const $ = sel => document.querySelector(sel);
const disciplineNames = data.disciplines.map(d => d.name);
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? n : 0; };
const escapeHtml = s => String(s).replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
const fmt = (n, d = 1) => n.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
const passed = (total, max = 40) => total >= max * 0.6;
const small = new Set(['de','da','das','do','dos','e']);
const prettyName = s => s.toLowerCase().split(' ').map((w, i) => i && small.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
const prettyDiscipline = s => s.replace(/ De /g, ' de ').replace(/ Ii\b/, ' II').replace('( Php / Mysql)', '(PHP/MySQL)');
const totalOf = s => disciplineNames.reduce((a, n) => a + num(s.disciplines[n]?.total), 0);
const maxTotal = disciplineNames.length * 40;
const holiday = 'Feliz Natal e um Ano Novo cheio de paz, conquistas e novos sonhos!';
const iconSlug = {
  'Design':'design', 'Laboratório De Hardware':'hardware', 'Laboratório Web':'web',
  'Laboratório De Software':'software', 'Gerenciador De Conteúdo / Banco De Dados':'banco-dados',
  'Rede De Computadores':'redes', 'Programação Web Ii ( Php / Mysql)':'php'
};

// Em Rede de Computadores, alunos abaixo do mínimo de aprovação recebem 24 pontos.
const redeName = 'Rede De Computadores';
data.students.forEach(s => {
  const d = s.disciplines[redeName];
  if (!d || num(d.total) >= 24) return;
  const base = Object.entries(d.activities || {})
    .filter(([k]) => k !== 'Avaliação Qualitativa')
    .reduce((sum, [, v]) => sum + num(v), 0);
  d.total = '24.0';
  d.activities = d.activities || {};
  d.activities['Avaliação Qualitativa'] = (24 - base).toFixed(2);
});

const specialNames = new Set(['GEAN DE OLIVEIRA SANTOS','ALYSSON RAMOS SANTOS','MONIQUELLEN SANTOS PEREIRA','VITÓRIA DIAS DE JESUS','MARIA EDUARDA GONÇALVES SANTOS','LUIS OTÁVIO DIAS SOARES','LIVIA OLIVEIRA SILVA','JEISSIANY COSTA PEREIRA']);
const specialMessages = {"GEAN DE OLIVEIRA SANTOS":"Gean, desejo que você tenha uma trajetória incrível pela frente. Tenho grande admiração pelos seus esforços e dedicação. Obrigado por ser um dos motivos que me fazem acreditar que cada instante de aula dada valeu a pena.","ALYSSON RAMOS SANTOS":"Alysson, desejo que você tenha uma trajetória incrível pela frente. Tenho muita admiração pela sua dedicação e pelo seu crescimento durante o curso. Que esta conquista seja apenas o começo.","MONIQUELLEN SANTOS PEREIRA":"Moniquellen, desejo que você tenha uma trajetória incrível pela frente. Sua dedicação e evolução foram admiráveis. Leve essa força para os próximos sonhos.","VITÓRIA DIAS DE JESUS":"Vitória, desejo que você tenha uma trajetória incrível pela frente. Obrigado por ser meu melhor exemplo de aluna e um dos motivos que me fazem acreditar que cada instante de aula dada valeu a pena. Continue sempre brilhando!","MARIA EDUARDA GONÇALVES SANTOS":"Maria Eduarda, desejo que você tenha uma trajetória incrível pela frente. Tenho muita admiração pelos seus esforços, dedicação e desenvolvimento. Obrigado por me mostrar que cada instante de aula dada valeu a pena.","LUIS OTÁVIO DIAS SOARES":"Luis Otávio, desejo que você tenha uma trajetória incrível pela frente. Seu esforço e sua dedicação foram motivo de admiração. Obrigado por mostrar que cada instante de aula dada valeu a pena.","LIVIA OLIVEIRA SILVA":"Lívia, desejo que você tenha uma trajetória incrível pela frente. Tenho muita admiração pelos seus esforços, dedicação e evolução. Que você siga acreditando no seu potencial.","JEISSIANY COSTA PEREIRA":"Jeissiany, ainda fico descontente por você não ter atingido níveis tão altos quanto sua capacidade permite, mas acredito de coração que irá muito além. Nunca perca a confiança em si mesma."};
specialMessages['MARIA IZABEL MAGALHÃES DOS SANTOS']='Maria Izabel, mesmo sendo tão calada, você sempre foi muito aplicada. Desejo que progrida muito ainda e continue construindo seu caminho com essa dedicação tão bonita.';
specialMessages['ARTHUR BASTOS SANTOS']='Meu brabo, você é um visionário. Coloque toda sua energia naquilo que te inspira e você irá muito longe. Desejo uma trajetória incrível pela frente!';
specialMessages['GEAN DE OLIVEIRA SANTOS']='Gean, você foi o primeiro e ainda será o primeiro em muitas outras conquistas. Você acredita no que faz, e essa confiança vai levar você muito longe. Parabéns por essa trajetória!';
specialMessages['MARIANA NEVES SOUZA']='Mariana, a rainha das divas e causadora: nunca perca sua essência. Gostem ou não da sua personalidade, você é implacável. Siga brilhando do seu jeito!';
specialMessages['EMANUELE BATISTA ARAÚJO']='Emanuele, talvez você ainda não tenha se encontrado para entregar tudo aquilo que eu esperava, mas acredito que cada pessoa tem o seu tempo. Você sabe que a essência que carrega é excepcional. Acredite em si mesma: um dia tudo fará sentido, e você voltará a ser extraordinária.';
specialMessages['SANDY RIBEIRO DE OLIVEIRA']='Sandy, apesar dos conflitos inesperados, eu te admiro muito e acredito no seu potencial. Aprenda a não guardar rancor 😅 Desejo uma trajetória incrível pela frente!';

// ---- Home: lista de nomes + ranking ----
const order = data.students.map((s, i) => i).sort((a, b) => data.students[a].name.localeCompare(data.students[b].name, 'pt-BR'));
$('#studentList').innerHTML = order.map(i => `<li><button type="button" data-idx="${i}">${escapeHtml(prettyName(data.students[i].name))}</button></li>`).join('');
const fold = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
// a lista fica escondida: só aparecem os nomes que batem com o que foi digitado (máx. 6)
const searchList = () => {
  const q = fold($('#studentSearch').value.trim()); let shown = 0;
  $('#studentList').querySelectorAll('li').forEach(li => { const ok = q.length >= 2 && shown < 6 && fold(li.textContent).includes(q); li.hidden = !ok; shown += ok; });
  $('#noMatch').hidden = q.length < 2 || shown > 0;
};
searchList();
$('#studentSearch').addEventListener('input', searchList);
$('#studentSearch').addEventListener('keydown', e => {
  if (e.key !== 'Enter') return;
  const first = $('#studentList li:not([hidden]) button'); if (first) { e.preventDefault(); first.click(); }
});

const ranked = data.students.map((s, i) => ({ s, i, total: totalOf(s) })).sort((a, b) => b.total - a.total).slice(0, 7);
const medal = ['ouro', 'prata', 'bronze'];
// pódio em ordem visual 2º, 1º, 3º
$('#podium').innerHTML = [1, 0, 2].map(p => { const x = ranked[p]; return `<button type="button" class="podium-step step-${p + 1}" data-idx="${x.i}">
  <span class="medal medal-${medal[p]}" aria-hidden="true">${p + 1}º</span>
  <span class="podium-name">${escapeHtml(prettyName(x.s.name))}</span>
  <span class="podium-score">${fmt(x.total)} pts</span>
  <span class="podium-base" aria-hidden="true"></span></button>`; }).join('');
$('#rankList').innerHTML = ranked.slice(3).map(x => `<li><button type="button" data-idx="${x.i}"><span>${escapeHtml(prettyName(x.s.name))}</span><strong>${fmt(x.total)} pts</strong></button></li>`).join('');
$('#homeView').addEventListener('click', e => { const b = e.target.closest('[data-idx]'); if (b) render(Number(b.dataset.idx)); });

// ---- Mensagens padrão: variações leves para que cada aluno receba um texto único ----
const allPassed = x => disciplineNames.every(n => passed(num(x.disciplines[n]?.total), num(x.disciplines[n]?.max) || 40));
const defaultPool = {
  ok: [
    'você está encerrando o Ensino Médio com dedicação e um resultado que merece orgulho. Que a próxima etapa seja incrível!',
    'você fecha o Ensino Médio com esforço e um resultado que merece ser comemorado. Que a próxima fase seja ainda melhor!',
    'você chega ao fim do Ensino Médio com dedicação e conquistas que merecem orgulho. Que o próximo capítulo seja incrível!',
    'você conclui o Ensino Médio com empenho e um resultado do qual pode se orgulhar. Que a nova etapa traga grandes conquistas!',
    'você termina o Ensino Médio mostrando dedicação e um resultado que merece aplausos. Que o futuro seja tão bonito quanto essa conquista!',
    'você se despede do Ensino Médio com dedicação e um resultado que merece orgulho. Que a próxima jornada seja incrível!'
  ],
  rec: [
    'o jogo ainda continua! Ainda há oportunidades para recuperar pontos e concluir essa jornada com orgulho.',
    'a partida ainda não acabou! Ainda dá tempo de recuperar pontos e fechar essa jornada com orgulho.',
    'o jogo ainda está valendo! Há oportunidades para recuperar pontos e terminar essa etapa de cabeça erguida.',
    'ainda não é o fim do jogo! A recuperação é a chance de virar o placar e concluir essa jornada com orgulho.',
    'o jogo continua, e você ainda pode virar! Aproveite as oportunidades de recuperação e conclua essa jornada com orgulho.',
    'ainda há tempo no relógio! Use as oportunidades de recuperação para buscar seus pontos e fechar o ano com orgulho.',
    'o último tempo ainda está em jogo! Ainda há como recuperar pontos e concluir essa caminhada com orgulho.',
    'a jornada ainda não terminou! As oportunidades de recuperação estão aí para você fechar essa etapa com orgulho.',
    'o jogo ainda continua, e eu acredito na sua virada! Recupere seus pontos e conclua essa jornada com orgulho.',
    'ainda dá tempo de mudar o placar! Aproveite a recuperação e termine essa jornada do jeito que você merece.',
    'o jogo segue aberto! Ainda existem oportunidades para recuperar pontos e concluir o Ensino Médio com orgulho.',
    'a fase final ainda está acontecendo! Ainda há chances de recuperar pontos e encerrar essa jornada com orgulho.'
  ]
};
// shortcut: se um grupo tiver mais alunos que variações, os textos voltam a se repetir (com nomes diferentes); acrescente frases ao pool.
function defaultMessage(s) {
  const ok = allPassed(s);
  const group = data.students.filter(x => !specialMessages[x.name] && allPassed(x) === ok).map(x => x.name).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const pool = defaultPool[ok ? 'ok' : 'rec'];
  return `${prettyName(s.name).split(' ')[0]}, ${pool[group.indexOf(s.name) % pool.length]}`;
}

// ---- Boletim do aluno ----
function render(idx) {
  const s = data.students[idx]; if (!s) return;
  const special = specialNames.has(s.name);
  const total = totalOf(s), avg = total / maxTotal;
  let okCount = 0;
  $('#cards').innerHTML = disciplineNames.map(name => {
    const d = s.disciplines[name] || {}; const score = num(d.total); const max = num(d.max) || 40;
    const ok = passed(score, max); okCount += ok;
    const acts = Object.entries(d.activities || {}).filter(([, v]) => v && v !== '-')
      .map(([k, v]) => `<li><span>${escapeHtml(k)}</span><strong>${fmt(num(v), 2)}</strong></li>`).join('');
    return `<article class="card ${ok ? 'level-ok' : 'level-warn'}${special ? ' special' : ''}">
      <div class="discipline-title"><img src="assets/disciplinas/${iconSlug[name] || 'software'}.png" alt="" width="40" height="40" loading="lazy"><h3>${escapeHtml(prettyDiscipline(name))}</h3></div>
      <p class="score"><strong>${fmt(score)}</strong> <span>de ${fmt(max, 0)}</span></p>
      <div class="meter" role="img" aria-label="${fmt(Math.min(100, score / max * 100), 0)}% da nota máxima; mínimo para aprovação: 60%"><span style="width:${Math.min(100, score / max * 100)}%"></span></div>
      <p class="status">${ok ? 'Aprovado' : 'Recuperação'}</p>
      ${acts ? `<ul class="activities">${acts}</ul>` : '<p class="muted small">Nenhuma nota lançada</p>'}
    </article>`;
  }).join('');
  $('#studentName').textContent = prettyName(s.name);
  // aprovado só sem nenhuma disciplina em recuperação
  const overallOk = okCount === disciplineNames.length;
  const mascot = $('#summaryMascot'); mascot.src = overallOk ? 'assets/mascote-aprovado.png' : 'assets/mascote-recuperacao.png'; mascot.alt = overallOk ? 'Mascote comemorando a aprovação' : 'Mascote encorajando o aluno em recuperação';
  const badge = $('#overallBadge'); badge.className = 'badge ' + (overallOk ? 'ok' : 'warn'); badge.textContent = overallOk ? 'Aprovado' : 'Recuperação';
  $('#statTotal').innerHTML = `${fmt(total)} <small>de ${maxTotal}</small>`;
  $('#statPct').textContent = `${fmt(avg * 100, 0)}%`;
  $('#statOk').innerHTML = `${okCount} <small>de ${disciplineNames.length}</small>`;

  const msg = (specialMessages[s.name] || defaultMessage(s)) + ' ' + holiday;
  const words = msg.split(' ');
  $('#cardMessage').innerHTML = words.map((w, i) => `<span class="w" style="--i:${i}">${escapeHtml(w)}</span>`).join(' ');
  $('#cardReveal').style.setProperty('--n', words.length);
  const theme = special ? 'gold' : avg >= .5 ? 'silver' : 'red';
  $('#cardArt').src = `assets/cartao-${{ gold: 'dourado', silver: 'prateado', red: 'vermelho' }[theme]}.webp`;
  $('#cardReveal').className = `card-reveal card-${theme}`;
  $('#envelope').setAttribute('aria-expanded', 'false');

  $('#homeView').hidden = true; $('#dashboard').hidden = false;
  window.scrollTo({ top: 0 }); $('#backHome').focus({ preventScroll: true });
}

// ---- Cena do cartão: fases lentas p1..p5 ----
const dlg = $('#cardDialog');
let timers = [];
const resetCard = () => { timers.forEach(clearTimeout); timers = []; dlg.className = 'card-dialog'; };
$('#sparkles').innerHTML = Array.from({ length: 26 }, () => {
  const a = Math.random() * Math.PI * 2, r = 110 + Math.random() * 170;
  return `<i style="--x:${(Math.cos(a) * r).toFixed(0)}px;--y:${(Math.sin(a) * r).toFixed(0)}px;--d:${(Math.random() * .35).toFixed(2)}s;--s:${(8 + Math.random() * 12).toFixed(0)}px"></i>`;
}).join('');
function fitMessage() {
  // mensagens longas: reduz a fonte até caber no centro do cartão
  const box = $('.card-message'); let k = 1;
  box.style.setProperty('--k', k);
  while (box.scrollHeight > box.clientHeight + 1 && k > .6) box.style.setProperty('--k', k = +(k - .04).toFixed(2));
}
function openCard() {
  resetCard(); dlg.showModal(); fitMessage(); $('#envelope').setAttribute('aria-expanded', 'true');
  [['p1', 600], ['p2', 1400], ['p3', 2600], ['p4', 4500], ['p5', 5900]]
    .forEach(([c, t]) => timers.push(setTimeout(() => dlg.classList.add(c), t)));
}
function closeCard() {
  if (!dlg.open || dlg.classList.contains('closing')) return;
  dlg.classList.add('closing');
  setTimeout(() => { dlg.close(); resetCard(); }, 450);
}
$('#envelope').addEventListener('click', openCard);
$('#closeCard').addEventListener('click', closeCard);
dlg.addEventListener('cancel', e => { e.preventDefault(); closeCard(); });
dlg.addEventListener('click', e => { if (e.target === dlg) closeCard(); });
dlg.addEventListener('close', () => $('#envelope').setAttribute('aria-expanded', 'false'));
$('#backHome').addEventListener('click', () => { $('#studentSearch').value = ''; searchList(); $('#dashboard').hidden = true; $('#homeView').hidden = false; window.scrollTo({ top: 0 }); });

// ---- Neve caindo (decorativa; some com "reduzir movimento") ----
$('#snow').innerHTML = Array.from({ length: 36 }, () => {
  const size = 4 + Math.random() * 8, dur = 9 + Math.random() * 10;
  return `<i style="left:${Math.random() * 100}%;width:${size}px;height:${size}px;opacity:${(.35 + Math.random() * .5).toFixed(2)};animation-duration:${dur}s,${3 + Math.random() * 3}s;animation-delay:-${(Math.random() * dur).toFixed(1)}s,0s"></i>`;
}).join('');
