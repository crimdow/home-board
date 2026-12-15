/* Home Board wall card for Home Assistant (custom:homeboard-wall).
   One card draws the whole wall: Home, Lights, each room, Thermostat, Garage and White noise,
   in the Home Board look (big round icons, heavy type, solid pills, sheets from the bottom).
   Colours: Home Board sends its own (skin, light or dark) to this page when it shows Home Assistant
   inside the wall panel; on its own it uses the Classic Home Board colours.
   Lives at /config/www/homeboard-wall.js and is loaded as the dashboard resource /local/homeboard-wall.js?v=N. */
(function () {
  "use strict";
  var VERSION = "1.51.0";
  var CLASSIC = {
    light: { bg: "#e4e5e8", ink: "#2b2e33", muted: "#7a7f88", chip: "#d5d7db", sheet: "#eeeff1", field: "#d9dbdf", hair: "#d0d2d6", accent: "#4f7bd4", onAccent: "#ffffff" },
    dark: { bg: "#1d1e22", ink: "#e4e4e2", muted: "#8b9098", chip: "#2a2b30", sheet: "#25262b", field: "#26272c", hair: "#2c2d32", accent: "#5f86d6", onAccent: "#ffffff" }
  };
  var C = { amber: "#c98a3e", red: "#d45b6c", blue: "#4f7bd4", green: "#3f9a66", violet: "#8a6bb8", teal: "#36ad9c" };
  // the same colours as the Outside tiles, as round buttons
  var SWATCHES = [
    { name: "Warm white", c: ["#ffe2b0", "#ffb35c"], kelvin: 2700 },
    { name: "Orange", c: ["#ff8c1a", "#ff3d00"], rgb: [255, 100, 0] },
    { name: "Red", c: ["#ff3b4f", "#c4001d"], rgb: [255, 0, 0] },
    { name: "Pink", c: ["#ff5cbf", "#ff0080"], rgb: [255, 60, 150] },
    { name: "Purple", c: ["#b05cff", "#6a00f4"], rgb: [140, 0, 255] },
    { name: "Blue", c: ["#36a3ff", "#0047ff"], rgb: [0, 80, 255] },
    { name: "Green", c: ["#3cf07a", "#00a83e"], rgb: [0, 255, 0] }
  ];
  // Settings page (gear on the wall's home page): Home Assistant helpers it shows and changes; config `settings:` may override any id
  var SETTINGS = {
    alarm: { enabled: "input_boolean.bed_alarm", ringing: "input_boolean.bed_alarm_ringing", time: "input_datetime.bed_alarm_time", days: "input_text.bed_alarm_days",
      stop_after: "input_number.bed_alarm_stop_after", snooze: "input_number.bed_alarm_snooze", pattern: "input_select.bed_alarm_pattern",
      snooze_timer: "timer.bed_alarm_snooze_timer", stop: "script.bed_alarm_stop", snooze_now: "script.bed_alarm_snooze", test: "script.bed_alarm_test",
      skip: "input_boolean.bed_alarm_skip" },   // skip the next alarm only (Bed Button double press after 10 PM, the phone note, or here)
    outside: { enabled: "input_boolean.outside_schedule", morning: "input_boolean.outside_morning", on_mode: "input_select.outside_on_mode", on_time: "input_datetime.outside_on_time",
      off_time: "input_datetime.outside_off_time", brightness: "input_number.outside_brightness", colour: "input_select.outside_colour",
      // the morning run's own settings (Night / Morning switch on the Outside lights page)
      m_on_mode: "input_select.outside_morning_on_mode", m_on_time: "input_datetime.outside_morning_on_time", m_off_mode: "input_select.outside_morning_off_mode",
      m_off_time: "input_datetime.outside_morning_off_time", m_brightness: "input_number.outside_morning_brightness", m_colour: "input_select.outside_morning_colour",
      flood_night: "input_boolean.outside_flood_night", flood_morning: "input_boolean.outside_flood_morning" }
  };
  var OUT_COLOURS = [{ name: "Warm white", c: ["#ffe2b0", "#ffb35c"] }, { name: "Candlelight", c: ["#ffb347", "#ff5e00"] }].concat(SWATCHES.slice(1).map(function (x) { return { name: x.name, c: x.c }; }));
  var DAYS = [["sun", "S"], ["mon", "M"], ["tue", "T"], ["wed", "W"], ["thu", "T"], ["fri", "F"], ["sat", "S"]];
  var MODES = [   // the girls' rooms
    { v: "Sleep", l: "Sleep", i: "mdi:weather-night", cls: "sleep" },
    { v: "Wake up", l: "Wake", i: "mdi:weather-sunny", cls: "wake" },
    { v: "All off", l: "Off", i: "mdi:power", cls: "off" }
  ];
  var HATCH_COLORS = [   // bright, saturated presets for the Hatch light
    { name: "Red", c: ["#ff3b4f", "#c4001d"], rgb: [255, 0, 0] },
    { name: "Orange", c: ["#ff8c1a", "#ff3d00"], rgb: [255, 90, 0] },
    { name: "Amber", c: ["#ffc53d", "#ff9500"], rgb: [255, 160, 0] },
    { name: "Yellow", c: ["#fff05a", "#ffd000"], rgb: [255, 230, 0] },
    { name: "Green", c: ["#3cf07a", "#00a83e"], rgb: [0, 255, 60] },
    { name: "Teal", c: ["#3ff5e0", "#00b3a4"], rgb: [0, 255, 200] },
    { name: "Blue", c: ["#36a3ff", "#0047ff"], rgb: [0, 70, 255] },
    { name: "Purple", c: ["#b05cff", "#6a00f4"], rgb: [130, 0, 255] },
    { name: "Pink", c: ["#ff5cbf", "#ff0080"], rgb: [255, 0, 140] },
    { name: "White", c: ["#ffffff", "#e6ecf5"], rgb: [255, 255, 255] }
  ];
  var SOUND_COLORS = [["#b05cff", "#6a00f4"], ["#36a3ff", "#0047ff"], ["#3cf07a", "#00a83e"], ["#ff8c1a", "#ff3d00"], ["#ff5cbf", "#ff0080"], ["#3ff5e0", "#00b3a4"], ["#ffc53d", "#ff9500"]];
  var SOUNDS = {   // Hatch sound names → an icon and a colour (noise purple, water blue, nature green, music pink, home amber)
    BrownNoise: { i: "mdi:waveform", c: ["#b05cff", "#6a00f4"] }, WhiteNoise: { i: "mdi:sine-wave", c: ["#c99bff", "#8a4dff"] },
    Fan: { i: "mdi:fan", c: ["#ffc53d", "#ff9500"] }, Dryer: { i: "mdi:tumble-dryer", c: ["#ffc53d", "#ff9500"] }, Vacuum: { i: "mdi:vacuum", c: ["#ffc53d", "#ff9500"] },
    Heartbeat: { i: "mdi:heart-pulse", c: ["#ff3b4f", "#c4001d"] },
    Rain: { i: "mdi:weather-pouring", c: ["#36a3ff", "#0047ff"] }, Thunderstorm: { i: "mdi:weather-lightning-rainy", c: ["#5b6cff", "#2a2fd6"] },
    Ocean: { i: "mdi:waves", c: ["#3ff5e0", "#00b3a4"] }, CalmSea: { i: "mdi:wave", c: ["#36d1ff", "#0090d6"] }, Water: { i: "mdi:water", c: ["#36a3ff", "#0067ff"] },
    Wind: { i: "mdi:weather-windy", c: ["#9fe8ff", "#3fb4e6"] },
    Birds: { i: "mdi:bird", c: ["#3cf07a", "#00a83e"] }, Crickets: { i: "mdi:grass", c: ["#8be04a", "#3f9a1e"] }, ForestLake: { i: "mdi:pine-tree", c: ["#3cf07a", "#00875a"] }, CampfireLake: { i: "mdi:campfire", c: ["#ff8c1a", "#ff3d00"] },
    Brahms: { i: "mdi:music-clef-treble", c: ["#ff5cbf", "#ff0080"] }, RockABye: { i: "mdi:baby-carriage", c: ["#ff7ad1", "#e0218a"] }, Twinkle: { i: "mdi:star-four-points", c: ["#ffe45c", "#ffb700"] }
  };
  var CT_SWATCHES = [   // lights that only do whites
    { name: "Warm white", c: ["#ffe2b0", "#ffb35c"], kelvin: 2700 },
    { name: "Daylight", c: ["#ffffff", "#dfe9ff"], kelvin: 5000 }
  ];
  var COLOR_MODES = ["hs", "xy", "rgb", "rgbw", "rgbww"];

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function icon(name, size) { return '<ha-icon icon="' + esc(name) + '" style="--mdc-icon-size:' + (size || 40) + 'px"></ha-icon>'; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function mix(hex, other, t) {   // blend two #rrggbb colours
    function p(h) { h = h.replace("#", ""); if (h.length === 3) h = h.replace(/./g, "$&$&"); return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
    var a = p(hex), b = p(other);
    return "#" + a.map(function (x, i) { return ("0" + Math.round(x + (b[i] - x) * t).toString(16)).slice(-2); }).join("");
  }
  function rgbHex(rgb) { return "#" + rgb.map(function (x) { return ("0" + Math.round(x).toString(16)).slice(-2); }).join(""); }

  class HomeBoardWall extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: "open" });
      this._route = ["home"];
      this._drag = null;
      this._hold = 0;           // don't redraw until this time (a slider was just moved, or a tap just ended)
      this._press = false;      // a finger is on the screen: redrawing now would swallow the tap
      this._pending = {};       // thermostat set points being nudged
      this._sig = "";
      this._look = null;
      // Inside Home Board (the wall panel, Home Board's Home Assistant page) the colours come from Home Board.
      // On its own (the Home Assistant app) it's always the Classic look, Light / Dark / Auto from Settings (per device).
      this._inHB = window.top !== window;
      if (this._inHB) { try { this._look = JSON.parse(localStorage.getItem("hb-wall-look") || "null"); } catch (e) {} }
      this._mode = "auto"; this._style = "classic";
      try { this._mode = localStorage.getItem("hb-wall-mode") || "auto"; this._style = localStorage.getItem("hb-wall-style") === "theme" ? "theme" : "classic"; } catch (e) {}
      this._onMsg = this._onMsg.bind(this);
    }

    setConfig(config) {
      this._config = config || {};
      this._sig = "";
      if (this._hass) this._render();
    }
    getCardSize() { return 12; }
    getGridOptions() { return { columns: "full", rows: "auto" }; }

    connectedCallback() {
      window.addEventListener("message", this._onMsg);
      // ?page=garage (e.g. from a phone alert) opens that page of the wall
      if (!this._onLoc) this._onLoc = () => this._routeFromUrl();
      window.addEventListener("location-changed", this._onLoc); window.addEventListener("popstate", this._onLoc);
      this._routeFromUrl();
      this._full = window.top !== window || /[?&](kiosk|wall)\b/.test(location.search);
      this.toggleAttribute("full", this._full);
      if (!this._wired) this._wire();
      if (!this._ro && window.ResizeObserver) {
        this._ro = new ResizeObserver(() => { var n = this.clientWidth < 620; if (n !== this.hasAttribute("narrow")) this.toggleAttribute("narrow", n); });
        this._ro.observe(this);
      }
      requestAnimationFrame(() => this._paintLook());   // the theme's colours are only readable once on the page
      if (!this._mq && window.matchMedia) { this._mq = matchMedia("(prefers-color-scheme: dark)"); this._mq.addEventListener("change", () => { if (this._mode === "auto") setTimeout(() => { this._paintLook(); this._sig = ""; this._render(); }, 200); }); }
      this._askLook();   // Home Board answers with its colours right away
      this._warmCameras();
      if (!this._onVis) { this._onVis = () => { if (document.visibilityState === "visible") this._warmCameras(); }; document.addEventListener("visibilitychange", this._onVis); }
      // a wall panel left on a sub-page drifts home after a few minutes
      this._idle = setInterval(() => {
        this._tellAlerts();   // "open for N minutes" grows without any state change
        if (this._route[0] !== "home" && Date.now() - (this._touched || 0) > 3 * 60000) { this._route = ["home"]; this._sig = ""; this._render(); }
        else if ((this._route[0] === "garage" || this._route[0] === "home") && !this._drag && !this._sheet) { this._sig = ""; this._maybeRender(); }   // "open for N min", "running 32 min"
      }, 30000);
    }
    disconnectedCallback() {
      window.removeEventListener("message", this._onMsg); clearInterval(this._idle);
      if (this._onLoc) { window.removeEventListener("location-changed", this._onLoc); window.removeEventListener("popstate", this._onLoc); }
    }
    _routeFromUrl() {
      var m = /[?&]page=([a-z]+)(?:\/(\d+))?/.exec(location.search); if (!m) return;
      var key = m[0] + location.pathname; if (key === this._urlRoute && Date.now() - (this._urlAt || 0) < 3000) return;
      this._urlRoute = key; this._urlAt = Date.now();
      if (["home", "lights", "thermostat", "garage", "noise", "music", "cams", "settings"].indexOf(m[1]) < 0 && !m[2]) return;
      this._route = m[2] ? [m[1], +m[2]] : [m[1]]; this._sheet = null; this._touched = Date.now(); this._sig = "";
      if (this._hass && this._config) this._render();
    }

    _onMsg(e) {
      var ok = (this._config && this._config.homeboard_origin) || "https://home.jermins.com";
      if (e.origin !== ok || !e.data) return;
      if (e.data.hb === "warm") { this._warmCameras(); return; }   // Home Board: the wall panel just woke up
      if (e.data.hb === "go" && typeof e.data.route === "string") {   // Home Board opening a page here (a screensaver alert was tapped)
        var p = e.data.route.split("/"); this._route = p.length > 1 ? [p[0], +p[1]] : [p[0]]; this._sheet = null;
        this._touched = Date.now(); this._sig = ""; this._render(); return;
      }
      if (e.data.hb !== "look" || !this._inHB) return;
      var look = e.data.look;
      this._matchHaTheme(look);
      if (JSON.stringify(look) === JSON.stringify(this._look)) return;
      this._look = look;
      try { localStorage.setItem("hb-wall-look", JSON.stringify(look)); } catch (x) {}
      this._paintLook();
    }

    // Put Home Assistant itself (its loading screen, its other pages) on the same theme and light/dark as Home
    // Board, in this browser only. Home Assistant remembers it, so the next start is already right.
    _matchHaTheme(look) {
      var h = this._hass; if (!h || !h.themes || !look || !look.skin) return;
      // the themes in ha/homeboard-theme.yaml: "Home Board" (Classic), "Home Board Barbie", ...
      var want = look.skin === "classic" ? "home board" : "home board " + String(look.skin).toLowerCase();
      var name = Object.keys(h.themes.themes || {}).find((n) => n.toLowerCase() === want);
      if (!name) return;
      var cur = h.selectedTheme || {};
      if (cur.theme === name && cur.dark === !!look.dark) return;
      this.dispatchEvent(new CustomEvent("settheme", { detail: { theme: name, dark: !!look.dark }, bubbles: true, composed: true }));
    }
    _darkOn() { return this._mode === "dark" || (this._mode !== "light" && matchMedia("(prefers-color-scheme: dark)").matches); }
    _matchHaClassic() {   // Home Assistant's own pages in this app: the Classic Home Board theme, same light/dark choice
      var h = this._hass; if (!h || !h.themes) return;
      var name = Object.keys(h.themes.themes || {}).find((n) => n.toLowerCase() === "home board"); if (!name) return;
      var cur = h.selectedTheme || {}, detail = { theme: name };
      if (this._mode !== "auto") detail.dark = this._mode === "dark";
      if (cur.theme === name && cur.dark === detail.dark) return;
      this.dispatchEvent(new CustomEvent("settheme", { detail: detail, bubbles: true, composed: true }));
    }
    _askLook() { if (window.parent !== window) { try { window.parent.postMessage({ hb: "wantlook" }, "*"); } catch (e) {} } }

    // Things worth a look, for Home Board's screensaver: a garage door left open, something blocking it, and any
    // "alerts" from the card config (e.g. a helper an automation turns on when the washer finishes).
    _alerts() {
      var c = this._config, out = [], g = c.garage || {}, after = g.alert_after == null ? 60 : g.alert_after;
      (g.doors || []).forEach((d, i) => {
        var s = this._s(d.entity), ob = d.obstruction && this._s(d.obstruction), name = d.name || "Garage door";
        // key: which alert, and since when, so one cleared on the panel comes back the next time it happens
        if (ob && ob.state === "on") out.push({ id: "ob" + i, key: "ob" + i + ":" + ob.last_changed, icon: "garage", tone: "red", text: name + ": something is in the way", go: "garage" });
        if (s && s.state === "open") {
          var mins = Math.floor((Date.now() - new Date(s.last_changed)) / 60000);
          if (mins >= after) out.push({ id: "door" + i, key: "door" + i + ":" + s.last_changed, icon: "garage", tone: "amber", text: name + " open for " + this._dur(mins), go: "garage" });
        }
      });
      // { entity, state ("on"), for (minutes), text ("{dur}" = how long), alt, icon, tone, go (a wall page, or none) }
      (c.alerts || []).forEach((a, i) => {
        var s = this._s(a.entity); if (!s) return;
        // shows while: state equals `state` ("on"), or the number is above `above` / below `below`
        var num = parseFloat(s.state);
        if (a.above != null || a.below != null) { if (isNaN(num) || (a.above != null && !(num > a.above)) || (a.below != null && !(num < a.below))) return; }
        else if (s.state !== (a.state == null ? "on" : String(a.state))) return;
        var mins = Math.floor((Date.now() - new Date(s.last_changed)) / 60000);
        if (mins < (a.for || 0)) return;
        var text = a.text || s.attributes.friendly_name || a.entity;
        // "{attr}" = an attribute (a path like "Alerts.0.Headline"), "{state}" = the state, rounded
        if (a.attr) { var v = a.attr.split(".").reduce((o, k) => (o == null ? o : o[k]), s.attributes); text = text.replace("{attr}", v == null ? "" : String(v)); }
        text = text.replace("{state}", isNaN(num) ? s.state : String(Math.round(num)));
        // alt: { entity, above, text } — a different wording while another reading is high (e.g. CO instead of smoke)
        var alt = a.alt && this._s(a.alt.entity);
        if (alt && parseFloat(alt.state) > (a.alt.above || 0) && a.alt.text) text = a.alt.text;
        text = text.replace("{dur}", mins < 1 ? "a moment" : this._dur(mins));
        out.push({ id: "a" + i, key: "a" + i + ":" + s.last_changed, icon: a.icon || "alert", tone: a.tone || "blue", text: text, go: a.go || "" });
      });
      return out;
    }
    _tellAlerts() {
      if (window.parent === window || !this._hass) return;
      var list = this._alerts(), key = JSON.stringify(list);
      if (key === this._alertKey && Date.now() - (this._alertAt || 0) < 30000) return;
      this._alertKey = key; this._alertAt = Date.now();
      try { window.parent.postMessage({ hb: "alerts", alerts: list }, "*"); } catch (e) {}
    }

    // Tell Home Board what the speakers are playing, so its screensaver can show it (title, artist, cover).
    _tellNowPlaying() {
      if (window.parent === window) return;
      var sp = this._speakers().map((x) => this._s(x.entity)).filter((x) => x && (x.state === "playing" || x.state === "paused"));
      var p = sp.find((x) => x.state === "playing") || null;
      var a = p ? p.attributes : {};
      var np = p ? { playing: true, title: a.media_title || "", artist: a.media_artist || "", album: a.media_album_name || "", speaker: a.friendly_name || "", pic: a.entity_picture || "" } : { playing: false };
      var key = JSON.stringify(np);
      if (key === this._npKey && Date.now() - (this._npAt || 0) < 30000) return;
      this._npKey = key; this._npAt = Date.now();
      var send = (art) => { try { window.parent.postMessage({ hb: "nowplaying", np: Object.assign({}, np, { art: art || "" }) }, "*"); } catch (e) {} };
      if (!np.pic) return send("");
      if (this._artFor === np.pic) return send(this._art);
      // the cover is on this Home Assistant: hand it over as a picture Home Board can show
      fetch(np.pic).then((r) => r.ok ? r.blob() : null).then((b) => {
        if (!b) return send("");
        var fr = new FileReader(); fr.onload = () => { this._artFor = np.pic; this._art = fr.result; send(fr.result); }; fr.readAsDataURL(b);
      }).catch(() => send(""));
    }

    set hass(hass) {
      var themeChanged = this._hass && hass.themes !== this._hass.themes;
      this._hass = hass;
      Object.keys(this._live || {}).forEach((id) => { var cs = this._live[id].firstChild; if (cs) { cs.hass = hass; if (hass.states[id] && cs.stateObj !== hass.states[id] && cs.stateObj && cs.stateObj.attributes.access_token !== hass.states[id].attributes.access_token) cs.stateObj = hass.states[id]; } });
      if (this._config && this._config.music) this._tellNowPlaying();
      if (this._config) this._tellAlerts();
      if (!this._themed && this._inHB && this._look) { this._themed = true; this._matchHaTheme(this._look); }
      else if (!this._themed && !this._inHB && hass.themes) { this._themed = true; if (this._style !== "theme") this._matchHaClassic(); }
      if (themeChanged) requestAnimationFrame(() => this._paintLook());
      if (!this.shadowRoot.firstChild) this._render();
      else this._maybeRender();
    }

    /* ---------- helpers on states ---------- */
    _s(id) { return this._hass && this._hass.states[id]; }
    _on(id) { var s = this._s(id); return !!s && s.state === "on"; }
    _rooms() { return this._config.rooms || []; }
    _roomLights(r) {   // every light card in a room, with side-by-side rows ([a, b]) opened up
      var out = [], one = function (l) { return typeof l === "string" ? { entity: l } : l; };
      (r.lights || []).forEach(function (l) { if (Array.isArray(l)) l.forEach(function (x) { out.push(one(x)); }); else out.push(one(l)); });
      return out;
    }
    _pairBulbs(r) {   // the lights shown as half-width cards: r.pairs, then each [a, b] row in r.lights
      var out = (r.pairs || []).slice();
      (r.lights || []).forEach(function (l) { if (Array.isArray(l)) l.forEach(function (x) { out.push(typeof x === "string" ? { entity: x } : x); }); else if (l && l.simple) out.push(l); });
      return out;
    }
    _offAlso(r) {   // turning a whole room off also turns off its other lights (e.g. task lamps); on is only the main ones
      var main = this._roomMain(r), skip = main.concat(this._members(main));
      var list = r.off_also || (r.toggles || r.inline || r.quick ? [] : this._roomIds(r));   // Outside keeps its floods separate
      return list.filter(function (id) { return id.indexOf("light.") === 0 && skip.indexOf(id) < 0; });
    }
    _roomMain(r) {   // what the room's own slider moves
      if (r.group) return [r.group];
      if (r.main) return r.main;
      return this._roomLights(r).map(function (l) { return l.entity; });
    }
    _roomIds(r) {   // every light in a room: its main lights plus the listed ones
      var out = (r.main || []).slice();
      this._roomLights(r).forEach(function (l) { if (out.indexOf(l.entity) < 0) out.push(l.entity); });
      (r.pairs || []).forEach(function (l) { if (out.indexOf(l.entity) < 0) out.push(l.entity); });
      return out;
    }
    _allLights() {
      var out = [];
      this._rooms().forEach((r) => this._roomIds(r).forEach(function (id) { if (out.indexOf(id) < 0) out.push(id); }));
      return out;
    }
    _has(controls, k) { return !controls || controls.indexOf(k) >= 0; }
    _supportsCt(ids) { return ids.some((id) => { var s = this._s(id); return s && (s.attributes.supported_color_modes || []).indexOf("color_temp") >= 0; }); }
    _supportsColor(ids) { return ids.some((id) => { var s = this._s(id); return s && (s.attributes.supported_color_modes || []).some(function (m) { return COLOR_MODES.indexOf(m) >= 0; }); }); }
    _dimmable(ids) { return ids.some((id) => { var s = this._s(id); return s && (s.attributes.supported_color_modes || []).some(function (m) { return m !== "onoff"; }); }); }
    _bri(ids) {   // average brightness (0-100) of the lights that are on
      var v = [];
      ids.forEach((id) => { var s = this._s(id); if (s && s.state === "on") v.push(s.attributes.brightness != null ? s.attributes.brightness / 2.55 : 100); });
      return v.length ? Math.round(v.reduce(function (a, b) { return a + b; }, 0) / v.length) : 0;
    }
    _temp(ids) {   // 0 = warmest, 100 = coolest
      for (var i = 0; i < ids.length; i++) {
        var s = this._s(ids[i]); if (!s || s.state !== "on") continue;
        var a = s.attributes, k = a.color_temp_kelvin, lo = a.min_color_temp_kelvin || 2000, hi = a.max_color_temp_kelvin || 6500;
        if (k) return Math.round((k - lo) / (hi - lo) * 100);
      }
      return 35;
    }
    _hue(ids) {   // 0-100 along the rainbow
      for (var i = 0; i < ids.length; i++) { var s = this._s(ids[i]); if (s && s.state === "on" && s.attributes.hs_color && s.attributes.color_mode !== "color_temp") return Math.round(s.attributes.hs_color[0] / 3.6); }
      return 0;
    }
    _ctRange(ids) {
      var lo = 2000, hi = 6500, found = false;
      ids.forEach((id) => { var a = (this._s(id) || {}).attributes; if (a && a.min_color_temp_kelvin) { if (!found) { lo = a.min_color_temp_kelvin; hi = a.max_color_temp_kelvin; found = true; } else { lo = Math.max(lo, a.min_color_temp_kelvin); hi = Math.min(hi, a.max_color_temp_kelvin); } } });
      return [lo, hi];
    }
    _glow(ids) {   // the colour a room is lit in (for its icon)
      for (var i = 0; i < ids.length; i++) {
        var s = this._s(ids[i]); if (!s || s.state !== "on") continue;
        if (s.attributes.rgb_color && s.attributes.color_mode !== "color_temp") return rgbHex(s.attributes.rgb_color);
        return "#f2b25c";
      }
      return null;
    }
    _onCount(ids) { return ids.filter((id) => this._on(id)).length; }
    _call(domain, service, data) {   // a command Home Assistant or the device refuses shows a short note instead of failing silently
      var p = this._hass.callService(domain, service, data);
      if (p && p.catch) p.catch((err) => {
        var id = data && data.entity_id, s = typeof id === "string" ? this._s(id) : null;
        var who = s && s.attributes.friendly_name ? s.attributes.friendly_name : Array.isArray(id) ? (id.length === 1 ? ((this._s(id[0]) || {}).attributes || {}).friendly_name || id[0] : id.length + " lights") : (id || domain);
        try { console.warn("homeboard-wall: " + domain + "." + service + " failed", data, err); } catch (x) {}
        this._toast = { text: "Didn\u2019t go through: " + who + ". Try again.", until: Date.now() + 5000 };
        this._sig = ""; this._maybeRender();
        clearTimeout(this._toastT); this._toastT = setTimeout(() => { this._toast = null; this._sig = ""; this._maybeRender(); }, 5100);
      });
    }

    /* ---------- redraw only when something we show changed ---------- */
    _watched() {
      var c = this._config, ids = this._allLights().slice();
      this._rooms().forEach(function (r) { if (r.group) ids.push(r.group); });
      if (c.thermostat) ids.push(c.thermostat);
      ((c.garage || {}).doors || []).forEach(function (d) { ["entity", "light", "obstruction"].forEach(function (k) { if (d[k]) ids.push(d[k]); }); });
      ((c.garage || {}).remote_locks || []).forEach(function (x) { ids.push(x); });
      if ((c.garage || {}).light) ids.push(c.garage.light);
      (c.noise || []).forEach(function (n) { ["player", "volume", "light"].forEach(function (k) { if (n[k]) ids.push(n[k]); }); });
      this._speakers().forEach(function (sp) { ids.push(sp.entity); });
      var sp = this._spotify(); if (sp) ids.push(sp);
      (c.appliances || []).forEach(function (x) { ids.push(x.entity); if (x.started) ids.push(x.started); });
      this._rooms().forEach((r) => { this._pairBulbs(r).forEach(function (x) { ids.push(x.entity); }); });
      (c.door_sensors || []).forEach(function (x) { ids.push(x.entity); if (x.tamper) ids.push(x.tamper); });
      if (c.settings) { var st = this._set(); ["alarm", "outside"].forEach(function (k) { Object.keys(st[k]).forEach(function (j) { ids.push(st[k][j]); }); }); }
      if (c.armed) ids.push(c.armed);
      if (c.room_modes) ids.push(c.room_modes.entity);
      (c.kitchen || []).forEach(function (k) { (k.parts || []).forEach(function (x) { ids.push(x.entity); }); ["setpoint", "temperature", "job"].forEach(function (f) { if (k[f]) ids.push(k[f]); }); });
      return ids;
    }
    /* ---------- music ---------- */
    _speakers() { return ((this._config.music || {}).speakers || []).map(function (x) { return typeof x === "string" ? { entity: x } : x; }); }
    _spotify() {   // the Spotify account, once it's connected in Home Assistant (found by itself)
      var m = this._config.music || {};
      if (m.spotify) return m.spotify;
      return this._hass ? Object.keys(this._hass.states).find(function (e) { return e.indexOf("media_player.spotify") === 0; }) : null;
    }
    _nowLine(s) {
      var a = s.attributes;
      if (s.state === "playing" || s.state === "paused") {
        var t = [a.media_title, a.media_artist].filter(Boolean).join(" · ");
        return (s.state === "paused" ? "Paused" : "Playing") + (t ? " · " + t : "");
      }
      return s.state === "unavailable" ? "Not reachable" : "Off";
    }
    _musicPage() {   // Music Assistant: what's playing on the chosen speaker, and your Spotify playlists to start
      var m = this._config.music || {}, spk = this._speakers();
      if (!spk.length) return '<div class="page">' + this._head("Music", "home") + '<div class="card">No speakers set up.</div></div>';
      if (!this._mp || !spk.some((x) => x.entity === this._mp)) {
        var playingNow = spk.find((x) => { var st = this._s(x.entity); return st && st.state === "playing"; });
        this._mp = (playingNow || spk[0]).entity;
      }
      var id = this._mp, s = this._s(id), a = s ? s.attributes : {}, playing = s && s.state === "playing", out = [];
      var name = (spk.find((x) => x.entity === id) || {}).name || a.friendly_name || id;
      var h = '<div class="card music' + (playing ? " playing" : "") + '"><div class="row">' +
        (a.entity_picture && (playing || s.state === "paused") ? '<img class="art" src="' + esc(a.entity_picture) + '" alt="">' : '<span class="ic" style="background:' + (playing ? C.teal : "var(--chip)") + ";color:" + (playing ? "#fff" : C.teal) + '">' + icon("mdi:speaker", 40) + "</span>") +
        '<span class="words"><b>' + esc(playing || (s && s.state === "paused") ? (a.media_title || name) : name) + "</b><i>" + esc(playing || (s && s.state === "paused") ? [a.media_artist, s.state === "paused" ? "Paused" : ""].filter(Boolean).join(" · ") : s ? this._nowLine(s) : "Not found") + "</i></span></div>" +
        (s && (playing || s.state === "paused") ? this._transport(id, playing) : "") +
        (s && s.state !== "unavailable" ? this._slider("mvol", [id], Math.round((a.volume_level || 0) * 100), "Volume") : "");
      if (spk.length > 1) h += '<div class="label">Play on</div><div class="chips">' + spk.map((x) => '<button class="chip' + (x.entity === id ? " on" : "") + '" data-pick="' + esc(x.entity) + '">' + esc(x.name || x.entity) + "</button>").join("") + "</div>";
      out.push(h + "</div>");
      out.push('<div class="card"><div class="label">Playlists</div><div class="plist">' + this._plistHtml() + "</div></div>");
      if (!this._plists || Date.now() - this._plistsAt > 10 * 60e3) this._loadPlaylists();
      return '<div class="page">' + this._head("Music", "home") + '<div class="scroll"><div class="stack">' + out.join("") + "</div></div></div>";
    }
    _plistHtml() {
      var p = this._plists;
      if (!p) return '<span class="sub">Loading…</span>';
      if (p.error) return '<span class="sub">' + esc(p.error) + "</span>";
      if (!p.length) return '<span class="sub">No playlists yet. Sign in to Spotify in Music Assistant (Settings → Providers).</span>';
      return '<div class="pgrid">' + p.map(function (x, k) {
        return '<button class="pl" data-plist="' + k + '">' + (x.image ? '<img src="' + esc(x.image) + '" alt="" loading="lazy">' : '<span class="noart">' + icon("mdi:playlist-music", 40) + "</span>") + "<b>" + esc(x.name) + "</b></button>";
      }).join("") + "</div>";
    }
    async _loadPlaylists() {
      if (this._plLoading) return; this._plLoading = true;
      var m = this._config.music || {};
      try {
        var entry = m.config_entry_id;
        if (!entry) { var es = await this._hass.callWS({ type: "config_entries/get", domain: "music_assistant" }); entry = es[0] && es[0].entry_id; }
        if (!entry) throw new Error("Music Assistant isn't set up.");
        var res = await this._hass.callWS({ type: "call_service", domain: "music_assistant", service: "get_library", service_data: { config_entry_id: entry, media_type: "playlist", limit: m.limit || 24, order_by: "last_played" }, return_response: true });
        var items = ((res.response || res).items || []);
        this._plists = items.map(function (x) {
          var img = x.image && (typeof x.image === "string" ? x.image : x.image.path || x.image.url);
          // a home-network (http) picture only shows when the page itself is on the home network
          var ok = img && (/^https:/.test(img) || (/^http:/.test(img) && location.protocol === "http:"));
          return { name: x.name, uri: x.uri, image: ok ? img : null };
        });
      } catch (e) { this._plists = { error: "Couldn't load playlists: " + (e.message || e.code || e) }; }
      this._plistsAt = Date.now(); this._plLoading = false;
      var box = this.shadowRoot.querySelector(".plist"); if (box) box.innerHTML = this._plistHtml();
    }
    /* Sounds: every Hatch sound, and the favourites saved in the Hatch app (a story saved there shows up too) */
    _soundsPage(i) {
      var n = (this._config.noise || [])[i]; if (!n || !n.player) { this._route = ["noise"]; return this._noisePage(); }
      var p = this._s(n.player), a = p ? p.attributes : {}, playing = p && p.state === "playing", cur = playing ? a.sound_mode : null;
      var list = (a.sound_mode_list || []).filter(function (x) { return x !== "White Noise" && x !== "NONE"; });
      var prefix = "scene." + n.player.replace(/^media_player\./, "").replace(/_media_player$/, "") + "_";
      var favs = Object.keys(this._hass.states).filter(function (e) { return e.indexOf(prefix) === 0; });
      var out = [];
      out.push('<div class="card"><div class="row"><span class="ic" style="background:' + (playing ? C.violet : "var(--chip)") + ";color:" + (playing ? "#fff" : C.violet) + '">' + icon(playing ? SOUNDS[cur] && SOUNDS[cur].i || "mdi:music-note" : "mdi:music-note-off", 40) + "</span>" +
        '<span class="words"><b>' + (playing ? esc(this._soundName(cur)) : "Nothing playing") + "</b><i>" + esc(n.name) + "’s Hatch</i></span>" +
        (playing ? '<button class="pill" data-mpact="media_stop" data-mp="' + esc(n.player) + '">Off</button>' : "") + "</div></div>");
      if (favs.length) out.push('<div class="card"><div class="label">Favorites</div><div class="scenes">' + favs.map((e, k) => {
        var nm = (this._s(e).attributes.friendly_name || e).replace(/^.*?Hatch\s*/i, "").replace(/^Primary Bedroom\s*/i, "") || "Favorite";
        var c = SOUND_COLORS[k % SOUND_COLORS.length];
        return '<button class="scene" data-scene="' + esc(e) + '" style="--c1:' + c[0] + ";--c2:" + c[1] + '">' + icon("mdi:star", 34) + "<span>" + esc(nm) + "</span></button>";
      }).join("") + "</div></div>");
      out.push('<div class="card"><div class="label">Sounds</div><div class="scenes snd">' + list.map((x) => {
        var d = SOUNDS[x] || { i: "mdi:music-note", c: SOUND_COLORS[0] }, on = x === cur;
        return '<button class="scene' + (on ? " playing" : "") + '" data-sound="' + esc(x) + '" data-mp="' + esc(n.player) + '" style="--c1:' + d.c[0] + ";--c2:" + d.c[1] + '">' + icon(d.i, 34) + "<span>" + esc(this._soundName(x)) + "</span></button>";
      }).join("") + "</div></div>");
      var back = this._from && this._from[0] === "room" ? this._from.join("/") : "noise";
      return '<div class="page">' + this._head(n.name + "’s sounds", back) + '<div class="scroll"><div class="stack">' + out.join("") + "</div></div></div>";
    }
    _soundName(x) {
      var names = { BrownNoise: "Brown noise", WhiteNoise: "White noise", CalmSea: "Calm sea", CampfireLake: "Campfire", ForestLake: "Forest lake", RockABye: "Rock-a-bye" };
      return names[x] || x;
    }

    _hatchShown(id) {   // what to show for a Hatch light: a colour just picked wins until the Hatch catches up
      var s = this._s(id), on = !!s && s.state === "on", rgb = s && s.attributes.rgb_color, o = this._hatchOpt && this._hatchOpt[id];
      if (o && Date.now() < o.until) return { on: true, rgb: o.rgb };
      return { on: on, rgb: on && rgb ? rgb.slice(0, 3) : null };
    }
    _hatchLightPage(i) {
      var n = (this._config.noise || [])[i]; if (!n || !n.light) { this._route = ["noise"]; return this._noisePage(); }
      var id = n.light, s = this._s(id), hs = this._hatchShown(id), on = hs.on, c = hs.rgb;
      var bri = s && s.state === "on" && s.attributes.brightness ? Math.round(s.attributes.brightness / 2.55) : on ? 60 : 0;
      var ob = this._hatchBri && this._hatchBri[id]; if (ob && Date.now() < ob.until) bri = ob.v;
      var lc = c ? "rgb(" + c.join(",") + ")" : null;
      var h = '<div class="card light hatchcard' + (on ? " lit" : "") + '"' + (lc ? ' style="--glow:' + lc + '"' : "") + '><div class="row">' +
        '<button class="ic" data-toggle="' + esc(id) + '" aria-label="Turn the light on or off">' + icon("mdi:lightbulb-night", 40) + "</button>" +
        '<button class="words" data-toggle="' + esc(id) + '"><b>' + esc(n.name) + "’s Hatch light</b><i>" + (on ? "On" : "Off") + "</i></button></div>" +
        '<div class="label">Brightness</div>' + this._slider("hbri", [id], bri) +
        '<div class="label">Color</div><div class="wheelwrap"><div class="wheel" data-wheel="' + esc(id) + '">' + (lc ? '<span class="wmark" style="' + this._wheelPos(c) + "background:" + lc + '"></span>' : "") + "</div></div>" +
        '<div class="swatches hatch">' + HATCH_COLORS.map(function (x, k) {
          return '<button class="sw" data-hcolor="' + k + '" data-ids="' + esc(id) + '" aria-label="' + x.name + '" style="--c1:' + x.c[0] + ";--c2:" + x.c[1] + '"></button>';
        }).join("") + "</div></div>";
      var back = this._from && this._from[0] === "room" ? this._from.join("/") : "noise";
      return '<div class="page">' + this._head("Hatch light", back) + '<div class="scroll"><div class="stack">' + h + "</div></div></div>";
    }
    _wheelPos(rgb) {   // where a colour sits on the wheel (hue round the edge, paler towards the middle)
      var r = rgb[0] / 255, g = rgb[1] / 255, b = rgb[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, hh = 0;
      if (d) hh = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
      var hue = (hh * 60 + 360) % 360, sat = mx ? d / mx : 0, ang = hue * Math.PI / 180, rad = 46 * sat;
      return "left:" + (50 + Math.sin(ang) * rad).toFixed(1) + "%;top:" + (50 - Math.cos(ang) * rad).toFixed(1) + "%;";
    }
    _wheelAt(el, x, y) {   // the colour under a finger on the wheel
      var r = el.getBoundingClientRect(), dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height / 2);
      var sat = clamp(Math.sqrt(dx * dx + dy * dy) / (r.width / 2), 0, 1), hue = (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360;
      var f = function (k) { var kk = (k + hue / 60) % 6; return 1 - sat * Math.max(0, Math.min(kk, 4 - kk, 1)); };
      return [Math.round(f(5) * 255), Math.round(f(3) * 255), Math.round(f(1) * 255)];
    }
    _hueOf(rgb) {   // 0-100 along the colour slider
      var r = rgb[0] / 255, g = rgb[1] / 255, b = rgb[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, hh = 0;
      if (d) hh = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
      return Math.round(((hh * 60 + 360) % 360) / 3.6);
    }
    _hueRgb(v) {   // full, bright colour at 0-100 along the slider
      var hue = v * 3.6 % 360, f = function (k) { var kk = (k + hue / 60) % 6; return 1 - Math.max(0, Math.min(kk, 4 - kk, 1)); };
      return [Math.round(f(5) * 255), Math.round(f(3) * 255), Math.round(f(1) * 255)];
    }
    _paintHatch(id, rgb) {   // show a picked colour right away, before the Hatch answers
      this._hatchOpt = this._hatchOpt || {}; this._hatchOpt[id] = { rgb: rgb, until: Date.now() + 9000 };
      var card = this.shadowRoot.querySelector(".hatchcard"); if (!card) return;
      card.style.setProperty("--glow", "rgb(" + rgb.join(",") + ")"); card.classList.add("lit");
      var mk = card.querySelector(".wmark"); if (mk) mk.setAttribute("style", this._wheelPos(rgb) + "background:rgb(" + rgb.join(",") + ")");
    }
    _setHatch(id, rgb) {
      this._hatchLast = this._hatchLast || {}; this._hatchLast[id] = rgb;
      this._paintHatch(id, rgb);
      var s = this._s(id), bri = s && s.state === "on" && s.attributes.brightness ? Math.round(s.attributes.brightness / 2.55) : 60;
      this._call("light", "turn_on", { entity_id: id, rgb_color: rgb, brightness_pct: Math.max(5, bri) });
    }

    _transport(id, playing) {
      var e = esc(id);
      return '<div class="transport"><button class="round" data-mpact="media_previous_track" data-mp="' + e + '" aria-label="Back">' + icon("mdi:skip-previous", 40) + "</button>" +
        '<button class="round play" data-mpact="media_play_pause" data-mp="' + e + '" aria-label="' + (playing ? "Pause" : "Play") + '">' + icon(playing ? "mdi:pause" : "mdi:play", 48) + "</button>" +
        '<button class="round" data-mpact="media_next_track" data-mp="' + e + '" aria-label="Next">' + icon("mdi:skip-next", 40) + "</button></div>";
    }

    _maybeRender() {
      var sig = this._watched().map((id) => { var s = this._s(id); return s ? id + s.last_updated : id; }).join("|");
      if (sig === this._sig) return;
      if (this._drag || this._press || Date.now() < this._hold) { clearTimeout(this._later); this._later = setTimeout(() => this._maybeRender(), 300); return; }
      this._render();
    }

    _paintLook() {
      var dark = this._hass && this._hass.themes ? !!this._hass.themes.darkMode : matchMedia("(prefers-color-scheme: dark)").matches;
      var ha = !this._inHB && this._style === "theme";   // "Follow my HA theme": whatever theme this phone picked in Home Assistant
      var L = this._inHB ? (this._look || this._haLook() || CLASSIC[dark ? "dark" : "light"]) : ha ? (this._haLook() || CLASSIC[dark ? "dark" : "light"]) : CLASSIC[this._darkOn() ? "dark" : "light"];
      this.toggleAttribute("hatheme", ha);
      var st = this.style;
      st.setProperty("--bg", L.bg); st.setProperty("--ink", L.ink); st.setProperty("--muted", L.muted);
      st.setProperty("--chip", L.chip); st.setProperty("--card", L.sheet); st.setProperty("--field", L.field || L.chip);
      st.setProperty("--accent", L.accent); st.setProperty("--on-accent", L.onAccent || "#fff");
      st.setProperty("--dim", L.dim || mix(L.chip, L.ink, 0.12));
      this._dark = parseInt(L.bg.replace("#", "").substr(0, 2), 16) < 0x80;
    }

    // Colours from the Home Assistant theme (the Home Board themes in ha/homeboard-theme.yaml), used when
    // Home Board itself isn't showing this page.
    _haLook() {
      // any CSS colour a theme uses (hex, rgb(), hsl(), named; var() is already resolved in the computed value), via a canvas
      var cs = getComputedStyle(this), cx = this._cx || (this._cx = document.createElement("canvas").getContext("2d"));
      var read = function (k) {
        var v = cs.getPropertyValue(k).trim(); if (!v) return null;
        cx.fillStyle = "#010203"; cx.fillStyle = v; var f = cx.fillStyle;
        if (f === "#010203" && v.toLowerCase() !== "#010203") return null;
        if (f[0] === "#") return { rgb: [1, 3, 5].map(function (i) { return parseInt(f.substr(i, 2), 16); }), a: 1 };
        var m = /rgba?\(([^)]+)\)/.exec(f); if (!m) return null;
        var n = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return { rgb: n.slice(0, 3), a: n.length > 3 ? n[3] : 1 };
      };
      var bgc = read("--primary-background-color"); if (!bgc || bgc.a < 0.5) return null;
      var bg = rgbHex(bgc.rgb);
      var hex = function (k, d) { var c = read(k); if (!c || c.a === 0) return d; return c.a >= 1 ? rgbHex(c.rgb) : rgbHex(c.rgb.map(function (x, i) { return x * c.a + bgc.rgb[i] * (1 - c.a); })); };
      var raw = function (k, d) { var c = read(k); return !c || c.a === 0 ? d : c.a >= 1 ? rgbHex(c.rgb) : "rgba(" + c.rgb.join(",") + "," + c.a + ")"; };
      var ink = hex("--primary-text-color", "#2b2e33");
      return { bg: bg, ink: ink, muted: hex("--secondary-text-color", "#7a7f88"),
        chip: hex("--secondary-background-color", mix(bg, ink, 0.08)), sheet: raw("--ha-card-background", raw("--card-background-color", mix(bg, "#ffffff", 0.3))),
        field: hex("--input-fill-color", mix(bg, ink, 0.06)), accent: hex("--primary-color", "#4f7bd4"), onAccent: hex("--text-primary-color", "#ffffff") };
    }

    /* ---------- drawing ---------- */
    _render() {
      if (!this._hass || !this._config) return;
      this._sig = this._watched().map((id) => { var s = this._s(id); return s ? id + s.last_updated : id; }).join("|");
      this._paintLook();
      var r = this._route, body;
      if (this._lastRoute !== r.join("/")) this._camSrc = {};   // camera pictures: a fresh one each time a page is opened, then it holds
      if (r[0] === "lights") { body = this._lightsPage(); this._warmCameras(); }
      else if (r[0] === "room") body = this._roomPage(this._rooms()[r[1]]);
      else if (r[0] === "bulb") body = this._bulbPage(this._rooms()[Math.floor(r[1] / 10)], r[1] % 10);
      else if (r[0] === "thermostat") body = this._thermoPage();
      else if (r[0] === "garage") {
        body = this._garagePage();
      }
      else if (r[0] === "noise") body = this._noisePage();
      else if (r[0] === "cams") body = this._camsPage();
      else if (r[0] === "settings") body = this._settingsPage();
      else if (r[0] === "music") body = this._musicPage();
      else if (r[0] === "hatchlight") body = this._hatchLightPage(+r[1]);
      else if (r[0] === "sounds") body = this._soundsPage(+r[1]);
      else body = this._homePage();
      var scroller = this.shadowRoot.querySelector(".scroll"), top = scroller && this._lastRoute === r.join("/") ? scroller.scrollTop : 0;
      // garage pictures already on screen are kept as they are through redraws (no reload, no flicker)
      var cams = {};
      if (this._lastRoute === r.join("/")) this.shadowRoot.querySelectorAll("img.cam").forEach((im) => { cams[im.dataset.cam] = im; });
      this.shadowRoot.innerHTML = "<style>" + CSS + "</style>" + body + (this._sheet ? this._sheetHtml() : "") +
        (this._toast && Date.now() < this._toast.until ? '<div class="toast">' + esc(this._toast.text) + "</div>" : "") +
        '<div class="turn">' + icon("mdi:phone-rotate-portrait", 64) + "<span>Turn your phone upright</span></div>";
      this._lastRoute = r.join("/");
      var sc = this.shadowRoot.querySelector(".scroll"); if (sc) sc.scrollTop = top;
      this._placeLive();
      this.shadowRoot.querySelectorAll("img.cam").forEach((im) => { var old = cams[im.dataset.cam]; if (old) { im.replaceWith(old); if (old.complete && !old.naturalWidth && old.parentNode.classList.contains("roomcam")) old.parentNode.classList.add("nocam"); } else this._camSrc[im.dataset.cam] = im.getAttribute("src"); });
    }

    // Live camera video. The player lives in this card's own (light) DOM and is shown through a <slot> in the page,
    // so redrawing the page never stops and restarts the stream. Leaving the page removes it (the stream stops).
    _liveSlot(id) { return "live-" + id.replace(/[^a-z0-9_]/gi, "_"); }
    _placeLive() {
      this._live = this._live || {};
      var want = {};
      this.shadowRoot.querySelectorAll("slot[name^='live-']").forEach((sl) => { want[sl.name] = true; });
      Object.keys(this._live).forEach((id) => { if (!want[this._liveSlot(id)]) { this._live[id].remove(); delete this._live[id]; } });
      if (!customElements.get("ha-camera-stream") && !customElements.get("ha-hls-player")) return;
      Object.keys(want).forEach((name) => {
        var id = Object.keys(this._hass.states).find((k) => k.indexOf("camera.") === 0 && this._liveSlot(k) === name);
        if (!id || this._live[id]) return;
        var box = document.createElement("div"); box.slot = name;
        box.style.cssText = "display:block;width:100%;aspect-ratio:16/9;background:#000;overflow:hidden;position:relative";
        box.innerHTML = '<div style="position:absolute;inset:0;display:grid;place-items:center;color:#fff;opacity:.75;font:700 18px -apple-system,system-ui,sans-serif">Starting camera…</div>';
        this.appendChild(box); this._live[id] = box;
        var tries = this._liveRetry || 0;
        // Start the stream first and wait until Home Assistant has video ready (~9 s from cold, at once when warm),
        // then open the player, which then shows a picture straight away. Opening it earlier tends to stall.
        this._streamReady(id).then((url) => {
          if (this._live[id] !== box) return;   // left the page or restarted meanwhile
          // HLS only: Home Assistant's WebRTC helper (go2rtc) crashes on these cameras, and the full camera player
          // tries that first. So play the HLS stream straight away with Home Assistant's own HLS player.
          var cs;
          if (url && customElements.get("ha-hls-player")) {
            cs = document.createElement("ha-hls-player");
            cs.hass = this._hass; cs.url = url; cs.muted = true; cs.autoPlay = true; cs.playsInline = true; cs.controls = false; cs.entityid = id;
          } else {
            cs = document.createElement("ha-camera-stream");
            cs.hass = this._hass; cs.stateObj = this._s(id); cs.muted = true; cs.controls = false;
          }
          cs.style.cssText = "display:block;width:100%;height:100%;position:relative";
          box.appendChild(cs);
          this._watchLive(id, box, tries);
        });
      });
    }
    _streamReady(id) {
      var hass = this._hass;
      return hass.callWS({ type: "camera/stream", entity_id: id, format: "hls" }).then(function (r) {
        var master = String(r && r.url || ""), url = master.replace(/master_playlist\.m3u8.*$/, "playlist.m3u8"), until = Date.now() + 25000;
        if (!master) return;
        return (function poll() {
          return fetch(url, { cache: "no-store" }).then(function (res) { return res.text(); }).then(function (t) {
            if (/#EXTINF/.test(t) || Date.now() > until) return master;
            return new Promise(function (ok) { setTimeout(ok, 500); }).then(poll);
          }, function () { if (Date.now() < until) return new Promise(function (ok) { setTimeout(ok, 1000); }).then(poll); return master; });
        })();
      }).catch(function () {});   // if anything here fails, just open the player and let it try
    }
    // ask Home Assistant to start the room cameras' streams while the Lights page is open (once a minute at most),
    // so tapping into a room finds the video nearly ready
    // Warm the cameras: ask Home Assistant to start their streams before anyone opens them (a cold Nanit stream
    // takes ~9 s; a warm one shows a picture in under half a second). Done when the wall is woken or touched, when
    // the dashboard comes into view, and on the Lights page. Home Assistant stops an unwatched stream after
    // 5 minutes, so it's asked again at most every 4 minutes, and only while someone is using the wall.
    _warmCameras() {
      if (!this._hass || !this._config) return;
      var now = Date.now(), ids = [];
      this._warmed = this._warmed || {};
      this._rooms().forEach(function (r) { if (r.camera) ids.push(r.camera); });
      (this._config.cameras || []).forEach(function (c) { if (c.entity) ids.push(c.entity); });
      ids.forEach((id) => {
        if (!this._s(id) || now - (this._warmed[id] || 0) < 4 * 60000) return;
        this._warmed[id] = now;
        this._hass.callWS({ type: "camera/stream", entity_id: id, format: "hls" }).catch(function () {});
      });
    }
    _liveMoving(box) {
      var found = false;
      (function walk(root) {
        (root.querySelectorAll ? root.querySelectorAll("*") : []).forEach(function (e) {
          if (e.tagName === "VIDEO" && e.readyState >= 2 && e.currentTime > 0) found = true;
          if (e.shadowRoot) walk(e.shadowRoot);
        });
      })(box);
      return found;
    }
    // Backup, once the player is open: if the picture isn't moving after 3 s, start it again (twice), then only if
    // nothing moves for 20 s (a few times, longer each time). The player opens only once the stream has video.
    _watchLive(id, box, tries) {
      setTimeout(() => {
        if (!this._live || this._live[id] !== box || !box.isConnected) return;   // left the page, or restarted by hand
        if (this._liveMoving(box)) return;
        if (tries >= 6) return;
        box.remove(); delete this._live[id];
        this._liveRetry = tries + 1; this._placeLive(); this._liveRetry = 0;
      }, tries < 2 ? 3000 : 20000 + (tries - 2) * 5000);
    }
    _head(title, back, right) {
      // no back arrow: the Home Assistant button (and a swipe) goes back to the wall's home page
      return '<div class="head">' +
        '<h1>' + esc(title) + "</h1>" + (right || "") +
        (back ? '<button class="back homebtn" data-go="home" aria-label="Wall home">' + icon("mdi:home-assistant", 40) + "</button>" : "") + "</div>";
    }

    _homePage() {
      var c = this._config, tiles = [];
      // Lights
      var all = this._allLights(), n = this._onCount(all), rooms = this._rooms().filter((r) => this._onCount(this._roomIds(r)) > 0).length;
      tiles.push(this._bigTile("lights", "Lights", n ? "On in " + rooms + (rooms === 1 ? " room" : " rooms") : "All off", "mdi:lightbulb-group", C.amber, n > 0));
      // Thermostat
      if (c.thermostat) { var t = this._thermoWords(); tiles.push(this._bigTile("thermostat", "Thermostat", t.line, "mdi:thermostat", t.color, t.active, t.big)); }
      // Garage
      if (c.garage) {
        var doors = (c.garage.doors || []).map((d) => this._s(d.entity)).filter(Boolean);
        var open = doors.filter(function (s) { return s.state !== "closed"; });
        var line = !doors.length ? "" : !open.length ? (doors.length > 1 ? (doors.length === 2 ? "Both closed" : "All closed") : "Closed")
          : doors.length === 1 ? this._doorWord(open[0].state) : open.length + " open";
        tiles.push(this._garageTile());
      }
      // White noise
      if (c.noise) {
        var playing = c.noise.filter((x) => { var s = this._s(x.player); return s && s.state === "playing"; }).map(function (x) { return x.name; });
        var hatch = { go: "noise", name: "Hatch", line: playing.length ? playing.join(" & ") + " on" : "All off", ic: "mdi:waveform", color: C.violet, active: playing.length > 0 };
        // the girls' rooms, one tile: Hatch (white noise) beside Nanit (their cameras, and Bedtime modes)
        if (this._cams().length) {
          var rm = c.room_modes, mode = rm && this._s(rm.entity) ? this._modeShown(rm.entity) : "";
          var nanit = { go: "cams", name: "Nanit", line: mode === "Sleep" ? "Sleep mode" : mode === "Wake up" ? "Wake up" : "Cameras",
            ic: "mdi:cctv", color: C.violet, active: mode === "Sleep" || mode === "Wake up" };
          tiles.push(this._splitTile([hatch, nanit]));
        } else tiles.push(this._bigTile(hatch.go, "White noise", hatch.line, hatch.ic, hatch.color, hatch.active));
      }
      // Music
      if (c.music && c.music.tile !== false) {
        var sid = this._spotify(), sp = sid && this._s(sid), on = this._speakers().map((x) => this._s(x.entity)).filter((x) => x && x.state === "playing");
        var line = sp && sp.state === "playing" ? (sp.attributes.media_title || "Spotify playing") : on.length ? (on[0].attributes.media_title || on[0].attributes.friendly_name + " playing") : "Off";
        tiles.push(this._bigTile("music", "Music", line, "mdi:music", C.teal, (sp && sp.state === "playing") || on.length > 0));
      }
      // the Armed button: grey "Disarmed" / green "Armed", one tap to switch (config: armed: input_boolean.…)
      var arm = c.armed && this._s(c.armed), armed = arm && arm.state === "on";
      var breach = armed && (c.door_sensors || []).some((d) => this._on(d.entity));   // armed with a door open: the button goes red too
      var shield = arm ? '<button class="shield' + (armed ? " on" : "") + (breach ? " breach" : "") + '" data-armtoggle="' + esc(c.armed) + '" aria-label="' + (armed ? "Armed. Tap to disarm" : "Disarmed. Tap to arm") + '"><span class="c">' +
        icon(armed ? "mdi:shield-check" : "mdi:shield-outline", 30) + "</span>" + (armed ? "Armed" : "Disarmed") + "</button>" : "";
      var gear = c.settings ? '<button class="gear" data-go="settings" aria-label="Settings">' + icon("mdi:cog", 38) + "</button>" : "";
      return '<div class="page home">' + this._head(c.title || "Home", null, shield + gear) + '<div class="grid2 fill' + (tiles.length % 2 ? " odd" : "") + '">' + tiles.join("") + "</div>" +
        this._statusGrid() + "</div>";
    }
    _splitTile(parts) {   // one home tile with two halves, each opening its own page
      return '<div class="big split">' + parts.map(function (x) {
        return '<div role="button" tabindex="0" class="half" data-go="' + x.go + '"><span class="ic" style="background:' + (x.active ? x.color : "var(--chip)") + ";color:" + (x.active ? "#fff" : x.color) + '">' + icon(x.ic, 46) + "</span>" +
          '<span class="words"><b>' + esc(x.name) + "</b><i>" + esc(x.line) + "</i></span></div>";
      }).join("") + "</div>";
    }
    _bigTile(go, name, line, ic, color, active, big, warn) {
      return '<div role="button" tabindex="0" class="big' + (warn ? " hot" : "") + '" data-go="' + go + '">' +
        '<span class="ic" style="background:' + (active ? color : "var(--chip)") + ";color:" + (active ? "#fff" : color) + '">' + icon(ic, 54) + "</span>" +
        (big ? '<span class="bignum">' + esc(big) + "</span>" : "") +
        '<span class="words"><b>' + esc(name) + "</b><i>" + esc(line) + "</i></span></div>";
    }
    // The Garage tile: one big door icon per door, all the same size and centred, each with its name and state.
    // The tile looks the same open or closed; only an open door's icon turns amber, and the line says which.
    _garageTile() {
      var ds = (this._config.garage.doors || []).map((d) => ({ d: d, s: this._s(d.entity) })).filter((x) => x.s);
      // garage.tile_order: the doors left to right as they really are (e.g. Aux on the left)
      var order = this._config.garage.tile_order;
      if (Array.isArray(order)) ds.sort((a, b) => (order.indexOf(a.d.entity) + 1 || 99) - (order.indexOf(b.d.entity) + 1 || 99));
      var short = (x) => (x.d.short || (x.d.name || "Door").replace(/\s*door$/i, ""));
      // a moving door keeps showing where it started until it's done (opening = still closed, closing = still open)
      ds.forEach((x) => { x.open = x.s.state === "opening" ? false : x.s.state === "closing" ? true : x.s.state !== "closed"; });
      var open = ds.filter((x) => x.open);
      var line = !ds.length ? "" : ds.length === 1 ? (open.length ? "Open" : "Closed")
        : !open.length ? (ds.length === 2 ? "Both closed" : "All closed")
        : open.length === ds.length ? (ds.length === 2 ? "Both open" : "All open")
        : open.length === 1 ? "One open" : open.length + " open";
      // the same circles as every other tile, one per door, side by side where the others have their one icon
      var icons = ds.map((x) => {
        var o = x.open;
        return '<span class="ic" title="' + esc(short(x)) + '" style="background:' + (o ? C.amber : "var(--chip)") + ";color:" + (o ? "#fff" : C.green) + '">' +
          icon(o ? "mdi:garage-open-variant" : "mdi:garage-variant", 54) + "</span>";
      }).join("");
      return '<div role="button" tabindex="0" class="big gtile' + (open.length ? " hot" : "") + '" data-go="garage">' +
        '<span class="gdoors">' + icons + "</span>" +
        '<span class="words"><b>Garage</b><i>' + esc(line) + "</i></span></div>";
    }
    // Doors (contact sensors): grey closed, amber open, the whole pill red when one opens while the house is armed.
    // config: door_sensors: [{ name, entity, icon, tamper }], armed: "input_boolean.house_armed"
    // closed: grey; open: amber with how long; open while armed: red; sensor pulled off (tamper): black
    _doorRow() {
      var list = (this._config.door_sensors || []).filter((d) => this._s(d.entity)); if (!list.length) return [];
      var armed = this._config.armed && this._on(this._config.armed);
      return list.map((d) => {
        var s = this._s(d.entity), open = s.state === "on", mins = Math.floor((Date.now() - new Date(s.last_changed)) / 60000);
        if (d.tamper && this._on(d.tamper)) return this._pill("tamper", "mdi:alert-octagon", d.name, "Sensor off");   // pulled off its frame
        var cls = open ? (armed ? "alarm" : "open") : "";
        var ic = open ? (d.icon_open || (d.icon === "mdi:door-sliding" ? "mdi:door-sliding-open" : "mdi:door-open")) : (d.icon || "mdi:door-closed");
        return this._pill(cls, ic, d.name, open ? "Open" + (mins < 1 ? "" : " " + this._short(mins)) : "Closed");
      });
    }
    // Washer, dryer, dishwasher: each has a status helper (input_select Idle / Running / Done) kept by an automation.
    // Tapping one that's Done puts it back to Idle. config: appliances: [{ name, entity, icon }]
    _applianceRow() {
      var list = (this._config.appliances || []).filter((a) => this._s(a.entity)); if (!list.length) return [];
      return list.map((a) => {
        var s = this._s(a.entity), st = s.state, mins = Math.floor((Date.now() - new Date(s.last_changed)) / 60000);
        // drying keeps counting the whole cycle, from when it started running (config: started: input_datetime.…)
        var started = st === "Drying" && a.started && this._s(a.started);
        if (started && started.attributes.timestamp) mins = Math.floor((Date.now() / 1000 - started.attributes.timestamp) / 60);
        var busy = st === "Running" || st === "Drying";   // the dishwasher has a Drying stage (fine to open early)
        var line = busy ? st + (mins < 1 ? "" : " " + (mins < 60 ? mins + "m" : Math.floor(mins / 60) + "h")) : st === "Done" ? "Done" : "Idle";
        return this._pill(st === "Running" ? "run" : st === "Drying" ? "dry" : st === "Done" ? "done" : "", a.icon, a.name, line, st === "Done" ? a.entity : "");
      });
    }
    // Fridge and oven, side by side. config: kitchen: [{ name, icon, tone ("open" amber / "alarm" red),
    //   parts: [{ entity, label }] }] — the pill lights up while any part is on ("Freezer open · 2 min", "On · 45 min")
    _kitchenRow() {
      var isOn = (x) => { var st = this._s(x.entity); return !!st && st.state === (x.on || "on"); };
      var list = (this._config.kitchen || []).filter((k) => (k.parts || []).some((x) => this._s(x.entity))); if (!list.length) return [];
      return list.map((k) => {
        var on = k.parts.filter(isOn);
        if (!on.length) return this._pill("", k.icon, k.name, k.off_text || "Closed");
        var first = on.map((x) => this._s(x.entity)).sort((a, b) => new Date(a.last_changed) - new Date(b.last_changed))[0];
        var mins = Math.floor((Date.now() - new Date(first.last_changed)) / 60000);
        var dur = mins < 1 ? "" : " " + this._short(mins);
        // the oven: its set temperature ("Preheat 400°", then "400° 45m")
        var set = k.setpoint && this._s(k.setpoint), now = k.temperature && this._s(k.temperature), job = k.job && this._s(k.job);
        var sp = set && !isNaN(parseFloat(set.state)) ? Math.round(parseFloat(set.state)) : null;
        if (sp != null) {
          var line = job && job.state === "preheat" ? "Preheat " + sp + "°" : sp + "°" + dur;
          return this._pill(k.tone || "open", k.on_icon || k.icon, k.name, line);
        }
        var what = on.length > 1 ? (k.both_text || "Open") : (on[0].label || k.on_text || "Open");
        return this._pill(k.tone || "open", k.on_icon || k.icon, k.name, what + dur);
      });
    }
    // All the small status pills in one grid, three across: the first three doors, then washer / dryer / dishwasher,
    // then fridge and oven with the next door beside them (and any more doors after). Each row gets an equal share
    // of the height; the big tiles get the rest.
    _statusGrid() {
      // the doors get a row of their own (four across), then washer / dryer / dishwasher and fridge / oven three across
      var doors = this._doorRow(), cells = this._applianceRow().concat(this._kitchenRow());
      if (!cells.length && !doors.length) return "";
      var rows = Math.ceil(cells.length / 3), drows = Math.ceil(doors.length / 4);
      return '<div class="rows" style="flex-grow:' + ((rows + drows * 0.85) * 0.4).toFixed(2) + '">' +
        (doors.length ? '<div class="pills p4 grid doorrow4" style="--rows:' + (drows * 0.85) + '">' + doors.join("") + "</div>" : "") +
        (cells.length ? '<div class="pills p3 grid" style="--rows:' + rows + '">' + cells.join("") + "</div>" : "") + "</div>";
    }
    // Keep every pill's words inside the pill: shrink a line that doesn't fit (down to 70%), then trim it with "…".
    // pill times are short and fixed in size: "5m", "45m", "2h", "2h 5m" (a status line stays 12 characters or fewer)
    _short(m) { return m < 60 ? m + "m" : Math.floor(m / 60) + "h" + (m % 60 ? " " + (m % 60) + "m" : ""); }
    _pill(cls, ic, name, line, clear) {
      return '<' + (clear ? 'button data-applianceclear="' + esc(clear) + '"' : "div") + ' class="pill2 ' + cls + '"><span class="c">' + icon(ic, 30) + '</span><span class="w"><b>' + esc(name) + "</b><i>" + esc(line) + "</i></span></" + (clear ? "button" : "div") + ">";
    }
    _doorWord(s) { return { open: "Open", closed: "Closed", opening: "Opening…", closing: "Closing…" }[s] || s; }

    _thermoWords() {
      var s = this._s(this._config.thermostat); if (!s) return { line: "Not found", color: C.blue };
      var a = s.attributes, act = a.hvac_action, inside = a.current_temperature != null ? Math.round(a.current_temperature) + "°" : "";
      var lo = a.target_temp_low, hi = a.target_temp_high, t = a.temperature;
      var set = s.state === "heat_cool" && lo != null ? Math.round(lo) + "–" + Math.round(hi) + "°" : t != null ? Math.round(t) + "°" : "";
      if (act === "heating") return { line: "Heating to " + Math.round(s.state === "heat_cool" ? lo : t) + "°", color: C.red, active: true, big: inside };
      if (act === "cooling") return { line: "Cooling to " + Math.round(s.state === "heat_cool" ? hi : t) + "°", color: C.blue, active: true, big: inside };
      if (s.state === "off") return { line: "Off", color: C.blue, active: false, big: inside };
      return { line: "Holding " + set, color: s.state === "heat" ? C.red : s.state === "cool" ? C.blue : C.teal, active: false, big: inside };
    }

    /* Lights: every room with its own slider */
    _lightsPage() {
      var cards = this._rooms().map((r, i) => {
        var ids = this._roomIds(r), main = this._roomMain(r);
        var on = this._onCount(ids), bri = this._bri(main), glow = this._glow(main.concat(ids));
        var state = on ? "On" : "Off";   // the level shows on the 25% / 100% buttons
        var nav = r.inline ? "" : ' data-go="room/' + i + '"';
        if (r.guard) {   // kids' rooms: no switches here, so nobody turns them on by accident at night
          return '<button class="room guard' + (on ? " lit" : "") + '"' + nav + (glow ? ' style="--glow:' + glow + '"' : "") + ">" +
            '<span class="ic sm">' + icon(r.icon || "mdi:lightbulb", 30) + "</span>" +
            '<span class="words"><b>' + esc(r.name) + "</b><i>" + esc(state) + "</i></span>" +
            '<span class="more">' + icon("mdi:chevron-right", 30) + "</span></button>";
        }
        var h = '<div class="room' + (on ? " lit" : "") + (r.inline ? " inline" : "") + (r.quick ? " quick" : "") + '"' + (glow ? ' style="--glow:' + glow + '"' : "") + ">" +
          '<div class="row"><button class="ic sm" data-toggle="' + esc(main.join(",")) + '" data-offalso="' + esc(this._offAlso(r).join(",")) + '"' + (r.quick ? ' data-full="1"' : "") + ' aria-label="Turn ' + esc(r.name) + ' on or off">' + icon(r.icon || "mdi:lightbulb", 34) + "</button>" +
          '<button class="words"' + (r.inline ? ' data-toggle="' + esc(main.join(",")) + '"' : nav) + "><b>" + esc(r.inline && r.whole_name ? r.whole_name : r.name) + "</b><i>" + esc(state) + "</i></button>" +
          (r.inline ? this._roomLights(r).map((l) => {   // extra lights (Flood lights) as on/off pills
            var lon = this._on(l.entity);
            return '<button class="pill lpill' + (lon ? " on" : "") + '" data-toggle="' + esc(l.entity) + '">' + (l.icon ? icon(l.icon, 26) : "") + "<span>" + esc(l.name) + "</span></button>";
          }).join("") : '<button class="more"' + nav + ' aria-label="Open ' + esc(r.name) + '">' + icon("mdi:chevron-right", 34) + "</button>") + "</div>";
        if (r.quick) {   // on/off buttons (Outside: all the outdoor lights at warm 100%, and the floods)
          h += '<div class="levels">' + r.quick.map((q) => {
            var qon = this._onCount(q.ids) > 0;
            return '<button class="lvl' + (qon ? " on" : "") + '" data-toggle="' + esc(q.ids.join(",")) + '" data-full="1">' + esc(q.name) + "</button>";
          }).join("") + "</div>";
        } else if (r.inline && (r.buttons || []).length) {   // colour buttons right on the Lights page
          h += '<div class="dots">' + r.buttons.map(function (b, k) {
            var c = b.colors || [b.color || "#8a6bb8", b.color || "#5b3f99"];
            return '<button class="dot" data-rbtn="' + k + '" data-room="' + i + '" aria-label="' + esc(b.name) + '"><span class="sw" style="--c1:' + c[0] + ";--c2:" + c[1] + '"></span></button>';
          }).join("") + "</div>";
        } else if (this._dimmable(main) && (this._has(r.controls, "bri") || this._has(r.controls, "levels")) && !r.quick) {   // quick levels, always in warm white
          var key = esc(main.join(","));
          h += '<div class="levels">' + [25, 100].map(function (lv) {
            var cur = on && (lv === 25 ? bri < 63 : bri >= 63);
            return '<button class="lvl' + (cur ? " on" : "") + '" data-level="' + lv + '" data-ids="' + key + '">' + (lv === 1 ? "Glow" : lv + "%") + "</button>";
          }).join("") + "</div>";
        }
        return h + "</div>";
      });
      var anyOn = this._onCount(this._allLights()) > 0;
      return '<div class="page lights">' + this._head("Lights", "home", anyOn ? '<button class="pill" data-alloff="1">All off</button>' : "") +
        '<div class="scroll"><div class="lgrid">' + cards.join("") + "</div></div></div>";
    }
    _levels(ids, on, bri, list) {   // 25% / 100% buttons (or the room's own), always in warm white
      var key = esc(ids.join(",")), L = list || [25, 100];
      var near = L.reduce(function (a, b) { return Math.abs(b - bri) < Math.abs(a - bri) ? b : a; }, L[0]);
      return '<div class="levels' + (L.length === 3 ? " t3" : "") + '">' + L.map(function (lv) {
        var cur = on && lv === near;
        return '<button class="lvl' + (cur ? " on" : "") + '" data-level="' + lv + '" data-ids="' + key + '">' + (lv === 1 ? "Glow" : lv + "%") + "</button>";
      }).join("") + "</div>";
    }
    _members(ids) {   // light groups opened up into their bulbs
      var out = [];
      var add = (id, depth) => {
        var s = this._s(id), m = s && s.attributes.entity_id;
        if (m && m.length && depth < 3) m.forEach(function (x) { add(x, depth + 1); });
        else if (out.indexOf(id) < 0) out.push(id);
      };
      ids.forEach(function (id) { add(id, 0); });
      return out;
    }
    _warm(ids, extra) {   // on at each bulb's own warmest white (2000 K on the Govee bulbs); lights without whites just get the brightness
      var byK = {}, rest = [];
      this._members(ids).forEach((id) => {
        var s = this._s(id), a = s ? s.attributes : {};
        if ((a.supported_color_modes || []).indexOf("color_temp") >= 0) { var k = a.min_color_temp_kelvin || 2000; (byK[k] = byK[k] || []).push(id); }
        else rest.push(id);
      });
      Object.keys(byK).forEach((k) => this._call("light", "turn_on", Object.assign({ entity_id: byK[k], color_temp_kelvin: +k }, extra || {})));
      if (rest.length) this._lightOn(rest, extra);
    }

    /* A room: the whole room on top, then each light */
    _roomPage(r) {
      if (!r) { this._route = ["lights"]; return this._lightsPage(); }
      var lights = this._roomLights(r), main = this._roomMain(r), out = [];
      var whole = r.group ? [r.group] : r.main ? r.main : lights.map(function (l) { return l.entity; });
      if (r.toggles) {   // Outside: one lamp-style card for all the outdoor lights, then simple on/off cards
        var on = this._onCount(this._members(main).concat(main)) > 0, bri = this._bri(this._members(main)), key = esc(main.join(","));
        var og = on ? this._glow(this._members(main).concat(main)) : "";   // the lights' own colour on the icon and buttons, like other rooms
        var h = '<div class="card light' + (on ? " lit" : "") + '"' + (og ? ' style="--glow:' + og + '"' : "") + '><div class="row">' +
          '<button class="ic" data-toggle="' + key + '" data-full="1" aria-label="Turn ' + esc(r.whole_name || r.name) + ' on or off">' + icon(r.icon || "mdi:lightbulb", 40) + "</button>" +
          '<button class="words" data-toggle="' + key + '" data-full="1"><b>' + esc(r.whole_name || r.name) + "</b><i>" + (on ? "On" : "Off") + "</i></button></div>" +
          '<div class="label">Brightness</div>' + this._levels(main, on, bri, r.levels);
        if ((r.buttons || []).length) h += '<div class="label">Color</div><div class="swatches">' + r.buttons.map(function (b, k) {
          var c = b.colors || [b.color || "#8a6bb8", b.color || "#5b3f99"];
          return '<button class="sw" data-rbtn="' + k + '" aria-label="' + esc(b.name) + '" style="--c1:' + c[0] + ";--c2:" + c[1] + '"></button>';
        }).join("") + "</div>";
        out.push(h + "</div>");
        r.toggles.forEach((t) => {
          var ton = this._onCount(this._members(t.ids).concat(t.ids)) > 0, tk = esc(t.ids.join(","));
          var tg = ton ? this._glow(this._members(t.ids).concat(t.ids)) : "";
          out.push('<div class="card light' + (ton ? " lit" : "") + '"' + (tg ? ' style="--glow:' + tg + '"' : "") + '><div class="row">' +
            '<button class="ic" data-toggle="' + tk + '" data-full="1" aria-label="Turn ' + esc(t.name) + ' on or off">' + icon(t.icon || "mdi:lightbulb", 40) + "</button>" +
            '<button class="words" data-toggle="' + tk + '" data-full="1"><b>' + esc(t.name) + "</b><i>" + (ton ? "On" : "Off") + "</i></button></div>" +
            // color: true adds the colour swatches (no brightness)
            (t.color && this._supportsColor(t.ids) ? '<div class="swatches">' + SWATCHES.map(function (c, i) {
              return '<button class="sw" data-swatch="' + i + '" data-ids="' + tk + '" aria-label="' + c.name + '" style="--c1:' + c.c[0] + ";--c2:" + c.c[1] + '"></button>';
            }).join("") + "</div>" : "") + "</div>");
        });
        return '<div class="page">' + this._head(r.name, "lights") + '<div class="scroll"><div class="stack">' + out.join("") + "</div></div></div>";
      }
      if (lights.length > 1 || r.group || r.main) { var wc = this._lightCard(r.whole_name || "Whole room", r.icon || "mdi:lightbulb-group", whole, true, r.controls, !!r.quick);
        var oa = this._offAlso(r); if (oa.length) wc = wc.split('data-toggle="' + esc(whole.join(",")) + '"').join('data-toggle="' + esc(whole.join(",")) + '" data-offalso="' + esc(oa.join(",")) + '"');
        out.push(r.compact ? wc.replace('class="card light', 'class="card light compact') : wc); }
      // pairs: two half-width cards (e.g. task lights): on/off, 25% / 100%, tap the name for everything.
      // r.pairs sit right under the whole room; a [a, b] entry in r.lights sits in its own place in the list.
      var ri = this._rooms().indexOf(r), bulbs = this._pairBulbs(r);
      var pairRow = (pair) => '<div class="pairs' + (pair.length === 1 ? " one" : "") + '">' + pair.map((l) => {
          l = typeof l === "string" ? { entity: l } : l;
          var k = bulbs.findIndex(function (b) { return b.entity === l.entity; });
          var on = this._on(l.entity), bri = this._bri([l.entity]), glow = this._glow([l.entity]), key = esc(l.entity);
          return '<div class="card light compact' + (on ? " lit" : "") + '"' + (glow ? ' style="--glow:' + glow + '"' : "") + ">" +
            '<div class="row"><button class="ic" data-toggle="' + key + '" aria-label="Turn ' + esc(l.name) + ' on or off">' + icon(l.icon || "mdi:lightbulb", 40) + "</button>" +
            '<button class="words" data-go="bulb/' + (ri * 10 + k) + '"><b>' + esc(l.name) + "</b><i>" + (on ? "On" : "Off") + "</i></button>" +
            '<button class="more" data-go="bulb/' + (ri * 10 + k) + '" aria-label="Open ' + esc(l.name) + '">' + icon("mdi:chevron-right", 34) + "</button></div>" +
            this._levels([l.entity], on, bri) + "</div>";
        }).join("") + "</div>";
      if ((r.pairs || []).length) out.push(pairRow(r.pairs));
      // scenes: bright colour tiles (each button can carry its own colours)
      var scenesHtml = (r.buttons || []).length ? ('<div class="card"><div class="label">' + esc(r.buttons_label || "Scenes") + '</div><div class="scenes">' + r.buttons.map(function (b, i) {
        var c = b.colors || [b.color || "#8a6bb8", b.color || "#5b3f99"];
        return '<button class="scene' + (b.dark_text ? " darktext" : "") + '" data-rbtn="' + i + '" style="--c1:' + c[0] + ";--c2:" + c[1] + '">' + (b.icon ? icon(b.icon, 34) : "") + "<span>" + esc(b.name) + "</span></button>";
      }).join("") + "</div></div>") : "";
      if (scenesHtml && r.quick) out.push(scenesHtml);   // Outside: colours right under the on/off
      if (r.quick) {   // Outside: each light as an on/off button
        out.push('<div class="card"><div class="label">Each light</div><div class="eachgrid">' + lights.map((l) => {
          var lon = this._on(l.entity);
          return '<button class="each' + (lon ? " on" : "") + '" data-toggle="' + esc(l.entity) + '" data-full="1">' + (l.icon ? icon(l.icon, 30) : "") + "<span><b>" + esc(l.name) + "</b><i>" + (lon ? "On" : "Off") + "</i></span></button>";
        }).join("") + "</div></div>");
      } else
      (r.lights || []).forEach((l) => { if (Array.isArray(l)) { out.push(pairRow(l)); return; } if (l && l.simple) { out.push(pairRow([l])); return; } if (typeof l === "string") l = { entity: l }; var s = this._s(l.entity), card = this._lightCard(l.name || (s ? s.attributes.friendly_name : l.entity), l.icon || (s && s.attributes.icon) || "mdi:lightbulb", [l.entity], false, l.controls);
        out.push(r.compact ? card.replace('class="card light', 'class="card light compact') : card); });

      if (scenesHtml && !r.quick) out.push(scenesHtml);
      var ni = (this._config.noise || []).findIndex(function (n) { return n.name === r.noise; });
      if (ni >= 0) out.push(this._noiseCard(this._config.noise[ni], ni, "Hatch").replace('class="card noise', 'class="card noise inroom'));
      // camera: live video under the room's controls (the Nanit in the girls' rooms can't take stills), muted,
      // with a reload button that restarts it. Home Assistant's own player does the streaming (see _placeLive).
      if (r.camera && this._s(r.camera)) out.push('<div class="card roomcam' + (customElements.get("ha-camera-stream") || customElements.get("ha-hls-player") ? "" : " nocam") + '"><slot name="' + this._liveSlot(r.camera) + '"></slot>' +
        '<button class="bulb camreload" data-livereload="' + esc(r.camera) + '" aria-label="Restart the camera">' + icon("mdi:refresh", 32) + "</button></div>");
      return '<div class="page">' + this._head(r.name, "lights") + '<div class="scroll"><div class="stack">' + out.join("") + "</div></div></div>";
    }
    // one bulb from a room's pair, with everything a light card has
    _bulbPage(r, k) {
      var l = r && this._pairBulbs(r)[k]; if (!l) { this._route = ["lights"]; return this._lightsPage(); }
      return '<div class="page">' + this._head(r.name, "lights") + '<div class="scroll"><div class="stack">' +
        this._lightCard(l.name, l.icon || "mdi:lightbulb", [l.entity], false, l.controls) + "</div></div></div>";
    }
    _lightCard(name, ic, ids, whole, controls, full) {   // controls: which of "bri", "ct", "color" to show (all by default)
      var on = this._onCount(ids), bri = this._bri(ids), glow = this._glow(ids), key = esc(ids.join(","));
      var state = on ? "On" : "Off";
      var h = '<div class="card light' + (whole ? " whole" : "") + (on ? " lit" : "") + '"' + (glow ? ' style="--glow:' + glow + '"' : "") + ">" +
        '<div class="row"><button class="ic" data-toggle="' + key + '"' + (full ? ' data-full="1"' : "") + ' aria-label="Turn ' + esc(name) + ' on or off">' + icon(ic, 40) + "</button>" +
        '<button class="words" data-toggle="' + key + '"' + (full ? ' data-full="1"' : "") + "><b>" + esc(name) + "</b><i>" + esc(state) + "</i></button>" +
        (controls && !controls.length && !whole ? '<button class="pill lpill' + (on ? " on" : "") + '" data-toggle="' + key + '"' + (full ? ' data-full="1"' : "") + ">" + (on ? "On" : "Off") + "</button>" : "") + "</div>";
      // the family keeps bulbs at their warmest: no warm-to-cool unless a light asks for "ct"
      var ct = this._supportsCt(ids) && !!controls && controls.indexOf("ct") >= 0, col = this._supportsColor(ids) && this._has(controls, "color");
      if (this._dimmable(ids) && controls && controls.indexOf("levels") >= 0) h += '<div class="label">Brightness</div>' + this._levels(ids, on, bri);
      else if (this._dimmable(ids) && this._has(controls, "bri")) h += '<div class="label">Brightness</div>' + this._slider("bri", ids, bri);
      if (ct) h += '<div class="label">Warm to cool</div>' + this._slider("ct", ids, on ? this._temp(ids) : 35);
      if (col) h += '<div class="label">Color</div><div class="swatches">' + SWATCHES.map(function (c, i) {
        return '<button class="sw" data-swatch="' + i + '" data-ids="' + key + '" aria-label="' + c.name + '" style="--c1:' + c.c[0] + ";--c2:" + c.c[1] + '"></button>';
      }).join("") + "</div>";
      else if (ct) h += '<div class="swatches">' + CT_SWATCHES.map(function (c, i) {
        return '<button class="sw wide" data-ctswatch="' + i + '" data-ids="' + key + '" style="--c1:' + c.c[0] + ";--c2:" + c.c[1] + '"><span>' + c.name + "</span></button>";
      }).join("") + "</div>";
      return h + "</div>";
    }
    _slider(kind, ids, val, label, ic, style) {   // ic: an icon in the bar instead of words (no numbers on the bar)
      var showVal = (!ic && label) || (ic && (kind === "num" || kind === "mvol"));
      return '<div class="sl ' + kind + (ic ? " withic" : "") + '" data-sl="' + kind + '" data-ids="' + esc(ids.join(",")) + '" data-v="' + val + '"' + (label ? ' data-label="' + esc(label) + '"' : "") + (style ? ' style="' + style + '"' : "") + ">" +
        '<div class="fill" style="width:' + (kind === "ct" ? 100 : val) + '%"></div><div class="knob" style="left:' + val + '%"></div>' +
        (ic ? '<span class="sic">' + icon(ic, 28) + "</span>" : "") +
        (showVal ? '<span class="val">' + this._valText(kind, val, label) + "</span>" : "") + "</div>";
    }
    _valText(kind, v, label) {
      var t = kind === "bri" || kind === "hbri" ? (v ? v + "%" : "Off") : v + "%";
      return label ? label + " · " + t : t;
    }

    /* Thermostat */
    _thermoPage() {
      var s = this._s(this._config.thermostat);
      if (!s) return '<div class="page">' + this._head("Thermostat", "home") + '<div class="card">Thermostat not found.</div></div>';
      var a = s.attributes, w = this._thermoWords(), mode = s.state, p = this._pending;
      var inside = a.current_temperature != null ? Math.round(a.current_temperature) : "–";
      var setters = "";
      function setter(label, key, v, color) {
        return '<div class="setter"><button class="round" data-temp="' + key + '" data-d="-1" aria-label="Cooler">−</button>' +
          '<span class="setv"><i>' + label + '</i><b style="color:' + color + '">' + (v != null ? Math.round(v) + "°" : "–") + '</b></span>' +
          '<button class="round" data-temp="' + key + '" data-d="1" aria-label="Warmer">+</button></div>';
      }
      if (mode === "heat_cool") setters = setter("Heat to", "target_temp_low", p.target_temp_low != null ? p.target_temp_low : a.target_temp_low, C.red) + setter("Cool to", "target_temp_high", p.target_temp_high != null ? p.target_temp_high : a.target_temp_high, C.blue);
      else if (mode === "heat" || mode === "cool") setters = setter("Set to", "temperature", p.temperature != null ? p.temperature : a.temperature, mode === "heat" ? C.red : C.blue);
      var modes = [["off", "Off"], ["heat", "Heat"], ["cool", "Cool"], ["heat_cool", "Auto"]].filter(function (m) { return (a.hvac_modes || []).indexOf(m[0]) >= 0; });
      var modeColor = { heat: C.red, cool: C.blue, heat_cool: C.teal, off: "var(--ink)" };
      return '<div class="page">' + this._head("Thermostat", "home") + '<div class="scroll"><div class="stack">' +
        '<div class="card thermo"><div class="now"><span class="label">Inside now</span><span class="huge">' + inside + '°</span><span class="status" style="color:' + w.color + '">' + esc(w.line) + "</span>" +
        (a.current_humidity != null ? '<span class="sub">' + Math.round(a.current_humidity) + "% humidity</span>" : "") + "</div>" +
        '<div class="setters">' + (setters || '<span class="sub">Pick a mode to set a temperature</span>') + "</div></div>" +
        '<div class="card"><div class="label">Mode</div><div class="modes">' + modes.map(function (m) {
          var on = m[0] === mode;
          return '<button class="mode' + (on ? " on" : "") + '" data-mode="' + m[0] + '"' + (on ? ' style="background:' + modeColor[m[0]] + ";color:" + (m[0] === "off" ? "var(--bg)" : "#fff") + '"' : "") + ">" + m[1] + "</button>";
        }).join("") + "</div>" +
        ((a.fan_modes || []).length ? '<div class="label">Fan</div><div class="modes">' + a.fan_modes.slice(0, 4).map(function (f) {
          var on = f === a.fan_mode; return '<button class="mode' + (on ? " on" : "") + '" data-fan="' + esc(f) + '">' + esc(f.charAt(0).toUpperCase() + f.slice(1)) + "</button>";
        }).join("") + "</div>" : "") + "</div>" +
        "</div></div></div>";
    }
    async _drawHistory() {
      var box = this.shadowRoot.querySelector(".hist"); if (!box) return;
      var id = this._config.thermostat, now = new Date(), from = new Date(now - 24 * 3600e3);
      if (!this._histAt || now - this._histAt > 10 * 60e3) {
        try {
          var res = await this._hass.callWS({ type: "history/history_during_period", start_time: from.toISOString(), end_time: now.toISOString(), entity_ids: [id], minimal_response: false, no_attributes: false, significant_changes_only: false });
          var pts = [], last = null;
          (res[id] || []).forEach(function (h) {
            var a = h.a || last; if (h.a) last = h.a;
            var t = (h.lu || h.lc) * 1000; if (a && a.current_temperature != null) pts.push([t, a.current_temperature, h.a ? h.a.hvac_action : null]);
          });
          this._hist = pts; this._histAt = now;
        } catch (e) { this._hist = []; }
      }
      box = this.shadowRoot.querySelector(".hist"); if (!box) return;
      var pts = this._hist || [];
      if (pts.length < 2) { box.innerHTML = '<span class="sub">No history yet</span>'; return; }
      var W = 700, H = 160, t0 = +from, t1 = +now;
      var vals = pts.map(function (p) { return p[1]; }), lo = Math.floor(Math.min.apply(null, vals) - 1), hi = Math.ceil(Math.max.apply(null, vals) + 1);
      function x(t) { return clamp((t - t0) / (t1 - t0), 0, 1) * W; }
      function y(v) { return H - (v - lo) / (hi - lo) * H; }
      var d = pts.map(function (p, i) { return (i ? "L" : "M") + x(p[0]).toFixed(1) + " " + y(p[1]).toFixed(1); }).join(" ") + " L" + W + " " + y(pts[pts.length - 1][1]).toFixed(1);
      var labels = [0, 6, 12, 18].map(function (hBack) {
        var t = new Date(t1 - (24 - hBack) * 3600e3); var h = t.getHours(); return '<span style="left:' + (x(+t) / W * 100) + '%">' + ((h % 12) || 12) + (h < 12 ? "a" : "p") + "</span>";
      }).join("");
      box.innerHTML = '<div class="range"><b>' + hi + '°</b><b>' + lo + "°</b></div>" +
        '<svg viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none"><path d="' + d + '" fill="none" stroke="' + C.red + '" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>' +
        '<div class="hours">' + labels + "</div>";
    }

    /* Garage */
    _garagePage() {   // each door: its camera, open/close (no "are you sure"), how long it's been open, warnings, remote lock
      var g = this._config.garage || {}, out = [], doors = [];
      (g.doors || []).forEach((d, i) => {
        var s = this._s(d.entity), st = s ? s.state : "unavailable", open = s && st !== "closed" && st !== "unavailable";
        var action = st === "closed" ? "Open" : st === "opening" || st === "closing" ? "Stop" : "Close";
        var line = this._doorWord(st);
        if (st === "open" && s) { var mins = Math.floor((Date.now() - new Date(s.last_changed)) / 60000); line = mins < 1 ? "Just opened" : "Open for " + this._dur(mins); }
        var h = '<div class="card door' + (open ? " open" : "") + (s ? "" : " shell") + '">';
        var ob = d.obstruction && this._s(d.obstruction);
        var warn = ob && ob.state === "on" ? '<div class="warn">' + icon("mdi:alert", 30) + "<span>Something is blocking the door</span></div>" : "";
        var cam = d.camera && this._s(d.camera);
        h += '<div class="campane">' + warn;
        // the last picture that finished loading, so a redraw shows it at once instead of a blank while a new one loads
        if (cam && cam.attributes.entity_picture) h += '<img class="cam" data-cam="' + esc(d.camera) + '" src="' + esc(this._camSrc[d.camera] || cam.attributes.entity_picture + "&t=" + Date.now()) + '" alt="' + esc(d.name || "Garage") + ' camera">';
        h += "</div>";
        if (!s) line = "Not installed yet";   // a bay whose opener isn't in yet: its camera and a place ready for it
        h += '<div class="row doorrow"><span class="words"><b>' + esc(d.name || "Garage door") + "</b><i class=\"doorstate\">" + esc(line) + "</i></span>" +
          (cam && cam.attributes.entity_picture ? '<button class="bulb camreload" data-camreload="' + esc(d.camera) + '" aria-label="Reload the camera picture">' + icon("mdi:refresh", 32) + "</button>" : "") + (d.light && this._s(d.light) ? '<button class="bulb' + (this._on(d.light) ? " on" : "") + '" data-toggle="' + esc(d.light) + '" aria-label="Garage light">' + icon(this._on(d.light) ? "mdi:lightbulb-on" : "mdi:lightbulb-outline", 32) + "</button>" : "") +
          (s ? '<button class="pill accent" data-door="' + i + '" data-doorgo="' + action + '">' + action + "</button>" : '<span class="pill ghost">Coming soon</span>') + "</div>";
        doors.push(h + "</div>");
      });
      out.push('<div class="doors" style="--n:' + doors.length + '">' + doors.join("") + "</div>");
      // one quiet switch for every opener's car remotes and keypad
      var locks = (g.remote_locks || []).filter((x) => this._s(x));
      if (locks.length) {
        var locked = locks.some((x) => this._s(x).state === "locked");
        out.push('<div class="quiet"><span>' + icon(locked ? "mdi:remote-off" : "mdi:remote", 22) + (locked ? "Car remotes and keypad locked out" : "Lock out car remotes and keypad") + "</span>" +
          '<button class="switch small' + (locked ? " on red" : "") + '" data-lock="' + esc(locks.join(",")) + '" data-locked="' + (locked ? 1 : 0) + '" aria-label="Lock out the car remotes and keypad"><span></span></button></div>');
      }
      return '<div class="page garage">' + this._head("Garage", "home") + '<div class="gfill">' + out.join("") + "</div></div>";
    }
    _dur(m) { return m < 60 ? m + (m === 1 ? " minute" : " minutes") : Math.floor(m / 60) + " hr" + (m % 60 ? " " + (m % 60) + " min" : ""); }

    /* White noise */
    // The girls' cameras: a pill on the home page opens a page with both streaming, and a Wake up button.
    // config: cameras: [{ name, entity }], wake: { color: [r, g, b] } (the Hatch lights' morning colour, green by default)
    _cams() { return (this._config.cameras || []).filter((c) => this._s(c.entity)); }
    _camsPill() {
      var list = this._cams(); if (!list.length) return [];
      return ['<button class="pill2 cams" data-go="cams"><span class="c">' + icon("mdi:cctv", 30) + '</span><span class="w"><b>Cameras</b><i>' +
        esc(list.map(function (c) { return c.name; }).join(" & ")) + "</i></span></button>"];
    }
    _camsPage() {
      var list = this._cams(), out = [], m = this._config.room_modes;
      // Sleep · Wake up · All off for the girls' rooms (Home Assistant's "Girls' rooms" script does the work)
      if (m && this._s(m.entity)) {
        var cur = this._modeShown(m.entity);
        out.push('<div class="camtools"><div class="card modecard"><span class="mlabel">' + esc(m.name || "Girls’ rooms") + '</span><div class="modeseg">' +
          MODES.map(function (x) { return '<button class="' + x.cls + (cur === x.v ? " on" : "") + '" data-mode="' + esc(x.v) + '">' + icon(x.i, 26) + "<span>" + esc(x.l) + "</span></button>"; }).join("") +
          "</div></div></div>");
      }
      list.forEach((c) => {
        out.push('<div class="card roomcam"><span class="camname">' + esc(c.name) + '</span><slot name="' + this._liveSlot(c.entity) + '"></slot>' +
          '<button class="bulb camreload" data-livereload="' + esc(c.entity) + '" aria-label="Restart ' + esc(c.name) + '’s camera">' + icon("mdi:refresh", 32) + "</button></div>");
      });
      return '<div class="page cams">' + this._head("Cameras", "home") + '<div class="scroll"><div class="stack">' + out.join("") + "</div></div></div>";
    }
    /* Settings: Bed alarm, Outside lights schedule, Appearance */
    _set() {
      var o = this._config.settings || {}, out = {};
      ["alarm", "outside"].forEach(function (k) { out[k] = Object.assign({}, SETTINGS[k], typeof o === "object" ? o[k] || {} : {}); });
      return out;
    }
    _seg(kind, id, cur, opts) {   // a row of pills; opts: [[value, label]]
      return '<div class="seg2">' + opts.map(function (o) {
        return '<button class="' + (String(cur) === String(o[0]) ? "on" : "") + '" data-' + kind + '="' + esc(id) + '" data-v="' + esc(o[0]) + '">' + esc(o[1]) + "</button>";
      }).join("") + "</div>";
    }
    _tgl(id) { var on = this._on(id); return '<button class="tgl' + (on ? " on" : "") + '" data-setbool="' + esc(id) + '" aria-label="' + (on ? "On" : "Off") + '"><span></span></button>'; }
    _timeIn(id) { var s = this._s(id), v = s ? String(s.state).slice(0, 5) : ""; return '<input class="tin" type="time" data-settime="' + esc(id) + '" value="' + esc(v) + '">'; }
    _nextAlarm(a) {
      var t = this._s(a.time), d = this._s(a.days); if (!t || !d || !this._on(a.enabled)) return "";
      var days = String(d.state).split(","), hm = String(t.state).split(":"), now = new Date();
      for (var i = 0; i < 8; i++) {
        var x = new Date(now); x.setDate(now.getDate() + i); x.setHours(+hm[0], +hm[1], 0, 0);
        if (x > now && days.indexOf(DAYS[x.getDay()][0]) >= 0) {
          var w = i === 0 ? "Today" : i === 1 ? "Tomorrow" : x.toLocaleDateString(undefined, { weekday: "long" });
          return w + " " + x.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
        }
      }
      return "";
    }
    _settingsPage() {   // a short list; each row opens its own page (settings/0, settings/1, ...)
      var secs = this._setSections(), r = this._route;
      if (r[1] != null && secs[r[1]]) {
        var s = secs[r[1]];
        return '<div class="page settings sub"><div class="head"><button class="gear back2" data-go="settings" aria-label="Back to Settings">' + icon("mdi:chevron-left", 40) + "</button>" +
          "<h1>" + esc(s.name) + "</h1>" + (s.toggle ? this._tgl(s.toggle) : "") + "</div>" +
          '<div class="scroll"><div class="stack">' + s.body() + "</div></div></div>";
      }
      var rows = secs.map(function (s, i) {
        return '<button class="setlink" data-go="settings/' + i + '"><span class="sq" style="background:' + s.color + '">' + icon(s.icon, 26) + "</span>" +
          "<b>" + esc(s.name) + "</b><i>" + esc(s.summary) + "</i>" + icon("mdi:chevron-right", 28) + "</button>";
      }).join("");
      return '<div class="page settings">' + this._head("Settings", "home") + '<div class="scroll"><div class="stack"><div class="card set list">' + rows + "</div></div></div></div>";
    }
    _setSections() {
      var st = this._set(), a = st.alarm, o = st.outside, out = [], num = (id) => { var s = this._s(id); return s ? Math.round(+s.state) : ""; };
      var tm = (id) => { var s = this._s(id); if (!s) return ""; var p = String(s.state).split(":"), d = new Date(); d.setHours(+p[0], +p[1], 0, 0); return d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }); };
      if (this._s(a.enabled)) {
        var next = this._nextAlarm(a), skipped = !!next && this._on(a.skip);
        out.push({ name: "Bed alarm", icon: "mdi:alarm", color: C.violet, toggle: a.enabled,
          summary: this._on(a.ringing) ? "Shaking now" : !this._on(a.enabled) ? "Off" : next ? (skipped ? "Skipped \u00b7 " : "") + next.replace("Tomorrow", "Tmrw") : "No days",
          body: () => {
            var ringing = this._on(a.ringing), snz = this._s(a.snooze_timer), snoozing = snz && snz.state === "active";
            var days = String((this._s(a.days) || {}).state || "").split(",");
            var h = "";
            if (ringing || snoozing) h += '<div class="ringbar"><b>' + (ringing ? "Shaking now" : "Snoozing") + "</b>" +
              (ringing ? '<button class="pill" data-runscript="' + esc(a.snooze_now) + '">Snooze</button>' : "") + '<button class="pill stop" data-runscript="' + esc(a.stop) + '">Stop</button></div>';
            if (next && this._s(a.skip)) h += '<div class="card set">' +   // is the next morning's alarm on or skipped?
              '<div class="setrow first"><span class="k">Next alarm</span><b class="nextv' + (skipped ? " off" : "") + '">' + (skipped ? "Skipped \u00b7 " : "") + esc(next) + "</b></div>" +
              '<div class="setrow"><span class="k">Skip it</span>' + this._tgl(a.skip) + "</div>" +
              '<div class="note">' + (skipped ? "Comes back on by itself after that morning" : "Or double-press the Bed Button after 10 PM") + "</div></div>";
            return h + '<div class="card set">' +
              '<div class="setrow first"><span class="k">Wake time</span>' + this._timeIn(a.time) + "</div>" +
              '<div class="setrow"><span class="k">Days</span><div class="days">' + DAYS.map(function (d) {
                return '<button class="' + (days.indexOf(d[0]) >= 0 ? "on" : "") + '" data-day="' + d[0] + '" aria-label="' + d[0] + '">' + d[1] + "</button>";
              }).join("") + "</div></div>" +
              '<div class="setrow"><span class="k">Pattern</span>' + this._seg("setsel", a.pattern, (this._s(a.pattern) || {}).state, [["Steady", "Steady"], ["Pulse", "Pulse"]]) + "</div>" +
              '<div class="setrow"><span class="k">Stop after</span>' + this._seg("setnum", a.stop_after, num(a.stop_after), [[5, "5"], [10, "10"], [15, "15 min"]]) + "</div>" +
              '<div class="setrow"><span class="k">Snooze</span>' + this._seg("setnum", a.snooze, num(a.snooze), [[0, "Off"], [5, "5"], [9, "9 min"]]) + "</div></div>" +
              (next && this._s(a.skip) ? "" : '<div class="note out">' + (next ? "Next: " + esc(next) : this._on(a.enabled) ? "No days picked" : "The alarm is off") + "</div>") +
              '<button class="card set wbtn" data-runscript="' + esc(a.test) + '">Test shake</button>';
          } });
      }
      if (this._s(o.enabled)) {
        var mode = (this._s(o.on_mode) || {}).state, col = (this._s(o.colour) || {}).state, split = !!this._s(o.m_on_mode);
        var swatches = (id, cur) => '<div class="setrow col"><span class="k">Colour: ' + esc(cur || "") + '</span><div class="swatches">' + OUT_COLOURS.map(function (x) {
          return '<button class="sw' + (x.name === cur ? " picked" : "") + '" data-setsel="' + esc(id) + '" data-v="' + esc(x.name) + '" aria-label="' + esc(x.name) + '" style="--c1:' + x.c[0] + ";--c2:" + x.c[1] + '"></button>';
        }).join("") + "</div></div>";
        var nightBody = () => '<div class="card set">' +
          '<div class="setrow first"><span class="k">On</span><div class="rowr">' + this._seg("setsel", o.on_mode, mode, [["Sunset", "Sunset"], ["Set time", "Set time"]]) + "</div></div>" +
          (mode === "Set time" ? '<div class="setrow"><span class="k">On at</span>' + this._timeIn(o.on_time) + "</div>" : '<div class="note">30 minutes before sunset</div>') +
          '<div class="setrow"><span class="k">Off</span>' + this._timeIn(o.off_time) + "</div>" +
          (this._s(o.flood_night) ? '<div class="setrow"><span class="k">Flood light</span>' + this._tgl(o.flood_night) + "</div>" : "") +
          (!split && this._s(o.morning) ? '<div class="setrow"><span class="k">Mornings too</span>' + this._tgl(o.morning) + "</div>" + '<div class="note">2 hours before sunrise, off at sunrise</div>' : "") +
          '<div class="setrow"><span class="k">Brightness</span>' + this._seg("setnum", o.brightness, num(o.brightness), [[1, "Glow"], [50, "50%"], [100, "100%"]]) + "</div>" +
          swatches(o.colour, col) + "</div>";
        var morningBody = () => {
          var on = this._on(o.morning), mOn = (this._s(o.m_on_mode) || {}).state, mOff = (this._s(o.m_off_mode) || {}).state;
          return '<div class="card set">' +
            '<div class="setrow first"><span class="k">Mornings</span>' + this._tgl(o.morning) + "</div>" +
            (!on ? '<div class="note">Off: the lights stay off in the morning</div>' :
              '<div class="setrow"><span class="k">On</span><div class="rowr">' + this._seg("setsel", o.m_on_mode, mOn, [["Before sunrise", "Before sunrise"], ["Set time", "Set time"]]) + "</div></div>" +
              (mOn === "Set time" ? '<div class="setrow"><span class="k">On at</span>' + this._timeIn(o.m_on_time) + "</div>" + '<div class="note">Only while it\u2019s still dark</div>' : '<div class="note">2 hours before sunrise</div>') +
              '<div class="setrow"><span class="k">Off</span><div class="rowr">' + this._seg("setsel", o.m_off_mode, mOff, [["Sunrise", "Sunrise"], ["Set time", "Set time"]]) + "</div></div>" +
              (mOff === "Set time" ? '<div class="setrow"><span class="k">Off at</span>' + this._timeIn(o.m_off_time) + "</div>" : "") +
              (this._s(o.flood_morning) ? '<div class="setrow"><span class="k">Flood light</span>' + this._tgl(o.flood_morning) + "</div>" : "") +
              '<div class="setrow"><span class="k">Brightness</span>' + this._seg("setnum", o.m_brightness, num(o.m_brightness), [[1, "Glow"], [50, "50%"], [100, "100%"]]) + "</div>" +
              swatches(o.m_colour, (this._s(o.m_colour) || {}).state)) + "</div>";
        };
        var nightSum = (mode === "Set time" ? tm(o.on_time) : "Sunset") + " \u2013 " + tm(o.off_time);
        out.push({ name: "Outside lights", icon: "mdi:post-lamp", color: C.amber, toggle: o.enabled,
          summary: !this._on(o.enabled) ? "Off" : nightSum + (split && this._on(o.morning) ? " \u00b7 mornings" : ""),
          body: () => !split ? nightBody() :
            this._seg("outside", "side", this._outSide || "night", [["night", "Night"], ["morning", "Morning"]]).replace('class="seg2"', 'class="seg2 full"') +
            (this._outSide === "morning" ? morningBody() : nightBody()) });
      }
      var themes = this._hass.themes || {}, curT = (this._hass.selectedTheme || {}).theme || themes.default_theme || "default";
      var tname = (n) => n === "default" ? "Home Assistant" : n;
      out.push({ name: "Appearance", icon: "mdi:theme-light-dark", color: C.teal,
        summary: this._inHB ? "Follows Home Board" : (this._style === "theme" ? tname(curT) : "Classic") + ", " + ({ light: "Light", dark: "Dark", auto: "Auto" }[this._mode] || "Auto"),
        body: () => {
          if (this._inHB) return '<div class="card set"><div class="note first">Follows Home Board’s own Light / Dark setting here.</div></div>';
          var h = '<div class="card set"><div class="setrow first"><span class="k">Style</span>' + this._seg("style", "x", this._style, [["classic", "Classic"], ["theme", "My HA theme"]]) + "</div>" +
            '<div class="setrow"><span class="k">Mode</span>' + this._seg("look", "x", this._mode, [["light", "Light"], ["dark", "Dark"], ["auto", "Auto"]]) + "</div></div>";
          if (this._style === "theme") {
            var names = ["default"].concat(Object.keys(themes.themes || {}).sort(function (x, y) { return x.toLowerCase() < y.toLowerCase() ? -1 : 1; }));
            h += '<div class="note out">Theme</div><div class="card set list">' + names.map(function (n) {
              return '<button class="setlink" data-hatheme="' + esc(n) + '"><b>' + esc(tname(n)) + "</b>" + (n === curT ? icon("mdi:check", 28) : "") + "</button>";
            }).join("") + "</div>";
          }
          return h + '<div class="note out">' + (this._style === "theme" ? "Picking a theme here also changes the rest of the Home Assistant app on this phone. Add more themes in Settings \u2192 Marketplace."
            : "Classic is the original Home Board look. Just on this phone; the wall panel always stays the same.") + "</div>";
        } });
      return out;
    }
    _modeShown(id) {   // a mode just tapped shows straight away, until Home Assistant catches up
      var o = this._modeOpt; if (o && o.id === id && Date.now() < o.until) return o.v;
      var st = this._s(id); return st ? st.state : "";
    }
    _noisePage() {   // one screen: each bedroom's Hatch side by side (stacked on a phone)
      var out = (this._config.noise || []).map((n, i) => this._noiseCard(n, i));
      return '<div class="page noise">' + this._head("White noise", "home") + '<div class="scroll"><div class="ngrid">' + out.join("") + "</div></div></div>";
    }
    _noiseCard(n, i, title) {
        var p = this._s(n.player), playing = p && p.state === "playing";
        var h = '<div class="card noise' + (playing ? " playing" : "") + '"><div class="row"><span class="ic" style="background:' + (playing ? C.violet : "var(--chip)") + ";color:" + (playing ? "#fff" : C.violet) + '">' + icon(title ? "mdi:waveform" : n.icon || "mdi:bed", 36) + "</span>" +
          '<span class="words"><b>' + esc(title || n.name) + "</b><i>" + (playing ? "Playing" : "Off") + "</i></span></div>" +
          // one sound button: shows what's playing, opens the Sounds page to pick; then Off
          '<div class="nbtns two"><button class="chipbtn sounds' + (playing ? " on" : "") + '" data-go="sounds/' + i + '">' + icon(playing && SOUNDS[p.attributes.sound_mode] ? SOUNDS[p.attributes.sound_mode].i : "mdi:music-note", 28) +
          "<span>" + esc(playing && p.attributes.sound_mode && p.attributes.sound_mode !== "NONE" ? this._soundName(p.attributes.sound_mode) : "Sounds") + "</span></button>" +
          (n.buttons || []).map(function (b, j) {
            return b.off ? '<button class="chipbtn off" data-noise="' + i + "/" + j + '">' + (b.icon ? icon(b.icon, 28) : "") + "<span>" + esc(b.name) + "</span></button>" : "";
          }).join("") + '</div><div class="nsl">';
        if (n.volume) { var v = this._s(n.volume); if (v) { var mn = +v.attributes.min || 0, mx = +v.attributes.max || 100; h += this._slider("num", [n.volume], Math.round((+v.state - mn) / (mx - mn) * 100), "", "mdi:volume-high"); } }
        else if (p && p.attributes.volume_level != null) h += this._slider("mvol", [n.player], Math.round(p.attributes.volume_level * 100), "", "mdi:volume-high");
        if (n.light && this._s(n.light)) {   // the Hatch light has its own page (colour wheel and colours)
          var hl = this._hatchShown(n.light), lc = hl.rgb;
          var ls = this._s(n.light), lb = hl.on && ls.attributes.brightness ? Math.round(ls.attributes.brightness / 2.55) : hl.on ? 60 : 0;
          var ob = this._hatchBri && this._hatchBri[n.light]; if (ob && Date.now() < ob.until) lb = ob.v;
          h += '<div class="lightrow">' + this._slider("hbri", [n.light], lb, "", "", "--glow:" + (lc ? "rgb(" + lc.join(",") + ")" : "#ffb35c")) +
            '<button class="lightbtn' + (hl.on ? " on" : "") + (hl.on && lc && lc[0] * .3 + lc[1] * .59 + lc[2] * .11 > 170 ? " darkink" : "") + '" data-go="hatchlight/' + i + '"' + (hl.on && lc ? ' style="--lc:rgb(' + lc.join(",") + ')"' : "") + ' aria-label="Hatch light colours">' + icon(hl.on ? "mdi:lightbulb-on" : "mdi:lightbulb-outline", 30) + "</button></div>";
        }
        return h + "</div></div>";
    }

    /* bottom sheet (garage confirm) */
    _sheetHtml() {
      var s = this._sheet;
      return '<div class="shade" data-cancel="1"><div class="sheet"><b>' + esc(s.q) + "</b><i>" + esc(s.note || "") + '</i><div class="two"><button class="pill big2" data-cancel="1">Cancel</button><button class="pill big2 accent" data-sheetgo="1">' + esc(s.go) + "</button></div></div></div>";
    }

    /* ---------- touch ---------- */
    _wire() {
      this._wired = true;
      var root = this.shadowRoot;
      root.addEventListener("click", (e) => this._click(e));
      root.addEventListener("change", (e) => {
        var t = e.target; if (!t.dataset || !t.dataset.settime || !t.value) return;
        this._call("input_datetime", "set_datetime", { entity_id: t.dataset.settime, time: t.value + ":00" });
      });
      root.addEventListener("pointerdown", (e) => {
        this._press = true;   // hold redraws until the tap is over, so the button under the finger isn't replaced mid-tap
        this._touched = Date.now(); this._warmCameras();
        var wh = e.target.closest && e.target.closest(".wheel");
        if (wh) {
          e.preventDefault(); wh.setPointerCapture(e.pointerId); this._sw = null;
          this._wdrag = { el: wh, id: wh.dataset.wheel, sent: 0 };
          this._wheelMove(e, false); return;
        }
        this._sw = e.target.closest && e.target.closest(".sl") ? null : { x: e.clientX, y: e.clientY, t: Date.now() };
        var sl = e.target.closest && e.target.closest(".sl"); if (!sl) return;
        e.preventDefault();
        sl.setPointerCapture(e.pointerId);
        this._drag = { el: sl, kind: sl.dataset.sl, ids: sl.dataset.ids.split(","), sent: 0, x0: e.clientX, moved: false };
        this._dragTo(e.clientX, false);
      });
      root.addEventListener("pointermove", (e) => { if (this._wdrag) { this._wheelMove(e, false); return; } if (this._drag) { if (Math.abs(e.clientX - this._drag.x0) > 4) this._drag.moved = true; this._dragTo(e.clientX, false); } });
      var end = (e) => { if (!this._drag) return; this._dragTo(e.clientX, true); this._drag = null; this._hold = Date.now() + 2500; };
      root.addEventListener("pointerup", (e) => {
        this._press = false; this._hold = Math.max(this._hold, Date.now() + 450);   // let the click land before any redraw
        if (this._wdrag) { this._wheelMove(e, true); this._wdrag = null; this._hold = Date.now() + 3000; this._haptic("selection"); return; }
        if (this._drag) this._haptic("selection");   // a slider was let go
        var w = this._sw; this._sw = null;
        if (w && !this._drag) {
          var dx = e.clientX - w.x, dy = e.clientY - w.y;
          if (Math.abs(dx) > 110 && Math.abs(dx) > Math.abs(dy) * 2 && Date.now() - w.t < 900) {
            this._swiped = Date.now();
            if (this._route[0] !== "home") { this._route = ["home"]; this._sheet = null; this._sig = ""; this._render(); }
            else if (window.parent !== window) { try { window.parent.postMessage({ hb: "swipe", dir: dx < 0 ? 1 : -1 }, "*"); } catch (x) {} }
            return;
          }
        }
        end(e);
      });
      root.addEventListener("pointercancel", () => { this._press = false; this._drag = null; this._hold = Date.now() + 1500; });
    }
    // the little buzz Home Assistant's own buttons give in the phone app (the app listens for this event)
    _haptic(kind) {
      var ev = new Event("haptic", { bubbles: true, composed: true }); ev.detail = kind || "light";
      window.dispatchEvent(ev);
    }
    _wheelMove(e, final) {   // show the colour under the finger; send it now and then (Hatch's cloud is slow), and on lift
      var d = this._wdrag, rgb = this._wheelAt(d.el, e.clientX, e.clientY), mk = d.el.querySelector(".wmark");
      if (!mk) { mk = document.createElement("span"); mk.className = "wmark"; d.el.appendChild(mk); }
      mk.setAttribute("style", this._wheelPos(rgb) + "background:rgb(" + rgb.join(",") + ")");
      d.rgb = rgb;
      if (final || Date.now() - d.sent > 900) { d.sent = Date.now(); this._setHatch(d.id, rgb); }
    }
    _dragTo(clientX, final) {
      if (this._drag && this._drag.kind === "hhue") {   // colour slider: the card takes the colour as the finger moves
        var rr = this._drag.el.getBoundingClientRect(), vv = Math.round(clamp((clientX - rr.left) / rr.width * 100, 0, 100));
        this._paintHatch(this._drag.ids[0], this._hueRgb(vv));
      }
      var d = this._drag, r = d.el.getBoundingClientRect();
      var v = Math.round(clamp((clientX - r.left) / r.width * 100, 0, 100));
      d.v = v;
      if (d.kind !== "ct") d.el.querySelector(".fill").style.width = v + "%";
      var t = d.el.querySelector(".val"); if (t) t.textContent = this._valText(d.kind, v, d.el.dataset.label);
      d.el.querySelector(".knob").style.left = v + "%";
      var now = Date.now();
      if (d.kind === "hbri") { if (final) this._send(d.kind, d.ids, v); return; }   // the Hatch is slow: one change, on lift
      if (final || now - d.sent > 450) { d.sent = now; this._send(d.kind, d.ids, v); }
    }
    _rgbOnly(id) { var s = this._s(id), m = s ? s.attributes.supported_color_modes || [] : []; return m.length && m.every(function (x) { return x === "rgb" || x === "rgbw" || x === "hs" || x === "xy"; }); }
    _keepColor(id) {   // a colour-only light (the Hatch) needs a colour with every change, or it goes dark
      var s = this._s(id), c = s && s.attributes.rgb_color;
      if (c && s.state === "on" && (c[0] + c[1] + c[2]) > 30) return c.slice(0, 3);
      return [255, 147, 41];   // off: start at the warmest white the Hatch can make
    }
    _lightOn(ids, extra) {   // turn_on, adding a colour for the lights that need one
      var plain = [], self = this;
      ids.forEach(function (id) {
        if (self._rgbOnly(id)) self._call("light", "turn_on", Object.assign({ entity_id: id, rgb_color: self._keepColor(id) }, extra || {}));
        else plain.push(id);
      });
      if (plain.length) this._call("light", "turn_on", Object.assign({ entity_id: plain }, extra || {}));
    }
    _send(kind, ids, v) {
      if (kind === "bri") {
        if (v <= 0) this._call("light", "turn_off", { entity_id: ids });
        else this._lightOn(ids, { brightness_pct: Math.max(1, v) });
      } else if (kind === "ct") {
        var rg = this._ctRange(ids), k = Math.round(rg[0] + (rg[1] - rg[0]) * v / 100);
        var ct = ids.filter((id) => { var s = this._s(id); return s && (s.attributes.supported_color_modes || []).indexOf("color_temp") >= 0; });
        this._call("light", "turn_on", { entity_id: ct.length ? ct : ids, color_temp_kelvin: k });
      } else if (kind === "hbri") {
        this._hatchBri = this._hatchBri || {}; this._hatchBri[ids[0]] = { v: v, until: Date.now() + 10000 };
        if (v <= 0) this._call("light", "turn_off", { entity_id: ids[0] });
        else { var hs = this._hatchShown(ids[0]); this._call("light", "turn_on", { entity_id: ids[0], rgb_color: hs.rgb || this._keepColor(ids[0]), brightness_pct: Math.max(1, v) }); }
      } else if (kind === "hhue") {
        this._setHatch(ids[0], this._hueRgb(v));
      } else if (kind === "hue") {
        var col = ids.filter((id) => { var s = this._s(id); return s && (s.attributes.supported_color_modes || []).some(function (m) { return COLOR_MODES.indexOf(m) >= 0; }); });
        this._call("light", "turn_on", { entity_id: col.length ? col : ids, hs_color: [Math.round(v * 3.6) % 360, 100] });
      } else if (kind === "mvol") {
        this._call("media_player", "volume_set", { entity_id: ids[0], volume_level: Math.round(v) / 100 });
      } else if (kind === "num") {
        var s = this._s(ids[0]), mn = +s.attributes.min || 0, mx = +s.attributes.max || 100, step = +s.attributes.step || 1;
        this._call("input_number", "set_value", { entity_id: ids[0], value: Math.round((mn + (mx - mn) * v / 100) / step) * step });
      }
    }
    _click(e) {
      if (this._swiped && Date.now() - this._swiped < 400) return;   // the end of a swipe is not a tap
      var b = e.target.closest && e.target.closest('button, [role="button"], .shade'); if (!b) return;
      this._touched = Date.now();
      if (!b.classList.contains("shade")) this._haptic("light");
      var ds = b.dataset, c = this._config;
      if (ds.go) { var p = ds.go.split("/"); this._from = this._route.slice(); this._route = p.length > 1 ? [p[0], +p[1]] : [p[0]]; this._sig = ""; this._render(); return; }
      if (ds.livereload) {   // restart a live camera: drop its player and draw a new one
        if (this._live && this._live[ds.livereload]) { this._live[ds.livereload].remove(); delete this._live[ds.livereload]; }
        b.classList.add("spin"); setTimeout(() => b.classList.remove("spin"), 1500);
        this._placeLive(); return;
      }
      if (ds.camreload) {   // a fresh garage picture: load it out of sight, then swap it in (no blank while it loads)
        var cs = this._s(ds.camreload), im = this.shadowRoot.querySelector('img.cam[data-cam="' + ds.camreload + '"]');
        if (!cs || !cs.attributes.entity_picture || !im) return;
        var url = cs.attributes.entity_picture + "&t=" + Date.now(), pre = new Image();
        b.classList.add("spin");
        pre.onload = () => { im.src = url; this._camSrc[ds.camreload] = url; b.classList.remove("spin"); if (im.parentNode) im.parentNode.classList.remove("nocam"); };
        pre.onerror = () => { b.classList.remove("spin"); if (im.parentNode && im.parentNode.classList.contains("roomcam")) im.parentNode.classList.add("nocam"); };
        pre.src = url; return;
      }
      if (ds.mode) {
        var rm = c.room_modes; if (!rm) return;
        this._haptic("medium");
        this._modeOpt = { id: rm.entity, v: ds.mode, until: Date.now() + 8000 };
        this._call("script", "turn_on", { entity_id: rm.script, variables: { mode: ds.mode } });
        this._sig = ""; this._render(); return;
      }
      if (ds.outside) { this._outSide = ds.v; this._sig = ""; this._render(); return; }   // Night / Morning on the Outside lights page
      if (ds.setbool) { this._call("input_boolean", "toggle", { entity_id: ds.setbool }); return; }
      if (ds.setsel) { this._call("input_select", "select_option", { entity_id: ds.setsel, option: ds.v }); return; }
      if (ds.setnum) { this._call("input_number", "set_value", { entity_id: ds.setnum, value: +ds.v }); return; }
      if (ds.runscript) { this._haptic("medium"); this._call("script", "turn_on", { entity_id: ds.runscript }); b.classList.add("ran"); setTimeout(() => b.classList.remove("ran"), 1200); return; }
      if (ds.day) {
        var dId = this._set().alarm.days, cur = String((this._s(dId) || {}).state || "").split(",").filter(function (x) { return x && x !== "unknown"; });
        var i = cur.indexOf(ds.day); if (i >= 0) cur.splice(i, 1); else cur.push(ds.day);
        cur = DAYS.map(function (d) { return d[0]; }).filter(function (d) { return cur.indexOf(d) >= 0; });
        this._call("input_text", "set_value", { entity_id: dId, value: cur.join(",") }); return;
      }
      if (ds.style) {
        this._style = ds.v; try { localStorage.setItem("hb-wall-style", ds.v); } catch (x) {}
        if (ds.v === "classic") this._matchHaClassic();
        this._paintLook(); this._sig = ""; this._render(); return;
      }
      if (ds.hatheme) {   // pick a Home Assistant theme for this phone, from the card
        var det = { theme: ds.hatheme }; if (this._mode !== "auto") det.dark = this._mode === "dark";
        this.dispatchEvent(new CustomEvent("settheme", { detail: det, bubbles: true, composed: true }));
        this._sig = ""; setTimeout(() => { this._paintLook(); this._render(); }, 300); return;
      }
      if (ds.look) {
        this._mode = ds.v; try { localStorage.setItem("hb-wall-mode", ds.v); } catch (x) {}
        if (this._style === "theme") { var cur = (this._hass.selectedTheme || {}).theme || "default", d2 = { theme: cur }; if (ds.v !== "auto") d2.dark = ds.v === "dark";
          this.dispatchEvent(new CustomEvent("settheme", { detail: d2, bubbles: true, composed: true })); setTimeout(() => { this._paintLook(); this._sig = ""; this._render(); }, 300); }
        else this._matchHaClassic();
        this._paintLook(); this._sig = ""; this._render(); return;
      }
      if (ds.armtoggle) { this._call("input_boolean", "toggle", { entity_id: ds.armtoggle }); return; }
      if (ds.applianceclear) { this._call("input_select", "select_option", { entity_id: ds.applianceclear, option: "Idle" }); return; }
      if (ds.hcolor) { this._setHatch(ds.ids, HATCH_COLORS[+ds.hcolor].rgb); return; }
      if (ds.toggle) {
        var ids = ds.toggle.split(","), also = ds.offalso ? ds.offalso.split(",") : [];
        var anyOn = this._onCount(this._members(ids).concat(ids, also)) > 0;
        if (anyOn) this._call("light", "turn_off", { entity_id: ids.concat(also) });
        else if (ids.some((id) => { var s = this._s(id); return s && ((s.attributes.supported_color_modes || []).join() !== "onoff" || s.attributes.entity_id); })) this._warm(ids, ds.full ? { brightness_pct: 100 } : null);
        else this._call("light", "turn_on", { entity_id: ids });
        return;
      }
      if (ds.sound) {   // pick the sound, then play
        this._call("media_player", "select_sound_mode", { entity_id: ds.mp, sound_mode: ds.sound });
        setTimeout(() => this._call("media_player", "media_play", { entity_id: ds.mp }), 2000);
        return;
      }
      if (ds.scene) { this._call("scene", "turn_on", { entity_id: ds.scene }); return; }
      if (ds.pick) { this._mp = ds.pick; this._sig = ""; this._render(); return; }
      if (ds.plist) {
        var pl = this._plists && this._plists[+ds.plist]; if (!pl || !this._mp) return;
        this._call("music_assistant", "play_media", { entity_id: this._mp, media_id: pl.uri, media_type: "playlist", enqueue: "replace" });
        return;
      }
      if (ds.mpact) { this._call("media_player", ds.mpact, { entity_id: ds.mp }); return; }
      if (ds.source) { this._call("media_player", "select_source", { entity_id: ds.mp, source: ds.source }); return; }
      if (ds.level) { this._warm(ds.ids.split(","), { brightness_pct: +ds.level }); return; }
      if (ds.alloff) { this._call("light", "turn_off", { entity_id: this._allLights() }); return; }
      if (ds.swatch || ds.ctswatch) {
        var sw = ds.ctswatch ? CT_SWATCHES[+ds.ctswatch] : SWATCHES[+ds.swatch], ids2 = ds.ids.split(",");
        if (sw.kelvin && sw.name === "Warm white") this._warm(ids2);
        else if (sw.kelvin) this._call("light", "turn_on", { entity_id: ids2, color_temp_kelvin: sw.kelvin });
        else this._call("light", "turn_on", { entity_id: ids2, rgb_color: sw.rgb });
        return;
      }
      if (ds.rbtn) { var rb = this._rooms()[ds.room != null ? +ds.room : this._route[1]].buttons[+ds.rbtn]; this._doAction(rb); return; }
      if (ds.noise) { var q = ds.noise.split("/"), nb = c.noise[+q[0]].buttons[+q[1]]; this._doAction(nb); return; }
      if (ds.mode) { this._call("climate", "set_hvac_mode", { entity_id: c.thermostat, hvac_mode: ds.mode }); return; }
      if (ds.fan) { this._call("climate", "set_fan_mode", { entity_id: c.thermostat, fan_mode: ds.fan }); return; }
      if (ds.temp) {
        var s = this._s(c.thermostat), a = s.attributes, key = ds.temp, step = a.target_temp_step || 1;
        var cur = this._pending[key] != null ? this._pending[key] : a[key];
        this._pending[key] = Math.round((cur + step * +ds.d) * 10) / 10;
        if (key === "target_temp_low" || key === "target_temp_high") {   // keep the two apart
          var low = this._pending.target_temp_low != null ? this._pending.target_temp_low : a.target_temp_low;
          var high = this._pending.target_temp_high != null ? this._pending.target_temp_high : a.target_temp_high;
          if (high - low < 3) { if (key === "target_temp_low") this._pending.target_temp_high = low + 3; else this._pending.target_temp_low = high - 3; }
        }
        this._sig = ""; this._render();
        clearTimeout(this._tempT);
        this._tempT = setTimeout(() => {
          var data = { entity_id: c.thermostat }, P = this._pending, A = this._s(c.thermostat).attributes;
          if (P.temperature != null) data.temperature = P.temperature;
          if (P.target_temp_low != null || P.target_temp_high != null) { data.target_temp_low = P.target_temp_low != null ? P.target_temp_low : A.target_temp_low; data.target_temp_high = P.target_temp_high != null ? P.target_temp_high : A.target_temp_high; }
          this._call("climate", "set_temperature", data);
          setTimeout(() => { this._pending = {}; this._sig = ""; this._maybeRender(); }, 4000);
        }, 1200);
        return;
      }
      if (ds.door) {
        var door = c.garage.doors[+ds.door], go = ds.doorgo;
        if (go === "Stop") { this._call("cover", "stop_cover", { entity_id: door.entity }); return; }
        this._call("cover", go === "Open" ? "open_cover" : "close_cover", { entity_id: door.entity }); return;
      }
      if (ds.lock) { this._call("lock", ds.locked === "1" ? "unlock" : "lock", { entity_id: ds.lock.split(",") }); return; }
      if (ds.sheetgo) { var run = this._sheet && this._sheet.run; this._sheet = null; this._render(); if (run) run(); return; }
      if (ds.cancel && (b.tagName === "BUTTON" || e.target === b)) { this._sheet = null; this._render(); return; }
    }
    _doAction(b) {
      if (!b) return;
      if (b.warm) { this._warm(b.warm, { brightness_pct: 100 }); return; }
      if (b.hatch) {   // start a Hatch sound straight from here: pick the sound, then play
        this._call("media_player", "select_sound_mode", { entity_id: b.hatch, sound_mode: b.sound || "BrownNoise" });
        setTimeout(() => this._call("media_player", "media_play", { entity_id: b.hatch }), 2000);
        return;
      }
      var sv = (b.action || b.service || "").split(".");
      var data = Object.assign({}, b.data || {});
      if (b.target) Object.assign(data, b.target);
      this._call(sv[0], sv[1], data);
    }
  }

  var CSS = `
:host { --hb-avail: calc(100dvh - var(--header-height, 56px) - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px) - 8px); display: block; touch-action: pan-y; -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility; color: var(--ink); font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", system-ui, sans-serif; -webkit-tap-highlight-color: transparent; user-select: none; }
:host([full]) { position: fixed; inset: 0; z-index: 10; background: var(--bg); }
:host(:not([full])) { position: relative; background: var(--bg); min-height: var(--hb-avail); }
:host(:not([full])) .shade { position: fixed; }
* { box-sizing: border-box; }
button { font: inherit; color: inherit; border: 0; background: none; padding: 0; cursor: pointer; text-align: left; touch-action: manipulation; }
ha-icon { display: flex; }
.page { height: 100%; display: flex; flex-direction: column; padding: 20px 22px 22px; gap: 16px; }
:host(:not([full])) .page { min-height: var(--hb-avail); }
.head { display: flex; align-items: center; gap: 16px; min-height: 72px; flex: none; }
.head h1 { margin: 0; flex: 1; font-size: 42px; font-weight: 800; letter-spacing: -1px; line-height: 1.1; }
.homebtn { margin-left: auto; color: var(--accent); }
.head h1 + .homebtn { margin-left: auto; }
/* the title stays put while a page scrolls, like Home Board's own page headers */
:host(:not([full])) .head { position: sticky; top: var(--header-height, 0px); z-index: 3; background: var(--bg); margin: -20px -22px 0; padding: 20px 22px 0; }
:host(:not([full])[narrow]) .head { margin: -10px -12px 0; padding: 10px 12px 0; }
.back { width: 72px; height: 72px; border-radius: 36px; background: var(--card); display: flex; align-items: center; justify-content: center; flex: none; }
.back:active, .big:active, .room:active, .chipbtn:active, .pill:active, .round:active, .mode:active, .sw:active { transform: scale(.97); }
.pill { border-radius: 999px; background: var(--card); font-size: 24px; font-weight: 800; padding: 20px 30px; flex: none; text-align: center; }
.pill.accent { background: var(--accent); color: var(--on-accent); }
.scroll { flex: 1; min-height: 0; overflow-y: auto; margin: 0 -22px; padding: 0 22px 24px; overscroll-behavior: contain; scrollbar-width: none; }
.scroll::-webkit-scrollbar { display: none; }
.grid2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; }
.grid2.fill { flex: 1; min-height: 0; grid-auto-rows: 1fr; }
.grid2.fill.odd > :last-child { grid-column: 1 / -1; }
/* the Armed button in the home header: same size armed or not */
.head .shield { margin-left: auto; width: 230px; height: 72px; display: flex; align-items: center; gap: 12px; padding: 0 24px 0 12px; border-radius: 36px; background: var(--card); color: var(--muted); font-size: 24px; font-weight: 800; flex: none; }
.head .shield .c { flex: none; width: 50px; height: 50px; border-radius: 25px; display: flex; align-items: center; justify-content: center; background: var(--chip); }
.head .shield.on { background: ${C.green}; color: #fff; }
.head .shield.on .c { background: rgba(255,255,255,.22); }
.head .shield.breach { background: ${C.red}; }
/* the slim rows under the home tiles: doors, then washer / dryer / dishwasher */
.pills { flex: none; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
.pills.p4 { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
.pills.p2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
/* home page: the rows below the tiles get roomy, readable pills; the tiles take what's left, with their icon and
   words kept together in the middle instead of an empty gap between them */
.page.home .grid2.fill { flex: 1.15 1 0; min-height: 0; grid-auto-rows: 1fr; }
.page.home .grid2 .big { min-height: 0; justify-content: center; gap: 22px; padding: 26px 32px; }
.page.home .rows { flex: 1 1 0; min-height: 0; display: flex; flex-direction: column; gap: 16px; }
:host(:not([narrow])) .page.home .rows .pills { flex: var(--rows, 1) 1 0; min-height: 0; grid-auto-rows: minmax(0, 1fr); }
:host(:not([narrow])) .page.home .rows .pill2 { overflow: hidden; min-height: 0; }
:host(:not([narrow])) .page.home .rows .pill2 { height: 100%; }
.page.home .rows:empty { display: none; }
:host(:not([narrow])) .page.home .rows .pill2 { border-radius: 28px; padding: 20px 22px; gap: 12px; flex-direction: column; align-items: flex-start; justify-content: center; }   /* text under the icon: the full width for words */
:host(:not([narrow])) .page.home .rows .pill2 .c { width: 68px; height: 68px; border-radius: 34px; }
:host(:not([narrow])) .page.home .rows .pill2 .c ha-icon { --mdc-icon-size: 38px !important; }
:host(:not([narrow])) .page.home .rows .pill2 b { font-size: 28px; }
:host(:not([narrow])) .page.home .rows .pill2 i { font-size: 22px; }
/* the panel's home page has to fit the doors row too: everything below the big tiles a little smaller */
:host(:not([narrow])) .page.home .rows .pill2 { padding: 14px 18px; gap: 8px; }
:host(:not([narrow])) .page.home .rows .pill2 .c { width: 56px; height: 56px; border-radius: 28px; }
:host(:not([narrow])) .page.home .rows .pill2 .c ha-icon { --mdc-icon-size: 32px !important; }
:host(:not([narrow])) .page.home .rows .pill2 b { font-size: 24px; }
:host(:not([narrow])) .page.home .rows .pill2 i { font-size: 19px; }
/* the doors: a small icon over the name, so the whole width is there for the words */
:host(:not([narrow])) .page.home .rows .doorrow4 .pill2 { flex-direction: column; align-items: flex-start; justify-content: center; padding: 10px 14px; gap: 6px; border-radius: 24px; }
:host(:not([narrow])) .page.home .rows .doorrow4 .pill2 .c { width: 40px; height: 40px; border-radius: 20px; }
:host(:not([narrow])) .page.home .rows .doorrow4 .pill2 .c ha-icon { --mdc-icon-size: 24px !important; }
:host(:not([narrow])) .page.home .rows .doorrow4 .pill2 b { font-size: 20px; }
:host(:not([narrow])) .page.home .rows .doorrow4 .pill2 i { font-size: 16px; }
.pill2 { display: flex; align-items: center; gap: 14px; padding: 10px 18px 10px 10px; border-radius: 999px; background: var(--card); min-width: 0; width: 100%; }
.pill2 .c { flex: none; width: 52px; height: 52px; border-radius: 26px; display: flex; align-items: center; justify-content: center; background: var(--chip); color: var(--muted); }
.pill2 .w { display: flex; flex-direction: column; min-width: 0; max-width: 100%; overflow: hidden; }
.pill2 b { font-size: 21px; font-weight: 800; line-height: 1.15; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pill2 i { font-style: normal; font-size: 17px; font-weight: 700; color: var(--muted); line-height: 1.2; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pills.p4 .pill2 { gap: 10px; padding: 10px 14px 10px 10px; }
.pills.p4 .pill2 .c { width: 46px; height: 46px; }
.pills.p4 .pill2 b { font-size: 19px; } .pills.p4 .pill2 i { font-size: 15px; }
.pill2.run .c { background: var(--accent); color: var(--on-accent); } .pill2.run i { color: var(--accent); }
.pill2.done .c { background: ${C.green}; color: #fff; } .pill2.done i { color: ${C.green}; }
.pill2.dry .c { background: ${C.teal}; color: #fff; } .pill2.dry i { color: ${C.teal}; }
.pill2.open .c { background: ${C.amber}; color: #fff; } .pill2.open i { color: ${C.amber}; }
.pill2.hot .c { background: ${C.red}; color: #fff; } .pill2.hot i { color: ${C.red}; }
.pill2.tamper { background: #141416; color: #fff; } .pill2.tamper .c { background: #e4e4e2; color: #141416; } .pill2.tamper i { color: #fff; }
.pill2.alarm { background: ${C.red}; color: #fff; } .pill2.alarm .c { background: rgba(255,255,255,.25); color: #fff; } .pill2.alarm i { color: #fff; }

/* Music */
.art { width: 76px; height: 76px; border-radius: 18px; object-fit: cover; flex: none; }
.transport { display: flex; justify-content: center; align-items: center; gap: 22px; }
.transport .round { display: flex; align-items: center; justify-content: center; }
.transport .round.play { width: 112px; height: 112px; border-radius: 56px; background: ${C.teal}; color: #fff; }
.card.spotify .transport .round.play { background: #1db954; }
.chips { display: flex; flex-wrap: wrap; gap: 10px; }
.chip { border-radius: 999px; background: var(--chip); padding: 16px 22px; font-size: 19px; font-weight: 800; }
.chip.on { background: ${C.teal}; color: #fff; }
.pgrid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
.pl { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.pl img, .pl .noart { width: 100%; aspect-ratio: 1; border-radius: 18px; object-fit: cover; background: var(--chip); display: flex; align-items: center; justify-content: center; color: var(--muted); }
.pl b { font-size: 17px; font-weight: 800; line-height: 1.2; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.pl:active { transform: scale(.96); }
.stack { display: flex; flex-direction: column; gap: 18px; }

/* Home */
.big { cursor: pointer; background: var(--card); border-radius: 32px; padding: 32px; display: flex; flex-direction: column; justify-content: space-between; align-items: flex-start; position: relative; min-height: 260px; transition: transform .12s; }
.big .ic { width: 112px; height: 112px; border-radius: 56px; display: flex; align-items: center; justify-content: center; }
/* two equal pills in one tile's space (Hatch, Nanit) */
.big.split { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-rows: minmax(0, 1fr); align-items: stretch; gap: 18px; padding: 0; background: none; cursor: default; }
.big.split .half { position: relative; min-width: 0; cursor: pointer; display: flex; flex-direction: column; justify-content: space-between; align-items: flex-start; padding: 32px; background: var(--card); border-radius: 32px; transition: transform .12s; }
.big.split .half:active { transform: scale(.97); }
.big.split .ic { width: 88px; height: 88px; border-radius: 44px; }
.page.home .grid2 .big.split { padding: 0; }
.page.home .grid2 .big.split .half { justify-content: center; gap: 22px; padding: 26px 26px; }
.big .words { flex: none; display: flex; flex-direction: column; gap: 6px; max-width: 100%; }   /* a long line wraps inside the tile */
.big .words i { white-space: normal; overflow: visible; text-overflow: clip; line-height: 1.25; }
.big b { font-size: 40px; font-weight: 800; letter-spacing: -.5px; line-height: 1.1; }
.big i { font-style: normal; font-size: 25px; font-weight: 700; color: var(--muted); }
.big.hot i { color: ${C.amber}; }   /* not "warn": that's the amber warning banner */
.gtile .gdoors { display: flex; gap: 16px; }
.bignum { position: absolute; top: 34px; right: 32px; font-size: 64px; font-weight: 800; letter-spacing: -2px; line-height: 1; }

/* rows of icon + words */
.row { display: flex; align-items: center; gap: 16px; }
.ic { width: 76px; height: 76px; border-radius: 38px; display: flex; align-items: center; justify-content: center; flex: none; background: var(--chip); color: var(--muted); transition: background .2s, color .2s; }
.ic.sm { width: 68px; height: 68px; }
.ic.xl { width: 128px; height: 128px; border-radius: 64px; }
.lit .ic { background: var(--glow, #f2b25c); color: #fff; }
.words { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.words b { font-size: 28px; font-weight: 800; line-height: 1.15; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.words i { font-style: normal; font-size: 21px; font-weight: 700; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.more { width: 56px; height: 68px; display: flex; align-items: center; justify-content: flex-end; color: var(--muted); flex: none; }

/* Lights */
.room { background: var(--card); border-radius: 28px; padding: 20px; display: flex; flex-direction: column; gap: 16px; }

/* Lights page: three rooms a row, the kids' rooms two a row, Outside across */
.lgrid { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 14px; }
.lgrid .room { grid-column: span 2; padding: 14px 20px; gap: 14px; border-radius: 26px; }
.lgrid .room.guard { grid-column: span 2; flex-direction: row; align-items: center; gap: 14px; text-align: left; }
.pairs { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; }
.pairs.one { grid-template-columns: minmax(0, 1fr); }
.card.light.compact { padding-top: 14px; padding-bottom: 14px; gap: 10px; }
.card.light.compact .label { display: none; }   /* rooms with many lights: just the row, the slider and the colours */
.card.light.compact .ic { width: 64px; height: 64px; }
.pairs .card .row { gap: 12px; }
.pairs .card .words { min-width: 0; flex: 1; }
.pairs .more { flex: none; width: 34px; height: 56px; color: var(--muted); }
.lgrid .room.inline { grid-column: 1 / -1; }
.lgrid .room.quick { grid-column: 1 / -1; flex-direction: row; align-items: center; gap: 18px; }
.lgrid .room.quick .row { flex: 1; min-width: 0; flex-direction: row !important; align-items: center !important; gap: 16px !important; }
.lgrid .room.quick .levels { flex: none; display: flex; width: auto; }
.lgrid .room.quick .levels { width: calc((100% + 12px) / 3 - 40px); }
.lgrid .room.quick .lvl { width: 100%; }
/* stretch to fill the screen: rows share the spare height, cards centre their contents */
.page.lights .scroll { display: flex; flex-direction: column; }
.page.lights .lgrid { flex: 1; align-content: stretch; }
.lgrid .room { justify-content: center; }
.lgrid .room.inline { justify-content: space-evenly; }
.lgrid .ic.sm { width: 68px; height: 68px; }
.lgrid .words b { font-size: 26px; white-space: normal; }
.lgrid .words i { font-size: 18px; white-space: normal; }
.lgrid .room:not(.guard):not(.inline) .row { flex-direction: column; align-items: flex-start; gap: 10px; }
.lgrid .room:not(.guard):not(.inline) .words { width: 100%; }
.lgrid .more { width: 30px; height: 56px; }
.lpill { display: flex; align-items: center; gap: 8px; padding: 18px 26px; font-size: 21px; background: var(--chip); }
.lpill.on { background: #f2b25c; color: #3a2410; }
.levels { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.lvl { height: 76px; border-radius: 20px; background: var(--chip); font-size: 24px; font-weight: 800; text-align: center; }
.lvl.on { background: var(--glow, #f2b25c); color: #3a2410; }
.lvl:active, .dot:active, .lpill:active { transform: scale(.95); }
.dots { display: flex; gap: 10px; flex-wrap: wrap; justify-content: space-between; }
.dot { display: flex; flex-direction: column; align-items: center; gap: 6px; width: 84px; }
.dot .sw { width: 80px; height: 80px; border-radius: 40px; }
.dot i { font-style: normal; font-size: 15px; font-weight: 800; color: var(--muted); white-space: nowrap; }

/* cards */
.card { background: var(--card); border-radius: 30px; padding: 24px; display: flex; flex-direction: column; gap: 14px; }
.card.whole { border: 3px solid color-mix(in srgb, var(--ink) 10%, transparent); }
.label { font-size: 17px; font-weight: 800; color: var(--muted); text-transform: uppercase; letter-spacing: .6px; margin-top: 4px; }
.sub { font-size: 20px; font-weight: 700; color: var(--muted); }

/* sliders: 72px tall, drag anywhere */
.sl { position: relative; height: 72px; border-radius: 22px; background: var(--chip); overflow: hidden; touch-action: none; cursor: pointer; }
.sl .fill { position: absolute; inset: 0 auto 0 0; background: var(--glow, #f2b25c); border-radius: 22px 0 0 22px; }
.sl.bri .fill { background: linear-gradient(90deg, color-mix(in srgb, var(--glow, #f2b25c) 70%, var(--chip)), var(--glow, #f2b25c)); }
.sl.num .fill, .sl.mvol .fill { background: ${C.violet}; }
.sl.mvol .knob { margin-left: -18px; }
.sl[data-label] .val { left: auto; right: 18px; }
.sl.ct { background: linear-gradient(90deg, #ff9d3d, #ffe6c2 45%, #f4f7ff 70%, #bcd6ff); }
.sl.ct .fill, .sl.hue .fill { display: none; }
.sl.hhue .fill { display: none; }
.sl.hbri { height: 84px; border-radius: 26px; }
.sl.hbri .fill { background: var(--glow, #f2b25c); border-radius: 26px 0 0 26px; transition: background .2s; }
.sl.hbri .knob { margin-left: -18px; }
.sl.hhue { background: linear-gradient(90deg, #f00, #ff8000, #ff0, #0f0, #0ff, #00f, #8000ff, #f0f, #f00); }
.sl.hue { background: linear-gradient(90deg, #ff3b30, #ff9500, #ffd60a, #34c759, #00c7be, #0a84ff, #5e5ce6, #bf5af2, #ff2d55, #ff3b30); }
.sl .knob { position: absolute; top: 12px; bottom: 12px; width: 10px; margin-left: -5px; border-radius: 5px; background: #fff; box-shadow: 0 1px 6px rgba(0,0,0,.35); }
.sl.bri .knob, .sl.num .knob { margin-left: -18px; }
.sl .val { position: absolute; left: 20px; top: 0; bottom: 0; display: flex; align-items: center; font-size: 22px; font-weight: 800; color: var(--ink); mix-blend-mode: normal; pointer-events: none; }
.swatches { display: flex; gap: 12px; flex-wrap: wrap; }
.sw { width: 64px; height: 64px; border-radius: 32px; flex: none; border: 0;
  background: radial-gradient(120% 120% at 25% 15%, color-mix(in srgb, var(--c1) 70%, #fff) 0%, var(--c1) 40%, var(--c2) 100%);
  box-shadow: 0 6px 16px -6px color-mix(in srgb, var(--c1) 80%, transparent), inset 0 1px 0 rgba(255,255,255,.4); }
.sw.wide { width: auto; flex: 1; border-radius: 22px; height: 64px; display: flex; align-items: center; justify-content: center; font-size: 21px; font-weight: 800; color: #2b2e33; }

/* buttons in a row */
.btns { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 12px; }
.chipbtn { min-height: 80px; border-radius: 24px; background: var(--chip); display: flex; align-items: center; gap: 10px; padding: 12px 18px; font-size: 22px; font-weight: 800; }
.chipbtn ha-icon { color: ${C.violet}; }
.chipbtn.off ha-icon { color: var(--muted); }

/* White noise: three Hatches side by side, filling the screen */
.page.noise .scroll { display: flex; flex-direction: column; }
.ngrid { flex: 1; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
.card.noise { justify-content: space-evenly; gap: 16px; }
.card.noise .words b { white-space: normal; }
.nbtns { display: grid; grid-template-columns: 1fr; gap: 10px; }
.nbtns .chipbtn { min-height: 72px; }
.nsl { display: flex; flex-direction: column; gap: 12px; }
.card.noise.inroom .nbtns { grid-template-columns: 1fr 1fr; }
.card.noise.inroom .nsl { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }

.eachgrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 12px; }
.each { display: flex; align-items: center; gap: 12px; min-height: 76px; padding: 12px 16px; border-radius: 20px; background: var(--chip); }
.each span { display: flex; flex-direction: column; min-width: 0; }
.each b { font-size: 20px; font-weight: 800; }
.each i { font-style: normal; font-size: 16px; font-weight: 700; color: var(--muted); }
.each ha-icon { color: var(--muted); }
.each.on { background: #f2b25c; color: #3a2410; }
.each.on i, .each.on ha-icon { color: #3a2410; }
.each:active { transform: scale(.96); }
/* on/off switch */
.switch { width: 96px; height: 56px; border-radius: 28px; background: var(--chip); position: relative; flex: none; transition: background .2s; }
.switch span { position: absolute; top: 6px; left: 6px; width: 44px; height: 44px; border-radius: 22px; background: #fff; box-shadow: 0 1px 4px rgba(0,0,0,.25); transition: left .2s; }
.switch.on { background: #f2b25c; }
.switch.on span { left: 46px; }
/* simple page (Outside) */
.card.simple { gap: 28px; padding: 28px; }
.levels.t3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.lvl.tog { height: auto; min-height: 112px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; }
.lvl.tog i { font-style: normal; font-size: 16px; font-weight: 700; opacity: .7; }
.dots.big { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 26px 12px; justify-items: center; }
.dots.big .dot { width: auto; }
.dots.big .sw { width: 104px; height: 104px; border-radius: 52px; }

/* Hatch light: button on the noise cards, and its page */
.lightbtn { display: flex; align-items: center; gap: 12px; min-height: 64px; padding: 0 18px; border-radius: 20px; background: var(--chip); font-size: 20px; font-weight: 800; }
.lightbtn { justify-content: center; }
.lightrow { display: flex; gap: 10px; align-items: stretch; }
.lightrow .sl { flex: 1; min-width: 0; height: auto; min-height: 64px; border-radius: 20px; }
.lightrow .lightbtn { width: 64px; padding: 0; flex: none; }
.sl .sic { position: absolute; left: 16px; top: 0; bottom: 0; display: flex; align-items: center; color: var(--ink); pointer-events: none; }
.sl.withic.num .sic, .sl.withic.mvol .sic { color: #fff; }
.sl.withic .val { left: auto; right: 16px; font-size: 18px; font-weight: 800; color: var(--muted); }
.chipbtn.sounds.on { background: ${C.violet}; color: #fff; }
.chipbtn.sounds.on ha-icon { color: #fff; }
.nbtns.two { grid-template-columns: 1fr; }
.card.noise.inroom .nbtns.two, :host([narrow]) .nbtns.two { grid-template-columns: 2fr 1fr; }
.lightbtn.on { background: var(--lc, #f2b25c); color: #fff; box-shadow: 0 6px 18px -6px var(--lc, transparent); }
.lightbtn.on ha-icon { color: #fff; }
.lightbtn.on.darkink { color: #2b2230; }
.lightbtn.on.darkink ha-icon { color: rgba(0,0,0,.5); }
.lightbtn .dotc { width: 26px; height: 26px; border-radius: 13px; background: var(--lc, color-mix(in srgb, var(--ink) 18%, transparent)); box-shadow: 0 0 12px var(--lc, transparent); flex: none; }
.lightbtn ha-icon { color: var(--ink); }
.wheelwrap { display: flex; justify-content: center; padding: 6px 0 4px; }
.wheel { position: relative; width: min(100%, 440px); aspect-ratio: 1; border-radius: 50%; touch-action: none; cursor: crosshair;
  background: radial-gradient(circle closest-side, #fff 0%, rgba(255,255,255,0) 100%), conic-gradient(from 0deg, #f00, #ff0 60deg, #0f0 120deg, #0ff 180deg, #00f 240deg, #f0f 300deg, #f00);
  box-shadow: 0 10px 30px -12px rgba(0,0,0,.35); }
.wmark { position: absolute; width: 44px; height: 44px; margin: -22px 0 0 -22px; border-radius: 50%; border: 4px solid #fff; box-shadow: 0 2px 10px rgba(0,0,0,.4); pointer-events: none; }
.swatches.hatch { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 16px 10px; justify-items: center; }
.swatches.hatch .sw { width: 76px; height: 76px; border-radius: 38px; }

/* scene tiles */
.scenes { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; }
.scene { min-height: 120px; border-radius: 24px; padding: 16px; display: flex; flex-direction: column; justify-content: space-between; align-items: flex-start;
  background: radial-gradient(120% 120% at 20% 10%, color-mix(in srgb, var(--c1) 70%, #fff) 0%, var(--c1) 40%, var(--c2) 100%);
  color: #fff; font-size: 21px; font-weight: 800; text-shadow: 0 1px 6px rgba(0,0,0,.25);
  box-shadow: 0 8px 22px -6px color-mix(in srgb, var(--c1) 70%, transparent), inset 0 1px 0 rgba(255,255,255,.35); transition: transform .12s; }
.scene.darktext { color: #3a2410; text-shadow: none; }
.scene.playing { outline: 5px solid var(--ink); outline-offset: 3px; }
.card.noise.inroom .nbtns, :host([narrow]) .nbtns { grid-template-columns: repeat(3, minmax(0, 1fr)); }
:host([narrow]) .scenes.snd { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
:host([narrow]) .scenes.snd .scene { min-height: 74px; font-size: 13px; padding: 8px 10px; }
.scene:active { transform: scale(.95); }

/* Thermostat */
.thermo { flex-direction: row; align-items: center; gap: 20px; flex-wrap: wrap; }
.now { flex: 1; min-width: 220px; display: flex; flex-direction: column; gap: 4px; }
.huge { font-size: 96px; font-weight: 800; letter-spacing: -4px; line-height: 1; }
.status { font-size: 25px; font-weight: 800; }
.setters { display: flex; flex-direction: column; gap: 14px; }
.setter { display: flex; align-items: center; gap: 12px; }
.round { width: 92px; height: 92px; border-radius: 46px; background: var(--chip); font-size: 50px; font-weight: 800; line-height: 1; text-align: center; }
.setv { width: 130px; display: flex; flex-direction: column; align-items: center; }
.setv i { font-style: normal; font-size: 17px; font-weight: 800; color: var(--muted); text-transform: uppercase; letter-spacing: .5px; }
.setv b { font-size: 60px; font-weight: 800; letter-spacing: -2px; line-height: 1; }
.modes { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
.mode { border-radius: 999px; background: var(--chip); font-size: 24px; font-weight: 800; padding: 22px 0; text-align: center; }
.mode.on { background: var(--ink); color: var(--bg); }
.hist { position: relative; height: 210px; padding-left: 56px; }
.hist svg { width: 100%; height: 160px; display: block; }
.hist .range { position: absolute; left: 0; top: 0; height: 160px; display: flex; flex-direction: column; justify-content: space-between; font-size: 18px; color: var(--muted); }
.hours { position: relative; height: 40px; }
.hours span { position: absolute; top: 12px; transform: translateX(-50%); font-size: 17px; font-weight: 700; color: var(--muted); }

/* Garage */
.door { flex-direction: row; align-items: center; gap: 24px; padding: 30px; }
.door .doorstate { font-size: 26px; line-height: 1.15; color: ${C.green}; white-space: normal; }
.door.shell .doorstate { color: var(--muted); }
.gfill { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 14px; }
.doors { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 16px; }
.doors .card.door { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 12px; padding: 16px; }
.roomcam .camname { position: absolute; top: 14px; left: 14px; z-index: 1; padding: 6px 14px; border-radius: 999px; background: rgba(20, 20, 24, .5); color: #fff; font-size: 18px; font-weight: 800; -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); }
.pill2.cams .c { background: ${C.violet}; color: #fff; }
.head .gear { flex: none; width: 72px; height: 72px; border-radius: 36px; background: var(--card); color: var(--muted); display: flex; align-items: center; justify-content: center; }
.head h1 + .gear { margin-left: auto; }
.card.set { gap: 6px; }
.sethead { display: flex; align-items: center; gap: 14px; margin-bottom: 6px; }
.sethead .ic { width: 56px; height: 56px; border-radius: 28px; display: flex; align-items: center; justify-content: center; flex: none; }
.sethead b { flex: 1; font-size: 28px; font-weight: 800; }
.setrow { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 68px; border-top: 2px solid var(--bg); padding-top: 6px; }
.setrow.col { flex-direction: column; align-items: stretch; padding: 12px 0 4px; }
.setrow .k { font-size: 22px; font-weight: 800; color: var(--muted); }
.setrow .rowr { display: flex; gap: 10px; align-items: center; }
.note { font-size: 17px; font-weight: 700; color: var(--muted); margin: -4px 0 6px; }
.seg2 { display: flex; background: var(--chip); border-radius: 999px; padding: 4px; gap: 4px; flex: none; }
.seg2 button { font-size: 20px; font-weight: 800; color: var(--muted); padding: 10px 18px; border-radius: 999px; text-align: center; }
.seg2 button.on { background: var(--accent); color: var(--on-accent); }
.seg2.full { align-self: stretch; }
.nextv { font-size: 24px; font-weight: 800; color: var(--ink); }
.nextv.off { color: var(--muted); }
.seg2.full button { flex: 1; }
.days { display: flex; gap: 6px; }
.days button { width: 46px; height: 46px; border-radius: 23px; background: var(--chip); color: var(--muted); font-size: 19px; font-weight: 800; text-align: center; }
.days button.on { background: var(--accent); color: var(--on-accent); }
.tgl { width: 76px; height: 44px; border-radius: 22px; background: var(--chip); position: relative; flex: none; transition: background .15s; }
.tgl span { position: absolute; left: 4px; top: 4px; width: 36px; height: 36px; border-radius: 18px; background: #fff; box-shadow: 0 1px 4px rgba(0,0,0,.25); transition: left .15s; }
.tgl.on { background: ${C.green}; }
.tgl.on span { left: 36px; }
.tin { font: inherit; font-size: 24px; font-weight: 800; color: var(--ink); background: var(--chip); border: 0; border-radius: 16px; padding: 8px 14px; color-scheme: light dark; }
.sw.picked { outline: 4px solid var(--ink); outline-offset: 3px; }
.ringbar { display: flex; align-items: center; gap: 10px; background: ${C.violet}; color: #fff; border-radius: 20px; padding: 10px 10px 10px 18px; font-size: 22px; margin-bottom: 6px; }
.ringbar b { flex: 1; }
.ringbar .pill { background: rgba(255,255,255,.22); color: #fff; }
.ringbar .pill.stop { background: #fff; color: ${C.violet}; }
.pill.ran { opacity: .6; }
.toast { position: fixed; left: 50%; bottom: 28px; transform: translateX(-50%); max-width: 90%; background: var(--ink); color: var(--bg); font-size: 20px; font-weight: 800; padding: 14px 26px; border-radius: 999px; z-index: 60; pointer-events: none; box-shadow: 0 8px 24px rgba(0,0,0,.25); text-align: center; }
.card.set .pill { background: var(--chip); padding: 14px 24px; font-size: 21px; }
.ringbar .pill { background: rgba(255,255,255,.22); color: #fff; }
.ringbar .pill.stop { background: #fff; color: ${C.violet}; }
:host([narrow]) .setrow .k { font-size: 18px; }
:host([narrow]) .seg2 button { font-size: 17px; padding: 8px 12px; }
:host([narrow]) .days button { width: 36px; height: 36px; font-size: 16px; }
:host([narrow]) .days { gap: 4px; }
:host([narrow]) .head .gear { width: 56px; height: 56px; }
.setlink { display: flex; align-items: center; gap: 16px; width: 100%; padding: 16px 4px; border-top: 2px solid var(--bg); font-size: 24px; }
.setlink:first-child { border-top: 0; }
.setlink .sq { width: 46px; height: 46px; border-radius: 13px; color: #fff; display: flex; align-items: center; justify-content: center; flex: none; }
.setlink b { flex: 1; font-weight: 700; }
.setlink i { font-style: normal; font-size: 19px; font-weight: 600; color: var(--muted); }
.setlink > ha-icon:last-child { color: var(--muted); opacity: .6; }
.setlink[data-hatheme] > ha-icon:last-child { color: var(--accent); opacity: 1; }
.card.set.list { padding: 8px 20px; gap: 0; }
.setrow.first, .note.first { border-top: 0; }
.note.out { margin: -8px 8px 0; }
.wbtn { align-items: center; font-size: 22px; font-weight: 700; padding: 20px; color: var(--accent); }
.page.settings.sub .head .tgl { margin-left: auto; }
.page.settings.sub .head h1 { flex: 1; color: var(--ink); }
:host([narrow]) .page.settings .head h1 { font-size: 28px; font-weight: 700; letter-spacing: -.3px; }
:host([narrow]) .page.settings { gap: 12px; }
:host([narrow]) .page.settings .stack { gap: 14px; }
:host([narrow]) .card.set { padding: 4px 16px; border-radius: 18px; }
:host([narrow]) .card.set.list { padding: 0 14px; }
:host([narrow]) .setlink { font-size: 17px; padding: 12px 0; gap: 12px; border-top-width: 1px; }
:host([narrow]) .setlink .sq { width: 32px; height: 32px; border-radius: 9px; }
:host([narrow]) .setlink b { font-weight: 600; }
:host([narrow]) .setlink i { font-size: 15px; font-weight: 500; }
:host([narrow]) .setrow { min-height: 52px; border-top-width: 1px; padding-top: 0; }
:host([narrow]) .setrow .k { font-size: 16px; font-weight: 600; color: var(--ink); }
:host([narrow]) .seg2 button { font-size: 14px; font-weight: 600; padding: 7px 12px; }
:host([narrow]) .days button { width: 32px; height: 32px; font-size: 14px; font-weight: 600; }
:host([narrow]) .tin { font-size: 17px; font-weight: 600; padding: 6px 10px; border-radius: 10px; }
:host([narrow]) .tgl { width: 52px; height: 32px; border-radius: 16px; }
:host([narrow]) .tgl span { width: 26px; height: 26px; border-radius: 13px; top: 3px; left: 3px; }
:host([narrow]) .tgl.on span { left: 23px; }
:host([narrow]) .note { font-size: 13px; font-weight: 500; margin: -6px 0 6px; }
:host([narrow]) .note.out { margin: -6px 6px 0; }
:host([narrow]) .setrow.col { padding: 10px 0 12px; }
:host([narrow]) .card.set .sw { width: 34px; height: 34px; }
:host([narrow]) .card.set .swatches { gap: 8px; }
:host([narrow]) .wbtn { font-size: 16px; font-weight: 600; padding: 14px; }
:host([narrow]) .ringbar { font-size: 16px; border-radius: 14px; }
:host([narrow]) .ringbar .pill, :host([narrow]) .card.set .pill { font-size: 15px; padding: 9px 16px; }
:host([narrow]) .page.settings.sub .head .gear { width: 44px; height: 44px; }
:host([hatheme]) { background: var(--lovelace-background, var(--bg)) !important; background-size: cover !important; }
.camtools { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; }
.modecard { padding: 14px 16px 16px; gap: 10px; }
.modecard .mlabel { font-size: 15px; font-weight: 800; text-transform: uppercase; letter-spacing: .05em; color: var(--muted); }
.modeseg { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 4px; background: var(--chip); border-radius: 16px; padding: 4px; }
.modeseg button { border: 0; background: none; color: var(--muted); font: inherit; border-radius: 12px; padding: 14px 4px 10px; display: flex; flex-direction: column; align-items: center; gap: 4px; cursor: pointer; min-width: 0; }
.modeseg button span { font-size: 18px; font-weight: 800; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
.modeseg button.on { color: #fff; box-shadow: 0 2px 8px rgba(0,0,0,.15); }
.modeseg button.sleep.on { background: ${C.violet}; }
.modeseg button.wake.on { background: ${C.green}; }
.modeseg button.off.on { background: var(--ink); color: var(--bg); }
.modeseg button:active { transform: scale(.96); }
.card.roomcam { position: relative; padding: 0; overflow: hidden; }
.roomcam .cam { aspect-ratio: 16 / 9; border-radius: 0; }
.roomcam slot { display: block; }
.roomcam.nocam { min-height: 180px; }
.roomcam.nocam .cam { visibility: hidden; }
.roomcam.nocam::after { content: "Camera isn't available right now"; position: absolute; inset: 0; display: grid; place-items: center; color: var(--muted); font-size: 20px; font-weight: 750; pointer-events: none; }
.roomcam .camreload { z-index: 1; position: absolute; top: 14px; right: 14px; background: rgba(20, 20, 24, .5); color: #fff; -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); }
.campane { position: relative; flex: 1; min-height: 140px; border-radius: 20px; overflow: hidden; background: var(--chip); }
.campane .cam { position: absolute; inset: 0; width: 100%; height: 100%; aspect-ratio: auto; border-radius: 0; }
.campane .warn { position: absolute; left: 12px; right: 12px; top: 12px; z-index: 1; }
.doorrow { gap: 12px; }
.doorrow .words { flex: 1; }
.doorrow .pill { min-width: 150px; }
.card.door { padding: 20px; gap: 14px; }
.ic.dooric { width: 72px; height: 72px; }
.doorbtns { display: flex; gap: 10px; }
.doorbtns .pill { flex: 1; }
.pill.ghost { background: var(--chip); color: var(--muted); text-align: center; }
.card.door { flex-direction: column; align-items: stretch; }
.card.door .row { width: 100%; }
.cam { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; border-radius: 20px; background: var(--chip); display: block; }
.warn { display: flex; align-items: center; gap: 12px; padding: 16px 20px; border-radius: 18px; background: ${C.amber}; color: #fff; font-size: 22px; font-weight: 800; }
.bulb { width: 64px; height: 64px; border-radius: 32px; background: var(--chip); color: var(--ink); display: flex; align-items: center; justify-content: center; flex: none; }
.camreload.spin ha-icon { animation: hbspin .8s linear infinite; }
@keyframes hbspin { to { transform: rotate(360deg); } }
.bulb.on { background: #f2b25c; color: #3a2410; box-shadow: 0 6px 18px -6px #f2b25c; }
.quiet { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 4px 8px; color: var(--muted); font-size: 18px; font-weight: 700; }
.quiet span { display: flex; align-items: center; gap: 10px; }
.switch.small { width: 64px; height: 38px; border-radius: 19px; }
.switch.small span { top: 4px; left: 4px; width: 30px; height: 30px; border-radius: 15px; }
.switch.small.on span { left: 30px; }
.switch.on.red { background: ${C.red}; }
.door.open .doorstate { color: ${C.amber}; }

/* sheet */
.shade { position: absolute; inset: 0; background: rgba(0,0,0,.5); display: flex; align-items: flex-end; z-index: 5; animation: fade .15s; }
.sheet { width: 100%; background: var(--card); border-radius: 34px 34px 0 0; padding: 38px 32px 44px; display: flex; flex-direction: column; gap: 14px; animation: up .2s ease-out; }
.sheet b { font-size: 36px; font-weight: 800; }
.sheet i { font-style: normal; font-size: 22px; font-weight: 600; color: var(--muted); }
.two { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 10px; }
.big2 { padding: 28px 0; border-radius: 24px; background: var(--chip); }
@keyframes up { from { transform: translateY(100%); } }

/* a phone held sideways: Home Board is upright only */
.turn { display: none; }
@media (orientation: landscape) and (max-height: 500px) and (pointer: coarse) {
  .turn { display: flex; position: fixed; inset: 0; z-index: 50; background: var(--bg); color: var(--ink); flex-direction: column; align-items: center; justify-content: center; gap: 14px; font-size: 20px; font-weight: 800; }
  .turn ha-icon { --mdc-icon-size: 64px; color: var(--accent); }
}

/* phones: the same look at normal phone sizes */
:host([narrow]) .page { padding: 10px 12px 16px; gap: 10px; }
:host([narrow]) .scroll { margin: 0 -12px; padding: 0 12px 16px; }
:host(:not([full])[narrow]) .page { min-height: 0; }
:host(:not([full])[narrow]) { min-height: 0; }
:host([narrow]) .head { min-height: 44px; gap: 10px; }
:host([narrow]) .head h1 { font-size: 24px; letter-spacing: -.4px; }
:host([narrow]) .back { width: 40px; height: 40px; }
:host([narrow]) .back ha-icon { --mdc-icon-size: 28px !important; }
:host([narrow]) .pill { font-size: 15px; padding: 10px 16px; }
:host([narrow]) .grid2 { gap: 10px; }
:host([narrow]) .page.home .grid2 .big { gap: 10px; padding: 14px 14px 16px; }
:host([narrow]) .page.home .grid2.fill { flex: none; grid-auto-rows: auto; }
:host([narrow]) .page.home .grid2 .big { justify-content: flex-start; }
:host([narrow]) .page.home .rows { flex: none; gap: 8px; }
:host([narrow]) .head .shield { width: 132px; height: 40px; gap: 6px; padding: 0 12px 0 5px; border-radius: 20px; font-size: 14px; }
:host([narrow]) .head .shield .c { width: 30px; height: 30px; }
:host([narrow]) .head .shield .c ha-icon { --mdc-icon-size: 19px !important; }
:host([narrow]) .pills { gap: 8px; } :host([narrow]) .pills.p4 { gap: 6px; }
:host([narrow]) .pill2 { flex-direction: column; align-items: flex-start; gap: 6px; padding: 10px 12px 12px; border-radius: 20px; }
:host([narrow]) .pill2 .c { width: 32px; height: 32px; }
:host([narrow]) .pill2 .c ha-icon { --mdc-icon-size: 19px !important; }
:host([narrow]) .pill2 b { font-size: 13px; } :host([narrow]) .pill2 i { font-size: 10px; letter-spacing: -.1px; }
:host([narrow]) .pills.p4 .pill2 { padding: 9px 8px 10px; gap: 5px; border-radius: 16px; }
:host([narrow]) .pills.p4 .pill2 .c { width: 28px; height: 28px; }
:host([narrow]) .pills.p4 .pill2 b { font-size: 11.5px; letter-spacing: -.2px; } :host([narrow]) .pills.p4 .pill2 i { font-size: 9.5px; }
:host([narrow]) .grid2.fill { flex: none; grid-auto-rows: 132px; }
:host([narrow]) .grid2:not(.fill) { grid-template-columns: 1fr; }
:host([narrow]) .big { padding: 14px; border-radius: 20px; min-height: 0; }
:host([narrow]) .big .ic { width: 46px; height: 46px; }
:host([narrow]) .big .ic ha-icon { --mdc-icon-size: 26px !important; }
:host([narrow]) .page.home .grid2 .big.split { padding: 0; }
:host([narrow]) .page.home .grid2 .big.split .half { padding: 14px 12px 16px; gap: 10px; justify-content: flex-start; }
:host([narrow]) .big.split { gap: 10px; background: none; }
:host([narrow]) .big.split .half { border-radius: 20px; }
:host([narrow]) .big b { font-size: 18px; }
:host([narrow]) .big i { font-size: 13px; }
:host([narrow]) .gtile .gdoors { gap: 8px; }
:host([narrow]) .bignum { top: 14px; right: 14px; font-size: 28px; letter-spacing: -1px; }
:host([narrow]) .room { padding: 12px; gap: 10px; border-radius: 20px; }
:host([narrow]) .card { padding: 14px; gap: 8px; border-radius: 20px; }
:host([narrow]) .stack { gap: 10px; }
:host([narrow]) .row { gap: 10px; }
:host([narrow]) .ic, :host([narrow]) .ic.sm { width: 40px; height: 40px; }
:host([narrow]) .ic ha-icon { --mdc-icon-size: 22px !important; }
:host([narrow]) .ic.xl { width: 60px; height: 60px; }
:host([narrow]) .ic.xl ha-icon { --mdc-icon-size: 32px !important; }
:host([narrow]) .words b { font-size: 16px; }
:host([narrow]) .words i { font-size: 13px; }
:host([narrow]) .more { width: 24px; height: 40px; }
:host([narrow]) .more ha-icon { --mdc-icon-size: 24px !important; }
:host([narrow]) .ngrid { grid-template-columns: 1fr; gap: 10px; }
:host([narrow]) .card.noise { gap: 8px; padding: 12px; }
:host([narrow]) .card.noise .row { gap: 10px; }
:host([narrow]) .nbtns { grid-template-columns: 1fr 1fr; gap: 8px; }
:host([narrow]) .nbtns .chipbtn { min-height: 42px; }
:host([narrow]) .nsl { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
:host([narrow]) .sl.mvol .knob { margin-left: -12px; }
:host([narrow]) .sl[data-label] .val { left: auto; right: 12px; }
:host(:not([full])[narrow]) .page.noise { min-height: var(--hb-avail); }
:host([narrow]) .eachgrid { grid-template-columns: 1fr 1fr; gap: 8px; }
:host([narrow]) .each { min-height: 52px; padding: 8px 10px; gap: 8px; border-radius: 14px; }
:host([narrow]) .each b { font-size: 14px; }
:host([narrow]) .each i { font-size: 12px; }
:host([narrow]) .each ha-icon { --mdc-icon-size: 22px !important; }
:host([narrow]) .homebtn ha-icon { --mdc-icon-size: 26px !important; }
:host([narrow]) .card.simple { gap: 18px; padding: 16px; }
:host([narrow]) .lvl.tog { min-height: 72px; font-size: 15px; }
:host([narrow]) .lvl.tog ha-icon { --mdc-icon-size: 22px !important; }
:host([narrow]) .lvl.tog i { font-size: 12px; }
:host([narrow]) .dots.big { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px 8px; }
:host([narrow]) .dots.big .sw { width: 60px; height: 60px; }
:host([narrow]) .switch { width: 60px; height: 36px; border-radius: 18px; }
:host([narrow]) .switch span { top: 4px; left: 4px; width: 28px; height: 28px; border-radius: 14px; }
:host([narrow]) .switch.on span { left: 28px; }
:host([narrow]) .art { width: 52px; height: 52px; border-radius: 12px; }
:host([narrow]) .transport { gap: 14px; }
:host([narrow]) .transport .round.play { width: 68px; height: 68px; }
:host([narrow]) .transport ha-icon { --mdc-icon-size: 28px !important; }
:host([narrow]) .pgrid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
:host([narrow]) .pl b { font-size: 13px; }
:host([narrow]) .pl img, :host([narrow]) .pl .noart { border-radius: 12px; }
:host([narrow]) .chip { padding: 10px 14px; font-size: 14px; }
:host([narrow]) .lightbtn { min-height: 44px; font-size: 15px; padding: 0 12px; border-radius: 14px; gap: 8px; }
:host([narrow]) .lightrow .sl { min-height: 44px; border-radius: 14px; }
:host([narrow]) .lightrow .lightbtn { width: 44px; }
:host([narrow]) .sl .sic { left: 10px; }
:host([narrow]) .sl.withic .val { left: auto; right: 10px; font-size: 13px; }
:host([narrow]) .sl .sic ha-icon { --mdc-icon-size: 22px !important; }
:host([narrow]) .lightbtn .dotc { width: 18px; height: 18px; }
:host([narrow]) .wheel { width: min(100%, 270px); }
:host([narrow]) .wmark { width: 32px; height: 32px; margin: -16px 0 0 -16px; border-width: 3px; }
:host([narrow]) .swatches.hatch .sw { width: 48px; height: 48px; }
:host([narrow]) .lpill { padding: 10px 14px; font-size: 14px; gap: 6px; }
:host([narrow]) .lpill ha-icon { --mdc-icon-size: 20px !important; }
:host([narrow]) .levels { gap: 6px; }
:host([narrow]) .lgrid { gap: 8px; }
:host([narrow]) .lgrid .room { grid-column: 1 / -1; padding: 7px 12px; gap: 8px; border-radius: 18px; }
:host([narrow]) .pairs { gap: 10px; }
:host([narrow]) .card.light.compact { padding-top: 8px; padding-bottom: 8px; gap: 6px; }
:host([narrow]) .card.light.compact .ic { width: 44px; height: 44px; }
:host([narrow]) .pairs .more { width: 22px; height: 40px; }
:host([narrow]) .lgrid .room:not(.guard):not(.inline) { flex-direction: row; align-items: center; }
:host([narrow]) .lgrid .room:not(.guard):not(.inline) .row { flex: 1; min-width: 0; flex-direction: row; align-items: center; gap: 10px; }
:host([narrow]) .lgrid .room:not(.guard):not(.inline) .levels { flex: none; width: 132px; }
:host([narrow]) .lgrid .room.quick .levels { width: 132px; }
:host([narrow]) .lgrid .room.quick .lvl { width: 100%; font-size: 15px; }
:host([narrow]) .lgrid .room.quick .lvl { font-size: 13px; }
:host(:not([full])[narrow]) .page.lights { min-height: var(--hb-avail); }
:host([narrow]) .lgrid .room.guard { grid-column: span 3; padding: 10px; gap: 8px; }
:host([narrow]) .lgrid .ic.sm { width: 40px; height: 40px; }
:host([narrow]) .lgrid .words b { font-size: 16px; }
:host([narrow]) .lgrid .words i { font-size: 13px; }
:host([narrow]) .lgrid .more { width: 18px; height: 40px; }
:host([narrow]) .lvl { height: 40px; border-radius: 12px; font-size: 15px; }
:host([narrow]) .dots { display: flex; flex-wrap: nowrap; justify-content: space-between; gap: 4px; }
:host([narrow]) .dot { width: auto; gap: 4px; }
:host([narrow]) .dot .sw { width: 36px; height: 36px; }
:host([narrow]) .dot i { font-size: 11px; }
:host([narrow]) .label { font-size: 11px; margin-top: 2px; }
:host([narrow]) .sub { font-size: 14px; }
:host([narrow]) .sl { height: 44px; border-radius: 14px; }
:host([narrow]) .sl .fill { border-radius: 14px 0 0 14px; }
:host([narrow]) .sl .knob { top: 8px; bottom: 8px; width: 6px; margin-left: -3px; }
:host([narrow]) .sl.bri .knob, :host([narrow]) .sl.num .knob { margin-left: -12px; }
:host([narrow]) .sl .val { font-size: 14px; left: 12px; }
:host([narrow]) .sw { width: 34px; height: 34px; border-width: 2px; }
:host([narrow]) .sw.wide { height: 40px; font-size: 14px; border-radius: 14px; }
:host([narrow]) .swatches { gap: 8px; }
:host([narrow]) .btns { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
:host([narrow]) .chipbtn { min-height: 46px; font-size: 14px; border-radius: 14px; padding: 8px 12px; gap: 8px; }
:host([narrow]) .chipbtn ha-icon { --mdc-icon-size: 20px !important; }
:host([narrow]) .scenes { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
:host([narrow]) .scene { min-height: 64px; border-radius: 16px; padding: 10px 12px; font-size: 15px; gap: 8px; }
:host([narrow]) .scene ha-icon { --mdc-icon-size: 24px !important; }
:host([narrow]) .thermo { flex-direction: column; align-items: stretch; gap: 12px; }
:host([narrow]) .now { min-width: 0; }
:host([narrow]) .huge { font-size: 52px; letter-spacing: -2px; }
:host([narrow]) .status { font-size: 15px; }
:host([narrow]) .setters { gap: 8px; }
:host([narrow]) .setter { justify-content: space-between; }
:host([narrow]) .round { width: 52px; height: 52px; font-size: 30px; }
:host([narrow]) .setv { width: 100px; }
:host([narrow]) .setv i { font-size: 11px; }
:host([narrow]) .setv b { font-size: 34px; }
:host([narrow]) .mode { font-size: 14px; padding: 12px 0; }
:host([narrow]) .modes { gap: 6px; }
:host([narrow]) .hist { padding-left: 34px; height: 140px; }
:host([narrow]) .hist svg, :host([narrow]) .hist .range { height: 100px; }
:host([narrow]) .hist .range { font-size: 13px; }
:host([narrow]) .hours span { font-size: 12px; top: 8px; }
:host([narrow]) .door { padding: 14px; gap: 12px; flex-wrap: wrap; }
:host([narrow]) .door .doorstate { font-size: 20px; white-space: normal; }
:host([narrow]) .door .pill { padding: 10px 14px; }
:host([narrow]) .doors { gap: 10px; }
:host([narrow]) .doors .card.door { padding: 10px; gap: 8px; }
:host([narrow]) .card.roomcam { padding: 0; }
:host([narrow]) .roomcam .camname { top: 10px; left: 10px; font-size: 15px; padding: 4px 11px; }
:host([narrow]) .camtools { gap: 10px; }
:host([narrow]) .modecard { padding: 10px 12px 12px; gap: 8px; } :host([narrow]) .modecard .mlabel { font-size: 12px; }
:host([narrow]) .modeseg button { padding: 8px 2px 6px; } :host([narrow]) .modeseg button span { font-size: 13px; }
:host([narrow]) .roomcam .camreload { top: 10px; right: 10px; }
:host([narrow]) .campane { min-height: 110px; border-radius: 14px; }
:host([narrow]) .doorrow .pill { min-width: 90px; }
:host(:not([full])[narrow]) .page.garage { height: var(--hb-avail); min-height: 0; }
:host([narrow]) .ic.dooric { display: none; }
:host([narrow]) .door .doorstate { font-size: 16px; }
:host([narrow]) .cam { border-radius: 14px; }
:host([narrow]) .bulb { width: 46px; height: 46px; }
:host([narrow]) .bulb ha-icon { --mdc-icon-size: 24px !important; }
:host([narrow]) .quiet { font-size: 13px; padding: 2px 4px; }
:host([narrow]) .switch.small { width: 48px; height: 28px; border-radius: 14px; }
:host([narrow]) .switch.small span { top: 3px; left: 3px; width: 22px; height: 22px; border-radius: 11px; }
:host([narrow]) .switch.small.on span { left: 23px; }
:host([narrow]) .warn { font-size: 15px; padding: 10px 12px; border-radius: 12px; }
:host([narrow]) .sheet { padding: 22px 18px 28px; gap: 10px; }
:host([narrow]) .sheet b { font-size: 21px; }
:host([narrow]) .sheet i { font-size: 15px; }
:host([narrow]) .big2 { padding: 16px 0; font-size: 17px; border-radius: 16px; }
@keyframes fade { from { opacity: 0; } }
`;

  if (!customElements.get("homeboard-wall")) customElements.define("homeboard-wall", HomeBoardWall);
  window.customCards = window.customCards || [];
  if (!window.customCards.some(function (c) { return c.type === "homeboard-wall"; }))
    window.customCards.push({ type: "homeboard-wall", name: "Home Board wall", description: "The Kildow wall panel in the Home Board look (v" + VERSION + ")" });
})();
