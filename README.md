# Ducky

**Make coding feel easier.**

[![CI](https://github.com/Nguyentudung/ducky/actions/workflows/ci.yml/badge.svg)](https://github.com/Nguyentudung/ducky/actions/workflows/ci.yml)
[![Release](https://github.com/Nguyentudung/ducky/actions/workflows/release.yml/badge.svg)](https://github.com/Nguyentudung/ducky/actions/workflows/release.yml)
[![Latest release](https://img.shields.io/github/v/release/Nguyentudung/ducky?display_name=tag&sort=semver)](https://github.com/Nguyentudung/ducky/releases)
[![License](https://img.shields.io/github/license/Nguyentudung/ducky)](LICENSE)

Ducky là một workspace luyện lập trình chạy cục bộ, gọn nhẹ và đóng gói thành một binary Rust duy nhất. Ứng dụng khởi động HTTP server trên máy, tự mở giao diện web trong trình duyệt và lưu bài tập, mã nguồn, ghi chú trực tiếp vào workspace của bạn — không cố gắng trở thành một IDE đầy đủ.

## Chức năng chính

- **Dashboard luyện tập:** xem tổng số bài, trạng thái bài tập, hoạt động theo ngày, streak hiện tại/kỷ lục và biểu đồ thống kê tuần.
- **Quản lý bài tập:** tạo, tìm kiếm, lọc, sắp xếp, cập nhật trạng thái/độ khó/nền tảng/tag và xoá bài tập.
- **Workspace thật trên ổ đĩa:** tự tạo thư mục bài tập, `README.md` và file khởi đầu cho C, C++, Python, Rust, Java hoặc ngôn ngữ tự khai báo.
- **Trang chi tiết bài:** xem danh sách file, mở thư mục workspace, thêm file nguồn và tạo lại README từ template.
- **Template và ngôn ngữ:** quản lý template README/source và cấu hình ngôn ngữ mặc định cho bài mới.
- **Cài đặt cá nhân:** đổi workspace, theme Sáng/Tối/System, ngôn ngữ Việt/English và các tuỳ chọn bố cục file.
- **Lưu trữ bền vững:** metadata được lưu bằng SQLite; có migration cho dữ liệu phiên bản cũ và ghi nhận lịch sử truy cập/luyện tập.
- **An toàn filesystem:** tạo file không ghi đè, thao tác atomic và kiểm tra path traversal/symlink escape trước khi ghi hoặc xoá.
- **Giao diện hiện đại:** responsive, chuyển trang có animation, toast theo theme, lịch hoạt động kiểu GitHub và giao diện shadcn-inspired.

## Kiến trúc nhanh

- **Backend:** Rust, Axum, Tokio, SQLx/SQLite.
- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS và Radix UI primitives.
- **Đóng gói:** frontend được build vào `frontend/dist/`, sau đó Rust binary embed toàn bộ static assets để người dùng chỉ cần chạy một file.

## Highlights

- **Zero runtime dependencies**: End users only run one executable—no Node.js, npm, Rust, Docker, or external database required.
- **Real workspace files**: Source files (`C`, `C++`, `Python`, `Rust`, `Java`, plus custom languages) and `README.md` live directly in your chosen workspace folder.
- **SQLite metadata**: Problem metadata, statuses, recent history, languages, templates, and preferences persist in SQLite via SQLx.
- **Safe filesystem operations**: Atomic folder creation, non-overwriting file creation, path-traversal and symlink-escape protection, and non-destructive metadata deletion by default.
- **Clean local UI**: Light, Dark, and System themes; English and Vietnamese interface; fast filtering, search, sorting, and progressive-disclosure problem creation.

## Running Ducky

```bash
./ducky
```

By default, Ducky binds to `http://127.0.0.1:8090` and opens your default browser.

### CLI Flags & Environment Variables

| Flag | Environment Variable | Default | Description |
|---|---|---|---|
| `--host` | `DUCKY_HOST` | `127.0.0.1` | Bind address (loopback recommended) |
| `--port` / `-p` | `DUCKY_PORT` | `8090` | Listening port |
| `--no-open` | `DUCKY_NO_OPEN` | `false` | Do not auto-launch the browser |
| `--data-dir` | `DUCKY_DATA_DIR` | OS app data dir | Directory for `ducky.db` |
| `--workspace` | `DUCKY_WORKSPACE` | `~/Documents/Ducky` | Default problem workspace root |

## Workspace Structure

Depending on your workspace settings (`group_by_platform` and `file_layout`), Ducky generates structures like:

```text
workspace/
├── Codeforces/
│   ├── Two-Sum/
│   │   ├── README.md
│   │   ├── cpp/
│   │   │   └── main.cpp
│   │   └── rust/
│   │       └── main.rs
│   └── Problem-B/
│       ├── README.md
│       └── main.cpp
└── LeetCode/
    └── Binary-Search/
        ├── README.md
        └── solution.py
```

## Building from Source

Prerequisites (development/build only):
- Rust toolchain (`cargo`, `rustc`)
- Node.js & npm

```bash
# 1. Build the embedded frontend
cd frontend
npm ci
npm run build
cd ..

# 2. Build the release binary (embeds frontend/dist/)
cargo build --release
```

Or run `./scripts/build.sh`.

Mỗi push hoặc pull request đều được GitHub Actions kiểm tra tự động trên Linux, Windows và macOS. Workflow sẽ cài frontend dependencies, type-check/build giao diện, chạy toàn bộ Rust tests, build release binary và lưu binary của từng hệ điều hành làm artifact. Khi tạo tag dạng `v*`, workflow Release sẽ đóng gói thêm các bản Linux, Windows và macOS (Intel/Apple Silicon) rồi tạo GitHub Release.

## Documentation

- [API Contract](docs/api.md)
- [Configuration & Runtime Options](docs/configuration.md)
- [Workspace Behavior & File Generation](docs/workspace.md)
- [Development Guide](docs/development.md)
- [Security & Workspace Safety](docs/security.md)

## License

MIT — see [LICENSE](LICENSE).
