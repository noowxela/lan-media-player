# 更新说明 · Changelog

<!-- Generated from src/lib/changelog.json by `node scripts/changelog-md.js`. Edit the JSON, not this file. -->

## v1.1.0 (build 4) · 2026-12-25

### 新功能 · New

- 每首歌自动生成封面: 颜色和声波由歌名决定, 曲库和正在播放一致 · Every song gets its own cover, drawn from its name
- 曲库向左滑可以删除; 长按或点 Select 多选 · Swipe left on a song to delete it
- 电脑网页跟随系统浅色 / 深色, 手机浏览器也能用 · The computer page follows light and dark mode and fits phone browsers

### 修复 · Fixes

- 浅色模式下次要按钮的白字看不清 · Unreadable white labels on gray buttons in light mode
- 拖动播放进度条时滑块会跳回 · The playback slider jumped while dragging
- 电脑网页 (HTTP) 上 "复制链接" 复制不了 · Copy Link did not copy on the computer page
- 电脑网页的 "关于" 一直显示 1.0.0 · The computer page always showed version 1.0.0

### 改进 · Improvements

- 按 Apple 设计规范重做曲库、正在播放、传输、设置、桌面小组件和电脑网页 · Library, Now Playing, Transfer, Settings, the widget and the computer page redesigned after Apple's guidelines
- 按钮至少 44pt, 图标按钮有 VoiceOver 标签 · 44 pt touch targets and VoiceOver labels on icon buttons
- 共享横幅不再挡住标题 · The sharing banner no longer covers page titles

## v1.0.2 (build 3) · 2026-10-26

### 新功能 · New

- 日历与提醒事项: 已连接的电脑 (知识中心 📅 日历) 可以查看、新建、修改 iPhone 日历活动和提醒事项 · Calendar & Reminders: the paired computer can view, create and edit your iPhone events and reminders
- 重复活动可以只改 "这一次" 或 "这次及以后" · Recurring events: edit this event only, or this and all future events
- 设置里新增 "日历与提醒事项" 卡片: 查看授权状态、请求授权、跳到 iPhone 设置 · New Calendar & Reminders card in Settings (status, allow, open iOS Settings)

### 改进 · Improvements

- 删除日历活动 / 提醒事项同样需要 "允许删除" 授权; 只读日历 (节假日、订阅) 不能修改 · Deleting events / reminders uses the same delete permission; read-only calendars (holidays, subscriptions) are protected

## v1.0.1 (build 2) · 2026-10-26

### 新功能 · New

- 后台共享 + 记住电脑 (配对): 锁屏 / 切到后台后电脑自动重连, 不用再输 PIN 或点 Accept · Background sharing + remembered (paired) computers that reconnect automatically
- 共享状态横幅: 任何页面都能看到 已连接 / 休眠 / 重连中, 一键停止 · Sharing banner on every screen
- 设置里新增 "锁屏保持连接 (静音保活)" 开关 · Keep-connected-when-locked toggle (silent audio keep-alive)
- 删除授权: 每次连接只问一次 "允许删除", 断开 30 分钟内重连不用再问; 横幅可一键撤销 · Delete permission asked once per connection (kept for 30 min of disconnect), revoke from the banner
- 设置 > 关于 · 版本: 显示 app 版本、build、提交、构建时间、LAN API 和功能; 点一下复制 · About section with version, build, commit, build time, LAN API and features (tap to copy)
- 更新说明: 新版本第一次打开时显示 "本次更新" · What's new sheet after an update

### 修复 · Fixes

- 安全: 只有 PIN 不能再读写数据, 必须是已允许的连接 (token) · Security: a PIN alone no longer gives data access, an accepted connection token is required
- 手机锁屏后电脑断开连接的问题 · Computer lost the connection when the phone was locked

### 改进 · Improvements

- 删除的音乐 / 文件先放进 app 回收站, 保留 30 天 · Deleted music / files are kept in the app trash for 30 days
- 曲库删除可以选 "删除, 30 分钟内不再询问" · Library deletes: "Delete, don't ask again (30 min)"
- 电脑端可以看到手机 app 的版本和更新说明 · The dashboard shows the phone app version and release notes

## v1.0.0 (build 1) · 2026-10-21

### 新功能 · New

- 第一个版本: 本地 MP3 播放、Wi-Fi 局域网传歌 / 照片 / 文件 · First version: local MP3 player, Wi-Fi LAN transfer of music / photos / files
