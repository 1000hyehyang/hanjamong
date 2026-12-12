import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { checkPublicAssets } from "../scripts/check-public-assets";

test("공개 폴더 하위의 환경 설정과 서명 파일, 개인 키를 차단한다", (t) => {
  const root = mkdtempSync(join(tmpdir(), "hanjamong-public-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const nested = join(root, "assets");
  mkdirSync(nested);
  writeFileSync(join(nested, "license.txt"), "SIL Open Font License");
  assert.doesNotThrow(() => checkPublicAssets(root));

  for (const [name, content] of [
    [".env.production", ""],
    ["release.jks", ""],
    ["AuthKey_Test.p8", ""],
    ["google-services.json", "{}"],
    ["config.json", JSON.stringify({ private_key: "test" })],
    ["unexpected.txt", ["-----BEGIN", "PRIVATE KEY-----"].join(" ")],
  ]) {
    const path = join(nested, name);
    writeFileSync(path, content);
    assert.throws(() => checkPublicAssets(root), /private/i);
    unlinkSync(path);
  }
});
