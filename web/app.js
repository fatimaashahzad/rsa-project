
const $ = id => document.getElementById(id);

let toastTimer;

function toast(m)
{
    const t = $('toast');
    t.textContent = m;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 4500);
}



/* ===== SUCCESS POPUP ===== */

let successTimer;

function successPopup(title, message)
{
    const popup = $('successPopup');

    $('successTitle').textContent = title;
    $('successMessage').textContent = message;

    popup.classList.add('show');

    clearTimeout(successTimer);

    successTimer = setTimeout(() =>
    {
        closeSuccessPopup();
    }, 4000);
}

function closeSuccessPopup()
{
    $('successPopup').classList.remove('show');
    clearTimeout(successTimer);
}

/* ===== ERROR POPUP ===== */

function showErrorPopup(message)
{
    $('errorMessage').textContent = message;
    $('errorPopup').classList.add('show');
    sfx.alarm();
}

function closeErrorPopup()
{
    $('errorPopup').classList.remove('show');
}

async function api(path, params)
{
    const qs = Object.entries(params)
        .map(([k, v]) => k + '=' + encodeURIComponent(v))
        .join('&');

    let r;

    try
    {
        r = await fetch('/api/' + path + '?' + qs);
    }
    catch (e)
    {
        throw new Error('Cannot reach the server. Is server.exe running?');
    }

    const j = await r.json();

    if (!j.ok)
    {
        throw new Error(j.error || 'Something went wrong');
    }

    return j;
}

const stat = (l, v, i = 0, hl = false) =>
    `<div class="stat ${hl ? 'hl' : ''}" style="animation-delay:${i * 0.07}s">
        <small>${l}</small>
        <b>${v}</b>
    </div>`;


/* ===== TAB NAVIGATION ===== */

document.querySelectorAll('#tabs button').forEach(b =>
{
    b.onclick = () =>
    {
        document.querySelectorAll('#tabs button').forEach(x =>
            x.classList.remove('on')
        );

        document.querySelectorAll('section').forEach(x =>
            x.classList.remove('on')
        );

        b.classList.add('on');
        $(b.dataset.t).classList.add('on');
    };
});

function showTab(t)
{
    document.querySelector(`#tabs button[data-t="${t}"]`).click();
}


/* ===== KEY GENERATION ===== */

function preset(p, q, e)
{
    $('kp').value = p;
    $('kq').value = q;
    $('ke').value = e;
    genKeys();
}

let forgeTok = 0;

async function genKeys()
{
    let k;

    try
    {
        k = await api('keys',
        {
            p: $('kp').value.trim(),
            q: $('kq').value.trim(),
            e: $('ke').value.trim()
        });
    }
    catch (e)
    {
        showErrorPopup(e.message);
        return;
    }

    $('en').value = k.n;
    $('ee').value = k.e;
    $('dn').value = k.n;
    $('dd').value = k.d;

    $('wp').value = k.p;
    $('wq').value = k.q;
    $('we').value = k.e;

    const tok = ++forgeTok;
    const ok = () => tok === forgeTok;

    $('keysOut').innerHTML =
        `<div class="forge">
            <div class="fballs">
                <div class="ball" id="fb1">p = ${k.p}</div>
                <div class="ball" id="fb2">q = ${k.q}</div>
            </div>

            <div class="machine" id="mach">
                <span class="gear">&#9881;&#65039;</span>
                <div class="mtxt" id="mtxt">KEY FORGE</div>
                <span class="gear g2">&#9881;&#65039;</span>
            </div>

            <div class="fkeys" id="fkeys"></div>
        </div>

        <div id="kstats"></div>`;

    await sleep(250);
    if (!ok()) return;

    $('fb1').classList.add('drop');
    $('fb2').classList.add('drop');
    sfx.whoosh();

    await sleep(900);
    if (!ok()) return;

    $('fb1').classList.add('gone');
    $('fb2').classList.add('gone');

    const m = $('mach');
    m.classList.add('run');

    $('mtxt').innerHTML = `n = p &times; q<br><b>${k.n}</b>`;
    sfx.clank();

    await sleep(1100);
    if (!ok()) return;

    $('mtxt').innerHTML = `&phi;(n) = (p-1)(q-1)<br><b>${k.phi}</b>`;
    sfx.clank();

    await sleep(1100);
    if (!ok()) return;

    $('mtxt').innerHTML = `d = e<sup>-1</sup> mod &phi;(n)<br><b>${k.d}</b>`;
    sfx.clank();

    await sleep(1100);
    if (!ok()) return;

    m.classList.remove('run');
    $('mtxt').textContent = 'DONE!';
    sfx.ding();

    $('fkeys').innerHTML =
        `<div class="kcard pub">
            <div class="kico">&#128273;</div>
            <b>PUBLIC KEY</b>
            <div>n = ${k.n}<br>e = ${k.e}</div>
            <small>Share it with everyone</small>
        </div>

        <div class="kcard prv">
            <div class="kico">&#128477;&#65039;</div>
            <b>PRIVATE KEY</b>
            <div>d = ${k.d}</div>
            <small>Shh! Never share it</small>
        </div>`;

    $('kstats').innerHTML =
        '<div class="stats" style="margin-top:16px">' +
        stat('n = p &times; q', k.n, 0) +
        stat('&phi;(n) = (p-1)(q-1)', k.phi, 1) +
        stat('Public key (n, e)', k.n + ', ' + k.e, 2, true) +
        stat('Private key d', k.d, 3, true) +
        stat('Block size', k.k + ' letter' + (k.k > 1 ? 's' : ''), 4) +
        '</div>';

    successPopup(
        "Keys Generated!",
        "Your RSA public and private keys are ready."
    );
}


/* ===== SLOT MACHINE EFFECT ===== */

function slot(el, final, ms, kind)
{
    const chars = kind === 'letters'
        ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
        : '0123456789';

    const t0 = performance.now();

    const iv = setInterval(() =>
    {
        const k = Math.min(1, (performance.now() - t0) / ms);
        const fixed = Math.floor(final.length * k);

        let s = final.slice(0, fixed);

        for (let i = fixed; i < final.length; i++)
        {
            const c = final[i];

            s += (c === ' ')
                ? c
                : chars[Math.floor(Math.random() * chars.length)];
        }

        el.textContent = s;

        if (k >= 1)
        {
            clearInterval(iv);
            el.textContent = final;
        }

    }, 45);
}


/* ===== ENCRYPTION ===== */

async function doEnc()
{
    try
    {
        const r = await api('encrypt',
        {
            text: $('etext').value,
            n: $('en').value.trim(),
            e: $('ee').value.trim()
        });

        let rows = r.blocks.map((b, i) =>
            `<tr class="anim" style="animation-delay:${i * 0.15}s">
                <td>${b.letters}</td>
                <td>${b.m}</td>
                <td>${b.c}</td>
                <td class="slot" data-final="${b.cpad}">${b.cpad}</td>
            </tr>`
        ).join('');

        $('encOut').innerHTML =
            `<div class="dim">
                Cleaned message: <b>${r.cleaned}</b>
                &nbsp;|&nbsp; block size ${r.k}
            </div>

            <table>
                <tr>
                    <th>Letters</th>
                    <th>Plaintext M</th>
                    <th>C = M^e mod n</th>
                    <th>Written as</th>
                </tr>
                ${rows}
            </table>

            <div class="dim" style="margin-top:12px">
                &#127920; Spinning the slot machine...
            </div>

            <div class="box big slot" data-final="${r.cipher}">
                ${r.cipher}
            </div>

            <div class="btns">
                <button class="btn ghost" onclick="copyTxt('${r.cipher}')">
                    Copy ciphertext
                </button>

                <button class="btn ghost" onclick="sendToDec('${r.cipher}')">
                    Send to Decrypt &#8594;
                </button>
            </div>`;

        const els = document.querySelectorAll('#encOut .slot');

        els.forEach((el, i) =>
            slot(el, el.dataset.final, 800 + i * 250)
        );

        const total = 800 + els.length * 250 + 100;

        for (let t = 0; t < total; t += 180)
        {
            setTimeout(() => sfx.tick(), t);
        }

        setTimeout(() => sfx.ding(), total);

        setTimeout(() =>
        {
            successPopup(
                "Encryption Complete!",
                "Your message has been encrypted successfully."
            );
        }, total);
    }
    catch (e)
    {
        showErrorPopup(e.message);
    }
}

function copyTxt(t)
{
    navigator.clipboard.writeText(t)
        .then(() => toast('Copied!'));
}

function sendToDec(c)
{
    $('dtext').value = c;
    $('dn').value = $('en').value;
    showTab('dec');
}


/* ===== DECRYPTION ===== */

let vaultTok = 0;

const ALARM =
[
    "WRONG KEY! Alarm triggered. Calling security... it's Bob, and he is eating.",
    "Nice try. The vault says: that is NOT my d.",
    "Intruder alert! Even the vault's cat is judging you."
];

async function doDec()
{
    const tok = ++vaultTok;
    const ok = () => tok === vaultTok;
    const out = $('decOut');

    out.innerHTML =
        `<div class="vault">
            <div class="vdoor" id="vdoor">
                <div class="dial" id="dial"><i></i></div>
                <div class="vlock" id="vlock">&#128274;</div>
            </div>

            <div class="vtext" id="vtext">
                Turning the dial with your private key d...
            </div>
        </div>

        <div id="decRes"></div>`;

    let r = null;
    let err = null;

    const call = api('decrypt',
    {
        blocks: $('dtext').value,
        n: $('dn').value.trim(),
        d: $('dd').value.trim()
    })
    .then(x => { r = x; })
    .catch(e => { err = e; });

    const dial = $('dial');

    requestAnimationFrame(() =>
    {
        dial.style.transform = 'rotate(720deg)';
    });

    for (let i = 0; i < 11; i++)
    {
        sfx.tick();
        await sleep(170);
    }

    await call;
    if (!ok()) return;

    dial.style.transform = 'rotate(650deg)';

    await sleep(450);
    if (!ok()) return;

    const door = $('vdoor');

    if (err)
    {
        if (!/wrong key|too large|invalid ciphertext/i.test(err.message))
        {
            out.innerHTML = '';
            showErrorPopup(err.message);
            return;
        }

        door.classList.add('alarm');
        $('vlock').innerHTML = '&#128680;';
        sfx.alarm();

        $('vtext').innerHTML = pick(ALARM) +
            '<br><small>Reason from our C++ code: ' +
            err.message + '</small>';

        showErrorPopup(err.message);
        return;
    }

    door.classList.add('open');
    $('vlock').innerHTML = '&#128275;';
    sfx.unlock();

    $('vtext').textContent = 'Vault opened! Revealing the message...';

    let rows = r.blocks.map((b, i) =>
        `<tr class="anim" style="animation-delay:${i * 0.15}s">
            <td>${b.c}</td>
            <td>${b.m}</td>
            <td>${b.letters}</td>
        </tr>`
    ).join('');

    $('decRes').innerHTML =
        `<table>
            <tr>
                <th>Ciphertext C</th>
                <th>M = C^d mod n</th>
                <th>Letters</th>
            </tr>
            ${rows}
        </table>

        <div class="box big slot" id="decMsg" data-final="${r.message}">
            ${r.message}
        </div>

        <div class="dim" style="margin-top:6px">
            Trailing X letters are padding.
        </div>`;

    slot($('decMsg'), r.message, 1400, 'letters');

    await sleep(1500);
    if (!ok()) return;

    sfx.win();
    fx.confetti();

    successPopup(
        "Message Decrypted!",
        "You successfully recovered the original message."
    );
}


/* ===== BREAK A KEY ===== */

async function doBreak()
{
    const out = $('brkOut');

    out.innerHTML = '<span class="spin"></span>Trying divisors 2, 3, 4, ...';

    try
    {
        const r = await api('break',
        {
            n: $('bn').value.trim(),
            e: $('be').value.trim(),
            blocks: $('bc').value.trim()
        });

        const rate = r.tries / Math.max(r.ms, 1) * 1000;
        const yrs = Math.round(308 - Math.log10(rate) - Math.log10(3.156e7));

        out.innerHTML =
            '<div class="stats">' +
            stat('p', r.p, 0, true) +
            stat('q', r.q, 1, true) +
            stat('&phi;(n)', r.phi, 2) +
            stat('Private key d', r.d, 3, true) +
            stat('Divisions tried', '<span id="cnt">0</span>', 4) +
            stat('Time', r.ms + ' ms', 5) +
            '</div>' +

            `<div class="race">
                <h3>The great race</h3>

                <div class="lane">
                    <div class="bar">
                        <span class="runner" id="runE">&#128007;</span>
                    </div>

                    <small>
                        <b>Eve vs YOUR n:</b> cracked in ${r.ms} ms. Easy!
                    </small>
                </div>

                <div class="lane">
                    <div class="bar">
                        <span class="runner" id="runT">&#128034;</span>
                    </div>

                    <small>
                        <b>Eve vs a real 2048-bit key</b>
                        (about 10<sup>308</sup> steps):
                        roughly 10<sup>${yrs}</sup> years at this speed.
                        The universe is only about 1.4&times;10<sup>10</sup>
                        years old. That is why real RSA is safe.
                    </small>
                </div>
            </div>` +

            (r.message
                ? '<div class="box big" id="typed"></div>' +
                  '<div class="dim" style="margin-top:6px">Trailing X letters are padding.</div>'
                : '');

        countUp($('cnt'), r.tries);

        if (r.message)
        {
            typeOut($('typed'), r.message);
        }

        requestAnimationFrame(() =>
        {
            $('runE').style.left = 'calc(100% - 34px)';
            $('runT').style.left = '1%';
        });

        sfx.whoosh();
        setTimeout(() => sfx.win(), 1400);

        successPopup(
            "Key Found!",
            "The RSA key was successfully factored."
        );
    }
    catch (e)
    {
        out.innerHTML = '';
        showErrorPopup(e.message);
    }
}


/* ===== SMALL ANIMATIONS ===== */

function countUp(el, to)
{
    const t0 = performance.now();
    const D = 1200;

    (function f(t)
    {
        const k = Math.min(1, (t - t0) / D);

        el.textContent = Math.floor(
            to * (1 - Math.pow(1 - k, 3))
        ).toLocaleString();

        if (k < 1)
        {
            requestAnimationFrame(f);
        }
    })(t0);
}

function typeOut(el, s)
{
    let i = 0;

    const iv = setInterval(() =>
    {
        el.textContent = s.slice(0, ++i);

        if (i >= s.length)
        {
            clearInterval(iv);
        }
    }, 70);
}


/* ===== WALKTHROUGH ===== */

let W = null;
let cur = 0;
let playTimer = null;

async function buildWalk()
{
    try
    {
        stopPlay();

        const p = $('wp').value.trim();
        const q = $('wq').value.trim();
        const e = $('we').value.trim();
        const m = $('wm').value;

        const K = await api('keys', { p, q, e });

        const E = await api('encrypt',
        {
            text: m,
            n: K.n,
            e: K.e
        });

        const G = await api('egcd',
        {
            a: K.e,
            m: K.phi
        });

        const X = await api('modexp',
        {
            b: E.blocks[0].m,
            n: K.e,
            m: K.n
        });

        const D = await api('decrypt',
        {
            blocks: E.cipher,
            n: K.n,
            d: K.d
        });

        W = { K, E, G, X, D };
        cur = 0;

        $('walkArea').style.display = 'block';
        $('wdots').innerHTML = Array.from(
            { length: 7 },
            () => '<i></i>'
        ).join('');

        renderStep();
    }
    catch (e)
    {
        showErrorPopup(e.message);
    }
}

const delay = i => `style="animation-delay:${i * 0.4}s"`;

function steps()
{
    const { K, E, G, X, D } = W;

    return [

        () =>
        `<h3>1. Choose two primes</h3>
        <p class="dim">Both must be prime and different. They stay secret.</p>
        <div class="stats">
            ${stat('p', K.p, 0, true)}
            ${stat('q', K.q, 1, true)}
        </div>`,

        () =>
        `<h3>2. Build the public modulus</h3>
        <p class="dim">n goes public, but p and q do not.</p>
        <div class="eq">
            n = p &times; q = ${K.p} &times; ${K.q} = <b>${K.n}</b>
        </div>
        <div class="eq">
            &phi;(n) = (p-1)(q-1) =
            ${K.p - 1} &times; ${K.q - 1} = <b>${K.phi}</b>
        </div>`,

        () =>
        `<h3>3. Find the private key d</h3>
        <p class="dim">
            d is the inverse of e = ${K.e} modulo
            &phi;(n) = ${K.phi}. Euclid's algorithm, forward:
        </p>

        <table>
            <tr><th>a</th><th></th><th>b</th><th>q</th><th>r</th></tr>
            ${G.rows.map((r, i) =>
                `<tr class="anim" ${delay(i)}>
                    <td>${r.a}</td>
                    <td>=</td>
                    <td>${r.q} &times; ${r.b} + ${r.r}</td>
                    <td>${r.q}</td>
                    <td>${r.r}</td>
                </tr>`
            ).join('')}
        </table>

        <div class="eq">
            gcd = ${G.g} = (${G.s})&middot;${K.e} +
            (${G.t})&middot;${K.phi}
        </div>

        <div class="eq">
            d = <b>${G.inverse}</b> (made positive, mod ${K.phi})
        </div>`,

        () =>
        `<h3>4. Turn the message into numbers</h3>
        <p class="dim">
            A=00, B=01, ... Z=25.
            Blocks of ${E.k} letter${E.k > 1 ? 's' : ''}.
        </p>

        <div class="eq">Cleaned message: <b>${E.cleaned}</b></div>

        <table>
            <tr><th>Letters</th><th>Block number M</th></tr>
            ${E.blocks.map((b, i) =>
                `<tr class="anim" ${delay(i)}>
                    <td>${b.letters}</td>
                    <td>${b.m}</td>
                </tr>`
            ).join('')}
        </table>`,

        () =>
        `<h3>5. Encrypt block 1 by fast exponentiation</h3>
        <p class="dim">
            C = ${E.blocks[0].m}<sup>${K.e}</sup> mod ${K.n}.
            Square the power each row; multiply into x when the bit is 1.
        </p>

        <table>
            <tr><th>i</th><th>bit of e</th><th>power</th><th>x</th></tr>
            ${X.rows.map((r, i) =>
                `<tr class="anim" ${delay(i)}>
                    <td>${r.i}</td>
                    <td>${r.bit}</td>
                    <td>${r.power}</td>
                    <td>${r.x}</td>
                </tr>`
            ).join('')}
        </table>

        <div class="eq">
            C = <b>${X.result}</b>
            ${X.result == X.check
                ? '<span style="color:var(--ok)">&#10003; matches mod_exp</span>'
                : ''}
        </div>`,

        () =>
        `<h3>6. The ciphertext</h3>
        <p class="dim">
            Every block is encrypted the same way and padded
            to ${String(K.n).length} digits.
        </p>

        <table>
            <tr><th>M</th><th>C</th></tr>
            ${E.blocks.map((b, i) =>
                `<tr class="anim" ${delay(i)}>
                    <td>${b.m}</td>
                    <td>${b.cpad}</td>
                </tr>`
            ).join('')}
        </table>

        <div class="box big">${E.cipher}</div>`,

        () =>
        `<h3>7. Decrypt with d</h3>
        <p class="dim">
            M = C<sup>d</sup> mod n, then turn the numbers back into letters.
        </p>

        <table>
            <tr><th>C</th><th>M</th><th>Letters</th></tr>
            ${D.blocks.map((b, i) =>
                `<tr class="anim" ${delay(i)}>
                    <td>${b.c}</td>
                    <td>${b.m}</td>
                    <td>${b.letters}</td>
                </tr>`
            ).join('')}
        </table>

        <div class="box big">${D.message}</div>`
    ];
}

const NARR = (K, E, G) =>
[
    `Meet p = ${K.p} and q = ${K.q}. Two secret primes. Like your Wi-Fi password, but nerdier.`,
    `Multiply them: n = ${K.n}. Easy to multiply, painful to un-multiply. That is the whole trick!`,
    `Euclid's algorithm finds d = ${G.inverse}. Fancy division in tiny steps. Don't blink.`,
    `Letters become numbers: A=00, B=01 ... Your message is now math homework.`,
    `Fast exponentiation: square, square, multiply when the bit says so. We never build the giant number!`,
    `Behold the ciphertext! To Eve this looks like a lottery ticket.`,
    `Bob decrypts with d and ta-da, the message is back! Everyone clap.`
];

let nTimer;

function narrate(t)
{
    const el = $('nbub');

    if (!el) return;

    clearInterval(nTimer);

    let i = 0;
    el.textContent = '';

    nTimer = setInterval(() =>
    {
        el.textContent = t.slice(0, ++i);

        if (i >= t.length)
        {
            clearInterval(nTimer);
        }
    }, 16);
}

function renderStep()
{
    const s = steps();
    const { K, E, G } = W;

    $('wstep').innerHTML = '';
    void $('wstep').offsetWidth;

    $('wstep').innerHTML =
        `<div class="narr">
            <div class="nface">&#129489;&#8205;&#127979;</div>
            <div class="nbub" id="nbub"></div>
        </div>` + s[cur]();

    narrate(NARR(K, E, G));

    document.querySelectorAll('#wdots i').forEach((d, i) =>
    {
        d.classList.toggle('on', i <= cur);
    });

    $('wstars').innerHTML = Array.from(
        { length: 7 },
        (_, i) =>
            `<span class="${i <= cur ? 'on' : ''}">&#11088;</span>`
    ).join('');

    $('wprev').disabled = cur === 0;
    $('wnext').disabled = cur === s.length - 1;

    if (cur === s.length - 1)
    {
        stopPlay();
        fx.confetti();
        sfx.win();

        successPopup(
            "Walkthrough Complete!",
            "You completed all seven RSA steps."
        );
    }
    else
    {
        sfx.tick();
    }
}

function goStep(d)
{
    stopPlay();
    cur = Math.max(0, Math.min(6, cur + d));
    renderStep();
}

function togglePlay()
{
    if (playTimer)
    {
        stopPlay();
        return;
    }

    if (cur === 6)
    {
        cur = 0;
    }

    renderStep();

    $('wplay').innerHTML = '&#9208; Pause';

    playTimer = setInterval(() =>
    {
        if (cur < 6)
        {
            cur++;
            renderStep();
        }
        else
        {
            stopPlay();
        }
    }, 4500);
}

function stopPlay()
{
    clearInterval(playTimer);
    playTimer = null;

    const b = $('wplay');

    if (b)
    {
        b.innerHTML = '&#9654; Auto-play';
    }
}


/* ===== ALICE, BOB & EVE ===== */

const sleep = ms => new Promise(r => setTimeout(r, ms));

const pick = a => a[Math.floor(Math.random() * a.length)];

const ABE_KEYS =
{
    tiny: { p: 43, q: 59, e: 13 },
    big: { p: 2147483629, q: 2147483647, e: 65537 }
};

const FUN =
{
    alice:
    [
        "Alice licks the envelope. Gross, but very secure.",
        "Alice whispers the secret to the envelope. It promises not to tell.",
        "Alice seals it with a kiss. Do NOT tell Eve."
    ],

    eve:
    [
        "Is this a phone number? A lottery ticket? A recipe?",
        "So many numbers. I got a C in math. Why am I the hacker?",
        "Numbers, numbers, numbers. I need snacks."
    ],

    bob:
    [
        "Bob unlocks it with his secret key d, which he keeps under his pillow.",
        "Finally, mail that is not a bill!",
        "Bob opens it very carefully, like it might explode."
    ],

    win:
    [
        "Eve factored n in a blink. The key was TINY. Alice owes Bob an apology.",
        "Eve cracked it and is doing a victory dance. Alice should have used bigger primes.",
        "Eve: 'That was easier than my homework.'"
    ],

    lose:
    [
        "Eve's laptop is on fire. She goes home to cry.",
        "Eve gave up. Factoring a big n is just too much work.",
        "Eve falls asleep on the keyboard. Alice and Bob are safe."
    ]
};

let ABE = null;

const say = (id, t) =>
{
    const el = $(id);
    el.textContent = t;
    el.classList.remove('pop');
    void el.offsetWidth;
    el.classList.add('pop');
};

const face = (id, f) =>
{
    $(id).innerHTML = f;
};

function moveEnv(pos)
{
    $('env').style.left = pos;
    sfx.whoosh();
}

async function abeSend()
{
    $('asend').disabled = true;
    $('aeve').disabled = true;
    $('alog').innerHTML = '';

    try
    {
        const k = ABE_KEYS[$('asize').value];

        const K = await api('keys', k);

        const E = await api('encrypt',
        {
            text: $('amsg').value,
            n: K.n,
            e: K.e
        });

        const D = await api('decrypt',
        {
            blocks: E.cipher,
            n: K.n,
            d: K.d
        });

        ABE = { K, E, D };

        face('fa', '&#128105;');
        face('fe', '&#128373;&#65039;');
        face('fb', '&#128104;');

        const env = $('env');

        env.classList.remove('open', 'show');
        env.style.transition = 'none';

        moveEnv('16%');

        void env.offsetWidth;
        env.style.transition = '';

        say('abB',
            'Everyone can see my public key: n = ' +
            K.n + ', e = ' + K.e +
            '. My secret d stays hidden!');

        say('abA', 'Writing: ' + E.cleaned);

        await sleep(1800);

        say('abA', pick(FUN.alice));
        face('fa', '&#128536;');

        env.classList.add('show');

        await sleep(1500);

        say('abA', 'Off it goes!');
        moveEnv('50%');

        await sleep(1900);

        const short = E.cipher.length > 90
            ? E.cipher.slice(0, 90) + ' ...'
            : E.cipher;

        face('fe', '&#129488;');

        sfx.sneaky();

        say('abE',
            'I intercepted: ' + short + '. ' + pick(FUN.eve));

        await sleep(3200);

        moveEnv('84%');

        await sleep(1900);

        env.classList.add('open');
        face('fb', '&#129321;');

        say('abB', pick(FUN.bob));

        await sleep(2000);

        say('abB',
            'It says: ' + D.message +
            ' (the X letters are padding)');

        sfx.win();
        fx.confetti();

        successPopup(
            "Message Delivered!",
            "Bob successfully received the message."
        );

        const rows = E.blocks.slice(0, 8).map((b, i) =>
            `<tr class="anim" style="animation-delay:${i * 0.1}s">
                <td>${b.letters}</td>
                <td>${b.m}</td>
                <td>${b.cpad}</td>
            </tr>`
        ).join('');

        $('alog').innerHTML =
            `<div class="stats">
                ${stat('Eve can see', 'n, e and the numbers', 0)}
                ${stat('Eve cannot see', 'p, q or d', 1, true)}
                ${stat('Block size',
                    K.k + ' letter' + (K.k > 1 ? 's' : ''), 2)}
            </div>

            <table>
                <tr>
                    <th>Letters</th>
                    <th>M (plaintext)</th>
                    <th>C (what Eve sees)</th>
                </tr>
                ${rows}
            </table>

            ${E.blocks.length > 8
                ? '<div class="dim">... and ' +
                  (E.blocks.length - 8) + ' more blocks</div>'
                : ''}`;

        $('aeve').disabled = false;
    }
    catch (e)
    {
        showErrorPopup(e.message);
    }

    $('asend').disabled = false;
}

async function abeEve()
{
    if (!ABE) return;

    $('aeve').disabled = true;
    $('asend').disabled = true;

    face('fe', '&#128520;');

    say('abE',
        'Time to factor n = ' + ABE.K.n +
        ' by trial division... *cracks knuckles*');

    try
    {
        const r = await api('break',
        {
            n: ABE.K.n,
            e: ABE.K.e,
            blocks: ABE.E.cipher
        });

        face('fe', '&#128526;');

        say('abE',
            'GOT IT! p = ' + r.p +
            ', q = ' + r.q +
            ', d = ' + r.d +
            '. I read: ' + r.message);

        face('fa', '&#128561;');
        face('fb', '&#128559;');

        say('abA', 'Oh no.');
        say('abB', pick(FUN.win));

        sfx.evil();
        shake();
    }
    catch (e)
    {
        face('fe', '&#128557;');

        say('abE', pick(FUN.lose));
        sfx.sad();

        say('abB', 'Our big primes saved us!');
        face('fb', '&#128526;');
    }

    $('asend').disabled = false;
}


/* ===== SOUND EFFECTS ===== */

const sfx = (() =>
{
    let ctx = null;
    let muted = false;

    const ac = () =>
    {
        if (!ctx)
        {
            try
            {
                ctx = new (window.AudioContext || window.webkitAudioContext)();
            }
            catch (e)
            {
                return null;
            }
        }

        if (ctx.state === 'suspended')
        {
            ctx.resume();
        }

        return ctx;
    };

    function tone(freq, t0, dur, type, vol, slideTo)
    {
        const c = ac();

        if (!c || muted) return;

        const o = c.createOscillator();
        const g = c.createGain();
        const t = c.currentTime + t0;

        o.type = type || 'sine';

        o.frequency.setValueAtTime(freq, t);

        if (slideTo)
        {
            o.frequency.exponentialRampToValueAtTime(
                slideTo,
                t + dur
            );
        }

        g.gain.setValueAtTime(vol || 0.15, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + dur);

        o.connect(g);
        g.connect(c.destination);

        o.start(t);
        o.stop(t + dur + 0.05);
    }

    return {

        toggle()
        {
            muted = !muted;
            return muted;
        },

        whoosh()
        {
            tone(900, 0, 0.5, 'sine', 0.08, 200);
        },

        tick()
        {
            tone(1400, 0, 0.03, 'square', 0.03);
        },

        clank()
        {
            tone(120, 0, 0.15, 'square', 0.12, 60);
            tone(90, 0.1, 0.15, 'square', 0.1, 50);
        },

        ding()
        {
            tone(1318, 0, 0.5, 'sine', 0.2);
            tone(1760, 0.12, 0.6, 'sine', 0.15);
        },

        alarm()
        {
            for (let i = 0; i < 6; i++)
            {
                tone(i % 2 ? 600 : 900, i * 0.2, 0.2, 'square', 0.1);
            }
        },

        unlock()
        {
            tone(300, 0, 0.1, 'square', 0.08);
            tone(450, 0.12, 0.1, 'square', 0.08);
            tone(900, 0.25, 0.3, 'triangle', 0.15);
        },

        sneaky()
        {
            tone(330, 0, 0.15, 'square', 0.05);
            tone(392, 0.2, 0.15, 'square', 0.05);
            tone(330, 0.4, 0.3, 'square', 0.05);
        },

        win()
        {
            [523, 659, 784, 1047].forEach((f, i) =>
                tone(f, i * 0.12, 0.28, 'triangle', 0.18)
            );

            tone(1047, 0.5, 0.6, 'triangle', 0.18);
        },

        evil()
        {
            tone(196, 0, 0.4, 'sawtooth', 0.12);
            tone(185, 0.45, 0.4, 'sawtooth', 0.12);
            tone(156, 0.9, 0.9, 'sawtooth', 0.14);
        },

        sad()
        {
            [392, 370, 349].forEach((f, i) =>
                tone(f, i * 0.35, 0.4, 'sawtooth', 0.1)
            );

            tone(330, 1.05, 1.0, 'sawtooth', 0.1, 220);
        }
    };
})();


/* ===== CONFETTI EFFECT ===== */

const fx = (() =>
{
    let cv;
    let cx;
    let parts = [];
    let raf = null;

    const colors =
    [
        '#ff7eb6',
        '#a78bfa',
        '#2fc9a5',
        '#ffd86b',
        '#7cc8ff',
        '#ff9a76'
    ];

    function resize()
    {
        cv.width = innerWidth;
        cv.height = innerHeight;
    }

    function init()
    {
        cv = document.createElement('canvas');

        cv.style.cssText =
            'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:150';

        document.body.appendChild(cv);

        cx = cv.getContext('2d');

        resize();

        addEventListener('resize', resize);
    }

    function loop()
    {
        cx.clearRect(0, 0, cv.width, cv.height);

        parts.forEach(p =>
        {
            p.vy += 0.12;
            p.x += p.vx;
            p.y += p.vy;
            p.r += p.vr;
            p.life--;

            cx.save();

            cx.translate(p.x, p.y);
            cx.rotate(p.r);
            cx.fillStyle = p.c;

            cx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.6);

            cx.restore();
        });

        parts = parts.filter(p =>
            p.life > 0 && p.y < cv.height + 20
        );

        if (parts.length)
        {
            raf = requestAnimationFrame(loop);
        }
        else
        {
            cx.clearRect(0, 0, cv.width, cv.height);
            raf = null;
        }
    }

    function burst(x, y, dir)
    {
        for (let i = 0; i < 90; i++)
        {
            const a =
                (-Math.PI / 2) +
                dir * (Math.random() * 0.9) +
                (Math.random() - 0.5) * 0.4;

            const sp = 7 + Math.random() * 9;

            parts.push(
            {
                x,
                y,
                vx: Math.cos(a) * sp,
                vy: Math.sin(a) * sp,
                r: Math.random() * 6,
                vr: (Math.random() - 0.5) * 0.4,
                s: 7 + Math.random() * 7,
                c: colors[Math.floor(Math.random() * colors.length)],
                life: 140 + Math.random() * 60
            });
        }
    }

    return {

        confetti()
        {
            if (!cv)
            {
                init();
            }

            burst(0, innerHeight, 1);
            burst(innerWidth, innerHeight, -1);

            if (!raf)
            {
                loop();
            }
        }
    };
})();


/* ===== SOUND BUTTON ===== */

function toggleMute()
{
    $('mute').innerHTML =
        sfx.toggle() ? '&#128263;' : '&#128266;';
}

function shake()
{
    const s = document.querySelector('.stage');

    s.classList.remove('shake');
    void s.offsetWidth;
    s.classList.add('shake');
}


/* ===== CURTAIN INTRO ===== */

function openCurtains()
{
    const it = $('intro');

    if (!it || it.classList.contains('open'))
    {
        return;
    }

    it.classList.add('open');
    sfx.whoosh();

    setTimeout(() =>
{
    sfx.win();
    fx.confetti();

    // Extra magical celebration
    const intro = document.getElementById('intro');

    if (intro) {
        intro.classList.add('celebration');
    }

}, 1300);

    // Keep the RSA Lab welcome screen open.
    // The user enters the main application by clicking ENTER RSA LAB.
}

function enterLab()
{
    const it = $('intro');

    if (!it)
    {
        return;
    }

    it.classList.add('gone');

    setTimeout(() =>
    {
        it.remove();
    }, 900);
}

/* ===== INTERACTIVE CURTAIN EXPERIENCE ===== */

// 1. Spotlight follows the mouse
const introScreen = document.getElementById('intro');

if (introScreen) {
    introScreen.addEventListener('pointermove', function(e) {
        introScreen.style.setProperty('--spot-x', e.clientX + 'px');
        introScreen.style.setProperty('--spot-y', e.clientY + 'px');
    });
}


// 2. Click Shin-chan to make him dance and talk
const shinMessages = [
    "Hehehe! Welcome to my theatre! 😜",
    "Let's open the curtains! 🎭",
    "RSA magic incoming! 🔐",
    "Don't forget to give us full marks! 😂",
    "I'm the star of this show! ⭐"
];

let shinMessageIndex = 0;

document.querySelectorAll('.curtain-side-cartoon').forEach(function(shin) {

    shin.addEventListener('click', function() {

        // Dance
        shin.classList.remove('shin-dance');
        void shin.offsetWidth;
        shin.classList.add('shin-dance');

        // Speech bubble
        const oldBubble = document.querySelector('.shin-bubble');
        if (oldBubble) oldBubble.remove();

        const bubble = document.createElement('div');
        bubble.className = 'shin-bubble';
        bubble.textContent = shinMessages[shinMessageIndex];

        shinMessageIndex = (shinMessageIndex + 1) % shinMessages.length;

        const rect = shin.getBoundingClientRect();

        bubble.style.left = Math.max(
            10,
            Math.min(rect.left + rect.width / 2 - 90, window.innerWidth - 200)
        ) + 'px';

        bubble.style.top = Math.max(65, rect.top - 55) + 'px';

        document.getElementById('intro').appendChild(bubble);

        setTimeout(function() {
            bubble.remove();
        }, 2200);

        setTimeout(function() {
            shin.classList.remove('shin-dance');
        }, 700);
    });
});

if (location.search.indexOf('skip') > -1)
{
    const it = document.getElementById('intro');

    if (it)
    {
        it.remove();
    }
}
/* =================================
   GRAND RSA FINALE
================================= */

let endingTimers = [];

function startEnding()
{
    const screen = $('endingScreen');
    const intro = $('endingIntro');
    const countdown = $('endingCountdown');
    const finale = $('endingFinale');
    const emotional = $('endingEmotional');

    // Reset the ending
    endingTimers.forEach(clearTimeout);
    endingTimers = [];

    intro.style.display = 'block';
    finale.classList.remove('visible');
    emotional.classList.remove('visible');

    countdown.textContent = '3';

    screen.classList.add('show');

    sfx.whoosh();

    // Countdown
    endingTimers.push(setTimeout(() =>
    {
        countdown.textContent = '2';
        sfx.tick();
    }, 1000));

    endingTimers.push(setTimeout(() =>
    {
        countdown.textContent = '1';
        sfx.tick();
    }, 2000));

    // Reveal the RSA finale
    endingTimers.push(setTimeout(() =>
    {
        intro.style.display = 'none';

        finale.classList.add('visible');

        sfx.win();
        fx.confetti();

    }, 3100));

    // Reveal the emotional Shin Chan scene
    endingTimers.push(setTimeout(() =>
    {
        finale.classList.remove('visible');

        emotional.classList.add('visible');

        sfx.ding();
        fx.confetti();

    }, 8500));
}


/* REPLAY PROJECT */

function replayProject()
{
    location.reload();
}