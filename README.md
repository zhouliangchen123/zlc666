# 智能对话助手

基于通义千问的智能对话Web应用，支持实时时间查询和多轮对话。

## 功能特性

- 🤖 基于通义千问大模型的智能对话
- ⏰ 全球各地区实时时间查询（北京、上海、东京、纽约、伦敦等12个城市）
- 💬 多轮对话，上下文保持
- 📝 Markdown格式回复支持
- 💾 对话历史本地存储
- 🎨 精美的渐变UI设计

## 技术栈

- 前端：HTML5 + CSS3 + JavaScript
- AI服务：阿里云通义千问（DashScope API）
- Markdown渲染：marked.js

## 快速开始

### 方法一：直接打开（推荐）

1. **双击打开** `index.html` 文件
2. 即可开始使用，无需安装任何依赖！

> ⚠️ 如果遇到"跨域访问被阻止"错误，请使用方法二。

### 方法二：使用本地服务器

如果你的浏览器阻止了跨域请求，请使用本地HTTP服务器：

**使用 Python（推荐）：**
```bash
cd 智能对话1-小程序
python -m http.server 8000
```

然后访问：http://localhost:8000

**使用 Node.js：**
```bash
cd 智能对话1-小程序
npx serve
```

然后访问：http://localhost:3000

## 项目结构

```
智能对话1-小程序/
├── index.html          # 前端页面
├── style.css           # 样式文件
├── app.js              # 前端逻辑（包含API Key配置）
├── backend/            # 可选后端服务（已不再需要）
└── README.md           # 项目说明
```

## 配置 API Key

API Key 已预配置在 `app.js` 文件中。如需更换，请编辑 `app.js` 文件顶部：

```javascript
const API_KEY = '你的API Key';
```

## 使用说明

1. 在输入框中输入你的问题，按 Enter 或点击发送按钮
2. 点击左侧时钟图标可以查看全球各地区实时时间
3. 点击右上角清除按钮可以清空对话历史

## 注意事项

- 确保你的网络可以访问阿里云 API（https://dashscope.aliyuncs.com）
- 阿里云 API 有免费额度，超出后会产生费用
- 对话历史存储在浏览器 localStorage 中，清除浏览器数据会丢失历史
- 如果遇到跨域问题，请使用本地服务器打开（方法二）