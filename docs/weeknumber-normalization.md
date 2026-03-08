# WeekNumber Normalization - Week 12 Cap

## Tổng quan

Hệ thống đã được cập nhật để tự động normalize `weekNumber` về `12` khi giá trị lớn hơn 12. Điều này đảm bảo rằng các user ở tuần 14 trở đi vẫn có thể sử dụng các tính năng assessment như bình thường, thay vì bị chặn hoặc không có dữ liệu.

## Vấn đề ban đầu

Khi user ở tuần 14 hoặc lớn hơn:
- API `/api/assessments/questions` trả về `items: []` (không có câu hỏi)
- API `/api/assessments/status` trả về `weekNumber: 14` (không hợp lệ)
- API `/api/assessments/answers/save` và `/api/assessments/submit` trả về lỗi `"NoAssessmentWeek"`

## Giải pháp

Thêm logic normalize `weekNumber` về `12` nếu giá trị > 12 ở tất cả các API liên quan đến assessments.

## Các API đã được cập nhật

### 1. GET `/api/assessments/questions`

**File**: `src/api/assessments.ts` (dòng ~191)

**Thay đổi**:
```typescript
let weekNumber = req.query.weekNumber ? parseInt(String(req.query.weekNumber)) : undefined;
// Normalize weekNumber: if > 12, automatically convert to 12
if (typeof weekNumber === 'number' && !Number.isNaN(weekNumber) && weekNumber > 12) {
  weekNumber = 12;
}
```

**Kết quả**:
- Trước: `weekNumber=14` → `items: []`
- Sau: `weekNumber=14` → tự động chuyển về `weekNumber=12` → trả về câu hỏi của tuần 12

---

### 2. GET `/api/assessments/status`

**File**: `src/api/assessments.ts` (dòng ~93)

**Thay đổi**:
```typescript
let weekNumber = AssessmentScheduler.computeWeekNumber(user.created_at, nowJST);
// Normalize weekNumber: if > 12, automatically convert to 12
if (weekNumber > 12) {
  weekNumber = 12;
}
```

**Kết quả**:
- Trước: User ở tuần 14 → API trả về `weekNumber: 14`
- Sau: User ở tuần 14 → API tự động chuyển về `weekNumber: 12` và trả về status của tuần 12

---

### 3. POST `/api/assessments/answers/save`

**File**: `src/api/assessments.ts` (dòng ~352)

**Thay đổi**:
```typescript
let currentWeekNumber = AssessmentScheduler.computeWeekNumber(user.created_at, nowJST);
// Normalize weekNumber: if > 12, automatically convert to 12
if (currentWeekNumber > 12) {
  currentWeekNumber = 12;
}
const currentWeekType = AssessmentScheduler.getWeekType(currentWeekNumber);
```

**Kết quả**:
- Trước: User ở tuần 14 → API trả về lỗi `"NoAssessmentWeek"` vì `weekType = 'none'`
- Sau: User ở tuần 14 → API tự động chuyển về tuần 12 → `weekType = 'questionnaire'` → không bị chặn

---

### 4. POST `/api/assessments/submit`

**File**: `src/api/assessments.ts` (dòng ~684)

**Thay đổi**:
```typescript
let nowWeek = AssessmentScheduler.computeWeekNumber(submitUser.created_at, nowJST);
// Normalize weekNumber: if > 12, automatically convert to 12
if (nowWeek > 12) {
  nowWeek = 12;
}
const nowType = AssessmentScheduler.getWeekType(nowWeek);
```

**Kết quả**:
- Trước: User ở tuần 14 → API trả về lỗi `"NoAssessmentWeek"` vì `weekType = 'none'`
- Sau: User ở tuần 14 → API tự động chuyển về tuần 12 → `weekType = 'questionnaire'` → không bị chặn

---

## Logic normalize

Tất cả các API đều áp dụng logic normalize tương tự:

```typescript
// Nếu weekNumber > 12, tự động chuyển về 12
if (weekNumber > 12) {
  weekNumber = 12;
}
```

**Lý do chọn tuần 12**:
- Tuần 12 là tuần cuối cùng trong chu kỳ assessment (questionnaire week)
- Tuần 12 có đầy đủ câu hỏi và dữ liệu assessment
- Đảm bảo user vẫn có thể tiếp tục sử dụng tính năng assessment sau tuần 12

## Tác động

### Tích cực
- User ở tuần 14+ vẫn có thể xem và làm assessment
- Không còn lỗi `"NoAssessmentWeek"` cho user ở tuần > 12
- Dữ liệu assessment được lưu với `weekNumber = 12`, dễ quản lý và truy vấn

### Lưu ý
- Tất cả user ở tuần > 12 sẽ được xử lý như tuần 12
- Dữ liệu assessment sẽ được lưu với `weekNumber = 12` thay vì tuần thực tế
- Frontend cần lưu ý khi hiển thị tuần cho user (có thể hiển thị "Tuần 12+" thay vì tuần thực tế)

## Testing

### Test cases

1. **User ở tuần 14 gọi `/api/assessments/questions?weekNumber=14`**
   - ✅ Kỳ vọng: Trả về câu hỏi của tuần 12
   - ✅ Kỳ vọng: `effectiveWeekNumber = 12` trong response

2. **User ở tuần 14 gọi `/api/assessments/status?userId=X`**
   - ✅ Kỳ vọng: `weekNumber: 12` trong response
   - ✅ Kỳ vọng: `weekType: 'questionnaire'` hoặc `'chat'` (không phải `'none'`)

3. **User ở tuần 14 gọi `/api/assessments/answers/save`**
   - ✅ Kỳ vọng: Không bị lỗi `"NoAssessmentWeek"`
   - ✅ Kỳ vọng: Có thể lưu answer thành công

4. **User ở tuần 14 gọi `/api/assessments/submit`**
   - ✅ Kỳ vọng: Không bị lỗi `"NoAssessmentWeek"`
   - ✅ Kỳ vọng: Có thể submit assessment thành công

## Migration

Không cần migration database vì thay đổi này chỉ ảnh hưởng đến logic xử lý trong code, không thay đổi schema.

## Ngày thực hiện

- **Ngày**: 2025-01-XX
- **Người thực hiện**: AI Assistant
- **Review**: Pending

## Related Files

- `src/api/assessments.ts` - Tất cả các API endpoints đã được cập nhật

