// RoundWindow - rounder corners for the floating app window (PullOver/2nd style).
// Finds the large inset window view and sets its layer corner radius + clipping.
let on = true;
function className(o){try{return o?String(o.class()):"";}catch(e){return "";}}
function responds(o,s){try{return !!o&&!!o.call("respondsToSelector:",s);}catch(e){return false;}}
function safe(o,s,...a){if(!responds(o,s))return null;try{return o.call(s,...a);}catch(e){return null;}}

function roundView(v, radius){
  const layer = safe(v,"layer");
  if(!layer) return false;
  safe(layer,"setCornerRadius:", on?radius:0);
  safe(layer,"setMasksToBounds:", on);
  safe(v,"setClipsToBounds:", on);
  return true;
}

function scan(view, depth, radius, hits){
  if(!view || depth>3) return;
  const f = safe(view,"frame");
  if(f && f.length===4){
    const x=+f[0], y=+f[1], w=+f[2], h=+f[3];
    // Floating window: big, inset from screen edges, not full screen.
    if(w>device.width*0.6 && w<device.width-8 && h>device.height*0.5 && x>4){
      if(roundView(view, radius)) hits.push(className(view)+" "+Math.round(w)+"x"+Math.round(h)+"@"+Math.round(x)+","+Math.round(y));
    }
  }
  const subs = safe(view,"subviews") || [];
  for(const s of subs) scan(s, depth+1, radius, hits);
}

let lastStyle=-1;
function systemStyle(){
  let wins=[]; try{wins=views("UIWindow")||[];}catch(e){}
  for(const w of wins){
    const f=safe(w,"frame");
    if(f && +f[2]>=device.width-2 && +f[3]>=device.height-2){
      const tc=safe(w,"traitCollection");
      const st=tc?safe(tc,"userInterfaceStyle"):null;
      if(st===1||st===2) return st;
    }
  }
  return 0;
}
function applyStyle(){
  if(!on || !pref("darkfollow")) return;
  const st=systemStyle();
  if(!st || st===lastStyle) return;
  lastStyle=st;
  let wins=[]; try{wins=views("UIWindow")||[];}catch(e){}
  const hits=[];
  for(const w of wins){
    const walk=(v,d)=>{
      if(!v||d>3)return;
      const f=safe(v,"frame");
      if(f && +f[2]>device.width*0.6 && +f[2]<device.width-8 && +f[3]>device.height*0.5 && +f[0]>4){
        if(responds(v,"setOverrideUserInterfaceStyle:")){safe(v,"setOverrideUserInterfaceStyle:",st);hits.push(className(v));}
      }
      for(const sub of (safe(v,"subviews")||[])) walk(sub,d+1);
    };
    walk(w,0);
  }
  log("RoundWindow: style", st===2?"dark":"light", "applied", hits.join(" | ")||"none");
}
function apply(){
  const radius = Number(pref("radius")) || 36;
  const hits=[];
  let wins=[]; try{wins=views("UIWindow")||[];}catch(e){}
  for(const w of wins) scan(w,0,radius,hits);
  log("RoundWindow: radius", on?radius:0, "windows", wins.length, "rounded", hits.join(" | ")||"none");
}
apply(); after(2,apply); every(15,apply); every(3,applyStyle);
onPrefs(()=>{lastStyle=-1;apply();applyStyle();});
onSwitch(s=>{on=s; apply(); log("RoundWindow: switched", on?"on":"off");});
log("RoundWindow: loaded on", device.model, "iOS", device.system);
