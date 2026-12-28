/**
 * Local Mock Home Assistant Backend for Skylight Family Quest Preview.
 * Mirrors the entities, scripts, and todo logic of packages/family_game.yaml.
 */

const STORAGE_KEY = "skylight_quest_preview_v3";

const DEFAULT_CHORES = [
  "Make bed (5)",
  "Empty dishwasher (10)",
  "Feed the dog (5)",
  "Take out trash (10)",
  "Homework done (10)",
  "Tidy room (10)",
  "Help with dinner (15)",
  "Laundry folded (10)",
];

const DEFAULT_REWARDS = [
  "30 min screen time (50)",
  "Pick dinner (75)",
  "Stay up 30 min late (100)",
  "Movie night pick (60)",
  "Treat from the store (80)",
  "Skip a chore (40)",
];

const BOSSES = ["Sock Goblin", "Dust Bunny King", "Laundry Golem", "Crumb Kraken"];
export const WEATHER_STATES = ["partlycloudy", "sunny", "rainy", "lightning-rainy", "snowy", "fog", "windy", "cloudy"];
export const SKY_PHASES = { day: 35, dusk: -1, night: -30 }; // sun elevation

// [calendar, title, start hour, length in hours]; no start hour = all day
const EVENTS = [
  ["liesel", "Piano lesson", 9, 1],
  ["mom", "Team meeting", 11, 1],
  ["henry", "Dentist", 15.5, 0.5],
  ["alvin", "Soccer practice", 16.5, 1.5],
  ["laurel", "Soccer practice", 16.5, 1.5],
  ["family", "Dinner at Grandma's", 18.5, 2],
  ["birthdays", "Grandma's birthday"],
];

function todaysEvents(calendar) {
  const at = (h) => {
    const d = new Date();
    d.setHours(Math.floor(h), Math.round((h % 1) * 60), 0, 0);
    return d.toISOString();
  };
  return EVENTS.filter(([c]) => c === calendar).map(([, summary, start, len]) =>
    start === undefined
      ? { summary, start: at(0).slice(0, 10), end: at(24).slice(0, 10) }
      : { summary, start: at(start), end: at(start + len) }
  );
}

function createInitialState() {
  return {
    settings: {
      game_todo_points: 5,
      game_home_unlock_streak: 7,
      game_player: "Henry",
      game_chore: DEFAULT_CHORES[1],
      game_reward: DEFAULT_REWARDS[0],
      family_panel: "Quest",
      game_castle_bonus: 10,
      game_boss: BOSSES[0],
      game_boss_hp: 400,
      game_boss_defeated: false,
      game_bosses_defeated: 2,
      game_boss_reward: "Pizza & movie night",
      weather: WEATHER_STATES[0],
      sky: "day",
    },
    players: {
      mom: {
        name: "Mom",
        points: 80,
        lifetime: 320,
        week: 45,
        streak: 14,
        best_streak: 14,
        active_today: true,
        owned: "c_rog,h_flw,g_spr,p_pny,d_rug,d_tbl,d_tap,d_lmp,d_cat",
        equipped: "c=c_rog;h=h_flw;g=g_spr;p=p_pny",
        room: "d_rug@48:82,d_tbl@65:76,d_tap@33:34,d_lmp@50:18,d_cat@41:80;lantern=1",
        todos: [
          { uid: "m1", summary: "Plan week's dinners", status: "completed" },
          { uid: "m2", summary: "Water porch plants", status: "completed" },
          { uid: "m3", summary: "Sort mail & bills", status: "needs_action" },
          { uid: "m4", summary: "Pack sports gear", status: "needs_action" },
        ],
      },
      dad: {
        name: "Dad",
        points: 55,
        lifetime: 210,
        week: 30,
        streak: 6,
        best_streak: 6,
        active_today: true,
        owned: "c_knt,g_brm",
        equipped: "c=c_knt;h=;g=g_brm;p=",
        room: "",
        todos: [
          { uid: "d1", summary: "Take out recycling", status: "completed" },
          { uid: "d2", summary: "Wipe kitchen counters", status: "needs_action" },
          { uid: "d3", summary: "Check tire pressure", status: "needs_action" },
          { uid: "d4", summary: "Walk the dog", status: "needs_action" },
        ],
      },
      henry: {
        name: "Henry",
        points: 115,
        lifetime: 245,
        week: 70,
        streak: 8,
        best_streak: 8,
        active_today: true,
        owned: "c_knt,h_hlm,g_spg,p_tgr,d_rug,d_bed,d_frp,d_plt",
        equipped: "c=c_knt;h=h_hlm;g=g_spg;p=p_tgr",
        room: "d_rug@48:82,d_frp@50:54,d_bed@31:68,d_plt@14:64",
        todos: [
          { uid: "h1", summary: "Make bed before school", status: "completed" },
          { uid: "h2", summary: "Feed the dog", status: "completed" },
          { uid: "h3", summary: "Math homework", status: "completed" },
          { uid: "h4", summary: "Empty dishwasher", status: "needs_action" },
          { uid: "h5", summary: "Pick up lego corner", status: "needs_action" },
        ],
      },
      liesel: {
        name: "Liesel",
        points: 65,
        lifetime: 165,
        week: 55,
        streak: 4,
        best_streak: 4,
        active_today: true,
        owned: "c_wiz,h_wiz,g_spn,p_slm",
        equipped: "c=c_wiz;h=h_wiz;g=g_spn;p=p_slm",
        room: "",
        todos: [
          { uid: "l1", summary: "Practice piano 20m", status: "completed" },
          { uid: "l2", summary: "Make bed", status: "completed" },
          { uid: "l3", summary: "Reading log", status: "completed" },
          { uid: "l4", summary: "Put away laundry", status: "completed" },
          { uid: "l5", summary: "Set dinner table", status: "needs_action" },
        ],
      },
      alvin: {
        name: "Alvin",
        points: 35,
        lifetime: 95,
        week: 25,
        streak: 3,
        best_streak: 5,
        active_today: true,
        owned: "h_sun,p_drg",
        equipped: "c=c_vil;h=h_sun;g=;p=p_drg",
        room: "",
        todos: [
          { uid: "a1", summary: "Brush teeth & hair", status: "completed" },
          { uid: "a2", summary: "Put shoes on rack", status: "needs_action" },
          { uid: "a3", summary: "Pack backpack", status: "needs_action" },
        ],
      },
      laurel: {
        name: "Laurel",
        points: 95,
        lifetime: 290,
        week: 65,
        castle_today: true,
        streak: 9,
        best_streak: 9,
        active_today: true,
        owned: "c_drg,h_flw,g_lnt,p_tgr,d_rug,d_cat",
        equipped: "c=c_drg;h=h_flw;g=g_lnt;p=p_tgr",
        room: "d_rug@48:82,d_cat@41:80",
        todos: [
          { uid: "la1", summary: "Tidy bookshelf", status: "completed" },
          { uid: "la2", summary: "Feed bunny", status: "completed" },
          { uid: "la3", summary: "Sweep porch", status: "completed" },
          { uid: "la4", summary: "Hang up coat", status: "completed" },
        ],
      },
      peter: {
        name: "Peter",
        points: 25,
        lifetime: 45,
        week: 10,
        streak: 1,
        best_streak: 2,
        active_today: false,
        owned: "g_brm",
        equipped: "c=c_vil;h=;g=g_brm;p=",
        room: "",
        todos: [
          { uid: "p1", summary: "Put toys in bin", status: "needs_action" },
          { uid: "p2", summary: "Hang bath towel", status: "needs_action" },
          { uid: "p3", summary: "Put dishes in sink", status: "needs_action" },
        ],
      },
    },
  };
}

export class MockHassServer {
  constructor(onUpdate) {
    this.onUpdate = onUpdate;
    this.state = this._load();
    this._rev = 1;
  }

  _load() {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get("reset") === "1") localStorage.removeItem(STORAGE_KEY);
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_e) {}
    return createInitialState();
  }

  _save() {
    this._rev++;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (_e) {}
    if (this.onUpdate) this.onUpdate(this.buildHass());
  }

  reset() {
    this.state = createInitialState();
    this._save();
  }

  _parseCost(label) {
    const m = String(label || "").match(/\((\d+)\)\s*$/);
    return m ? parseInt(m[1], 10) : 0;
  }

  buildHass() {
    const states = {};
    const now = new Date().toISOString();

    states["input_number.game_todo_points"] = { state: String(this.state.settings.game_todo_points), attributes: {} };
    states["input_number.game_home_unlock_streak"] = { state: String(this.state.settings.game_home_unlock_streak), attributes: {} };
    states["input_select.game_player"] = {
      state: this.state.settings.game_player,
      attributes: { options: ["Mom", "Dad", "Henry", "Liesel", "Alvin", "Laurel", "Peter"] },
    };
    states["input_select.game_chore"] = {
      state: this.state.settings.game_chore,
      attributes: { options: DEFAULT_CHORES },
    };
    states["input_select.game_reward"] = {
      state: this.state.settings.game_reward,
      attributes: { options: DEFAULT_REWARDS },
    };
    states["input_select.family_panel"] = {
      state: this.state.settings.family_panel,
      attributes: { options: ["To-Do", "Quest", "Meals & Shopping"] },
    };

    const set = this.state.settings;
    states["input_number.game_castle_bonus"] = { state: String(set.game_castle_bonus), attributes: {} };
    states["input_select.game_boss"] = { state: set.game_boss, attributes: { options: BOSSES } };
    states["input_number.game_boss_hp"] = { state: String(set.game_boss_hp), attributes: {} };
    states["input_boolean.game_boss_defeated"] = { state: set.game_boss_defeated ? "on" : "off", attributes: {} };
    states["input_number.game_bosses_defeated"] = { state: String(set.game_bosses_defeated), attributes: {} };
    states["input_text.game_boss_reward"] = { state: set.game_boss_reward, attributes: {} };
    states["weather.home"] = { state: set.weather, attributes: { temperature: set.weather === "snowy" ? 29 : 54 } };
    states["sun.sun"] = { state: set.sky === "day" ? "above_horizon" : "below_horizon", attributes: { elevation: SKY_PHASES[set.sky] } };
    for (const cal of [...Object.keys(this.state.players), "family", "birthdays", "holidays"]) {
      states[`calendar.${cal}`] = { state: "off", last_updated: "preview", attributes: {} };
    }

    for (const [key, p] of Object.entries(this.state.players)) {
      const done = p.todos.filter((t) => t.status === "completed").length;
      const pending = p.todos.length - done;
      states[`input_number.${key}_points`] = { state: String(p.points), attributes: {} };
      states[`input_number.${key}_lifetime`] = { state: String(p.lifetime), attributes: {} };
      states[`input_number.${key}_week`] = { state: String(p.week), attributes: {} };
      states[`input_boolean.${key}_castle_today`] = { state: p.castle_today ? "on" : "off", attributes: {} };
      states[`input_number.${key}_streak`] = { state: String(p.streak), attributes: {} };
      states[`input_number.${key}_best_streak`] = { state: String(p.best_streak), attributes: {} };
      states[`input_number.${key}_todo_done`] = { state: String(done), attributes: {} };
      states[`input_boolean.${key}_active_today`] = { state: p.active_today ? "on" : "off", attributes: {} };
      // Like the package: 42 items per helper
      const ownedIds = p.owned.split(",").filter(Boolean);
      ["owned", "owned_2", "owned_3", "owned_4"].forEach((f, i) => {
        states[`input_text.${key}_${f}`] = { state: ownedIds.slice(i * 42, i * 42 + 42).join(","), attributes: {} };
      });
      states[`input_text.${key}_equipped`] = { state: p.equipped, attributes: {} };
      states[`input_text.${key}_room`] = { state: p.room, attributes: {} };
      states[`todo.${key}`] = { state: String(pending), last_changed: `${this._rev}:${done}`, attributes: {} };
    }

    return {
      states,
      callWS: async (msg) => {
        if (msg?.type === "call_service" && msg.domain === "todo" && msg.service === "get_items") {
          const eid = msg.service_data?.entity_id;
          const key = String(eid || "").replace(/^todo\./, "");
          const p = this.state.players[key];
          return {
            response: {
              [eid]: { items: p ? p.todos.map((t) => ({ ...t })) : [] },
            },
          };
        }
        if (msg?.type === "call_service" && msg.domain === "calendar" && msg.service === "get_events") {
          const ids = msg.service_data?.entity_id || [];
          return {
            response: Object.fromEntries(ids.map((id) => [id, { events: todaysEvents(id.replace("calendar.", "")) }])),
          };
        }
        return {};
      },
      callService: async (domain, service, data = {}) => {
        this._handleService(domain, service, data);
      },
    };
  }

  // Mirrors script.game_award: stars, lifetime, this week, and the boss check
  _award(p, pts) {
    p.points = Math.max(0, p.points + pts);
    p.lifetime = Math.max(0, p.lifetime + pts);
    p.week = Math.max(0, p.week + pts);
    if (pts > 0) p.active_today = true;
    const set = this.state.settings;
    if (!set.game_boss_defeated && this._weekTotal() >= set.game_boss_hp) {
      set.game_boss_defeated = true;
      set.game_bosses_defeated += 1;
    }
  }

  _weekTotal() {
    return Object.values(this.state.players).reduce((sum, p) => sum + p.week, 0);
  }

  // Mirrors script.game_new_week
  newWeek() {
    const set = this.state.settings;
    const total = this._weekTotal();
    if (total > 0) set.game_boss_hp = Math.max(50, Math.floor(total * 0.09) * 10);
    for (const p of Object.values(this.state.players)) p.week = 0;
    set.game_boss = BOSSES[(BOSSES.indexOf(set.game_boss) + 1) % BOSSES.length];
    set.game_boss_defeated = false;
    this._save();
  }

  // Preview toolbar: step through the weather and time of day
  cycle(setting) {
    const options = setting === "weather" ? WEATHER_STATES : Object.keys(SKY_PHASES);
    const set = this.state.settings;
    set[setting] = options[(options.indexOf(set[setting]) + 1) % options.length];
    this._save();
  }

  _handleService(domain, service, data) {
    if (domain === "input_select" && service === "select_option") {
      const key = String(data.entity_id || "").replace("input_select.", "");
      if (key in this.state.settings) {
        this.state.settings[key] = data.option;
        this._save();
      }
      return;
    }

    if (domain === "todo" && service === "update_item") {
      const key = String(data.entity_id || "").replace("todo.", "");
      const p = this.state.players[key];
      if (!p) return;
      const item = p.todos.find((t) => t.uid === data.item || t.summary === data.item);
      if (!item || item.status === data.status) return;
      item.status = data.status;
      const pts = this.state.settings.game_todo_points;
      this._award(p, data.status === "completed" ? pts : -pts);
      if (data.status === "completed" && !p.castle_today && p.todos.every((t) => t.status === "completed")) {
        p.castle_today = true;
        this._award(p, this.state.settings.game_castle_bonus);
      }
      this._save();
      return;
    }

    if (domain !== "script") return;

    const pKey = String(data.player || this.state.settings.game_player).trim().toLowerCase();
    const p = this.state.players[pKey];
    if (!p && service !== "game_new_day_clear_completed") return;

    if (service === "game_award_selected") {
      const label = data.chore_label || this.state.settings.game_chore;
      const pts = this._parseCost(label);
      if (pts > 0) {
        this._award(p, pts);
        this._save();
      }
    } else if (service === "game_redeem_selected") {
      const label = data.reward_label || this.state.settings.game_reward;
      const cost = this._parseCost(label);
      if (cost > 0 && p.points >= cost) {
        p.points -= cost;
        this._save();
      }
    } else if (service === "game_buy_item") {
      const cost = Number(data.cost || 0);
      const iid = String(data.item_id || "");
      const owned = p.owned ? p.owned.split(",").filter(Boolean) : [];
      if (iid && !owned.includes(iid) && p.points >= cost) {
        p.points -= cost;
        owned.push(iid);
        p.owned = owned.join(",");
        if (/^[chgpkwqt]_/.test(iid)) {
          this._setEquipSlot(p, iid[0], iid);
        }
        this._save();
      }
    } else if (service === "game_equip_item") {
      this._setEquipSlot(p, data.slot, data.item_id || "");
      this._save();
    } else if (service === "game_save_room") {
      if (p.best_streak >= this.state.settings.game_home_unlock_streak) {
        p.room = String(data.layout || "").slice(0, 255);
        this._save();
      }
    } else if (service === "game_new_day_clear_completed") {
      for (const pl of Object.values(this.state.players)) {
        pl.todos.forEach((t) => (t.status = "needs_action"));
      }
      this._save();
    }
  }

  _setEquipSlot(p, slot, iid) {
    const map = { c: "c_vil", h: "", g: "", p: "", b: "", k: "", w: "", q: "", t: "", s: "" };
    for (const part of (p.equipped || "").split(";")) {
      const [k, v] = part.split("=");
      if (k in map && v) map[k] = v;
    }
    if (slot in map) map[slot] = iid;
    if (!map.c) map.c = "c_vil";
    p.equipped = Object.entries(map).map(([k, v]) => `${k}=${v}`).join(";");
  }
}
