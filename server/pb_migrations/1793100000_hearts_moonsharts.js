/// <reference path="../pb_data/types.d.ts" />
// Hearts: remember "moonsharts" (a player took 25 points in one hand, a failed moon shot).
// Each finished game now stores { playerName: count } in hearts_games.moonsharts.
// Games saved before this have no moonsharts data (per-hand scores were never stored).
migrate((app) => {
  let c = null;
  try { c = app.findCollectionByNameOrId("hearts_games"); } catch (e) { return; }   // hearts not set up on this server
  if (!c.fields.getByName("moonsharts")) {
    c.fields.add(new JSONField({ name: "moonsharts", maxSize: 2000000 }));
    app.save(c);
  }
}, (app) => {
  try {
    const c = app.findCollectionByNameOrId("hearts_games");
    c.fields.removeByName("moonsharts");
    app.save(c);
  } catch (e) {}
});
