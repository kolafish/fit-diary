# fit diary · 打卡啦

打卡啦是一款个人训练日记，包含站姿哑铃、椅上腰腹臀腿、坐姿或靠墙腰背训练、分阶段的膝盖恢复和坐姿拉伸。每个动作有中文步骤、分步图解和视频示范。

可以按组填写实际完成的次数、秒数或步数。保存后自动按训练日期打卡，支持历史补记、编辑和周统计。参考组数可以调整。膝盖恢复阶段请依医生或康复师评估选择。

「坐姿拉伸」中的侧向肩胛拉伸和上下肢对抗拉伸按每侧的保持时间填写。例如左右各保持 12 秒，这组填 12。双侧肩颈拉伸按一次保持的秒数填写。动画只展示动作过程，时长不代表建议训练量。

## 在 iPhone 上运行

1. 用 Xcode 打开 `ios/FitDiary.xcodeproj`，选择 `FitDiary` target。
2. 在 Signing & Capabilities 中选择自己的开发团队，使用该团队可用的 Bundle Identifier。
3. 选择已配对的 iPhone，点击 Run。真机测试需开启开发者模式。

支持 iOS 16 及以上。训练内容和图解随包提供，打卡数据存在 App 内，站姿哑铃、椅上腰腹臀腿和坐姿拉伸的动态示范可离线观看，其他计划的外部视频需要联网。浏览器版和 iPhone 版各自保存数据。

使用 [Xcode 个人团队](https://developer.apple.com/cn/help/account/basics/about-your-developer-account)安装时，描述文件自签发起 7 天后过期。到期后保留手机上的 App，用原开发团队和原 Bundle Identifier 重新构建并覆盖安装，以保留本地记录。

## 在浏览器中运行

在项目根目录执行以下命令，然后打开终端显示的本地地址。

```sh
python3 -m http.server 8000 --directory dist --bind 127.0.0.1
```

浏览器使用本地存储保存训练记录。动作与媒体来源在 `dist/chair.js`、`dist/back.js` 和 `dist/knee.js` 中，图解、随包视频和封面位于 `dist/assets/`。

### iPhone 主屏幕网页版

通过 HTTPS 部署 `dist/` 的内容，保留目录结构。在 iPhone 的 Safari 中打开网站，从“共享”菜单选择“添加到主屏幕”，打开“作为网页 App 打开”，再点“添加”。首次从主屏幕打开时保持联网，在训练台右上角的“记录管理”确认离线内容已就绪。外部示范视频仍需联网。

原生 App、Safari 标签页和主屏幕网页 App 的记录各自保存在本机。请在日常使用的入口中打卡。换设备或清除网站数据前，在“记录管理”中导出备份，保存到本地文件。迁移时从目标主屏幕图标打开“记录管理”，选择“导入备份”。相同记录会跳过，同日同动作内容冲突时整次导入取消。不要把备份放进网站或仓库。

网页备份格式为 `{"format":"fit-diary-v1","records":{"lianji-v1/2000-01-03/back-brace":[5,5]}}`。原生 App 使用相同的键，`training-records-v1` 字典中的值需从 JSON 字符串解析为组数数组。导入后请从日历和周统计核对。

更新静态页面或资源时同步递增 `dist/sw.js` 的缓存版本，新增随包资源时更新其中的清单。只在 HTTPS 或本机回环地址启用离线缓存。关闭所有旧页面后重新打开即可切换到已下载的新版本。用 Node.js 运行迁移测试，无需安装依赖。

```sh
node --test tests/records.test.js
```

## 工程与回归

项目职责、训练记录兼容性以及 PR 和真机交付流程见[工程规范](AGENTS.md)。以下命令从本仓库根目录运行。完整 Xcode 安装在其他位置时，请相应调整开发工具路径。

```sh
export DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer
xcrun simctl list devices available
xcodebuild test -project ios/FitDiary.xcodeproj -scheme FitDiary \
  -destination "platform=iOS Simulator,id=$FIT_SIMULATOR_ID" \
  -parallel-testing-enabled NO
```

将 `FIT_SIMULATOR_ID` 设为本机所选模拟器标识。测试从实际窗口加载首页，读取五个训练入口，验证离线示范播放，用合成日期检查保存、重建界面后读取记录，以及从日历补记和删除拉伸记录。

已配对 iPhone 的真机回归使用同一 scheme。将 `FIT_DEVICE_ID` 和 `FIT_SIGNING_TEAM` 设为自己的设备和签名团队。

```sh
xcrun devicectl list devices
xcodebuild test -project ios/FitDiary.xcodeproj -scheme FitDiary \
  -destination "id=$FIT_DEVICE_ID" DEVELOPMENT_TEAM="$FIT_SIGNING_TEAM" \
  -allowProvisioningUpdates -parallel-testing-enabled NO
```

交付前用 Xcode Run 原位安装正式交付的构建，在手机上退出后重新打开。核对首页和当次改动的操作，并用以下命令核对版本和崩溃报告。

```sh
xcrun devicectl device info apps --device "$FIT_DEVICE_ID" \
  --filter "bundleIdentifier == 'dev.kolafish.fitdiary'"
xcrun devicectl device info files --device "$FIT_DEVICE_ID" \
  --domain-type systemCrashLogs | rg FitDiary
```
