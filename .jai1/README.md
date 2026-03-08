# JAI1 Documentation Framework

## Giới thiệu

JAI1 là một framework tài liệu được thiết kế để chuẩn hóa và tự động hóa việc tạo tài liệu cho các dự án. Framework này giúp:

- **Đồng nhất cấu trúc tài liệu** across tất cả các dự án
- **Tự động tạo template** cho các loại tài liệu phổ biến
- **Dễ dàng khởi tạo** tài liệu cho dự án mới
- **Đồng bộ cập nhật** khi framework được cải tiến

## Cấu trúc Framework

```
.jai1/
├── README.md              # File này - giới thiệu framework
├── base-docs/         # Chứa các template cơ sở
│   ├── README.md         # Template cho README dự án
│   ├── docs-readme-template.md # Template cho docs/README.md
│   ├── adr-template.md   # Template cho Architecture Decision Records
│   ├── api-readme-template.md  # Template cho API documentation
│   ├── guide-template.md # Template cho guides
│   ├── feature-template.md # Template cho tài liệu tính năng
│   ├── bugfix-template.md # Template cho tài liệu bug fix
│   ├── changelog-template.md # Template cho change log
│   ├── release-notes-template.md # Template cho release notes
│   ├── diagram-template.md # Template cho diagrams
│   └── project-structure-template.md  # Template mô tả cấu trúc dự án
├── rules-templates/       # Chứa các template quy tắc tài liệu
│   ├── usage-rules.md    # Template quy tắc sử dụng tài liệu
│   └── update-rules.md   # Template quy tắc cập nhật tài liệu
└── sync-docs.sh          # Script đồng bộ tài liệu
```

## Cách sử dụng

### Khởi tạo tài liệu cho dự án mới

1. **Chạy script đồng bộ:**

   ```bash
   ./.jai1/sync-docs.sh
   ```

2. **Script sẽ tự động:**
   - Tạo cấu trúc thư mục `docs/` đầy đủ theo tiêu chuẩn
   - Copy các template từ `.jai1/base-docs/` vào vị trí tương ứng
   - Tạo `docs/README.md` để giới thiệu cấu trúc tài liệu cho developers
   - Tạo template files trong mỗi thư mục để hướng dẫn sử dụng
   - Copy quy tắc tài liệu từ `.jai1/rules-templates/`
   - Tạo ADR đầu tiên về việc áp dụng tiêu chuẩn tài liệu
   - Chỉ copy nếu file đích chưa tồn tại (không ghi đè)

### Cập nhật framework

Khi framework JAI1 được cập nhật:

1. **Pull changes** từ repository chính
2. **Chạy lại script đồng bộ** để cập nhật templates mới
3. **Review và merge** các thay đổi cần thiết vào tài liệu hiện có

### Tùy chỉnh templates

Bạn có thể tùy chỉnh templates trong `.jai1/base-docs/` và `.jai1/rules-templates/` để phù hợp với nhu cầu cụ thể của tổ chức/team.

### Quy tắc tài liệu

Framework JAI1 bao gồm hệ thống quy tắc tài liệu để đảm bảo tính nhất quán và chất lượng:

- **Usage Rules** (`docs/rules/usage-rules.md`): Hướng dẫn developers cách sử dụng hiệu quả hệ thống tài liệu
- **Update Rules** (`docs/rules/update-rules.md`): Quy tắc và quy trình cập nhật tài liệu

Các quy tắc này giúp team duy trì tài liệu luôn cập nhật và chính xác.

### Workflows tự động hóa

Framework JAI1 cung cấp hệ thống workflows toàn diện với role-based access control:

#### Project Setup Workflows

- **Legacy Project Update** (`.jai1/base-rules/workflows/update-legacy-project-docs.md`): Hướng dẫn cập nhật tài liệu cho dự án có sẵn source code nhưng thiếu tài liệu
- **New Project Initialization** (`.jai1/base-rules/workflows/init-new-project-docs.md`): Hướng dẫn khởi tạo tài liệu hoàn chỉnh cho dự án mới từ đầu

#### Framework Management (Framework Architects)

- **Framework Setup** (`.jai1/base-rules/workflows/setup-jai1-framework-rules.md`): Thiết lập và quản lý JAI1 framework rules cho teams
- **Framework Deployment** (`.jai1/base-rules/framework-management/deploy-framework-updates.md`): Triển khai updates framework across multiple teams

#### Development Workflows (Developers & above)

- **Feature Development** (`.jai1/base-rules/development-workflows/feature-development-with-docs.md`): Phát triển feature với documentation đầy đủ

#### Team Management (Team Leads & above)

- **Team Onboarding** (`.jai1/base-rules/team-management/onboard-new-team-member.md`): Onboarding team members mới với JAI1 standards

Các workflows này được tối ưu cho small teams và tích hợp với các AI coding assistants như Cursor, Windsurf, và AugmentCode.

## Nguyên tắc thiết kế

- **Non-destructive**: Script không bao giờ ghi đè file đã tồn tại
- **Incremental**: Chỉ thêm những gì còn thiếu
- **Flexible**: Templates có thể được tùy chỉnh
- **Consistent**: Đảm bảo tính nhất quán across các dự án
- **Small Team Optimized**: Templates được tối ưu cho team nhỏ (2-8 người)
- **Minimal & Practical**: Tập trung vào tài liệu cần thiết, tránh phức tạp không cần thiết

## Hỗ trợ

Để biết thêm chi tiết về tiêu chuẩn tài liệu, xem `docs/PROJECT_DOCUMENTATION_STANDARD.md`.
