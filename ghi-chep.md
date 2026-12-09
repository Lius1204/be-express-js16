# ghi-chep.md — bt-node-express-core (SET 2026 · UDT)

**Học viên:** Lý Tuấn Kiệt (Lius) · **Bài:** Express core — đọc và debug code Express · **Ngày làm:** 09/12/2026
**Môi trường:** Node 24.21.0 · npm 11.19.0 · Express 5.3.0 · MongoDB local `127.0.0.1:27017` · `DB_NAME=express-kiet` (`.env` không commit)

---

## 1. Bài 1 — Bảng 5 bug

Chạy `node kiem-tra.js` lần đầu được **PASS 9, FAIL 9**. Mỗi bug sửa đúng 1 dòng, mỗi bug 1 commit.

| Bước FAIL (lần đầu) | Em đoán (viết trước khi tra) | Dừng ở file:dòng | Sửa ở file:dòng | Cũ -> mới |
|---|---|---|---|---|
| 2 — `GET /products/count` trả 404 "Không có product này" | Câu 404 này là của `getById`, nghĩa là `/count` bị route `/:id` bắt trước. Express chọn route khớp **đầu tiên** theo thứ tự đăng ký | `server/controllers/product-controller.js:48` (`getById` trả 404) | `server/routes/product-routes.js:8-9` | `router.get('/:id')` rồi `router.get('/count')` → `router.get('/count')` rồi `router.get('/:id')` |
| 7, 8, 12, 13, 14 — POST/PATCH trả 400 "Body phải là một object", "change phải là số nguyên" | 6 bước cùng sai một kiểu = `req.body` là `undefined`, tức chưa ai parse JSON. Tuần trước `parseJsonBody` làm việc đó, giờ là `express.json()` — nhưng nó được `app.use` **sau** router nên chưa chạy | `server/controllers/product-controller.js:55` (`const body = req.body;` → `bodyError(body)` trả lỗi) | `server/app.js:12-15` | `app.use(express.json())` nằm sau 3 dòng `app.use('/products' ...)` → chuyển lên **trước** cả 3 router |
| 9 — body JSON hỏng trả 400 nhưng body là **trang HTML** (sau khi sửa bug 2) | Terminal in `SyntaxError ... type: 'entity.parse.failed'`, stack trace không có file nào trong `server/` ⇒ lỗi rơi vào handler mặc định của Express. `error-handler.js` đã có nhánh xử lý `entity.parse.failed`, vậy hàm đó chưa được gọi ⇒ Express không nhận ra nó là error middleware | Terminal server (không dừng ở `error-handler.js:6`) | `server/middlewares/error-handler.js:5` | `function errorHandler(err, req, res)` → `function errorHandler(err, req, res, next)` (đủ **4 tham số** mới là error middleware) |
| 10 — DELETE không token: đúng 401 nhưng **Bút bi vẫn bị xoá**, terminal in `ERR_HTTP_HEADERS_SENT` | Response 401 đã gửi mà code vẫn chạy tiếp ⇒ `require-token.js` không `return`, để `next()` chạy tiếp vào controller `remove` | `server/middlewares/require-token.js:6` → chạy tiếp tới `server/controllers/product-controller.js:104` (`remove`) | `server/middlewares/require-token.js:6` | `res.status(401).json({...})` → `return res.status(401).json({...})` |
| 15 — `GET /orders/<id 201>` có token trả 404 "Không tìm thấy route" | Câu đó là của `notFound`, tức không route nào khớp. Bước 16 (không token) vẫn 401 ⇒ request **đã vào** router `/orders`. Router này mount ở `/orders` (`app.js:13`), nên path đầy đủ đang là `/orders/orders/:id` | `server/middlewares/error-handler.js:2` (`notFound`) | `server/routes/order-routes.js:10` | `router.get('/orders/:id', ...)` → `router.get('/:id', ...)` |

**Nhật ký chạy `kiem-tra.js`** (`evidence/` có log từng lần):

| Lần | Việc đã làm | Kết quả |
|---|---|---|
| 01 | bản gốc | PASS 9, FAIL 9 |
| 02 | bug 1 — `/count` trước `/:id` | PASS 10, FAIL 8 |
| 03 | bug 2 — `express.json()` trước router | PASS 15, FAIL 3 |
| 04 | bug 3 — error middleware 4 tham số | PASS 16, FAIL 2 |
| 05 | bug 4 — `return` sau 401 | PASS 17, FAIL 1 |
| 06 | bug 5 — `/:id` trong order router | **PASS 18, FAIL 0** |
| 07 | `node so-sanh.js` (3000 vs 3001) | **Giống 16, khác 0** |

---

## 2. Bài 2 — Trả lời câu hỏi + việc đã làm

### 2.1 Morgan
**Việc:** thay `app.use(logRequest)` bằng `app.use(morgan('dev'))` trong `server/app.js`, xoá `server/middlewares/log-request.js`. Log thật: `GET /products 200 4.996 ms - 876`.

1. **Format `dev` in ra gì mà `logRequest` không in?** Thêm **status code** (200/404/400), **thời gian xử lý** (ms) và **kích thước body** (byte, `- 876`). `logRequest` chỉ in `method + url`, và in **lúc request vừa tới** nên không thể biết status.
2. **Morgan in lúc request tới hay lúc response gửi xong? Vì sao biết status?** Mặc định in **lúc response kết thúc**: morgan gắn listener vào sự kiện `finish` của `res`, khi đó mới đọc được `res.statusCode`, header `Content-Length` và thời gian từ lúc nhận request (`response-time`). Muốn in ngay lúc request tới thì dùng option `immediate: true` (khi đó không có status).

### 2.2 Multer
**Việc:** `middlewares/upload-image.js` (diskStorage + `limits.fileSize = 1MB` + `fileFilter`), `POST /products/:id/image` = `requireToken → uploadImage → controller`; `product-repository.setImage()` ghi `imageUrl`; controller trả 200 kèm product, product không có thì `fs.promises.unlink(req.file.path)` rồi 404; error middleware map `MulterError` và lỗi `fileFilter` thành **400 JSON**.

1. **Body gửi file có phải JSON không? Vì sao `express.json()` không đọc được?** Không. Trình duyệt gửi `multipart/form-data`: mỗi field là một "part" có header riêng, ngăn cách bằng `boundary`. `express.json()` chỉ parse khi `Content-Type` là `application/json` và đọc cả body như một chuỗi JSON, nên nó bỏ qua request multipart ⇒ `req.body` undefined. Multer đọc từng part: part file → `req.file`, part text → `req.body`.
2. **Multer báo lỗi bằng cách nào? Lỗi đi tới đâu?** Hai kiểu: (a) vi phạm `limits` → ném `MulterError` với `err.code` như `LIMIT_FILE_SIZE`; (b) `fileFilter` gọi `cb(err)` → lỗi tự tạo. Cả hai được Multer chuyển bằng `next(err)` nên rơi vào **error middleware cuối `app.js`**, chỗ em map thành 400 JSON (`Ảnh tối đa 1MB`, `Chỉ nhận ảnh png, jpg, gif, webp`).
3. **Multer lưu file xong controller mới biết product có hay không — file xử lý thế nào?** Multer chạy **trước** controller nên file đã nằm trên đĩa. Controller gọi `productRepository.setImage()`; trả `null` (product không tồn tại/đã xoá mềm) thì `fs.promises.unlink(req.file.path)` xoá đúng file vừa lưu rồi trả 404 — nhờ vậy `server/uploads/` không bị rác. Tên file do `filename()` sinh: `${Date.now()}-${random}${ext}`.

### 2.3 express.static
**Việc:** `app.use('/uploads', express.static(path.join(__dirname, 'uploads')))` trong `server/app.js`, đặt trước `notFound`, không cần token.

1. **Gắn ở `/uploads` thì `GET /uploads/a.png` tìm file nào trên đĩa?** Express bỏ tiền tố `/uploads` khỏi URL rồi nối phần còn lại vào root đã khai báo: `server/uploads/a.png` (`__dirname` của `app.js` là `server/`).
2. **Response trả ảnh có Content-Type gì, dựa vào đâu?** `image/png` với `.png`. `express.static` (thư viện `send` + `mime-types`) chọn Content-Type theo **đuôi file trên đĩa**, không theo header lúc upload. Vì thế `filename()` của Multer **phải giữ đuôi** (`.png`), nếu không sẽ ra `application/octet-stream`.

### 2.4 CORS
**Việc:** `app.use(cors({ origin: ['http://localhost:5173'] }))` đặt trước mọi router trong `server/app.js`.

1. **`kiem-tra.js` gọi API không bị chặn. Vậy khi FE gọi sang origin khác, ai chặn?** **Trình duyệt** chặn (Same-Origin Policy), không phải server. Server chỉ trả header `Access-Control-Allow-Origin`; browser đọc header đó rồi quyết định có cho JS đọc response hay không. `fetch` từ Node (kiem-tra.js) không có SOP nên không bao giờ bị chặn.
2. **`OPTIONS` (preflight) là gì, khi nào gửi?** Là request "hỏi trước" browser tự gửi khi request thật là **non-simple**: method khác GET/HEAD/POST, hoặc có header không thuộc danh sách an toàn (`Authorization`, `Content-Type: application/json`…). Browser hỏi server có cho phép method/header đó không, server trả 204 + `Allow-Methods`/`Allow-Headers`, rồi browser mới gửi request thật. Vì vậy middleware CORS phải đặt **trước** router (router không có route OPTIONS nào).
3. **Option `origin` dạng chuỗi vs dạng mảng khác nhau thế nào?** Em test thật (`origin: 'http://localhost:5173'` vs `origin: ['http://localhost:5173']`, request từ `:4000`):
   - chuỗi → `200, ACAO=http://localhost:5173` (vẫn set header, chỉ là giá trị không khớp origin của trang nên browser chặn),
   - mảng → `200, ACAO=null` (không set header nào).
   Đề yêu cầu "origin khác **không nhận** header `Access-Control-Allow-Origin`" nên phải dùng **mảng**.

---

## 3. Kết quả cuối

```
node kiem-tra.js       -> PASS 18, FAIL 0
node so-sanh.js        -> Giống 16, khác 0
node kiem-tra-btvn.js  -> PASS 9, FAIL 0
```

`server/uploads/` rỗng sau khi chạy (script tự xoá ảnh nó upload); `.env` và `uploads/` nằm trong `.gitignore`.

---

## 4. AI giúp chỗ nào

- Dùng trợ lý AI để **chạy** `kiem-tra.js` sau từng lần sửa, đọc `status + body` và stack trace ở terminal server, rồi khoanh vùng file:dòng — phần lớn thời gian là dò chứ không phải viết code.
- AI gợi ý thứ tự sửa bug và viết khung `upload-image.js`; phần giải thích trong bảng trên em đọc lại doc Express/Multer/cors và tự chạy lại từng lệnh để kiểm chứng (log trong `evidence/`).
- Từng bug em vẫn tự mở file, đặt breakpoint và xem `req.params`, `req.body`, `req.file` trước khi sửa.
