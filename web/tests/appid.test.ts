import test from "node:test";
import assert from "node:assert/strict";
import { isValidAppId, parseAppId } from "../lib/appid.ts";

test("tautan Play Store utuh diubah menjadi application ID", () => {
  assert.equal(parseAppId("https://play.google.com/store/apps/details?id=com.kai.kaiticketing&hl=id"), "com.kai.kaiticketing");
  assert.equal(parseAppId("https://play.google.com/store/apps/details?hl=id&id=app.bpjs.mobile"), "app.bpjs.mobile");
  assert.equal(parseAppId("  com.bpjstku "), "com.bpjstku");
});

test("application ID harus berbentuk nama paket", () => {
  assert.equal(isValidAppId("com.Info_BMKG"), true);
  assert.equal(isValidAppId("bukan id"), false);
  assert.equal(isValidAppId("bpjstku"), false);
  assert.equal(isValidAppId("com.x;rm -rf"), false);
});
