// HideIsland - hide the Dynamic Island pill when it has no content.
// Adapted from DynamicNotLand's idea for jinsb script tweaks:
// hook SBSystemApertureController's content callback; when the island is
// empty, fade out the gain-map views that draw the black pill and hide the
// magician's curtain; restore them as soon as content appears.
let on = true;
let islandInUse = false; // assume idle until the controller says otherwise

function className(obj) { try { return obj ? String(obj.class()) : ""; } catch (e) { return ""; } }
function responds(obj, sel) { try { return !!obj && !!obj.call("respondsToSelector:", sel); } catch (e) { return false; } }
function safe(obj, sel, ...args) {
  if (!responds(obj, sel)) return null;
  try { return obj.call(sel, ...args); } catch (e) { log("HideIsland:", sel, "failed:", String(e)); return null; }
}

const PILL_VIEWS = ["SBSystemApertureContainerView", "_SBGainMapView", "_SBSystemApertureGainMapView", "_SBSystemApertureMagiciansCurtainView"];

function applyVisibility() {
  const hide = on && !islandInUse;
  for (const name of PILL_VIEWS) {
    let found = [];
    try { found = views(name) || []; } catch (e) { continue; }
    for (const v of found) {
      safe(v, "setAlpha:", hide ? 0 : 1);
      safe(v, "setHidden:", hide);
      // Shrink to nothing as well: alpha/hidden alone get redrawn by the system.
      try { v.call("setTransform:", hide ? [0.01, 0, 0, 0.01, 0, -200] : [1, 0, 0, 1, 0, 0]); } catch (e) {}
      const layer = safe(v, "layer");
      if (layer) safe(layer, "setOpacity:", hide ? 0 : 1);
    }
    if (found.length) log("HideIsland:", name, found.length, hide ? "hidden" : "shown");
  }
}

const hooked = hook("SBSystemApertureController",
  "systemApertureViewController:containsAnyContent:",
  (self, orig, vc, contains) => {
    const result = orig(vc, contains);
    islandInUse = !!contains;
    log("HideIsland: island in use =", islandInUse);
    try { applyVisibility(); } catch (e) { log("HideIsland: apply failed:", String(e)); }
    return result;
  });
log("HideIsland: hook", hooked ? "installed" : "FAILED - class/method not found");

applyVisibility();
every(3, applyVisibility); // catch views created after load / state drift
onSwitch(state => { on = state; applyVisibility(); log("HideIsland: switched", on ? "on" : "off"); });
log("HideIsland: loaded on", device.model, "iOS", device.system);
