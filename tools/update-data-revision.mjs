import { execFileSync } from "node:child_process";
import fs from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { serializeManifest, syncBatchManifest } from "../src/qa-manifest.js";
import { loadSongs } from "./load-songs.mjs";

// Sau khi commit songs.js (bản xuất từ Hạt Giống), ghi mã commit đó vào cả 3 chỗ mà `npm run check`
// đối chiếu: data-revision.js, qa/text-qa-policy.json (chỉ thay chuỗi mã) và qa/batches.json
// (thay mã và đồng bộ danh sách đợt với songs.js: bài ẩn rút ra, bài mới vào đợt của bài đứng trước).
// Đọc và tính hết rồi mới ghi, để lỗi giữa chừng không để lại file ghi dở.
const root = new URL("../", import.meta.url);
const r = String(process.argv[2] || execFileSync("git", ["rev-list", "-1", "HEAD", "--", "songs.js"], { cwd: root, encoding: "utf8" })).trim();
if (!/^[0-9a-f]{40}$/.test(r)) throw new Error("Không tìm thấy revision Git hợp lệ.");

const mau = /("datasetRevision"\s*:\s*")[0-9a-f]{40}(")/;
const policyUrl = new URL("qa/text-qa-policy.json", root);
const policy = await fs.readFile(policyUrl, "utf8");
if (!mau.test(policy)) throw new Error("Không tìm thấy datasetRevision trong qa/text-qa-policy.json.");
const batchesUrl = new URL("qa/batches.json", root);
const manifest = JSON.parse(await fs.readFile(batchesUrl, "utf8"));
const songs = await loadSongs(fileURLToPath(new URL("songs.js", root)));
const batches = serializeManifest(syncBatchManifest(manifest, songs, r));

await fs.writeFile(new URL("data-revision.js", root), `window.HOPAM_DATA_REVISION = ${JSON.stringify(r)};\n`);
await fs.writeFile(policyUrl, policy.replace(mau, `$1${r}$2`));
await fs.writeFile(batchesUrl, batches);
console.log(r);
