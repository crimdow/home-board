/// <reference path="../pb_data/types.d.ts" />
// Recipe book (and Binder): let recipes carry other files besides photos and PDFs,
// e.g. a Word document, a text file, or an iPhone HEIC photo.
const TYPES = ["application/pdf", "image/jpeg", "image/png", "image/gif", "image/webp", "image/heic", "image/heif",
  "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "text/plain", "application/rtf", "text/rtf"];
migrate((app) => {
  const c = app.findCollectionByNameOrId("binder_files");
  c.fields.getByName("file").mimeTypes = TYPES;
  app.save(c);
}, (app) => {
  const c = app.findCollectionByNameOrId("binder_files");
  c.fields.getByName("file").mimeTypes = ["application/pdf", "image/jpeg", "image/png", "image/gif", "image/webp"];
  app.save(c);
});
