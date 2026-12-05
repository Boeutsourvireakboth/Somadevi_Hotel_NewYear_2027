/* =========================================
    SOMADEVI ANGKOR HOTEL & SPA
    NEW YEAR 2027 FIREWORKS
========================================= */

let fw = {
    canvas: null,
    ctx: null,
    frame: null,
    running: false,

    w: 0,
    h: 0,

    rockets: [],
    sparks: [],
    glows: [],

    lastTime: 0,
    nextLaunch: 0,
    lastVolley: 0,

    flash: 0,
    flashHue: "#ffaa00",

    rate: 1,
    max: 10000,
    g: 1,

    openingPhase: true,
    openingTimer: null,

    openingTimers: [],

    // Faster show after text appears
    fastMode: false
};


/* =========================================
   FIREWORK SETTINGS
========================================= */

let SIZE = 1.6;

/* Timing for the opening showpiece (ms) */
const ROCKET_ARRIVE_PAUSE_MS = 120;   // tiny beat, almost instant
const BOOM_TO_TEXT_MS        = 0;     // text appears the instant the rocket breaks

/* Opening show: number of staggered rockets fired alongside the text rocket */
const OPENING_ROCKETS = 10;
const OPENING_STAGGER_MS = 180;


/* =========================================
   COLOR PALETTES
========================================= */

const PALETTES = [

    { name: "red",     core: "#FFFFFF", mid: "#FF2020", tail: "#FF8C00" },
    { name: "green",   core: "#FFFFFF", mid: "#00FF55", tail: "#FFD700" },
    { name: "blue",    core: "#FFFFFF", mid: "#1E90FF", tail: "#8A2BE2" },
    { name: "gold",    core: "#FFFFFF", mid: "#FFD700", tail: "#B8860B" },
    { name: "purple",  core: "#FFFFFF", mid: "#BA55D3", tail: "#FF1493" },
    { name: "silver",  core: "#FFFFFF", mid: "#E0E0E0", tail: "#808080" },
    { name: "crackle", core: "#FFFFFF", mid: "#FFE4B5", tail: "#FF4500" },
    { name: "aqua",    core: "#FFFFFF", mid: "#00FFFF", tail: "#00CED1" },
    { name: "magenta", core: "#FFFFFF", mid: "#FF00FF", tail: "#8B008B" },
    { name: "orange",  core: "#FFFFFF", mid: "#FF8C00", tail: "#8B0000" }
];


/* =========================================
   RANDOM HELPERS
========================================= */

function rand(a, b) { return a + Math.random() * (b - a); }

function pick(list) { return list[Math.floor(Math.random() * list.length)]; }

function pickDifferent(avoid = []) {
    let available = PALETTES.filter(p => !avoid.some(a => a.name === p.name));
    return pick(available.length ? available : PALETTES);
}

function rgba(hex, alpha) {
    let n = parseInt(hex.replace("#", ""), 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}


/* =========================================
   CANVAS RESIZE
========================================= */

function resizeFireworks() {
    if (!fw.canvas || !fw.ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    fw.w = window.innerWidth;
    fw.h = window.innerHeight;

    fw.rate = fw.w < 600 ? 1.2 : 1;
    fw.max = fw.w < 600 ? 5000 : 10000;
    fw.g = Math.max(0.7, Math.min(1.4, fw.h / 800));

    fw.canvas.width = Math.floor(fw.w * dpr);
    fw.canvas.height = Math.floor(fw.h * dpr);

    fw.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}


/* =========================================
   SHELL TYPES
========================================= */

function makeShell() {
    let types = [
        "peony", "peony",
        "chrysanthemum", "chrysanthemum",
        "willow", "palm", "ring",
        "twoTone", "twoTone",
        "multi", "crackle"
    ];

    let p1 = pick(PALETTES);
    let p2 = pickDifferent([p1]);
    let p3 = pickDifferent([p1, p2]);

    return { type: pick(types), p1, p2, p3, scale: rand(0.85, 1.4) };
}


/* =========================================
   ROCKET LAUNCH
========================================= */

function launchRocket(x, opts = {}) {
    if (fw.rockets.length >= 45) return;

    fw.rockets.push({
        x: x ?? fw.w * rand(0.1, 0.9),
        y: fw.h + 10,
        vx: rand(-0.4, 0.4),
        vy: -fw.h * rand(0.017, 0.023),
        targetY: fw.h * rand(0.1, 0.4),
        shell: opts.shell || makeShell(),
        isTextRocket: false
    });
}


/* =========================================
   ADD SPARK
========================================= */

function addSpark(x, y, vx, vy, o = {}) {
    if (fw.sparks.length >= fw.max) return;

    fw.sparks.push({
        x, y,
        px: x, py: y,
        vx, vy,
        cCore: o.cCore || "#FFFFFF",
        cMid: o.cMid || "#FFD700",
        cTail: o.cTail || "#FF8C00",
        life: 1,
        decay: o.decay || 0.012,
        drag: o.drag ?? 0.972,
        grav: o.grav ?? 0.05,
        size: o.size || 2,
        twinkle: !!o.twinkle,
        pop: !!o.pop,
        col: o.cMid || "#FFD700",
        a: 1
    });
}


/* =========================================
   SPHERE POSITION
========================================= */

function spherePoint() {
    let th = Math.random() * Math.PI * 2;
    let ph = Math.acos(rand(-1, 1));
    return {
        x: Math.sin(ph) * Math.cos(th),
        y: Math.sin(ph) * Math.sin(th)
    };
}


/* =========================================
   GLOW EFFECT
========================================= */

function addGlow(x, y, radius, color) {
    if (fw.glows.length >= 35) return;
    fw.glows.push({ x, y, r: radius, life: 1, color });
}


/* =========================================
   TEXT EXPLOSION
========================================= */

function explodeText() {
    let text = "HAPPY NEW YEAR 2027";

    let offCanvas = document.createElement("canvas");
    offCanvas.width = fw.w;
    offCanvas.height = fw.h;

    let oCtx = offCanvas.getContext("2d");
    if (!oCtx) return;

    let fontSize = Math.min(fw.w * 0.08, fw.h * 0.15, 140);

    oCtx.font = `bold ${fontSize}px "Cormorant Garamond", Georgia, serif`;
    oCtx.textAlign = "center";
    oCtx.textBaseline = "middle";
    oCtx.fillStyle = "#FFFFFF";
    oCtx.fillText(text, fw.w / 2, fw.h * 0.45);

    let imgData = oCtx.getImageData(0, 0, fw.w, fw.h).data;

    let points = [];
    let step = Math.max(5, Math.floor(fontSize / 13));
    let maxTextParticles = Math.min(Math.floor(fw.max * 0.3), 1800);

    for (let y = 0; y < fw.h; y += step) {
        for (let x = 0; x < fw.w; x += step) {
            let index = (y * fw.w + x) * 4;
            if (imgData[index + 3] > 128) points.push({ x, y });
        }
    }

    if (points.length > maxTextParticles) {
        let interval = Math.ceil(points.length / maxTextParticles);
        points = points.filter((_, i) => i % interval === 0);
    }

    let startX = fw.w / 2;
    let startY = fw.h * 0.45;

    let textPals = [PALETTES[3], PALETTES[5], PALETTES[4]];

    for (let p of points) {
        let pal = pick(textPals);
        let vx = (p.x - startX) * rand(0.12, 0.16);
        let vy = (p.y - startY) * rand(0.12, 0.16);

        addSpark(startX, startY, vx, vy, {
            cCore: pal.core,
            cMid: pal.mid,
            cTail: pal.tail,
            decay: rand(0.008, 0.012),
            drag: 0.94,
            grav: 0.02,
            size: 2.5,
            twinkle: true
        });
    }

    fw.flash = 0.65;
    fw.flashHue = "#FFFFFF";

    addGlow(startX, startY, fw.w * 0.4, "#FFD700");
}


/* =========================================
   TEXT ROCKET TRAIL
========================================= */

function textRocketTrail(r) {
    addSpark(r.x, r.y, rand(-0.2, 0.2), rand(0.8, 1.8), {
        cCore: "#FFFFFF",
        cMid: "#FFE066",
        cTail: "#FF6600",
        decay: rand(0.03, 0.05),
        drag: 0.86,
        size: 4.2
    });

    addSpark(r.x, r.y, rand(-0.1, 0.1), rand(1.2, 2.2), {
        cCore: "#FFFFFF",
        cMid: "#FFD700",
        cTail: "#FF4500",
        decay: rand(0.04, 0.06),
        drag: 0.9,
        size: 3
    });

    for (let k = 0; k < 3; k++) {
        let side = Math.random() < 0.5 ? -1 : 1;
        addSpark(
            r.x + side * rand(3, 10),
            r.y + rand(0, 6),
            side * rand(0.6, 2.0),
            rand(0.6, 1.8),
            {
                cCore: "#FFE066",
                cMid: "#FFD700",
                cTail: "#B8860B",
                decay: rand(0.05, 0.1),
                drag: 0.88,
                size: 2.2,
                twinkle: true
            }
        );
    }
}


/* =========================================
   TEXT ROCKET BOOM
========================================= */

function textRocketBoom(x, y) {
    fw.flash = 0.35;
    fw.flashHue = "#FFD700";

    addGlow(x, y, fw.w * 0.28, "#FFD700");
    addGlow(x, y, fw.w * 0.16, "#FFFFFF");

    for (let i = 0; i < 18; i++) {
        let a = Math.random() * Math.PI * 2;
        let sp = rand(6, 12);
        addSpark(x, y, Math.cos(a) * sp, Math.sin(a) * sp, {
            cCore: "#FFFFFF",
            cMid: "#FFF4CC",
            cTail: "#FFD700",
            decay: rand(0.06, 0.1),
            drag: 0.86,
            grav: 0.02,
            size: 3.5
        });
    }

    let n = fw.w < 600 ? 60 : 95;
    for (let i = 0; i < n; i++) {
        let a = (i / n) * Math.PI * 2;
        let sp = rand(4.5, 7);
        addSpark(x, y, Math.cos(a) * sp, Math.sin(a) * sp, {
            cCore: "#FFFFFF",
            cMid: "#FFD700",
            cTail: "#FF8C00",
            decay: rand(0.025, 0.04),
            drag: 0.9,
            grav: 0.01,
            size: 3,
            twinkle: true
        });
    }
}


/* =========================================
   FIREWORK EXPLOSION
========================================= */

function explode(x, y, sh) {
    let small = fw.w < 600;
    let base = Math.min(fw.w, fw.h) * 0.0085 * sh.scale;
    let n, i, p;

    fw.flash = 0.035;
    fw.flashHue = sh.p1.core;

    addGlow(x, y, base * 35, sh.p1.mid);


    /* GOLDEN WILLOW */
    if (sh.type === "willow") {
        n = Math.round((small ? 80 : 115) * SIZE);
        let wp = pick([PALETTES[3], PALETTES[5]]);

        for (i = 0; i < n; i++) {
            p = spherePoint();
            let sp = base * rand(0.7, 1);
            addSpark(x, y, p.x * sp, p.y * sp, {
                cCore: wp.core, cMid: wp.mid, cTail: wp.tail,
                decay: rand(0.0035, 0.006),
                drag: 0.986,
                grav: 0.09,
                size: 2.6,
                twinkle: true
            });
        }
    }

    /* PALM */
    else if (sh.type === "palm") {
        let arms = small ? 6 : 8;
        let off = rand(0, Math.PI * 2);

        for (let k = 0; k < arms; k++) {
            let a = off + (k / arms) * Math.PI * 2 + rand(-0.12, 0.12);
            let steps = small ? 9 : 13;

            for (i = 0; i < steps; i++) {
                let sp = base * (0.35 + 0.85 * (i / steps)) * rand(0.95, 1.05);
                addSpark(x, y, Math.cos(a) * sp, Math.sin(a) * sp, {
                    cCore: sh.p1.core, cMid: sh.p1.mid, cTail: sh.p1.tail,
                    decay: rand(0.007, 0.01),
                    drag: 0.975,
                    grav: 0.06,
                    size: 3.2,
                    twinkle: i > steps * 0.6
                });
            }
        }

        let m = Math.round((small ? 14 : 22) * SIZE);
        for (i = 0; i < m; i++) {
            p = spherePoint();
            let sp = base * 0.3 * rand(0.7, 1.1);
            addSpark(x, y, p.x * sp, p.y * sp, {
                cCore: sh.p2.core, cMid: sh.p2.mid, cTail: sh.p2.tail,
                decay: rand(0.012, 0.018),
                size: 2.4
            });
        }
    }

    /* RING */
    else if (sh.type === "ring") {
        n = Math.round((small ? 60 : 90) * SIZE);
        let squash = rand(0.3, 1);
        let tilt = rand(0, Math.PI);
        let ct = Math.cos(tilt);
        let st = Math.sin(tilt);

        for (i = 0; i < n; i++) {
            let a = Math.PI * 2 * i / n;
            let ex = Math.cos(a) * base * 1.15;
            let ey = Math.sin(a) * base * 1.15 * squash;
            addSpark(x, y, ex * ct - ey * st, ex * st + ey * ct, {
                cCore: sh.p1.core, cMid: sh.p1.mid, cTail: sh.p1.tail,
                decay: rand(0.011, 0.015),
                drag: 0.974,
                size: 3
            });
        }

        let m = Math.round((small ? 16 : 26) * SIZE);
        for (i = 0; i < m; i++) {
            p = spherePoint();
            let sp = base * 0.35 * rand(0.7, 1.1);
            addSpark(x, y, p.x * sp, p.y * sp, {
                cCore: sh.p2.core, cMid: sh.p2.mid, cTail: sh.p2.tail,
                decay: rand(0.012, 0.018),
                size: 2.4
            });
        }
    }

    /* TWO-TONE */
    else if (sh.type === "twoTone") {
        n = Math.round((small ? 55 : 80) * SIZE);

        for (i = 0; i < n * 2; i++) {
            p = spherePoint();
            let inner = i < n;
            let sp = base * (inner ? 0.5 : 1) * rand(0.95, 1.05);
            let pal = inner ? sh.p2 : sh.p1;

            addSpark(x, y, p.x * sp, p.y * sp, {
                cCore: pal.core, cMid: pal.mid, cTail: pal.tail,
                decay: rand(0.01, 0.014),
                size: 3
            });
        }
    }

    /* MULTI */
    else if (sh.type === "multi") {
        n = Math.round((small ? 90 : 135) * SIZE);
        let pals = [sh.p1, sh.p2, sh.p3];

        for (i = 0; i < n; i++) {
            p = spherePoint();
            let sp = base * rand(0.92, 1.06);
            let pal = pick(pals);

            addSpark(x, y, p.x * sp, p.y * sp, {
                cCore: pal.core, cMid: pal.mid, cTail: pal.tail,
                decay: rand(0.01, 0.015),
                size: 3,
                twinkle: true
            });
        }
    }

    /* CHRYSANTHEMUM */
    else if (sh.type === "chrysanthemum") {
        n = Math.round((small ? 100 : 150) * SIZE);

        for (i = 0; i < n; i++) {
            p = spherePoint();
            let sp = base * rand(0.92, 1.08);
            addSpark(x, y, p.x * sp, p.y * sp, {
                cCore: sh.p1.core, cMid: sh.p1.mid, cTail: sh.p2.mid,
                decay: rand(0.006, 0.009),
                drag: 0.979,
                size: 2.8,
                twinkle: true
            });
        }
    }

    /* PEONY / CRACKLE */
    else {
        n = Math.round((small ? 85 : 125) * SIZE);

        for (i = 0; i < n; i++) {
            p = spherePoint();
            let sp = base * rand(0.92, 1.06);
            addSpark(x, y, p.x * sp, p.y * sp, {
                cCore: sh.p1.core, cMid: sh.p1.mid, cTail: sh.p1.tail,
                decay: rand(0.01, 0.016),
                size: 3,
                pop: sh.type === "crackle"
            });
        }
    }
}


/* =========================================
   CRACKLE EFFECT
========================================= */

function crackle(s) {
    for (let k = 0; k < 3; k++) {
        addSpark(s.x, s.y, rand(-2.2, 2.2), rand(-2.2, 2.2), {
            cCore: "#FFFFFF",
            cMid: "#FFE4B5",
            cTail: "#FF4500",
            decay: rand(0.1, 0.2),
            drag: 0.85,
            grav: 0,
            size: 1.8
        });
    }
}


/* =========================================
   OPENING SHOW — fireworks AND the golden text rocket
   launch at the SAME time. Text appears the instant
   the rocket breaks. Then the show speeds up.
========================================= */

function runOpeningShow() {
    fw.openingTimers = [];

    let cx = fw.w / 2;

    // 1) Ground ignition under the text rocket
    addGlow(cx, fw.h, fw.w * 0.14, "#FFD700");

    for (let i = 0; i < 50; i++) {
        let a = rand(-Math.PI * 0.95, -Math.PI * 0.05);
        let sp = rand(4, 12);
        addSpark(cx, fw.h, Math.cos(a) * sp, Math.sin(a) * sp, {
            cCore: "#FFFFFF",
            cMid: "#FFD700",
            cTail: "#FF4500",
            decay: rand(0.03, 0.06),
            drag: 0.9,
            grav: 0.18,
            size: rand(2.5, 4.5),
            twinkle: Math.random() < 0.4
        });
    }

    // 2) Golden TEXT rocket launches NOW (same time as fireworks)
    fw.rockets.push({
        x: cx,
        y: fw.h + 20,
        vx: 0,
        vy: -fw.h * 0.05,
        targetY: fw.h * 0.42,
        isTextRocket: true,
        arrived: false
    });

    // 3) Normal fireworks volley launches NOW, staggered slightly
    //    so they don't all appear on top of each other
    for (let k = 0; k < OPENING_ROCKETS; k++) {
        let t = setTimeout(() => {
            if (!fw.running) return;

            let side = k % 2 === 0 ? -1 : 1;
            let frac = (Math.floor(k / 2) + 1) / (Math.ceil(OPENING_ROCKETS / 2) + 1);
            let x = cx + side * fw.w * (0.10 + frac * 0.38);
            x = Math.max(fw.w * 0.08, Math.min(fw.w * 0.92, x + rand(-30, 30)));

            let types = ["peony", "chrysanthemum", "multi", "twoTone", "ring", "willow", "palm"];
            let p1 = pick(PALETTES);
            let p2 = pickDifferent([p1]);
            let p3 = pickDifferent([p1, p2]);
            let shell = {
                type: pick(types),
                p1, p2, p3,
                scale: rand(1.0, 1.5)
            };

            launchRocket(x, { shell });

        }, k * OPENING_STAGGER_MS);

        fw.openingTimers.push(t);
    }

    // 4) After a short beat, enable the fast continuous show
    //    (this runs in parallel with the volley — feels much livelier)
    let fastTimer = setTimeout(() => {
        if (!fw.running) return;
        fw.fastMode = true;
        fw.openingPhase = false;
        fw.lastVolley = performance.now();
        fw.nextLaunch = performance.now();
    }, 1200);

    fw.openingTimers.push(fastTimer);
}


/* =========================================
   ANIMATION LOOP
========================================= */

function animateFireworks(now) {
    if (!fw.running) return;

    let ctx = fw.ctx;
    let dt = Math.min(3, (now - fw.lastTime) / 16.67 || 1);
    fw.lastTime = now;


    /* FADE PREVIOUS FRAME */
    ctx.globalCompositeOperation = "destination-out";
    ctx.globalAlpha = 1;
    ctx.fillStyle = `rgba(0,0,0,${Math.min(0.5, 0.16 * dt)})`;
    ctx.fillRect(0, 0, fw.w, fw.h);
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";


    /* SKY FLASH */
    if (fw.flash > 0.01) {
        ctx.fillStyle = fw.flashHue;
        ctx.globalAlpha = fw.flash;
        ctx.fillRect(0, 0, fw.w, fw.h);
        ctx.globalAlpha = 1;
        fw.flash *= Math.pow(0.85, dt);
    }


    /* GLOW EFFECTS */
    for (let g = fw.glows.length - 1; g >= 0; g--) {
        let gl = fw.glows[g];

        let grad = ctx.createRadialGradient(gl.x, gl.y, 0, gl.x, gl.y, gl.r);
        grad.addColorStop(0, rgba(gl.color, 0.45 * gl.life));
        grad.addColorStop(0.4, rgba(gl.color, 0.15 * gl.life));
        grad.addColorStop(1, rgba(gl.color, 0));

        ctx.fillStyle = grad;
        ctx.globalAlpha = 1;
        ctx.fillRect(gl.x - gl.r, gl.y - gl.r, gl.r * 2, gl.r * 2);

        gl.life -= 0.07 * dt;
        if (gl.life <= 0) fw.glows.splice(g, 1);
    }


    /* NORMAL FIREWORK LAUNCHES (during and after opening) */
    if (!fw.openingPhase) {
        // Faster spacing after the text appears
        let baseGap = fw.fastMode ? 60 : 120;
        let jitter = fw.fastMode ? 60 : 90;

        if (now >= fw.nextLaunch) {
            launchRocket();
            fw.nextLaunch = now + rand(baseGap, baseGap + jitter) * fw.rate;
        }

        // Bigger volleys, more frequent when fast
        let volleyGap = fw.fastMode ? 700 : 1400;
        if (now - fw.lastVolley > volleyGap) {
            fw.lastVolley = now;
            let count = fw.w < 600 ? (fw.fastMode ? 8 : 6) : (fw.fastMode ? 14 : 10);

            for (let v = 0; v < count; v++) {
                let x = fw.w * (0.06 + (v / Math.max(1, count - 1)) * 0.88 + rand(-0.02, 0.02));
                launchRocket(x);
            }
        }
    }


    /* =====================================
       ROCKET ANIMATION
    ===================================== */

    for (let i = fw.rockets.length - 1; i >= 0; i--) {
        let r = fw.rockets[i];

        r.x += r.vx * dt;
        r.y += r.vy * dt;
        r.vy *= Math.pow(0.992, dt);


        /* ROCKET TRAIL */
        if (r.isTextRocket) {
            textRocketTrail(r);
        } else {
            addSpark(r.x, r.y, rand(-0.3, 0.3), rand(0.5, 1.5), {
                cCore: "#FFFFFF",
                cMid: "#FFB347",
                cTail: "#FF4500",
                decay: rand(0.05, 0.08),
                drag: 0.9,
                size: 1.8
            });
        }


        /* ROCKET HEAD */
        ctx.globalCompositeOperation = "lighter";

        if (r.isTextRocket) {
            let pulse = 1 + Math.sin(now * 0.02) * 0.35;
            let haloR = 22 * pulse;

            let hg = ctx.createRadialGradient(r.x, r.y, 0, r.x, r.y, haloR);
            hg.addColorStop(0, "rgba(255,255,255,1)");
            hg.addColorStop(0.3, "rgba(255,230,120,0.7)");
            hg.addColorStop(0.7, "rgba(255,140,0,0.25)");
            hg.addColorStop(1, "rgba(255,140,0,0)");

            ctx.globalAlpha = 1;
            ctx.fillStyle = hg;
            ctx.beginPath();
            ctx.arc(r.x, r.y, haloR, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath();
            ctx.arc(r.x, r.y, 5, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = "rgba(255,248,200,1)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(r.x - 14, r.y);
            ctx.lineTo(r.x + 14, r.y);
            ctx.moveTo(r.x, r.y - 14);
            ctx.lineTo(r.x, r.y + 14);
            ctx.stroke();

            ctx.lineWidth = 1.2;
            ctx.strokeStyle = "rgba(255,220,120,0.85)";
            ctx.beginPath();
            ctx.moveTo(r.x - 8, r.y - 8);
            ctx.lineTo(r.x + 8, r.y + 8);
            ctx.moveTo(r.x - 8, r.y + 8);
            ctx.lineTo(r.x + 8, r.y - 8);
            ctx.stroke();

        } else {
            ctx.globalAlpha = 0.35;
            ctx.fillStyle = "#FF8C00";
            ctx.beginPath();
            ctx.arc(r.x, r.y, 5, 0, Math.PI * 2);
            ctx.fill();

            ctx.globalAlpha = 1;
            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath();
            ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
            ctx.fill();
        }


        /* ============================================
           ROCKET REACHES TARGET
        ============================================ */

        if (r.y <= r.targetY || r.vy > -1.5) {

            if (r.isTextRocket) {

                if (!r.arrived) {
                    r.arrived = true;
                    fw.rockets.splice(i, 1);

                    let bx = r.x;
                    let by = r.y;

                    // Tiny beat, then boom + text appear together
                    setTimeout(() => {
                        if (!fw.running) return;

                        textRocketBoom(bx, by);

                        // Text appears the INSTANT the rocket breaks
                        if (BOOM_TO_TEXT_MS > 0) {
                            setTimeout(() => {
                                if (!fw.running) return;
                                explodeText();
                                if (typeof window.onFireworksTextShown === 'function') {
                                    window.onFireworksTextShown();
                                }
                            }, BOOM_TO_TEXT_MS);
                        } else {
                            explodeText();
                            if (typeof window.onFireworksTextShown === 'function') {
                                window.onFireworksTextShown();
                            }
                        }

                    }, ROCKET_ARRIVE_PAUSE_MS);
                }

                continue;
            }

            // Normal rocket — real firework explosion
            explode(r.x, r.y, r.shell);
            fw.rockets.splice(i, 1);
        }
    }


    /* =====================================
       SPARK PHYSICS
    ===================================== */

    for (let j = fw.sparks.length - 1; j >= 0; j--) {
        let s = fw.sparks[j];

        s.px = s.x;
        s.py = s.y;

        let d = Math.pow(s.drag, dt);
        s.vx *= d;
        s.vy = s.vy * d + s.grav * fw.g * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.life -= s.decay * dt;

        if (s.life <= 0) {
            if (s.pop) crackle(s);
            fw.sparks.splice(j, 1);
            continue;
        }

        let a = s.life;
        if (s.twinkle && s.life < 0.7 && Math.random() < 0.3) a *= 0.3;
        s.a = a;

        if (s.life > 0.85)      s.col = s.cCore;
        else if (s.life > 0.35) s.col = s.cMid;
        else                    s.col = s.cTail;
    }


    /* =====================================
       SOFT GLOW TRAILS
    ===================================== */

    if (fw.sparks.length < fw.max * 0.65) {
        ctx.globalCompositeOperation = "lighter";
        for (let j = 0; j < fw.sparks.length; j++) {
            let s = fw.sparks[j];
            ctx.strokeStyle = s.cMid;
            ctx.globalAlpha = s.a * 0.14;
            ctx.lineWidth = s.size * 3.2;
            ctx.beginPath();
            ctx.moveTo(s.px, s.py);
            ctx.lineTo(s.x, s.y);
            ctx.stroke();
        }
    }


    /* =====================================
       MAIN SPARK PARTICLES
    ===================================== */

    ctx.globalCompositeOperation = "lighter";

    for (let j = 0; j < fw.sparks.length; j++) {
        let s = fw.sparks[j];
        ctx.strokeStyle = s.col;
        ctx.globalAlpha = Math.min(1, s.a * 1.1);
        ctx.lineWidth = s.size * (0.5 + 0.7 * s.life);
        ctx.beginPath();
        ctx.moveTo(s.px, s.py);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();
    }


    /* RESET CANVAS STATE */
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";


    /* NEXT FRAME */
    fw.frame = requestAnimationFrame(animateFireworks);
}


/* =========================================
   START FIREWORKS
========================================= */

function startFireworks(canvas) {
    if (fw.running || !canvas) return;

    fw.canvas = canvas;
    fw.ctx = canvas.getContext("2d");
    if (!fw.ctx) return;

    resizeFireworks();

    fw.rockets = [];
    fw.sparks = [];
    fw.glows = [];
    fw.flash = 0;
    fw.openingPhase = true;
    fw.fastMode = false;

    fw.ctx.clearRect(0, 0, fw.w, fw.h);

    window.addEventListener("resize", resizeFireworks);

    fw.running = true;
    fw.lastTime = performance.now();

    /* Launch everything together */
    runOpeningShow();

    fw.frame = requestAnimationFrame(animateFireworks);
}


/* =========================================
   STOP FIREWORKS
========================================= */

function stopFireworks() {
    fw.running = false;
    fw.fastMode = false;

    if (fw.openingTimers && fw.openingTimers.length) {
        for (let t of fw.openingTimers) clearTimeout(t);
        fw.openingTimers = [];
    }

    if (fw.openingTimer !== null) {
        clearTimeout(fw.openingTimer);
        fw.openingTimer = null;
    }

    if (fw.frame !== null) {
        cancelAnimationFrame(fw.frame);
        fw.frame = null;
    }

    window.removeEventListener("resize", resizeFireworks);

    fw.rockets = [];
    fw.sparks = [];
    fw.glows = [];
    fw.flash = 0;
    fw.openingPhase = true;

    if (fw.ctx && fw.canvas) {
        fw.ctx.clearRect(0, 0, fw.w, fw.h);
    }
}