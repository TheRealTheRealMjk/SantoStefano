// PROTOTYPE - NOT FOR PRODUCTION
// Question: Muoversi e colpire resta fluido e divertente in LAN, anche su PC aziendali?
// Date: 2026-12-25
// Every tuning value lives here. Browser and server both read this file.
window.CONFIG = {
  seed: 1,
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },
  // Movement (metres, seconds)
  run_speed: { value: 9, min: 5, max: 16, step: 0.25 },
  ground_accel: { value: 11, min: 2, max: 25, step: 0.5 },
  air_accel: { value: 2.2, min: 0, max: 8, step: 0.1 },
  friction: { value: 6.5, min: 1, max: 15, step: 0.25 },
  gravity: { value: 21, min: 8, max: 40, step: 0.5 },
  jump_speed: { value: 7.6, min: 4, max: 14, step: 0.1 },
  belt_speed: { value: 4, min: 0, max: 10, step: 0.25 },
  pad_flip: { value: 6, min: 2, max: 20, step: 1 }, // seconds between two pad directions
  // Grandine: rapid fire
  grandine_damage: { value: 6, min: 1, max: 30, step: 1 },
  grandine_delay: { value: 0.1, min: 0.05, max: 0.5, step: 0.01 },
  grandine_spread: { value: 0.022, min: 0, max: 0.1, step: 0.002 },
  grandine_ammo: { value: 100, min: 10, max: 300, step: 10 },
  // Maglio: thrown explosive parcels, in a shallow arc
  maglio_damage: { value: 90, min: 10, max: 200, step: 5 },
  maglio_delay: { value: 0.8, min: 0.2, max: 2, step: 0.05 },
  maglio_speed: { value: 30, min: 10, max: 60, step: 1 },
  maglio_drop: { value: 5, min: 0, max: 20, step: 0.5 },
  maglio_radius: { value: 4.2, min: 1, max: 8, step: 0.1 },
  maglio_push: { value: 13, min: 0, max: 30, step: 0.5 },
  maglio_ammo: { value: 10, min: 1, max: 50, step: 1 },
  // Ago: slow precision beam
  ago_damage: { value: 75, min: 10, max: 150, step: 5 },
  ago_delay: { value: 1.4, min: 0.4, max: 3, step: 0.05 },
  ago_ammo: { value: 8, min: 1, max: 50, step: 1 },
  self_damage: { value: 0.45, min: 0, max: 1, step: 0.05 },
  // Items (seconds to come back)
  armor_absorb: { value: 0.6, min: 0, max: 1, step: 0.05 },
  health_respawn: { value: 15, min: 3, max: 60, step: 1 },
  armor_respawn: { value: 22, min: 3, max: 90, step: 1 },
  weapon_respawn: { value: 8, min: 2, max: 60, step: 1 },
  power_respawn: { value: 50, min: 10, max: 180, step: 5 },
  power_time: { value: 15, min: 3, max: 40, step: 1 },
  // Match
  score_limit: { value: 25, min: 3, max: 100, step: 1 },
  time_limit: { value: 600, min: 60, max: 1800, step: 30 },
  respawn_delay: { value: 2, min: 0.5, max: 8, step: 0.25 },
  spawn_shield: { value: 1.2, min: 0, max: 5, step: 0.1 },
  // Prendi Bubu: carry the other team's Bubu to your own base
  bubu_limit: { value: 3, min: 1, max: 10, step: 1 },            // points to win
  bubu_carry_speed: { value: 0.85, min: 0.4, max: 1, step: 0.05 }, // running with Bubu on your back
  bubu_respawn: { value: 5, min: 0.5, max: 12, step: 0.5 },      // longer than in the free-for-all: a won fight opens a way
  bubu_return: { value: 20, min: 3, max: 60, step: 1 },          // seconds before a dropped Bubu walks home
  results_time: { value: 12, min: 4, max: 30, step: 1 },
  // Bots: [facile, normale, cattivo]
  bot_reaction: { value: [0.75, 0.42, 0.22] },
  bot_error: { value: [0.13, 0.065, 0.028] }, // radians
  bot_turn: { value: [3.5, 6, 10] },          // radians per second
  // Network
  view_delay: { value: 0.1, min: 0.03, max: 0.3, step: 0.01 }, // other players are drawn this far in the past
};
