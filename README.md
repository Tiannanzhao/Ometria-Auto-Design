# Campaign Performance Dashboard

## 本地运行步骤

### 前提条件
需要安装 [Node.js](https://nodejs.org/)（建议 v18 或以上）

### 步骤

```bash
# 1. 进入项目文件夹
cd campaign-site

# 2. 安装依赖（只需第一次）
npm install

# 3. 启动本地开发服务器
npm run dev
```

启动后在浏览器打开 → http://localhost:5173

### 打包成静态网站（可部署）
```bash
npm run build
```
生成的文件在 `dist/` 文件夹，可以直接上传到任何静态托管服务。
