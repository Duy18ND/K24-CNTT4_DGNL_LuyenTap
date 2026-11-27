# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 01
- **Họ tên:** Đoàn Mạnh Duy
- **Lớp:** K24-CNTT4
- **Link repository:** https://github.com/Duy18ND/K24-CNTT4_DGNL_LuyenTap
- **Hệ điều hành (Windows/macOS):** Windows
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):** 6aebf4a
- **Phiên bản Node.js (gõ `node -v`):** v22.18.0

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục officemart_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [X] 4.1.1. Bố cục trang
- [X] 4.1.2. Bảng sản phẩm
- [X] 4.1.3. Định dạng dữ liệu
- [X] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục officemart_admin.

- [x] 4.2.1. Tải danh sách
- [x] 4.2.2. Form thêm sản phẩm
- [x] 4.2.3. Gửi form
- [x] 4.2.4. Sửa sản phẩm
- [x] 4.2.5. Xoá sản phẩm

## 4.3. Tìm kiếm, lọc và phân trang

> Pha 2 – mức AI-2 (được dùng AI, ghi nhật ký ở Mục 4.3.5).

> Mục 4.3.1 đến 4.3.3 và ý c của Mục 4.3.4 chấm trực tiếp trên mã nguồn.

- [x] 4.3.1. Tìm kiếm và lọc
- [x] 4.3.2. Phân trang
- [x] 4.3.3. Đồng bộ URL

### 4.3.4. Phản biện mã do AI sinh

#### a) Thao tác làm danh sách hiển thị sai

Các bước thao tác:

```text
1. Chạy API chậm bằng lệnh `npm run api:cham` (request có q bắt đầu bằng "ban" trễ 2,5 giây; request khác trễ 0,1 giây).
2. Gắn hook `useProductSearch_ai.js` cho trang danh sách sản phẩm.
3. Gõ từ khoá "ban" vào ô tìm kiếm (đợi debounce gửi request GET /api/products?q=ban).
4. Ngay sau đó (trước 2,5 giây), xoá nhanh và gõ từ khoá "chuot" để gửi request mới GET /api/products?q=chuot.
```

Kết quả hiển thị:

```text
Ban đầu bảng cập nhật nhanh kết quả của "chuot" (sau 0,1 giây), nhưng khoảng 2 giây sau bảng tự đổi ngược lại thành danh sách sản phẩm của từ khoá "ban", trong khi ô tìm kiếm và URL vẫn đang là "chuot".
```

Kết quả đúng:

```text
Danh sách hiển thị phải luôn khớp với từ khoá mới nhất là "chuot", không bị kết quả trả về muộn của từ khoá cũ "ban" ghi đè lên.
```

#### b) Vì sao hook hiển thị sai

Hook `useProductSearch_ai.js` không huỷ request cũ bằng `AbortController` và không kiểm tra xem response trả về có thuộc lần gọi mới nhất hay không trước khi gọi `setData`/`setTotal`. Khi request cũ (`q=ban`) phản hồi chậm hơn request mới (`q=chuot`), response đến sau sẽ ghi đè state của response mới (lỗi race condition).

#### c) Hook đã sửa

> Chấm trực tiếp trên file src/hooks/useProductSearch.js và trang danh sách.

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

> Ghi ít nhất 2 lần dùng AI có ảnh hưởng đến mã nộp. Không dùng AI trong Pha 2 thì xoá bảng và ghi "Không sử dụng AI trong Pha 2".

| Lần | Câu lệnh chính gửi cho AI | Đoạn mã hoặc ý AI đưa ra (file) | Quyết định (giữ/sửa/loại bỏ) | Lý do | Bằng chứng kiểm chứng (chạy thử gì, kết quả) |
|---|---|---|---|---|---|
| 1 | Viết custom hook `useProductSearch.js` có `AbortController` huỷ request cũ khi tham số tìm kiếm/lọc/trang đổi và bỏ qua lỗi huỷ request. | Hook `useProductSearch` dùng `AbortController` và `axios.isCancel(err)` trong `src/hooks/useProductSearch.js`. | Sửa | Bổ sung thêm cờ `active` và kiểm tra `if (active)` trong `finally` trước khi gọi `setLoading(false)` để tránh request bị huỷ làm tắt sớm trạng thái đang tải của request mới; thêm `reload` để gọi lại sau khi xoá hoặc bấm Thử lại. | Test với `npm run api:cham`: gõ "ban" rồi đổi nhanh sang "chuot", tab Network thấy request `q=ban` bị `(canceled)` và bảng luôn giữ kết quả "chuot". |
| 2 | Hướng dẫn đồng bộ `q`, `category`, `status`, `page` lên URL bằng `useSearchParams` kết hợp debounce 400ms trong `ProductListPage.jsx`. | Tách state `searchText` cho ô nhập và đồng bộ với `urlQ` từ `useSearchParams`, dùng `setTimeout` 400ms + `clearTimeout` trong `src/pages/ProductListPage.jsx`. | Sửa | Chỉ gọi `updateUrlParams` khi `searchText.trim() !== urlQ` để khi mở trực tiếp URL có sẵn hoặc bấm Back/Forward trình duyệt không bị reset về trang 1 do hiệu ứng debounce. | Mở thẳng `/products?q=chuot&category=mouse&status=active&page=2` và bấm Back/Forward: ô tìm kiếm, select lọc, `page-current` và danh sách đều hiển thị khớp URL. |

## Ghi chú (không tính điểm)

- Từ khoá chỉ có khoảng trắng (ví dụ `"   "`): dùng `.trim()` trước khi đồng bộ URL và trước khi gửi `params.q` lên API (nếu rỗng thì không gắn `q` lên URL/API để tránh tìm kiếm vô nghĩa).
- Số trang âm hoặc không hợp lệ (`page=-3`, `page=0`, `page=abc`): chuẩn hoá về trang `1` (`Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1`) và thay thế URL bằng `{ replace: true }`.
- Số trang vượt tổng số trang (`page=999`): sau khi tải xong tổng `total`, tính `totalPages = Math.max(1, Math.ceil(total / 10))` và tự động điều hướng về `totalPages` bằng `{ replace: true }`.
