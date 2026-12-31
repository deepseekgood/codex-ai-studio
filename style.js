const studioStyles = `
:host{
  color-scheme:dark;
  --canvas:#101216;--panel:#171a1f;--field:#1e2229;--line:#30343c;--rule:#282c33;
  --ink:#f1f4f8;--muted:#a1a9b6;--quiet:#87909e;--accent:#9ecfff;--on-accent:#0c2239;--alert:#ff9e90;
  --curve:12px;--input-curve:7px;--title:"Segoe UI","Microsoft YaHei UI",sans-serif;
  font:14px/1.5 "Segoe UI","Microsoft YaHei UI","Microsoft YaHei",sans-serif;
  color:var(--ink);background:var(--canvas);display:block;box-sizing:border-box;width:100%;min-width:0;min-height:100%;container-type:inline-size;
  --tint:color-mix(in srgb,var(--accent) 9%,var(--panel));--hover:color-mix(in srgb,var(--ink) 6%,var(--field));
}
:host([data-theme=gold]){
  --canvas:#141311;--panel:#1c1b18;--field:#24221e;--line:#3e3931;--rule:#332f29;
  --ink:#f3eee5;--muted:#c1b7a7;--quiet:#a09584;--accent:#e3c28b;--on-accent:#291b08;--curve:5px;--input-curve:4px;
  --title:Georgia,"Songti SC","SimSun",serif;
}
:host([data-theme=pearl]){
  color-scheme:light;--canvas:#f5f4f0;--panel:#fefefc;--field:#f6f6f3;--line:#d9d9d3;--rule:#e7e7e1;
  --ink:#202425;--muted:#565d60;--quiet:#697172;--accent:#244b4b;--on-accent:#f9fffe;--alert:#af3424;--curve:16px;--input-curve:9px;
}
*{box-sizing:border-box}
[hidden]{display:none!important}
h1,h2,p{margin:0}
main{max-width:1210px;margin:0 auto;padding:0 clamp(16px,3.7cqw,48px) 40px}
header,.brand,.connection,.themes,.location,.location label,.manual,.bar,.actions,footer,.role-name,h2,.composer>label,button{display:flex;align-items:center;gap:10px}
header{min-height:82px;border-bottom:1px solid var(--line);justify-content:space-between;flex-wrap:wrap;gap:14px;padding:16px 0}
h1{font:600 22px/1.25 var(--title);letter-spacing:.01em}
:host([data-theme=gold]) h1{font-size:23px;letter-spacing:.06em}
.symbol,.mark{display:grid;place-items:center;flex:none;color:var(--accent)}
.symbol{width:32px}.symbol svg{width:100%}
.connection{font-size:12px;color:var(--muted);gap:6px;margin-right:auto;padding-left:17px;border-left:1px solid var(--line)}
.connection:before{content:"";height:6px;width:6px;background:var(--accent);border-radius:50%;margin-right:3px}
input,textarea,button,select{font:inherit;color:inherit;min-width:0;border:0;background:transparent}
button,select,input[type=checkbox]{cursor:pointer}
button,select{font-size:13px;font-weight:500;line-height:1.5;min-height:34px;border:1px solid var(--line);border-radius:var(--input-curve);background-color:var(--field);padding:6px 12px;transition:border-color .16s,background-color .16s}
button{white-space:nowrap;gap:7px;justify-content:center}
button:hover,select:hover{background-color:var(--hover);border-color:color-mix(in srgb,var(--muted) 42%,var(--line))}
button:disabled,select:disabled{opacity:.5;cursor:default}
:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
select{padding:6px 23px 6px 10px;appearance:none;text-overflow:ellipsis;background-image:linear-gradient(45deg,transparent 50%,var(--muted) 50%),linear-gradient(135deg,var(--muted) 50%,transparent 50%);background-position:calc(100% - 14px) 53%,calc(100% - 10px) 53%;background-size:4px 4px;background-repeat:no-repeat}
option,optgroup{background:var(--panel);color:var(--ink)}
#refresh,#type-path,.remove{padding:0;background:none;border-color:transparent;color:var(--muted);width:28px;min-height:27px}
#refresh:hover,#type-path:hover,.remove:hover{background:var(--field);color:var(--accent)}
.themes{gap:2px;border:1px solid var(--line);border-radius:var(--curve);padding:3px;background:var(--panel)}
.themes button{gap:6px;padding:4px 10px;min-height:28px;font-size:12px;background:none;color:var(--muted);border-color:transparent}
.themes button:before{content:"";width:10px;height:10px;border-radius:50%;background:linear-gradient(135deg,var(--swatch) 52%,var(--base) 52%);box-shadow:0 0 0 1px #8887}
[data-style=space]{--swatch:#9ecfff;--base:#101926}
[data-style=gold]{--swatch:#e3c28b;--base:#33281a}
[data-style=pearl]{--swatch:#fffffe;--base:#546467}
.themes button:hover,.themes button[aria-pressed=true]{background:var(--hover);color:var(--ink)}
.themes button[aria-pressed=true]{box-shadow:0 1px 3px #0001;border-color:var(--line)}
.location{padding:16px 0 4px;gap:8px}
.location label,.composer>label,h2{font-size:15px;font-weight:600;letter-spacing:.025em}
.location label{flex:none;margin-right:5px}
.location label svg,h2 svg,.composer>label svg{color:var(--accent);width:18px;height:18px}
#project{flex:1;background-color:var(--panel);font-size:13px;padding-left:13px}
#type-path{width:32px;min-height:34px}
.manual{margin-top:8px}
.manual input{flex:1;padding:7px 10px;border:1px solid var(--line);border-radius:var(--input-curve)}
section{margin-top:19px}
.bar,footer{justify-content:space-between;flex-wrap:wrap}
.pill{font-size:12px;font-weight:400;color:var(--muted);font-variant-numeric:tabular-nums;letter-spacing:0;padding-left:10px;border-left:1px solid var(--line)}
#template{min-width:156px;color:var(--accent);background-color:var(--tint);border-color:color-mix(in srgb,var(--accent) 20%,var(--line))}
#add,#add-path,#save,#back,#copy{background:transparent}
#add:hover,#add-path:hover,#save:hover,#back:hover,#copy:hover{background:var(--field)}
.roster,.composer,.review{background:var(--panel);border:1px solid var(--line);border-radius:var(--curve);overflow:hidden}
.roster{margin-top:13px}
:host([data-theme=pearl]) :is(.roster,.composer,.review){box-shadow:0 3px 9px #271c1005,0 1px 2px #18100904}
.columns,.grid{display:grid;grid-template-columns:minmax(156px,.97fr) minmax(125px,1fr) minmax(158px,1.32fr) minmax(106px,.83fr) 42px 24px;align-items:center;column-gap:clamp(8px,1.4cqw,19px);padding-inline:clamp(12px,1.85cqw,22px)}
.columns{color:var(--quiet);font-size:12px;font-weight:500;padding-block:10px;background:color-mix(in srgb,var(--canvas) 35%,var(--panel))}
.columns span:last-child{text-align:center}
.grid{position:relative;padding-block:12px 11px;border-top:1px solid var(--rule);row-gap:4px}
.grid:hover{background:color-mix(in srgb,var(--ink) 2%,transparent)}
.grid.active{background:linear-gradient(90deg,var(--tint),transparent 48%)}
.grid.active:before{content:"";position:absolute;left:0;top:16px;bottom:16px;width:2px;background:var(--accent)}
.mark{width:30px;height:30px;border-radius:var(--input-curve);background:var(--field);border:1px solid var(--line);color:var(--muted)}
.active .mark{color:var(--accent);border-color:color-mix(in srgb,var(--accent) 25%,var(--line));background:var(--tint)}
.mark svg{width:17px;height:17px}
.role-name{min-width:0;gap:9px}
.role-name input{width:100%;padding:5px 2px;border-radius:4px;font-weight:600;background:transparent;text-overflow:ellipsis}
.role-name input:hover,.duty:hover,.duty:focus{background:var(--field)}
.settings{display:contents}
.settings label{min-width:0;color:var(--quiet);font-size:12px}
.settings span,.participate span{display:none}
.settings select{width:100%;color:var(--ink);padding-left:9px;font-size:13px}
.settings select:has(option[value=""]:checked){color:var(--muted)}
.participate{display:flex;align-items:center;justify-content:center;min-height:34px;cursor:pointer}
.participate input{appearance:none;position:relative;width:32px;height:18px;border-radius:30px;background:color-mix(in srgb,var(--muted) 38%,var(--panel));margin:0;transition:background .18s}
.participate input:before{content:"";position:absolute;left:3px;top:3px;width:12px;height:12px;background:var(--panel);border-radius:100%;transition:transform .18s}
.participate input:checked{background:var(--accent)}
.participate input:checked:before{transform:translateX(14px);background:var(--on-accent)}
.remove{font:18px/1 "Segoe UI",sans-serif;justify-self:center}
.remove:hover{color:var(--alert)}
textarea{width:100%;resize:vertical;display:block;font-size:14px;line-height:1.6}
.duty{grid-column:1/5;margin-left:39px;width:calc(100% - 39px);color:var(--muted);padding:2px;min-height:23px;resize:none;font-size:12px;field-sizing:content;border-radius:4px}
.duty:focus{min-height:45px;color:var(--ink)}
.composer{padding:16px 20px;margin-top:16px}
#goal{resize:vertical;min-height:54px;margin:7px 0 12px;padding:4px 0}
::placeholder{color:var(--quiet);opacity:1}
footer{padding-top:13px;border-top:1px solid var(--rule)}
.hint,small{font-size:12px;color:var(--muted)}
.primary{background:var(--accent);color:var(--on-accent);font-weight:600;border-color:transparent;padding:8px 16px;gap:14px}
.primary:hover{background:color-mix(in srgb,var(--accent) 87%,var(--ink))}
.primary:disabled{opacity:.56}
.feedback:not(:empty){margin-top:12px;font-size:13px;color:var(--accent);overflow-wrap:anywhere}
.bad,.feedback.bad:not(:empty){color:var(--alert)}
.review{padding:22px}
#plan>div{padding:14px 0;border-bottom:1px solid var(--rule);overflow-wrap:anywhere}
#plan strong{font-size:13px;font-weight:600}
#plan>div:first-child strong{color:var(--accent)}
#plan p{white-space:pre-wrap;margin-top:4px;font-size:13px;color:var(--muted)}
.review .hint{margin:16px 0}
.review .actions{justify-content:flex-end;flex-wrap:wrap}
.history{margin-top:24px}
.entry{display:flex;gap:12px;align-items:baseline;padding:12px 0;border-bottom:1px solid var(--line);font-size:13px}
.entry span{flex:1;min-width:0;overflow-wrap:anywhere}
.entry a{color:var(--accent);text-decoration:none}
.entry a:hover{text-decoration:underline}
@container(max-width:806px){
 .columns{display:none}
 .grid{grid-template-columns:1fr 52px 26px;gap:8px;padding:14px}
 .grid:first-child{border-top:0}
 .settings{display:grid;grid-template-columns:1fr 1.3fr .9fr;gap:8px;grid-column:1/-1;grid-row:2}
 .settings span{display:block;margin-bottom:5px}
 .participate{grid-row:1;grid-column:2}
 .remove{grid-row:1;grid-column:3}
 .duty{grid-column:1/-1;margin:0;width:100%}
}
@container(max-width:625px){
 header{gap:8px;min-height:unset;padding-block:13px}
 .connection{order:3;width:100%;border:0;padding:0 3px}
 .location,.actions{flex-wrap:wrap}
 #project{flex-basis:100%;order:4}
 .location label{margin-right:auto}
 .bar>.actions{width:100%}
 #template{flex:1;min-width:120px}
 .themes button{padding-inline:7px}
 .composer{padding:14px}
 footer .actions{width:100%;justify-content:flex-end}
 .entry{flex-wrap:wrap;gap:6px}
 .entry span{flex-basis:85%}
}
@container(max-width:455px){
 .settings{grid-template-columns:1fr 1fr}
 .settings label:nth-child(2){grid-row:2;grid-column:1/-1}
 .brand h1{font-size:18px}
 .symbol{width:25px}
 .themes button{font-size:11px;gap:4px;padding:4px 6px}
 .bar>.actions{gap:6px}
 .actions button{padding-inline:10px}
}
:host{--ok:#8bd6b4;--warn:#e6c17d}
:host([data-theme=gold]){--ok:#b8d5a1;--warn:#e3c28b}
:host([data-theme=pearl]){--ok:#2d7a5c;--warn:#94641b}
.tabs{display:flex;align-items:center;gap:2px;margin-top:14px;border-bottom:1px solid var(--line)}
.tabs button{position:relative;border:0;border-radius:0;background:none;color:var(--muted);padding:10px 14px 12px;min-height:42px;gap:7px;font-size:13.5px;letter-spacing:.02em}
.tabs button:hover{background:none;color:var(--ink);border-color:transparent}
.tabs button[aria-selected=true]{color:var(--ink);font-weight:600}
.tabs button[aria-selected=true]:after{content:"";position:absolute;left:12px;right:12px;bottom:-1px;height:2px;background:var(--accent);border-radius:2px}
.tabs button svg{opacity:.72}
.tabs button[aria-selected=true] svg{color:var(--accent);opacity:1}
.live-count{font-size:11px;font-weight:600;line-height:1.65;color:var(--on-accent);background:var(--accent);border-radius:20px;padding:0 7px;letter-spacing:0;margin-left:2px}
.feedback:not(:empty){margin-top:12px;font-size:13px;color:var(--accent);overflow-wrap:anywhere}
.approval{margin:2px 0 14px;border:1px solid var(--rule);border-radius:var(--input-curve);background:color-mix(in srgb,var(--canvas) 32%,var(--panel));padding:12px 14px}
.approval.locked{opacity:.72}
.approval-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.approval-title{display:flex;align-items:center;gap:7px;font-size:12.5px;font-weight:600;letter-spacing:.04em;color:var(--ink)}
.approval-title svg{color:var(--accent)}
.approval-modes{display:inline-flex;gap:2px;padding:2px;border:1px solid var(--line);border-radius:calc(var(--input-curve) - 1px);background:var(--panel)}
.approval-modes button{min-height:27px;padding:3px 11px;font-size:12px;background:none;border:0;color:var(--muted);border-radius:calc(var(--input-curve) - 2px)}
.approval-modes button:hover{color:var(--ink);background:var(--hover);border:0}
.approval-modes button[aria-pressed=true]{background:var(--tint);color:var(--accent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--accent) 25%,transparent)}
.approval-controls{display:grid;grid-template-columns:minmax(100px,.8fr) minmax(150px,1.4fr) minmax(112px,.9fr) auto;gap:8px;align-items:end;margin-top:12px}
.approval-controls label{min-width:0}
.approval-controls label span{display:block;font-size:11px;color:var(--quiet);margin-bottom:4px;letter-spacing:.02em}
.approval-controls select{width:100%;min-height:31px;padding-top:4px;padding-bottom:4px;font-size:12.5px;background-color:var(--panel)}
#approval-test{min-height:31px;padding:4px 12px;font-size:12px;white-space:nowrap}
.approval-controls .approval-test-result{grid-column:1/-1;display:flex;align-items:flex-start;gap:8px;margin-top:2px;padding:8px 10px;border:1px solid var(--line);border-radius:calc(var(--input-curve) - 2px);background:var(--panel);color:var(--muted);font-size:12.5px;line-height:1.55;overflow-wrap:anywhere}
.approval-test-result .atr-icon{flex:0 0 auto;display:inline-flex;margin-top:2px;color:var(--muted)}
.approval-test-result .atr-text{display:flex;flex-wrap:wrap;column-gap:8px;row-gap:2px;min-width:0}
.approval-test-result strong{font-weight:650;letter-spacing:.01em}
.approval-test-result[data-state=ok]{border-color:color-mix(in srgb,var(--ok) 38%,var(--line));background:color-mix(in srgb,var(--ok) 8%,var(--panel))}
.approval-test-result[data-state=ok] strong,.approval-test-result[data-state=ok] .atr-icon{color:var(--ok)}
.approval-test-result[data-state=fail]{border-color:color-mix(in srgb,var(--alert) 40%,var(--line));background:color-mix(in srgb,var(--alert) 8%,var(--panel))}
.approval-test-result[data-state=fail] strong,.approval-test-result[data-state=fail] .atr-detail,.approval-test-result[data-state=fail] .atr-icon{color:var(--alert)}
.approval-test-result[data-state=testing] strong{color:var(--ink)}
.approval-test-result[data-state=testing] .atr-icon{animation:studioOrbit 1s linear infinite}
.approval-note{margin-top:9px;font-size:12px;color:var(--muted);line-height:1.55;overflow-wrap:anywhere}
.approval-note.bad{color:var(--alert)}
.rl-count{margin-left:2px;font-size:10.5px;line-height:1.65;padding:0 6px;border-radius:20px;background:color-mix(in srgb,var(--accent) 14%,var(--panel));color:var(--accent);border:1px solid color-mix(in srgb,var(--accent) 28%,var(--line));letter-spacing:0}
#role-lib{background:transparent;color:var(--muted)}
#role-lib:hover,#role-lib[aria-expanded=true]{background:var(--field);color:var(--ink)}
#role-lib[aria-expanded=true]{border-color:color-mix(in srgb,var(--accent) 32%,var(--line));color:var(--accent)}
.role-library{margin-top:12px;border:1px solid var(--line);border-radius:var(--curve);background:color-mix(in srgb,var(--panel) 82%,var(--canvas));padding:14px 16px}
.rl-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap}
.rl-head strong{font-size:13px;font-weight:600;letter-spacing:.02em}
.rl-head p{margin-top:3px;font-size:12px;color:var(--muted);line-height:1.5}
#restore-all{min-height:30px;padding:4px 12px;font-size:12px;color:var(--accent);border-color:color-mix(in srgb,var(--accent) 28%,var(--line));background:var(--tint)}
#restore-all:hover{background:color-mix(in srgb,var(--accent) 14%,var(--panel))}
.rl-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 20px;margin-top:12px}
.rl-item{display:flex;align-items:center;gap:9px;min-width:0;padding:8px 0;border-top:1px solid var(--rule)}
.rl-item .mark{width:27px;height:27px;flex:none;border-radius:7px;color:var(--accent);border-color:color-mix(in srgb,var(--accent) 22%,var(--line));background:var(--tint)}
.rl-item .mark svg{width:14px;height:14px}
.rl-item .rl-info{min-width:0;flex:1}
.rl-item strong{display:block;font-size:12.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rl-item p{font-size:11.5px;color:var(--quiet);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:1px}
.rl-kept{font-size:11px;color:var(--quiet);white-space:nowrap;padding-right:3px}
.rl-add{min-height:26px;padding:2px 9px;font-size:11.5px;color:var(--accent);background:transparent;border-color:color-mix(in srgb,var(--accent) 26%,var(--line));border-radius:5px}
.rl-add:hover{background:var(--tint)}
.rl-item.kept .mark{color:var(--quiet);opacity:.62;background:var(--field);border-color:var(--line)}
.workbench{margin-top:18px}
.wb-bar{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;flex-wrap:wrap;margin-bottom:14px}
.wb-heading{min-width:0}
.wb-heading h2{font-size:16px;letter-spacing:.03em;gap:9px}
.wb-heading h2 .pill{border-left:0;padding-left:0}
.wb-sub{margin-top:4px;font-size:12px;color:var(--muted);letter-spacing:.01em}
.wb-tools{display:flex;align-items:center;gap:8px;min-width:0;flex-wrap:wrap}
#run-pick{max-width:290px;font-size:12px;min-height:32px;color:var(--muted)}
.icon-btn{padding:0;width:32px;min-height:32px;background:transparent;color:var(--muted)}
.icon-btn:hover{color:var(--accent);background:var(--field)}
.wb-empty{border:1px dashed color-mix(in srgb,var(--line) 84%,transparent);border-radius:var(--curve);padding:50px 24px 48px;text-align:center;display:flex;flex-direction:column;align-items:center;background:color-mix(in srgb,var(--panel) 58%,transparent)}
.empty-orbit{color:var(--accent);width:170px;max-width:60%;opacity:.9;margin-bottom:14px}
.empty-orbit svg{width:100%;height:auto;display:block}
.wb-empty h3{font:600 18px/1.4 var(--title);letter-spacing:.02em;margin:0 0 8px}
.wb-empty p{max-width:470px;font-size:13px;line-height:1.75;color:var(--muted);margin:0 0 20px}
.brief{position:relative;background:var(--panel);border:1px solid var(--line);border-radius:var(--curve);padding:20px clamp(16px,2.2cqw,26px) 16px;overflow:hidden}
.brief:before{content:"";position:absolute;left:0;top:18px;bottom:18px;width:2px;background:linear-gradient(var(--accent),transparent 88%);opacity:.85}
.brief-top{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
.brief-eyebrow{display:flex;align-items:center;gap:8px;font-size:11.5px;color:var(--quiet);letter-spacing:.075em;text-transform:uppercase;font-variant-numeric:tabular-nums}
:host([data-theme=gold]) .brief-eyebrow{font-family:Georgia,"Songti SC","SimSun",serif;letter-spacing:.11em}
.dot-sep{width:3px;height:3px;border-radius:50%;background:currentColor;opacity:.55;display:inline-block;flex:none}
.brief-goal{margin:12px 0;font-size:clamp(17px,1.7cqw,20px);line-height:1.55;font-weight:600;letter-spacing:.005em;color:var(--ink);white-space:pre-wrap;overflow-wrap:anywhere;max-width:62em}
:host([data-theme=gold]) .brief-goal{font-family:Georgia,"Noto Serif SC","Songti SC","SimSun",serif;font-weight:500;letter-spacing:.03em}
.brief-meta{display:flex;flex-wrap:wrap;gap:6px 16px;color:var(--quiet);font-size:12px;line-height:1.5}
.brief-meta-item{position:relative;min-width:0;max-width:100%;overflow-wrap:anywhere}
.brief-meta-item+.brief-meta-item:before{content:"";display:inline-block;width:3px;height:3px;border-radius:50%;background:var(--line);vertical-align:middle;margin-right:14px;margin-bottom:2px}
.brief-foot{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;margin-top:16px;padding-top:13px;border-top:1px solid var(--rule)}
.brief-progress{flex:1;min-width:120px;height:2px;background:var(--rule);border-radius:2px;overflow:hidden}
.brief-progress i{display:block;height:100%;width:0;background:var(--accent);border-radius:2px;transition:width .5s ease}
.batch{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
button.sm{min-height:30px;padding:4px 10px;font-size:12px;gap:5px;background:transparent;color:var(--muted);border-color:var(--line)}
button.sm:hover{color:var(--ink);background:var(--field);border-color:color-mix(in srgb,var(--muted) 34%,var(--line))}
button.sm.danger{color:color-mix(in srgb,var(--alert) 88%,var(--ink))}
button.sm.danger:hover{background:color-mix(in srgb,var(--alert) 10%,var(--panel));border-color:color-mix(in srgb,var(--alert) 35%,var(--line))}
.wb-notice{margin-top:12px;padding:10px 13px;border:1px solid color-mix(in srgb,var(--warn) 30%,var(--line));background:color-mix(in srgb,var(--warn) 7%,var(--panel));color:color-mix(in srgb,var(--warn) 80%,var(--ink));border-radius:var(--input-curve);font-size:12px;line-height:1.65}
.state{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:500;color:var(--muted);white-space:nowrap;padding:3px 9px 3px 8px;border-radius:30px;border:1px solid var(--rule);background:color-mix(in srgb,var(--canvas) 30%,var(--panel));letter-spacing:.01em}
.state>i{width:6px;height:6px;border-radius:50%;background:currentColor;flex:none;display:block}
.state[data-state=working]{color:var(--accent);border-color:color-mix(in srgb,var(--accent) 28%,var(--line));background:var(--tint)}
.state[data-state=working]>i{box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 18%,transparent);animation:studioPulse 1.7s ease-in-out infinite}
.state[data-state=done]{color:var(--ok);border-color:color-mix(in srgb,var(--ok) 28%,var(--line));background:color-mix(in srgb,var(--ok) 8%,var(--panel))}
.state[data-state=paused],.state[data-state=pausing]{color:var(--warn);border-color:color-mix(in srgb,var(--warn) 30%,var(--line));background:color-mix(in srgb,var(--warn) 8%,var(--panel))}
.state[data-state=error]{color:var(--alert);border-color:color-mix(in srgb,var(--alert) 30%,var(--line));background:color-mix(in srgb,var(--alert) 8%,var(--panel))}
.state[data-state=cancelled]{color:var(--quiet);border-style:dashed}
.state[data-state=queued],.state[data-state=starting]{color:var(--muted)}
.state.big{font-size:12.5px;padding:5px 12px 5px 10px}
@keyframes studioPulse{0%,100%{opacity:1;box-shadow:0 0 0 0 color-mix(in srgb,var(--accent) 30%,transparent)}50%{opacity:.62;box-shadow:0 0 0 4px transparent}}
.team-live{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin-top:14px}
.mc{position:relative;display:flex;flex-direction:column;min-width:0;background:var(--panel);border:1px solid var(--line);border-radius:var(--curve);padding:16px 17px 12px;transition:border-color .25s ease;overflow:hidden}
:host([data-theme=pearl]) .mc{box-shadow:0 2px 8px #271c1005}
.mc[data-state=working]{border-color:color-mix(in srgb,var(--accent) 26%,var(--line))}
.mc[data-state=working]:before{content:"";position:absolute;left:0;top:17px;bottom:17px;width:2px;background:var(--accent);opacity:.9}
.mc[data-state=paused],.mc[data-state=pausing]{border-color:color-mix(in srgb,var(--warn) 24%,var(--line))}
.mc[data-state=paused]:before,.mc[data-state=pausing]:before{content:"";position:absolute;left:0;top:17px;bottom:17px;width:2px;background:var(--warn);opacity:.8}
.mc[data-state=error]{border-color:color-mix(in srgb,var(--alert) 24%,var(--line))}
.mc-top{display:flex;align-items:center;gap:12px;min-width:0}
.mc-avatar{position:relative;width:48px;height:48px;border-radius:15px;flex:none;display:grid;place-items:center;color:hsl(var(--ah) 88% 84%);background:radial-gradient(115% 115% at 24% 12%,hsl(var(--ah) 70% 58% / .34),transparent 56%),linear-gradient(155deg,hsl(var(--ah) 46% 27% / .96),hsl(var(--ah2) 48% 15% / .98));box-shadow:inset 0 0 0 1px hsl(var(--ah) 72% 78% / .28),inset 0 1px 0 hsl(var(--ah) 85% 92% / .2),0 5px 14px -6px hsl(var(--ah) 65% 18% / .5)}
.mc-avatar svg{width:39px;height:39px;display:block;position:relative;z-index:1;overflow:visible}
.mc-avatar .antenna,.m-avatar .antenna{fill:currentColor;stroke:currentColor;stroke-width:1.25;stroke-linecap:round;opacity:.85}
.mc-avatar .head,.m-avatar .head{fill:currentColor;fill-opacity:.08;stroke:currentColor;stroke-opacity:.56;stroke-width:1.25}
.mc-avatar .eye,.m-avatar .eye{fill:currentColor}
.mc-avatar .visor,.m-avatar .visor{fill:currentColor;fill-opacity:.16}
.mc-avatar .wink,.m-avatar .wink{fill:none;stroke:currentColor;stroke-width:1.65;stroke-linecap:round}
.mc-avatar .mouth,.m-avatar .mouth{fill:none;stroke:currentColor;stroke-opacity:.6;stroke-width:1.2;stroke-linecap:round}
.mc-avatar .orbit{position:absolute;inset:-4px;border-radius:19px;border:1px solid transparent;pointer-events:none;opacity:0}
.mc[data-state=working] .mc-avatar .orbit{opacity:1;border-top-color:color-mix(in srgb,var(--accent) 82%,transparent);border-right-color:color-mix(in srgb,var(--accent) 22%,transparent);animation:studioOrbit 3.4s linear infinite}
@keyframes studioOrbit{to{transform:rotate(360deg)}}
:host([data-theme=pearl]) .mc-avatar{color:hsl(var(--ah) 58% 27%);background:radial-gradient(115% 115% at 24% 12%,hsl(var(--ah) 75% 86% / .7),transparent 58%),linear-gradient(155deg,hsl(var(--ah) 52% 91%),hsl(var(--ah2) 46% 81%));box-shadow:inset 0 0 0 1px hsl(var(--ah) 50% 45% / .28),0 5px 12px -7px hsl(var(--ah) 50% 28% / .4)}
.mc-who{min-width:0;flex:1}
.mc-name{font:600 16px/1.35 var(--title);letter-spacing:.02em;margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mc-model-line{display:flex;align-items:center;flex-wrap:wrap;gap:4px 6px;margin-top:3px;font-size:11.5px;color:var(--quiet);line-height:1.5;min-width:0}
.mc-provider{white-space:nowrap;max-width:9em;overflow:hidden;text-overflow:ellipsis}
.mc-model{white-space:nowrap;max-width:16em;overflow:hidden;text-overflow:ellipsis;color:var(--muted);font-family:"Cascadia Mono","SFMono-Regular",Consolas,monospace;font-size:11px;letter-spacing:-.01em}
.mc-provider:after{content:"/";margin-left:5px;opacity:.45}
.mc-effort{white-space:nowrap;border-left:1px solid var(--rule);padding-left:6px;color:var(--quiet);font-size:11px}
.mc-top .state{flex:none}
.mc-duty{margin:11px 0 0;font-size:12px;line-height:1.6;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-height:19px}
.mc-now{display:flex;align-items:center;gap:8px;margin-top:12px;padding:10px 11px;min-height:42px;border:1px solid var(--rule);border-radius:var(--input-curve);background:color-mix(in srgb,var(--canvas) 34%,var(--panel));color:var(--ink);font-size:12.5px;line-height:1.5;min-width:0}
.mc-now .now-ico{display:grid;place-items:center;width:20px;height:20px;flex:none;color:var(--accent);opacity:.9}
.mc-now .now-ico svg{display:block}
.now-text{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums}
.now-dots{display:inline-flex;align-items:center;gap:3px;flex:none;padding-right:2px}
.now-dots i{width:3.5px;height:3.5px;border-radius:50%;background:var(--accent);animation:studioDots 1.2s ease-in-out infinite}
.now-dots i:nth-child(2){animation-delay:.16s}
.now-dots i:nth-child(3){animation-delay:.32s}
@keyframes studioDots{0%,80%,100%{opacity:.25;transform:translateY(0)}40%{opacity:1;transform:translateY(-2px)}}
.mc[data-state=paused] .mc-now,.mc[data-state=pausing] .mc-now{background:color-mix(in srgb,var(--warn) 6%,var(--panel));border-color:color-mix(in srgb,var(--warn) 24%,var(--line))}
.mc[data-state=paused] .now-ico,.mc[data-state=pausing] .now-ico{color:var(--warn)}
.mc[data-state=done] .now-ico{color:var(--ok)}
.mc[data-state=error] .now-ico{color:var(--alert)}
.mc[data-state=cancelled] .mc-now{opacity:.72}
.mc-approval{display:flex;align-items:center;gap:6px;margin-top:8px;min-width:0;font-size:11.5px;color:var(--quiet);line-height:1.5}
.mc-approval .now-ico{width:15px;height:15px;flex:none;opacity:.75;display:grid;place-items:center}
.mc-approval .now-ico svg{width:13px;height:13px}
.mc-approval .approval-text{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mc-approval[data-kind=allow]{color:var(--ok)}
.mc-approval[data-kind=deny]{color:var(--alert)}
.mc-approval[data-kind=ask]{color:var(--warn)}
.mc-approval[data-kind=model]{color:color-mix(in srgb,var(--accent) 72%,var(--muted))}
.mc-meta{display:flex;align-items:center;flex-wrap:wrap;gap:4px 12px;margin-top:10px;font-size:11.5px;color:var(--quiet);font-variant-numeric:tabular-nums}
.mc-meta .metric{white-space:nowrap}
.mc-meta .metric+.metric:before{content:"";display:inline-block;width:3px;height:3px;border-radius:50%;background:var(--line);vertical-align:middle;margin-right:10px;margin-bottom:2px}
.mc-actions{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:12px;padding-top:10px;border-top:1px solid var(--rule)}
.act{min-height:27px;padding:3px 9px;font-size:11.5px;font-weight:500;color:var(--muted);background:transparent;border-color:transparent;border-radius:5px;gap:5px}
.act:hover{background:var(--field);color:var(--ink);border-color:var(--line)}
.act.accent{color:var(--accent);border-color:color-mix(in srgb,var(--accent) 26%,var(--line));background:var(--tint)}
.act.accent:hover{background:color-mix(in srgb,var(--accent) 14%,var(--panel))}
.act.danger:hover{color:var(--alert);background:color-mix(in srgb,var(--alert) 8%,var(--panel));border-color:color-mix(in srgb,var(--alert) 26%,var(--line))}
.open-chat{margin-left:auto;color:var(--accent);text-decoration:none;font-size:11.5px;font-weight:500;padding:3px 6px;white-space:nowrap;background:none;border:1px solid transparent;min-height:27px;border-radius:5px;cursor:pointer}
.open-chat:hover{background:var(--tint);border-color:color-mix(in srgb,var(--accent) 22%,transparent)}
.m-avatar{display:inline-grid;place-items:center;flex:none;width:var(--size,46px);height:var(--size,46px);border-radius:30%;color:hsl(var(--ah) 88% 84%);background:radial-gradient(115% 115% at 24% 12%,hsl(var(--ah) 70% 58% / .34),transparent 56%),linear-gradient(155deg,hsl(var(--ah) 46% 27% / .96),hsl(var(--ah2) 48% 15% / .98));box-shadow:inset 0 0 0 1px hsl(var(--ah) 72% 78% / .28),0 4px 12px -6px hsl(var(--ah) 65% 18% / .5);vertical-align:middle}
.m-avatar svg{width:84%;height:84%;display:block;overflow:visible}
:host([data-theme=pearl]) .m-avatar{color:hsl(var(--ah) 58% 27%);background:radial-gradient(115% 115% at 24% 12%,hsl(var(--ah) 75% 86% / .7),transparent 58%),linear-gradient(155deg,hsl(var(--ah) 52% 91%),hsl(var(--ah2) 46% 81%));box-shadow:inset 0 0 0 1px hsl(var(--ah) 50% 45% / .28),0 4px 10px -6px hsl(var(--ah) 50% 28% / .4)}
#plan .plan-brief{padding:0 0 14px}
#plan .plan-brief strong{color:var(--accent)}
#plan .plan-item{padding:12px 0;border-bottom:1px solid var(--rule);overflow-wrap:anywhere}
#plan .plan-head{display:flex;align-items:flex-start;gap:11px;min-width:0}
#plan .plan-head>div{min-width:0}
#plan .plan-head strong{display:block;font-size:13px;font-weight:600}
#plan .plan-head p{margin-top:3px;font-size:13px;color:var(--muted)}
#review-approval{margin:12px 0 0;color:var(--accent)}
.batch-sep{width:1px;height:18px;background:var(--rule);flex:none;margin:0 1px}
.sm.accent,.detail-actions .sm.accent{color:var(--accent);border-color:color-mix(in srgb,var(--accent) 28%,var(--line));background:var(--tint)}
.sm.accent:hover,.detail-actions .sm.accent:hover{background:color-mix(in srgb,var(--accent) 14%,var(--panel))}
#remove-run.armed{background:var(--alert);border-color:transparent;color:#fff}
#remove-run.armed:hover{background:color-mix(in srgb,var(--alert) 86%,#000);color:#fff}
.detail{margin-top:18px}
.detail-bar{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px}
#detail-back{background:transparent;color:var(--muted);padding-inline:8px 10px}
#detail-back:hover{color:var(--ink);background:var(--field)}
.detail-crumb{font-size:12px;color:var(--quiet);letter-spacing:.05em}
.detail-hero{position:relative;display:flex;align-items:flex-start;justify-content:space-between;gap:18px;flex-wrap:wrap;background:var(--panel);border:1px solid var(--line);border-radius:var(--curve);padding:19px 21px;overflow:hidden}
.detail-hero:before{content:"";position:absolute;left:0;top:19px;bottom:19px;width:2px;background:linear-gradient(var(--accent),transparent 88%);opacity:.85}
.detail-hero[data-state=paused] .detail-hero-underline{display:none}
.detail-person{display:flex;align-items:flex-start;gap:14px;min-width:0;flex:1 1 420px}
.detail-avatar{width:58px;height:58px;border-radius:18px;flex:none;margin:0}
.detail-avatar svg{width:47px;height:47px}
.detail-avatar .orbit{inset:-4px;border-radius:22px}
.detail-hero[data-state=working] .detail-avatar .orbit{opacity:1;border-top-color:color-mix(in srgb,var(--accent) 82%,transparent);border-right-color:color-mix(in srgb,var(--accent) 22%,transparent);animation:studioOrbit 3.4s linear infinite}
.detail-who{min-width:0;flex:1}
.detail-title{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.detail-title h2{margin:0;font:600 21px/1.3 var(--title);letter-spacing:.02em}
:host([data-theme=gold]) .detail-title h2{letter-spacing:.04em}
.detail-model-line{display:flex;align-items:center;flex-wrap:wrap;gap:4px 7px;margin-top:5px;font-size:12px;color:var(--quiet);line-height:1.5;min-width:0}
.detail-duty{margin:7px 0 0;font-size:13px;line-height:1.65;color:var(--muted);max-width:64em;overflow-wrap:anywhere}
.detail-actions{display:flex;align-items:center;justify-content:flex-end;gap:6px;flex-wrap:wrap}
.btn-link{display:inline-flex;align-items:center;min-height:30px;padding:4px 10px;border:1px solid color-mix(in srgb,var(--accent) 28%,var(--line));border-radius:var(--input-curve);background:var(--tint);color:var(--accent);font-size:12px;font-weight:500;text-decoration:none;white-space:nowrap;transition:background-color .16s,border-color .16s}
.btn-link:hover{background:color-mix(in srgb,var(--accent) 15%,var(--panel));text-decoration:none}
.detail-live{margin-top:12px;background:var(--panel);border:1px solid var(--line);border-radius:var(--curve);padding:14px 17px;display:flex;flex-direction:column;gap:11px}
.detail-now{display:flex;align-items:center;gap:9px;min-width:0;font-size:14px;line-height:1.55;color:var(--ink)}
.detail-now .now-ico{display:grid;place-items:center;width:20px;height:20px;flex:none;color:var(--accent)}
.detail-now-text{min-width:0;flex:1;overflow-wrap:anywhere}
.detail-facts{display:flex;align-items:center;flex-wrap:wrap;gap:6px 14px;font-size:12px;color:var(--quiet);font-variant-numeric:tabular-nums}
.detail-fact{white-space:nowrap}
.detail-fact+.detail-fact:before{content:"";display:inline-block;width:3px;height:3px;border-radius:50%;background:var(--line);vertical-align:middle;margin-right:14px;margin-bottom:2px}
.detail-approval{margin-top:0;font-size:12px;flex:1 1 260px;min-width:120px}
.detail-panel{margin-top:14px;background:var(--panel);border:1px solid var(--line);border-radius:var(--curve);overflow:hidden}
.detail-panel-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:13px 18px;border-bottom:1px solid var(--rule)}
.detail-panel-head h3{margin:0;font-size:14px;font-weight:600;letter-spacing:.035em}
.detail-count{font-size:11.5px;color:var(--quiet);font-variant-numeric:tabular-nums}
.live-indicator{margin-left:auto;display:inline-flex;align-items:center;gap:6px;font-size:11.5px;color:var(--muted);white-space:nowrap}
.live-indicator i{display:block;width:6px;height:6px;border-radius:50%;background:var(--muted);flex:none}
.live-indicator.active{color:var(--accent)}
.live-indicator.active i{background:var(--accent);box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 18%,transparent);animation:studioPulse 1.7s ease-in-out infinite}
.detail-feed{max-height:min(64vh,680px);min-height:240px;overflow-y:auto;padding:5px 18px 18px;overscroll-behavior:contain}
.detail-feed::-webkit-scrollbar{width:9px}
.detail-feed::-webkit-scrollbar-track{background:transparent}
.detail-feed::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--muted) 28%,transparent);border-radius:9px;border:2px solid var(--panel)}
.feed-state{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;min-height:230px;padding:36px 20px;color:var(--muted);font-size:13px;line-height:1.7}
.feed-state .feed-glyph{display:grid;place-items:center;color:var(--accent);opacity:.75}
.feed-state small{color:var(--quiet);font-size:12px;max-width:460px}
.feed-state.bad{color:var(--alert)}
.feed-state.bad .feed-glyph{color:var(--alert)}
.feed-truncated{font-size:11.5px;color:var(--quiet);text-align:center;padding:9px 0 4px;border-bottom:1px dashed var(--rule);margin-bottom:4px}
.tl-sep{display:flex;align-items:center;gap:9px;padding:13px 0 5px;font-size:11.5px;color:var(--quiet);letter-spacing:.02em}
.tl-sep:before,.tl-sep:after{content:"";height:1px;background:var(--rule);flex:1}
.tl-sep span{white-space:nowrap}
.tl-sep time{font-size:10.5px;font-variant-numeric:tabular-nums;opacity:.82;white-space:nowrap}
.tl-sep[data-kind=end] span{color:var(--ok)}
.tl-sep[data-kind=stop] span{color:var(--warn)}
.tl-entry{position:relative;display:flex;align-items:flex-start;gap:11px;padding:13px 0 5px}
.tl-entry:before{content:"";position:absolute;left:14px;top:42px;bottom:-8px;width:1px;background:var(--rule)}
.tl-entry:has(+ .tl-sep):before,.tl-entry:last-child:before{display:none}
.tl-rail{position:relative;z-index:1;display:grid;place-items:center;width:29px;height:29px;border-radius:9px;flex:none;margin-top:1px;border:1px solid var(--line);background:var(--field);color:var(--muted)}
.tl-entry[data-kind=message] .tl-rail{color:var(--accent);border-color:color-mix(in srgb,var(--accent) 26%,var(--line));background:var(--tint)}
.tl-entry[data-kind=tool] .tl-rail{color:var(--accent);border-color:color-mix(in srgb,var(--accent) 22%,var(--line));background:color-mix(in srgb,var(--accent) 7%,var(--panel))}
.tl-entry[data-kind=reasoning] .tl-rail{color:var(--warn)}
.tl-entry[data-kind=user] .tl-rail{color:var(--quiet)}
.tl-entry[data-pending=true] .tl-rail{color:var(--accent);animation:studioPulse 1.7s ease-in-out infinite}
.tl-entry[data-failed=true] .tl-rail{color:var(--alert);border-color:color-mix(in srgb,var(--alert) 32%,var(--line));background:color-mix(in srgb,var(--alert) 8%,var(--panel))}
.tl-body{min-width:0;flex:1}
.tl-meta{display:flex;align-items:center;gap:7px;flex-wrap:wrap;min-height:24px;margin-bottom:5px}
.tl-meta strong{font-size:12.5px;font-weight:600;line-height:1.45;color:var(--ink);letter-spacing:.01em;overflow-wrap:anywhere}
.tl-toolname{font-family:"Cascadia Mono","SFMono-Regular",Consolas,monospace;font-size:10.5px;line-height:1.6;padding:1px 6px;border-radius:4px;border:1px solid var(--line);background:var(--field);color:var(--muted);max-width:230px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tl-status{font-size:10.5px;line-height:1.65;padding:0 6px;border-radius:20px;border:1px solid var(--rule);color:var(--quiet);white-space:nowrap}
.tl-status[data-state=done]{color:var(--ok);border-color:color-mix(in srgb,var(--ok) 28%,var(--line))}
.tl-status[data-state=running]{color:var(--accent);border-color:color-mix(in srgb,var(--accent) 28%,var(--line));background:var(--tint)}
.tl-time{margin-left:auto;font-size:10.5px;color:var(--quiet);font-variant-numeric:tabular-nums;white-space:nowrap}
.tl-text{margin:0;font-size:13px;line-height:1.78;color:var(--ink);white-space:pre-wrap;overflow-wrap:anywhere}
.tl-thought{font-size:12.5px;color:var(--muted);line-height:1.72}
.tl-text.tl-full{margin-top:8px;padding-top:8px;border-top:1px dashed var(--rule)}
.tl-code{margin:8px 0 0;padding:10px 12px;background:color-mix(in srgb,var(--canvas) 46%,var(--panel));border:1px solid var(--rule);border-radius:var(--input-curve);font:12px/1.68 "Cascadia Mono","SFMono-Regular",Consolas,monospace;color:var(--ink);white-space:pre-wrap;overflow-wrap:anywhere;max-height:330px;overflow:auto;tab-size:2}
:host([data-theme=pearl]) .tl-code{background:#f2f2ed}
.tl-result{margin-top:8px;border:1px solid var(--rule);border-radius:var(--input-curve);background:color-mix(in srgb,var(--canvas) 28%,var(--panel));overflow:hidden}
.tl-result summary{display:flex;align-items:center;gap:8px;cursor:pointer;list-style:none;padding:8px 11px;font-size:12px;color:var(--muted);user-select:none}
.tl-result summary::-webkit-details-marker{display:none}
.tl-result summary:before{content:"▸";font-size:10px;color:var(--quiet);flex:none;transition:transform .15s}
.tl-result[open] summary:before{transform:rotate(90deg)}
.tl-result[open] summary{border-bottom:1px solid var(--rule)}
.tl-result summary .sum-preview{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--quiet);font:11px/1.6 "Cascadia Mono","SFMono-Regular",Consolas,monospace}
.tl-entry[data-failed=true] .tl-result summary{color:var(--alert)}
.tl-entry[data-failed=true] .tl-result summary .sum-preview{color:color-mix(in srgb,var(--alert) 80%,var(--muted))}
.tl-result .tl-code{margin:0;border:0;border-radius:0;max-height:360px;background:transparent}
.tl-pending{display:inline-flex;align-items:center;gap:7px;margin-top:8px;font-size:12px;color:var(--accent)}
.tl-pending .now-dots{transform:scale(.9);transform-origin:left center}
.tl-pending-idle{color:var(--quiet)}
.tl-long{margin-top:5px}
.tl-long summary{cursor:pointer;width:max-content;font-size:12px;color:var(--accent);padding:2px 0}
.tl-instruction{margin-top:4px}
.tl-instruction summary{cursor:pointer;width:max-content;max-width:100%;font-size:12px;color:var(--accent);padding:2px 0;line-height:1.6}
.tl-instruction .tl-text{margin-top:8px;padding:10px 12px;border-left:2px solid color-mix(in srgb,var(--accent) 45%,transparent);border-radius:0 var(--input-curve) var(--input-curve) 0;background:color-mix(in srgb,var(--canvas) 28%,transparent);color:var(--muted);font-size:12.5px}
@container(max-width:720px){
 .detail-feed{padding-inline:13px}
 .detail-panel-head{padding-inline:14px}
}
@container(max-width:625px){
 .detail-hero{padding:16px 14px}
 .detail-avatar{width:50px;height:50px;border-radius:15px}
 .detail-avatar svg{width:41px;height:41px}
 .detail-avatar .orbit{border-radius:18px}
 .detail-title h2{font-size:18px}
 .detail-actions{width:100%;justify-content:flex-start}
 .detail-live{padding:13px 14px}
 .detail-now{font-size:13px;align-items:flex-start}
 .detail-now .now-ico{margin-top:2px}
 .detail-approval{flex-basis:100%}
 .tl-time{margin-left:0}
 .tl-entry{padding-top:11px}
 .tl-code{font-size:11.5px;padding:9px 10px}
 .detail-feed{max-height:66vh}
}
@container(max-width:455px){
 .detail-actions .btn-link{flex:1 1 100%;justify-content:center}
 .detail-actions button.sm{flex:1}
 .detail-panel-head{gap:7px;padding:12px 12px}
 .live-indicator{margin-left:0}
 .tl-rail{width:26px;height:26px;border-radius:8px}
 .tl-rail svg{width:13px;height:13px}
 .tl-entry{gap:9px}
 .tl-entry:before{left:12.5px;top:38px}
 .tl-meta{gap:5px}
}
@container(max-width:720px){
 .team-live{grid-template-columns:1fr}
 .approval-controls{grid-template-columns:1fr 1.45fr 1fr auto}
}
@container(max-width:625px){
 .approval-controls{grid-template-columns:1fr 1fr;align-items:end}
 #approval-test{grid-column:1/-1;justify-self:start}
 .brief-goal{font-size:17px}
 .brief-foot{align-items:flex-start;flex-direction:column}
 .batch{width:100%}
 .mc{padding:15px 14px 11px}
 .wb-heading h2{font-size:15px}
 #run-pick{max-width:100%;flex:1}
}
@container(max-width:455px){
 .tabs button{padding:9px 10px 11px;font-size:13px}
 .approval-head{align-items:flex-start;flex-direction:column}
 .approval-modes{width:100%}
 .approval-modes button{flex:1;padding-inline:6px}
 .approval-controls{grid-template-columns:1fr 1fr}
 .approval-controls label:nth-child(3){grid-column:1/-1}
 .wb-bar{gap:8px}
 .wb-tools{width:100%}
 .wb-tools #run-pick{flex:1}
 .brief{padding:16px 13px 13px}
 .mc-top{gap:10px}
 .mc-name{font-size:15px}
 .mc-avatar{width:44px;height:44px;border-radius:14px}
 .mc-avatar svg{width:36px;height:36px}
 .mc-avatar .orbit{border-radius:18px}
 .batch button.sm{padding:4px 8px}
 .rl-list{grid-template-columns:1fr}
}
@media(prefers-reduced-motion:reduce){
 .mc-avatar .orbit,.now-dots i,.state>i,.approval-test-result .atr-icon{animation:none!important}
 .brief-progress i{transition:none}
}
`;
