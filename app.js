/* ===================== THEME TOGGLE ===================== */
const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');
const htmlEl = document.documentElement;

function applyTheme(theme){
  htmlEl.setAttribute('data-theme', theme);
  themeIcon.textContent = theme === 'dark' ? '🌙' : '☀️';
  localStorage.setItem('aes-lab-theme', theme);
}
(function initTheme(){
  const saved = localStorage.getItem('aes-lab-theme');
  const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
  applyTheme(saved || (prefersLight ? 'light' : 'dark'));
})();
themeToggle.addEventListener('click', ()=>{
  const next = htmlEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  applyTheme(next);
});

/* ===================== DECORATIVE PARTICLES ===================== */
(function initParticles(){
  const field = document.getElementById('particleField');
  if (!field) return;
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) return;
  const count = window.innerWidth < 768 ? 8 : 16;
  for (let i=0;i<count;i++){
    const p = document.createElement('span');
    p.className = 'particle';
    p.textContent = Math.floor(Math.random()*256).toString(16).padStart(2,'0').toUpperCase();
    p.style.left = Math.random()*100 + 'vw';
    p.style.bottom = '-5vh';
    p.style.animationDuration = (14 + Math.random()*14) + 's';
    p.style.animationDelay = (Math.random()*16) + 's';
    field.appendChild(p);
  }
})();

/* ===================== UI LOGIC ===================== */
let currentMode = 'encrypt';

const ptInput = document.getElementById('ptInput');
const keyInput = document.getElementById('keyInput');
const ptLabel = document.getElementById('ptLabel');
const ptHint = document.getElementById('ptHint');
const runBtn = document.getElementById('runBtn');
const resetBtn = document.getElementById('resetBtn');
const detailToggle = document.getElementById('detailToggle');
const errorBox = document.getElementById('errorBox');
const outputBox = document.getElementById('outputBox');
const outputHex = document.getElementById('outputHex');
const outLabel = document.getElementById('outLabel');
const copyBtn = document.getElementById('copyBtn');
const copiedTag = document.getElementById('copiedTag');
const welcomeState = document.getElementById('welcomeState');
const resultsArea = document.getElementById('resultsArea');
const keyExpBody = document.getElementById('keyExpBody');
const processSection = document.getElementById('processSection');
const sideNavPanel = document.getElementById('sideNavPanel');
const sideNav = document.getElementById('sideNav');
const ghostMatrix = document.getElementById('ghostMatrix');

/* ghost matrix decoration */
(function buildGhost(){
  for (let i=0;i<16;i++){
    const d = document.createElement('div');
    d.textContent = Math.floor(Math.random()*256).toString(16).padStart(2,'0').toUpperCase();
    d.style.animationDelay = (Math.random()*3).toFixed(2)+'s';
    ghostMatrix.appendChild(d);
  }
})();

/* mode toggle */
document.getElementById('modeToggle').addEventListener('click', (e)=>{
  const btn = e.target.closest('.mode-btn');
  if (!btn) return;
  document.querySelectorAll('.mode-btn').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  currentMode = btn.dataset.mode;
  if (currentMode === 'encrypt'){
    ptLabel.textContent = 'Plaintext (teks atau hex 32 karakter)';
    ptHint.textContent = '16 byte dibutuhkan. Teks akan di-pad / dipotong otomatis.';
    ptInput.placeholder = 'cth: Teknik Informatika  atau  00112233445566778899aabbccddeeff';
    runBtn.textContent = 'ENCRYPT ▸';
    outLabel.textContent = 'Ciphertext';
  } else {
    ptLabel.textContent = 'Ciphertext (hex 32 karakter)';
    ptHint.textContent = 'Wajib 32 digit heksadesimal hasil enkripsi sebelumnya.';
    ptInput.placeholder = 'cth: 69c4e0d86a7b0430d8cdb78070b4c55a';
    runBtn.textContent = 'DECRYPT ▸';
    outLabel.textContent = 'Plaintext';
  }
  clearError();
});

function isHex32(s){ return /^[0-9a-fA-F]{32}$/.test(s.trim()); }

function textToBytes16(str){
  const enc = new TextEncoder().encode(str);
  const out = new Array(16).fill(0);
  for (let i=0;i<Math.min(16, enc.length); i++) out[i] = enc[i];
  return { bytes: out, truncated: enc.length > 16, padded: enc.length < 16, origLen: enc.length };
}

function showError(msg){
  errorBox.textContent = msg;
  errorBox.classList.remove('d-none');
}
function clearError(){
  errorBox.classList.add('d-none');
  errorBox.textContent = '';
}

resetBtn.addEventListener('click', ()=>{
  ptInput.value = '';
  keyInput.value = '';
  clearError();
  outputBox.classList.add('d-none');
  resultsArea.classList.add('d-none');
  sideNavPanel.classList.add('d-none');
  welcomeState.classList.remove('d-none');
  ptInput.focus();
});

copyBtn.addEventListener('click', ()=>{
  navigator.clipboard.writeText(outputHex.textContent).then(()=>{
    copiedTag.classList.remove('d-none');
    setTimeout(()=>copiedTag.classList.add('d-none'), 1500);
  });
});

detailToggle.addEventListener('change', ()=>{
  const show = detailToggle.checked;
  document.getElementById('keyExpSection').style.display = show ? '' : 'none';
  processSection.style.display = show ? '' : 'none';
  sideNavPanel.classList.toggle('d-none', !show || !resultsHaveData);
});

let resultsHaveData = false;

runBtn.addEventListener('click', startRunWithAnimation);

function startRunWithAnimation(){
  clearError();
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  runBtn.disabled = true;
  runBtn.classList.add('is-running');
  const originalLabel = runBtn.textContent;
  runBtn.textContent = currentMode === 'encrypt' ? 'ENCRYPTING…' : 'DECRYPTING…';

  if (reduceMotion){
    finishRun(originalLabel);
    return;
  }

  outputBox.classList.remove('d-none');
  outputHex.classList.add('scrambling');
  const scrambleChars = '0123456789abcdef';
  let ticks = 0;
  const scrambleInterval = setInterval(()=>{
    let s = '';
    for (let i=0;i<32;i++) s += scrambleChars[Math.floor(Math.random()*16)];
    outputHex.textContent = s;
    ticks++;
  }, 45);

  setTimeout(()=>{
    clearInterval(scrambleInterval);
    outputHex.classList.remove('scrambling');
    finishRun(originalLabel);
  }, 480);
}

function finishRun(originalLabel){
  runProcess();
  runBtn.disabled = false;
  runBtn.classList.remove('is-running');
  runBtn.textContent = originalLabel;
}

function runProcess(){
  clearError();
  const keyRaw = keyInput.value.trim();
  if (!isHex32(keyRaw)){
    outputBox.classList.add('d-none');
    showError('Kunci AES-128 harus berupa 32 digit heksadesimal (0-9, a-f). Contoh: 000102030405060708090a0b0c0d0e0f');
    return;
  }
  const keyBytes = hexToBytes(keyRaw.toLowerCase());

  const ptRaw = ptInput.value;
  let inputBytes, note = '';

  if (currentMode === 'decrypt'){
    if (!isHex32(ptRaw.trim())){
      outputBox.classList.add('d-none');
      showError('Mode Dekripsi membutuhkan Ciphertext dalam format hex 32 karakter (0-9, a-f).');
      return;
    }
    inputBytes = hexToBytes(ptRaw.trim().toLowerCase());
  } else {
    if (isHex32(ptRaw.trim())){
      inputBytes = hexToBytes(ptRaw.trim().toLowerCase());
    } else {
      if (ptRaw.length === 0){
        outputBox.classList.add('d-none');
        showError('Plaintext tidak boleh kosong.');
        return;
      }
      const r = textToBytes16(ptRaw);
      inputBytes = r.bytes;
      if (r.truncated) note = 'Teks dipotong menjadi 16 byte pertama (AES memproses 1 blok 128-bit).';
      else if (r.padded) note = `Teks (${r.origLen} byte) di-pad dengan 0x00 hingga 16 byte.`;
    }
  }

  let output;
  if (currentMode === 'encrypt'){
    output = encryptAES128Logged(inputBytes, keyBytes);
    outLabel.textContent = 'Ciphertext';
  } else {
    output = decryptAES128Logged(inputBytes, keyBytes);
    outLabel.textContent = 'Plaintext';
  }

  outputHex.textContent = bytesToHex(output.result);
  outputBox.classList.remove('d-none');
  if (note) showNote(note);

  renderResults(output);
  resultsHaveData = true;
  welcomeState.classList.add('d-none');
  resultsArea.classList.remove('d-none');
  const show = detailToggle.checked;
  document.getElementById('keyExpSection').style.display = show ? '' : 'none';
  processSection.style.display = show ? '' : 'none';
  sideNavPanel.classList.toggle('d-none', !show);
}

function showNote(msg){
  errorBox.textContent = 'ℹ ' + msg;
  errorBox.classList.remove('d-none');
  errorBox.style.color = '#f0b94d';
  errorBox.style.borderColor = 'rgba(240,185,77,0.4)';
  errorBox.style.background = 'rgba(240,185,77,0.08)';
  setTimeout(()=>{
    errorBox.style.color = '';
    errorBox.style.borderColor = '';
    errorBox.style.background = '';
  }, 50);
}

/* ===================== RENDERING ===================== */

function matrixTableHTML(bytes, prevBytes){
  const m = bytesToMatrix(bytes);
  const pm = prevBytes ? bytesToMatrix(prevBytes) : null;
  let html = '<table class="state-matrix"><tbody>';
  for (let r=0;r<4;r++){
    html += '<tr>';
    for (let c=0;c<4;c++){
      const v = m[r][c];
      const diff = pm && pm[r][c] !== v;
      html += `<td class="${diff?'diff-cell':''}">${v.toString(16).padStart(2,'0').toUpperCase()}</td>`;
    }
    html += '</tr>';
  }
  html += '</tbody></table>';
  return html;
}

function opClass(op){
  return { sub:'op-sub', shift:'op-shift', mix:'op-mix', add:'op-add', key:'op-key' }[op] || 'op-key';
}

function stepHTML(step, idx){
  let inner = '';
  if (step.before){
    inner = `
      <div class="matrix-row">
        <div class="matrix-unit"><div class="matrix-caption">SEBELUM</div>${matrixTableHTML(step.before)}</div>
        <div class="matrix-arrow">→</div>
        <div class="matrix-unit"><div class="matrix-caption">SESUDAH</div>${matrixTableHTML(step.after, step.before)}</div>
        ${step.rk ? `<div class="matrix-unit"><div class="matrix-caption">ROUND KEY</div>${matrixTableHTML(step.rk)}</div>` : ''}
      </div>`;
  } else {
    inner = `<div class="matrix-row"><div class="matrix-unit">${matrixTableHTML(step.after)}</div></div>`;
  }
  return `
    <div class="step-block">
      <span class="step-label ${opClass(step.op)}">${step.label}</span>
      ${inner}
    </div>`;
}

function renderKeyExpansion(ke){
  let html = '';

  html += `<div class="step-block">
    <span class="step-label op-key">State Awal Kunci (Cipher Key)</span>
    <div class="matrix-row"><div class="matrix-unit">${matrixTableHTML(ke.roundKeys[0])}</div></div>
  </div>`;

  html += `<button class="sub-collapse-toggle" id="toggleWordTable">▾ Tampilkan/Sembunyikan Tabel Pembangkitan Word W0–W43</button>
  <div id="wordTableWrap">`;
  html += `<table class="word-table"><thead><tr>
    <th>W[i]</th><th>Fungsi g (RotWord → SubWord → ⊕Rcon)</th><th>W[i-4] ⊕ temp</th><th>Hasil W[i]</th>
  </tr></thead><tbody>`;
  ke.wordLog.forEach(w=>{
    if (!w.isG && w.index < 4){
      html += `<tr><td>W${w.index}</td><td colspan="2" style="color:var(--text-faint)">— dari Cipher Key langsung —</td><td class="wbytes">${wordHex(w.word).toUpperCase()}</td></tr>`;
    } else if (w.isG){
      const g = w.g;
      html += `<tr class="g-row">
        <td>W${w.index} <span class="g-pill">fungsi g</span></td>
        <td>RotWord(${wordHex(g.input).toUpperCase()}) = ${wordHex(g.rotWord).toUpperCase()} → SubWord = ${wordHex(g.subWord).toUpperCase()} → ⊕ Rcon[${w.index/4}]=${g.rcon.toString(16).padStart(2,'0').toUpperCase()} = ${wordHex(g.afterRcon).toUpperCase()}</td>
        <td>${wordHex(w.prevWord).toUpperCase()} ⊕ ${wordHex(g.afterRcon).toUpperCase()}</td>
        <td class="wbytes">${wordHex(w.word).toUpperCase()}</td>
      </tr>`;
    } else {
      html += `<tr>
        <td>W${w.index}</td>
        <td style="color:var(--text-faint)">— tanpa fungsi g —</td>
        <td>${wordHex(w.prevWord).toUpperCase()} ⊕ ${wordHex(w.temp).toUpperCase()}</td>
        <td class="wbytes">${wordHex(w.word).toUpperCase()}</td>
      </tr>`;
    }
  });
  html += `</tbody></table></div>`;

  html += `<div class="step-block" style="margin-top:22px;">
    <span class="step-label op-key">Round Keys RK0 – RK10</span>
    <div class="rk-grid">`;
  ke.roundKeys.forEach((rk,i)=>{
    html += `<div class="rk-unit"><div class="matrix-caption">RK${i}</div>${matrixTableHTML(rk)}</div>`;
  });
  html += `</div></div>`;

  keyExpBody.innerHTML = html;

  document.getElementById('toggleWordTable').addEventListener('click', ()=>{
    const wrap = document.getElementById('wordTableWrap');
    wrap.style.display = wrap.style.display === 'none' ? '' : 'none';
  });
}

function renderRounds(rounds){
  processSection.innerHTML = '';
  sideNav.innerHTML = '';

  rounds.forEach((round, idx)=>{
    const sectionId = 'sec-' + round.id;
    const bodyId = 'body-' + round.id;

    const sec = document.createElement('section');
    sec.className = 'result-section';
    sec.id = sectionId;
    sec.innerHTML = `
      <div class="section-head" data-bs-toggle="collapse" data-bs-target="#${bodyId}">
        <span class="round-tag">${round.tag}</span>
        <h3>${round.title}</h3>
        <span class="chevron">⌄</span>
      </div>
      <div id="${bodyId}" class="collapse ${idx===0?'show':''} section-body"></div>
    `;
    processSection.appendChild(sec);

    const bodyEl = sec.querySelector('.section-body');
    bodyEl.innerHTML = round.steps.map(s=>stepHTML(s)).join('');

    const navLink = document.createElement('a');
    navLink.href = '#' + sectionId;
    navLink.textContent = round.tag;
    navLink.dataset.target = sectionId;
    navLink.addEventListener('click', (e)=>{
      e.preventDefault();
      document.getElementById(sectionId).scrollIntoView({behavior:'smooth', block:'start'});
      const collapseEl = document.getElementById(bodyId);
      new bootstrap.Collapse(collapseEl, {toggle:false}).show();
      document.querySelectorAll('.side-nav a').forEach(a=>a.classList.remove('active-nav'));
      navLink.classList.add('active-nav');
    });
    sideNav.appendChild(navLink);
  });

  const keyExpNav = document.createElement('a');
  keyExpNav.href = '#keyExpSection';
  keyExpNav.textContent = 'KEY SCHEDULE';
  keyExpNav.style.order = -1;
  keyExpNav.addEventListener('click', (e)=>{
    e.preventDefault();
    document.getElementById('keyExpSection').scrollIntoView({behavior:'smooth', block:'start'});
  });
  sideNav.prepend(keyExpNav);
}

function renderResults(output){
  renderKeyExpansion(output.keyExpansion);
  renderRounds(output.rounds);
}
