# 晴屿代码同步工具

支持 Windows 10 / 11 x64。这个工具只同步代码，不需要 Git、Node.js、GitHub 密码或管理员权限。Windows 任务计划程序由本机策略管理，受限的设备可能不允许创建任务。

## 首次保存

1. 在电脑的「下载」目录解压发行包，双击 `QingyuSync.exe`。请不要将工具放进 `D:\晴屿`。
2. 选择「是」保存并启用自动同步，或选择「否」仅保存一次。「取消」不会创建同步任务。
3. 成功后会打开 `D:\晴屿`。目录中包含 `island-src` 源码、素材与测试、`qingyu-demo` 已发布网页、`tools` 工具源码及项目说明。首次复制随包的版本，无需联网。可再次运行并选「是」立即获取最新版。

本工具未作商业代码签名。请核对来源和发布页的 SHA-256。若系统阻止运行，不要关闭安全防护。可直接下载 GitHub 源码 ZIP 手动保存。

## 更新与关闭

- 开启后，Windows 任务计划程序中的 `QingyuCodeSync` 使用当前登录用户的普通权限，每 15 分钟检查一次公开仓库 `liwanjun2645/qinyu` 的 main 分支。需要能访问 api.github.com 和 codeload.github.com。关机、睡眠、退出登录或断网期间无法同步，恢复后等下一次检查。
- 更新为单向下载。程序只读公开 GitHub 接口，不上传任何本机内容，不执行下载的代码，不会自动更换同步工具本身。软件只同步已经合并到 main 的项目文件，排除个人照片、日记、账号、未提交的修改、依赖安装目录及 Git 历史。
- 下载包会校验提交号、归档和文件路径，写入后逐个校验 SHA-256。旧版完整保存在 `D:\晴屿-历史版本`，由你自行决定保留多久。
- 请把 `D:\晴屿` 用作完整镜像。如需尝试开发，另复制一份到其他目录。在同步目录内新增、修改、移除文件或安装依赖（例如 node_modules），会触发冲突保护。遇到冲突，先把整个目录改名留存，再运行工具进行同步。工具不会自动合并，也不会回传本地修改。
- 工具副本、状态及文件摘要放在 `%LOCALAPPDATA%\QingyuCodeSync`。按 Win + R，粘贴 `%LOCALAPPDATA%\QingyuCodeSync\status.txt` 可查看上次结果。
- 再次打开工具，已启用自动同步时选择「否」并确认，即可移除定时任务。也可在 Windows 任务计划程序中手动停用或删除对应任务。移除任务不会删除代码和历史版本。

## 从源码构建

需要 Go 1.24+ 和 Git。在本项目仓库根目录运行以下命令。git archive 的版本必须和源码提交相同。

```powershell
$sha = git rev-parse HEAD
git archive --format=zip "--prefix=qinyu-$sha/" -o tools/windows-sync/snapshot.zip HEAD
Set-Location tools/windows-sync
go test ./...
$env:GOOS = "windows"
$env:GOARCH = "amd64"
$env:CGO_ENABLED = "0"
go build -buildvcs=false -trimpath -ldflags="-H=windowsgui" -o QingyuSync.exe .
```
