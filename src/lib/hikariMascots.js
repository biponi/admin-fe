/*
 * Hikari mascots: no dependencies, works in plain HTML, React, Vue, Svelte.
 *
 *   <hikari-mascot version="spark" state="idle" style="width:96px"></hikari-mascot>
 *     version: spark | ember | lantern | prism | aurora | zenith
 *     state:   idle | listening | thinking | success | love | error
 *     still:   add this attribute to stop the motion (use it on older messages)
 *     label:   text for screen readers; label="" hides a decorative mascot
 *
 *   <hikari-backdrop version="spark" look="both"></hikari-backdrop>
 *     A soft, blurred mascot background. It never blocks clicks or text.
 *     look:  both | pattern | cover
 *     fixed: add this attribute to cover the whole window while scrolling
 *     The parent needs CSS: position:relative; isolation:isolate
 *     Softer or stronger: style="--hikari-strength:.6" (1 is normal)
 *
 *   Hikari.announce({ version: 'ember', features: ['...'] })
 *     Shows the upgrade moment once per person, then never again for that version.
 *   Hikari.celebrate({ from: 'spark', to: 'ember', features: ['...'] })
 *     Always shows it. Resolves when the person closes it.
 */
(() => {
  if (typeof window === "undefined" || window.Hikari) return; // safe on a server

  const NIGHT = "#12142B",
    PAPER = "#FFF8E7";
  const VERSIONS = [
    {
      id: "spark",
      name: "Hikari Spark",
      mascot: "Hota",
      animal: "firefly",
      color: "#FFD23F",
      greeting: "Got a tiny idea? Let’s light it up.",
    },
    {
      id: "ember",
      name: "Hikari Ember",
      mascot: "Sumi",
      animal: "badger",
      color: "#FF7A45",
      greeting: "No rush. Let’s get it right.",
    },
    {
      id: "lantern",
      name: "Hikari Lantern",
      mascot: "Andon",
      animal: "owl",
      color: "#E8505B",
      greeting: "Follow me, I can see the path.",
    },
    {
      id: "prism",
      name: "Hikari Prism",
      mascot: "Tama",
      animal: "jewel beetle",
      color: "#3FBF9B",
      greeting: "Let’s look at it another way.",
    },
    {
      id: "aurora",
      name: "Hikari Aurora",
      mascot: "Oro",
      animal: "snow hare",
      color: "#9A8CFF",
      greeting: "What if we made it beautiful?",
    },
    {
      id: "zenith",
      name: "Hikari Zenith",
      mascot: "Amane",
      animal: "crane",
      color: "#4DB5F5",
      greeting: "Let’s take the high view.",
    },
  ];
  const find = (id) => VERSIONS.find((v) => v.id === id) || VERSIONS[0];

  // ---------- Artwork ----------
  const eye = (x, y, r) =>
    `<g class="eye"><circle cx="${x}" cy="${y}" r="${r}" fill="${NIGHT}"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.32}" fill="${PAPER}"/></g>`;
  const eyes = (dx, y, r) => eye(-dx, y, r) + eye(dx, y, r);
  const mouth = (y) =>
    `<path class="smile" d="M-6 ${y}Q0 ${y + 6} 6 ${y}" fill="none" stroke="${NIGHT}" stroke-width="2.5" stroke-linecap="round"/>`;

  const ART = {
    spark: [
      `<circle cy="32" r="58" fill="#FFD23F" opacity=".14"/><circle cy="32" r="44" fill="#FFD23F" opacity=".22"/>`,
      `<g class="wing l"><ellipse cx="-42" cy="4" rx="34" ry="17" fill="#DCE8FF" opacity=".75" transform="rotate(24 -42 4)"/></g>
       <g class="wing r"><ellipse cx="42" cy="4" rx="34" ry="17" fill="#DCE8FF" opacity=".75" transform="rotate(-24 42 4)"/></g>
       <ellipse cy="30" rx="25" ry="32" fill="#FFD23F"/><path d="M-23 38Q0 48 23 38M-17 51Q0 60 17 51" fill="none" stroke="#E0A800" stroke-width="3" stroke-linecap="round"/>
       <path d="M-10 -44Q-14 -64 -28 -64M10 -44Q14 -64 28 -64" fill="none" stroke="#B9A7F0" stroke-width="3" stroke-linecap="round"/>
       <circle cx="-28" cy="-64" r="5" fill="#FFD23F"/><circle cx="28" cy="-64" r="5" fill="#FFD23F"/><circle cy="-20" r="29" fill="#B9A7F0"/>${eyes(11, -20, 6)}${mouth(-8)}`,
    ],
    ember: [
      `<circle cy="4" r="72" fill="#FF7A45" opacity=".16"/>`,
      `<ellipse cy="46" rx="40" ry="27" fill="#6C7090"/><ellipse cy="50" rx="23" ry="19" fill="#FF7A45"/>
       <circle cx="-36" cy="-34" r="13" fill="#6C7090"/><circle cx="36" cy="-34" r="13" fill="#6C7090"/><circle cx="-36" cy="-34" r="6" fill="#FF7A45"/><circle cx="36" cy="-34" r="6" fill="#FF7A45"/>
       <ellipse cy="-8" rx="48" ry="38" fill="${PAPER}"/><path d="M-30 -37Q-10 -46 -11 -20Q-12 6 -26 14Q-40 0 -30 -37ZM30 -37Q10 -46 11 -20Q12 6 26 14Q40 0 30 -37Z" fill="#6C7090"/>
       <path d="M0 -44Q9 -30 0 -12Q-9 -30 0 -44Z" fill="#FF7A45"/><circle cx="-22" cy="-10" r="8" fill="${PAPER}"/><circle cx="22" cy="-10" r="8" fill="${PAPER}"/>${eyes(22, -10, 5.5)}
       <ellipse cy="9" rx="7" ry="5" fill="${NIGHT}"/>${mouth(18)}<ellipse cx="-18" cy="70" rx="12" ry="6" fill="#8A8EAD"/><ellipse cx="18" cy="70" rx="12" ry="6" fill="#8A8EAD"/>`,
    ],
    lantern: [
      `<circle cy="22" r="70" fill="#FFE3A3" opacity=".16"/>`,
      `<path d="M-40 -34L-44 -62L-16 -48ZM40 -34L44 -62L16 -48Z" fill="#E8505B"/><path d="M-20 66V74M-12 66V74M12 66V74M20 66V74" stroke="#FFB457" stroke-width="4" stroke-linecap="round"/>
       <ellipse cy="8" rx="50" ry="60" fill="#E8505B"/><g class="wing l"><path d="M-49 4Q-66 30 -44 54Z" fill="#B93A48"/></g><g class="wing r"><path d="M49 4Q66 30 44 54Z" fill="#B93A48"/></g>
       <rect x="-28" y="8" width="56" height="46" rx="18" fill="#FFE3A3"/><path d="M-27 21H27M-28 31H28M-27 41H27" stroke="#E9B45C" stroke-width="2"/>
       <circle cx="-19" cy="-20" r="18" fill="${PAPER}"/><circle cx="19" cy="-20" r="18" fill="${PAPER}"/>${eyes(18, -20, 8.5)}<path d="M-6 -10H6L0 1Z" fill="#FFB457"/>`,
    ],
    prism: [
      `<circle cy="14" r="72" fill="#3FBF9B" opacity=".16"/>`,
      `<path d="M-42 2L-62 -8M-46 24L-68 26M-40 46L-58 60M42 2L62 -8M46 24L68 26M40 46L58 60" stroke="#8FE0C8" stroke-width="5" stroke-linecap="round"/>
       <path d="M-10 -52Q-14 -68 -26 -66M10 -52Q14 -68 26 -66" fill="none" stroke="#8FE0C8" stroke-width="3" stroke-linecap="round"/><circle cy="-30" r="27" fill="#8FE0C8"/>
       <path d="M0 -8L-34 0L-48 26L-32 56L0 70Z" fill="#3FBF9B"/><path d="M0 -8L34 0L48 26L32 56L0 70Z" fill="#2FA6A0"/>
       <path d="M0 -8L-34 0L-18 24Z" fill="#FFD23F"/><path d="M-34 0L-48 26L-18 24Z" fill="#FF9A62"/><path d="M-48 26L-32 56L-18 24Z" fill="#F0667A"/>
       <path d="M0 -8L34 0L18 24Z" fill="#8BE36B"/><path d="M34 0L48 26L18 24Z" fill="#4DB5F5"/><path d="M48 26L32 56L18 24Z" fill="#9A8CFF"/><path d="M0 -8V70" stroke="${NIGHT}" stroke-width="2.5"/>${eyes(11, -32, 6)}${mouth(-21)}`,
    ],
    aurora: [
      `<path d="M-92 -30Q-60 -62 -24 -44T40 -56T94 -40V-18Q62 -38 34 -30T-26 -20T-92 -4Z" fill="#9A8CFF" opacity=".4"/><path d="M-92 -8Q-50 -34 -10 -18T94 -14V4Q50 -10 10 2T-92 14Z" fill="#5FE0B5" opacity=".34"/>`,
      `<path d="M-14 -20Q-36 -52 -26 -72Q-10 -66 -4 -24ZM14 -20Q36 -52 26 -72Q10 -66 4 -24Z" fill="#E9E5FF"/><path d="M-13 -26Q-26 -50 -22 -63Q-12 -56 -8 -28Z" fill="#9A8CFF"/><path d="M13 -26Q26 -50 22 -63Q12 -56 8 -28Z" fill="#5FE0B5"/>
       <circle cx="34" cy="54" r="11" fill="${PAPER}"/><ellipse cy="48" rx="34" ry="27" fill="#E9E5FF"/><circle cy="4" r="33" fill="#F6F4FF"/>${eyes(13, 2, 6)}<path d="M-4 12H4L0 17Z" fill="#9A8CFF"/>${mouth(20)}
       <circle cx="-21" cy="13" r="5" fill="#9A8CFF" opacity=".4"/><circle cx="21" cy="13" r="5" fill="#5FE0B5" opacity=".6"/><ellipse cx="-15" cy="71" rx="14" ry="7" fill="${PAPER}"/><ellipse cx="15" cy="71" rx="14" ry="7" fill="${PAPER}"/>`,
    ],
    zenith: [
      `<circle cx="-8" cy="-14" r="54" fill="#4DB5F5" opacity=".22"/><circle cx="-8" cy="-14" r="54" fill="none" stroke="#FFD23F" stroke-width="3"/>`,
      `<path d="M4 50V78M20 48V78" stroke="#FFB457" stroke-width="4" stroke-linecap="round"/><path d="M-18 -34Q-34 -8 -14 14" fill="none" stroke="${PAPER}" stroke-width="15" stroke-linecap="round"/>
       <path d="M-24 14Q-14 -4 20 6Q48 14 66 34Q44 56 10 54Q-22 50 -24 14Z" fill="${PAPER}"/><g class="wing r"><path d="M4 14Q40 12 70 40Q56 46 50 44Q52 54 40 50Q36 58 26 50Q6 44 4 14Z" fill="#4DB5F5"/></g>
       <circle cx="-14" cy="-40" r="19" fill="${PAPER}"/><path d="M-28 -53Q-14 -66 0 -53Q-14 -48 -28 -53Z" fill="#FFD23F"/><path d="M-31 -42L-58 -34L-30 -31Z" fill="#FFB457"/>${eye(-19, -40, 5)}`,
    ],
  };

  // Occasion accessories: a jaunty hat drawn over the head, anchored to
  // spark's head position (circle cy=-20 r=29 above). Only spark is live
  // today — a future ART entry needs its own anchor added here before the
  // occasion skin applies to it, since the coordinates are hand-fit, not
  // computed from the art.
  const ACCESSORIES = {
    christmas: `<g class="accessory"><path d="M-20 -36Q-6 -70 26 -82Q40 -86 42 -70Q20 -66 2 -40Q-10 -34 -20 -36Z" fill="#E8505B"/><path d="M-20 -36Q4 -28 24 -36" fill="none" stroke="${PAPER}" stroke-width="8" stroke-linecap="round"/><circle cx="41" cy="-71" r="7" fill="${PAPER}"/></g>`,
    "new-year": `<g class="accessory"><path d="M-14 -40L4 -88L20 -38Z" fill="#9A8CFF"/><path d="M-14 -40L20 -38" stroke="${PAPER}" stroke-width="6" stroke-linecap="round"/><circle cx="4" cy="-88" r="5" fill="#FFD23F"/><circle cx="-4" cy="-62" r="2.6" fill="${PAPER}"/><circle cx="8" cy="-54" r="2.6" fill="${PAPER}"/><circle cx="-2" cy="-48" r="2.6" fill="${PAPER}"/></g>`,
  };

  const star = (x, y, n, c) =>
    `<g class="spark s${n}"><path d="M${x} ${y - 12}Q${x + 2} ${y - 2} ${x + 12} ${y}Q${x + 2} ${y + 2} ${x} ${y + 12}Q${x - 2} ${y + 2} ${x - 12} ${y}Q${x - 2} ${y - 2} ${x} ${y - 12}Z" fill="${c}"/></g>`;
  const SPARKS = (c) =>
    star(-66, -30, 1, c) + star(66, -44, 2, PAPER) + star(70, 6, 3, c);

  // ---------- <hikari-mascot> ----------
  const MASCOT_CSS = `
    :host{display:inline-block;width:96px;aspect-ratio:1;vertical-align:middle;line-height:0}
    :host([hidden]){display:none}
    svg{width:100%;height:100%;overflow:visible}
    .glow,.body{transform-origin:0 20px}
    .body{animation:float 3.6s ease-in-out infinite}
    .glow{animation:breathe 3.6s ease-in-out infinite}
    .eye{transform-box:fill-box;transform-origin:center;animation:blink 4.8s infinite}
    .wing{transform-box:fill-box}.wing.l{transform-origin:100% 30%}.wing.r{transform-origin:0 30%}
    .smile{transform-box:fill-box;transform-origin:center}
    .thinking .body{animation:ponder 1.8s ease-in-out infinite}
    .thinking .glow{animation:pulse .9s ease-in-out infinite alternate}
    .thinking .wing.l{animation:flapL .3s ease-in-out infinite alternate}
    .thinking .wing.r{animation:flapR .3s ease-in-out infinite alternate}
    .success .body{animation:hop .65s cubic-bezier(.3,1.5,.5,1) 2}
    .success .glow{animation:burst .65s ease-out 2}
    .error .body{animation:none;transform:rotate(-7deg)}
    .error .glow{animation:none;opacity:.25}
    .error .smile{transform:scaleY(-1)}
    .spark{opacity:0}
    .listening .body{animation:none;transform:rotate(5deg) translateY(-3px);transition:transform .25s}
    .listening .eye{animation:none;transform:scale(1.18)}
    .love .body{animation:hop .65s cubic-bezier(.3,1.5,.5,1) 2}
    .love .spark{animation:rise 1.5s ease-out both}.love .s2{animation-delay:.18s}.love .s3{animation-delay:.36s}
    :host([still]) *{animation:none!important}
    @keyframes rise{0%{opacity:0;transform:translateY(30px)}30%{opacity:1}100%{opacity:0;transform:translateY(-34px)}}
    @keyframes float{50%{transform:translateY(-4px)}}
    @keyframes breathe{50%{transform:scale(1.05);opacity:.75}}
    @keyframes blink{0%,95%,100%{transform:scaleY(1)}97.5%{transform:scaleY(.1)}}
    @keyframes ponder{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg) translateY(-3px)}}
    @keyframes pulse{from{transform:scale(.88);opacity:.5}to{transform:scale(1.12);opacity:1}}
    @keyframes flapL{to{transform:rotate(14deg)}}
    @keyframes flapR{to{transform:rotate(-14deg)}}
    @keyframes hop{0%,100%{transform:none}25%{transform:scale(1.08,.9)}55%{transform:translateY(-18px) scale(.96,1.06)}}
    @keyframes burst{50%{transform:scale(1.25);opacity:1}}
    @media (prefers-reduced-motion:reduce){*{animation:none!important}}`;

  class HikariMascot extends HTMLElement {
    static observedAttributes = ["version", "state", "label", "occasion"];
    connectedCallback() {
      this.render();
    }
    attributeChangedCallback() {
      if (this.isConnected) this.render();
    }
    render() {
      const v = find(this.getAttribute("version"));
      const s =
        ["listening", "thinking", "success", "love", "error"].find(
          (x) => x === this.getAttribute("state"),
        ) || "idle";
      const label = this.getAttribute("label");
      if (label === "") {
        this.setAttribute("aria-hidden", "true");
        this.removeAttribute("role");
      } else {
        this.removeAttribute("aria-hidden");
        this.setAttribute("role", "img");
        this.setAttribute("aria-label", label || `${v.mascot} the ${v.animal}`);
      }
      const accessory = v.id === "spark" ? ACCESSORIES[this.getAttribute("occasion")] || "" : "";
      const root = this.shadowRoot || this.attachShadow({ mode: "open" });
      const [glow, body] = ART[v.id];
      root.innerHTML = `<style>${MASCOT_CSS}</style><svg viewBox="-96 -94 192 192" class="${s}" aria-hidden="true"><g class="glow">${glow}</g><g class="body">${body}${accessory}</g>${SPARKS(v.color)}</svg>`;
    }
  }
  if (!customElements.get("hikari-mascot"))
    customElements.define("hikari-mascot", HikariMascot);

  // ---------- <hikari-backdrop> ----------
  const BACKDROP_CSS = `
    :host{position:absolute;inset:0;z-index:-1;overflow:hidden;pointer-events:none;user-select:none;--s:var(--hikari-strength,1)}
    :host([fixed]){position:fixed}:host([hidden]){display:none}
    .pattern{position:absolute;inset:-20px;opacity:calc(.2*var(--s));filter:blur(2px);background-size:220px 220px;background-position:0 0,110px 110px;
      -webkit-mask-image:radial-gradient(ellipse 48% 60% at 50% 50%,#0003 45%,#000);mask-image:radial-gradient(ellipse 48% 60% at 50% 50%,#0003 45%,#000)}
    .cover{position:absolute;width:min(68vmin,620px);aspect-ratio:1;opacity:calc(.5*var(--s));filter:blur(14px);animation:drift 16s ease-in-out infinite alternate;will-change:transform}
    .a{right:-9%;top:-8%}.b{left:-12%;bottom:-14%;animation-delay:-8s;opacity:calc(.3*var(--s))}
    .cover svg{width:100%;height:100%;overflow:visible}
    @keyframes drift{from{transform:translateY(-14px) rotate(-5deg)}to{transform:translateY(18px) rotate(6deg)}}
    @media (max-width:640px){.cover{opacity:calc(.32*var(--s))}.pattern{background-size:160px 160px;background-position:0 0,80px 80px}}
    @media (prefers-reduced-motion:reduce){.cover{animation:none}}
    .wash{position:absolute;inset:0;opacity:calc(.4*var(--s))}
    .wash.christmas{background:linear-gradient(180deg,#4DB5F533,transparent 60%)}
    .wash.new-year{background:linear-gradient(180deg,#9A8CFF33,transparent 60%)}
    .weather{position:absolute;inset:0;overflow:hidden}
    .flake{position:absolute;top:-8%;border-radius:50%;background:#EAF5FF;box-shadow:0 0 3px 1px #4DB5F559;opacity:.9;animation:snow linear infinite}
    .confetti{position:absolute;top:-8%;width:6px;height:9px;border-radius:1px;animation:confetti linear infinite}
    @keyframes snow{to{top:108%}}
    @keyframes confetti{to{top:108%;transform:rotate(360deg)}}
    @media (prefers-reduced-motion:reduce){.flake,.confetti{display:none}}`;
  const picture = (id, turn) => {
    const [glow, body] = ART[id];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220" viewBox="-220 -220 440 440"><g transform="translate(-110 -110) rotate(${turn})">${glow}${body}</g></svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  };
  const CONFETTI_COLORS = ["#FFD23F", "#9A8CFF", "#4DB5F5", "#3FBF9B", "#E8505B"];
  const particles = (occasion) =>
    Array.from({ length: 18 }, (_, i) => {
      const left = Math.round(Math.random() * 100);
      const delay = (Math.random() * 10).toFixed(2);
      const dur = (7 + Math.random() * 6).toFixed(2);
      const style = `left:${left}%;animation-delay:-${delay}s;animation-duration:${dur}s`;
      if (occasion === "christmas") {
        const size = (4 + Math.random() * 4).toFixed(1);
        return `<span class="flake" style="${style};width:${size}px;height:${size}px"></span>`;
      }
      const color = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
      return `<span class="confetti" style="${style};background:${color}"></span>`;
    }).join("");
  class HikariBackdrop extends HTMLElement {
    static observedAttributes = ["version", "look", "occasion"];
    connectedCallback() {
      this.setAttribute("aria-hidden", "true");
      this.render();
    }
    attributeChangedCallback() {
      if (this.isConnected) this.render();
    }
    render() {
      const root = this.shadowRoot || this.attachShadow({ mode: "open" });
      const occasion = this.getAttribute("occasion");
      if (occasion === "christmas" || occasion === "new-year") {
        root.innerHTML = `<style>${BACKDROP_CSS}</style><div class="wash ${occasion}"></div><div class="weather">${particles(occasion)}</div>`;
        return;
      }
      const { id } = find(this.getAttribute("version")),
        look = this.getAttribute("look");
      const art = `<svg viewBox="-96 -94 192 192">${ART[id].join("")}</svg>`;
      root.innerHTML =
        `<style>${BACKDROP_CSS}</style>` +
        (look === "cover" ? "" : '<div class="pattern"></div>') +
        (look === "pattern"
          ? ""
          : `<div class="cover a">${art}</div><div class="cover b">${art}</div>`);
      const p = root.querySelector(".pattern");
      if (p) p.style.backgroundImage = `${picture(id, -14)},${picture(id, 14)}`;
    }
  }
  if (!customElements.get("hikari-backdrop"))
    customElements.define("hikari-backdrop", HikariBackdrop);

  // ---------- The upgrade moment ----------
  const DIALOG_CSS = `
    dialog{box-sizing:border-box;width:min(480px,calc(100vw - 32px));max-height:calc(100dvh - 32px);overflow:auto;padding:28px;border:0;border-radius:24px;background:${NIGHT};color:${PAPER};font:16px/1.5 var(--hikari-font,Inter,system-ui,sans-serif);text-align:center;box-shadow:0 0 0 1px #ffffff24,0 24px 80px #0009}
    dialog::backdrop{background:#080914cc}
    .stage{position:relative;height:200px;margin-bottom:12px}
    .old,.new{position:absolute;bottom:0}
    .old{left:0;width:38%;animation:give 2.6s both}
    .new{right:0;width:60%;animation:wake 2.6s both}
    .old hikari-mascot,.new hikari-mascot{width:100%;max-width:200px}
    .orb{position:absolute;left:19%;top:50%;width:22px;height:22px;margin:-11px;border-radius:50%;background:#fff;box-shadow:0 0 14px 6px var(--c),0 0 44px 16px var(--c);animation:fly 2.6s both}
    .ring{position:absolute;right:30%;top:50%;width:120px;height:120px;margin:-60px;border-radius:50%;border:3px solid var(--c);animation:ring 2.6s both}
    h2{margin:0;font:700 28px/1.15 var(--hikari-heading,"Zen Maru Gothic",Inter,system-ui,sans-serif)}
    p{margin:8px 0 0}
    ul{margin:18px 0 0;padding:0;list-style:none;text-align:start;display:grid;gap:8px}
    li{position:relative;padding-inline-start:24px}
    li::before{content:"";position:absolute;inset-inline-start:4px;top:.5em;width:9px;height:9px;border-radius:50%;background:var(--c)}
    button{margin-top:22px;min-height:48px;width:100%;border:0;border-radius:14px;background:var(--c);color:${NIGHT};font:inherit;font-weight:700;cursor:pointer}
    button:focus-visible{outline:3px solid ${PAPER};outline-offset:3px}
    @keyframes give{0%,12%{transform:none;opacity:1}26%{transform:translateY(-14px)}40%{transform:none;opacity:1;filter:none}65%,100%{transform:scale(.8);opacity:.6;filter:saturate(.5)}}
    @keyframes fly{0%,20%{left:19%;transform:scale(0)}30%{left:19%;transform:scale(1)}46%{left:44%;transform:translateY(-70px) scale(1.2)}62%{left:70%;transform:scale(1);opacity:1}68%,100%{left:70%;transform:scale(3);opacity:0}}
    @keyframes wake{0%,60%{filter:grayscale(1) brightness(.32);transform:scale(.88)}70%{filter:brightness(1.5);transform:scale(1.08)}82%,100%{filter:none;transform:none}}
    @keyframes ring{0%,61%{transform:scale(.2);opacity:0}64%{opacity:1}100%{transform:scale(2);opacity:0}}
    @media (max-width:440px){.stage{height:160px}}
    @media (prefers-reduced-motion:reduce){.orb,.ring{display:none}.old,.new{animation:none}.old{opacity:.6;transform:scale(.8)}}`;

  function celebrate({ from = "spark", to, features = [], button } = {}) {
    const a = find(from),
      b = find(to);
    return new Promise((done) => {
      const host = document.createElement("div");
      const root = host.attachShadow({ mode: "open" });
      root.innerHTML = `<style>${DIALOG_CSS}</style>
        <dialog aria-labelledby="t" style="--c:${b.color}">
          <div class="stage" aria-hidden="true">
            <div class="old"><hikari-mascot label="" version="${a.id}"></hikari-mascot></div>
            <div class="new"><hikari-mascot label="" version="${b.id}"></hikari-mascot></div>
            <div class="ring"></div><div class="orb"></div>
          </div>
          <h2 id="t">Meet ${b.mascot}</h2>
          <p>${a.mascot} passed the light to ${b.mascot}. You’re now on ${b.name}.</p>
          <ul></ul><button></button>
        </dialog>`;
      const list = root.querySelector("ul");
      // textContent, so text from your CMS or API can never run as HTML
      for (const f of features)
        list.appendChild(document.createElement("li")).textContent = f;
      if (!features.length) list.remove();
      const btn = root.querySelector("button");
      btn.textContent = button || `Say hi to ${b.mascot}`;
      document.body.appendChild(host);
      const dialog = root.querySelector("dialog");
      btn.onclick = () => dialog.close();
      dialog.addEventListener("close", () => {
        host.remove();
        done();
      });
      dialog.showModal();
    });
  }

  const KEY = "hikari:last-seen-version";
  const load = () => {
    try {
      return localStorage.getItem(KEY);
    } catch {
      return null;
    }
  };
  const save = (id) => {
    try {
      localStorage.setItem(KEY, id);
    } catch {
      /* private mode */
    }
  };

  // lastSeen and onSeen are optional: pass them to remember this on your server,
  // so people don't see the same upgrade again on another device.
  async function announce({
    version,
    lastSeen = load(),
    features,
    onSeen,
  } = {}) {
    const now = VERSIONS.findIndex((v) => v.id === version);
    if (now < 0) throw new Error(`Unknown Hikari version: ${version}`);
    const before = VERSIONS.findIndex((v) => v.id === lastSeen);
    if (before === now) return false;
    save(version);
    onSeen?.(version);
    if (before < 0 || before > now) return false; // new user or rollback: nothing to celebrate
    await celebrate({ from: lastSeen, to: version, features });
    return true;
  }

  window.Hikari = { versions: VERSIONS, find, celebrate, announce };
})();
