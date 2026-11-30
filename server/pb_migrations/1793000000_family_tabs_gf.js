/// <reference path="../pb_data/types.d.ts" />
// Recipe book:
//  - recipes.gf: gluten-free (shows a GF mark and the built-in Gluten-free tab).
//  - Family tabs: a household's tab list (app_settings key "recipe_tabs") can mark tabs as shared with the family.
//    Family households may now read each other's "recipe_tabs" row (only tab names, colours and that mark),
//    and viewers may read their own household's, so they see the real tab colours.
migrate((app) => {
  const recipes = app.findCollectionByNameOrId("recipes");
  recipes.fields.add(new BoolField({ name: "gf" }));
  app.save(recipes);

  const s = app.findCollectionByNameOrId("app_settings");
  const MINE = "household = @request.auth.household && @request.auth.household != ''";
  const EDITOR = "@request.auth.role = 'editor'";
  const MEMBER = "(@request.auth.role = 'editor' || @request.auth.role = 'viewer')";
  const read = "(" + MINE + " && " + EDITOR + ") || (key = 'recipe_tabs' && " + MEMBER + " && @request.auth.household != '' && (" +
    "household = @request.auth.household || @request.auth.household.family = true))";
  s.listRule = read; s.viewRule = read;
  app.save(s);
}, (app) => {
  const recipes = app.findCollectionByNameOrId("recipes");
  recipes.fields.removeByName("gf");
  app.save(recipes);
  const s = app.findCollectionByNameOrId("app_settings");
  const read = "household = @request.auth.household && @request.auth.household != '' && @request.auth.role = 'editor'";
  s.listRule = read; s.viewRule = read;
  app.save(s);
});
