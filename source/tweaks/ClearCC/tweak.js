// ClearCC - remove the Control Center blurred background.
// Finds material/backdrop views that live inside Control Center view
// hierarchies and makes them transparent. Alpha only, fully reversible:
// turning the plugin off restores the stock blur.
let on = true;

function className(obj) { try { return obj ? String(obj.class()) : ""; } catch (e) { return ""; } }
function responds(obj, sel) { try { return !!obj && !!obj.call("respondsToSelector:", sel); } catch (e) { return false; } }
function safe(obj, sel, ...args) {
  if (!responds(obj, sel)) return null;
  try { return obj.call(sel, ...args); } catch (e) { return null; }
}

function inControlCenter(view) {
  let v = view;
  for (let depth = 0; v && depth < 14; depth++) {
    const name = className(v);
    if (/ControlCenter|CCUI|ModularControl/i.test(name)) return true;
    v = safe(v, "superview");
  }
  return false;
}

const BACKDROPS = ["MTMaterialView", "_UIBackdropView", "CCUIOverlayBackgroundView", "_MTBackdropView"];

function apply() {
  let touched = 0;
  for (const name of BACKDROPS) {
    let found = [];
    try { found = views(name) || []; } catch (e) { continue; }
    for (const v of found) {
      if (!inControlCenter(v)) continue;
      // Only the full-screen backdrop, not the module tiles themselves.
      const b = safe(v, "bounds");
      const w = b && b[1] ? Number(b[1][0]) : 0;
      const h = b && b[1] ? Number(b[1][1]) : 0;
      if (w < 300 || h < 500) continue;
      // Keep some alpha so the dark dimming layer remains, just much clearer.
      safe(v, "setAlpha:", on ? 0.35 : 1);
      touched++;
    }
  }
  if (touched) log("ClearCC:", touched, "backdrop views", on ? "cleared" : "restored");
}

apply();
after(1, apply);
every(2, apply); // Control Center views are created lazily
onSwitch(state => { on = state; apply(); log("ClearCC: switched", on ? "on" : "off"); });
log("ClearCC: loaded on", device.model, "iOS", device.system);
