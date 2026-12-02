# fit diary · 打卡啦

打卡啦是一款个人训练日记，包含坐姿哑铃、椅上腰腹臀腿、坐姿或靠墙腰背训练，以及分阶段的膝盖恢复动作。每个动作有中文步骤、双帧图解和示范视频链接。

可以按组填写实际完成的次数、秒数或步数。保存后自动按训练日期打卡，支持历史补记、编辑和周统计。参考组数可以调整。膝盖恢复阶段请依医生或康复师评估选择。

## 在 iPhone 上运行

1. 用 Xcode 打开 `ios/FitDiary.xcodeproj`，选择 `FitDiary` target。
2. 在 Signing & Capabilities 中选择自己的开发团队，使用该团队可用的 Bundle Identifier。
3. 选择已配对的 iPhone，点击 Run。真机测试需开启开发者模式。

支持 iOS 16 及以上。训练内容和图解随包提供，打卡数据存在 App 内，观看外部视频需要联网。浏览器版和 iPhone 版各自保存数据。

## 在浏览器中运行

在项目根目录执行以下命令，然后打开终端显示的本地地址。

```sh
python3 -m http.server 8000 --directory dist --bind 127.0.0.1
```

浏览器使用本地存储保存训练记录。动作与媒体来源在 `dist/chair.js`、`dist/back.js` 和 `dist/knee.js` 中，双帧图和封面位于 `dist/assets/`。
