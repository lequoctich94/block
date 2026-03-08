# Cuộc hội thoại: Tối ưu Assessment History
**Ngày:** 2025-08-24  
**TaskID:** assessment-history-optimization

## Vấn đề ban đầu
User báo cáo:
- Lịch sử assessment được lưu ở API `/submit` nhưng không có ở API `/answers/save`
- API `/chat/history/:userId` không hiển thị metadata assessment
- Cần tối ưu để mỗi phiên assessment chỉ có 1 dòng lịch sử, metadata được update liên tục

## Phân tích vấn đề
1. **Lỗi database**: Code đang query `conversation_id` từ `assessment_attempts` nhưng bảng này không có cột này
2. **Logic chưa tối ưu**: Mỗi lần save/submit tạo message mới thay vì update message hiện có
3. **API history thiếu metadata**: Không trả về metadata để FE hiển thị

## Giải pháp đã implement

### 1. Sửa lỗi database
- Bỏ query `conversation_id` từ `assessment_attempts`
- Chỉ query `week_number` và `type`

### 2. Tối ưu API /answers/save
- Thêm logic kiểm tra message assessment hiện có
- Nếu có → update metadata với answers mới
- Nếu không → tạo message mới
- Thêm `answers` object để track từng câu trả lời

### 3. Tối ưu API /submit
- Tìm message assessment hiện có và update thay vì tạo mới
- Thêm `subscores`, `analysis`, `completedAt` vào metadata
- Fallback: tạo message mới nếu không tìm thấy

### 4. Sửa API /chat/history/:userId
- Thêm `metadata` field vào response
- Đảm bảo backward compatibility

## Kết quả
- ✅ Mỗi phiên assessment chỉ có 1 dòng lịch sử
- ✅ Metadata được update liên tục theo tiến độ
- ✅ FE dễ dàng track progress và hiển thị
- ✅ Tiết kiệm storage, không duplicate messages

## Files đã thay đổi
- `src/api/assessments.ts`: Tối ưu logic lưu lịch sử
- `src/api/chat.ts`: Thêm metadata vào history response
- `.jai1/tasks/assessment-history-optimization/`: Task documentation

## User feedback
User đã chấp nhận giải pháp và yêu cầu implement. Task hoàn thành thành công.
