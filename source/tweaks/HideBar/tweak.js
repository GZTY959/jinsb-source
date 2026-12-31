// HideBar - hide the home indicator (小横条). Alpha only, reversible.
let on = true;
const NAMES = ["MTLumaDodgePillView", "SBHomeGrabberView", "SBHomeGrabberTongueView", "_UIHomeIndicatorView"];
function responds(o,s){try{return !!o&&!!o.call("respondsToSelector:",s);}catch(e){return false;}}
function apply(){
  let n=0;
  for(const name of NAMES){
    let found=[]; try{found=views(name)||[];}catch(e){continue;}
    for(const v of found){ if(responds(v,"setAlpha:")){ try{v.call("setAlpha:", on?0:1); v.call("setHidden:", on); n++;}catch(e){} } }
  }
  if(n) log("HideBar:", n, "indicator views", on?"hidden":"restored");
}
// The system keeps resetting alpha, so intercept it at the setter.
for(const name of NAMES){
  hook(name, "setAlpha:", (self, orig, a) => orig(on ? 0 : a));
  hook(name, "setHidden:", (self, orig, h) => orig(on ? true : h));
}
apply(); after(1,apply); every(5,apply);
onSwitch(s=>{on=s; apply(); log("HideBar: switched", on?"on":"off");});
log("HideBar: loaded on", device.model, "iOS", device.system);
