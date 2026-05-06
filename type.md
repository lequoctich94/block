# Kế hoạch: Admin tự thêm / sửa / xóa loại bài (type)

## Trạng thái trong repo (đã code xong)

Đã triển khai bảng **`post_kinds`**, API admin + public, trang **`/[locale]/admin/post-kinds`**, route động **`/[locale]/[kind]/...`**, seed + file migration **`migrations/0001_large_stark_industries.sql`**. Chạy **`npm run db:generate`** không cần lại nếu Nam đã có file migration; áp DB bằng **`npm run db:migrate`** hoặc **`npm run db:push`** (tuỳ workflow), rồi seed nếu cần.

---

## Vấn đề là gì?

Hiện giờ trong code và database chỉ có đúng hai loại: **science** và **fiction**. Muốn có loại thứ ba (ví dụ `blog`) là phải sửa code và database thủ công.

**Mục tiêu:** vào trang admin, bấm là **tạo loại mới**, **đổi tên**, hoặc **ẩn / xóa** loại — không cần mỗi lần có loại mới lại sửa enum trong Postgres.

---

## Muốn “thêm” thì đang có hai ý khác nhau — đừng lẫn

| Nam muốn thêm… | Có phải sửa database / code loại `science`·`fiction` không? | Làm gì (dễ hiểu) |
|----------------|-------------------------------------------------------------|-------------------|
| **Thêm danh mục mới** | **Không** đụng code | **Admin → Content → Categories** → chọn **type** trong dropdown (danh sách lấy từ các **loại đang bật** trong `post_kinds`). |
| **Thêm loại nội dung mới** (`/vi/blog/…`) | Đã có trong admin | **Admin → Kinds** (`/admin/post-kinds`): thêm slug + nhãn + bật chapter/độ khó nếu cần. Sau đó tạo danh mục + bài cho đúng slug đó. |

---

## Trong database sau khi migrate, dữ liệu nằm ở đâu?

- Bảng **`post_kinds`**: mỗi dòng là một **slug** URL (vd. `science`, `fiction`, `blog`) + nhãn + cờ chapter/độ khó.
- Cột **`posts.type`** và **`categories.type`** là `varchar`, **khóa ngoại** tới **`post_kinds.slug`**.
- Sau migration, enum cũ **`post_type`** được **DROP** (đã chuyển sang bảng loại).

---

## Ý tưởng một câu

Thay vì “chỉ được hai giá trị cứng trong database”, ta lưu các loại trong **một bảng riêng** (ví dụ gọi là `post_kinds`). Mỗi bài và mỗi danh mục sẽ **trỏ tới một dòng trong bảng đó** (thường là theo `slug`, ví dụ `science`, `fiction`, `blog`).

- **slug** = đoạn trong URL, kiểu `/vi/blog/...` hoặc `/vi/science/...`
- **Science** vẫn là một dòng; **fiction** là một dòng; loại mới cũng chỉ là **thêm một dòng**.

---

## Hai chế độ hiển thị / soạn thảo (đơn giản hóa)

Mỗi loại trong bảng có thể bật/tắt:

| Ý nghĩa | Giải thích ngắn |
|--------|------------------|
| **Có nhiều chương** (như truyện) | Giống fiction bây giờ: một bài có nhiều chapter. Đọc từ một cột kiểu “có hỗ trợ chapter hay không”, không còn phải nhìn chữ `fiction` trong code. |
| **Có mức độ khó** (như bài science) | Hiện field độ khó khi soạn bài. Cũng là một cột bật/tắt trên loại đó. |

Như vậy: không còn logic “nếu là science thì…” / “nếu là fiction thì…” suốt project; mà “nếu loại này bật chapter thì…”.

---

## Việc phải làm (theo thứ tự)

Làm **từ trong ra ngoài**: database trước, rồi API, rồi giao diện admin, cuối cùng là trang khách xem và menu.

### Bước 1 — Database

- [x] Tạo **bảng loại bài** (`post_kinds`): slug, tên hiển thị (vi/en), có chapter hay không, có độ khó hay không, thứ tự hiển thị, v.v.
- [x] Chèn sẵn **2 dòng** tương ứng science và fiction (fiction bật chapter, science bật độ khó — giống hành vi hiện tại).
- [x] Đổi cột `type` của bảng **posts** và **categories** để **trỏ vào bảng loại** (thường cùng khóa là `slug`).
- [x] Viết file **migration** (chuyển dữ liệu cũ sang cấu trúc mới, không làm mất bài cũ).
- [x] Cập nhật **seed** (`seed.ts`) cho môi trường dev.

### Bước 2 — API cho admin (thêm / sửa / xóa loại)

- [x] Một API **lấy danh sách loại** và **tạo loại mới** (POST).
- [x] Một API **sửa** (PUT) và **xóa hoặc chỉ ẩn** loại (DELETE + PUT `isActive`).
- [x] Quy tắc: **không được xóa hẳn** loại đang có bài hoặc danh mục đang dùng — trả 409.

### Bước 3 — Sửa API cũ (bài viết, danh mục, tìm kiếm, redirect)

- [x] API **danh mục** và **bài viết**: chấp nhận slug loại **active** trong `post_kinds`.
- [x] API **chapter** (`/api/fiction/...`): kiểm tra **`supports_chapters`** qua join `post_kinds`.
- [x] API **tìm kiếm**, **danh sách bài**, **redirect slug**: dùng slug loại động.

### Bước 4 — Trang admin (màn CRUD loại)

- [x] Trang **Admin → Kinds** (`/admin/post-kinds`).
- [x] Danh sách + form **thêm / sửa / xóa** (có cancel).
- [x] **Categories** + **form bài viết**: dropdown / nút “new” lấy theo loại **động**.

### Bước 5 — Trang cho khách (URL và menu)

- [x] Đường dẫn **`/[locale]/[kind]/...`** (đã xóa thư mục `science/` và `fiction/` tĩnh).
- [x] **Middleware**: segment loại động (trừ **admin**, **search**, **about** — xem `RESERVED_KIND_SLUGS` trong `src/lib/post-kind-rules.ts`).
- [x] **Header / trang chủ / search**: lấy danh sách loại từ **`/api/post-kinds`** hoặc DB server-side.

### Bước 6 — Dọn code

- [x] Logic bài viết / chapter theo **supportsChapters / supportsDifficulty**, không còn chỉ so sánh `'fiction'`.

### Bước 7 — Kiểm tra nhanh (Nam tự tick sau khi chạy tay)

- [ ] Tạo một loại mới, gán danh mục và bài, mở đúng URL.
- [ ] Loại có chapter: thêm chapter được như truyện cũ.
- [ ] Thử xóa loại đang có dữ liệu: app phải chặn hoặc chỉ cho “ẩn”.

---

## Lưu ý (ngắn)

- **Đổi cấu trúc URL** có thể ảnh hưởng link cũ; nên dùng bảng **redirect slug** sẵn có để chuyển hướng 301/308 nếu cần.
- **Migration trên Postgres** khi bỏ enum cũ cần làm đúng thứ tự (tránh lỗi “cột vẫn đang dùng enum”).

---

## Tóm tắt một dòng

**Tạo bảng loại → nối posts/categories vào bảng đó → API + trang admin CRUD → sửa route và menu cho khách → dọn chỗ còn hardcode.**

Các bước 1–6 đã tick `[x]` theo code hiện tại. **Bước 7** để Nam kiểm tra trên máy sau khi **`db:migrate`** / **`db:push`**.

### Dashboard admin (UI)

- [x] Trang `/admin` chỉnh lại theo hướng blog khoa học: nền trắng/trung tính, typography rõ, không neon/terminal.
- [x] Tiêu đề admin không còn kiểu `> /admin/...` hay `locale vi`: dùng mô tả đọc được (Publication kinds, Taxonomy, Posts, Sign in, v.v.).
- [x] Trang khách (/vi …): bỏ `> /science`, `/search`, breadcrumbs kiểu shell; About / chi tiết bài / chương / search dùng tiêu đề đọc được + `messages/*` (`search`, `about`, `postDetail`, …).
- [x] Khi locale `vi`: menu (Tìm kiếm, Giới thiệu, Quản trị), thẻ bài (phút / độ khó), dashboard đăng nhập + danh sách bài và header admin dùng bản dịch `vi.json` thay vì chữ Anh cứng.