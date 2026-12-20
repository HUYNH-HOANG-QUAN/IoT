# FanFlow · IoT

Ứng dụng web điều khiển quạt từ xa và theo dõi nhiệt độ, độ ẩm qua giao diện và chatbot.

## Hướng dẫn chạy trên máy cá nhân

Cài và mở Docker Desktop ở chế độ Linux containers. Lần đầu chạy cần Internet để tải các gói. Bạn không cần cài Node.js.

### 1. Tải mã nguồn

```sh
git clone https://github.com/HUYNH-HOANG-QUAN/IoT.git
cd IoT
```

### 2. Khởi động ứng dụng

Mở thư mục `IoT` vừa clone và chọn một trong hai cách sau.

- **Windows** — Nhấp đúp **`run.bat`** để tự chạy ứng dụng và mở trình duyệt.
- **IDE hỗ trợ Docker Compose** — Mở **`docker-compose.yml`** rồi nhấn **Run All Services**.

Truy cập **[localhost:8080](http://localhost:8080)**.

Nếu IDE không có nút chạy, dùng lệnh sau trong thư mục dự án. Chạy lại lệnh này sau khi cập nhật mã nguồn.

```sh
docker compose up -d --build --wait
```

- Dừng bằng `docker compose down`. Xem nhật ký bằng `docker compose logs -f`.
- Nếu cổng 8080 đang bận, tạo file `.env` chứa `FANFLOW_PORT=8081` rồi chạy Compose và mở http://localhost:8081. Với `run.bat`, đặt biến bằng `set FANFLOW_PORT=8081` trong CMD trước khi chạy.
- Compose chạy một dịch vụ frontend do Nginx phục vụ. Trạng thái, lịch và phản hồi nằm trong trình duyệt riêng của mỗi người. Lịch mô phỏng chỉ chạy khi trang đang mở. Chưa có backend, thiết bị thật hay dịch vụ LLM.

## Phát triển không dùng Docker

Chạy `npm ci` rồi `npm run dev`. Dùng `npm run build` để tạo bản phát hành.

## Trợ lý

| Tác vụ | Hành vi |
| --- | --- |
| Điều khiển quạt | Chọn tốc độ 1–100% hoặc bật/tắt tại cùng một nơi.  Khi mở, hiển thị ngay trạng thái quạt hiện tại, PWM và nguồn điều khiển. Mở nhóm không làm thay đổi quạt. Chỉ gửi lệnh khi bấm nút bên trong. Trạng thái cập nhật theo dashboard. |
| Điều chỉnh ngưỡng kích hoạt quạt | Dùng chung ngưỡng bật và tắt với trang Cảm biến. Ngưỡng tắt phải nhỏ hơn ngưỡng bật. Lưu ngưỡng giữ nguyên chế độ hiện tại. |
| Xem danh sách lịch hẹn | Hiển thị lịch duy nhất mà bản demo lưu, gồm ngày, thời gian, PWM và trạng thái. Lưu lịch mới thay thế lịch cũ. |
| Báo cáo phân tích | Hôm nay, hôm qua, tuần này, tháng này, 7 ngày hoặc 30 ngày qua. Có thể hỏi “Nhiệt độ cao nhất tuần này?” |
| Khác | Chọn loại phản hồi dưới ô chat rồi nhập và gửi bằng nút gửi tin nhắn. Phản hồi lưu tại localStorage.fanFeedback trên trình duyệt hiện tại. Chưa gửi đi. Không nhập thông tin nhạy cảm. |

Lệnh bật, tắt hoặc đổi PWM chuyển sang thủ công. Khi đang ở ngưỡng kích hoạt, lệnh tắt cần xác nhận và sẽ tạm dừng tự động. Bật lại trên trang Cảm biến. Lịch hẹn vẫn được giữ.

Gõ “Trợ giúp” để xem ví dụ. Có thể hỏi nhiệt độ, độ ẩm, trạng thái quạt, xem lịch hoặc nhập “Hủy lịch”. Nút Eval đo các lượt nhắn trong phiên, kể cả lệnh bật/tắt và tốc độ từ nhóm tác vụ. Các thao tác biểu mẫu trực tiếp không gọi mô hình.

## Báo cáo và đánh giá

Báo cáo dùng mẫu mô phỏng mỗi 15 phút và số đo hiện tại nếu kỳ báo cáo gồm thời điểm hiện tại. Ngày theo giờ Việt Nam, tuần bắt đầu vào thứ Hai. Báo cáo tính mức cao nhất, thấp nhất kèm thời điểm, trung bình các mẫu và số mẫu đạt ít nhất một ngưỡng bật hiện tại. Biểu đồ dùng chung nguồn dữ liệu và rút gọn số điểm ở khoảng dài.

Chọn Hữu ích hoặc Chưa hữu ích dưới từng câu trả lời, nhấn lại để bỏ chọn. Eval tổng hợp theo phiên, tải lại trang sẽ xóa đánh giá.

## Hướng phát triển

- Giải thích vì sao quạt chạy hoặc dừng dựa trên nguồn điều khiển, số đo, ngưỡng và sự kiện gần nhất.
- Cho phép đặt, sửa, hủy từng lịch qua chat với bản xem trước và xác nhận.
- Kết nối dịch vụ phản hồi, hiển thị mã theo dõi sau khi máy chủ xác nhận.





