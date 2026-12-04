// The system diagram in the hero and the requests that travel through it.
//
// To extend later (low-voltage / security work), add a layer and its nodes,
// then a request whose hops pass through them. Example, kept commented out:
//
//   LAYERS: { id: "field", name: { vi: "Thiết bị", en: "Field devices" } }
//   NODES:  { id: "cam", layer: "field", x: -8, z: 2, label: "IP camera", tech: ["RTSP", "ONVIF"], did: {...} }
//           { id: "waf", layer: "edge",  x: 0,  z: -5, label: "WAF", tech: ["ModSecurity"], did: {...} }
//   REQUESTS: { id: "rtsp", method: "RTSP", path: "/stream/1", hops: [{ n: "cam", t: 0 }, ...], spans: [...] }
//
// Coordinates: x in [-14, 14], z in [-8, 8] on each plate. Times are in ms.

export const LAYERS = [
  { id: "client", name: "Client" },
  { id: "edge", name: { vi: "Biên · xác thực", en: "Edge · auth" } },
  { id: "app", name: { vi: "Ứng dụng", en: "Application" } },
  { id: "async", name: { vi: "Bất đồng bộ", en: "Async" } },
  { id: "data", name: { vi: "Dữ liệu", en: "Data" } },
  { id: "infra", name: { vi: "Hạ tầng", en: "Infrastructure" } },
];

export const NODES = [
  { id: "web", layer: "client", x: -4, z: 0, label: "React app", tech: ["React 18", "TypeScript", "Vite", "Zustand", "TanStack Query", "Ant Design"],
    did: { vi: "Phần lớn giao diện: quản lý tệp, phê duyệt, Gantt, widget chat AI, viewer 3D và bản đồ.", en: "Most of the UI: file management, approvals, Gantt, the AI chat widget, the 3D viewer and maps." } },
  { id: "nginx", layer: "edge", x: -10, z: -2, label: "nginx", tech: ["Reverse proxy", "WebSocket upgrade", "Blue/green"],
    did: { vi: "Cấu hình proxy, nâng cấp WebSocket và triển khai blue/green.", en: "Proxy config, WebSocket upgrades and blue/green deploys." } },
  { id: "guard", layer: "edge", x: 0, z: 2, label: "Auth guard", tech: ["JWT", "Passport", "OAuth 2.1 + PKCE", "Scoped tokens"],
    did: { vi: "Guard theo dự án và công ty, token cá nhân theo scope, OAuth cho MCP; đợt rà soát thêm các guard còn thiếu.", en: "Project and company guards, scoped personal tokens, OAuth for MCP; an audit that added missing guards." } },
  { id: "limit", layer: "edge", x: 10, z: -2, label: "Rate limit", tech: ["Token bucket", "Redis", "Per token · per company"],
    did: { vi: "Giới hạn lượt gọi theo token và theo công ty, lưu bộ đếm trên Redis có TTL.", en: "Rate limits per token and per company, counters on Redis with TTLs." } },
  { id: "api", layer: "app", x: -6, z: 0, label: "NestJS API", tech: ["NestJS 10", "CQRS", "Ports & Adapters", "Swagger", "class-validator"],
    did: { vi: "Backend 90 module: tệp và phiên bản, phê duyệt, LFS, tìm kiếm; tách command/query, adapter cho từng kho lưu trữ.", en: "A 90-module backend: files and versions, approvals, LFS, search; split commands and queries, adapters per store." } },
  { id: "ws", layer: "app", x: 9, z: 1, label: "WS gateway", tech: ["Socket.IO", "Redis adapter"],
    did: { vi: "Đẩy trạng thái tệp và tiến độ xử lý theo thời gian thực.", en: "Pushes file status and processing progress in real time." } },
  { id: "kafka", layer: "async", x: -8, z: 1, label: "Kafka", tech: ["Kafka", "CDC change stream", "Kafka UI"],
    did: { vi: "Dựng Kafka và CDC từ MongoDB change stream, sửa race condition khi tiêu thụ.", en: "Set up Kafka and CDC from MongoDB change streams, fixed a consumer race condition." } },
  { id: "bull", layer: "async", x: 7, z: -1, label: "BullMQ worker", tech: ["BullMQ", "Redis", "Retries · backoff"],
    did: { vi: "Hàng đợi xử lý tệp nặng, retry có backoff, báo tiến độ qua WebSocket.", en: "Queues for heavy file jobs, retries with backoff, progress over WebSockets." } },
  { id: "mongo", layer: "data", x: -10, z: 0, label: "MongoDB", tech: ["Mongoose", "Indexes", "Change streams"],
    did: { vi: "Thiết kế schema và index, dùng change stream làm nguồn sự kiện.", en: "Schema and index design, change streams as the event source." } },
  { id: "redis", layer: "data", x: 0, z: -2, label: "Redis", tech: ["Cache", "TTL", "Pub/Sub"],
    did: { vi: "Cache đọc, khoá phân tán, thêm TTL cho các key bị bỏ quên.", en: "Read cache, distributed locks, TTLs added to forgotten keys." } },
  { id: "minio", layer: "data", x: 10, z: 1, label: "MinIO", tech: ["S3 API", "Presigned URLs", "LFS"],
    did: { vi: "Lưu tệp lớn qua S3 API, lõi LFS theo kiến trúc hexagonal.", en: "Large files over the S3 API, a hexagonal LFS core." } },
  { id: "k8s", layer: "infra", x: -4, z: 0, label: "Kubernetes", tech: ["Docker", "Kustomize", "Private registry"],
    did: { vi: "Đóng gói service bằng Docker, chạy worker trên Kubernetes với Kustomize.", en: "Services packaged with Docker, workers on Kubernetes with Kustomize." } },
  { id: "ci", layer: "infra", x: 9, z: 0, label: "GitLab CI", tech: ["test → build → deploy", "Filebeat", "Kibana"],
    did: { vi: "Pipeline test, build, deploy và thu log về Kibana.", en: "The test, build, deploy pipeline and logs shipped to Kibana." } },
];

// hops: the path the packet takes, t = ms since the request started.
// spans: rows of the waterfall, [start, end] in ms.
export const REQUESTS = [
  { id: "read", method: "GET", path: "/api/projects", status: 200,
    note: { vi: "Đọc có cache: Redis trượt, đọc MongoDB rồi ghi lại cache.", en: "Cached read: Redis misses, MongoDB answers, the cache is refilled." },
    hops: [{ n: "web", t: 0 }, { n: "nginx", t: 1 }, { n: "guard", t: 2 }, { n: "api", t: 3 }, { n: "redis", t: 4 }, { n: "api", t: 5 },
           { n: "mongo", t: 6 }, { n: "api", t: 25 }, { n: "redis", t: 26 }, { n: "api", t: 27 }, { n: "nginx", t: 32 }, { n: "web", t: 34 }],
    spans: [
      { n: "nginx", name: "proxy", s: 0, e: 34 },
      { n: "guard", name: "jwt.verify", s: 1, e: 3 },
      { n: "api", name: "ProjectsQuery", s: 3, e: 31 },
      { n: "redis", name: "GET projects:*", s: 4, e: 5, tag: "miss" },
      { n: "mongo", name: "find + index", s: 6, e: 25 },
      { n: "redis", name: "SET ttl=300", s: 26, e: 27 },
    ] },
  { id: "upload", method: "POST", path: "/api/files", status: 202,
    note: { vi: "Tải tệp: trả 202 ngay, phần nặng chạy nền rồi đẩy trạng thái về qua WebSocket.", en: "Upload: answer 202 right away, run the heavy part in the background, push status back over WebSocket." },
    hops: [{ n: "web", t: 0 }, { n: "nginx", t: 1 }, { n: "guard", t: 2 }, { n: "api", t: 3 }, { n: "minio", t: 5 }, { n: "api", t: 36 },
           { n: "kafka", t: 38 }, { n: "bull", t: 42 }, { n: "minio", t: 44 }, { n: "bull", t: 110 }, { n: "ws", t: 114 }, { n: "web", t: 116 }],
    spans: [
      { n: "nginx", name: "stream body", s: 0, e: 40 },
      { n: "guard", name: "jwt + project guard", s: 1, e: 3 },
      { n: "api", name: "UploadCommand", s: 3, e: 39, tag: "202" },
      { n: "minio", name: "PUT object", s: 5, e: 36 },
      { n: "kafka", name: "file.uploaded", s: 37, e: 39 },
      { n: "bull", name: "process job", s: 42, e: 110 },
      { n: "ws", name: "emit status", s: 111, e: 116 },
    ] },
  { id: "brute", method: "POST", path: "/auth/login ×20", status: 429, blocked: "limit", burst: 6,
    note: { vi: "Dò mật khẩu: 20 lần đăng nhập trong 1 giây bị chặn ở rate limit, không chạm tới API.", en: "Password guessing: 20 logins in one second are stopped at the rate limiter and never reach the API." },
    hops: [{ n: "web", t: 0 }, { n: "nginx", t: 1 }, { n: "limit", t: 2 }],
    spans: [
      { n: "nginx", name: "proxy", s: 0, e: 3 },
      { n: "limit", name: "bucket empty", s: 1, e: 3, tag: "429" },
    ] },
];
