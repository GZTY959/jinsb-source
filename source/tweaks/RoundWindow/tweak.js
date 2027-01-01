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

function fixKeyboard(){
  if(!on || !pref("kbout")) return;
  let wins=[]; try{wins=views("UIWindow")||[];}catch(e){}
  for(const w of wins){
    const cn=className(w);
    if(cn.indexOf("Keyboard")<0 && cn.indexOf("TextEffects")<0) continue;
    const f=safe(w,"frame"); if(!f) continue;
    const h=Math.min(+f[3]||340, 420);
    if(Math.abs(+f[2]-device.width)>2 || Math.abs(+f[1]-(device.height-h))>2){
      safe(w,"setFrame:",[0,device.height-h,device.width,h]);
      log("RoundWindow: keyboard", cn, "-> full width h", Math.round(h));
    }
  }
}
function apply(){
  const radius = Number(pref("radius")) || 36;
  const hits=[];
  let wins=[]; try{wins=views("UIWindow")||[];}catch(e){}
  for(const w of wins) scan(w,0,radius,hits);
  log("RoundWindow: radius", on?radius:0, "windows", wins.length, "rounded", hits.join(" | ")||"none");
}
apply(); after(2,apply); every(15,apply); every(3,fixKeyboard);
onPrefs(apply);
onSwitch(s=>{on=s; apply(); log("RoundWindow: switched", on?"on":"off");});
log("RoundWindow: loaded on", device.model, "iOS", device.system);
