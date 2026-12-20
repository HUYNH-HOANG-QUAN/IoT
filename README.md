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

## Cấu trúc monorepo

| Thư mục | Nội dung |
| --- | --- |
| [frontend](frontend/) | Ứng dụng React và Dockerfile. Mã nguồn nằm trong src/. |
| [backend](backend/) | Phạm vi dự kiến của API, lưu trữ và hẹn giờ. |
| [ai-agent](ai-agent/) | Kế hoạch tích hợp trợ lý AI và notebook thử nghiệm. |
| [firmware](firmware/) | Phần mềm dự kiến cho ESP8266. |
| [docs](docs/) | [Cách dùng chatbot và đọc báo cáo](docs/chatbot.md). |

## Phát triển frontend

Chạy từ thư mục gốc với Node.js 24 và npm.

```sh
cd frontend
npm ci
npm run dev
```

Dùng `npm run build` trong thư mục frontend để tạo bản phát hành. Để chạy Docker, quay về thư mục gốc.

- Các trang nằm trong `src/pages`. Thành phần giao diện dùng chung nằm trong `src/components`.
- Logic điều khiển quạt nằm trong `src/hooks/useFan.js`. Dữ liệu mô phỏng nằm trong `src/mocks`.
- Chatbot và Eval nằm trong `src/features/chatbot`. Phần tính toán báo cáo nằm trong `src/utils/history.js`.
