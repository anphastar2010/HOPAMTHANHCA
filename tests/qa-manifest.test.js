import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { serializeManifest, syncBatchManifest } from "../src/qa-manifest.js";
import { loadSongs } from "../tools/load-songs.mjs";

const REV = "f".repeat(40);
const manifest = {
  version: 1,
  datasetRevision: "0".repeat(40),
  calibration: { positions: [2, 5], songIds: [2, 5] },
  batches: [
    { id: "01", positions: { start: 1, end: 3 }, songIds: [1, 2, 3] },
    { id: "02", positions: { start: 4, end: 5 }, songIds: [4, 5] },
    { id: "03", positions: { start: 6, end: 6 }, songIds: [6] }
  ]
};
const songs = ids => ids.map(id => ({ id }));

describe("đồng bộ qa/batches.json với songs.js (dữ liệu từ Hạt Giống)", () => {
  it("dữ liệu không đổi thì file giống hệt từng byte, chỉ đổi khi revision đổi", async () => {
    const source = fs.readFileSync("qa/batches.json", "utf8");
    const real = JSON.parse(source);
    const all = await loadSongs("songs.js");
    expect(serializeManifest(syncBatchManifest(real, all, real.datasetRevision))).toBe(source);
    expect(syncBatchManifest(real, all, REV).datasetRevision).toBe(REV);
  });

  it("bài ẩn rút khỏi đợt; đợt rỗng bị bỏ; calibration bỏ bài không còn", () => {
    const out = syncBatchManifest(manifest, songs([1, 3, 4, 5]), REV);
    expect(out.batches).toEqual([
      { id: "01", positions: { start: 1, end: 2 }, songIds: [1, 3] },
      { id: "02", positions: { start: 3, end: 4 }, songIds: [4, 5] }
    ]);
    expect(out.calibration).toEqual({ positions: [4], songIds: [5] });
    expect(out.datasetRevision).toBe(REV);
  });

  it("bài mới cuối danh sách vào đợt cuối; bài hiện lại giữa danh sách vào đợt của bài đứng trước", () => {
    const out = syncBatchManifest(manifest, songs([1, 2, 3, 4, 9, 5, 6, 10]), REV);
    expect(out.batches.map(batch => batch.songIds)).toEqual([[1, 2, 3], [4, 9, 5], [6, 10]]);
    expect(out.batches.map(batch => batch.positions)).toEqual([
      { start: 1, end: 3 }, { start: 4, end: 6 }, { start: 7, end: 8 }
    ]);
    expect(out.calibration.positions).toEqual([2, 6]);
  });

  it("bài mới đứng đầu vào đợt đầu", () => {
    expect(syncBatchManifest(manifest, songs([7, 1, 2, 3, 4, 5, 6]), REV).batches[0].songIds).toEqual([7, 1, 2, 3]);
  });

  it("thứ tự bài đổi thì báo lỗi để chia lại bằng tay", () => {
    expect(() => syncBatchManifest(manifest, songs([4, 1, 2, 3, 5, 6]), REV)).toThrow(/chia lại/);
  });
});
