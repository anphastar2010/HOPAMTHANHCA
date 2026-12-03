# Hợp Âm Thờ Phượng

Ứng dụng web tĩnh để tra cứu lời và hợp âm bài hát thờ phượng. Website chạy trên GitHub Pages, không cần máy chủ.

## Nguồn dữ liệu: Hạt Giống

Từ tháng 12/2026, dữ liệu bài hát được soạn trong app **Hạt Giống** (trang
`/thanh-ca/soan`: sửa, thêm bài, nhập MusicXML, lịch sử, quay về bản cũ).
`songs.js` ở repo này chỉ còn là **bản xuất** cho trang công khai. Không sửa bài
bằng Studio hay sửa tay `songs.js` nữa: lần xuất sau từ Hạt Giống sẽ ghi đè.

Cập nhật trang công khai:

1. Trong Hạt Giống, mở `/thanh-ca/soan`, kéo xuống khung **Cập nhật trang
   hopamthanhca**. Nếu khung báo bài có ngoặc hợp âm hỏng thì sửa các bài đó
   trước. Bấm **Tải songs.js**. File không có các bài đang ẩn.
2. Thay file `songs.js` của repo này bằng file vừa tải, rồi commit:

   ```bash
   git add songs.js
   git commit -m "Cập nhật songs.js từ Hạt Giống"
   ```

3. Ghi mã commit vừa rồi vào `data-revision.js`, `qa/batches.json` và
   `qa/text-qa-policy.json` (một lệnh làm cả 3), rồi kiểm tra:

   ```bash
   npm run update:data-revision
   npm run check
   ```

   Lệnh này cũng xếp lại `qa/batches.json` theo `songs.js` mới: bài ẩn được bỏ
   khỏi lô, bài mới vào lô của bài đứng trước nó. Nếu lệnh báo "cần chia lại
   qa/batches.json bằng tay" thì thứ tự bài đã bị đảo: dừng lại, đừng push.
   Nếu `npm run check` báo nhóm hiệu chuẩn (`calibration`) rỗng thì cả 8 bài
   hiệu chuẩn đã bị ẩn: chọn vài bài khác ghi vào `qa/batches.json` bằng tay.

4. `npm run check` qua thì ghi một dòng vào `docs/PROJECT_LOG.md`, commit lần
   hai và push:

   ```bash
   git add data-revision.js qa/batches.json qa/text-qa-policy.json docs/PROJECT_LOG.md
   git commit -m "Cập nhật data-revision sau khi nhận songs.js từ Hạt Giống"
   git push
   ```

5. Mở trang công khai trên điện thoại, tìm một bài vừa sửa.

## Các trang

- `index.html`: trang tra cứu dành cho người dùng.
- `songs.js`: thư viện bài hát đang được website sử dụng (bản xuất từ Hạt Giống).
- `studio.html`: **đã ngưng** từ 12/2026, giữ lại để tra cứu.
- `editor.html`: công cụ cũ, giữ lại để dự phòng.

## Quy trình cũ bằng Studio (đã ngưng)

Các mục dưới đây (Studio, MusicXML, dán từ Hợp Âm Chuẩn) mô tả cách làm trước
khi chuyển sang Hạt Giống, giữ lại để tra cứu.

1. Mở `studio.html` cùng thư mục với `songs.js`.
2. Dùng danh sách bên trái để tìm bài có sẵn, rồi sửa tên, tác giả, tông, audio, Sheet PDF, lời hoặc hợp âm.
3. Hợp âm luôn đặt trong ngoặc vuông: `[C]`, `[Am7]`, `[G/B]`.
4. Kiểm tra preview, bấm **Lưu vào thư viện tạm**, rồi **Xuất songs.js**.
5. Thay file `songs.js` của repository bằng file vừa xuất và kiểm tra lại trên điện thoại lẫn máy tính.

Studio không ghi trực tiếp vào GitHub; xuất file là bước chủ động để tránh mất dữ liệu.

## Kiểm tra trước khi sửa dữ liệu

Các công cụ phát triển chạy bằng Node.js và không được đưa vào website GitHub
Pages. Cài dependency một lần bằng `npm install`, sau đó chạy:

```bash
npm run validate:songs
npm test
npm run check
```

Có thể kiểm tra một changeset cộng tác mà không ghi vào thư viện chính:

```bash
npm run review:changeset -- changeset-123.json
npm run review:changeset -- changeset-123.json --out candidate-songs.js
```

Lệnh review luôn tạo diff dữ liệu và đánh dấu thao tác xóa, đổi tên, thay đổi
nội dung lớn hoặc làm mất metadata. Tùy chọn `--out` chỉ được ghi sang file
candidate riêng; công cụ từ chối ghi đè trực tiếp `songs.js`.
Nếu `baseCommit` đã cũ, công cụ vẫn in báo cáo nhưng từ chối tạo candidate.
Chỉ sau khi review rủi ro ghi đè, có thể chủ động thêm `--allow-stale-base`.

`validate:songs` chỉ đọc và báo cáo; lệnh này không tự sửa `songs.js`. Lỗi cấu
trúc chắc chắn làm lệnh thất bại, còn vấn đề biên tập hiện được báo dưới dạng
cảnh báo hoặc thông tin để người quản lý rà thủ công.

Trạng thái kỹ thuật, quyết định và bước tiếp theo được duy trì trong
`docs/PROJECT_LOG.md` để các phiên làm việc sau có thể tiếp tục mà không khảo
sát lại toàn bộ repository.

## Nhập từ MuseScore MusicXML

MuseScore Studio xuất MusicXML 4.0 phù hợp với Studio.

1. Trong MuseScore chọn **File → Export → MusicXML**.
2. Chọn bản **không nén** `.musicxml` hoặc `.xml`.
3. Trong Studio, chọn file ở khu vực **Nhập MusicXML**.
4. Studio đọc title, composer, key, các dòng lyric và chord symbol (`harmony`). Rà lại lời/hợp âm trước khi lưu.

Nếu score có nhiều lyric line (như verse 1/2/3), Studio gộp chúng thành các đoạn đánh số để bạn chỉnh tiếp.

## Nhập nội dung đã sao chép từ Hợp Âm Chuẩn

Chỉ dùng nội dung khi bạn có quyền/phạm vi sử dụng phù hợp.

1. Trên trang bài hát, bôi đen **chỉ phần lời và hợp âm**: từ câu hát đầu tiên đến câu hát cuối; không lấy menu, bình luận, quảng cáo hay danh sách hợp âm cuối trang.
2. Sao chép và dán vào khu **Nhập bằng nội dung đã sao chép** của Studio.
3. Dán URL nguồn vào ô kế bên để Studio lưu `sourceUrl` và `importedAt` lúc bạn lưu bài.
4. Điền/rà tên bài, tác giả và tông; sửa lại ngắt dòng, lời và hợp âm nếu cần.
5. Lưu tạm rồi xuất `songs.js`. Website của bạn sau đó chỉ dùng bản dữ liệu cục bộ, không gọi lại trang nguồn.

## Thiết kế và kỹ thuật đã áp dụng

- Font Be Vietnam Pro cho lời, JetBrains Mono cho hợp âm.
- Hợp âm được render thành phần tử riêng để dễ đọc, đổi tông và không chèn HTML từ dữ liệu bài hát.
- Card và điều khiển hỗ trợ bàn phím/focus rõ ràng.
- MusicXML parser ưu tiên cấu trúc MuseScore mẫu: `work-title`, `creator[type=composer]`, `key/fifths`, `harmony`, `lyric`.

## Hướng tiếp theo: ảnh/PDF sheet nhạc

Có thể hỗ trợ ảnh chụp sheet, nhưng nên thực hiện theo hai tầng:

1. OCR để lấy tiêu đề, lời và chord symbol; người dùng luôn cần rà/sửa kết quả.
2. Optical Music Recognition (OMR) để đọc nốt và khuông nhạc — khó hơn nhiều, đặc biệt với ảnh nghiêng/mờ hoặc bố cục nhiều bè.

Phiên bản đầu nên chỉ hỗ trợ ảnh rõ nét có lời/hợp âm in sẵn, xuất thành bản nháp trong Studio. Không nên tự động coi kết quả là chính xác hay dùng ảnh mờ làm nguồn duy nhất.

## Checklist trước khi commit

- Phục vụ repository qua HTTP (ví dụ `python3 -m http.server 4173`); không dùng
  `file://` để kiểm tra ES modules.
- Mở `index.html`, tìm và chọn một bài.
- Kiểm tra đổi tông, cỡ chữ, audio/Sheet khi có.
- Mở `studio.html`, nạp `songs.js`, sửa một bài thử và export.
- Kiểm tra cú pháp `songs.js` và dữ liệu tiếng Việt.
- Mở `tests/browser-smoke.html` qua cùng HTTP server; trang phải báo `PASS`.
