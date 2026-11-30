const $ = id => document.getElementById(id);
let toastTimer;
function toast(m){const t=$('toast');t.textContent=m;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),4500)}
async function api(path, params){
  const qs = Object.entries(params).map(([k,v])=>k+'='+encodeURIComponent(v)).join('&');
  let r;
  try { r = await fetch('/api/'+path+'?'+qs); } catch(e){ throw new Error('Cannot reach the server. Is server.exe running?'); }
  const j = await r.json();
  if(!j.ok) throw new Error(j.error || 'Something went wrong');
  return j;
}
const stat=(l,v,i=0,hl=false)=>`<div class="stat ${hl?'hl':''}" style="animation-delay:${i*0.07}s"><small>${l}</small><b>${v}</b></div>`;

document.querySelectorAll('#tabs button').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('#tabs button').forEach(x=>x.classList.remove('on'));
  document.querySelectorAll('section').forEach(x=>x.classList.remove('on'));
  b.classList.add('on'); $(b.dataset.t).classList.add('on');
});
function showTab(t){document.querySelector(`#tabs button[data-t="${t}"]`).click()}

function preset(p,q,e){$('kp').value=p;$('kq').value=q;$('ke').value=e;genKeys()}
async function genKeys(){
  try{
    const k = await api('keys',{p:$('kp').value.trim(),q:$('kq').value.trim(),e:$('ke').value.trim()});
    $('keysOut').innerHTML = '<div class="stats">'+
      stat('n = p &times; q',k.n,0)+stat('&phi;(n) = (p-1)(q-1)',k.phi,1)+stat('Public key (n, e)',k.n+', '+k.e,2,true)+
      stat('Private key d',k.d,3,true)+stat('Block size',k.k+' letter'+(k.k>1?'s':''),4)+'</div>';
    $('en').value=k.n;$('ee').value=k.e;$('dn').value=k.n;$('dd').value=k.d;
    $('wp').value=k.p;$('wq').value=k.q;$('we').value=k.e;
  }catch(e){toast(e.message)}
}

async function doEnc(){
  try{
    const r = await api('encrypt',{text:$('etext').value,n:$('en').value.trim(),e:$('ee').value.trim()});
    let rows = r.blocks.map((b,i)=>`<tr class="anim" style="animation-delay:${i*0.15}s"><td>${b.letters}</td><td>${b.m}</td><td>${b.c}</td><td>${b.cpad}</td></tr>`).join('');
    $('encOut').innerHTML = `<div class="dim">Cleaned message: <b style="color:#fff">${r.cleaned}</b> &nbsp;|&nbsp; block size ${r.k}</div>
      <table><tr><th>Letters</th><th>Plaintext M</th><th>C = M^e mod n</th><th>Written as</th></tr>${rows}</table>
      <div class="box big">${r.cipher}</div>
      <div class="btns"><button class="btn ghost" onclick="copyTxt('${r.cipher}')">Copy ciphertext</button>
      <button class="btn ghost" onclick="sendToDec('${r.cipher}')">Send to Decrypt &#8594;</button></div>`;
  }catch(e){toast(e.message)}
}
function copyTxt(t){navigator.clipboard.writeText(t).then(()=>toast('Copied!'))}
function sendToDec(c){$('dtext').value=c;$('dn').value=$('en').value;showTab('dec')}

async function doDec(){
  try{
    const r = await api('decrypt',{blocks:$('dtext').value,n:$('dn').value.trim(),d:$('dd').value.trim()});
    let rows = r.blocks.map((b,i)=>`<tr class="anim" style="animation-delay:${i*0.15}s"><td>${b.c}</td><td>${b.m}</td><td>${b.letters}</td></tr>`).join('');
    $('decOut').innerHTML = `<table><tr><th>Ciphertext C</th><th>M = C^d mod n</th><th>Letters</th></tr>${rows}</table>
      <div class="box big">${r.message}</div><div class="dim" style="margin-top:6px">Trailing X letters are padding.</div>`;
  }catch(e){toast(e.message)}
}

async function doBreak(){
  const out=$('brkOut');
  out.innerHTML='<span class="spin"></span>Trying divisors 2, 3, 4, ...';
  try{
    const r = await api('break',{n:$('bn').value.trim(),e:$('be').value.trim(),blocks:$('bc').value.trim()});
    out.innerHTML = '<div class="stats">'+stat('p',r.p,0,true)+stat('q',r.q,1,true)+stat('&phi;(n)',r.phi,2)+stat('Private key d',r.d,3,true)+
      stat('Divisions tried','<span id="cnt">0</span>',4)+stat('Time',r.ms+' ms',5)+'</div>'+
      (r.message?'<div class="box big" id="typed"></div><div class="dim" style="margin-top:6px">Trailing X letters are padding.</div>':'');
    countUp($('cnt'),r.tries); if(r.message) typeOut($('typed'),r.message);
  }catch(e){out.innerHTML='';toast(e.message)}
}
function countUp(el,to){const t0=performance.now(),D=1200;(function f(t){const k=Math.min(1,(t-t0)/D);el.textContent=Math.floor(to*(1-Math.pow(1-k,3))).toLocaleString();if(k<1)requestAnimationFrame(f)})(t0)}
function typeOut(el,s){let i=0;const iv=setInterval(()=>{el.textContent=s.slice(0,++i);if(i>=s.length)clearInterval(iv)},70)}

let W=null,cur=0,playTimer=null;
async function buildWalk(){
  try{
    stopPlay();
    const p=$('wp').value.trim(),q=$('wq').value.trim(),e=$('we').value.trim(),m=$('wm').value;
    const K=await api('keys',{p,q,e});
    const E=await api('encrypt',{text:m,n:K.n,e:K.e});
    const G=await api('egcd',{a:K.e,m:K.phi});
    const X=await api('modexp',{b:E.blocks[0].m,n:K.e,m:K.n});
    const D=await api('decrypt',{blocks:E.cipher,n:K.n,d:K.d});
    W={K,E,G,X,D}; cur=0;
    $('walkArea').style.display='block';
    $('wdots').innerHTML=Array.from({length:7},()=>'<i></i>').join('');
    renderStep();
  }catch(e){toast(e.message)}
}
const delay=i=>`style="animation-delay:${i*0.4}s"`;
function steps(){
  const {K,E,G,X,D}=W;
  return [
  ()=>`<h3>1. Choose two primes</h3><p class="dim">Both must be prime and different. They stay secret.</p>
    <div class="stats">${stat('p',K.p,0,true)+stat('q',K.q,1,true)}</div>`,
  ()=>`<h3>2. Build the public modulus</h3><p class="dim">n goes public, but p and q do not.</p>
    <div class="eq">n = p &times; q = ${K.p} &times; ${K.q} = <b>${K.n}</b></div>
    <div class="eq">&phi;(n) = (p-1)(q-1) = ${K.p-1} &times; ${K.q-1} = <b>${K.phi}</b></div>`,
  ()=>`<h3>3. Find the private key d</h3><p class="dim">d is the inverse of e = ${K.e} modulo &phi;(n) = ${K.phi}. Euclid's algorithm, forward:</p>
    <table><tr><th>a</th><th></th><th>b</th><th>q</th><th>r</th></tr>${G.rows.map((r,i)=>`<tr class="anim" ${delay(i)}><td>${r.a}</td><td>=</td><td>${r.q} &times; ${r.b} + ${r.r}</td><td>${r.q}</td><td>${r.r}</td></tr>`).join('')}</table>
    <div class="eq">gcd = ${G.g} = (${G.s})&middot;${K.e} + (${G.t})&middot;${K.phi}</div>
    <div class="eq">d = <b>${G.inverse}</b> (made positive, mod ${K.phi})</div>`,
  ()=>`<h3>4. Turn the message into numbers</h3><p class="dim">A=00, B=01, ... Z=25. Blocks of ${E.k} letter${E.k>1?'s':''}.</p>
    <div class="eq">Cleaned message: <b>${E.cleaned}</b></div>
    <table><tr><th>Letters</th><th>Block number M</th></tr>${E.blocks.map((b,i)=>`<tr class="anim" ${delay(i)}><td>${b.letters}</td><td>${b.m}</td></tr>`).join('')}</table>`,
  ()=>`<h3>5. Encrypt block 1 by fast exponentiation</h3><p class="dim">C = ${E.blocks[0].m}<sup>${K.e}</sup> mod ${K.n}. Square the power each row; multiply into x when the bit is 1.</p>
    <table><tr><th>i</th><th>bit of e</th><th>power</th><th>x</th></tr>${X.rows.map((r,i)=>`<tr class="anim" ${delay(i)}><td>${r.i}</td><td>${r.bit}</td><td>${r.power}</td><td>${r.x}</td></tr>`).join('')}</table>
    <div class="eq">C = <b>${X.result}</b> ${X.result==X.check?'<span style="color:var(--ok)">&#10003; matches mod_exp</span>':''}</div>`,
  ()=>`<h3>6. The ciphertext</h3><p class="dim">Every block is encrypted the same way and padded to ${String(K.n).length} digits.</p>
    <table><tr><th>M</th><th>C</th></tr>${E.blocks.map((b,i)=>`<tr class="anim" ${delay(i)}><td>${b.m}</td><td>${b.cpad}</td></tr>`).join('')}</table>
    <div class="box big">${E.cipher}</div>`,
  ()=>`<h3>7. Decrypt with d</h3><p class="dim">M = C<sup>d</sup> mod n, then turn the numbers back into letters.</p>
    <table><tr><th>C</th><th>M</th><th>Letters</th></tr>${D.blocks.map((b,i)=>`<tr class="anim" ${delay(i)}><td>${b.c}</td><td>${b.m}</td><td>${b.letters}</td></tr>`).join('')}</table>
    <div class="box big">${D.message}</div>`
  ];
}
function renderStep(){
  const s=steps();
  $('wstep').innerHTML=''; void $('wstep').offsetWidth;
  $('wstep').innerHTML=s[cur]();
  document.querySelectorAll('#wdots i').forEach((d,i)=>d.classList.toggle('on',i<=cur));
  $('wprev').disabled=cur===0; $('wnext').disabled=cur===s.length-1;
  if(cur===s.length-1) stopPlay();
}
function goStep(d){stopPlay();cur=Math.max(0,Math.min(6,cur+d));renderStep()}
function togglePlay(){
  if(playTimer){stopPlay();return}
  if(cur===6)cur=0;
  renderStep(); $('wplay').innerHTML='&#9208; Pause';
  playTimer=setInterval(()=>{if(cur<6){cur++;renderStep()}else stopPlay()},4500);
}
function stopPlay(){clearInterval(playTimer);playTimer=null;const b=$('wplay');if(b)b.innerHTML='&#9654; Auto-play'}
