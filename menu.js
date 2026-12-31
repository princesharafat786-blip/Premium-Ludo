(() => {
    const menu = document.getElementById("menuScreen");
    if (!menu || menu.querySelector(".pl-stage")) return;

    const style = document.createElement("style");
    style.textContent = `
    .app:has(#menuScreen:not(.hidden)) > .header {display:none}
    #menuScreen:not(.hidden) {
        position:fixed; inset:0; z-index:10001;
        display:grid; place-items:center;
        background:radial-gradient(ellipse,#482090,#180e40 72%,#0c0823);
        overflow:auto; padding:0;
    }
    .pl-stage {
        position:relative; width:min(100vw,62.73dvh,550px);
        aspect-ratio:941/1500; container-type:inline-size;
        background:linear-gradient(#20114f,#39167a 60%,#21094d 85%,#541591);
        box-shadow:0 0 60px #10062499;
    }
    .pl-art,.pl-foot,#menuScreen .pl-play {
        position:absolute; background-image:url("menu.png");
        background-repeat:no-repeat;
    }
    .pl-art,.pl-foot {left:0;width:100%;background-size:100% auto;pointer-events:none}
    .pl-art {
        top:0;height:53.33%;background-position:center top;
        mask-image:linear-gradient(black 94%,transparent);
    }
    .pl-foot {
        bottom:0;height:12%;background-position:center bottom;
        mask-image:linear-gradient(transparent,black 30%);
    }
    #menuScreen .pl-stage button {
        position:absolute; padding:0; min-width:0; border:0;
        cursor:pointer; touch-action:manipulation;
        transition:transform .14s,filter .14s;
    }
    #menuScreen .pl-play {
        left:5.25%;width:89.5%;height:13.4%;
        background-size:111.73% auto;
        background-color:#291052;border-radius:8cqw;
        box-shadow:0 2cqw 3cqw #0d033b99;
    }
    #menuScreen .pl-cpu {top:55%;background-position:center 56.9%}
    #menuScreen .pl-local {top:71%;background-position:center 72.8%}
    #menuScreen .pl-tool {
        top:2%;width:12.6%;height:7.9%;background:transparent;border-radius:3cqw;
    }
    #plAudio {left:3.2%}
    #plSettings {right:3.2%}
    #plAudio.muted::after {
        content:"";position:absolute;top:47%;left:12%;width:76%;
        height:8%;border-radius:10px;background:#ff544d;transform:rotate(-45deg);
        box-shadow:0 0 2px #210828;
    }
    #menuScreen .pl-stage button:active {transform:scale(.96)}
    #menuScreen button:focus-visible {outline:3px solid white;outline-offset:3px}
    #plDialog {
        margin:auto;width:min(90vw,320px);padding:24px;
        background:#281947;color:white;text-align:center;
        border:1px solid #ae88ff;border-radius:22px;
    }
    #plDialog::backdrop {background:#09021dba;backdrop-filter:blur(5px)}
    #plDialog button {
        display:block;width:100%;padding:14px;margin-top:12px;
        border-radius:12px;background:#6341ae;color:white;
    }
    #plDialog button:last-child {background:#ffc44a;color:#24133b}
    @media (orientation:landscape) and (max-height:520px) {
        .pl-stage {width:min(100vw,320px);margin:auto}
    }
    `;
    document.head.appendChild(style);

    menu.innerHTML = `
    <div class="pl-stage" role="group" aria-label="Premium Ludo">
        <div class="pl-art" role="img" aria-label="Premium Ludo"></div>
        <button class="pl-tool" id="plAudio" aria-label="Sound"></button>
        <button class="pl-tool" id="plSettings" aria-label="Settings"></button>
        <button class="pl-play pl-cpu" aria-label="Play with Computer"></button>
        <button class="pl-play pl-local" aria-label="Play with Friends"></button>
        <div class="pl-foot" role="img" aria-label="made by PRINCE SHARAFAT"></div>
    </div>
    <dialog id="plDialog" aria-label="Game settings">
        <h2>Settings</h2>
        <button id="plToggle"></button>
        <button id="plScreen">Full Screen</button>
        <button id="plClose">Done</button>
    </dialog>`;

    const find = s => menu.querySelector(s);
    const dialog = find("#plDialog");
    const full = find("#plScreen");

    function sync() {
        find("#plAudio").classList.toggle("muted", !sound);
        find("#plAudio").setAttribute("aria-pressed", String(sound));
        find("#plToggle").textContent = sound ? "🔊 Sound ON" : "🔇 Sound OFF";
        full.textContent = document.fullscreenElement ? "Exit Full Screen" : "Full Screen";
        full.style.display = document.fullscreenEnabled ? "block" : "none";
    }

    function toggle() {
        soundButton();
        document.getElementById("soundButton").click();
        sync();
    }

    find(".pl-cpu").onclick = () => selectMode("computer");
    find(".pl-local").onclick = () => selectMode("local");
    find("#plAudio").onclick = toggle;
    find("#plToggle").onclick = toggle;
    find("#plSettings").onclick = () => { sync(); dialog.showModal(); };
    find("#plClose").onclick = () => dialog.close();

    full.onclick = async () => {
        try {
            if (document.fullscreenElement) await document.exitFullscreen();
            else await document.documentElement.requestFullscreen();
        } catch { full.textContent = "Full screen unavailable"; }
    };

    document.addEventListener("fullscreenchange", sync);
    new MutationObserver(sync).observe(menu, {attributes:true,attributeFilter:["class"]});
    sync();
    // Both setup screens use the game's existing mode and player-count fields.
    const setup=document.getElementById("setupScreen");
    const select=document.getElementById("playerCount");
    const heading=document.getElementById("setupTitle");
    if(!setup || !select || !heading) return;
    const skin=document.createElement("style");
    skin.textContent=`
    .app:has(#setupScreen:not(.hidden))>.header {display:none}
    #setupScreen:not(.hidden){
        position:fixed;inset:0;z-index:10002;display:flex;overflow:auto;
        padding: max(12px,env(safe-area-inset-top)) 14px max(14px,env(safe-area-inset-bottom));
        background:radial-gradient(ellipse at 50% 38%,#6623b2 0%,#321174 33%,#190e44 64%,#0c0823 100%);
        font-family:"Segoe UI",Arial,sans-serif;text-align:center;color:white
    }
    #setupScreen .ps-wrap {width:min(100%,410px);flex:none;margin:auto;}
    #setupScreen .ps-nav {display:flex;align-items:center;justify-content:space-between}
    #setupScreen button {cursor:pointer;min-width:0;touch-action:manipulation;color:white;
        font-family:inherit;line-height:1.2;transition:filter .12s,transform .12s}
    #setupScreen button:focus-visible{outline:3px solid white;outline-offset:4px}
    #setupScreen button:active {transform:translateY(2px)}
    #setupScreen .ps-nav button {display:grid;place-items:center;padding:0;width:46px;height:44px;
        background:linear-gradient(#7834bf,#401484 55%,#350b6f);border:2px solid #ad71ff;
        border-radius:15px;box-shadow:inset 0 2px 3px #ffffff60,0 4px #240653,0 6px 12px #10042388}
    .ps-nav svg {width:25px;height:25px}
    .ps-nav span {font-size:11px;letter-spacing:3px;font-weight:800;color:#e0ceff}
    .ps-logo {width:min(98%,58dvh);aspect-ratio:941/550;margin:0 auto 8px;
        background:url("menu.png") center 14% / 100% auto no-repeat;
        mask-image:linear-gradient(transparent,#000 6%,#000 97%,transparent);
        -webkit-mask-image:linear-gradient(transparent,#000 6%,#000 97%,transparent);
        border-radius:8%}
    .ps-card {border-radius:28px;padding:clamp(16px,3.3dvh,26px) clamp(14px,5vw,26px);
        background:linear-gradient(155deg,#512490f5,#2d125ff5 48%,#240e51);
        border:1px solid #ac77ef;box-shadow:inset 0 3px 4px #ffffff24,0 7px #19073d,0 20px 40px #08031a73}
    #setupScreen #setupTitle {margin:0;font-weight:900;letter-spacing:-.5px;font-size:clamp(21px,5.9vw,28px);line-height:1.2}
    .ps-hint {margin:7px 0 18px;color:#e2cffd;font-size:14px;line-height:1.35}
    .ps-choices {display:flex;align-items:center;justify-content:center;gap:10px}
    #setupScreen .ps-choice,.ps-side {display:flex;flex-direction:column;align-items:center;
        justify-content:center;flex:1;gap:7px;border:2px solid #8152be;border-radius:17px;
        background:linear-gradient(#371570,#200b4c);box-shadow:0 4px #190535;
        padding:12px 2px;font-size:13px;min-height:92px;min-width:0;font-weight:700}
    #setupScreen .ps-choice[aria-pressed=true] {border-color:#ffdc64;color:#ffec9d;
        background:linear-gradient(#7543bd,#49218c);box-shadow:0 4px #a76a08,0 0 16px #ffc83235}
    .ps-count{font-size:27px;font-weight:900;line-height:1}
    .ps-dots{display:flex;gap:3px}
    .ps-dots i{width:10px;height:10px;border-radius:50%;box-shadow:inset 0 2px 2px #ffffff80,0 2px 2px #0005}
    .ps-versus{font-weight:1000;font-size:21px;color:#ffe06d;font-style:italic;text-shadow:0 2px #a24014}
    .ps-side svg{width:55px;height:54px}
    #setupScreen .ps-start {width:100%;border:2px solid #72fda3;border-radius:18px;
        font-size:20px;font-weight:900;padding:14px 8px;margin:23px 0 5px;
        background:linear-gradient(#36ea64,#00b539 52%,#00932d);text-shadow:0 2px 2px #00235888;
        box-shadow:inset 0 3px 4px #ffffff70,0 6px #006323,0 9px 15px #110426aa}
    #setupScreen .ps-computer .ps-start {border-color:#61dbff;
        background:linear-gradient(#22bfff,#0065ef 50%,#0639cd);
        box-shadow:inset 0 3px 4px #ffffff70,0 6px #041a88,0 9px 15px #110426aa}
    .ps-credit{margin:clamp(18px,4dvh,32px) 0 0;font-size:13px;color:#e1cdff}
    .ps-credit strong{color:#fff;letter-spacing:.6px}
    @media(max-height:660px){.ps-logo{width:min(85%,43dvh)}.ps-credit{margin-top:18px}}
    @media(max-height:540px) and (min-width:600px){
        #setupScreen .ps-wrap{width:min(100%,800px);display:grid;grid-template-columns:40% 1fr;gap:8px 20px;align-items:center}
        .ps-nav,.ps-credit{grid-column:1/-1}.ps-logo{width:100%;margin:0}.ps-credit{margin:6px 0 0}
        .ps-card{padding:13px 16px}.ps-hint{margin:5px 0 10px}
        #setupScreen .ps-start{margin-top:15px;padding:10px}
        #setupScreen .ps-choice,.ps-side{padding:6px;min-height:80px}
    }
    `;
    document.head.appendChild(skin);
    setup.innerHTML=`
      <div class="ps-wrap">
        <div class="ps-nav">
          <button type="button" id="psBack" aria-label="Back to main menu">
            <svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 4 12l7 7M5 12h15"/></svg>
          </button>
          <span>GAME SETUP</span>
          <button type="button" id="psAudio" aria-label="Sound"></button>
        </div>
        <div class="ps-logo" role="img" aria-label="Premium Ludo"></div>
        <div class="ps-card">
          <p class="ps-hint"></p>
          <div class="ps-choices" role="group" aria-label="Players"></div>
          <button type="button" class="ps-start">Start Game</button>
        </div>
        <p class="ps-credit">made by <strong>PRINCE SHARAFAT</strong></p>
      </div>`;
    const get=s=>setup.querySelector(s);
    get(".ps-card").prepend(heading);
    select.hidden=true;
    select.style.display="none";
    setup.appendChild(select);
    const choices=get(".ps-choices");
    const audioKey=get("#psAudio");
    function drawAudio(){
        audioKey.setAttribute("aria-pressed",String(sound));
        audioKey.innerHTML='<svg viewBox="0 0 24 24" fill="white"><path d="M2 8h4l6-5v18l-6-5H2z"/><path fill="none" stroke="white" stroke-width="2.2" stroke-linecap="round" d="'+(sound?'M15 8q4 4 0 8M18 4q8 8 0 16':'M16 9l6 6m0-6-6 6')+'"/></svg>';
    }
    audioKey.onclick=()=>{toggle(); drawAudio();};
    get("#psBack").onclick=()=>{goHome();sync();};
    get(".ps-start").onclick=()=>startGame();
    const pawn=`<svg viewBox="0 0 60 60" aria-hidden="true">
        <defs><radialGradient id="psRed" cx=".3" cy=".2" r=".8"><stop stop-color="#fff"/><stop offset=".28" stop-color="#ff555c"/><stop offset=".8" stop-color="#e20a1e"/><stop offset="1" stop-color="#93001b"/></radialGradient></defs>
        <ellipse cx="30" cy="54" rx="22" ry="4" fill="#15052e"/>
        <path d="M22 24L10 50Q30 60 50 50L38 24Z" fill="url(#psRed)"/>
        <circle cx="30" cy="17" r="15" fill="url(#psRed)"/></svg>`;
    const robot=`<svg viewBox="0 0 64 64" aria-hidden="true">
        <defs><linearGradient id="psGold" x2="0" y2="1"><stop stop-color="#fff7aa"/><stop offset=".5" stop-color="#ffce23"/><stop offset="1" stop-color="#ea8600"/></linearGradient></defs>
        <path d="M32 8v10" stroke="#ffdc67" stroke-width="4"/><circle cx="32" cy="7" r="5" fill="#ffcf2c"/>
        <rect x="1" y="27" width="62" height="19" rx="6" fill="#ff9f04"/>
        <rect x="6" y="15" width="52" height="41" rx="16" fill="url(#psGold)"/>
        <rect x="12" y="21" width="40" height="28" rx="12" fill="#211141"/>
        <path d="M19 33q4-8 8 0m10 0q4-8 8 0M28 39q4 5 8 0" stroke="#7af6ff" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
    function openSetup(m){
        selectMode(m);
        const cpu=m==="computer";
        get(".ps-wrap").classList.toggle("ps-computer",cpu);
        heading.textContent=cpu?"Play with Computer":"Play with Friends";
        get(".ps-hint").textContent=cpu?"You play Red and roll first.":"How many players are playing?";
        choices.replaceChildren();
        select.value="2";
        if(cpu){
            choices.innerHTML='<div class="ps-side">'+pawn+'You</div><span class="ps-versus">VS</span><div class="ps-side">'+robot+'Computer</div>';
        }else{
            const palette=["#ff364c","#349cff","#ffcc12","#43dc23"];
            for (const n of [2,3,4]){
                const key=document.createElement("button");
                key.type="button";
                key.className="ps-choice";
                key.value=String(n);
                key.setAttribute("aria-pressed",String(n===2));
                const dots=n===2?[palette[0],palette[2]]:palette.slice(0,n);
                key.innerHTML='<span class="ps-count">'+n+'</span>Players<span class="ps-dots" aria-hidden="true">'+dots.map(c=>'<i style="background:'+c+'"></i>').join("")+'</span>';
                key.onclick=()=>{
                    select.value=key.value;
                    for(const item of choices.children) item.setAttribute("aria-pressed",String(item===key));
                };
                choices.appendChild(key);
            }
        }
        drawAudio();
        setup.scrollTop=0;
    }
    find(".pl-cpu").onclick=()=>openSetup("computer");
    find(".pl-local").onclick=()=>openSetup("local");
})();
// Premium Ludo • independent dice, four player seats, and glossy pawns.
// Load as a classic script after script.js and menu.js.
;(() => {
  const root = document.getElementById('gameScreen');
  const panel = root?.querySelector('.single-dice-panel');
  const board = root?.querySelector('.ludo-board-container');
  const legacy = document.getElementById('dice');
  if (!panel || !board || !legacy || root.classList.contains('pd-game')) return;
  if (typeof ready !== 'function' || typeof rollDice !== 'function') return;

  const theme = {
    red:    ['#ff8b90','#ff1022','#a40010','#65000c'],
    blue:   ['#81d6ff','#007dff','#0042bd','#001e72'],
    green:  ['#a6fe80','#16db12','#009203','#005305'],
    yellow: ['#fff397','#ffc400','#e28b00','#984000']
  };
  const style = document.createElement('style');
  style.textContent = `
  #gameScreen.pd-game {
    --top:max(10px,env(safe-area-inset-top));
    --bottom:max(10px,env(safe-area-inset-bottom));
    --space:calc(100dvh - var(--top) - var(--bottom));
    --size:min(97vw,calc(var(--space) * .63),700px);
    --seat:clamp(65px,calc(var(--size) * .255),146px);
    --bar:clamp(44px,7dvh,64px);
    --die:calc(var(--seat) * .47);
    width:100%;height:100dvh;inset:0;padding:var(--top) 0 var(--bottom);
    display:flex;flex-direction:column;gap:0;align-items:center;justify-content:space-evenly;
    background:radial-gradient(ellipse at 50% 40%,#6321aa 0%,#2d0e69 53%,#11072e 100%);
    isolation:isolate;pointer-events:auto;overflow:hidden;
  }
  #gameScreen.pd-game::before{content:none!important;display:none!important}
  #gameScreen.pd-game::after {content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;
    background:repeating-linear-gradient(45deg,transparent 0 48px,#cfacff09 49px 50px),
    repeating-linear-gradient(-45deg,transparent 0 48px,#cfacff09 49px 50px)}
  #gameScreen.pd-game .ludo-board-container {
    order:3;margin:0!important;width:var(--size)!important;height:var(--size)!important;
    flex:none;grid-area:board;align-self:center;justify-self:center
  }
  #gameScreen.pd-game #ludoBoard{border-radius:6px!important;box-shadow:0 6px 22px #0b002d99}
  #gameScreen.pd-game .single-dice-panel {
    order:1;grid-area:bar;position:relative;flex:none;display:flex;align-items:center;
    justify-content:center;width:var(--size)!important;height:var(--bar)!important;
    margin:0;padding:0;pointer-events:auto;align-self:center;justify-self:center
  }
  #gameScreen.pd-game .single-dice-panel .dice-scene {display:none!important}
  #gameScreen.pd-game .single-dice-panel button {
    position:absolute!important;top:50%!important;transform:translateY(-50%)!important;
    width:var(--bar)!important;height:var(--bar)!important;min-width:0!important;
    padding:0!important;display:grid!important;place-items:center!important;
    color:white!important;background:linear-gradient(#813acd,#411180 55%,#270b56)!important;
    border:1px solid #c283ff!important;border-radius:50%!important;
    box-shadow:inset 0 2px 4px #ffffff66,inset 0 -3px 4px #210443,0 3px 6px #0e002eaa!important;
    font-size:clamp(17px,4.5vw,24px)!important;touch-action:manipulation
  }
  #gameScreen.pd-game #pauseButton {left:1%!important}
  #gameScreen.pd-game #soundButton {right:1%!important}
  .pd-turn,.pd-label{color:#ffdf75;font-family:Georgia,serif;font-weight:800;
    text-shadow:0 2px 2px #130221;white-space:nowrap;line-height:1.15}
  .pd-turn {font-size:clamp(17px,calc(var(--size)*.054),32px)}
  .pd-row {width:var(--size);height:var(--seat);display:flex;justify-content:space-between;
    align-items:stretch;flex:none;align-self:center;justify-self:center}
  .pd-row.pd-upper{order:2;grid-area:upper}
  .pd-row.pd-lower{order:4;grid-area:lower}
  .pd-row:empty{display:none}
  #gameScreen.pd-game button.pd-seat {
    position:relative;display:flex;align-items:center;justify-content:space-around;
    width:46%;height:100%;min-width:0;padding:0 1%;gap:1%;margin:0;
    border:1px solid #9354d1;border-radius:calc(var(--seat)*.29);color:white;
    background:linear-gradient(135deg,#371278,#19083e 53%,#2d105a);
    box-shadow:inset 0 2px 5px #b46eff55,0 4px 12px #10022899;
    transition:box-shadow .18s,border-color .18s;touch-action:manipulation;
    -webkit-tap-highlight-color:transparent;transform:none;filter:none;opacity:1
  }
  #gameScreen.pd-game .pd-seat.pd-right{flex-direction:row-reverse;margin-left:auto}
  #gameScreen.pd-game .pd-seat:disabled{cursor:default}
  #gameScreen.pd-game .pd-seat.pd-active{border-color:var(--hi);
    box-shadow:inset 0 0 13px #a463e550,0 0 12px var(--deep)}
  .pd-seat:focus-visible{outline:3px solid gold;outline-offset:2px}
  .pd-profile{display:flex;flex-direction:column;align-items:center;justify-content:center;
    gap:calc(var(--seat)*.025);width:48%}
  .pd-label{font-size:clamp(11px,calc(var(--seat)*.147),21px)}
  .pd-avatar{width:calc(var(--seat)*.705);height:calc(var(--seat)*.705);
    padding:calc(var(--seat)*.045);border-radius:50%;
    background:linear-gradient(140deg,var(--hi),var(--ink) 45%,var(--low));
    box-shadow:inset 0 1px 2px #ffffffcc,0 2px 4px #090122}
  .pd-avatar svg{width:100%;height:100%;display:block;background:radial-gradient(#2f0e3f,#1b062b);
    border-radius:50%;box-shadow:inset 0 2px 5px #0b001f}
  .pd-holder {position:relative;width:46%;height:100%;display:grid;place-items:center}
  .pd-holder:before {content:"";position:absolute;inset:10%;background:radial-gradient(ellipse,var(--ink),transparent 70%);opacity:0}
  .pd-active .pd-holder:before{opacity:.7}
  .pd-active .pd-holder:after{content:"";position:absolute;top:-3%;width:calc(var(--seat)*.19);
    height:calc(var(--seat)*.15);left:50%;transform:translateX(-50%);
    background:linear-gradient(155deg,#fffac2,#ffcb11 55%,#ff8000);clip-path:polygon(0 0,100% 0,50% 100%)}
  .pd-view{width:var(--die);height:var(--die);perspective:calc(var(--die)*7);opacity:.83}
  .pd-active .pd-view{opacity:1}
  .pd-tilt,.pd-cube{position:relative;width:100%;height:100%;transform-style:preserve-3d}
  .pd-tilt{transform:none}
  .pd-plane{position:absolute;inset:0;backface-visibility:hidden;
    transform:var(--rot) translateZ(calc(var(--die)*.5 - .2px));
    border-radius:10%;background:linear-gradient(140deg,var(--hi),var(--ink) 34%,var(--low));
    box-shadow:inset 1px 1px 2px #ffffff99,inset -1px -2px 3px #0003}
  .pd-plane i{position:absolute;width:18%;aspect-ratio:1;border-radius:50%;
    transform:translate(-50%,-50%);background:radial-gradient(circle at 50% 70%,white 43%,#dae0f1 85%,#b9bfd2);
    box-shadow:0 1px 1px #0003}
  #gameScreen.pd-game #ludoBoard .ludo-cell>.ludo-token {
    width:62%;height:100%;left:19%;top:0;position:absolute;z-index:10;
    background:none;border:none;box-shadow:none;overflow:visible;pointer-events:auto;
    filter:drop-shadow(0 1px 1px #16032155)
  }
  #gameScreen.pd-game #ludoBoard .ludo-token::before,
  #gameScreen.pd-game #ludoBoard .ludo-token::after {content:none!important}
  .pd-pawn {position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}
  #gameScreen.pd-game #ludoBoard .ludo-token.can-move{z-index:50;animation:pdPulse .7s infinite alternate ease-in-out}
  @keyframes pdPulse{from{filter:drop-shadow(0 0 2px gold)}to{filter:drop-shadow(0 0 4px gold);transform:translateY(-6%) scale(1.12)}}
  @media(orientation:landscape){
    #gameScreen.pd-game{
      --top:6px;--bottom:6px;--size:min(58vw,calc(100dvh - 76px),740px);
      --rail:min(19vw,200px);--bar:clamp(44px,7dvh,58px);
      --seat:min(25dvh,13.5vw,137px);--die:calc(var(--seat)*.46);
      display:grid;grid-template-areas:"bar bar bar" "upper board lower";
      grid-template-columns:var(--rail) var(--size) var(--rail);grid-template-rows:var(--bar) var(--size);
      gap:8px;justify-content:center;align-content:center
    }
    #gameScreen.pd-game .single-dice-panel{width:100%!important}
    #gameScreen.pd-game .pd-row{width:var(--rail);height:var(--size);flex-direction:column}
    #gameScreen.pd-game button.pd-seat{width:100%;height:46%;flex-direction:column;border-radius:16px}
    #gameScreen.pd-game .pd-seat .pd-profile{width:100%}
    #gameScreen.pd-game .pd-seat .pd-holder{width:88%;height:46%}
    #gameScreen.pd-game .pd-row .pd-bottom{margin-top:auto}
    .pd-label{font-size:clamp(10px,2.3dvh,18px)}
  }
  @media(prefers-reduced-motion:reduce){
    #gameScreen.pd-game #ludoBoard .ludo-token.can-move{animation:none;filter:drop-shadow(0 0 4px gold)}
  }`;
  document.head.appendChild(style);

  const elem=(tag,cls,where)=>{
    const n=document.createElement(tag); n.className=cls; where.appendChild(n); return n;
  };
  const title=elem('span','pd-turn',panel);
  title.setAttribute('aria-live','polite');
  const first=elem('div','pd-row pd-upper',root);
  const second=elem('div','pd-row pd-lower',root);
  const wide=window.matchMedia('(orientation:landscape)');
  const rotations=['rotateY(0deg)','rotateY(90deg)','rotateX(90deg)','rotateX(-90deg)','rotateY(-90deg)','rotateY(180deg)'];
  const dots=[[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]];
  const entries=new Map();
  let current=legacy, lastGame=-1;
  const avatar='<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="36" r="16.5" fill="#fff"/><path fill="#fff" d="M20 80Q20 56 44 56H56Q80 56 80 80Q80 85 75 85H25Q20 85 20 80Z"/></svg>';

  function pawn(t,i) {
    const [hi,ink,low,deep]=theme[t.color];
    const id='pd-'+i+'-';
    t.el.innerHTML=`<svg class="pd-pawn" viewBox="0 0 62 100" aria-hidden="true">
      <defs>
        <radialGradient id="${id}head" cx=".32" cy=".22" r=".81">
          <stop stop-color="white"/><stop offset=".18" stop-color="${hi}"/>
          <stop offset=".47" stop-color="${ink}"/><stop offset=".8" stop-color="${low}"/>
          <stop offset="1" stop-color="${deep}"/>
        </radialGradient>
        <linearGradient id="${id}body">
          <stop stop-color="${deep}"/><stop offset=".13" stop-color="${ink}"/>
          <stop offset=".28" stop-color="${hi}"/><stop offset=".51" stop-color="${ink}"/>
          <stop offset=".84" stop-color="${low}"/><stop offset="1" stop-color="${deep}"/>
        </linearGradient>
        <linearGradient id="${id}foot" x2="0%" y2="100%">
          <stop stop-color="${ink}"/><stop offset=".65" stop-color="${low}"/><stop offset="1" stop-color="${deep}"/>
        </linearGradient>
      </defs>
      <ellipse cx="31" cy="91" rx="28" ry="7" fill="#190720" opacity=".2"/>
      <path d="M3 83 Q2 94 31 95 Q60 94 59 83Z" fill="url(#${id}foot)"/>
      <path d="M21 30 C20 48 10 63 4 79 Q-2 90 31 91 Q64 90 58 79 C52 63 42 48 41 30Z"
        fill="url(#${id}body)" stroke="${low}" stroke-width=".8"/>
      <path d="M25 39Q22 55 11 80Q10 84 16 85Q25 56 28 40Z" fill="white" opacity=".59"/>
      <path d="M39 39Q44 55 53 79" fill="none" stroke="white" stroke-width="2" opacity=".38"/>
      <path d="M5 84Q31 95 57 84" fill="none" stroke="${hi}" stroke-width="1.6" opacity=".88"/>
      <ellipse cx="31" cy="36" rx="10.8" ry="3.8" fill="${deep}" opacity=".52"/>
      <circle cx="31" cy="20" r="18" fill="url(#${id}head)" stroke="${low}" stroke-width=".7"/>
      <ellipse cx="24" cy="11" rx="6" ry="3" transform="rotate(-31 24 11)" fill="white" opacity=".83"/>
      <path d="M43 13Q47 19 44 24" stroke="white" stroke-width="2.4" fill="none" opacity=".52"/>
    </svg>`;
  }

  function seat(color,i) {
    const right=color==='blue'||color==='yellow';
    const bottom=color==='green'||color==='yellow';
    const label=mode==='computer'?(color==='yellow'?'Computer':'You'):'Player '+(i+1);
    const btn=elem('button','pd-seat'+(right?' pd-right':'')+(bottom?' pd-bottom':''),first);
    btn.type='button';
    btn.setAttribute('aria-label',label+' • Roll '+color+' dice');
    ['--hi','--ink','--low','--deep'].forEach((v,k)=>btn.style.setProperty(v,theme[color][k]));
    const profile=elem('span','pd-profile',btn);
    elem('span','pd-avatar',profile).innerHTML=avatar;
    elem('span','pd-label',profile).textContent=label;
    const holder=elem('span','pd-holder',btn);
    const view=elem('div','pd-view',holder);
    const cube=elem('div','pd-cube',elem('div','pd-tilt',view));
    rotations.forEach((rotation,n)=>{
      const plane=elem('div','pd-plane',cube);
      plane.style.setProperty('--rot',rotation);
      for(const point of dots[n]){
        const pip=elem('i','',plane);
        pip.style.left=(22+28*(point%3))+'%';
        pip.style.top=(22+28*Math.floor(point/3))+'%';
      }
    });
    btn.onclick=()=>{
      if(phase==='roll' && players[turn]===color && !isBot() && !root.inert) rollDice();
    };
    entries.set(color,{btn,cube,label});
  }

  function layout(){
    const rows=wide.matches?[['red','green'],['blue','yellow']]:[['red','blue'],['green','yellow']];
    rows.forEach((list,i)=>list.forEach(c=>{
      if(entries.has(c)) (i?second:first).appendChild(entries.get(c).btn);
    }));
  }
  wide.addEventListener('change',layout);

  // Keep exactly one #dice for the original rolling animation.
  const previousReady=ready;
  ready=function(...args){
    current.removeAttribute('id');
    if(lastGame!==game){
      lastGame=game;
      root.classList.add('pd-game');
      first.replaceChildren();
      second.replaceChildren();
      entries.clear();
      players.forEach(seat);
      tokens.forEach(pawn);
      layout();
      document.getElementById('pauseButton')?.setAttribute('aria-label','Pause game');
    }
    const active=players[turn];
    const nextSeat=entries.get(active);
    current=nextSeat.cube;
    current.id='dice';
    for(const [color,s] of entries){
      const on=active===color;
      s.btn.disabled=!on||isBot();
      if(on) s.btn.setAttribute('aria-label',s.label+' • Roll '+color+' dice');
      s.btn.classList.toggle('pd-active',on);
      s.btn.setAttribute('aria-current',String(on));
    }
    title.textContent=nextSeat.label==='You'?'Your turn':nextSeat.label+'’s turn';
    if(loading?.roll){phase='roll';return;}
    return previousReady.apply(this,args);
  };
  // Short plastic-on-board impacts. Cache each sample and use the game's mute bus.
  function pawnSample(rate, capture) {
    const data=new Float32Array(Math.ceil(rate*(capture ? 0.15:.105)));
    let seed=5211;
    const noise=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648-1);
    if(capture){
      // Single soft pop, with a rounded attack and a quick fade.
      for(let i=0;i<data.length;i++){
        const t=i/rate;
        const a=2*Math.PI*(355*t+5.2*(1-Math.exp(-t/.014)));
        const env=(1-Math.exp(-t/.002))*Math.exp(-t/.021);
        data[i]=env*(Math.sin(a)+.095*Math.sin(2*a));
      }
    }else{
      // Rounded wooden knock with a short hollow resonance.
      for(let i=0;i<data.length;i++){
        const t=i/rate, tau=2*Math.PI;
        const p=408*t+1.06*(1-Math.exp(-t/.0034));
        const body=.75*Math.sin(tau*p)*Math.exp(-t/.014)
          +.34*Math.sin(tau*816*t)*Math.exp(-t/.008)
          +.19*Math.sin(tau*1735*t)*Math.exp(-t/.0045);
        const tip=(.24*noise()+.25*Math.sin(tau*2560*t))*Math.exp(-t/.0017);
        data[i]=(body+tip)*Math.min(1,t/.00048);
      }
    }
    const peak=data.reduce((p,v)=>Math.max(p,Math.abs(v)),.001);
    return data.map(v=>v*(capture ? 0.22:.46)/peak);
  }
  if(typeof tone==='function'){
    const originalTone=tone, samples=new Map();
    let step=0;
    const keys=new Map([
      ['650/0.075/0/260/triangle','step'],['2200/0.032/0/260/noise','skip'],
      ['1300/0.15/0/100/noise','capture'],['700/0.25/0/100/triangle','skip'],
      ['350/0.22/0.12/70/triangle','skip'],['130/0.25/0.24/50/sine','skip']
    ]);
    tone=function(hz,len,delay=0,end=hz,type='sine'){
      const kind=phase==='moving' && keys.get([hz,len,delay,end,type].join('/'));
      if(!kind) return originalTone.apply(this,arguments);
      if(kind==='skip'||!sound||!audio||!master) return;
      if(!samples.has(kind)){
        const data=pawnSample(audio.sampleRate,kind==='capture');
        const buffer=audio.createBuffer(1,data.length,audio.sampleRate);
        buffer.getChannelData(0).set(data);
        samples.set(kind,buffer);
      }
      const src=audio.createBufferSource();
      src.buffer=samples.get(kind);
      if(kind==='step') src.playbackRate.value=[1,.96,1.04,.99][step++%4];
      src.connect(master);
      src.onended=()=>src.disconnect();
      src.start();
    };
  }
  // CC0 preview https://freesound.org/people/AbdrTar/sounds/519419/
  // Dice Sound by AbdrTar (Freesound), Pixabay freesound_community
  // https://pixabay.com/sound-effects/household-dice-sound-40081/
  if (typeof rattle === 'function' && typeof Audio !== 'undefined') {
    const clip = new Audio();
    clip.preload = 'auto';
    clip.volume = 0.65;
    clip.src = 'data:audio/mpeg;base64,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';
    let watched;
    function stopClip() {
      if (!sound || watched?.state === 'suspended' ||
          !document.getElementById('pauseOverlay')?.classList.contains('hidden') &&
          document.getElementById('pauseOverlay')) clip.pause();
    }
    document.addEventListener('click', stopClip);
    rattle = function () {
      if (!sound) return;
      if (audio && audio !== watched) {
        watched = audio;
        watched.addEventListener?.('statechange', stopClip);
      }
      clip.currentTime = 0;
      clip.play().catch(err => console.warn('Dice audio unavailable', err));
    };
  }
  const previousRoll=rollDice;
  rollDice=async function(...args){
    const at=game;
    const item=entries.get(players?.[turn]);
    const action=previousRoll.apply(this,args);
    if(item && phase==='rolling') {
      item.btn.disabled=true;
      item.btn.setAttribute('aria-label',item.label+' • Rolled '+value);
    }
    await action;
    if(at===game && phase==='pick' && !isBot()) title.textContent='Choose a token';
  };
  // Premium Ludo: legal moves, capture flight and one local match.
  const stage=document.querySelector('#menuScreen .pl-stage');
  const sheet=document.createElement('style');
  sheet.textContent=`
    #ludoBoard .ludo-token.can-move {cursor:pointer}
    #ludoBoard .can-move .pl-ring {
      position:absolute;left:-30%;width:160%;bottom:-6%;height:55%;box-sizing:border-box;
      border:2px solid #fff9b4;border-radius:50%;pointer-events:none;z-index:-1;
      background:#ffd02a55;box-shadow:0 0 0 1px #bf7600,0 0 8px 3px #ffbe00;
      animation:plRing .75s ease-in-out infinite alternate
    }
    @keyframes plRing {from{transform:scale(.87)}to{transform:scale(1.1)}}
    #menuScreen .pl-stage .pl-match {
      left:5.25%;width:89.5%;height:13.4%;border-radius:8cqw;color:#241348;
      background:linear-gradient(#fff496,#ffc42e 64%,#ff9c1c);
      border:.55cqw solid #fff4ad;box-shadow:0 1cqw #b45a10,0 2cqw 3cqw #12062d99;
      display:grid;place-content:center;gap:.5cqw;font:900 5.4cqw/1.12 system-ui
    }
    #menuScreen .pl-match small{font:700 3.25cqw/1.2 system-ui}
    #menuScreen .pl-match.pl-new{top:71%;color:white;background:linear-gradient(#8756ef,#5023b0);
      border-color:#bda3ff;box-shadow:0 1cqw #311273,0 2cqw 3cqw #12062d99}
    #menuScreen .pl-match.pl-resume{top:55%}
    #menuScreen .pl-stage .pl-return{top:46%;left:23%;width:54%;height:7%;border-radius:6cqw;
      background:#251057;color:#ffdf72;font:800 3.6cqw system-ui;border:1px solid #b895ee}
    #menuScreen .pl-stage [hidden]{display:none!important}
    @media(prefers-reduced-motion:reduce){#ludoBoard .can-move .pl-ring{animation:none}}
  `;
  document.head.appendChild(sheet);
  const key='premium-ludo.match.v1';
  let loading=null, round=-1, faces={}, checkpoint=null, fresh=false, warned=false;
  const storageError=()=>{
    if(warned)return;
    warned=true;
    const msg=elem('div','',document.body);
    msg.style.cssText='position:fixed;bottom:6%;left:50%;transform:translateX(-50%);z-index:2147483647;background:#28154d;color:white;padding:14px;border-radius:12px';
    msg.textContent='Storage unavailable. This match may not be saved.';
    setTimeout(()=>msg.remove(),4500);
  };
  function readMatch(){
    let s;
    try{s=JSON.parse(localStorage.getItem(key))}catch{return null}
    if(!s || !['computer','local'].includes(s.mode) || ![2,3,4].includes(s.n) ||
      (s.mode==='computer' && s.n!==2) || !Number.isInteger(s.turn) || s.turn<0 || s.turn>=s.n ||
      !Array.isArray(s.pos)||s.pos.length!==4*s.n||!s.pos.every(p=>Number.isInteger(p)&&p>=-1&&p<=56) ||
      !Number.isInteger(s.roll)||s.roll<0||s.roll>6)return null;
    return s;
  }
  const resumeBtn=elem('button','pl-match pl-resume',stage);
  const newBtn=elem('button','pl-match pl-new',stage);
  const backBtn=elem('button','pl-return',stage);
  newBtn.textContent='New Game';
  backBtn.textContent='‹ Back to saved game';
  function menuState(choose=false){
    const saved=readMatch();
    const show=!!saved&&!choose;
    resumeBtn.hidden=newBtn.hidden=!show;
    backBtn.hidden=!saved||show;
    stage.querySelectorAll('.pl-play').forEach(b=>b.hidden=show);
    if(show){
      resumeBtn.textContent='▶ Continue Game';
      const info=elem('small','',resumeBtn);
      const who=saved.mode==='computer'?(saved.turn?'Computer':'You'):'Player '+(saved.turn+1);
      info.textContent=(saved.mode==='computer'?'vs Computer':saved.n+' players')+' · '+who+(saved.roll?' rolled '+saved.roll:' to roll');
    }
  }
  newBtn.onclick=()=>menuState(true);
  backBtn.onclick=()=>menuState();
  const menuRoot=document.getElementById('menuScreen');
  new MutationObserver(()=>{if(!menuRoot.classList.contains('hidden'))menuState()})
    .observe(menuRoot,{attributes:true,attributeFilter:['class']});
  menuState();
  function storeMatch(s){
    checkpoint=s;
    try{if(s)localStorage.setItem(key,JSON.stringify(s));else localStorage.removeItem(key)}
    catch{storageError()}
  }
  function saveTurn(roll=0){
    if(loading||round!==game||!players?.length)return;
    const pos=tokens.map(t=>t.pos);
    const done=players.filter(c=>tokens.filter(t=>t.color===c).every(t=>t.pos===56));
    if(done.length>=players.length-1){storeMatch(null);return}
    const ranks=typeof finishOrder!=='undefined'?finishOrder:
      typeof winners!=='undefined'?winners:typeof finishedPlayers!=='undefined'?finishedPlayers:null;
    const ranksSaved=Array.isArray(ranks)?ranks.filter(c=>done.includes(c)): [];
    storeMatch({mode,n:players.length,turn,pos,roll,faces:{...faces},
      ranks:[...new Set([...ranksSaved,...done])]});
  }
  function restoreBoard(s){
    turn=s.turn;value=s.roll;faces={...s.faces};
    tokens.forEach((t,i)=>{
      t.pos=s.pos[i];
      if(t.pos>=0)cell(t.pos>50?lane(t.color,t.pos-50):path[indexOfToken(t)]).appendChild(t.el);
    });
    arrange();
    const ranks=typeof finishOrder!=='undefined'?finishOrder:
      typeof winners!=='undefined'?winners:typeof finishedPlayers!=='undefined'?finishedPlayers:null;
    if(Array.isArray(ranks))ranks.splice(0,ranks.length,...s.ranks);
  }
  const baseReady=ready;
  ready=function(...args){
    if(round!==game || fresh){
      round=game;fresh=false;faces={};
      if(loading)restoreBoard(loading);
    }
    const result=baseReady.apply(this,args);
    tokens.forEach(t=>{
      if(!t.el.querySelector('.pl-ring'))elem('span','pl-ring',t.el).setAttribute('aria-hidden','true');
    });
    if(!loading)saveTurn();
    return result;
  };
  const baseStart=startGame;
  startGame=function(...args){
    fresh=true;
    return baseStart.apply(this,args);
  };
  const baseRoll=rollDice;
  rollDice=function(...args){
    const allowed=phase==='roll';
    const action=baseRoll.apply(this,args);
    if(allowed&&phase==='rolling'){
      faces[players[turn]]=value;
      saveTurn(value);
    }
    return action;
  };
  const baseMove=move;
  move=async function(t,...args){
    const id=game;
    const valid=phase==='pick'&&legal(t);
    if(valid&&checkpoint)storeMatch({...checkpoint,selected:tokens.indexOf(t)});
    const result=await baseMove.call(this,t,...args);
    if(valid&&game===id&&phase==='won')storeMatch(null);
    return result;
  };
  const baseArrange=arrange;
  let prior=new Map();
  arrange=function(...args){
    const returns=[];
    for(const t of tokens){
      const old=prior.get(t);
      if(old && t.pos===-1 && phase==='moving')returns.push([t,old]);
    }
    const out=baseArrange.apply(this,args);
    prior=new Map();
    for(const t of tokens)if(t.pos>=0&&t.pos<=50)prior.set(t,t.el.parentElement);
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
      for(const [t,from] of returns)flight(t,from);
    return out;
  };
  function flight(t,from){
    const el=t.el, a=from.getBoundingClientRect(), b=el.getBoundingClientRect();
    if(!b.width||!a.width)return;
    const x=a.left+a.width/2-b.left-b.width/2,y=a.top+a.height/2-b.top-b.height/2;
    const h=Math.min(a.width*2,Math.max(0,Math.min(a.top,b.top)-4));
    el.getAnimations().forEach(f=>f.cancel());
    const frames=Array.from({length:21},(_,i)=>{
      const u=i/20,arc=Math.sin(Math.PI*u);
      return {transform:'translate('+x*(1-u)+'px,'+(y*(1-u)-h*arc)+'px) rotate('+arc*18+'deg) scale('+(1+.18*arc)+')',zIndex:90};
    });
    el.animate(frames,{duration:460,easing:'cubic-bezier(.28,.04,.25,1)'});
    for(let i=0;i<8;i++){
      const dot=elem('span','',from),angle=i*Math.PI/4;
      dot.style.cssText='position:absolute;left:43%;top:43%;width:14%;height:14%;z-index:95;pointer-events:none;border-radius:50%;background:#fff7aa;box-shadow:0 0 4px 1px #ffae00';
      const d=a.width*(i%2 ? .64 : .95);
      const anim=dot.animate([{transform:'scale(1)',opacity:1},{transform:'translate('+Math.cos(angle)*d+'px,'+Math.sin(angle)*d+'px) scale(.3)',opacity:0}],320);
      anim.onfinish=anim.oncancel=()=>dot.remove();
    }
  }
  resumeBtn.onclick=()=>{
    const s=readMatch();
    if(!s){menuState();return}
    loading=s;checkpoint=s;
    try{
      selectMode(s.mode);
      document.getElementById('playerCount').value=String(s.n);
      startGame();
    }finally{loading=null}
    for(const [color,seat] of entries){
      const rot=[[0,0],[0,-90],[-90,0],[90,0],[0,90],[0,180]][faces[color]-1];
      if(rot){
        seat.cube.style.transition='none';
        seat.cube.style.transform='rotateX('+rot[0]+'deg) rotateY('+rot[1]+'deg)';
      }
    }
    if(!s.roll)return;
    const choices=tokens.filter(legal);
    if(!choices.length){next(false);return}
    phase='pick';
    entries.get(players[turn]).btn.disabled=true;
    choices.forEach(t=>t.el.classList.add('can-move'));
    title.textContent=isBot()?'Computer is moving':'Choose a token';
    if(choices.includes(tokens[s.selected]))move(tokens[s.selected]);
    else if(isBot())move(choices.sort((a,b)=>score(b)-score(a))[0]);
  };
  const originalHome=goHome;
  goHome=function(...args){
    if(phase==='won' || phase==='over' || phase==='ended')storeMatch(null);
    return originalHome.apply(this,args);
  };
  const winScreen=document.getElementById('winnerOverlay');
  if(winScreen)new MutationObserver(()=>{
    if(!winScreen.classList.contains('hidden') && players?.length &&
      players.filter(c=>tokens.filter(t=>t.color===c).every(t=>t.pos===56)).length>=players.length-1)
      storeMatch(null);
  }).observe(winScreen,{attributes:true,attributeFilter:['class']});
})();
