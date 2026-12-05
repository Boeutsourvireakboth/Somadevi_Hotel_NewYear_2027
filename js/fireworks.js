/* =========================================
   SOMADEVI ANGKOR HOTEL & SPA
   NEW YEAR 2027 FIREWORKS
   V4 — VIBRANT LUXURY COLORS
   (text rocket + HAPPY NEW YEAR 2027 restored)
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

    maxSparks: 3600,
    maxRockets: 28,

    openingPhase: true,
    openingTimers: [],

    dpr: 1
};


/* =========================================
   SETTINGS
========================================= */

/* Tiny pause between the text rocket arriving and the text appearing (ms) */
const TEXT_ROCKET_PAUSE_MS = 120;

const PALETTES = [
    {
        name: "gold",
        hot: "#FFE58A",
        core: "#FFC52E",
        mid: "#FF9500",
        tail: "#A83F00"
    },
    {
        name: "red",
        hot: "#FF7777",
        core: "#FF2020",
        mid: "#D90035",
        tail: "#690018"
    },
    {
        name: "blue",
        hot: "#8FC5FF",
        core: "#2585FF",
        mid: "#1745D5",
        tail: "#10165F"
    },
    {
        name: "purple",
        hot: "#D6A0FF",
        core: "#A044FF",
        mid: "#7620D5",
        tail: "#39005F"
    },
    {
        name: "emerald",
        hot: "#8AFFB2",
        core: "#20E875",
        mid: "#00A94D",
        tail: "#004C27"
    },
    {
        name: "aqua",
        hot: "#80FFFF",
        core: "#00DDEB",
        mid: "#008FAF",
        tail: "#00445B"
    },
    {
        name: "magenta",
        hot: "#FF9BD8",
        core: "#FF32B5",
        mid: "#D00083",
        tail: "#65003F"
    },
    {
        name: "orange",
        hot: "#FFC078",
        core: "#FF801A",
        mid: "#E34A00",
        tail: "#782000"
    }
];

const PAL = {};

PALETTES.forEach(p => {
    PAL[p.name] = p;
});

const rand = (a, b) => a + Math.random() * (b - a);

const pick = arr => arr[Math.floor(Math.random() * arr.length)];

function pickDifferent(avoid = []) {
    let available = PALETTES.filter(
        p => !avoid.some(a => a.name === p.name)
    );

    return pick(available.length ? available : PALETTES);
}

function rgba(hex, alpha) {
    let n = parseInt(hex.slice(1), 16);

    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}

function lerpHex(a, b, t) {
    t = Math.max(0, Math.min(1, t));

    const na = parseInt(a.slice(1), 16);
    const nb = parseInt(b.slice(1), 16);

    const r = ((na >> 16) & 255) +
        (((nb >> 16 & 255) - (na >> 16 & 255)) * t);

    const g = ((na >> 8) & 255) +
        (((nb >> 8 & 255) - (na >> 8 & 255)) * t);

    const bl = (na & 255) +
        (((nb & 255) - (na & 255)) * t);

    return `rgb(${r | 0},${g | 0},${bl | 0})`;
}


/* =========================================
   CANVAS RESIZE
========================================= */

function resizeFireworks() {
    if (!fw.canvas || !fw.ctx) return;

    fw.w = window.innerWidth;
    fw.h = window.innerHeight;

    fw.dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    fw.canvas.width = Math.floor(fw.w * fw.dpr);
    fw.canvas.height = Math.floor(fw.h * fw.dpr);

    fw.ctx.setTransform(
        fw.dpr, 0, 0,
        fw.dpr, 0, 0
    );

    fw.ctx.lineCap = "round";
}


/* =========================================
   GLOW SPRITES
========================================= */

const glowCache = {};

function getGlowSprite(color) {
    if (glowCache[color]) return glowCache[color];

    const canvas = document.createElement("canvas");

    canvas.width = 64;
    canvas.height = 64;

    const ctx = canvas.getContext("2d");

    const gradient = ctx.createRadialGradient(
        32, 32, 0,
        32, 32, 32
    );

    gradient.addColorStop(0, rgba(color, 0.55));
    gradient.addColorStop(0.35, rgba(color, 0.20));
    gradient.addColorStop(1, rgba(color, 0));

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);

    glowCache[color] = canvas;

    return canvas;
}

function addGlow(x, y, radius, color) {
    if (fw.glows.length >= 8) return;

    fw.glows.push({
        x,
        y,
        radius,
        color,
        life: 1
    });
}


/* =========================================
   ADD SPARK
   options.force = true lets important sparks
   (the text) ignore the normal spark limit
========================================= */

function addSpark(x, y, vx, vy, options = {}) {
    if (options.force) {
        // text sparks may go a little over the limit, but never unlimited
        if (fw.sparks.length >= fw.maxSparks + 900) return;
    } else if (fw.sparks.length >= fw.maxSparks) {
        return;
    }

    fw.sparks.push({
        x,
        y,

        px: x,
        py: y,

        vx,
        vy,

        hot: options.hot || "#FFE58A",
        core: options.core || "#FFC52E",
        mid: options.mid || "#FF9500",
        tail: options.tail || "#A83F00",

        color: options.core || "#FFC52E",

        life: 1,
        decay: options.decay || 0.012,

        drag: options.drag ?? 0.975,
        gravity: options.gravity ?? 0.045,

        size: options.size || 2,

        twinkle: options.twinkle || false,
        phase: Math.random() * Math.PI * 2
    });
}


/* =========================================
   SPHERE POSITION
========================================= */

function spherePoint() {
    const angle = Math.random() * Math.PI * 2;
    const vertical = rand(-1, 1);

    const radius = Math.sqrt(1 - vertical * vertical);

    return {
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius
    };
}


/* =========================================
   FIREWORK SHELL
========================================= */

function makeShell() {
    const types = [
        "peony",
        "peony",
        "chrysanthemum",
        "ring",
        "willow",
        "palm",
        "twoTone",
        "multi"
    ];

    const p1 = pickDifferent([]);
    const p2 = pickDifferent([p1]);
    const p3 = pickDifferent([p1, p2]);

    return {
        type: pick(types),
        p1,
        p2,
        p3,
        scale: rand(0.85, 1.2)
    };
}


/* =========================================
   ROCKET LAUNCH
========================================= */

function launchRocket(x, shell = null, options = {}) {
    if (fw.rockets.length >= fw.maxRockets) return;

    fw.rockets.push({
        x: x ?? rand(fw.w * 0.12, fw.w * 0.88),
        y: fw.h + 10,

        vx: rand(-0.3, 0.3),
        vy: -rand(fw.h * 0.017, fw.h * 0.023),

        targetY: options.targetY ?? rand(fw.h * 0.12, fw.h * 0.42),

        wobble: rand(0, Math.PI * 2),

        shell: shell || makeShell(),

        isTextRocket: false
    });
}


/* =========================================
   ROCKET TRAIL
========================================= */

function rocketTrail(r) {
    const p = PAL.gold;

    addSpark(
        r.x,
        r.y,
        rand(-0.2, 0.2),
        rand(0.7, 1.5),
        {
            hot: p.hot,
            core: p.core,
            mid: p.mid,
            tail: p.tail,

            decay: 0.045,
            drag: 0.88,
            gravity: 0.03,
            size: 2.5
        }
    );
}


/* =========================================
   TEXT ROCKET TRAIL (thick golden trail)
========================================= */

function textRocketTrail(r) {
    const p = PAL.gold;

    addSpark(
        r.x,
        r.y,
        rand(-0.2, 0.2),
        rand(0.8, 1.8),
        {
            hot: p.hot,
            core: p.core,
            mid: p.mid,
            tail: p.tail,

            decay: rand(0.03, 0.05),
            drag: 0.86,
            gravity: 0.03,
            size: 4
        }
    );

    for (let k = 0; k < 2; k++) {
        const side = Math.random() < 0.5 ? -1 : 1;

        addSpark(
            r.x + side * rand(3, 10),
            r.y + rand(0, 6),
            side * rand(0.6, 2.0),
            rand(0.6, 1.8),
            {
                hot: p.hot,
                core: p.core,
                mid: p.mid,
                tail: p.tail,

                decay: rand(0.05, 0.1),
                drag: 0.88,
                gravity: 0.03,
                size: 2.4,
                twinkle: true
            }
        );
    }
}


/* =========================================
   TEXT ROCKET BOOM (golden burst before the text)
========================================= */

function textRocketBoom(x, y) {
    const p = PAL.gold;
    const small = fw.w < 600;

    addGlow(x, y, fw.w * 0.12, p.mid);

    // quick burst
    for (let i = 0; i < 16; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = rand(5, 10);

        addSpark(x, y, Math.cos(a) * sp, Math.sin(a) * sp, {
            hot: p.hot,
            core: p.core,
            mid: p.mid,
            tail: p.tail,

            decay: rand(0.06, 0.1),
            drag: 0.86,
            gravity: 0.02,
            size: 3,
            force: true
        });
    }

    // golden ring
    const n = small ? 40 : 70;

    for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const sp = rand(4, 6.5);

        addSpark(x, y, Math.cos(a) * sp, Math.sin(a) * sp, {
            hot: p.hot,
            core: p.core,
            mid: p.mid,
            tail: p.tail,

            decay: rand(0.025, 0.04),
            drag: 0.9,
            gravity: 0.01,
            size: 2.6,
            twinkle: true,
            force: true
        });
    }
}


/* =========================================
   PISTIL
========================================= */

function pistil(x, y, speed, palette, count) {
    for (let i = 0; i < count; i++) {
        const p = spherePoint();

        const velocity = speed * rand(0.15, 0.35);

        addSpark(
            x,
            y,
            p.x * velocity,
            p.y * velocity,
            {
                hot: palette.hot,
                core: palette.core,
                mid: palette.mid,
                tail: palette.tail,

                decay: rand(0.012, 0.018),
                drag: 0.96,
                gravity: 0.04,
                size: 2
            }
        );
    }
}


/* =========================================
   FIREWORK EXPLOSION
========================================= */

function explode(x, y, shell) {
    const small = fw.w < 600;

    const base = Math.min(fw.w, fw.h) *
        0.008 * shell.scale;

    const burst = base * 1.5;

    const count = small ? 90 : 145;

    const p1 = shell.p1;
    const p2 = shell.p2;
    const p3 = shell.p3;

    // Subtle colored glow
    addGlow(x, y, base * 15, p1.mid);

    if (shell.type === "willow") {
        for (let i = 0; i < count; i++) {
            const p = spherePoint();

            const speed = base * rand(0.7, 1);

            addSpark(
                x, y,
                p.x * speed,
                p.y * speed,
                {
                    hot: p1.hot,
                    core: p1.core,
                    mid: p1.mid,
                    tail: p1.tail,

                    decay: rand(0.005, 0.008),
                    drag: 0.986,
                    gravity: 0.08,
                    size: 2.3,
                    twinkle: true
                }
            );
        }

        return;
    }

    if (shell.type === "ring") {
        const n = small ? 65 : 100;

        const squash = rand(0.65, 1);

        for (let i = 0; i < n; i++) {
            const angle = Math.PI * 2 * i / n;

            addSpark(
                x, y,
                Math.cos(angle) * burst,
                Math.sin(angle) * burst * squash,
                {
                    hot: p1.hot,
                    core: p1.core,
                    mid: p1.mid,
                    tail: p1.tail,

                    decay: rand(0.009, 0.013),
                    drag: 0.965,
                    gravity: 0.035,
                    size: 2.8
                }
            );
        }

        pistil(x, y, burst, p2, small ? 12 : 20);

        return;
    }

    if (shell.type === "palm") {
        const arms = small ? 7 : 9;
        const steps = small ? 9 : 13;

        const offset = rand(0, Math.PI * 2);

        for (let k = 0; k < arms; k++) {
            const angle = offset + k / arms * Math.PI * 2;

            for (let i = 0; i < steps; i++) {
                const speed = base *
                    (0.35 + 0.75 * i / steps);

                addSpark(
                    x, y,
                    Math.cos(angle) * speed,
                    Math.sin(angle) * speed,
                    {
                        hot: p1.hot,
                        core: p1.core,
                        mid: p1.mid,
                        tail: p1.tail,

                        decay: 0.008,
                        drag: 0.975,
                        gravity: 0.055,
                        size: 3
                    }
                );
            }
        }

        pistil(x, y, burst, p2, 15);

        return;
    }

    if (shell.type === "twoTone") {
        for (let i = 0; i < count * 2; i++) {
            const p = spherePoint();

            const inner = i < count;
            const palette = inner ? p2 : p1;

            const speed = burst * (inner ? 0.48 : 1);

            addSpark(
                x, y,
                p.x * speed,
                p.y * speed,
                {
                    hot: palette.hot,
                    core: palette.core,
                    mid: palette.mid,
                    tail: palette.tail,

                    decay: 0.012,
                    drag: 0.96,
                    gravity: 0.035,
                    size: 2.8
                }
            );
        }

        return;
    }

    if (shell.type === "multi") {
        const palettes = [p1, p2, p3];

        for (let i = 0; i < count; i++) {
            const p = spherePoint();
            const palette = pick(palettes);

            const speed = burst * rand(0.9, 1.05);

            addSpark(
                x, y,
                p.x * speed,
                p.y * speed,
                {
                    hot: palette.hot,
                    core: palette.core,
                    mid: palette.mid,
                    tail: palette.tail,

                    decay: 0.013,
                    drag: 0.96,
                    gravity: 0.035,
                    size: 2.8,
                    twinkle: true
                }
            );
        }

        return;
    }

    // Peony and chrysanthemum
    for (let i = 0; i < count; i++) {
        const p = spherePoint();

        const speed = shell.type === "chrysanthemum"
            ? base * 1.2
            : burst * rand(0.9, 1.05);

        addSpark(
            x, y,
            p.x * speed,
            p.y * speed,
            {
                hot: p1.hot,
                core: p1.core,
                mid: p1.mid,
                tail: p1.tail,

                decay: rand(0.009, 0.014),
                drag: 0.965,
                gravity: 0.035,
                size: 2.8,
                twinkle: true
            }
        );
    }

    pistil(x, y, burst, p2, small ? 12 : 20);
}


/* =========================================
   TEXT EXPLOSION
========================================= */

function explodeText() {
    const narrow = fw.w < 600;

    const lines = narrow
        ? ["HAPPY NEW YEAR", "2027"]
        : ["HAPPY NEW YEAR 2027"];

    const fontSize = narrow
        ? Math.min(fw.w * 0.095, fw.h * 0.08)
        : Math.min(fw.w * 0.08, fw.h * 0.15, 140);

    const lineHeight = fontSize * 1.25;
    const padding = fontSize * 0.2;

    const blockHeight = lines.length * lineHeight + padding * 2;

    const centerX = fw.w / 2;
    const centerY = fw.h * 0.45;

    const canvas = document.createElement("canvas");

    canvas.width = Math.floor(fw.w);
    canvas.height = Math.ceil(blockHeight);

    const ctx = canvas.getContext("2d");

    ctx.font = `bold ${fontSize}px "Cormorant Garamond", Georgia, serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#FFC52E";

    lines.forEach((line, i) => {
        ctx.fillText(
            line,
            canvas.width / 2,
            padding + lineHeight * (i + 0.5)
        );
    });

    const pixels = ctx.getImageData(
        0, 0,
        canvas.width,
        canvas.height
    ).data;

    const points = [];

    const step = Math.max(5, Math.round(fontSize / 11));

    for (let y = 0; y < canvas.height; y += step) {
        for (let x = 0; x < canvas.width; x += step) {
            const index = (y * canvas.width + x) * 4;

            if (pixels[index + 3] > 128) {
                points.push({
                    x,
                    y: centerY - blockHeight / 2 + y
                });
            }
        }
    }

    const interval = Math.max(
        1,
        Math.ceil(points.length / 650)
    );

    const colors = [
        PAL.gold,
        PAL.gold,
        PAL.orange,
        PAL.red
    ];

    for (let i = 0; i < points.length; i += interval) {
        const point = points[i];
        const palette = pick(colors);

        const drag = 0.93;
        const factor = (1 - drag) / drag;

        addSpark(
            centerX,
            centerY,
            (point.x - centerX) * factor,
            (point.y - centerY) * factor,
            {
                hot: palette.hot,
                core: palette.core,
                mid: palette.mid,
                tail: palette.tail,

                decay: rand(0.006, 0.009),
                drag,
                gravity: 0.005,
                size: 2.3,

                // make sure the wish text is never cut off by the spark limit
                force: true
            }
        );
    }

    addGlow(centerX, centerY, fw.w * 0.12, PAL.gold.mid);

    if (typeof window.onFireworksTextShown === "function") {
        window.onFireworksTextShown();
    }
}


/* =========================================
   OPENING SHOW
========================================= */

function runOpeningShow() {
    const centerX = fw.w / 2;

    // Golden opening effect
    addGlow(centerX, fw.h, fw.w * 0.08, PAL.gold.mid);

    for (let i = 0; i < 30; i++) {
        const angle = rand(-Math.PI * 0.95, -Math.PI * 0.05);
        const speed = rand(3, 8);

        addSpark(
            centerX,
            fw.h,
            Math.cos(angle) * speed,
            Math.sin(angle) * speed,
            {
                hot: PAL.gold.hot,
                core: PAL.gold.core,
                mid: PAL.gold.mid,
                tail: PAL.gold.tail,

                decay: rand(0.035, 0.055),
                drag: 0.91,
                gravity: 0.12,
                size: 2.5
            }
        );
    }

    // Golden TEXT rocket - launches right now, together with the fireworks.
    // When it reaches the top it breaks and the HAPPY NEW YEAR 2027 text appears.
    fw.rockets.push({
        x: centerX,
        y: fw.h + 20,

        vx: 0,
        vy: -fw.h * 0.04,

        targetY: fw.h * 0.42,

        wobble: 0,

        shell: null,

        isTextRocket: true
    });

    const count = fw.w < 600 ? 12 : 20;

    for (let i = 0; i < count; i++) {
        const timer = setTimeout(() => {
            if (!fw.running) return;

            const side = i % 2 === 0 ? -1 : 1;

            const fraction =
                (Math.floor(i / 2) + 1) /
                (Math.ceil(count / 2) + 1);

            const x = centerX +
                side * fw.w * (0.12 + fraction * 0.35);

            launchRocket(
                x,
                makeShell()
            );

        }, i * 90);

        fw.openingTimers.push(timer);
    }

    const timer = setTimeout(() => {
        if (!fw.running) return;

        fw.openingPhase = false;
        fw.lastVolley = performance.now();
        fw.nextLaunch = performance.now();

    }, 1600);

    fw.openingTimers.push(timer);
}


/* =========================================
   DRAW ROCKETS
========================================= */

function drawRockets(dt) {
    const ctx = fw.ctx;

    for (let i = fw.rockets.length - 1; i >= 0; i--) {
        const r = fw.rockets[i];

        r.x += r.vx * dt;
        r.y += r.vy * dt;

        r.vy *= Math.pow(0.992, dt);

        /* ---------- GOLDEN TEXT ROCKET ---------- */

        if (r.isTextRocket) {
            textRocketTrail(r);

            // pulsing golden halo
            const pulse = 1 + Math.sin(performance.now() * 0.02) * 0.3;
            const haloR = 22 * pulse;

            ctx.globalAlpha = 0.9;
            ctx.drawImage(
                getGlowSprite(PAL.gold.mid),
                r.x - haloR,
                r.y - haloR,
                haloR * 2,
                haloR * 2
            );

            // bright golden core
            ctx.globalAlpha = 1;
            ctx.fillStyle = PAL.gold.hot;

            ctx.beginPath();
            ctx.arc(r.x, r.y, 4.5, 0, Math.PI * 2);
            ctx.fill();

            // golden star cross
            ctx.strokeStyle = PAL.gold.core;
            ctx.lineWidth = 2;

            ctx.beginPath();
            ctx.moveTo(r.x - 13, r.y);
            ctx.lineTo(r.x + 13, r.y);
            ctx.moveTo(r.x, r.y - 13);
            ctx.lineTo(r.x, r.y + 13);
            ctx.stroke();

            ctx.lineWidth = 1.2;
            ctx.strokeStyle = PAL.gold.mid;

            ctx.beginPath();
            ctx.moveTo(r.x - 8, r.y - 8);
            ctx.lineTo(r.x + 8, r.y + 8);
            ctx.moveTo(r.x - 8, r.y + 8);
            ctx.lineTo(r.x + 8, r.y - 8);
            ctx.stroke();

            // reached the top: boom, then the wish text
            if (r.y <= r.targetY || r.vy > -1.5) {
                fw.rockets.splice(i, 1);

                const bx = r.x;
                const by = r.y;

                const timer = setTimeout(() => {
                    if (!fw.running) return;

                    textRocketBoom(bx, by);
                    explodeText();

                }, TEXT_ROCKET_PAUSE_MS);

                fw.openingTimers.push(timer);
            }

            continue;
        }

        /* ---------- NORMAL ROCKETS ---------- */

        r.x += Math.sin(r.y * 0.05 + r.wobble) * 0.3 * dt;

        rocketTrail(r);

        // Colored rocket head
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = PAL.gold.core;

        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.4, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = 1;

        if (r.y <= r.targetY || r.vy > -1.5) {
            explode(r.x, r.y, r.shell);

            fw.rockets.splice(i, 1);
        }
    }

    ctx.globalAlpha = 1;
}


/* =========================================
   DRAW GLOWS
========================================= */

function drawGlows(dt) {
    const ctx = fw.ctx;

    for (let i = fw.glows.length - 1; i >= 0; i--) {
        const glow = fw.glows[i];

        const radius = glow.radius;

        ctx.globalCompositeOperation = "lighter";

        ctx.globalAlpha = 0.18 * glow.life;

        ctx.drawImage(
            getGlowSprite(glow.color),
            glow.x - radius,
            glow.y - radius,
            radius * 2,
            radius * 2
        );

        glow.life -= 0.045 * dt;

        if (glow.life <= 0) {
            fw.glows.splice(i, 1);
        }
    }

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
}


/* =========================================
   DRAW SPARKS
========================================= */

function drawSparks(now, dt) {
    const ctx = fw.ctx;

    // Update particle movement
    for (let i = fw.sparks.length - 1; i >= 0; i--) {
        const s = fw.sparks[i];

        s.px = s.x;
        s.py = s.y;

        s.vx *= Math.pow(s.drag, dt);
        s.vy = s.vy * Math.pow(s.drag, dt) + s.gravity * dt;

        s.x += s.vx * dt;
        s.y += s.vy * dt;

        s.life -= s.decay * dt;

        if (s.life <= 0) {
            fw.sparks.splice(i, 1);
            continue;
        }

        // Color transitions
        const t = s.life;

        if (t > 0.92) {
            s.color = lerpHex(
                s.hot,
                s.core,
                (1 - t) / 0.08
            );
        } else if (t > 0.60) {
            s.color = lerpHex(
                s.core,
                s.mid,
                (0.92 - t) / 0.32
            );
        } else if (t > 0.25) {
            s.color = lerpHex(
                s.mid,
                s.tail,
                (0.60 - t) / 0.35
            );
        } else {
            s.color = s.tail;
        }
    }

    // Draw colored trails
    ctx.globalCompositeOperation = "lighter";

    for (let i = 0; i < fw.sparks.length; i++) {
        const s = fw.sparks[i];

        let alpha = Math.min(1, s.life * 1.5);

        if (s.twinkle && s.life < 0.5) {
            alpha *= 0.7 + 0.3 *
                Math.sin(now * 0.008 + s.phase);
        }

        ctx.globalAlpha = alpha * 0.75;

        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.size;

        ctx.beginPath();
        ctx.moveTo(s.px, s.py);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();

        // Small colored particle
        ctx.globalAlpha = alpha;

        ctx.fillStyle = s.color;

        ctx.beginPath();
        ctx.arc(
            s.x,
            s.y,
            s.size * 0.7,
            0,
            Math.PI * 2
        );
        ctx.fill();
    }

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
}


/* =========================================
   MAIN ANIMATION LOOP
========================================= */

function animateFireworks(now) {
    if (!fw.running) return;

    const ctx = fw.ctx;

    let dt = (now - fw.lastTime) / 16.67;

    if (!(dt > 0)) dt = 1;

    dt = Math.min(dt, 2.5);

    fw.lastTime = now;

    // Fade previous frame
    ctx.globalCompositeOperation = "destination-out";
    ctx.globalAlpha = 1;

    ctx.fillStyle = `rgba(0,0,0,${Math.min(0.35, 0.13 * dt)})`;

    ctx.fillRect(0, 0, fw.w, fw.h);

    ctx.globalCompositeOperation = "source-over";

    // Launch fireworks
    if (!fw.openingPhase) {
        if (now >= fw.nextLaunch) {
            launchRocket();

            fw.nextLaunch = now + rand(90, 160);
        }

        // Group celebration
        if (now - fw.lastVolley > 2200) {
            fw.lastVolley = now;

            const count = fw.w < 600 ? 6 : 10;

            for (let i = 0; i < count; i++) {
                const x = fw.w *
                    (0.12 + i / Math.max(1, count - 1) * 0.76);

                launchRocket(x);
            }
        }
    }

    drawRockets(dt);
    drawGlows(dt);
    drawSparks(now, dt);

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";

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

    fw.openingTimers = [];

    fw.openingPhase = true;

    fw.ctx.clearRect(0, 0, fw.w, fw.h);

    window.addEventListener("resize", resizeFireworks);

    fw.running = true;

    fw.lastTime = performance.now();

    runOpeningShow();

    fw.frame = requestAnimationFrame(animateFireworks);
}


/* =========================================
   STOP FIREWORKS
========================================= */

function stopFireworks() {
    fw.running = false;

    if (fw.openingTimers.length) {
        fw.openingTimers.forEach(clearTimeout);
        fw.openingTimers = [];
    }

    if (fw.frame !== null) {
        cancelAnimationFrame(fw.frame);
        fw.frame = null;
    }

    window.removeEventListener("resize", resizeFireworks);

    fw.rockets = [];
    fw.sparks = [];
    fw.glows = [];

    fw.openingPhase = true;

    if (fw.ctx && fw.canvas) {
        fw.ctx.clearRect(0, 0, fw.w, fw.h);
    }
}
