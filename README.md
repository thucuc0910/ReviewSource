# SQL Review Source

Web dashboard review source SQL trong thư mục hiện tại, chạy hoàn toàn local.

- Static checks: phát hiện nhanh các pattern SQL rủi ro phổ biến.
- Semantic review: phân tích heuristic để tạo nhận xét sâu hơn.
- Web UI: xem kết quả ngay trên trình duyệt, có nút refresh để quét lại.

## Vì sao chọn stack này

- Ngôn ngữ: `TypeScript`
  - Máy hiện tại đã có Node.js và npm sẵn.
  - Dễ dựng web server local bằng Node thuần, không cần framework nặng.
- Không cần API key:
  - Chạy hoàn toàn local.
  - Phù hợp môi trường nội bộ hoặc máy bị giới hạn Internet.

## Cài đặt

```powershell
npm.cmd install
Copy-Item .env.example .env
```

## Chạy web dashboard

```powershell
npm.cmd run build
node dist/index.js --path .
```

Sau đó mở trình duyệt tại:

```text
http://127.0.0.1:3210
```

Chạy với cổng khác:

```powershell
node dist/index.js --path . --port 4321
```

Chạy với dialect cụ thể:

```powershell
node dist/index.js --path . --dialect sqlserver
```

## Tùy chọn CLI

- `--path <dir>`: thư mục cần scan, mặc định là thư mục hiện tại.
- `--pattern <glob>`: thêm pattern file, có thể dùng nhiều lần.
- `--dialect <name>`: `generic`, `sqlserver`, `postgres`, `mysql`, `oracle`.
- `--host <value>`: host bind web server, mặc định `127.0.0.1`.
- `--port <value>`: cổng web server, mặc định `3210`.
- `--help`: xem hướng dẫn.

## Giao diện hiện tại

- Hero summary với tổng số file và issue theo mức độ.
- Card theo từng file SQL.
- Static findings với line và suggestion.
- Semantic findings và suggestions.
- Source preview mở rộng trực tiếp trên web.

## Gợi ý mở rộng tiếp

- Thêm filter theo severity hoặc tên file.
- Thêm parser theo dialect để bắt lỗi chính xác hơn.
- Thêm chế độ export JSON/SARIF.
- Thêm ignore file như `.sqlreviewignore`.
