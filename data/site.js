// Site copy and configuration. Everything a visitor reads lives in /data,
// so the content can change without touching rendering or effects code.
// Values are either a plain string or { vi, en }.

export const LANGS = ["vi", "en"];
export const GH_USER = "thanhson0514";
export const EMAIL = "thanhson0514@gmail.com";

export const SOCIALS = [
  { id: "gh", label: "GitHub", href: "https://github.com/thanhson0514" },
  { id: "blog", label: "Tech Blog", href: "https://tech-blog.io/" },
  { id: "fb", label: "Facebook", href: "https://www.facebook.com/lethanhson0514/" },
  { id: "dc", label: "Discord", href: "https://discordapp.com/users/1082880576178114663" },
];

// Short facts shown next to the portrait. Add or reorder freely.
export const FACTS = [
  { k: { vi: "Vai trò", en: "Role" }, v: "Full Stack Developer" },
  { k: { vi: "Hiện tại", en: "Now" }, v: { vi: "Baezeni · 05/2023 → nay", en: "Baezeni · 05/2023 → now" } },
  { k: { vi: "Stack chính", en: "Main stack" }, v: "TypeScript · React · NestJS · MongoDB · Redis · Docker · Kubernetes" },
  { k: { vi: "Sắp tới", en: "Next" }, v: { vi: "Mở rộng sang hệ thống điện nhẹ và an toàn thông tin", en: "Expanding into low-voltage (ELV) systems and information security" }, next: true },
  { k: { vi: "Nơi ở", en: "Based in" }, v: { vi: "Hà Nội, Việt Nam", en: "Hanoi, Vietnam" } },
];

export const I18N = {
  vi: {
    pageTitle: "Lê Thanh Sơn · Full Stack Developer",
    skip: "Bỏ qua tới nội dung",
    nav: { hero: "Đầu trang", oss: "Mã nguồn mở", blog: "Blog", about: "Giới thiệu", exp: "Kinh nghiệm", work: "Dự án", skills: "Stack", awards: "Thành tựu", contact: "Liên hệ" },
    inspect: "Inspect", inspectOn: "Đang inspect · rê chuột lên bất kỳ phần tử nào · Esc để tắt",
    role: "Full stack developer · Hà Nội",
    lede: "Mình xây web app từ đầu đến cuối: giao diện React, API NestJS, MongoDB và Redis bên dưới, đóng gói bằng Docker và chạy trên Kubernetes. Sắp tới mở rộng sang hệ thống điện nhẹ và an toàn thông tin.",
    ctaWork: "Xem Plan Atlas", ctaContact: "Liên hệ",
    traceTitle: "Theo dõi một request",
    traceHint: "Chọn một request để xem nó đi qua từng tầng. Bấm vào tên node để xem phần mình đã làm ở đó.",
    traceNote: "Sơ đồ rút gọn từ hệ thống mình làm hằng ngày · thời gian là số minh hoạ",
    replay: "Chạy lại", total: "Tổng", blocked: "Bị chặn",
    nodeDid: "Phần mình làm", close: "Đóng",
    noWebgl: "Trình duyệt không bật được WebGL, nên sơ đồ 3D đang tắt. Bảng thời gian bên cạnh vẫn chạy bình thường.",
    aboutTitle: "Một người làm trọn từ giao diện tới hạ tầng",
    aboutText: "Mình bắt đầu bằng freelance từ 2021, qua Appota, IKAME, VSEC, rồi từ 2023 làm full stack ở Baezeni trên một nền tảng dữ liệu cho ngành xây dựng, nơi mình là người đóng góp nhiều nhất repo với khoảng 2.4K commit. Mình thích những hệ thống chạy ổn định, đo được và an toàn, nên bước tiếp theo là điện nhẹ và an toàn thông tin.",
    ghRepos: "Repo công khai", ghFollowers: "Người theo dõi", ghLast: "Push gần nhất",
    ghLoading: "Đang đọc GitHub…", ghErr: "GitHub đang giới hạn lượt gọi, thử lại sau.",
    expTitle: "Lịch sử commit của sự nghiệp",
    expDesc: "Mỗi công việc là một commit trên nhánh chính; freelance chạy song song từ 2021. Bấm một dòng để mở chi tiết.", scrollHint: "Cuộn để xem tiếp",
    now: "Đang làm", more: "Chi tiết", less: "Thu gọn",
    workTitle: "Những gì mình đã ship ở Baezeni",
    workDesc: "Một nền tảng quản lý dữ liệu dự án (CDE) cho ngành xây dựng. Mình làm full stack: giao diện React, API NestJS, hàng đợi, lưu trữ và triển khai. Viewer 3D, bản đồ và trợ lý AI là các tính năng trong đó.",
    workFoot: "Commit đếm từ git log 02/2024 → 12/2026 · số theo mảng ước tính theo từ khoá, có chồng lấn",
    commits: "commit",
    skillsTitle: "Stack theo tầng", skillsDesc: "Công cụ mình dùng hằng ngày, nhóm theo tầng của hệ thống. Rê chuột hoặc bấm vào một công cụ, hay một công việc, dự án, để nối dây giữa chúng.",
    usedIn: "Đã dùng ở", usedNone: "Dùng hằng ngày; chưa gắn với một dự án cụ thể trên trang này.", jobTag: "Công việc", projTag: "Dự án ở Baezeni",
    patchTool: (a, n) => `${a} → ${n} nơi`, patchPlace: (p, n) => `${p} ← ${n} công cụ`, toolsCount: (n) => `${n} công cụ`,
    nextTitle: "Đang mở rộng", nextDesc: "Hệ thống điện nhẹ và an toàn thông tin. Mục này sẽ được cập nhật khi có dự án thật.",
    ossTitle: "Mã nguồn mở", ossDesc: "Công cụ mình viết cho quy trình làm việc với Claude Code, viết bằng Rust, giấy phép MIT. Plan Atlas là dự án đang phát triển chính.",
    blogTitle: "Blog công nghệ", blogDesc: "Ngoài code, mình viết. Blog là nơi mình ghi lại những gì học được khi xây và vận hành phần mềm.",
    blogLabel: "Blog cá nhân", readBlog: "Đọc blog", latestPosts: "Bài mới nhất",
    visit: "Website", source: "Mã nguồn", watch: "Xem", films: "Video", alsoTool: "Công cụ khác",
    soundOn: "Có thuyết minh", soundOff: "Không tiếng",
    player: { play: "Phát", pause: "Tạm dừng", mute: "Tắt tiếng", unmute: "Bật tiếng", full: "Toàn màn hình", seek: "Tua video" }, speed: "tốc độ", videoErr: "Không tải được video. Xem trên website của dự án.",
    awardsTitle: "Thành tựu", awardsDesc: "Cúp, chứng chỉ và nghiên cứu từ thời sinh viên đến nay, trích từ CV.", viewCert: "Xem chứng chỉ",
    logTitle: "Hoạt động GitHub gần đây", logEmpty: "Chưa có hoạt động công khai gần đây.",
    ev: { push: (n, r) => `Push ${n || ""} commit · ${r}`, create: (t, r) => `Tạo ${t} · ${r}`, star: (r) => `Gắn sao · ${r}`, pr: (r) => `Pull request · ${r}` },
    ago: (m) => (m < 60 ? `${m} phút trước` : m < 1440 ? `${Math.round(m / 60)} giờ trước` : `${Math.round(m / 1440)} ngày trước`),
    callTitle: "Cần một full stack dev?",
    callDesc: "Mình nhận việc từ giao diện, API đến hạ tầng triển khai. Gửi email là cách chắc chắn nhất.",
    copy: "Sao chép", copied: "Đã chép", copyFail: "Chép thủ công",
    foot: "© 2026 Lê Thanh Sơn · Hà Nội",
    locale: "vi-VN",
  },
  en: {
    pageTitle: "Lê Thanh Sơn · Full Stack Developer",
    skip: "Skip to content",
    nav: { hero: "Top", oss: "Open source", blog: "Blog", about: "About", exp: "Experience", work: "Projects", skills: "Stack", awards: "Achievements", contact: "Contact" },
    inspect: "Inspect", inspectOn: "Inspecting · hover any element · Esc to stop",
    role: "Full stack developer · Hanoi",
    lede: "I build web apps end to end: React on the front, NestJS behind it, MongoDB and Redis underneath, packaged with Docker and run on Kubernetes. Next, I'm expanding into low-voltage systems and information security.",
    ctaWork: "See Plan Atlas", ctaContact: "Contact",
    traceTitle: "Trace a request",
    traceHint: "Pick a request and watch it pass through each layer. Click a node name to see what I built there.",
    traceNote: "Simplified from the system I work on daily · timings are illustrative",
    replay: "Replay", total: "Total", blocked: "Blocked",
    nodeDid: "What I built", close: "Close",
    noWebgl: "WebGL isn't available in this browser, so the 3D diagram is off. The timing table still runs.",
    aboutTitle: "One person from the interface down to the infrastructure",
    aboutText: "I started freelancing in 2021, went through Appota, IKAME and VSEC, and since 2023 I've been full stack at Baezeni on a data platform for the construction industry, where I'm the top contributor in the repo with about 2.4K commits. I like systems that run steadily, can be measured and stay secure, so low-voltage systems and information security are my next step.",
    ghRepos: "Public repos", ghFollowers: "Followers", ghLast: "Last push",
    ghLoading: "Reading GitHub…", ghErr: "GitHub rate limit hit, try again later.",
    expTitle: "A commit history of my career",
    expDesc: "Each job is a commit on the main branch; freelance runs alongside since 2021. Click a row to open it.", scrollHint: "Scroll to continue",
    now: "Current", more: "Details", less: "Collapse",
    workTitle: "What I shipped at Baezeni",
    workDesc: "A project data platform (CDE) for the construction industry. I work full stack on it: React UI, NestJS API, queues, storage and deployment. The 3D viewer, maps and AI assistant are features inside it.",
    workFoot: "Commits from git log 02/2024 → 12/2026 · per-area counts are keyword estimates and overlap",
    commits: "commits",
    skillsTitle: "Stack by layer", skillsDesc: "Tools I use every day, grouped by system layer. Hover or tap a tool, or a job or project, to patch the wires between them.",
    usedIn: "Used in", usedNone: "Daily tool; not tied to a specific project on this page.", jobTag: "Jobs", projTag: "Projects at Baezeni",
    patchTool: (a, n) => `${a} → ${n} place${n === 1 ? "" : "s"}`, patchPlace: (p, n) => `${p} ← ${n} tool${n === 1 ? "" : "s"}`, toolsCount: (n) => `${n} tools`,
    nextTitle: "Expanding into", nextDesc: "Low-voltage (ELV) systems and information security. This block will be updated as real projects land.",
    ossTitle: "Open source", ossDesc: "Tools I wrote for my own Claude Code workflow, in Rust under the MIT license. Plan Atlas is the main project in development.",
    blogTitle: "Tech blog", blogDesc: "Besides code, I write. The blog is where I note down what I learn while building and running software.",
    blogLabel: "Personal blog", readBlog: "Read the blog", latestPosts: "Latest posts",
    visit: "Website", source: "Source", watch: "Watch", films: "Films", alsoTool: "Also",
    soundOn: "Narrated", soundOff: "No sound",
    player: { play: "Play", pause: "Pause", mute: "Mute", unmute: "Unmute", full: "Fullscreen", seek: "Seek" }, speed: "speed", videoErr: "The video didn't load. Watch it on the project site.",
    awardsTitle: "Achievements", awardsDesc: "Trophies, certificates and research from university to now, taken from my CV.", viewCert: "View certificate",
    logTitle: "Recent GitHub activity", logEmpty: "No recent public activity.",
    ev: { push: (n, r) => `Pushed ${n || ""} commit${n === 1 ? "" : "s"} · ${r}`, create: (t, r) => `Created ${t} · ${r}`, star: (r) => `Starred · ${r}`, pr: (r) => `Pull request · ${r}` },
    ago: (m) => (m < 60 ? `${m}m ago` : m < 1440 ? `${Math.round(m / 60)}h ago` : `${Math.round(m / 1440)}d ago`),
    callTitle: "Need a full stack dev?",
    callDesc: "I take work from the interface and the API down to deployment infrastructure. Email is the surest way to reach me.",
    copy: "Copy", copied: "Copied", copyFail: "Copy manually",
    foot: "© 2026 Lê Thanh Sơn · Hanoi",
    locale: "en-US",
  },
};

// Other open-source tools (Plan Atlas has its own block below).
export const OSS = [
  { name: "cc-monitor", stack: "Rust · Tauri · MIT", site: "https://cc-monitor.online/", repo: "https://github.com/wik1ngst-1103/cc-monitor",
    cmd: ["$ cc-monitor", "sessions · sub-agents · workflows · MCP"],
    desc: { vi: "Trung tâm điều khiển desktop cho Claude Code: theo dõi session, sub-agent, workflow và tác vụ nền theo thời gian thực; quản lý skill, plugin, MCP server và agent.",
            en: "Desktop control center for Claude Code: watch sessions, sub-agents, workflows and background tasks live; manage skills, plugins, MCP servers and agents." } },
];

// Tech blog, promoted in its own band right after the open-source section.
export const BLOG = {
  name: "tech-blog.io", host: "tech-blog.io", site: "https://tech-blog.io/",
  cmd: ["$ open https://tech-blog.io", "notes · deep dives · lessons from production"],
  desc: { vi: "Bài viết về công nghệ: ghi chép, phân tích kỹ thuật và kinh nghiệm rút ra từ những hệ thống mình làm hằng ngày.",
          en: "Writing about technology: notes, technical deep dives and lessons from the systems I work on every day." },
};

// Plan Atlas: the open-source project in active development. Copy follows its README.
// Videos are served from the project's own site so the portfolio repo stays small.
const PA_MEDIA = "https://wik1ngst-1103.github.io/plan-atlas/assets/video/";
export const PLAN_ATLAS = {
  name: "Plan Atlas",
  stack: "Rust · Svelte · SQLite · MCP · MIT",
  site: "https://wik1ngst-1103.github.io/plan-atlas/",
  repo: "https://github.com/wik1ngst-1103/plan-atlas",
  status: { vi: "Đang phát triển", en: "In development" },
  tagline: { vi: "Mọi việc agent làm đều truy được về một yêu cầu trong spec, và có bằng chứng.",
             en: "Everything an agent does traces back to a requirement in a spec, with evidence." },
  principles: [
    { t: { vi: "Mọi việc bắt đầu từ một spec đã chốt", en: "Every change starts from an agreed spec" },
      d: { vi: "Tính năng, sửa lỗi hay nâng thư viện đều bắt đầu từ một spec đã đồng ý; plan, việc và các session sau truy được về các yêu cầu trong đó.",
           en: "A feature, a bug fix or a library bump all start from a spec you agreed to; plans, tasks and later sessions trace back to its requirements." } },
    { t: { vi: "Xong hay chưa là do bằng chứng", en: "Done is decided by evidence" },
      d: { vi: "Trạng thái của mỗi yêu cầu suy ra từ commit có thật, lệnh kiểm tra được thấy chạy qua hoặc xác nhận của chính bạn, không từ lời agent nói đã xong.",
           en: "Each requirement's status comes from real commits, checks seen passing or your own confirmation, not from the agent saying it's done." } },
  ],
  // Requirement states, in the order the coverage tab derives them.
  ladder: [
    { s: "uncovered", d: { vi: "chưa có việc nào cover", en: "no task covers it yet" } },
    { s: "planned", d: { vi: "một task cover FR-002, đang làm", en: "a task covers FR-002, in progress" } },
    { s: "claimed", d: { vi: "agent báo xong, chưa kiểm được gì", en: "the agent says done, nothing checked" } },
    { s: "implemented", d: { vi: "commit có thật trong git", en: "a real commit found in git" } },
    { s: "verified", d: { vi: "hook thấy cargo test chạy qua", en: "the hook saw cargo test pass" } },
  ],
  ladderNote: { vi: "Một yêu cầu đi qua các trạng thái này; chỉ khi mọi yêu cầu đều verified thì tính năng mới hội tụ.",
                en: "A requirement moves through these states; a feature converges only when every requirement is verified." },
  facts: [
    { n: "1", l: { vi: "file thực thi Rust: web, MCP, hook, cài đặt", en: "Rust binary: web, MCP, hooks, installer" } },
    { n: "21", l: { vi: "công cụ MCP", en: "MCP tools" } },
    { n: "10", l: { vi: "skill cho từng bước quy trình", en: "skills, one per workflow step" } },
    { n: "127.0.0.1", l: { vi: "chỉ chạy cục bộ, không gửi dữ liệu ra ngoài", en: "local only, no data leaves the machine" } },
  ],
  films: [
    { id: "intro", len: "0:43", muted: true,
      title: { vi: "Một yêu cầu, từ spec tới đã xác minh", en: "One requirement, start to verified" },
      lead: { vi: "Bốn mươi giây, không tiếng: một yêu cầu trong spec, việc đáp ứng nó, và lệnh kiểm tra được thấy chạy qua.",
              en: "Forty seconds, no sound: a requirement in the spec, the task that covers it, the check seen passing." },
      src: { vi: PA_MEDIA + "plan-atlas-intro-vi.mp4", en: PA_MEDIA + "plan-atlas-intro.mp4" },
      poster: { vi: PA_MEDIA + "plan-atlas-intro-vi-poster.webp", en: PA_MEDIA + "plan-atlas-intro-poster.webp" } },
    { id: "workflow", len: "2:17", muted: false,
      title: { vi: "Quy trình và kiến trúc", en: "The workflow and the architecture" },
      lead: { vi: "Hơn hai phút, có thuyết minh: ba đường vào một spec, năm bước và vòng hội tụ, cách kiểm bằng chứng, và file thực thi Rust bên dưới.",
              en: "Just over two minutes, with voice: three paths to a spec, five steps and the converge loop, how evidence is checked, and the Rust binary underneath." },
      src: { vi: PA_MEDIA + "plan-atlas-workflow-vi.mp4", en: PA_MEDIA + "plan-atlas-workflow-en.mp4" },
      poster: { vi: PA_MEDIA + "plan-atlas-workflow-vi-poster.webp", en: PA_MEDIA + "plan-atlas-workflow-en-poster.webp" } },
  ],
};
