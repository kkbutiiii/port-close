# PortClose 开发文档

## 📋 开发环境配置

### 1. 安装必要工具

#### Windows

1. **安装 Node.js**
   - 下载: https://nodejs.org/ (建议 LTS 版本)
   - 验证: `node --version`

2. **安装 Rust**
   ```powershell
   # 使用 rustup 安装
   curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

   # 或从 https://rustup.rs/ 下载安装程序
   ```

3. **安装 Visual Studio Build Tools**
   - 下载: https://visualstudio.microsoft.com/downloads/
   - 选择 "Desktop development with C++" 工作负载
   - 或只安装 C++ 构建工具

4. **验证安装**
   ```bash
   node --version    # v18.x.x
   npm --version     # 9.x.x
   cargo --version   # 1.7x.x
   rustc --version   # 1.7x.x
   ```

### 2. 项目初始化

```bash
# 克隆仓库
git clone <repository-url>
cd port-close

# 安装依赖
npm install

# 安装 Tauri CLI
npm install -g @tauri-apps/cli
```

## 🚀 开发工作流

### 启动开发服务器

```bash
# 同时启动前端和后端（热重载）
npm run tauri dev

# 应用将在 http://localhost:1430 运行
# 桌面窗口自动打开
```

### 构建生产版本

```bash
# 构建可分发版本
npm run tauri build

# 输出位置:
# - 可执行文件: src-tauri/target/release/port-close.exe
# - 安装包: src-tauri/target/release/bundle/
```

### 单独构建

```bash
# 只构建前端
npm run build

# 只构建 Rust 后端
cd src-tauri
cargo build --release
```

## 📁 项目结构详解

```
port-close/
├── src/                          # React 前端
│   ├── components/               # UI 组件
│   │   ├── PortCard.tsx         # 端口卡片组件
│   │   ├── PortList.tsx         # 端口列表组件
│   │   ├── SearchBar.tsx        # 搜索栏组件
│   │   └── KillConfirmModal.tsx # Kill确认弹窗
│   ├── hooks/                    # 自定义 React Hooks
│   │   └── usePorts.ts          # 端口数据管理
│   ├── styles/                   # 样式文件
│   │   └── cyberpunk.css        # 赛博朋克主题
│   ├── types/                    # TypeScript 类型
│   │   └── port.ts              # 端口相关类型定义
│   ├── App.tsx                   # 主应用组件
│   └── main.tsx                  # 应用入口
├── src-tauri/                    # Rust 后端
│   ├── src/
│   │   └── main.rs              # 主程序（端口获取、Kill进程）
│   ├── icons/                    # 应用图标
│   ├── Cargo.toml               # Rust 依赖配置
│   ├── tauri.conf.json          # Tauri 配置
│   └── build.rs                 # 构建脚本
├── index.html                   # HTML 模板
├── package.json                 # Node.js 依赖
├── vite.config.ts              # Vite 配置
├── tsconfig.json               # TypeScript 配置
└── README.md                   # 项目说明
```

## 🔧 核心功能实现

### 1. 端口信息获取 (Rust)

位置: `src-tauri/src/main.rs`

```rust
#[tauri::command]
fn get_all_ports(state: State<AppState>) -> Result<Vec<PortInfo>, String> {
    // 使用 netstat -ano 获取端口信息
    let output = Command::new("netstat")
        .args(["-ano"])
        .output()?;

    // 解析输出并返回 PortInfo 列表
    // ...
}
```

**关键点**:
- Windows: 使用 `netstat -ano` 命令
- Linux/macOS: 可以改用 `lsof` 或解析 `/proc/net/tcp`
- 使用 `sysinfo` crate 获取进程详细信息

### 2. 进程结束 (Rust)

```rust
#[tauri::command]
fn kill_process(pid: u32) -> Result<KillResult, String> {
    // Windows: taskkill /F /PID <pid>
    // Unix: kill -9 <pid>
}
```

**注意**: 需要管理员权限才能结束系统进程

### 3. 状态管理 (React)

位置: `src/hooks/usePorts.ts`

```typescript
export function usePorts() {
  const [allPorts, setAllPorts] = useState<PortInfo[]>([]);
  const [monitoredPorts, setMonitoredPorts] = useState<MonitoredPort[]>([]);

  // 自动刷新（每5秒）
  useEffect(() => {
    const interval = setInterval(fetchPorts, 5000);
    return () => clearInterval(interval);
  }, []);

  // localStorage 持久化
  useEffect(() => {
    localStorage.setItem(MONITORED_PORTS_KEY, JSON.stringify(monitoredPorts));
  }, [monitoredPorts]);
}
```

## 🎨 UI 设计规范

### 配色方案

```css
:root {
  --bg-primary: #0a0a0f;      /* 深邃黑 */
  --bg-secondary: #12121a;    /* 次要黑 */
  --neon-cyan: #00f0ff;       /* 霓虹青 */
  --neon-pink: #ff00a0;       /* 霓虹粉 */
  --danger-red: #ff3366;      /* 警报红 */
  --success-green: #00ff88;   /* 成功绿 */
  --text-primary: #e0e0e0;    /* 主文字 */
  --text-secondary: #a0a0a0;  /* 次要文字 */
}
```

### 字体

- **标题**: Orbitron (科技感)
- **正文**: JetBrains Mono (等宽，适合显示数据)

### 动画效果

- **发光效果**: `box-shadow: 0 0 10px rgba(0, 240, 255, 0.5)`
- **扫描线**: CSS 渐变背景
- **脉冲动画**: `@keyframes pulse`

## 🐛 常见问题

### 1. 构建错误: `error calling dlltool`

**原因**: Windows GNU 工具链缺少 dlltool

**解决**:
```bash
# 切换到 MSVC 工具链
rustup default stable-x86_64-pc-windows-msvc
```

### 2. 端口被占用

**解决**:
```bash
# 查找占用端口的进程
netstat -ano | findstr :1420

# 结束进程
taskkill /F /PID <pid>
```

### 3. 缺少图标文件

**解决**:
```bash
# 创建图标目录
mkdir src-tauri/icons

# 下载或创建 icon.ico 文件
curl -o src-tauri/icons/icon.ico <icon-url>
```

### 4. Rust 编译错误

```bash
# 清理并重新构建
cd src-tauri
cargo clean
cargo build
```

## 📝 提交规范

### Commit Message 格式

```
<type>(<scope>): <subject>

<body>

<footer>
```

**类型 (type)**:
- `feat`: 新功能
- `fix`: 修复
- `docs`: 文档
- `style`: 格式
- `refactor`: 重构
- `test`: 测试
- `chore`: 构建/工具

**示例**:
```
feat(port): 添加端口搜索功能

- 实现按端口号、进程名搜索
- 添加搜索防抖

Closes #123
```

## 🔄 版本发布流程

1. **更新版本号**
   ```bash
   # package.json
   "version": "0.2.0"

   # Cargo.toml
   version = "0.2.0"
   ```

2. **更新 CHANGELOG**
   ```markdown
   ## [0.2.0] - 2026-03-13
   ### Added
   - 新功能X

   ### Fixed
   - 修复问题Y
   ```

3. **创建标签**
   ```bash
   git tag -a v0.2.0 -m "Release version 0.2.0"
   git push origin v0.2.0
   ```

4. **构建发布包**
   ```bash
   npm run tauri build
   ```

5. **创建 GitHub Release**
   - 上传安装包到 Releases 页面
   - 填写发布说明

## 📚 相关资源

- [Tauri 文档](https://tauri.app/v1/guides/)
- [React 文档](https://react.dev/)
- [Rust 文档](https://doc.rust-lang.org/)
- [sysinfo 文档](https://docs.rs/sysinfo/)

## 💬 联系方式

如有问题，请提交 [Issue](../../issues) 或联系维护者。
