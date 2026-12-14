import { CreateFamilyForm } from './create-form';

const STEPS = [
  ['Tap your family together', 'Roles, interests and budgets come as chips.'],
  ['The factory builds and checks each invite', 'Review the invites and approve them when you’re ready.'],
  ['Everyone unwraps theirs', 'Send each person their own link. They unwrap it and RSVP in one tap.'],
];

function Arrow() {
  return (
    <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false">
      <path d="M4 10h11m-4-4 4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function InvitationFactory() {
  return (
    <div className="cf-factory" data-enter>
      <svg viewBox="0 0 680 610" role="img" aria-labelledby="factory-title factory-description" focusable="false">
        <title id="factory-title">The personal invitation factory</title>
        <desc id="factory-description">One family note goes into a festive factory and becomes three different invitations: a recipe book, a match ticket, and an adventure map.</desc>
        <defs>
          <linearGradient id="factory-red" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#b41f35" />
            <stop offset="1" stopColor="#7f1022" />
          </linearGradient>
          <linearGradient id="factory-gold" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#f2d98d" />
            <stop offset=".55" stopColor="#d6a73e" />
            <stop offset="1" stopColor="#9c7119" />
          </linearGradient>
        </defs>

        <path d="M74 479C178 554 453 570 610 454" fill="none" stroke="#f2d98d" strokeWidth="2" strokeDasharray="3 12" strokeLinecap="round" opacity=".45" />
        <circle cx="527" cy="166" r="115" fill="#d6a73e" opacity=".12" />
        <path d="M530 39v34m0 186v34M402 166h34m186 0h34M440 76l24 24m128 128 24 24m0-176-24 24M464 228l-24 24" stroke="#f2d98d" strokeWidth="3" strokeLinecap="round" opacity=".5" />

        <g transform="translate(36 118) rotate(-8 100 75)">
          <rect x="7" y="9" width="202" height="142" rx="8" fill="#10291f" opacity=".25" />
          <rect width="202" height="142" rx="8" fill="#fbf5ea" />
          <path d="M22 31h158M22 105h158" stroke="#dfd1bf" />
          <text x="22" y="23" fill="#a3172b" fontSize="11" fontWeight="700" letterSpacing="1.5">ONE LITTLE LINE</text>
          <text x="22" y="60" fill="#2b1b15" fontSize="17" fontWeight="700">Mum: loves baking,</text>
          <text x="22" y="83" fill="#2b1b15" fontSize="17">apple pie, vegetarian</text>
          <path d="m163 119 4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1Z" fill="#d6a73e" />
        </g>

        <path d="M209 249h68" stroke="#d6a73e" strokeWidth="8" strokeLinecap="round" />
        <path d="m259 234 22 15-22 15" fill="none" stroke="#f2d98d" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />

        <g transform="translate(235 94)">
          <path d="m30 43 280 31v214L30 258Z" fill="#7f1022" />
          <rect x="18" y="21" width="270" height="237" rx="24" fill="url(#factory-red)" />
          <path d="M42 21h222c13 0 24 11 24 24v28H18V45c0-13 11-24 24-24Z" fill="#a3172b" />
          <rect x="47" y="102" width="211" height="72" rx="12" fill="#10291f" />
          <rect x="59" y="115" width="187" height="45" rx="7" fill="#2b1b15" />
          <path d="M70 174h165l-20 46H90Z" fill="#d6a73e" />
          <path d="M90 174h125l-12 28h-99Z" fill="#f2d98d" />
          <circle cx="59" cy="57" r="12" fill="url(#factory-gold)" />
          <circle cx="97" cy="57" r="12" fill="#fbf5ea" opacity=".85" />
          <path d="M138 57h108" stroke="#f2d98d" strokeWidth="5" strokeLinecap="round" />
          <text x="49" y="211" fill="#fbf5ea" fontSize="13" fontWeight="700" letterSpacing="2">PERSONAL PARCEL PRESS</text>
          <g className="cf-press">
            <rect x="122" y="-9" width="61" height="96" rx="12" fill="url(#factory-gold)" />
            <rect x="101" y="73" width="103" height="25" rx="9" fill="#f2d98d" />
            <path d="M152-9v-36" stroke="#d6a73e" strokeWidth="13" strokeLinecap="round" />
            <circle cx="152" cy="-52" r="20" fill="#f2d98d" />
          </g>
        </g>

        <g transform="translate(60 372) rotate(-8 92 70)">
          <g className="cf-ticket cf-ticket-one">
            <rect x="7" y="9" width="185" height="142" rx="12" fill="#10291f" opacity=".28" />
            <rect width="185" height="142" rx="12" fill="#fbf5ea" />
            <rect x="13" y="13" width="159" height="116" rx="7" fill="none" stroke="#a3172b" strokeWidth="2" />
            <path d="M27 25v92" stroke="#a3172b" strokeWidth="2" />
            <text x="43" y="38" fill="#a3172b" fontSize="12" fontWeight="700" letterSpacing="1">MARIGOLD’S</text>
            <text x="43" y="60" fill="#2b1b15" fontSize="20" fontWeight="700">Recipe book</text>
            <path d="M72 100c0-20 60-20 60 0Z" fill="#d6a73e" />
            <path d="M69 100h66" stroke="#a3172b" strokeWidth="5" strokeLinecap="round" />
            <path d="M87 83c8-12 24-12 32 0" fill="none" stroke="#a3172b" strokeWidth="3" />
          </g>
        </g>

        <g transform="translate(256 424) rotate(3 92 70)">
          <g className="cf-ticket cf-ticket-two">
            <rect x="7" y="9" width="185" height="142" rx="12" fill="#10291f" opacity=".28" />
            <rect width="185" height="142" rx="12" fill="#14532f" />
            <path d="M0 28h185M0 113h185" stroke="#fbf5ea" strokeWidth="9" />
            <path d="M0 39h185M0 102h185" stroke="#a3172b" strokeWidth="8" />
            <rect x="15" y="47" width="155" height="49" rx="4" fill="#fbf5ea" />
            <text x="28" y="66" fill="#14532f" fontSize="11" fontWeight="700" letterSpacing="1">RUFUS · MATCH DAY</text>
            <text x="28" y="87" fill="#a3172b" fontSize="20" fontWeight="800">HOME FIXTURE</text>
            <path d="M148 0v142" stroke="#f2d98d" strokeWidth="2" strokeDasharray="4 5" />
          </g>
        </g>

        <g transform="translate(451 345) rotate(10 82 83)">
          <g className="cf-ticket cf-ticket-three">
            <rect x="7" y="9" width="166" height="166" rx="12" fill="#10291f" opacity=".28" />
            <rect width="166" height="166" rx="12" fill="#131f4e" />
            <path d="m16 136 43-60 26 30 24-43 41 73Z" fill="#2c3a75" />
            <path d="m16 136 43-60 26 30 24-43 41 73" fill="none" stroke="#ffd873" strokeWidth="3" strokeLinejoin="round" />
            <circle cx="122" cy="37" r="16" fill="#ffd873" />
            <path d="m37 23 3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1Z" fill="#fbf5ea" />
            <text x="20" y="62" fill="#ffd873" fontSize="11" fontWeight="700" letterSpacing="1">OZZIE’S</text>
            <text x="20" y="82" fill="#fbf5ea" fontSize="18" fontWeight="700">Holiday quest</text>
          </g>
        </g>
      </svg>
    </div>
  );
}

const LANDING_STYLES = String.raw`
.cf-landing{--cf-ease:var(--ease-out,cubic-bezier(.23,1,.32,1));background:var(--cream);color:var(--ink)}
.cf-landing *{scrollbar-color:var(--red) var(--tissue)}
.cf-nav{display:flex;align-items:center;justify-content:space-between;gap:24px;padding-block:24px;border-bottom:1px solid #fbf5ea2e;position:relative;z-index:2}
.cf-wordmark{display:inline-flex;align-items:center;gap:10px;color:var(--cream);text-decoration:none;font:650 1.05rem var(--display);letter-spacing:-.01em}
.cf-wordmark svg{width:30px;height:30px;color:var(--gold)}
.cf-nav-note{margin:0;color:var(--tissue);font-size:.78rem;letter-spacing:.08em;text-transform:uppercase}
.cf-hero.parcel-stage{min-height:100svh;background:radial-gradient(ellipse at 78% 38%,#2d6a50,var(--green) 50%,var(--green-dark) 100%);display:flex;flex-direction:column}
.cf-hero-grid{flex:1;display:grid;grid-template-columns:minmax(0,.88fr) minmax(0,1.12fr);align-items:center;gap:clamp(24px,4vw,70px);padding-block:clamp(40px,6vh,72px);width:100%;max-width:1280px}
.cf-hero-copy{position:relative;z-index:1}
.cf-hero h1{font-size:clamp(3.6rem,7vw,6rem);line-height:.91;letter-spacing:-.04em;margin:0 0 28px;text-wrap:balance;max-width:8ch;font-variation-settings:'SOFT' 70}
.cf-hero h1 em{display:inline-block;color:#f2d98d;font-weight:500}
.cf-hero .lede{font-size:clamp(1rem,1.4vw,1.18rem);line-height:1.6;max-width:36ch;margin:0 0 30px;color:var(--tissue)}
.cf-hero-actions{display:flex;align-items:center;gap:20px;flex-wrap:wrap}
.cf-hero .btn.parcel-cta{display:inline-flex;gap:12px;padding:14px 22px;background:var(--cream);color:var(--red-dark);border-color:var(--cream)}
.cf-hero .btn.parcel-cta svg{flex:none}
.cf-hero-fact{font-size:.78rem;max-width:15ch;line-height:1.45;color:var(--tissue)}
.cf-factory{width:100%;max-width:680px;justify-self:end;position:relative}
.cf-factory svg{display:block;width:100%;height:auto;overflow:visible}
.cf-how{max-width:1280px;padding-block:clamp(72px,9vw,128px)}
.cf-section-heading{display:grid;grid-template-columns:1fr 1fr;align-items:end;gap:32px;margin-bottom:52px}
.cf-section-heading h2{font-size:clamp(3rem,6vw,5.4rem);line-height:.94;letter-spacing:-.04em;color:var(--red-dark);margin:0}
.cf-section-heading p{max-width:34ch;justify-self:end;margin:0;color:var(--muted);font-size:1.05rem}
.cf-steps{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(24px,4vw,58px);counter-reset:steps}
.cf-steps li{position:relative;border-top:2px solid var(--ink);padding-top:24px;display:grid;grid-template-columns:auto 1fr;column-gap:18px;align-content:start}
.cf-steps li:not(:last-child)::after{content:'';position:absolute;right:calc(clamp(24px,4vw,58px)/-2);top:-7px;width:12px;height:12px;border-top:2px solid var(--ink);border-right:2px solid var(--ink);transform:rotate(45deg);background:var(--cream)}
.cf-step-number{grid-row:span 2;font:italic 600 2.4rem/1 var(--display);color:var(--red)}
.cf-steps h3{font-size:1.35rem;line-height:1.15;margin:0 0 10px;color:var(--ink)}
.cf-steps p{margin:0;color:var(--muted);font-size:.94rem;line-height:1.55}
.cf-compose{background:var(--red-dark);color:var(--cream);scroll-margin-top:0;padding-block:clamp(64px,8vw,108px)}
.cf-compose-grid{max-width:1280px;display:grid;grid-template-columns:minmax(0,.78fr) minmax(0,1.22fr);gap:clamp(48px,8vw,120px);align-items:start}
.cf-compose-intro{position:sticky;top:36px}
.cf-compose h2{font-size:clamp(3rem,5.5vw,5rem);line-height:.96;letter-spacing:-.04em;color:var(--cream);margin:0 0 24px;text-wrap:balance}
.cf-compose-intro>p{color:var(--tissue);max-width:31ch;font-size:1.04rem}
.cf-compose-detail{margin-top:40px;padding-top:20px;border-top:1px solid #fbf5ea45;display:flex;gap:14px;align-items:center;color:var(--tissue);font-size:.85rem}
.cf-compose-detail svg{flex:none;color:var(--gold)}
.cf-form-wrap{min-width:0}
.cf-entry{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(0,1fr);gap:22px;align-items:start}
.cf-chat{display:flex;flex-direction:column;gap:14px;min-width:0}
.cf-chat-log{display:flex;flex-direction:column;gap:12px;max-height:540px;overflow-y:auto;padding:6px;scrollbar-width:thin}
.cf-msg{max-width:88%;padding:14px 18px;border-radius:18px;line-height:1.55;font-size:.98rem}
.cf-msg p{margin:0}
.cf-msg-assistant{align-self:flex-start;background:var(--cream);color:var(--ink);border-bottom-left-radius:6px}
.cf-msg-user{align-self:flex-end;background:var(--green);color:var(--cream);border-bottom-right-radius:6px}
.cf-chip-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.cf-chip{border:1.5px solid var(--green);background:#fffdf8;color:var(--green-dark);border-radius:999px;padding:9px 16px;font:600 .92rem var(--body);cursor:pointer;min-height:44px}
.cf-chip[aria-pressed="true"]{background:var(--green);color:var(--cream)}
.cf-chip:disabled{opacity:.55;cursor:default}
.cf-chip[aria-pressed="true"]::before{content:'✓';margin-right:7px;font-weight:800;font-size:.82em;line-height:0}
.cf-role{display:inline-flex;align-items:stretch}
.cf-role:has(.cf-role-count) .cf-role-toggle{border-radius:999px 8px 8px 999px}
.cf-role-count{display:inline-flex;align-items:center;gap:1px;background:var(--green);border:1.5px solid var(--green);border-left-color:#fbf5ea55;border-radius:8px 999px 999px 8px;color:var(--cream);padding:2px 6px 2px 8px}
.cf-role-count button{background:none;border:none;color:var(--cream);font:700 1rem var(--body);min-width:40px;min-height:40px;border-radius:999px;cursor:pointer;line-height:1;padding:0}
.cf-role-count button:disabled{opacity:.45;cursor:default}
.cf-role-n{font:700 .78rem var(--body);letter-spacing:.05em;min-width:2.2ch;text-align:center}
@media (hover:hover) and (pointer:fine){.cf-role-count button:hover:not(:disabled){background:#fbf5ea2b}}
.cf-chip-action{background:var(--gold);border-color:var(--gold);color:var(--green-dark);font-weight:700}
.cf-chip-group{margin-top:14px}
.cf-chip-group>span{display:block;font:700 .72rem var(--body);letter-spacing:.1em;text-transform:uppercase;color:var(--muted);margin-bottom:6px}
.cf-chip-actions{margin-top:16px}
.cf-chat-input{display:flex;gap:10px}
.cf-chat-input input{flex:1;min-width:0;background:var(--cream);border:2px solid transparent;border-radius:999px;padding:13px 20px;font:400 1rem var(--body);color:var(--ink);caret-color:var(--red)}
.cf-chat-input input::placeholder{color:#6f5c50;opacity:1}
.cf-chat-input input:focus{border-color:var(--gold);outline-color:var(--gold)}
.cf-send{flex:none;width:48px;height:48px;border-radius:50%;background:var(--gold);border:1.5px solid var(--gold);color:var(--green-dark);display:inline-flex;align-items:center;justify-content:center;cursor:pointer}
.cf-send:disabled{opacity:.55;cursor:default}
.cf-summary{background:#fbf5ea14;border:1px solid #fbf5ea33;border-radius:18px;padding:20px;position:sticky;top:36px}
.cf-summary h3{margin:0 0 12px;color:var(--cream);font:600 1.3rem var(--display)}
.cf-summary-empty{margin:0;color:var(--tissue);font-size:.92rem}
.cf-summary-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}
.cf-summary-list li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 8px;align-items:center;background:#fbf5ea10;border-radius:12px;padding:8px 10px}
.cf-summary-name{grid-column:1;background:transparent;border:none;border-bottom:1px dashed #fbf5ea55;color:var(--cream);font:600 1rem var(--display);padding:2px 4px;min-width:0}
.cf-summary-name:focus{outline-color:var(--gold);border-bottom-style:solid}
.cf-summary-meta{grid-column:1;font-size:.8rem;color:var(--tissue)}
.cf-summary-remove{grid-column:2;grid-row:1/span 2;background:none;border:none;color:var(--gold);font-size:1.25rem;line-height:1;cursor:pointer;min-width:44px;min-height:44px}
.cf-summary-count{margin:14px 0 10px;color:var(--tissue);font-size:.85rem}
.cf-build{width:100%;justify-content:center;display:inline-flex;align-items:center;gap:12px;background:var(--gold);border-color:var(--gold);color:var(--green-dark);padding:14px 24px}
.cf-summary-mobile{display:none}
.cf-seed{grid-column:1/-1;justify-self:start;background:none;border:1.5px dashed #f5ead766;color:var(--tissue);border-radius:999px;padding:12px 20px;font:600 .92rem var(--body);cursor:pointer;min-height:44px}
.cf-seed:disabled{opacity:.55;cursor:default}
.cf-footer{display:flex;justify-content:space-between;gap:20px;max-width:1280px;padding-block:26px;color:var(--muted);font-size:.78rem}
.cf-footer p{margin:0}
@media (prefers-reduced-motion:no-preference){
  .cf-hero-copy{animation:cf-copy-in .65s var(--cf-ease) both}
  .cf-factory{animation:cf-factory-in .7s var(--cf-ease) .12s both}
  .cf-press{animation:cf-press .65s var(--cf-ease) .65s both}
  .cf-ticket{transform-box:fill-box;transform-origin:center;animation:cf-deal .55s var(--cf-ease) both}
  .cf-ticket-one{animation-delay:.85s}.cf-ticket-two{animation-delay:.93s}.cf-ticket-three{animation-delay:1.01s}
  .cf-landing .btn{transition:transform 160ms var(--cf-ease),background-color 160ms ease,color 160ms ease,border-color 160ms ease}
  .cf-msg{animation:cf-deal .45s var(--cf-ease) both}
  .cf-chip,.cf-send,.cf-seed{transition:transform 160ms var(--cf-ease),background-color 160ms var(--cf-ease),color 160ms var(--cf-ease)}
  .cf-landing .btn:active{transform:scale(.97)}
}
@media (hover:hover) and (pointer:fine){
  .cf-hero .btn.parcel-cta:hover{background:#f5e2b6}
  .cf-hero .btn.parcel-cta:hover svg{transform:translateX(3px)}
  .cf-chip:hover{transform:translateY(-2px)}
  .cf-send:hover{transform:translateY(-2px)}
  .cf-seed:hover{color:var(--cream);border-color:var(--cream)}
  .cf-wordmark:hover{text-decoration:underline;text-underline-offset:5px}
}
@media (prefers-reduced-motion:no-preference) and (hover:hover) and (pointer:fine){.cf-hero .btn.parcel-cta svg{transition:transform 160ms var(--cf-ease)}}
@keyframes cf-copy-in{from{opacity:0;transform:translateY(18px);clip-path:inset(0 0 22% 0)}to{opacity:1;transform:translateY(0);clip-path:inset(0)}}
@keyframes cf-factory-in{from{opacity:0;transform:translateY(20px) scale(.97)}to{opacity:1;transform:translateY(0) scale(1)}}
@keyframes cf-press{0%,100%{transform:translateY(0)}45%{transform:translateY(24px)}}
@keyframes cf-deal{from{opacity:0;transform:translateY(-26px) scale(.96)}to{opacity:1;transform:translateY(0) scale(1)}}
@media (max-width:900px){
  .cf-hero-grid{grid-template-columns:1fr 1fr;gap:12px}.cf-hero h1{font-size:clamp(3rem,8vw,4.8rem)}
  .cf-compose-grid{gap:48px}.cf-section-heading{grid-template-columns:1.2fr .8fr}
}
@media (max-width:700px){
  .cf-nav-note{display:none}.cf-nav{padding-block:18px}
  .cf-hero-grid{grid-template-columns:1fr;padding-block:48px 28px;gap:34px}
  .cf-hero h1{font-size:clamp(3.45rem,16vw,5rem);max-width:8ch;margin-bottom:24px}
  .cf-hero .lede{max-width:34ch}.cf-factory{max-width:520px;justify-self:center;margin-top:-8px}
  .cf-hero-fact{max-width:none}.cf-hero-actions{gap:16px}
  .cf-section-heading{grid-template-columns:1fr;gap:20px;margin-bottom:38px}.cf-section-heading p{justify-self:start}
  .cf-steps{grid-template-columns:1fr;gap:30px}.cf-steps li:not(:last-child)::after{display:none}
  .cf-compose-grid{grid-template-columns:1fr;gap:36px}.cf-compose-intro{position:static}.cf-compose-detail{margin-top:24px}
  .cf-compose h2{max-width:9ch}
  .cf-entry{grid-template-columns:1fr}
  .cf-summary{display:none}
  .cf-summary-mobile{display:block;position:static;padding:6px 16px}
  .cf-summary-mobile summary{cursor:pointer;color:var(--cream);font:600 1.05rem var(--display);padding:12px 0;min-height:44px}
  .cf-summary-mobile[open]{padding-bottom:16px}
  .cf-seed{justify-self:stretch;text-align:center}
  .cf-footer{flex-direction:column;gap:8px}
}
@media (max-width:390px){.cf-hero h1{font-size:3.4rem}.cf-hero .btn.parcel-cta{width:100%;justify-content:center}.cf-factory{margin-inline:-12px;width:calc(100% + 24px)}}
`;

export default function Home() {
  return (
    <div className="landing cf-landing">
      <style>{LANDING_STYLES}</style>
      <header className="parcel-stage cf-hero" id="top">
        <nav className="content-wrap cf-nav" aria-label="Christmas Factory">
          <a className="cf-wordmark" href="#top">
            <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">
              <path d="M5 12h22v16H5zM3 7h26v7H3zM16 7v21" fill="none" stroke="currentColor" strokeWidth="2" />
              <path d="M16 7C9 7 7 2 10 1c3-1 6 3 6 6Zm0 0c7 0 9-5 6-6-3-1-6 3-6 6Z" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
            Christmas Factory
          </a>
          <p className="cf-nav-note">Personal invites, one line at a time</p>
        </nav>
        <div className="content-wrap cf-hero-grid">
          <div className="cf-hero-copy" data-enter>
            <h1>Everyone&apos;s<br /> flying <em>home.</em></h1>
            <p className="lede">Make Christmas invites that feel like opening a present. Each one starts with something that person loves.</p>
            <div className="cf-hero-actions">
              <a className="btn parcel-cta" href="#guest-list">Start your guest list <Arrow /></a>
              <span className="cf-hero-fact">3–20 people · taps, not typing</span>
            </div>
          </div>
          <InvitationFactory />
        </div>
      </header>

      <section className="content-wrap cf-how" aria-labelledby="how-it-works">
        <div className="cf-section-heading">
          <h2 id="how-it-works">How it works</h2>
          <p>The little things you know become the invite they unwrap. Nothing generic about it.</p>
        </div>
        <ol className="cf-steps">
          {STEPS.map(([title, description], index) => (
            <li key={title}>
              <span className="cf-step-number" aria-hidden="true">0{index + 1}</span>
              <h3>{title}</h3>
              <p>{description}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="cf-compose" id="guest-list" aria-labelledby="guest-list-heading">
        <div className="content-wrap cf-compose-grid">
          <div className="cf-compose-intro">
            <h2 id="guest-list-heading">Who&apos;s coming home?</h2>
            <p>A short chat builds the list. Tap who’s coming, pick what they love — no forms, no typing unless you want it.</p>
            <div className="cf-compose-detail">
              <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" focusable="false">
                <path d="M12 3 5 6v5c0 4.6 2.8 8 7 10 4.2-2 7-5.4 7-10V6Z" fill="none" stroke="currentColor" strokeWidth="1.8" />
                <path d="m9 12 2 2 4-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>Every invite is checked before you approve it.</span>
            </div>
          </div>
          <div className="cf-form-wrap">
            <CreateFamilyForm />
          </div>
        </div>
      </section>
      <footer className="content-wrap cf-footer">
        <p>Christmas Factory</p>
        <p>Made for the people who make Christmas happen.</p>
      </footer>
    </div>
  );
}
