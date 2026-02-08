# PassForge

本地运行的密码生成器，使用加密安全随机源（CSPRNG），不上传任何数据。

## 功能

- 可配置长度（8–64 位，默认 16）
- 字符类型：小写、大写、数字、符号，可多选
- 可选：排除易混淆字符、不重复字符、至少 3 类字符
- 一键复制、再次生成
- 强度提示（弱 / 中 / 强 / 很强）

## 本地运行

纯静态站点，用任意 HTTP 服务器打开即可。

```bash
# 方式一：Python
python3 -m http.server 8080

# 方式二：Node (需先安装 npx)
npx serve .

# 方式三：直接打开
# 用浏览器打开 index.html（部分功能依赖现代浏览器）
```

然后在浏览器访问 `http://localhost:8080`（端口以实际为准）。

## 文件说明

| 文件 | 说明 |
|------|------|
| `index.html` | 页面结构 |
| `styles.css` | 样式与响应式布局 |
| `script.js` | 生成逻辑（`crypto.getRandomValues`）、复制、强度计算 |
| `PRD.md` | 产品需求文档 |

## 安全说明

- 随机数来自 `crypto.getRandomValues()`，符合 PRD 要求
- 密码仅在本地生成与展示，不经过任何服务器
