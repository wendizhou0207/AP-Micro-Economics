# AP Microeconomics AI 实时批改部署指南 (Cloudflare Worker)

本应用支持两种 AI 在线批改模式：
1. **方式 A（推荐，团队/免暴露 Key）：Cloudflare Worker 代理** — 将 `GEMINI_API_KEY` 安全保存在 Cloudflare Worker Secrets 中，前端只需填写 Worker URL（和可选访问口令）。
2. **方式 B（零部署，个人快速使用）：Direct API Key** — 直接在网页弹窗的设置中填入你的 Google Gemini API Key 或 OpenAI 兼容 Key，即可立即在浏览器端完成实时批改。

## 部署 Cloudflare Worker（约 3 分钟）

1. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → **Create Worker**。
2. 命名（例如 `ap-micro-grader`），点击 **Deploy** 后进入 **Edit code**。
3. 将本目录 `cloudflare_worker/worker.js` 的全部内容粘贴进去并点击 **Deploy**。
4. 进入该 Worker 的 **Settings → Variables and Secrets**，添加：
   - `GEMINI_API_KEY`（Type: **Secret**）：从 [Google AI Studio](https://aistudio.google.com/apikey) 获取的 API Key。
   - `ACCESS_PASSCODE`（Type: **Secret**，可选）：自定义访问口令，防止他人盗用额度。
5. 复制你的 Worker URL（例如 `https://ap-micro-grader.your-name.workers.dev`），粘贴到网页 `✦ AI 实时批改` 弹窗的设置中，点击 **测试连接 (Test Connection)** 即可使用！
