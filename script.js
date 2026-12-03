/* =====================================================================
   CONFIG — edit every text, answer and caption here. Logic is below.
   Dates: ans = [day, month, year]. Text: ans = lowercase answer.
   ===================================================================== */
const CONFIG = {
  oath: {
    lead: "HA BHALE HI AB OTH NHI HOTA APKE LAW ME ABHI BUT STILL",
    main: "I HEREBY GUNGUN MISHRA YE KEHTI KI MAI JO BOLUNGI SACH BOLUNGI SACH KE SIWA KUCH NHI BOLUNGI.",
    hold: "PRESS & HOLD TO TAKE THE OATH", tapText: "Hold not working? Tap here", ms: 1500
  },
  questions: [
    { type: "date", q: "WHAT IS MY BIRTHDATE WITH YEAR (day - month - year in number )?", ans: [10, 5, 2006] },
    { type: "date", q: "ON WHAT DATE DID THINGS WERE CONFESS IN BETWEEN US (day - month - year in number )?", ans: [18, 5, 2023] },
    { type: "choice", q: "IS LISTED ITEMS IS YOUR DIE HEART FAVORITE ?",
      items: [["🍛", "1 - BIRYANI"], ["🧆", "2 - GOLGAPPE"], ["🥟", "3 - MOMOS WITH RED CHUTNEY"]] },
    { type: "text", q: "YOUR FAVORITE COLOUR IS ?", ans: "blue" },
    { type: "text", q: "MONTH WE STARTED S..CHAT (full month name ) ?", ans: "november" },
    { type: "fix", q: "WHAT YOU THINK YOU LOVE ME CAN WE FIX THIS ?" }
  ],
  right: "Sahi jawab ✓", wrong: "Hmm... galat 😌 phir se try karo", empty: "Pehle answer toh likho 🙂",
  noted: "Noted ✨", xp: 10, yay: "YAYYY 💖",
  noLimit: 6, // NO button disappears after this many presses, then YES fills the screen
  captions: ["SACHMEE?", "PLEASE...", "PLEASEEEEEE......", "i am sorry..", "ek bari bass.."], // loops
  message: [
    "Not here for chance or sommething koi pressure nhi denge bass I honestly don't know how to put everything I feel into words, but I know one thing for sure: I am deeply sorry for hurting you.",
    "I know I broke your trust, and the thought that I became the reason behind your pain is something I genuinely regret. You gave me your trust, your time, and your feelings, and I failed to respect something that I should have protected at all costs.",
    "I wish I could go back and undo my choices, but I know I can't. I won't make excuses for what I did or try to justify my mistakes because nothing can make hurting you okay.",
    "You deserved honesty, loyalty, and a love that never made you question your worth. I understand if you find it difficult to believe my words now. I know I cannot ask you to trust me just because I am sorry.",
    "I have to accept that my actions have consequences, and I respect whatever you feel or decide. I don't want to make empty promises just to keep you beside me. I want to become someone whose actions match their words.",
    "I am sorry for the tears, the overthinking, the doubts, and the pain I caused you. If there is one thing I wish you could understand, it is that I genuinely regret making someone who meant so much to me feel so hurt. You didn't deserve any of it. I'm truly, deeply sorry."
  ],
  thanks: "THANK YOU SO MUCH FOR EVERYTHING.<br>HAVE A GOOD DAY",
  words: ["TE AMO", "JE T'AIME", "ICH LIEBE DICH", "MI AMOR", "WO IE NI", "TE DUA"]
};

/* ===================== CORE ===================== */
const C = CONFIG, Q = C.questions, TOTAL = Q.length;
const $ = (s, p = document) => p.querySelector(s);
const RM = matchMedia("(prefers-reduced-motion:reduce)").matches, R = RM ? 0 : 1;
const stage = $("#stage"), bg = $("#bg");
let busy = false, cur = null, snd = false, ac, xp = 0, H;

const vib = p => navigator.vibrate && navigator.vibrate(p);
const meter = n => gsap.to("#fill", { scaleX: n / TOTAL, duration: .9, ease: "power3.out" });

/* tiny WebAudio blips (muted by default) */
function beep(f) {
  if (!snd) return;
  ac = ac || new (window.AudioContext || window.webkitAudioContext)();
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
  o.frequency.value = f; g.gain.setValueAtTime(.08, t); g.gain.exponentialRampToValueAtTime(.001, t + .25);
  o.connect(g).connect(ac.destination); o.start(); o.stop(t + .25);
}
function burst(k = 1) {
  if (!window.confetti) return;
  H = H || (confetti.shapeFromText ? confetti.shapeFromText({ text: "💖", scalar: 2 }) : "circle");
  confetti({ particleCount: 55 * k, spread: 90, startVelocity: 38, origin: { y: .65 }, scalar: 1.3, shapes: [H, "circle"],
    colors: ["#ff4d8d", "#ff8fb3", "#ffb347", "#8a5cff"], disableForReducedMotion: true });
}
function toast(t) {
  const e = $("#toast"); gsap.killTweensOf(e); e.innerHTML = `<span class="tt">${t}</span>`;
  gsap.fromTo(e, { y: -20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .4, ease: "back.out(2)" });
  gsap.to(e, { autoAlpha: 0, delay: 1.3, duration: .4 });
}
function floatXP(t) {
  const e = document.createElement("div"); e.className = "xp"; e.textContent = t; document.body.appendChild(e);
  gsap.timeline({ onComplete: () => e.remove() })
    .fromTo(e, { y: 20, opacity: 0, scale: .6 }, { y: -90, opacity: 1, scale: 1.1, duration: .6, ease: "back.out(2)" })
    .to(e, { opacity: 0, duration: .4 }, "+=.3");
}

/* floating / falling background particles (fewer on low-end devices) */
function parts(n, chars, fall) {
  for (let k = 0; k < n; k++) {
    const s = document.createElement("span"), z = Math.random();
    s.className = "pt"; s.textContent = chars[k % chars.length];
    s.style.cssText = `left:${Math.random() * 100}%;font-size:${10 + z * 22}px;opacity:${.15 + z * .45}`;
    bg.appendChild(s);
    gsap.fromTo(s, { y: fall ? -60 : innerHeight + 40, rotation: 0 },
      { y: fall ? innerHeight + 60 : -80, x: (Math.random() - .5) * 90, rotation: Math.random() * 360,
        duration: (fall ? 8 : 14) + (1 - z) * 10, repeat: -1, ease: "none" }).progress(Math.random());
  }
}

/* ===================== PAGE TEMPLATES ===================== */
function page(i) {
  if (!i) {
    const o = C.oath;
    return `<div class="card"><p class="lead sp">${o.lead}</p><h1 class="oath sp">${o.main}</h1>
    <div class="hold" id="hold" role="button" aria-label="${o.hold}"><svg viewBox="0 0 120 120"><circle class="trk" cx="60" cy="60" r="52"/><circle class="bar" id="ring" cx="60" cy="60" r="52"/></svg><span>${o.hold}</span></div>
    <button class="lnk" id="tap">${o.tapText}</button></div>`;
  }
  if (i > TOTAL) {
    const set = C.words.map((w, k) => `<b class="c${k % 6}">${w}</b><i>${k % 2 ? "✦" : "♥"}</i>`).join(""), row = `<div class="row">${set.repeat(4)}</div>`;
    return `<div class="fin">${C.message.map(p => `<p class="para rv">${p}</p>`).join("")}<h2 class="thx rv">${C.thanks}</h2><div class="mq rv">${row}${row}</div></div>`;
  }
  const q = Q[i - 1], top = `<div class="card${q.type == "fix" ? " tall" : ""}"><h2 class="sp">${q.q}</h2>`;
  if (q.type == "date") return top + `<form id="f" novalidate><div class="dt"><input id="d0" aria-label="Day" inputmode="numeric" maxlength="2" placeholder="DD" autocomplete="off"><i>-</i><input id="d1" aria-label="Month" inputmode="numeric" maxlength="2" placeholder="MM" autocomplete="off"><i>-</i><input id="d2" aria-label="Year" inputmode="numeric" maxlength="4" placeholder="YYYY" autocomplete="off" enterkeyhint="go"></div><button class="btn">CHECK</button></form><p class="msg" aria-live="polite"></p></div>`;
  if (q.type == "text") return top + `<form id="f" novalidate><input class="tx" aria-label="Your answer" placeholder="Type your answer" autocomplete="off" autocapitalize="off" enterkeyhint="go"><button class="btn">CHECK</button></form><p class="msg" aria-live="polite"></p></div>`;
  if (q.type == "choice") return top + `<div class="items">${q.items.map(([e, n]) => `<div class="it"><b>${e}</b>${n}</div>`).join("")}</div><div class="two"><button class="btn" data-a="1">YES</button><button class="btn alt" data-a="0">NO</button></div></div>`;
  return top + `<p class="cap" id="cap" aria-live="assertive"></p><div class="fb" id="fb"><button class="btn yes" id="yes">YES</button><button class="btn no" id="no">NO</button></div></div>`;
}

/* ===================== PAGE LOGIC ===================== */
function oath(el) {
  const h = $("#hold", el), r = $("#ring", el), o = { p: 0 }; let t, iv, fin = 0;
  const set = () => r.style.strokeDashoffset = 327 * (1 - o.p);
  const done = () => {
    if (fin++) return; clearInterval(iv); vib([40, 60, 80]); beep(520); burst();
    gsap.to(h, { scale: 1.3, opacity: 0, duration: .6, ease: "power2.out" }); gsap.delayedCall(.5, () => go(1));
  };
  const start = e => {
    if (busy || fin) return; e.preventDefault(); vib(30); t && t.kill();
    t = gsap.to(o, { p: 1, duration: C.oath.ms / 1000, ease: "none", onUpdate: set, onComplete: done });
    iv = setInterval(() => vib(12), 250);
  };
  const stop = () => {
    clearInterval(iv); if (o.p >= 1 || fin) return; t && t.kill();
    gsap.to(o, { p: 0, duration: .4, onUpdate: set });
    gsap.fromTo(h, { x: -9 }, { x: 0, duration: .5, ease: "elastic.out(1,.25)" });
  };
  h.addEventListener("pointerdown", start);
  ["pointerup", "pointerleave", "pointercancel"].forEach(n => h.addEventListener(n, stop));
  h.oncontextmenu = e => e.preventDefault();
  $("#tap", el).onclick = () => { if (busy) return; o.p = 1; set(); done(); };
}

function win(i) {
  busy = true; vib([20, 40, 20]); beep(660); burst();
  xp += C.xp; $("#xp").textContent = xp + " XP"; floatXP("+" + C.xp + " XP"); toast(C.right); meter(i);
  gsap.delayedCall(1, () => go(i + 1, 1));
}

function quiz(el, i) {
  const q = Q[i - 1], f = $("#f", el), ins = [...f.querySelectorAll("input")], m = $(".msg", el), card = $(".card", el);
  const bad = t => {
    vib([60, 40, 60]); beep(180); m.textContent = t; ins.forEach(x => x.classList.add("bad"));
    gsap.fromTo(card, { x: 14 }, { x: 0, duration: .6, ease: "elastic.out(1,.2)" });
    setTimeout(() => ins.forEach(x => x.classList.remove("bad")), 900);
  };
  if (q.type == "date") ins.forEach((x, k) => {
    x.oninput = () => { x.value = x.value.replace(/\D/g, ""); m.textContent = ""; if (x.value.length == x.maxLength && ins[k + 1]) ins[k + 1].focus(); };
    x.onkeydown = e => { if (e.key == "Backspace" && !x.value && ins[k - 1]) ins[k - 1].focus(); };
  });
  f.onsubmit = e => {
    e.preventDefault(); if (busy) return;
    if (ins.some(x => !x.value.trim())) return bad(C.empty);
    const ok = q.type == "date" ? ins.every((x, k) => +x.value === q.ans[k]) : ins[0].value.trim().toLowerCase() === q.ans;
    ok ? win(i) : bad(C.wrong);
  };
}

function choice(el, i) {
  gsap.fromTo(el.querySelectorAll(".it"), { z: 10, y: 0 }, { z: 60, y: -10, rotationY: 12 * R, duration: 2, yoyo: true, repeat: -1, ease: "sine.inOut", stagger: .3 });
  el.querySelectorAll("[data-a]").forEach(b => b.onclick = () => {
    if (busy) return; busy = true; vib(20); beep(500); toast(C.noted); meter(i);
    gsap.delayedCall(.8, () => go(i + 1, 1));
  });
}

function fix(el) {
  const cap = $("#cap", el), fb = $("#fb", el), yes = $("#yes", el), no = $("#no", el); let n = 0;
  no.onclick = () => {
    if (busy) return; vib(15); beep(300);
    cap.textContent = C.captions[n % C.captions.length]; n++;
    gsap.fromTo(cap, { scale: .2, opacity: 0 }, { scale: 1, opacity: 1, duration: .5, ease: "back.out(3)" });
    gsap.fromTo(cap, { x: -10 }, { x: 0, duration: .6, delay: .1, ease: "elastic.out(1,.15)" });
    const Hh = fb.clientHeight, W = fb.clientWidth, nh = Math.max(34, 56 - n * 4);
    if (n >= C.noLimit) {                                   // NO vanishes, YES takes over the screen
      no.disabled = true;
      gsap.to(no, { scale: 0, opacity: 0, height: 0, duration: .5, ease: "back.in(2)", overwrite: "auto", onComplete: () => no.style.display = "none" });
      gsap.to(fb, { gap: 0, duration: .5 });
      gsap.to(yes, { height: Hh, width: W, fontSize: 64, duration: .8, ease: "power3.out" });
      return;
    }
    gsap.to(no, { height: nh, width: Math.max(80, 160 - n * 14), fontSize: Math.max(11, 17 - n), duration: .7, ease: "elastic.out(1,.5)" });
    gsap.to(yes, { height: Math.min(56 + n * 60, Hh - nh - 14), width: Math.min(160 + n * 34, W), fontSize: Math.min(17 + n * 6, 64), duration: .7, ease: "back.out(1.6)" });
  };
  yes.onclick = () => {
    if (busy) return; busy = true; vib([30, 50, 30, 50, 90]); beep(784); meter(TOTAL); burst(2.5); setTimeout(() => burst(2), 350);
    const y = $("#yay"); y.textContent = C.yay;
    gsap.timeline({ onComplete: () => go(TOTAL + 1, 1) })
      .fromTo(y, { scale: .3, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: .6, ease: "back.out(2)" })
      .to(y, { autoAlpha: 0, duration: .4 }, "+=.7");
  };
}

function final(el) {
  meter(TOTAL); if (!RM) parts(14, ["🌸", "♥", "🌹"], 1);
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { io.unobserve(e.target); gsap.to(e.target, { opacity: 1, y: 0, rotationX: 0, filter: "blur(0px)", duration: 1.2, ease: "power3.out" }); }
  }), { root: el, threshold: .15 });
  el.querySelectorAll(".rv").forEach(x => { gsap.set(x, { opacity: 0, y: 34, rotationX: -25 * R, filter: "blur(8px)", transformPerspective: 700 }); io.observe(x); });
  const [a, b] = el.querySelectorAll(".row");
  gsap.to(a, { xPercent: -50, duration: 22, ease: "none", repeat: -1 });
  gsap.fromTo(b, { xPercent: -50 }, { xPercent: 0, duration: 22, ease: "none", repeat: -1 });
}

/* ===================== 3D PAGE TRANSITION ===================== */
function go(i, force) {
  if (busy && !force) return; busy = true;
  const old = cur, el = document.createElement("div");
  el.className = "pg"; el.innerHTML = page(i); stage.appendChild(el); cur = el;
  el.querySelectorAll(".sp").forEach((n, k) => {           // staggered word reveal (oath: line by line)
    n.innerHTML = n.textContent.split(" ").map(w => `<span class="w">${w}</span>`).join(" ");
    gsap.from(n.children, { y: 34, rotationX: -85 * R, opacity: 0, filter: "blur(6px)", transformPerspective: 600, stagger: .045, duration: .9, delay: .5 + k * .9, ease: "power3.out" });
  });
  const inGame = i > 0 && i <= TOTAL;
  gsap.to("#hud", { autoAlpha: inGame ? 1 : 0, duration: .5 });
  if (inGame) { $("#lv").textContent = `LEVEL ${i} of ${TOTAL}`; meter(i - 1); }
  const tl = gsap.timeline({ onComplete() { old && old.remove(); busy = false; } });
  if (old) tl.to(old, { rotationY: -75 * R, rotationX: 8 * R, z: -450 * R, opacity: 0, filter: "blur(8px)", duration: .7, ease: "power3.in" });
  tl.fromTo(el, { rotationY: 75 * R, rotationX: -8 * R, z: -450 * R, opacity: 0, filter: "blur(8px)" },
    { rotationY: 0, rotationX: 0, z: 0, opacity: 1, filter: "blur(0px)", duration: 1, ease: "expo.out", clearProps: "filter" }, old ? "-=.2" : 0);
  const q = Q[i - 1];
  !i ? oath(el) : i > TOTAL ? final(el) : q.type == "fix" ? fix(el) : q.type == "choice" ? choice(el, i) : quiz(el, i);
}

/* ===================== GLOBAL: TILT, PRESS FEEL, MOBILE EDGE CASES ===================== */
function tilt(gx, gy) {
  if (RM) return;
  gsap.to(stage, { rotationY: gx * 8, rotationX: -gy * 8, duration: .6, ease: "power2.out", overwrite: "auto" });
  gsap.to(bg, { x: -gx * 22, y: -gy * 22, duration: .8, overwrite: "auto" });
}
addEventListener("pointermove", e => tilt(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1));
const clamp = v => Math.max(-1, Math.min(1, v));
addEventListener("click", async () => {                       // gyroscope (iOS needs permission from a tap)
  try {
    if (window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission && await DeviceOrientationEvent.requestPermission() !== "granted") return;
    addEventListener("deviceorientation", e => tilt(clamp((e.gamma || 0) / 30), clamp(((e.beta || 0) - 45) / 30)));
  } catch (e) {}
}, { once: true });

let pr;                                                       // magnetic press + ripple
document.addEventListener("pointerdown", e => {
  const b = e.target.closest(".btn"); if (!b) return; pr = b;
  gsap.to(b, { scale: .93, duration: .12 });
  const r = b.getBoundingClientRect(), s = document.createElement("span");
  s.className = "rip"; s.style.cssText = `left:${e.clientX - r.left}px;top:${e.clientY - r.top}px`; b.appendChild(s);
  gsap.fromTo(s, { scale: 0, opacity: .5 }, { scale: 14, opacity: 0, duration: .7, onComplete: () => s.remove() });
});
["pointerup", "pointercancel"].forEach(t => document.addEventListener(t, () => { pr && gsap.to(pr, { scale: 1, duration: .6, ease: "elastic.out(1,.4)" }); pr = null; }));

$("#snd").onclick = () => { snd = !snd; $("#snd").textContent = snd ? "🔊" : "🔇"; beep(700); };

const vv = window.visualViewport;                             // keyboard open/close
const fit = () => document.documentElement.style.setProperty("--vh", (vv ? vv.height : innerHeight) + "px");
fit(); (vv || window).addEventListener("resize", fit);
document.addEventListener("focusin", e => e.target.matches("input") && setTimeout(() => e.target.scrollIntoView({ block: "center", behavior: "smooth" }), 300));

history.pushState(null, "", location.href);                   // back button never leaves the experience
addEventListener("popstate", () => history.pushState(null, "", location.href));

if (!RM) parts((navigator.hardwareConcurrency || 4) < 4 || innerWidth < 380 ? 10 : 18, ["♥", "✦", "·", "✧"]);
go(0);
