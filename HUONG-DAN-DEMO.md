# KỊCH BẢN DEMO — Express core (`bt-node-express-core`)

> Dành cho Lius (SET 2026 · UDT). Thời lượng mục tiêu **12–15 phút**. Toàn bộ lệnh dưới đây là PowerShell (terminal mặc định của VS Code trên Windows) trừ khi ghi rõ `bash`.

---

## 0. Chuẩn bị — làm 10 phút trước khi vào demo

**Mở 4 terminal (VS Code: Ctrl+Shift+` rồi bấm dấu +):**

| Terminal | Đứng ở | Chạy gì |
|---|---|---|
| T1 | `D:\Git\be-express-js16` | MongoDB (chỉ khi chưa có) |
| T2 | `D:\Git\be-express-js16` | `node server/server.js` — server Express, port 3000 |
| T3 | `D:\Git\be-express-js16` | nơi chạy `kiem-tra.js`, `so-sanh.js`, `kiem-tra-btvn.js` |
| T4 | `D:\Git\be-express-js16` | `$env:PORT=3001; node node-thuan/server.js` — server Node thuần, port 3001 |

**Checklist 6 bước:**

1. `node -v` ≥ 20.19 (máy hiện tại 24.21.0). `npm install` đã chạy → có `node_modules`.
2. Có file `.env` **cạnh** `package.json`:
   ```
   MONGO_URL=mongodb://127.0.0.1:27017
   DB_NAME=express-kiet
   ```
3. MongoDB sống: `netstat -ano | findstr :27017` → có dòng `LISTENING` là được.
   Nếu không có: `npm run db` (lần đầu tải mongod ~540MB), đợi tới khi in `MongoDB đang chạy`.
4. Port 3000/3001 trống: `netstat -ano | findstr "3000 3001"` → **không** có gì.
5. `git status` phải **sạch** và **không** có `.env` trong danh sách.
6. Tạo ảnh demo: `node tools/make-demo-png.js` → sinh `anh-demo.png` (77 byte).
   Mở sẵn tab browser `http://localhost:3000/products`.

**Sự cố hay gặp:** PowerShell không có `curl` thật (nó là alias của `Invoke-WebRequest`) ⇒ **luôn gõ `curl.exe`**.

---

## 1. Mở đầu 60 giây — nói gì

Vẽ/chiếu sơ đồ này rồi nói:

```
request
  -> middleware app-level      app.use(...)            (morgan, cors, express.json)
  -> router                    app.use('/products', productRoutes)
       -> middleware route-level (requireToken, uploadImage)
       -> controller          đọc req -> gửi res
            -> repository -> MongoDB
  <- response (status, header, body)
không route nào khớp      -> notFound   (404 JSON)
throw / next(err)         -> error middleware (err, req, res, next)   (cuối cùng)
```

**3 câu chốt (học thuộc):**

1. Express **không đổi HTTP**. Nó chỉ thay phần em tự viết tuần trước: `router.js`, `parseJsonBody`, `sendJson`, vòng lặp chạy middleware.
2. Mọi thứ chạy **theo thứ tự đăng ký, từ trên xuống**. Mỗi middleware làm đúng 1 trong 3 việc: `next()` đi tiếp, trả response rồi dừng, hoặc `next(err)`.
3. Lỗi đi tới **error middleware đặt cuối cùng**; Express 5 tự bắt lỗi trong hàm `async`, client nhận 500 thay vì server sập.

Câu nối sang phần demo: *"Bản gốc thầy phát có 5 bug, chạy `kiem-tra.js` ra PASS 9 FAIL 9. Em chứng minh lại rồi sửa từng bug, mỗi bug 1 commit."*

---

## 2. Chặng A (2') — Chứng minh bản gốc hỏng 9 bước

Ở **T3**:

```powershell
git checkout 02613ae -- server     # lấy lại server/ của commit "ban goc"
```

⚠️ Sang **T2**: `Ctrl+C` rồi `node server/server.js` — code cũ chỉ có hiệu lực khi khởi động lại server.

Rồi ở **T3**:

```powershell
node kiem-tra.js                   # -> PASS 9, FAIL 9
git checkout HEAD -- server        # trả lại bản đã sửa
git reset -q                       # bỏ file log-request.js vừa được stage
git clean -fdq server              # xoá file chỉ có ở bản gốc
git status                         # phải sạch
```

Ở **T2**: `Ctrl+C` rồi `node server/server.js` lần nữa (nạp lại bản đã sửa).

Kết quả đúng:

```
PASS 9, FAIL 9.
```

Nói: *"9 FAIL nhưng chỉ 5 bug — vì 6 bước (7, 8, 12, 13, 14) chung một nguyên nhân là `req.body`."*

⚠️ Nhớ khởi động lại server ở **T2** sau mỗi lần đổi file, không thì các lệnh sau vẫn chạy code cũ.

---

## 3. Chặng B (3') — 18/18 và giải thích 5 bug

Ở **T2** bật server, ở **T3**:

```powershell
node kiem-tra.js        # -> PASS 18, FAIL 0
git log --oneline       # 9 commit, đọc từ dưới lên
```

Rồi mở từng commit để chỉ đúng 1 dòng sửa:

```powershell
git show 31112c7 -- server/routes/product-routes.js   # bug 1
git show 039f871 -- server/app.js                     # bug 2
git show 86743b3 -- server/middlewares/error-handler.js  # bug 3
git show ba5f6c0 -- server/middlewares/require-token.js  # bug 4
git show 84968ab -- server/routes/order-routes.js        # bug 5
```

**Câu chốt cho từng bug (nói 1 câu, đừng đọc code):**

| Bug | Triệu chứng | Nói gì |
|---|---|---|
| 1 | `GET /products/count` → 404 "Không có product này" | Express chọn route khớp **đầu tiên**: `/:id` đứng trước `/count` nên `count` bị coi là id. Đảo thứ tự 2 dòng. |
| 2 | POST/PATCH → 400 "Body phải là một object" | `express.json()` đăng ký **sau** router nên chưa kịp parse, `req.body` là `undefined`. Chuyển 1 dòng lên trước cả 3 router → 5 bước hết FAIL cùng lúc. |
| 3 | body JSON hỏng → trả trang HTML thay vì JSON | Express chỉ coi là error middleware khi hàm có **đủ 4 tham số**. Thêm `next` vào chữ ký là được gọi. |
| 4 | 401 rồi mà dữ liệu vẫn bị xoá, terminal in `ERR_HTTP_HEADERS_SENT` | Thiếu `return` sau khi gửi 401 ⇒ chạy tiếp `next()` vào controller. Thêm `return`. |
| 5 | `GET /orders/<id>` → 404 "Không tìm thấy route" | Router đã mount ở `/orders`, path phải là `/:id`, không phải `/orders/:id` (nếu không thành `/orders/orders/:id`). |

---

## 4. Chặng C (2') — `so-sanh.js` 16/16

Ở **T4**:

```powershell
$env:PORT=3001; node node-thuan/server.js
```

Ở **T3** (đã chạy `kiem-tra.js` ít nhất 1 lần để có dữ liệu mẫu):

```powershell
node so-sanh.js       # -> Giống 16, khác 0
```

Nói: *"Cùng 16 request gửi vào 2 server: Express trả status và body giống hệt bản Node thuần. Chứng minh câu 1: Express chỉ thay code, không thay HTTP."*

---

## 5. Chặng D (1') — Morgan

Nhìn **T2** sau khi chạy checker:

```
POST /products 201 6.771 ms - 92
GET /uploads/1796814457614-256463336.png 200 1.900 ms - 77
```

Nói: *"`logRequest` cũ chỉ in method + url, lúc request vừa tới. Morgan format `dev` in thêm **status**, **thời gian**, **kích thước body** — vì nó in lúc response `finish`, khi đó mới biết status."*

---

## 6. Chặng E (4') — Multer + express.static (phần ấn tượng nhất)

Ở **T3**:

```powershell
# 1. Upload ảnh thật, có token, field tên là image
curl.exe -X POST "http://localhost:3000/products/000000000000000000000003/image" -H "Authorization: Bearer demo-token" -F "image=@anh-demo.png"

# 2. Lấy imageUrl trong kết quả rồi mở trên browser:
#    http://localhost:3000/uploads/<tên file>.png   -> thấy ảnh 2x2 (xanh/đỏ), không cần token
```

Kỳ vọng bước 1:

```json
{"_id":"000000000000000000000003","name":"Bìa hồ sơ","price":8000,"stock":30,"imageUrl":"/uploads/1796814457549-55459106.png"}
```

Bốn ca lỗi (chạy liền, mỗi ca 1 dòng):

```powershell
# 3. Không token -> 401
curl.exe -s -o NUL -w "status=%{http_code}`n" -X POST "http://localhost:3000/products/000000000000000000000003/image" -F "image=@anh-demo.png"

# 4. File .txt -> 400 {"message":"Chỉ nhận ảnh png, jpg, gif, webp"}
"day khong phai anh" > ghi-chu.txt
curl.exe -X POST "http://localhost:3000/products/000000000000000000000003/image" -H "Authorization: Bearer demo-token" -F "image=@ghi-chu.txt"
del ghi-chu.txt

# 5. Ảnh 2MB -> 400 {"message":"Ảnh tối đa 1MB"}
fsutil file createnew anh-to.bin 2097152
curl.exe -X POST "http://localhost:3000/products/000000000000000000000003/image" -H "Authorization: Bearer demo-token" -F "image=@anh-to.bin;type=image/png"
del anh-to.bin

# 6. Product không tồn tại -> 404 và KHÔNG để lại file rác
curl.exe -s -o NUL -w "status=%{http_code}`n" -X POST "http://localhost:3000/products/000000000000000000000099/image" -H "Authorization: Bearer demo-token" -F "image=@anh-demo.png"
dir server\uploads      # chỉ còn ảnh của bước 1
```

**Câu chốt:**
- *Multipart không phải JSON nên `express.json()` bỏ qua; Multer đọc từng part, file vào `req.file`.*
- *Multer lưu file **trước** khi controller biết product có tồn tại hay không ⇒ 404 thì controller `fs.promises.unlink(req.file.path)`.*
- *Tên file do em sinh và **giữ đuôi** `.png` — `express.static` chọn Content-Type theo đuôi file, mất đuôi là `application/octet-stream`.*

---

## 7. Chặng F (2') — CORS

Ở **T3**:

```powershell
# 7. Origin được phép -> có Access-Control-Allow-Origin: http://localhost:5173
curl.exe -s -D - -o NUL -H "Origin: http://localhost:5173" http://localhost:3000/products

# 8. Origin lạ -> KHÔNG có header đó (vẫn 200)
curl.exe -s -D - -o NUL -H "Origin: http://localhost:4000" http://localhost:3000/products

# 9. Preflight -> 204 + Allow-Methods + Allow-Headers
curl.exe -s -D - -o NUL -X OPTIONS http://localhost:3000/products -H "Origin: http://localhost:5173" -H "Access-Control-Request-Method: POST" -H "Access-Control-Request-Headers: authorization,content-type"
```

Nói: *"`kiem-tra.js` gọi bằng Node nên không bị chặn — **browser** mới là chỗ chặn. Server chỉ trả header; origin không nằm trong danh sách thì không có header nào. Preflight `OPTIONS` là browser tự hỏi trước khi gửi `POST` có `Authorization`."*

**Tuỳ chọn ăn điểm (nếu thầy thích xem browser):**

```powershell
# T3: mở 2 static server cho 2 origin khác nhau
cd demo-cors
python -m http.server 5173        # terminal khác: http://localhost:5173/index.html  -> gọi được
python -m http.server 4000        # terminal khác: http://localhost:4000/index.html  -> bị chặn
```

Bấm nút trên trang ở cổng 5173 → hiện danh sách product. Mở cổng 4000 → DevTools Console báo lỗi CORS, trang hiện "Bị chặn".

---

## 8. Chặng G (1') — Bài 2 đủ 9/9

```powershell
node kiem-tra-btvn.js     # -> PASS 9, FAIL 0
node kiem-tra.js          # -> PASS 18, FAIL 0  (bài 1 không bị phá)
```

---

## 9. Chốt và nộp (1')

Nói: *"Tổng: 5 bug mỗi bug 1 commit, bài 2 mỗi phần 1 commit, `ghi-chep.md` ghi bảng dò bug + 10 câu trả lời. `.env` và `uploads/` nằm trong `.gitignore`."*

---

## 10. Bộ câu hỏi thầy hay hỏi — trả lời 1–2 câu

1. **Vì sao `express.json()` phải đứng trước router?** Vì middleware chạy theo thứ tự đăng ký; router cần `req.body` ngay trong controller, nếu parse sau thì controller đã chạy xong với `req.body === undefined`.
2. **Vì sao error middleware phải 4 tham số?** Express đếm `fn.length` để phân biệt error handler với middleware thường (`(req,res,next)`); thiếu tham số thứ 4 thì lỗi rơi vào handler mặc định.
3. **Vì sao phải `return` sau `res.status(401).json()`?** Gửi response không tự dừng hàm; không `return` thì code chạy tiếp, gửi header lần 2 → `ERR_HTTP_HEADERS_SENT`, và tệ hơn là side effect (xoá dữ liệu) vẫn xảy ra.
4. **Vì sao `/count` phải trước `/:id`?** Router khớp **theo thứ tự**, không phải "khớp cụ thể nhất"; `/:id` khớp mọi chuỗi nên "nuốt" luôn `/count`.
5. **Express 5 khác 4 chỗ nào?** Route wildcard: `'*'` báo lỗi, phải `'/*splat'`; handler `async` ném lỗi thì Express **tự** chuyển vào error middleware; `app.listen` trả lỗi qua callback.
6. **`req.query.limit` kiểu gì?** Luôn là **string** (`'2'`), controller vẫn phải `Number(...)` — y như tuần trước.
7. **Multipart khác JSON thế nào?** JSON là 1 document; multipart là nhiều part, mỗi part có header riêng + `boundary`. `express.json()` chỉ nhận `application/json` nên bỏ qua multipart.
8. **Multer lưu file rồi product không có thì sao?** Controller xoá file bằng `fs.promises.unlink(req.file.path)`; nếu không, `uploads/` đầy rác và mất dung lượng.
9. **Vì sao tên file phải có đuôi?** `express.static` chọn `Content-Type` theo **đuôi file trên đĩa**; không có đuôi → `application/octet-stream`, browser tải về chứ không hiển thị ảnh.
10. **Vì sao origin phải là mảng?** Dạng chuỗi `cors` **luôn** set `Access-Control-Allow-Origin` đúng giá trị đó cho mọi request; dạng mảng so khớp, origin lạ thì **không** set header — đúng yêu cầu đề.
11. **Ai chặn CORS, server hay browser?** Browser (Same-Origin Policy). Server chỉ trả header; `fetch` từ Node không có SOP nên không bao giờ bị chặn.
12. **`expr.static` có an toàn không?** Có, `send` chặn `..` (path traversal) và chỉ phục vụ trong root đã khai báo; nhưng đừng bao giờ trỏ root vào thư mục chứa `.env`.
13. **Vì sao xoá mềm (`deleted: true`) thay vì xoá thật?** Giữ lịch sử đơn hàng đang tham chiếu tới product; mọi query phải lọc `deleted: {$ne:true}`.

---

## 11. Nếu thầy bắt sửa live — bảng tra nhanh

| Thầy chỉ vào | File:dòng | Sửa 1 dòng |
|---|---|---|
| `GET /products/count` ra 404 | `server/routes/product-routes.js:8-9` | đưa `router.get('/count')` lên trước `router.get('/:id')` |
| POST luôn 400 "Body phải là một object" | `server/app.js` | `app.use(express.json())` lên trước 3 router |
| Body JSON hỏng trả HTML | `server/middlewares/error-handler.js:5` | thêm tham số `next` (đủ 4) |
| 401 mà vẫn xoá dữ liệu | `server/middlewares/require-token.js:6` | `return res.status(401)` |
| `GET /orders/:id` 404 route | `server/routes/order-routes.js:10` | `'/orders/:id'` → `'/:id'` |

---

## 12. Phòng sự cố

| Hiện tượng | Xử lý |
|---|---|
| `Không mở được port 3000` | port đang bận: `netstat -ano \| findstr :3000` → `taskkill /PID <pid> /F` |
| `Không nối được MongoDB` | mongod chưa chạy: `npm run db`; kiểm `.env` có `MONGO_URL` đúng |
| `ECONNREFUSED` khi chạy checker | server T2 chưa chạy hoặc vừa crash — xem terminal T2 |
| Bước báo "không có response sau 3 giây" | còn breakpoint đang dừng (F5) hoặc middleware quên `next()` |
| `Cannot find module` | quên `npm install` |
| `uploads/` còn file rác | `del server\uploads\*` — checker cũng tự xoá ảnh nó upload |
| Ảnh mở ra bị tải về thay vì hiển thị | tên file thiếu đuôi `.png` (xem lại `filename()` của Multer) |

---

## 13. Trước khi push GitHub

```powershell
git status                       # không được thấy .env
git ls-files | findstr .env      # chỉ được ra .env.example
```

Nộp: link repo + ảnh chụp **PASS 18** (`kiem-tra.js`) và **PASS 9** (`kiem-tra-btvn.js`), ảnh phải thấy cả lệnh và kết quả.
