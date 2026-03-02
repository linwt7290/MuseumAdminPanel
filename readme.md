# Web App 项目文档

## 📋 项目简介

这是一个基于 Node.js + Express + AdminJS + MongoDB 的展品管理系统，提供管理后台和 REST API 接口。支持图片上传到 Cloudinary 和 AR Marker 上传到 Vuforia。

## 🏗️ 项目架构

本项目包含两个主要功能模块：

1. **AdminJS 管理后台** (`http://localhost:5000/admin`)
   - 提供网页管理界面
   - 管理展品数据（增删改查）
   - 上传图片和 AR Marker

2. **REST API** (`http://localhost:5000/get`)
   - 提供数据接口给外部客户端（Unity、移动端等）
   - 返回 JSON 格式的展品数据

---

## 📁 项目文件结构

```
web-app/
├── components/                    # AdminJS 前端组件（React/JSX）
│   ├── upload-image.jsx          # 多图片上传组件
│   ├── show-image.jsx            # 图片展示组件
│   ├── upload-marker.jsx         # AR Marker 上传组件
│   └── show-marker.jsx           # AR Marker 展示组件
│
├── server/                        # 服务端代码
│   ├── server.mjs                # 🚀 主入口文件
│   │
│   ├── config/                   # 配置模块
│   │   ├── database.mjs          # MongoDB 数据库连接配置
│   │   ├── cloudinary.mjs        # Cloudinary 图片存储配置
│   │   └── vuforia.mjs           # Vuforia AR 云识别配置
│   │
│   ├── models/                   # 数据模型（Mongoose Schema）
│   │   └── exhibitsModels.mjs    # 展品数据模型
│   │
│   ├── controllers/              # 控制器（API 业务逻辑）
│   │   └── exhibitsControllers.mjs  # 展品数据 API 控制器
│   │
│   ├── routes/                   # 路由配置
│   │   └── routes.mjs            # REST API 路由（供外部客户端使用）
│   │
│   ├── utils/                    # 工具函数
│   │   ├── vuforiaAPI.mjs        # Vuforia API 封装类
│   │   ├── cloudinaryHelper.mjs  # Cloudinary 图片删除工具
│   │   └── mongoosePatches.mjs   # AdminJS Mongoose 补丁（修复数组字段崩溃问题）
│   │
│   └── admin/                    # AdminJS 管理后台配置
│       ├── index.mjs             # AdminJS 主配置文件
│       ├── components.mjs        # 组件加载器配置
│       │
│       ├── resources/            # 资源配置
│       │   └── exhibits.mjs      # 展品资源配置（字段、显示规则）
│       │
│       └── actions/              # 数据操作钩子（Hooks）
│           ├── exhibitsNew.mjs   # 新建展品时的处理逻辑
│           ├── exhibitsEdit.mjs  # 编辑展品时的处理逻辑
│           └── exhibitsDelete.mjs # 删除展品时的处理逻辑
│
├── .env                          # 环境变量配置文件
├── package.json                  # 项目依赖配置
└── readme.md                     # 项目文档（本文件）
```

---

## 📄 文件功能详解

### 🔹 根目录

#### `components/` - AdminJS 前端组件
这些是 AdminJS 管理后台使用的 React 组件，用于自定义界面。

| 文件 | 功能 |
|------|------|
| `upload-image.jsx` | 多图片上传组件，用于上传展品的展示图片 |
| `show-image.jsx` | 图片展示组件，在查看页面显示已上传的图片 |
| `upload-marker.jsx` | AR Marker 上传组件（单张图片） |
| `show-marker.jsx` | AR Marker 展示组件，显示 Marker 识别图 |

---

### 🔹 `server/` 目录

#### `server.mjs` - 主入口文件
项目的启动文件，负责：
- 加载环境变量
- 初始化 Express 应用
- 连接数据库和第三方服务
- 挂载 AdminJS 和 API 路由
- 启动服务器

**代码结构：**
```javascript
1. 加载配置 (MongoDB, Cloudinary, Vuforia)
2. 创建 Express 应用
3. 挂载管理后台和 API 路由
4. 启动服务器监听端口 5000
```

---

#### `config/` - 配置模块
将第三方服务的初始化逻辑独立出来，便于管理和复用。

| 文件 | 功能 | 导出内容 |
|------|------|----------|
| `database.mjs` | MongoDB 数据库连接 | `connectDatabase(uri)` - 连接数据库的异步函数 |
| `cloudinary.mjs` | Cloudinary 图片云存储配置 | `configureCloudinary(config)` - 配置函数<br>`cloudinary` - Cloudinary SDK 实例 |
| `vuforia.mjs` | Vuforia AR 云识别初始化 | `initializeVuforia(accessKey, secretKey)` - 返回 VuforiaAPI 实例 |

---

#### `models/` - 数据模型
定义 MongoDB 数据结构（Mongoose Schema）。

| 文件 | 功能 |
|------|------|
| `exhibitsModels.mjs` | 展品数据模型，定义字段：<br>- `exhibitsName`: 展品名称<br>- `imageUrls`: 展品图片 URL 数组<br>- `description`: 展品描述<br>- `markerImageUrl`: AR Marker 图片 URL<br>- `vuforiaMarkerName`: Vuforia 云数据库中的 Marker ID |

---

#### `controllers/` - 控制器
处理 REST API 的业务逻辑。

| 文件 | 功能 |
|------|------|
| `exhibitsControllers.mjs` | 导出 `getExhibit(req, res)` 函数<br>根据查询参数 `exhibitsName` 返回展品数据<br>**用途：供 Unity 或其他客户端调用** |

---

#### `routes/` - 路由配置
定义 REST API 的 URL 路径。

| 文件 | 功能 |
|------|------|
| `routes.mjs` | 定义 API 路由：<br>`GET /get?exhibitsName=xxx` - 获取指定展品数据 |

**使用示例（Unity C#）：**
```csharp
string url = "http://localhost:5000/get?exhibitsName=展品A";
UnityWebRequest request = UnityWebRequest.Get(url);
await request.SendWebRequest();
```

---

#### `utils/` - 工具函数
封装常用的辅助功能。

| 文件 | 功能 |
|------|------|
| `vuforiaAPI.mjs` | 封装 Vuforia Web Services API<br>- 上传 Marker 到 Vuforia 云数据库<br>- 删除 Vuforia 云数据库中的 Marker |
| `cloudinaryHelper.mjs` | Cloudinary 图片管理工具<br>- `getPublicIdFromUrl(url)`: 从 URL 提取图片 ID<br>- `deleteCloudinaryImage(url)`: 删除 Cloudinary 图片 |
| `mongoosePatches.mjs` | 修复 AdminJS Mongoose 适配器的 bug<br>解决数组字段导致的崩溃问题（subProperties, type, reference） |

---

#### `admin/` - AdminJS 管理后台

##### `admin/index.mjs` - AdminJS 主配置
创建 AdminJS 实例，注册 Mongoose 适配器，加载资源配置。

##### `admin/components.mjs` - 组件加载器
注册前端 React 组件，提供给 AdminJS 使用。

##### `admin/resources/` - 资源配置
定义 AdminJS 中每个资源（数据表）的配置。

| 文件 | 功能 |
|------|------|
| `exhibits.mjs` | 展品资源配置：<br>- 定义字段的显示规则（列表/编辑/查看页面）<br>- 绑定自定义组件（上传图片、显示图片等）<br>- 关联 Action 钩子（新建/编辑/删除） |

**配置内容：**
- `properties`: 字段配置（哪些字段在哪些页面显示）
- `actions`: 绑定增删改查的钩子函数

##### `admin/actions/` - 数据操作钩子
在 AdminJS 执行增删改查操作时，自动触发的钩子函数。

| 文件 | 功能 | 触发时机 |
|------|------|----------|
| `exhibitsNew.mjs` | 新建展品时的处理逻辑 | 点击"创建"按钮提交表单时 |
| `exhibitsEdit.mjs` | 编辑展品时的处理逻辑 | 点击"保存"按钮提交表单时 |
| `exhibitsDelete.mjs` | 删除展品时的处理逻辑 | 点击"删除"按钮或批量删除时 |

**主要功能：**
- 上传图片到 Cloudinary
- 上传 Marker 到 Vuforia
- 删除旧图片/Marker
- 处理表单数据转换

---

## 🔧 环境变量配置

`.env` 文件包含以下配置：

```env
# MongoDB 数据库连接字符串
MONGODB_URI=mongodb+srv://...

# Cloudinary 图片云存储
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Vuforia AR 云识别
VUFORIA_SERVER_ACCESS_KEY=your_access_key
VUFORIA_SERVER_SECRET_KEY=your_secret_key
```

---

## 🚀 运行项目

### 安装依赖
```bash
npm install
```

### 启动服务器
```bash
node server/server.mjs
```

### 访问地址
- **管理后台**: http://localhost:5000/admin
- **API 接口**: http://localhost:5000/get?exhibitsName=xxx

---

## 📊 数据流程图

### 管理后台上传流程
```
用户在 AdminJS 上传图片/Marker
    ↓
exhibitsNew.mjs / exhibitsEdit.mjs 处理
    ↓
上传到 Cloudinary（图片存储）
    ↓
上传到 Vuforia（Marker 识别）
    ↓
保存 URL 和 ID 到 MongoDB
```

### Unity 客户端获取数据流程
```
Unity 发送 HTTP GET 请求
    ↓
routes.mjs 路由匹配
    ↓
exhibitsControllers.mjs 查询数据库
    ↓
返回 JSON 数据给 Unity
    ↓
Unity 解析数据，下载图片/Marker
```

---

## 🎯 为什么把管理后台和 API 放在一起？

这是一个常见且合理的架构模式：

✅ **共享数据模型** - 管理后台和 API 使用同一个数据库和模型
✅ **共享配置** - Cloudinary、Vuforia、MongoDB 配置复用
✅ **部署简单** - 只需要部署一个 Node.js 服务器
✅ **代码复用** - 工具函数（如图片删除）可以共享

如果项目规模扩大，可以拆分成：
- `admin-server`: 管理后台
- `api-server`: 供客户端调用的 API

---

## 📝 开发建议

### 添加新的展品字段
1. 修改 `server/models/exhibitsModels.mjs` 添加新字段
2. 修改 `server/admin/resources/exhibits.mjs` 配置字段显示规则

### 添加新的 API 接口
1. 在 `server/controllers/exhibitsControllers.mjs` 添加控制器函数
2. 在 `server/routes/routes.mjs` 添加路由规则

### 添加新的资源（数据表）
1. 在 `server/models/` 创建新的模型文件
2. 在 `server/admin/resources/` 创建新的资源配置
3. 在 `server/admin/index.mjs` 注册新资源

---

## 📚 技术栈

- **后端框架**: Express.js
- **数据库**: MongoDB + Mongoose
- **管理后台**: AdminJS
- **图片存储**: Cloudinary
- **AR 识别**: Vuforia Web Services
- **前端组件**: React (JSX)

---

## 📮 联系方式

如有问题，请联系开发者或提交 Issue。
