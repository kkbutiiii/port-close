# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Planned
- 端口冲突检测功能
- 历史记录（kill过的进程记录）
- 快捷启动（保存常用启动命令）
- 端口占用趋势图表

## [0.1.0] - 2026-03-13

### Added
- ✨ 初始版本发布
- 🔍 端口扫描功能 - 使用 netstat 获取系统端口占用情况
- 👁️ 实时监控 - 每5秒自动刷新端口列表
- 📌 监控列表 - 将常用端口加入监控列表，本地存储持久化
- 🔎 智能搜索 - 支持按端口号、进程名、路径模糊匹配
- 📊 排序功能 - 点击表头按端口、进程、PID、状态排序
- ⚡ 一键Kill - 快速结束进程释放端口
- 🎨 赛博朋克UI - 霓虹发光效果、扫描线动画
- 🌙 深色主题 - 默认深色模式，保护眼睛
- 📝 进程信息显示 - 显示PID、协议、状态、进程路径

### Technical
- 使用 Tauri 2.0 + React 18 + TypeScript 构建
- 使用 sysinfo crate 获取进程信息
- 使用 localStorage 存储监控列表
- 自定义 CSS 实现赛博朋克风格

## [0.0.1] - 2026-03-13

### Added
- 🎉 项目初始化
- 📁 创建项目结构
- ⚙️ 配置 Tauri + React + TypeScript 环境
