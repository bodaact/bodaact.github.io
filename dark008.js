// MG-CORE official dark theme by 008 (values as supplied).
document.head.append(E('style',{},`:root{--mg-bg:#070510;--mg-bg2:#0d0a1a;--mg-card:rgba(24,18,42,.72);--mg-card-solid:#17122b;--mg-line:rgba(168,85,247,.34);--mg-line-soft:rgba(255,255,255,.09);--mg-text:#ffffff;--mg-muted:#a7a3b8;--mg-purple:#9333ea;--mg-violet:#7c3aed;--mg-pink:#ec4899;--mg-magenta:#e879f9;--mg-blue:#38bdf8;--mg-red:#f43f5e;--mg-gold:#f5c542;--mg-green:#22c55e;--mg-grad:linear-gradient(90deg,#2563eb,#9333ea 52%,#ec4899);--mg-grad-pink:linear-gradient(90deg,#7c3aed,#ec4899);--mg-glow:0 0 24px rgba(168,85,247,.48);--mg-glow-pink:0 0 24px rgba(236,72,153,.42);--mg-radius:20px}
body,body.dark{background:radial-gradient(90% 55% at 85% -5%,rgba(147,51,234,.34),transparent 60%),radial-gradient(80% 45% at 0% 105%,rgba(236,72,153,.18),transparent 60%),linear-gradient(180deg,var(--mg-bg2),var(--mg-bg)) fixed;color:var(--mg-text);font-family:'Inter',system-ui,sans-serif}
.mg-card,body.dark .mg-card,body.dark article{background:var(--mg-card);border:1px solid var(--mg-line);border-radius:var(--mg-radius);backdrop-filter:blur(16px);box-shadow:0 14px 38px rgba(0,0,0,.42),inset 0 1px 0 rgba(255,255,255,.07)}
body.dark input:not([type=file]):not([type=checkbox]),body.dark textarea{border:1px solid var(--mg-line);background:rgba(38,28,66,.72);color:#fff;border-radius:16px;font-size:16px}
body.dark input:focus,body.dark textarea:focus{border-color:var(--mg-pink);box-shadow:var(--mg-glow-pink);outline:none}
body.dark input::placeholder,body.dark textarea::placeholder{color:#8f8aa3}
body.dark .ring{background:conic-gradient(from 210deg,#f59e0b,#ec4899,#9333ea,#38bdf8,#f59e0b)}
body.dark nav{background:rgba(9,7,18,.92)!important;border-top:1px solid var(--mg-line)!important;backdrop-filter:blur(18px)}
body.dark nav button{color:#b8b4c7!important}body.dark nav button.on{color:#fff!important}body.dark nav button.on svg{filter:drop-shadow(0 0 9px rgba(217,70,239,.9))}
`));
