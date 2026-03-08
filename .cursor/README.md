# Cursor Rules & Workflows - Kunisima LINE v7.3

Hệ thống hướng dẫn AI Coding Agent cho dự án ứng dụng chat AI

## 🏗️ Cấu Trúc

```
.cursor/
├── rules/
│   ├── always-apply/     # Rules luôn áp dụng khi code
│   ├── conditional/      # Rules chỉ áp dụng trong điều kiện cụ thể  
│   └── manual/          # Rules chỉ khi được yêu cầu
├── workflows/
│   ├── development/     # Workflows phát triển tính năng
│   ├── medical/        # Workflows đặc biệt cho component y tế
│   └── quality/        # Workflows đảm bảo chất lượng
└── README.md          # File này
```

## 🎯 Cách Sử Dụng

### Always Apply Rules (Luôn Áp Dụng)
**Khi nào**: Mọi lúc khi viết code
**Cách kích hoạt**: Tự động bởi Cursor
**Files:**
- `typescript-standards.md` - Tiêu chuẩn TypeScript và coding conventions
- `security-medical.md` - Bảo mật dữ liệu y tế
- `component-structure.md` - Cấu trúc React component chuẩn
- `imports-organization.md` - Sắp xếp import statements

### Conditional Rules (Có Điều Kiện)
**Khi nào**: Dựa trên file patterns hoặc context
**Cách kích hoạt**: Tự động khi match điều kiện
**Files:**
- `medical-data-validation.md` - Khi xử lý dữ liệu bệnh nhân
- `performance-thresholds.md` - Khi component có vấn đề hiệu suất
- `testing-requirements.md` - Dựa trên loại component

### Manual Rules & Workflows (Thủ Công)
**Khi nào**: Khi developer chỉ định cụ thể
**Cách kích hoạt**: Chọn manual trong Cursor
**Files:**
- Development workflows: Tạo feature, refactor code
- Medical workflows: Component y tế đặc biệt
- Quality workflows: Code review, testing

## 📋 Hướng Dẫn Task Cụ Thể

### 🆕 Tạo Component Mới
```
1. Chọn workflow: development/component-creation.md
2. Apply rules: always-apply/* + conditional/testing-requirements.md
3. Nếu medical component: thêm medical/medical-component-creation.md
```

### 🔧 Sửa Bug
```
1. Apply: always-apply/typescript-standards.md
2. Nếu liên quan data: conditional/medical-data-validation.md
3. Workflow: quality/bug-fix-checklist.md
```

### 🏥 Tính Năng Y Tế
```
1. Workflow: medical/medical-feature-development.md
2. Apply: always-apply/security-medical.md
3. Conditional: medical-data-validation.md + testing-requirements.md
```

### ⚡ Tối Ưu Performance
```
1. Workflow: development/performance-optimization.md
2. Apply: conditional/performance-thresholds.md
3. Test: quality/performance-testing.md
```

## 🚨 Ưu Tiên Rules

### High Priority (Luôn kiểm tra)
- Security medical data
- TypeScript standards
- Component structure

### Medium Priority (Kiểm tra khi liên quan)
- Performance thresholds
- Medical data validation
- Testing requirements

### Low Priority (Khi có thời gian)
- Code style improvements
- Documentation updates
- Refactoring suggestions

## 💡 Tips Sử Dụng

1. **Cho Developer Mới**: Bắt đầu với always-apply rules
2. **Cho Medical Features**: Luôn check medical/ workflows
3. **Cho Performance**: Sử dụng conditional/performance-thresholds.md
4. **Cho Code Review**: Sử dụng quality/code-review-checklist.md

## 🔄 Cập Nhật Rules

Rules này được sync với Vietnamese documentation trong `docs-vi/`:
- 03_tieu_chuan_code.md → always-apply & conditional rules
- 04_huong_dan_trien_khai.md → workflows
- 02_thiet_ke_va_phong_cach_code.md → component & design rules

**Khi update docs → update corresponding rules**

---
Version: v7.3 | Medical App Specialized | Vietnamese Project 