// =====================================
// PREMIUM CLASSIC LUDO
// =====================================

const $ = id => document.getElementById(id);

const colors = {
    red: "#e50909",
    blue: "#397ff5",
    yellow: "#f5c400",
    green: "#49ce00"
};

const order = [
    "red",
    "blue",
    "yellow",
    "green"
];

// MAIN LUDO PATH

const path = [
    [6,1],[6,2],[6,3],[6,4],[6,5],
    [5,6],[4,6],[3,6],[2,6],[1,6],
    [0,6],[0,7],[0,8],

    [1,8],[2,8],[3,8],[4,8],[5,8],
    [6,9],[6,10],[6,11],[6,12],[6,13],
    [6,14],[7,14],[8,14],

    [8,13],[8,12],[8,11],[8,10],[8,9],
    [9,8],[10,8],[11,8],[12,8],[13,8],
    [14,8],[14,7],[14,6],

    [13,6],[12,6],[11,6],[10,6],[9,6],
    [8,5],[8,4],[8,3],[8,2],[8,1],
    [8,0],[7,0],[6,0]
];

// SAFE ZONES

const safe = new Set([
    0, 8, 13, 21, 26, 34, 39, 47
]);

const wait = ms => new Promise(resolve => {

    const id = game;
    let remaining = ms;
    let lastTime = performance.now();

    function checkTime() {

        if (id !== game) {
            resolve();
            return;
        }

        const now = performance.now();

        if (!gamePaused) {
            remaining -= now - lastTime;
        }

        lastTime = now;

        if (remaining <= 0) {
            resolve();
        } else {
            setTimeout(checkTime, 16);
        }
    }

    checkTime();
});
let mode;
let players;
let turn;
let value;
let tokens;
let cells;
let phase;
let game = 0;
let rankings = [];

// =====================================
// SOUND SYSTEM
// =====================================

let audio;
let master;
let sound = true;

try {
    sound = localStorage.getItem("ludoSound") !== "off";
} catch {}

function unlock() {

    if (!sound || gamePaused) return;

    try {

        if (!audio) {

            audio = new (
                window.AudioContext ||
                window.webkitAudioContext
            )();

            master = audio.createGain();

            master.gain.value = 0.65;

            master.connect(audio.destination);
        }

        if (audio.state === "suspended") {

            audio.resume().catch(() => {});
        }

    } catch {}
}

document.addEventListener("pointerdown", unlock);
document.addEventListener("keydown", unlock);

// SOUND GENERATOR

function tone(
    hz,
    len,
    delay = 0,
    end = hz,
    type = "sine",
    vol = 0.18
) {

    if (!sound || !master) return;

    const t = audio.currentTime + delay;

    const gain = audio.createGain();

    let src;

    if (type === "noise") {

        src = audio.createBufferSource();

        src.buffer = audio.createBuffer(
            1,
            Math.ceil(audio.sampleRate * len),
            audio.sampleRate
        );

        const data = src.buffer.getChannelData(0);

        for (let i = 0; i < data.length; i++) {

            data[i] = Math.random() * 2 - 1;
        }

        const filter = audio.createBiquadFilter();

        filter.type = "bandpass";

        filter.frequency.value = hz;

        filter.Q.value = 1.5;

        src.connect(filter).connect(gain);

    } else {

        src = audio.createOscillator();

        src.type = type;

        src.frequency.setValueAtTime(hz, t);

        src.frequency.exponentialRampToValueAtTime(
            end,
            t + len
        );

        src.connect(gain);
    }

    gain.gain.setValueAtTime(0.0001, t);

    gain.gain.exponentialRampToValueAtTime(
        vol,
        t + 0.005
    );

    gain.gain.exponentialRampToValueAtTime(
        0.0001,
        t + len
    );

    gain.connect(master);

    src.start(t);

    src.stop(t + len + 0.01);
}

// MUSICAL SOUND

function tune(notes, gap = 0.1) {

    notes.forEach((n, i) => {

        tone(n, 0.32, i * gap);
    });
}

// DICE SOUND

function rattle() {

    [
        0, 0.05, 0.11, 0.18,
        0.26, 0.35, 0.46, 0.58,
        0.72, 0.89, 0.97

    ].forEach(t => {

        tone(
            1200 + Math.random() * 1800,
            0.075,
            t,
            150,
            "noise",
            0.32
        );

        tone(
            300 + Math.random() * 300,
            0.055,
            t,
            150,
            "triangle",
            0.12
        );
    });
}

// SOUND ON OFF BUTTON

function soundButton() {

    if ($("soundButton")) return;

    const panel =
        document.querySelector(".single-dice-panel");

    panel.style.position = "relative";

    panel.style.width = "100%";

    const b = document.createElement("button");

    b.id = "soundButton";

    b.style.cssText = `
        position: absolute;
        right: 14px;
        top: 50%;
        transform: translateY(-50%);
        width: 44px;
        height: 44px;
        min-width: 0;
        padding: 0;
        border-radius: 50%;
        background: #352852;
        border: 1px solid #ffffff44;
        font-size: 22px;
        pointer-events: auto;
    `;

    function show() {

        b.textContent = sound ? "🔊" : "🔇";

        b.setAttribute(
            "aria-label",
            sound ? "Mute" : "Enable sound"
        );
    }

    b.onclick = () => {

        sound = !sound;

        unlock();

        if (master) {

            master.gain.value =
                sound ? 0.65 : 0;
        }

        try {

            localStorage.setItem(
                "ludoSound",
                sound ? "on" : "off"
            );

        } catch {}

        show();

        tone(650, 0.09, 0, 850);
    };

    show();

    panel.appendChild(b);
}

// =====================================
// GAME MENU
// =====================================

function screen(id) {

    for (const name of [
        "menuScreen",
        "setupScreen",
        "gameScreen"
    ]) {

        $(name).classList.toggle(
            "hidden",
            name !== id
        );
    }
}

function selectMode(m) {

    unlock();

    tone(650, 0.09, 0, 850);

    mode = m;

    const bot = m === "computer";

    $("setupTitle").textContent =
        bot
        ? "🤖 Play with Computer"
        : "👥 Local Multiplayer";

    $("playerCount").innerHTML =
        bot
        ? `<option value="2">
            1 Player + Computer
           </option>`
        : [2, 3, 4].map(n =>
            `<option value="${n}">
                ${n} Players
             </option>`
        ).join("");

    screen("setupScreen");
}

function goHome() {
    $("rankCelebration")?.remove();

    game++;

    phase = "off";

    screen("menuScreen");
}

// START GAME

function startGame() {
$("rankCelebration")?.remove();
    game++;

    unlock();

    tone(650, 0.09, 0, 850);

    const n =
        mode === "computer"
        ? 2
        : Number($("playerCount").value);

    players =
        n === 2
        ? ["red", "yellow"]
        : order.slice(0, n);

    turn = 0;

    tokens = [];
    rankings = [];

    screen("gameScreen");

    createLudoBoard();

    soundButton();

    $("dice").style.transition = "none";

    $("dice").style.transform =
        "rotateX(-25deg) rotateY(30deg)";

    ready();
}

// =====================================
// HOME LANES
// =====================================

function lane(color, k) {

    return {

        red: [7, k],

        blue: [k, 7],

        yellow: [7, 14 - k],

        green: [14 - k, 7]

    }[color];
}

function cell([r, c]) {

    return cells[r * 15 + c];
}

// =====================================
// NEW CLASSIC LUDO BOARD
// =====================================

function createLudoBoard() {

    const board = $("ludoBoard");

    board.replaceChildren();

    board.style.cssText = `
        position: relative;
        isolation: isolate;
        display: grid;
        grid-template:
            repeat(15,1fr) / repeat(15,1fr);
        gap: 0;
        background: white !important;
        border: 3px solid white !important;
        border-radius: 3px !important;
    `;

    // CREATE 225 CELLS

    cells = Array.from(
        { length: 225 },
        () => {

            const el =
                document.createElement("div");

            el.className = "ludo-cell";

            el.style.cssText = `
                position: relative;
                background: white;
                border: 0;
                box-shadow:
                    inset 0 0 0 .5px #333;
                overflow: visible;
            `;

            board.appendChild(el);

            return el;
        }
    );

    // DESIGN LAYER

    function layer(r, c, size, bg) {

        const el =
            document.createElement("div");

        el.style.cssText = `
            position: absolute;
            pointer-events: none;
            z-index: 1;
            box-sizing: border-box;
            border: 1px solid #333;
        `;

        Object.assign(el.style, {

            left: c + "%",

            top: r + "%",

            width: size + "%",

            height: size + "%",

            background: bg
        });

        board.appendChild(el);

        return el;
    }

    // FOUR COLOURED HOUSES

    order.forEach((color, p) => {

        const [r, c] = [

            [0, 0],

            [0, 9],

            [9, 9],

            [9, 0]

        ][p];

        const ink = colors[color];

        const house = layer(

            r ? 60 : 0,

            c ? 60 : 0,

            40,

            ink
        );

        // LARGE WHITE CIRCLE

        const disk =
            document.createElement("div");

        disk.style.cssText = `
            position: absolute;
            inset: 8.333%;
            background: white;
            border-radius: 50%;
            box-shadow:
                0 2px 5px #0002;
        `;

        house.appendChild(disk);
        disk.id = "house-" + color;

        // FOUR TOKEN CIRCLES

        for (let i = 0; i < 4; i++) {

            const right = i % 2;

            const bottom = i >= 2;

            const spot =
                document.createElement("span");

            spot.style.cssText = `
                position: absolute;
                width: 25%;
                height: 25%;
                transform: translate(-50%, -50%);
                border-radius: 50%;
                pointer-events: none;
            `;

            Object.assign(spot.style, {

                left: right ? "70%" : "30%",

                top: bottom ? "70%" : "30%",

                background: ink + "18",

                border:
                    "1px solid " + ink + "88"
            });

            disk.appendChild(spot);

            if (!players.includes(color)) {

                continue;
            }

            // PREMIUM 3D TOKENS

            const home = cell([

                r + (bottom ? 4 : 1),

                c + (right ? 4 : 1)
            ]);

            home.style.border = "none";

            const el =
                document.createElement("div");

            el.className =
                "ludo-token " + color;

            el.style.pointerEvents = "auto";

            const offset =
                (right ? -80 : 80) + "% " +
                (bottom ? -50 : 50) + "%";

            const t = {

                color,

                el,

                home,

                offset,

                pos: -1,

                start: p * 13
            };

            el.onclick = () => {

                if (!isBot()) {

                    move(t);
                }
            };

            home.appendChild(el);

            tokens.push(t);
        }

        // COLOURED HOME LANES

        for (let k = 1; k <= 5; k++) {

            cell(lane(color, k))
                .style.background = ink;
        }

        // EIGHT SAFE ZONE STARS

        for (const d of [0, 8]) {

            const star =
                cell(path[p * 13 + d]);

            star.textContent = "★";

            star.style.background =
                d ? "white" : ink;

            star.style.color =
                d ? ink : "white";

            star.style.fontSize =
                "clamp(10px,2.6vw,23px)";
        }
    });

    // =====================================
    // FOUR TRIANGLE CENTRE
    // =====================================

    const center = layer(
        40,
        40,
        20,
        `conic-gradient(
            from 315deg,
            #397ff5 0 25%,
            #f5c400 25% 50%,
            #49ce00 50% 75%,
            #e50909 75% 100%
        )`
    );

    center.style.overflow = "hidden";

    // CENTRE DIAGONAL LINES

    for (const angle of [45, -45]) {

        const line =
            document.createElement("span");

        line.style.cssText = `
            position: absolute;
            left: 50%;
            top: 50%;
            width: 142%;
            height: 1px;
            background: #333;
            transform:
                translate(-50%, -50%)
                rotate(${angle}deg);
        `;

        center.appendChild(line);
    }

    arrange();
}

// =====================================
// MULTIPLE TOKEN POSITIONING
// =====================================

function arrange() {

    const groups = new Map();

    for (const t of tokens) {

        if (t.pos < 0) {

            t.el.style.translate = t.offset;

            t.el.style.scale = "1";

            continue;
        }

        const square = t.el.parentElement;

        if (!groups.has(square)) {

            groups.set(square, []);
        }

        groups.get(square).push(t);
    }

    for (const group of groups.values()) {

        const n =
            Math.ceil(Math.sqrt(group.length));

        const rows =
            Math.ceil(group.length / n);

        group.forEach((t, i) => {

            const row = Math.floor(i / n);

            const count = Math.min(
                n,
                group.length - row * n
            );

            const x =
                (i % n - (count - 1) / 2)
                * 150 / n;

            const y =
                (row - (rows - 1) / 2)
                * 95 / rows;

            t.el.style.translate =
                x + "% " + y + "%";

            t.el.style.scale =
                String(n === 1 ? 1 : 0.95 / n);
        });
    }
}

// =====================================
// TOKEN POSITION AND SAFE ZONES
// =====================================

function indexOfToken(t, pos = t.pos) {

    return pos < 0 || pos > 50
        ? -1
        : (t.start + pos) % 52;
}

function enemies(t, pos) {

    const idx = indexOfToken(t, pos);

    if (idx < 0 || safe.has(idx)) {

        return [];
    }

    return tokens.filter(e =>

        e.color !== t.color &&

        indexOfToken(e) === idx
    );
}

// COMPUTER PLAYER

function isBot() {

    return (
        mode === "computer" &&
        players[turn] === "yellow"
    );
}

// =====================================
// CURRENT PLAYER TURN
// =====================================

function ready() {

    phase = "roll";

    const id = game;

    const scene =
        document.querySelector(".dice-scene");

    const currentColor = players[turn];

    // PREMIUM DICE COLOURS

    const diceThemes = {

        red: {
            light: "#ff4545",
            main: "#e50909",
            dark: "#a00000"
        },

        blue: {
            light: "#64a5ff",
            main: "#1675ff",
            dark: "#003caf"
        },

        yellow: {
            light: "#ffe75c",
            main: "#ffcc00",
            dark: "#d99500"
        },

        green: {
            light: "#77f753",
            main: "#35c900",
            dark: "#148000"
        }
    };

    const theme = diceThemes[currentColor];

    // CHANGE ALL SIX DICE FACES

    document.querySelectorAll(".dice-face")
        .forEach(face => {

            face.style.background = `
                linear-gradient(
                    145deg,
                    ${theme.light},
                    ${theme.main} 45%,
                    ${theme.dark}
                )
            `;

            face.style.border =
                `1px solid ${theme.dark}`;

            face.style.boxShadow = `
                inset 2px 2px 6px #ffffff44,
                inset -3px -3px 8px #0002
            `;
        });

    // MATCHING DICE GLOW

    scene.style.filter =
        `drop-shadow(0 0 12px ${theme.main})`;

    scene.style.transition =
        "filter 0.4s ease";

    scene.style.pointerEvents =
        isBot() ? "none" : "auto";

    // COMPUTER AUTOMATIC TURN

    if (isBot()) {

        gameDelay(() => {

            if (game === id) {

                rollDice(true);
            }

        }, 900);
    }
}

// CHANGE TURN

function next(extra) {

    if (rankings.length >= players.length) {
        return;
    }

    if (!extra || rankings.includes(players[turn])) {

        do {

            turn = (turn + 1) % players.length;

        } while (
            rankings.includes(players[turn])
        );
    }

    ready();
}

// VALID MOVEMENT

function legal(t) {

    return (

        t.color === players[turn] &&

        (
            t.pos < 0
            ? value === 6
            : t.pos + value <= 56
        )
    );
}

// =====================================
// COMPUTER STRATEGY
// =====================================

function score(t) {

    const pos =
        t.pos < 0 ? 0 : t.pos + value;

    return (

        (pos === 56 ? 100 : 0) +

        (t.pos < 0 ? 35 : 0) +

        (pos > 50 ? 25 : 0) +

        (
            safe.has(indexOfToken(t, pos))
            ? 20 : 0
        ) +

        (
            enemies(t, pos).length
            ? 80 : 0
        ) +

        pos * 0.3 +

        Math.random() * 5
    );
}

// =====================================
// REALISTIC 3D DICE
// =====================================

async function rollDice(bot = false) {

    if (
        phase !== "roll" ||
        isBot() !== bot
    ) return;

    const id = game;

    phase = "rolling";

    value =
        1 + Math.floor(Math.random() * 6);

    // DICE SOUND

    rattle();

    const dice = $("dice");

    const [x, y] = [

        [0, 0],

        [0, -90],

        [-90, 0],

        [90, 0],

        [0, 90],

        [0, 180]

    ][value - 1];

    dice.style.transition = "none";

    dice.style.transform =
        "rotateX(-20deg) rotateY(25deg)";

    void dice.offsetWidth;

    dice.style.transition =
        "transform 1s cubic-bezier(.15,.65,.25,1)";

    dice.style.transform =
        `rotateX(${720 + x}deg)
         rotateY(${720 + y}deg)`;

    await wait(1000);

    if (id !== game) return;

    // SIX SOUND

    if (value === 6) {

        tune([523, 659, 784, 1047]);
    }

    const options = tokens.filter(legal);

    // NO POSSIBLE MOVE

    if (!options.length) {

        await wait(600);

        if (id === game) {

            next(false);
        }

        return;
    }

    phase = "pick";

    // HIGHLIGHT TOKENS

    options.forEach(t => {

        t.el.classList.add("can-move");
    });

    // COMPUTER AUTOMATIC MOVEMENT

    if (bot) {

        await wait(650);

        if (id === game) {

            const ranked = options.map(t => ({

                t,

                s: score(t)
            }));

            ranked.sort((a, b) => b.s - a.s);

            await move(ranked[0].t);
        }
    }
}

// =====================================
// TOKEN MOVEMENT
// =====================================

async function move(t) {

    if (
        phase !== "pick" ||
        !legal(t)
    ) return;

    const id = game;

    phase = "moving";

    tokens.forEach(p => {

        p.el.classList.remove("can-move");
    });

    const release = t.pos < 0;

    const steps = release ? 1 : value;

    // STEP BY STEP MOVEMENT

    for (let i = 0; i < steps; i++) {

        t.pos++;

        const dest =
            t.pos > 50
            ? lane(t.color, t.pos - 50)
            : path[indexOfToken(t)];

        cell(dest).appendChild(t.el);

        arrange();

        // RELEASE SOUND

        if (release) {

            tone(280, 0.2, 0, 850);

            tone(850, 0.18, 0.12, 1150);

        } else {

            // WALKING SOUND

            tone(
                650, 0.075,
                0, 260, "triangle"
            );

            tone(
                2200, 0.032,
                0, 260, "noise", 0.11
            );
        }

        // TOKEN JUMP ANIMATION

        t.el.animate(
            [
                {
                    transform: "translateY(0)"
                },

                {
                    transform:
                        "translateY(-35%) scale(1.08)"
                },

                {
                    transform: "translateY(0)"
                }
            ],
            160
        );

        await wait(release ? 250 : 180);

        if (id !== game) return;
    }

    // =====================================
    // TOKEN CUTTING
    // =====================================

    const caught = enemies(t, t.pos);

    for (const e of caught) {

        e.pos = -1;

        e.home.appendChild(e.el);

        e.el.animate(
            [
                {
                    opacity: 0,
                    transform: "scale(.3)"
                },

                {
                    opacity: 1,
                    transform: "scale(1)"
                }
            ],
            400
        );
    }

    arrange();

    // CUTTING SOUND

    if (caught.length) {

        tone(
            1300, 0.15,
            0, 100, "noise", 0.35
        );

        tone(
            700, 0.25,
            0, 100, "triangle"
        );

        tone(
            350, 0.22,
            0.12, 70, "triangle"
        );

        tone(
            130, 0.25,
            0.24, 50
        );
    }

    // =====================================
    // WINNING SYSTEM
    // =====================================

 // NEW RANKING SYSTEM

if (
    tokens
        .filter(p => p.color === t.color)
        .every(p => p.pos === 56)
) {

    await finishPlayer(t.color);

    return;
}

    // TOKEN FINISH SOUND

    if (t.pos === 56) {

        tune([
            523, 659, 784, 1047, 1319
        ]);
    }

    // EXTRA TURN

    next(
        value === 6 ||
        caught.length > 0 ||
        t.pos === 56
    );
}
// =====================================
// PREMIUM PAUSE MENU
// =====================================

let gamePaused = false;
let pausedAnimations = [];

// PAUSE GAME

function pauseGame() {

    if (gamePaused || phase === "off") return;

    gamePaused = true;

    $("pauseOverlay").classList.remove("hidden");

    $("gameScreen").inert = true;

    pausedAnimations = $("gameScreen")
        .getAnimations({ subtree: true })
        .filter(animation =>
            animation.playState === "running"
        );

    pausedAnimations.forEach(animation => {
        animation.pause();
    });

    if (audio && audio.state === "running") {
        audio.suspend().catch(() => {});
    }

    updateSoundMenu();
}

// RESUME GAME

function resumeGame() {

    gamePaused = false;

    $("pauseOverlay").classList.add("hidden");

    $("gameScreen").inert = false;

    pausedAnimations.forEach(animation => {
        animation.play();
    });

    pausedAnimations = [];

    unlock();
}

// RESTART GAME

function restartGame() {

    const confirmRestart = confirm(
        "Do you want to restart the game?"
    );

    if (!confirmRestart) return;

    resumeGame();

    startGame();
}

// EXIT TO MAIN MENU

function exitToMenu() {

    const confirmExit = confirm(
        "Do you want to exit the game?"
    );

    if (!confirmExit) return;

    resumeGame();

    goHome();
}

// SOUND CONTROL

function toggleMenuSound() {

    const button = $("soundButton");

    if (button) {
        button.click();
    }

    updateSoundMenu();
}

function updateSoundMenu() {

    $("menuSoundButton").textContent =
        sound
        ? "🔊 Sound ON"
        : "🔇 Sound OFF";
}

// PAUSABLE GAME TIMER

function gameDelay(callback, milliseconds) {

    wait(milliseconds).then(callback);
}
// =====================================
// PREMIUM WINNING SCREEN
// =====================================

// PREMIUM FINAL RESULT SCREEN

function showWinner(color) {

    phase = "won";

    const overlay = $("winnerOverlay");

    const box =
        document.querySelector(".winner-box");

    $("gameScreen").inert = true;

    const playerNames = {
        red: "Red Player",
        blue: "Blue Player",
        green: "Green Player",
        yellow: "Yellow Player"
    };

    const rankIcons = [
    "🏆",
    "🥈",
    "🥉",
    "🎖️"
];

    const rankNames = [
        "1st",
        "2nd",
        "3rd",
        "4th"
    ];

    let resultHTML = "";

    rankings.forEach((player, index) => {

        let name = playerNames[player];

        if (mode === "computer") {

            name = player === "red"
                ? "You"
                : "Computer";
        }

        resultHTML += `

            <div class="result-row
                ${index === 0 ? "first-place" : ""}">

                <div class="result-medal">
                    ${rankIcons[index]}
                </div>

                <div class="result-player">

                    <span class="result-dot"
                        style="background:${colors[player]}">
                    </span>

                    ${name}

                </div>

                <div class="result-position">
                    ${rankNames[index]}
                </div>

            </div>
        `;
    });

    box.innerHTML = `

        <div class="result-trophy">🏆</div>

        <h2 class="result-title">
            MATCH RESULTS
        </h2>

        <p class="result-subtitle">
            Congratulations!
        </p>

        <div class="result-list">
            ${resultHTML}
        </div>

        <button class="play-again-btn"
                onclick="playAgain()">
            ↻ PLAY AGAIN
        </button>

        <button class="winner-home-btn"
                onclick="winnerHome()">
            🏠 MAIN MENU
        </button>
    `;

    overlay.classList.remove("hidden");

    createConfetti();

    tune(
        [
            523, 523, 659, 784,
            1047, 784, 1047, 1319,
            1568, 1319, 1568, 2093
        ],
        0.15
    );

    [523, 659, 784, 1047].forEach(n => {

        tone(n, 1, 1.85);
    });
}

// CONFETTI GENERATOR

function createConfetti() {

    const container = $("confettiContainer");

    container.innerHTML = "";

    const confettiColors = [
        "#ff4141",
        "#ffcc00",
        "#36e86b",
        "#4595ff",
        "#ff69cf",
        "#ffffff",
        "#ff8c32",
        "#a879ff"
    ];

    for (let i = 0; i < 130; i++) {

        const piece =
            document.createElement("div");

        piece.className = "confetti-piece";

        piece.style.left =
            Math.random() * 100 + "%";

        piece.style.background =
            confettiColors[
                Math.floor(
                    Math.random() * confettiColors.length
                )
            ];

        piece.style.width =
            5 + Math.random() * 7 + "px";

        piece.style.height =
            8 + Math.random() * 12 + "px";

        piece.style.animationDuration =
            2 + Math.random() * 3 + "s";

        piece.style.animationDelay =
            Math.random() * 2 + "s";

        piece.style.setProperty(
            "--drift",
            (Math.random() * 160 - 80) + "px"
        );

        piece.addEventListener(
            "animationend",
            () => piece.remove()
        );

        container.appendChild(piece);
    }
}

// PLAY AGAIN

function playAgain() {

    $("winnerOverlay").classList.add("hidden");

    $("confettiContainer").innerHTML = "";

    $("gameScreen").inert = false;

    gamePaused = false;

    startGame();
}

// BACK TO MAIN MENU

function winnerHome() {

    $("winnerOverlay").classList.add("hidden");

    $("confettiContainer").innerHTML = "";

    $("gameScreen").inert = false;

    gamePaused = false;

    goHome();
}
// =====================================
// PLAYER RANKING SYSTEM
// =====================================

async function finishPlayer(color) {

    if (rankings.includes(color)) return;

    const id = game;

    phase = "celebrating";

    rankings.push(color);

    const rank = rankings.length;

    // Remove finished tokens

    tokens
        .filter(t => t.color === color)
        .forEach(t => {

            t.el.style.display = "none";
        });

    // Show trophy in player's house

    showHouseTrophy(color, rank);

    // Celebration music

    tune(
        [
            523, 659, 784,
            1047, 1319, 1568,
            1047, 1568
        ],
        0.13
    );

    // Celebration animation

    showRankCelebration(color, rank);

    await wait(2800);

    if (id !== game) return;

    document.getElementById(
        "rankCelebration"
    )?.remove();

    // Remaining players

    const remaining = players.filter(
        p => !rankings.includes(p)
    );

    // Last player automatically gets last rank

    if (remaining.length === 1) {

        const lastPlayer = remaining[0];

        rankings.push(lastPlayer);

        tokens
            .filter(t => t.color === lastPlayer)
            .forEach(t => {

                t.el.style.display = "none";
            });

        showHouseTrophy(
            lastPlayer,
            rankings.length
        );

        phase = "won";

        await wait(2000);

        if (id !== game) return;

        showWinner(rankings[0]);

        return;
    }

    // Continue game

    next(false);
}

// =====================================
// TROPHY INSIDE PLAYER HOUSE
// =====================================

function showHouseTrophy(color, rank) {

    const house =
        document.getElementById("house-" + color);

    if (!house) return;

    const prizes = {

        1: {
            icon: "🏆",
            text: "1st",
            color: "#d99500"
        },

        2: {
            icon: "🥈",
            text: "2nd",
            color: "#788596"
        },

        3: {
            icon: "🥉",
            text: "3rd",
            color: "#b66a32"
        },

        4: {
            icon: "4",
            text: "4th",
            color: "#666666"
        }
    };

    const prize = prizes[rank];

    house.innerHTML = `
        <div class="house-rank">

            <div class="house-trophy">
                ${prize.icon}
            </div>

            <div class="house-position"
                 style="color:${prize.color}">
                ${prize.text}
            </div>

        </div>
    `;
}

// =====================================
// POSITION CELEBRATION
// =====================================

function showRankCelebration(color, rank) {

    document.getElementById(
        "rankCelebration"
    )?.remove();

    const box = document.createElement("div");

    box.id = "rankCelebration";

    const icons = ["🏆", "🥈", "🥉", "🎖️"];

    const positions = [
        "1st PLACE",
        "2nd PLACE",
        "3rd PLACE",
        "4th PLACE"
    ];

    box.innerHTML = `

        <div class="rank-card">

            <div class="rank-icon">
                ${icons[rank - 1]}
            </div>

            <h1>${positions[rank - 1]}</h1>

            <h2 style="color:${colors[color]}">
                ${color.toUpperCase()} PLAYER
            </h2>

            <p>Congratulations!</p>

        </div>
    `;

    $("gameScreen").appendChild(box);

    // Confetti

    const shades = [
        "#ffcc00",
        "#ffffff",
        "#ff4141",
        "#4595ff",
        "#36e86b",
        "#ff69cf"
    ];

    for (let i = 0; i < 100; i++) {

        const piece =
            document.createElement("div");

        piece.className = "confetti-piece";

        piece.style.left =
            Math.random() * 100 + "%";

        piece.style.background =
            shades[
                Math.floor(
                    Math.random() * shades.length
                )
            ];

        piece.style.animationDuration =
            1.5 + Math.random() * 1.2 + "s";

        piece.style.animationDelay =
            Math.random() * 0.3 + "s";

        piece.style.setProperty(
            "--drift",
            (Math.random() * 150 - 75) + "px"
        );

        box.appendChild(piece);
    }
}