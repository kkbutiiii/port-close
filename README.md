# PortClose - 端口监控管理工具

<p align="center">
  <img src="screenshot.png" alt="PortClose Screenshot" width="800"/>
</p>

<p align="center">
  <a href="#功能特点">功能特点</a> •
  <a href="#安装">安装</a> •
  <a href="#使用说明">使用说明</a> •
  <a href="#开发">开发</a> •
  <a href="#技术栈">技术栈</a>
</p>

---

## 📖 简介

**PortClose** 是一个轻量、美观的桌面应用，用于实时监控系统端口占用情况。采用赛博朋克科技风格设计，帮助开发者快速查看前后端服务运行在哪个端口、是否被其他程序占用，并支持一键结束进程释放端口。

## ✨ 功能特点

- 🔍 **端口扫描** - 自动扫描系统所有占用的端口
- 👁️ **实时监控** - 每5秒自动刷新端口列表
- 📌 **端口收藏** - 将常用端口加入监控列表，快速查看
- 🔎 **智能搜索** - 支持按端口号、进程名、路径模糊匹配
- 📊 **排序功能** - 点击表头按端口、进程、PID、状态排序
- ⚡ **一键Kill** - 快速结束进程释放端口
- 🎨 **赛博朋克UI** - 霓虹发光效果、扫描线动画、脉冲效果
- 💾 **本地存储** - 监控列表自动保存到本地

## 🖼️ 界面预览

```
┌─────────────────────────────────────────────────────┐
│  🔌 PORT CLOSE                    [搜索栏] [刷新]   │
├──────────────────────────┬──────────────────────────┤
│  📊 全部端口 (n)          │  👁️ 监控端口 (m)          │
│  ┌────────────────────┐  │  ┌────────────────────┐  │
│  │ 8080  node        │  │  │ 3000 ⚡ React    │  │
│  │ 3000  node        │  │  │ 5000 ⚡ Flask    │  │
│  │ 5432  postgres    │  │  │    [×] Kill      │  │
│  │ ...               │  │  └────────────────────┘  │
│  └────────────────────┘  │                          │
│  [点击+添加到监控]        │  [拖拽排序]               │
└──────────────────────────┴──────────────────────────┘
```

## 📦 安装

### 下载预编译版本

前往 [Releases](../../releases) 页面下载最新版本的安装包。

### 从源码构建

#### 环境要求

- [Node.js](https://nodejs.org/) (v18 或更高)
- [Rust](https://www.rust-lang.org/tools/install) (最新稳定版)
- Windows: [Visual Studio Build Tools](https://visualstudio.microsoft.com/downloads/) (C++ 桌面开发工作负载)

#### 构建步骤

```bash
# 克隆仓库
git clone <repository-url>
cd port-close

# 安装前端依赖
npm install

# 构建生产版本
npm run tauri build
```

构建完成后，安装包位于 `src-tauri/target/release/bundle/` 目录。

## 🚀 使用说明

### 启动应用

双击运行 `PortClose.exe`，或从命令行启动：

```bash
./port-close.exe
```

### 基本操作

1. **查看端口列表**
   - 左侧显示所有占用端口的进程
   - 自动每5秒刷新一次

2. **搜索端口**
   - 在顶部搜索栏输入端口号、进程名或路径
   - 支持模糊匹配

3. **添加监控**
   - 在全部端口列表中点击 `+` 按钮
   - 该端口将显示在右侧监控列表中

4. **结束进程**
   - 在监控列表中点击 `⚡ Kill` 按钮
   - 确认弹窗后进程将被强制终止

5. **移除监控**
   - 点击监控项的 `✕` 按钮
   - 仅从监控列表移除，不影响实际进程

### 快捷键

| 快捷键 | 功能 |
|--------|------|
| `Ctrl + F` | 聚焦搜索栏 |
| `F5` | 手动刷新 |
| `Ctrl + Q` | 退出应用 |

## 🛠️ 开发

### 开发环境

```bash
# 安装依赖
npm install

# 运行开发模式（热重载）
npm run tauri dev
```

### 项目结构

```
port-close/
├── src/                    # React 前端源码
│   ├── components/         # UI 组件
│   ├── hooks/             # 自定义 Hooks
│   ├── styles/            # 样式文件
│   └── types/             # TypeScript 类型
├── src-tauri/             # Rust 后端
│   ├── src/               # Rust 源码
│   ├── icons/             # 应用图标
│   ├── Cargo.toml         # Rust 依赖
│   └── tauri.conf.json    # Tauri 配置
├── package.json           # Node.js 依赖
└── vite.config.ts         # Vite 配置
```

### 技术栈

- **前端**: React 18 + TypeScript + Vite
- **后端**: Rust + Tauri 2.0
- **系统信息**: sysinfo (Rust crate)
- **样式**: 自定义 CSS (赛博朋克主题)
- **构建**: Tauri CLI

### API 接口

#### `get_all_ports()`
获取所有占用端口的进程列表

**返回**: `Promise<PortInfo[]>`

```typescript
interface PortInfo {
  pid: number;           // 进程ID
  port: number;          // 端口号
  protocol: string;      // 协议 (TCP/UDP)
  process_name: string;  // 进程名
  process_path: string;  // 进程路径
  state: string;         // 状态 (LISTENING/ESTABLISHED/...)
}
```

#### `kill_process(pid: number)`
结束指定进程

**参数**:
- `pid`: 进程ID

**返回**: `Promise<KillResult>`

```typescript
interface KillResult {
  success: boolean;      // 是否成功
  message: string;       // 结果信息
}
```

#### `get_monitored_ports(pids: number[])`
获取指定PID的端口状态

**参数**:
- `pids`: 进程ID数组

**返回**: `Promise<PortInfo[]>`

## 📝 开发计划

- [x] 基础端口扫描功能
- [x] 赛博朋克风格UI
- [x] 进程结束功能
- [x] 端口监控列表
- [x] 搜索和排序
- [ ] 端口冲突检测
- [ ] 历史记录
- [ ] 快捷启动命令
- [ ] 端口占用趋势图表

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

1. Fork 本仓库
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送分支 (`git push origin feature/AmazingFeature`)
5. 创建 Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 详见 [LICENSE](LICENSE) 文件

## 🙏 致谢

- [Tauri](https://tauri.app/) - 构建跨平台桌面应用
- [React](https://react.dev/) - 用户界面库
- [sysinfo](https://github.com/GuillaumeGomez/sysinfo) - 系统信息获取
- [JetBrains Mono](https://www.jetbrains.com/lp/mono/) & [Orbitron](https://fonts.google.com/specimen/Orbitron) - 字体

---

<p align="center">
  Made with ❤️ by PortClose Team
</p>
