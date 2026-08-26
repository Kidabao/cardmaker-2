# 3D 名片產生器 · 3D Business Card Generator

上傳正反面圖片 → 即時預覽 3D 名片（傾斜＋翻面）→ 匯出可嵌入 Framer 的單一 HTML。

## 本機開發 Local dev
    npm install
    npm run dev      # http://localhost:5173
    npm run build    # 產出 dist/

## 部署到 Vercel（推薦）
1. 把這個資料夾推到一個 GitHub repo。
2. vercel.com → Add New → Project → 匯入該 repo。
3. Framework 自動辨識為 Vite；Build `npm run build`、Output `dist`（vercel.json 已設好）。
4. 按 Deploy，得到 xxx.vercel.app 網址；之後每次 push 自動重新部署。

## 部署到 Netlify（替代）
- Build command: npm run build
- Publish directory: dist

## 功能
- 上傳正反面圖片，名片比例自動跟隨圖片（不裁切）
- 圓角 / 陰影（窄·柔·無）/ 自動翻面 可調
- 匯出 HTML 已內嵌圖片，單一檔案即可用
- 「複製程式碼」可直接貼進 Framer 的 Embed（Type 選 HTML）

## Stack
Vite + React 18 + lucide-react。純前端、無後端、無需 API key。
