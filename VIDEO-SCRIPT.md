# SCRIPT QUAY VIDEO DEMO — Express core (`bt-node-express-core`)

**Học viên:** Lý Tuấn Kiệt (Lius) · SET 2026 · UDT
**Độ dài mục tiêu:** 8–10 phút · **Định dạng:** MP4 1080p, có tiếng nói (không chèn nhạc)
**Nguyên tắc:** mỗi phút phải "thấy bằng chứng" — lệnh chạy + kết quả trên màn hình. Không đọc code dài, chỉ chỉ vào dòng sửa.

---

## PHẦN 0 — Chuẩn bị quay (làm 15 phút trước khi bấm Record)

| # | Việc | Vì sao |
|---|---|---|
| 1 | Mở `D:\Git\be-express-js16` bằng VS Code, `Ctrl + =` phóng to chữ 2–3 lần | Người xem thấy rõ chữ trên video 1080p |
| 2 | Terminal: chuột phải → Properties → Font size **18**, theme tối | Chữ nhỏ là lỗi bị trừ điểm phổ biến nhất |
| 3 | Bật Focus Assist (Windows: `Win + N` → Focus) / tắt Discord, Zalo, Telegram | Không để thông báo cá nhân lọt vào video |
| 4 | Đóng hết tab browser không liên quan; chỉ mở `localhost:3000/products` và `localhost:5173` | Tránh lộ dữ liệu cá nhân |
| 5 | **Không** mở file `.env` trên màn hình (dù chỉ có URL local) | Thầy yêu cầu không đưa cấu hình DB lên video/repo |
| 6 | Chuẩn bị 4 terminal: T1 server Express, T2 Node thuần :3001, T3 nơi chấm bài, T4 để dành | Đỡ phải chuyển folder giữa video |
| 7 | `node tools/make-demo-png.js` → có `anh-demo.png` | Dùng cho phần Multer |
| 8 | Giữ nguyên `tools/body-ok.json` và `tools/body-hong.json` (đã có sẵn) | Body JSON để trong file, khỏi vướng dấu nháy của PowerShell |
| 9 | Quay **từng chặng rồi ghép**, không quay một lèo 10 phút | Sai 1 câu chỉ cần quay lại chặng đó |

**Công cụ:** OBS Studio (Scene = Display Capture + Mic/Aux) hoặc `Win + G` của Windows. Nhớ **test mic 10 giây** và nghe lại trước khi quay thật.

**Mẹo nói:** nói chậm hơn bình thường ~15%, hết câu thì dừng 1 nhịp để dễ cắt. Không nói "ừm", "à". Nếu bí → dừng, quay lại chặng đó, đừng "chữa cháy" bằng lời.

---

## PHẦN 1 — Cấu trúc video (dán lên giấy dán màn hình)

| Thời điểm | Nội dung | Bằng chứng trên màn hình |
|---|---|---|
| 0:00–0:40 | Tự giới thiệu + bài làm là gì | Slide/Notepad ghi tên, lớp, mã bài |
| 0:40–1:40 | Giới thiệu tính năng server + kiến trúc | `README`/cây thư mục + sơ đồ request flow |
| 1:40–2:40 | Chứng minh bản gốc hỏng 9 bước | `git checkout` → `PASS 9, FAIL 9` → khôi phục |
| 2:40–5:20 | Săn 5 bug (mỗi bug ~30–45 giây) | `PASS` tăng dần 10 → 15 → 16 → 17 → 18 |
| 5:20–6:00 | Express = HTTP + code mình viết | `so-sanh.js` → Giống 16, khác 0 |
| 6:00–6:35 | Morgan | Terminal server in `GET /products 200 4.9 ms - 876` |
| 6:35–8:00 | Multer + express.static | Upload ảnh → mở ảnh trên browser → 4 ca lỗi |
| 8:00–8:50 | CORS | 3 lệnh `curl.exe` + giải thích |
| 8:50–9:30 | Chốt: 9/9, ghi-chep.md, kết luận | `kiem-tra-btvn.js` + mở `ghi-chep.md` |

---

## PHẦN 2 — Lời thoại chi tiết

### ⏱ 0:00–0:40 · Tự giới thiệu

**Màn hình:** Notepad/Word ghi:
```
Lý Tuấn Kiệt — SET 2026 — UDT
Bài: bt-node-express-core (Express core: đọc và debug code Express)
Repo: github.com/Lius1204/be-express-js16
```

**Lời thoại:**
> "Em chào thầy, em là Lý Tuấn Kiệt, lớp SET 2026, UDT. Hôm nay em demo bài **Express core — đọc và debug code Express**, mã bài `bt-node-express-core`.
> Bài này gồm hai phần: phần một là **săn 5 bug** trong server Express thầy phát, phần hai là **tự thêm Morgan, Multer, express.static và CORS**. Tiêu chí hoàn thành là ba script chấm: `kiem-tra.js` 18/18, `so-sanh.js` giống 16 trên 16, và `kiem-tra-btvn.js` 9/9.
> Em sẽ quay theo đúng thứ tự: kiến trúc, chứng minh bản gốc lỗi, sửa từng bug, rồi bốn tính năng của bài hai."

---

### ⏱ 0:40–1:40 · Giới thiệu tính năng + kiến trúc

**Màn hình:** VS Code mở cây thư mục; rồi mở `server/app.js` (chỉ nhìn, không đọc từng dòng).

**Lời thoại:**
> "Server này quản lý một cửa hàng văn phòng phẩm, có bốn nhóm tính năng:
> **Một**, CRUD product: danh sách có phân trang, sắp xếp theo giá, lọc giá; xoá là **xoá mềm** — đánh dấu `deleted: true` chứ không xoá thật, để đơn hàng cũ vẫn tham chiếu được.
> **Hai**, tồn kho: `PATCH /products/:id/stock` cộng trừ kho, âm kho thì trả 409.
> **Ba**, đơn hàng: tạo đơn thì **trừ kho từng món**, nếu một món không đủ hàng thì **hoàn lại kho các món trước và xoá đơn** — tức là rollback bằng tay. Mã đơn trùng thì 409 nhờ unique index.
> **Bốn**, báo cáo doanh thu theo khách bằng aggregate: `match` đơn `paid`, `group` theo khách, rồi `lookup` sang bảng customers để lấy tên.
> Về kiến trúc: request đi qua **middleware app-level** → **router** → **middleware route-level** → **controller** → **repository** → MongoDB. Không route nào khớp thì `notFound` trả 404 JSON; có lỗi ném ra thì rơi vào **error middleware** ở cuối.
> Điểm cốt lõi của bài: **Express không thay HTTP**, nó chỉ thay phần code em tự viết tuần trước — router, parse JSON, gửi response, vòng lặp middleware."

**Điều bắt buộc phải nói ra:** "Express không đổi HTTP" + "mọi thứ chạy theo thứ tự đăng ký, từ trên xuống".

---

### ⏱ 1:40–2:40 · Chứng minh bản gốc hỏng 9 bước

**Ở T3:**
```powershell
git log --oneline
git checkout 02613ae -- server
```
**Ở T1:** `Ctrl+C` → `node server/server.js`
**Ở T3:**
```powershell
node kiem-tra.js
```
→ màn hình phải hiện **PASS 9, FAIL 9**. Dừng 2 giây cho thầy đọc.

**Lời thoại:**
> "Đây là commit `ban goc`, nguyên bản thầy phát. Em quay lại code gốc và khởi động lại server — **lưu ý là phải restart, vì process đang giữ code cũ trong RAM**.
> Chạy `kiem-tra.js` ra **PASS 9, FAIL 9**. Chín bước hỏng nhưng chỉ có **năm bug**, vì sáu bước bảy, tám, mười hai, mười ba, mười bốn cùng một nguyên nhân là `req.body` chưa được parse."

**Khôi phục (làm ngay trong video, đừng cắt):**
```powershell
git checkout HEAD -- server
git reset -q
git clean -fdq server
git status
```
**Ở T1:** `Ctrl+C` → `node server/server.js`

> "Em trả lại bản đã sửa, và `git status` sạch — không có file rác."

---

### ⏱ 2:40–5:20 · Săn 5 bug (phần quan trọng nhất)

Với **mỗi bug**, nói đúng 3 câu theo công thức: **triệu chứng → nguyên nhân → sửa 1 dòng**, rồi chạy `node kiem-tra.js` cho thấy PASS tăng.

#### Bug 1 — `/products/count` trả 404 (0:00–0:40 trong chặng)
```powershell
# T3: cho thấy triệu chứng
curl.exe -s http://localhost:3000/products/count
```
> "`GET /products/count` trả về **404 Không có product này**. Câu 404 này là của hàm `getById`, nghĩa là `/count` đã bị route `/:id` bắt trước.
> Nguyên nhân: Express khớp route **theo thứ tự đăng ký**, không phải theo 'route cụ thể nhất'. `/:id` khớp mọi chuỗi nên nuốt luôn `count`.
> Sửa: đảo hai dòng, đưa `/count` lên trước `/:id`."

```powershell
git show 31112c7 -- server/routes/product-routes.js
node kiem-tra.js        # PASS 10
```

#### Bug 2 — POST/PATCH trả "Body phải là một object" (0:40–1:40)
```powershell
# T3: cho thấy triệu chứng (body để trong file để khỏi vướng dấu nháy của PowerShell)
curl.exe -s -X POST http://localhost:3000/products -H "Authorization: Bearer demo-token" -H "Content-Type: application/json" --data-binary "@tools/body-ok.json"
```
> "POST trả 400 'Body phải là một object'. Sáu bước cùng hỏng một kiểu → `req.body` là `undefined`.
> Nguyên nhân: `app.use(express.json())` được đăng ký **sau** ba router, nên khi controller chạy thì **chưa có ai parse body**. Middleware chạy theo thứ tự đăng ký.
> Sửa: chuyển một dòng `express.json()` lên **trước** các router. Một dòng này làm **năm bước** hết FAIL cùng lúc."

```powershell
git show 039f871 -- server/app.js
node kiem-tra.js        # PASS 15
```

#### Bug 3 — body JSON hỏng trả trang HTML (1:40–2:10)
```powershell
curl.exe -s -X POST http://localhost:3000/products -H "Authorization: Bearer demo-token" -H "Content-Type: application/json" --data-binary "@tools/body-hong.json"
```
**Chỉ vào terminal T1:** có `SyntaxError ... type: 'entity.parse.failed'`.
> "Express báo lỗi parse JSON, nhưng `error-handler.js` của em có sẵn nhánh xử lý `entity.parse.failed` lại **không được gọi** — client nhận trang HTML mặc định của Express.
> Nguyên nhân: Express nhận diện error middleware bằng **số tham số của hàm** — phải đủ **bốn**. Hàm của em chỉ có ba: `err, req, res`.
> Sửa: thêm tham số thứ tư `next`."

```powershell
git show 86743b3 -- server/middlewares/error-handler.js
node kiem-tra.js        # PASS 16
```

#### Bug 4 — 401 rồi mà vẫn xoá dữ liệu (2:10–2:50)

Đây là bug "status đúng nhưng hậu quả sai" — nên **tái hiện 20 giây** cho thầy thấy, đừng chỉ đọc diff:

```powershell
# 1. đếm sản phẩm đang sống (11)
curl.exe -s http://localhost:3000/products/count

# 2. lấy lại đúng file gốc của bug 4
git checkout 02613ae -- server/middlewares/require-token.js
```
➡️ Sang **T1**: `Ctrl+C` rồi `node server/server.js`
```powershell
# 3. gọi DELETE KHÔNG có token -> client nhận 401
curl.exe -s -o NUL -w "status=%{http_code}`n" -X DELETE http://localhost:3000/products/000000000000000000000001

# 4. đếm lại -> 10, tức là dữ liệu VẪN bị xoá dù đã trả 401
curl.exe -s http://localhost:3000/products/count

# 5. trả lại bản đã sửa
git checkout HEAD -- server/middlewares/require-token.js
```
➡️ Sang **T1**: `Ctrl+C` rồi `node server/server.js`
```powershell
node kiem-tra.js        # PASS 17 (bước 10 đã hết FAIL, seed lại dữ liệu)
```

> "Client nhận đúng **401**, nhưng đếm lại chỉ còn **10** sản phẩm — dữ liệu **vẫn bị xoá**.
> Nguyên nhân: gửi response **không tự dừng hàm**. `require-token.js` thiếu `return` nên sau khi gửi 401 nó vẫn gọi `next()` → chạy tiếp vào controller `remove` → xoá thật, rồi cố gửi header lần hai. Lúc em dò bug, terminal còn in `ERR_HTTP_HEADERS_SENT: Cannot set headers after they are sent`.
> Đây là bug nguy hiểm nhất vì **chỉ nhìn status thì thấy đúng**, phải kiểm tra cả dữ liệu.
> Sửa: `return res.status(401).json(...)`.

```powershell
git show ba5f6c0 -- server/middlewares/require-token.js
node kiem-tra.js        # PASS 17
```

#### Bug 5 — `GET /orders/:id` trả 404 route (2:50–3:20)
```powershell
curl.exe -s -H "Authorization: Bearer ***" http://localhost:3000/orders/000000000000000000000201
```
> "Trả 404 'Không tìm thấy route' — câu này của `notFound`, tức **không route nào khớp**. Nhưng gọi không token thì vẫn 401, nghĩa là request **đã vào được** router `/orders`.
> Nguyên nhân: router này được mount ở `/orders`, nên path phải là `/:id`. Em viết `/orders/:id` → URL thật thành `/orders/orders/:id`.
> Sửa: bỏ tiền tố `/orders`."

```powershell
git show 84968ab -- server/routes/order-routes.js
node kiem-tra.js        # PASS 18, FAIL 0  <-- dừng lâu ở đây
```

> "Hết năm bug, **PASS 18 trên 18**, và mỗi bug đúng **một commit**."

---

### ⏱ 5:20–6:00 · Chặng chứng minh: Express không đổi HTTP

**T2:** `$env:PORT=3001; node node-thuan/server.js`
**T3:**
```powershell
node so-sanh.js
```
> "Em bật thêm server Node thuần tuần trước ở port 3001, gửi **cùng 16 request** vào cả hai. Kết quả: **giống 16, khác 0** — status và body y hệt.
> Đây là bằng chứng cho câu 'Express chỉ thay code em tự viết, không thay HTTP'. Script không so header vì Express tự thêm charset và ETag — đó là phần Express làm thêm, không phải phần em viết."

---

### ⏱ 6:00–6:35 · Morgan

**T1:** nhìn log:
```
GET /products 200 4.996 ms - 876
```
> "Em thay `logRequest` tự viết bằng **Morgan format dev** và xoá file cũ.
> Format `dev` in bốn thông tin: method, url, **status**, **thời gian xử lý** và **kích thước body**. `logRequest` cũ chỉ in method với url, và in **lúc request vừa tới** nên không thể biết status.
> Morgan in lúc response **kết thúc** — nó gắn listener vào sự kiện `finish` của `res`, lúc đó mới đọc được status và thời gian."

---

### ⏱ 6:35–8:00 · Multer + express.static

```powershell
curl.exe -X POST "http://localhost:3000/products/000000000000000000000003/image" -H "Authorization: Bearer ***" -F "image=@anh-demo.png"
```
> "Body upload ảnh **không phải JSON** — nó là `multipart/form-data`: nhiều part, mỗi part có header riêng, ngăn cách bằng boundary. Vì thế `express.json()` bỏ qua, còn **Multer** đọc từng part: part file vào `req.file`, part text vào `req.body`.
> Route này cần token như POST product, field tên là `image`, tối đa 1MB, chỉ nhận png/jpg/gif/webp. Multer lưu file vào `server/uploads/`, tên file em tự sinh và **giữ đuôi** `.png`, rồi ghi `/uploads/<tên file>` vào product."

**Copy `imageUrl` → mở browser:**
> "Mở URL ảnh trên browser, **không cần token** — đó là `express.static`. `express.static('/uploads')` bỏ tiền tố `/uploads` khỏi URL rồi tìm file trong `server/uploads`. Content-Type do **đuôi file trên đĩa** quyết định, nên tên file mà mất đuôi là browser tải về chứ không hiển thị."

**4 ca lỗi:**
```powershell
# 401: không token
curl.exe -s -o NUL -w "status=%{http_code}`n" -X POST "http://localhost:3000/products/000000000000000000000003/image" -F "image=@anh-demo.png"
# 400: file text
"day khong phai anh" > ghi-chu.txt
curl.exe -s -X POST "http://localhost:3000/products/000000000000000000000003/image" -H "Authorization: Bearer ***" -F "image=@ghi-chu.txt"
# 400: 2MB
fsutil file createnew anh-to.bin 2097152
curl.exe -s -X POST "http://localhost:3000/products/000000000000000000000003/image" -H "Authorization: Bearer ***" -F "image=@anh-to.bin;type=image/png"
# 404: product không tồn tại
curl.exe -s -o NUL -w "status=%{http_code}`n" -X POST "http://localhost:3000/products/000000000000000000000099/image" -H "Authorization: Bearer ***" -F "image=@anh-demo.png"
dir server\uploads
```
> "Ba ca lỗi đều trả **400 JSON có message**, không phải HTML: lỗi kích thước và sai loại file Multer ném ra, em bắt trong **error middleware** và map thành 400.
> Ca cuối là điểm em thấy thú vị nhất: Multer lưu file **trước** khi controller biết product có tồn tại hay không. Nên khi product không có, controller phải **xoá file vừa lưu** bằng `fs.promises.unlink`. Nhìn `dir server\uploads` — không có file rác."

---

### ⏱ 8:00–8:50 · CORS

```powershell
curl.exe -s -D - -o NUL -H "Origin: http://localhost:5173" http://localhost:3000/products
curl.exe -s -D - -o NUL -H "Origin: http://localhost:4000" http://localhost:3000/products
curl.exe -s -D - -o NUL -X OPTIONS http://localhost:3000/products -H "Origin: http://localhost:5173" -H "Access-Control-Request-Method: POST" -H "Access-Control-Request-Headers: authorization,content-type"
```
> "Chỉ frontend ở `localhost:5173` được gọi API. Origin 5173 thì có header `Access-Control-Allow-Origin`; origin 4000 thì **không có header nào**.
> Câu quan trọng: **ai chặn?** Không phải server — **browser** chặn, theo Same-Origin Policy. Server chỉ trả header, browser đọc rồi quyết định cho JavaScript đọc response hay không. Script `kiem-tra.js` gọi bằng Node nên không có SOP, không bao giờ bị chặn.
> Lệnh thứ ba là **preflight**: browser tự gửi `OPTIONS` trước request thật khi request có `Authorization` hoặc `Content-Type: application/json` — vì thế middleware CORS phải đặt **trước** router, và trả 204 kèm `Allow-Methods`, `Allow-Headers`.
> Một chi tiết em phải thử mới biết: option `origin` viết dạng **chuỗi** thì thư viện **luôn** phát header đó cho mọi request, kể cả origin lạ; viết dạng **mảng** thì origin không nằm trong danh sách sẽ **không** có header. Đề yêu cầu origin lạ không nhận header, nên em dùng **mảng**."

*(Tuỳ chọn, nếu muốn ăn điểm)* Mở 2 tab `localhost:5173` và `localhost:4000`, bấm nút: tab 5173 ra danh sách product, tab 4000 hiện "Bị chặn" + DevTools báo lỗi CORS.

---

### ⏱ 8:50–9:30 · Chốt bài 2 + kết luận

```powershell
node kiem-tra-btvn.js   # PASS 9, FAIL 0
node kiem-tra.js        # PASS 18, FAIL 0 (bài 1 không bị phá)
```
Mở `ghi-chep.md` (chỉ để thấy bảng 5 bug + cột "Em đoán").

> "Bài hai xong **9 trên 9**, và bài một vẫn **18 trên 18** — tức là bốn tính năng thêm vào không phá gì.
> `ghi-chep.md` của em có bảng dò bug: bước nào FAIL, em **đoán** gì trước khi tra, dừng ở file:dòng nào, sửa ở đâu, cũ sang mới ra sao; kèm mười câu trả lời của bài hai.
> Tổng kết: năm bug, mỗi bug một dòng và một commit; bốn tính năng, mỗi phần một commit. `git status` sạch, `.env` và `uploads/` nằm trong `.gitignore`, không có secret nào trong repo.
> Em cảm ơn thầy."

---

## PHẦN 3 — Những gì bạn PHẢI giải thích được (thầy chấm phần này)

| Chủ đề | Ý bắt buộc có trong lời nói |
|---|---|
| Express là gì | Thay code mình tự viết (router, parse body, send response, vòng lặp middleware), **không** thay HTTP |
| Thứ tự | Middleware/router chạy theo **thứ tự đăng ký**; 4/5 bug là hệ quả của điều này |
| Error middleware | Nhận diện bằng **4 tham số** `(err, req, res, next)`; phải đặt **cuối cùng** |
| `return` sau response | Gửi response không dừng hàm → bug 4, `ERR_HTTP_HEADERS_SENT` |
| Route cụ thể vs `/:id` | Router khớp **route đầu tiên khớp được**, không phải "cụ thể nhất" |
| Mount path | URL đầy đủ = mount path + route path |
| Multipart | Không phải JSON; Multer tách part, `express.json()` bỏ qua |
| File rác | Multer lưu trước khi biết product tồn tại → `unlink` khi 404 |
| Content-Type của static | Theo **đuôi file trên đĩa**, nên tên file phải giữ đuôi |
| CORS | **Browser** chặn, không phải server; preflight là gì; chuỗi vs mảng |
| Rollback đơn hàng | Trừ kho từng món, thiếu hàng thì hoàn kho + xoá đơn (điểm cộng về tư duy) |
| Bằng chứng | Baseline 9 → 18; so-sanh 16/0; btvn 9/9; log trong `evidence/` |

---

## PHẦN 4 — Câu thầy có thể hỏi ngay trong video / sau video

1. **Nếu không có `/:id` mà chỉ có `/count` thì có bug không?** Không, nhưng khi có cả hai thì thứ tự quyết định — đây là lỗi thiết kế route, không phải lỗi logic.
2. **Tại sao `express.json()` không dùng cho upload?** Vì nó chỉ parse `application/json` đọc cả body như một document; multipart là nhiều part có boundary.
3. **Multer lưu file rồi DB lỗi thì sao?** Cùng nguyên tắc: phải `unlink` hoặc dọn trong `catch` — hiện em xử lý ca 404; nếu ghi DB lỗi thì file cũng nên xoá.
4. **Sao không dùng `cors()` mặc định?** Mặc định là `origin: '*'` — cho mọi origin, sai yêu cầu đề.
5. **`express.static` có lộ file ngoài thư mục không?** Không, `send` chặn `..`; nhưng không bao giờ trỏ root vào thư mục chứa `.env`.
6. **Xoá mềm để làm gì?** Giữ lịch sử đơn hàng; mọi query phải lọc `deleted: {$ne: true}`.
7. **Vì sao `so-sanh.js` không so header?** Express tự thêm charset/ETag; khác biệt đó là phần Express làm sẵn, không phải phần mình viết.
8. **Đoạn code nào em thấy khó nhất?** (Thật thà) Phần rollback kho trong `order-controller` và việc bắt lỗi Multer trong error middleware.

---

## PHẦN 5 — Lỗi khi quay, tránh trước khi bị trừ điểm

| Lỗi | Cách tránh |
|---|---|
| Quên restart server sau khi đổi code → video "sửa mà không đổi" | Trước mỗi lần chấm: `Ctrl+C` ở T1 rồi bật lại |
| Báo `EADDRINUSE` / "Không mở được port 3000" | Có process cũ giữ port: `netstat -ano \| findstr :3000` → `taskkill /PID <pid> /F` |
| Gõ `curl` trên PowerShell → lỗi lung tung | Luôn gõ **`curl.exe`** |
| Chữ quá nhỏ, không ai đọc được output | Font terminal 18, VS Code zoom 2 lần |
| Video dài 20 phút, lan man | Bám timeline; mỗi bug **tối đa 45 giây** |
| Lộ `.env`, Discord, tab cá nhân | Checklist phần 0 |
| Nói "cái này em không biết" khi bị hỏi khó | Nói: "phần này em chưa thử, em sẽ kiểm tra lại và trả lời thầy" — trung thực hơn là đoán |
| Quay xong không nghe lại | Nghe lại 1 lần; âm thanh rè/mất tiếng là lỗi nặng nhất |

---

## PHẦN 6 — Xuất file và nộp

1. Đặt tên: **`Kiet-SET2026-ExpressCore-Demo.mp4`**
2. Xuất 1080p, bitrate ~5 Mbps; kiểm tra file mở được, có tiếng.
3. Upload YouTube **Unlisted** (hoặc Google Drive share "Anyone with the link").
4. Dán link vào thread `SET-2026 | Submission` kèm tin:
```
Lý Tuấn Kiệt - bt-node-express-core
Video demo: <link>
Bài 1: PASS 18/18, so-sanh Giống 16/0
Bài 2: kiem-tra-btvn PASS 9/9 (Morgan + Multer + static + CORS)
Repo: github.com/Lius1204/be-express-js16
```
5. Giữ file gốc trong máy ít nhất tới khi có điểm.
