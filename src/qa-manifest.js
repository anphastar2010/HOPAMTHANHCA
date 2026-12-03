// Đồng bộ qa/batches.json với songs.js khi dữ liệu đến từ Hạt Giống: bài ẩn rút khỏi đợt,
// bài mới hoặc bài hiện lại vào đợt của bài đứng ngay trước nó trong songs.js. Giữ id đợt,
// thứ tự và tập calibration (bỏ bài không còn). Thứ tự bài đã đổi thì báo lỗi để chia lại bằng tay.
export function syncBatchManifest(manifest, songs, datasetRevision) {
  const ids = songs.map(song => song.id);
  const batchOf = new Map();
  manifest.batches.forEach((batch, index) => batch.songIds.forEach(id => batchOf.set(id, index)));

  const groups = manifest.batches.map(() => []);
  let current = 0;
  for (const id of ids) {
    if (batchOf.has(id)) {
      const index = batchOf.get(id);
      if (index < current) {
        throw new Error(`Thứ tự bài trong songs.js đã đổi (bài ${id} lùi về đợt ${manifest.batches[index].id}); cần chia lại qa/batches.json bằng tay.`);
      }
      current = index;
    }
    groups[current].push(id);
  }

  let next = 1;
  const batches = [];
  manifest.batches.forEach((batch, index) => {
    const songIds = groups[index];
    if (!songIds.length) return;
    batches.push({ id: batch.id, positions: { start: next, end: next + songIds.length - 1 }, songIds });
    next += songIds.length;
  });

  const position = new Map(ids.map((id, index) => [id, index + 1]));
  const calibrationIds = manifest.calibration.songIds.filter(id => position.has(id));
  return {
    ...manifest,
    datasetRevision,
    calibration: { ...manifest.calibration, positions: calibrationIds.map(id => position.get(id)), songIds: calibrationIds },
    batches
  };
}

export function serializeManifest(manifest) {
  return `${JSON.stringify(manifest, null, 2)}\n`;
}
