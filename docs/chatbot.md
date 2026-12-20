# Trợ lý FanFlow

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
