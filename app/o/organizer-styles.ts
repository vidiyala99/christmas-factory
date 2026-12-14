export const ORGANIZER_STYLES = String.raw`
.wrap:has(> .cf-organizer){max-width:1280px;padding:24px clamp(18px,4vw,40px) 56px}
.cf-organizer{--cf-ease:var(--ease-out,cubic-bezier(.23,1,.32,1));color:var(--ink);font-size:16px}
.cf-organizer p{margin-bottom:0}
.cf-org-hero{background:radial-gradient(ellipse at 85% 10%,#2d6a50,var(--green) 55%,var(--green-dark));color:var(--cream);border-radius:16px;overflow:hidden;box-shadow:0 22px 44px -34px #10291f}
.cf-org-heading{padding:clamp(28px,5vw,58px);padding-bottom:clamp(26px,4vw,42px)}
.cf-org-topline{display:flex;justify-content:space-between;gap:16px;align-items:center;margin-bottom:clamp(36px,6vw,64px);font-size:.8rem;color:var(--tissue)}
.cf-org-topline a{color:var(--cream);font:600 1rem var(--display);text-decoration:none}
.cf-org-topline a:hover{text-decoration:underline;text-underline-offset:5px}
.cf-org-heading h1{color:var(--cream);font-size:clamp(2.8rem,6vw,5.2rem);line-height:.96;letter-spacing:-.04em;max-width:12ch;margin:0 0 22px;text-wrap:balance}
.cf-org-heading .lede{color:var(--tissue);max-width:57ch;line-height:1.6;font-size:1rem}
.cf-dispatch{display:grid;grid-template-columns:1fr auto;align-items:center;gap:28px;padding:24px clamp(28px,5vw,58px);border-top:1px solid #fbf5ea38;background:#10291f38}
.cf-dispatch h2{color:var(--cream);font:600 1.35rem var(--display);margin:0 0 8px}
.cf-dispatch .hint{color:var(--tissue);font-size:.85rem}
.cf-dispatch-main{display:flex;align-items:center;gap:28px}
.cf-org-counts{list-style:none;padding:0;margin:0;display:flex;gap:20px;flex-wrap:wrap}
.cf-org-counts li{display:flex;align-items:baseline;gap:6px;color:var(--tissue);font-size:.75rem}
.cf-org-counts strong{color:var(--gold);font:600 1.25rem var(--display);font-variant-numeric:tabular-nums}
.cf-organizer .btn{display:inline-flex;align-items:center;justify-content:center;text-decoration:none;min-height:44px;white-space:nowrap}
.cf-organizer .btn.primary{background:var(--gold);border-color:var(--gold);color:var(--green-dark)}
.cf-organizer .btn.primary:hover{background:var(--cream);border-color:var(--cream)}
.cf-organizer .btn:not(.primary){background:var(--cream);color:var(--red-dark);border-color:var(--line)}
.cf-organizer .btn.small{padding:9px 14px;font-size:.78rem}
.cf-organizer :focus-visible{outline-color:var(--red)}
.cf-organizer .cf-org-hero :focus-visible{outline-color:var(--gold)}
.cf-org-notice{margin:20px 0 0;border:1px solid #ecd49a;border-radius:12px;background:#fff6e0;padding:16px 18px;color:var(--ink);line-height:1.55}
.cf-org-layout{display:grid;grid-template-columns:minmax(0,1.8fr) minmax(270px,.8fr);gap:24px;align-items:start;margin-top:24px}
.cf-org-panel{border:1px solid var(--line);border-radius:16px;background:#fffdf8;padding:clamp(20px,3vw,32px)}
.cf-org-panel-heading{display:flex;justify-content:space-between;align-items:baseline;gap:16px;padding-bottom:20px;border-bottom:2px solid var(--ink);margin-bottom:0}
.cf-org-panel h2{font-size:clamp(1.8rem,3vw,2.5rem);letter-spacing:-.025em;color:var(--red-dark);margin:0}
.cf-org-panel-heading p{color:var(--muted);font-size:.8rem;font-variant-numeric:tabular-nums}
.cf-organizer .people{margin:0}
.cf-organizer .people>li{padding:22px 0;border-bottom:1px solid var(--line)}
.cf-organizer .people>li:last-child{padding-bottom:0}
.cf-person-head{display:flex;justify-content:space-between;align-items:flex-start;gap:18px}
.cf-person-identity{display:flex;gap:8px 12px;align-items:center;flex-wrap:wrap;min-width:0}
.cf-organizer .guest-name{font-size:1.35rem;color:var(--ink);line-height:1.15}
.cf-person-actions{display:flex;gap:8px;flex:none}
.cf-organizer .badge{font-size:.65rem;letter-spacing:.05em;padding:4px 9px;line-height:1.2}
.cf-organizer .badge.waiting{background:#eee7dc;color:#51483f}
.cf-organizer .badge.answered{background:#fbecc9;color:#67480c}
.cf-organizer .badge.ready,.cf-organizer .badge.rsvp,.cf-organizer .badge.lead{background:#d6eddf;color:#123d2c}
.cf-organizer .badge.blocked{background:#f8d6d6;color:#861212}
.cf-organizer .badge.rebuilt{background:#e6e0f4;color:#44336d}
.cf-organizer .profile-chips{gap:6px;margin-top:12px}
.cf-organizer .profile-chips span{background:var(--tissue);color:var(--muted);padding:4px 9px;font-size:.72rem;line-height:1.3}
.cf-organizer .reasons{color:#8d1515;background:#fff0ec;border-radius:10px;padding:12px 12px 12px 32px;margin:14px 0 0;line-height:1.5}
.cf-person-engagement{margin-top:14px;padding:14px 16px;border-radius:12px;background:#f5f0e6;border:1px solid var(--line)}
.cf-engagement-badges{display:flex;gap:6px;flex-wrap:wrap}
.cf-organizer .badge.opened,.cf-organizer .badge.explored,.cf-organizer .badge.added{background:#d6eddf;color:#123d2c}
.cf-organizer .badge.not-opened{background:#eee7dc;color:#6b625a}
.cf-engagement-meta{margin:10px 0 0;color:var(--muted);font-size:.78rem;line-height:1.55}
.cf-self-reported{margin-top:12px;padding-top:12px;border-top:1px solid #d8ccb9}
.cf-self-reported .eyebrow{margin:0;color:var(--green);font-size:.65rem}
.cf-self-reported .profile-chips{margin-top:8px}
.cf-self-reported .profile-chips span{background:#fffdf8;color:var(--green-dark)}
.cf-gift-ideas{margin:10px 0 0;color:var(--ink);font-size:.82rem;line-height:1.55;white-space:pre-wrap;overflow-wrap:anywhere}
.cf-org-retry{margin-top:22px;padding-top:20px;border-top:1px solid var(--line)}
.cf-org-aside{position:sticky;top:20px;display:grid;gap:16px}
.cf-org-add{background:var(--tissue);border-color:#cdbfa8}
.cf-org-add h2{font-size:2rem;margin-bottom:12px}
.cf-org-add>.hint{color:var(--muted);line-height:1.55;margin-bottom:22px;font-size:.88rem}
.cf-org-add form{gap:14px}
.cf-org-add .label{font-size:.88rem;line-height:1.45}
.cf-org-add input{background:var(--cream);border:1px solid #cdbfa8;min-height:48px;caret-color:var(--red)}
.cf-org-add .btn{width:100%;background:var(--green)!important;border-color:var(--green)!important;color:#fff!important}
.cf-org-add .ok{line-height:1.45;font-size:.85rem}
.cf-org-privacy{border:1px solid var(--line);border-radius:12px;padding:16px;color:var(--muted);font-size:.78rem;line-height:1.55;background:var(--cream)}
.cf-org-privacy strong{display:block;color:var(--ink);margin-bottom:4px}
.cf-org-footer{color:var(--muted);font-size:.75rem;text-align:left;margin-top:24px;line-height:1.55}
.cf-org-preview-header{margin-bottom:24px}
.cf-org-preview-header .cf-org-heading{padding-bottom:clamp(28px,5vw,58px)}
.cf-org-back{display:inline-flex;align-items:center;gap:8px;color:var(--gold)!important;font:700 .8rem var(--body)!important;text-underline-offset:4px}
.cf-org-preview .preview-station{padding:clamp(30px,5vw,54px) 0;border-bottom:1px solid var(--line)}
.cf-org-preview .preview-station:last-child{border-bottom:0}
.cf-org-preview .preview-station>h2{font-size:clamp(2rem,4vw,3.4rem);letter-spacing:-.03em;color:var(--red-dark);margin:10px 0 26px}
.cf-org-preview .invite-kicker{color:var(--red)}
.cf-org-preview .masked{background:var(--tissue);border:1px dashed #b9a68d;border-radius:12px;color:var(--muted);padding:28px;text-align:left}
.cf-org-preview .masked .eyebrow{color:var(--red);margin-bottom:8px}
.cf-org-preview .parcel-note{border:1px solid var(--line);border-radius:16px;background:var(--tissue);padding:clamp(24px,4vw,38px)}
.cf-org-preview .parcel-note h2{font-size:2rem;color:var(--red-dark);margin-bottom:12px}
@media (prefers-reduced-motion:no-preference){
  .cf-organizer .btn{transition:transform 160ms var(--cf-ease),background-color 160ms ease,color 160ms ease,border-color 160ms ease}
  .cf-organizer .btn:active{transform:scale(.97)}
  .cf-org-hero{animation:cf-org-enter .45s var(--cf-ease) both}
}
@keyframes cf-org-enter{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
@media (max-width:980px){
  .cf-org-layout{grid-template-columns:1fr}.cf-org-aside{position:static;grid-template-columns:1fr 1fr}.cf-dispatch-main{display:block}.cf-org-counts{margin-top:14px}
}
@media (max-width:640px){
  .wrap:has(> .cf-organizer){padding:12px 12px 40px}
  .cf-org-heading{padding:24px 22px 28px}.cf-org-topline{margin-bottom:36px}
  .cf-org-heading h1{font-size:clamp(2.65rem,13vw,4rem)}
  .cf-dispatch{grid-template-columns:1fr;padding:22px;gap:20px}.cf-dispatch .btn{width:100%}
  .cf-org-counts{display:grid;grid-template-columns:repeat(2,1fr);gap:10px 18px}
  .cf-org-panel{padding:20px 16px}.cf-person-head{display:grid;gap:14px}.cf-person-actions{width:100%}.cf-person-actions .btn{flex:1}
  .cf-org-aside{grid-template-columns:1fr}.cf-org-panel-heading{align-items:flex-start}
  .cf-org-preview .preview-station>h2{font-size:2rem}
}
`;
