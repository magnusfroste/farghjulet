'use strict';
// Färghjulet: mixing paint, complementary colours in the colour wheel, warm and cold colours, and a quiz. Lgr22 BL.4-6.2.1.
const WHEEL = [ // the painter's wheel, 12 colours from yellow; warm: from yellow-green-ish to red-purple
  ['gul', '#f6d32d', 'warm'], ['gulorange', '#f5a623', 'warm'], ['orange', '#f07c1b', 'warm'], ['rödorange', '#e8501f', 'warm'],
  ['röd', '#d62828', 'warm'], ['rödlila', '#b5267a', 'warm'], ['lila', '#7b3fa0', 'cold'], ['blålila', '#4b3fa8', 'cold'],
  ['blå', '#2f5fb5', 'cold'], ['blågrön', '#1f8a8a', 'cold'], ['grön', '#2e9e4f', 'cold'], ['gulgrön', '#9cc63a', 'warm'],
];
const BANK = [
  ['Vilka är de tre primärfärgerna när man målar?', 'Rött, gult och blått', 'Rött, grönt och blått', 'Svart, vitt och grått', 'Orange, grönt och lila', 'Ur rött, gult och blått kan man blanda nästan alla andra färger.'],
  ['Vad blir gult + blått?', 'Grönt', 'Lila', 'Orange', 'Brunt', 'Gult och blått är primärfärger – tillsammans blir de sekundärfärgen grönt.'],
  ['Vad är en komplementfärg?', 'Färgen mittemot i färghjulet', 'Färgen bredvid i färghjulet', 'En ljusare variant av färgen', 'En färg blandad med svart', 'Komplementfärger som rött–grönt och blått–orange får varandra att lysa.'],
  ['Vad är komplementfärgen till blått?', 'Orange', 'Grönt', 'Lila', 'Gult', 'Blått och orange ligger mittemot varandra i färghjulet.'],
  ['Vilken färg räknas som kall?', 'Blågrön', 'Orange', 'Röd', 'Gul', 'Kalla färger påminner om vatten, is och skugga.'],
  ['Hur gör man en färg ljusare när man målar?', 'Blandar i vitt', 'Blandar i svart', 'Blandar i komplementfärgen', 'Tillsätter vatten och salt', 'Vitt ger en ljusare nyans – svart en mörkare.'],
  ['Vad händer om man blandar alla tre primärfärgerna?', 'Det blir brunt eller mörkt grått', 'Det blir vitt', 'Det blir regnbågsfärgat', 'Det blir gult', 'Alla färger tillsammans tar bort mycket ljus – det blir brunt eller grått.'],
  ['Varför använder konstnärer komplementfärger bredvid varandra?', 'De ger stark kontrast och får färgerna att lysa', 'De smälter ihop och syns inte', 'De är billigast', 'De torkar snabbast', 'Rött intill grönt eller blått intill orange gör båda färgerna starkare.'],
  ['Vilka färger kallas sekundärfärger?', 'Orange, grönt och lila', 'Rött, gult och blått', 'Svart och vitt', 'Rosa, turkos och beige', 'De blandas av två primärfärger var.'],
  ['Hur kan en målning kännas varm?', 'Med mycket röda, orange och gula färger', 'Med mycket blått och grått', 'Med bara svart', 'Med tunna linjer', 'Varma färger får oss att tänka på sol och eld – kalla på vatten och is.'],
  ['Vad blir rött + gult?', 'Orange', 'Rosa', 'Grönt', 'Lila', 'Rött och gult blir orange.'],
  ['Vad är komplementfärgen till rött?', 'Grönt', 'Blått', 'Orange', 'Gult', 'Rött och grönt ligger mittemot varandra.'],
];
const G = game({ id: 'farghjulet', stations: [
  { id: 'mix', max: 5, start: startMix },
  { id: 'wheel', max: 6, start: startWheel },
  { id: 'warm', max: 11, start: startWarm },
  { id: 'quiz', bank: BANK, n: 8 },
] });
const { feedback, finish, tone } = G;

// 1. mixing paint (subtractive): which colours make the target
const PAINT = { röd: '#d62828', gul: '#f6d32d', blå: '#2f5fb5', vit: '#ffffff', svart: '#222' };
const RESULT = (set) => { const k = [...set].sort().join('+');
  return ({ 'gul+röd': ['orange', '#f07c1b'], 'blå+gul': ['grönt', '#2e9e4f'], 'blå+röd': ['lila', '#7b3fa0'], 'blå+gul+röd': ['brunt', '#6b4a2b'],
    'röd+vit': ['rosa', '#f29bb0'], 'blå+vit': ['ljusblått', '#8fb8ea'], 'svart+vit': ['grått', '#8c8c8c'], 'röd+svart': ['mörkrött', '#6e1414'] })[k]
    || (set.size === 1 ? [[...set][0], PAINT[[...set][0]]] : ['något grumligt', '#8a7f72']); };
function startMix() {
  const goals = [['orange', 'gul+röd', 'Gult och rött blir orange – en sekundärfärg.'], ['grönt', 'blå+gul', 'Blått och gult blir grönt.'], ['lila', 'blå+röd', 'Rött och blått blir lila.'],
    ['rosa', 'röd+vit', 'Vitt gör färgen ljusare: rött + vitt = rosa.'], ['brunt', 'blå+gul+röd', 'Alla tre primärfärgerna blir brunt.']];
  let i = 0; let got = 0; let bowl = new Set(); let missed = false;
  const tubes = $('tubes'); tubes.innerHTML = '';
  for (const [name, hex] of Object.entries(PAINT)) { const b = document.createElement('button'); b.type = 'button'; b.textContent = name; b.style.background = hex; if (name === 'vit') { b.style.color = '#333'; b.style.textShadow = 'none'; }
    b.onclick = () => { bowl.add(name); tone(300 + bowl.size * 120, 0.1, 0.12); paint(); }; tubes.append(b); }
  const paint = () => { const [, hex] = bowl.size ? RESULT(bowl) : ['', '#fff']; $('paint').setAttribute('fill', hex); $('in-bowl').innerHTML = [...bowl].map((n) => `<span title="${n}" style="color:${PAINT[n]}">●</span>`).join(''); };
  const show = () => { bowl = new Set(); missed = false; paint(); $('mix-count').textContent = `${i + 1}/${goals.length}`; $('mix-task').innerHTML = `Blanda <b>${goals[i][0]}</b> i skålen.`; $('mix-fb').textContent = ''; $('mix-go').disabled = false; };
  $('mix-empty').onclick = () => { bowl = new Set(); paint(); };
  $('mix-go').onclick = () => { const k = [...bowl].sort().join('+');
    if (k === goals[i][1]) { if (!missed) got++; $('mix-go').disabled = true; feedback($('mix-fb'), true, `Snyggt! ${goals[i][2]}`);
      setTimeout(() => { i++; if (i < goals.length) show(); else finish('mix', got, goals.length, $('mix-fb'), 'färger blandade direkt – du är en färgmästare! 🎨'); }, 2000);
    } else { missed = true; G.sk('hint'); feedback($('mix-fb'), false, bowl.size ? `Det blev ${RESULT(bowl)[0]}. Töm skålen och prova igen.` : 'Tryck på färgerna för att hälla dem i skålen.'); } };
  show();
}

// 2. the colour wheel: tap the complementary colour
function drawWheel(onTap) {
  const NS = 'http://www.w3.org/2000/svg'; const svg = $('wheel-svg'); svg.innerHTML = '';
  WHEEL.forEach(([name, hex], i) => { const a0 = (i / 12) * 2 * Math.PI - Math.PI / 2 - Math.PI / 12; const a1 = a0 + 2 * Math.PI / 12; const R = 112; const r = 44;
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', `M${r * Math.cos(a0)} ${r * Math.sin(a0)}L${R * Math.cos(a0)} ${R * Math.sin(a0)}A${R} ${R} 0 0 1 ${R * Math.cos(a1)} ${R * Math.sin(a1)}L${r * Math.cos(a1)} ${r * Math.sin(a1)}A${r} ${r} 0 0 0 ${r * Math.cos(a0)} ${r * Math.sin(a0)}Z`);
    p.setAttribute('fill', hex); p.setAttribute('role', 'button'); p.setAttribute('aria-label', name); p.dataset.i = i; p.addEventListener('click', () => onTap(i, p)); svg.append(p); });
  const c = document.createElementNS(NS, 'circle'); c.setAttribute('r', '40'); c.setAttribute('fill', '#fff'); c.id = 'wheel-mid'; svg.append(c);
}
function startWheel() {
  const qs = shuffle([0, 2, 4, 6, 8, 10, 1, 3, 5, 7, 9, 11]).slice(0, 6); let i = 0; let got = 0; let missed = false;
  drawWheel((k, p) => { const want = (qs[i] + 6) % 12;
    if (k === want) { if (!missed) got++; p.classList.add('hit'); feedback($('wh-fb'), true, `Rätt! ${WHEEL[qs[i]][0]} och ${WHEEL[want][0]} ligger mittemot varandra – de är komplementfärger.`);
      setTimeout(() => { p.classList.remove('hit'); i++; if (i < qs.length) show(); else finish('wheel', got, qs.length, $('wh-fb'), 'komplementfärger hittade direkt.'); }, 1800);
    } else { missed = true; G.sk('hint'); feedback($('wh-fb'), false, `Det där är ${WHEEL[k][0]}. Komplementfärgen ligger <b>mittemot</b> i hjulet.`); } });
  const show = () => { missed = false; const [name, hex] = WHEEL[qs[i]]; $('wh-count').textContent = `${i + 1}/${qs.length}`;
    $('wh-task').innerHTML = `Hitta komplementfärgen till <b style="color:${hex}">${name}</b>.`; $('wheel-mid').setAttribute('fill', hex); $('wh-fb').textContent = ''; };
  show();
}

// 3. warm or cold, against the clock
function startWarm() {
  // gulgrön lies on the border between warm and cold – left out
  const qs = shuffle(WHEEL.filter((w) => w[0] !== 'gulgrön')); let i = 0; let got = 0; let streak = 0; let t0 = 0; let timer = 0;
  const tick = () => { $('wa-time').textContent = `${fmt((performance.now() - t0) / 1000, 1)} s`; timer = requestAnimationFrame(tick); };
  G.cleanups.push(() => cancelAnimationFrame(timer));
  const answer = (kind) => { const [name, , warm] = qs[i];
    if (kind === warm) { got++; streak++; $('wa-streak').textContent = streak >= 3 ? `🔥 ${streak} i rad!` : ''; feedback($('wa-fb'), true, `${name} är ${warm === 'warm' ? 'varm' : 'kall'}.`); }
    else { streak = 0; $('wa-streak').textContent = ''; G.sk('hint'); feedback($('wa-fb'), false, `${name} räknas som ${warm === 'warm' ? 'varm' : 'kall'}.`); }
    i++; if (i < qs.length) show(); else { cancelAnimationFrame(timer); const s = (performance.now() - t0) / 1000; finish('warm', got, qs.length, $('wa-fb'), `rätt på ${fmt(s, 1)} sekunder. Kan du slå det?`); $('wa-warm').disabled = $('wa-cold').disabled = true; } };
  const show = () => { $('wa-count').textContent = `${i + 1}/${qs.length}`; $('swatch').style.background = qs[i][1]; };
  $('wa-warm').onclick = () => answer('warm'); $('wa-cold').onclick = () => answer('cold'); $('wa-warm').disabled = $('wa-cold').disabled = false; $('wa-fb').textContent = ''; $('wa-streak').textContent = '';
  t0 = performance.now(); tick(); show();
}
