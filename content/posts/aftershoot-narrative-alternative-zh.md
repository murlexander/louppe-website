Aftershoot 和 Narrative（原名 Narrative Select）用 AI 选片。它们会标出闭眼和对焦不实的照片，把相似画面分组，并替你挑选照片或给照片排名，按月或按年付费。Louppe 是一款免费、开源的 Mac 应用，走的是另一条路。每张照片都由你自己看、自己决定，应用提供峰值对焦、重复照片和连拍分组，以及每次决定后自动前往下一张照片

Louppe 是我开发的，所以这篇比较站在其中一方。Aftershoot 的信息来自其官方的[首页](https://aftershoot.com/)、[选片页面](https://aftershoot.com/selects/)、[编辑页面](https://aftershoot.com/edit/)和[下载页面](https://aftershoot.com/downloads/)。Narrative 的信息来自其官方的[选片页面](https://narrative.so/select)、[价格页面](https://narrative.so/pricing)和[系统要求](https://help.narrative.so/en/articles/7337411-what-are-the-minimum-system-requirements-for-narrative)。所有信息的核对日期均为 2026 年 12 月 8 日。Louppe 的信息对应 1.16 版

## Louppe、Aftershoot 与 Narrative 对比一览

| | Louppe | Aftershoot | Narrative |
| --- | --- | --- | --- |
| 选片价格 | 免费，源代码采用 MIT 许可证 | 按年付费每月 10 美元，按月付费每月 15 美元 | 按年付费每月 10 美元起，按月付费每月 15 美元起。Scenes 和排名从 Standard 方案开始提供，按年付费每月 20 美元，按月付费每月 29 美元 |
| 免费使用 | 整个应用 | 30 天全功能试用 | 可免费试用最高级方案；没有永久免费方案 |
| 平台 | 搭载 Apple 芯片的 Mac，macOS 14 或更高版本 | Mac（Intel 和 Apple 芯片，macOS Catalina 或更高版本）和 Windows | macOS 12 或更高版本，以及 Windows 11 |
| 由谁挑选 | 每张照片都由你标记 | AI 按目标数量挑选照片，并标出模糊、闭眼和重复的照片 | AI 检查眼睛和对焦；从 Standard 开始，还会把照片分成 Scenes，并在每个 Scene 内为照片排名 |
| 重复照片与连拍 | 在你的 Mac 上把完全重复的照片、可能相似的照片和连拍分组；从不标记它们 | AI 将重复照片分组 | 从 Standard 开始，Scenes 把同一时刻的相似照片归为一组 |
| 交接到 Lightroom Classic | 包含决定、星级和颜色标签的 XMP 附属文件，或使用“打开方式” | 导出入选照片，附带星级和颜色标签 | 一键把选中的照片发送到 Lightroom Classic |
| 编辑 | 不支持 | AI 编辑属于单独的方案，按年付费每月 30 美元起 | Standard 及以上方案包含 AI 编辑 |
| 视频 | 与照片一起筛选 | 我查看的页面中没有提到 | 支持的文件列表中没有视频格式 |

两家服务都表示会在你的电脑上处理照片。在 Mac 上，Narrative 还能把照片发送到 Lightroom、Photoshop 和 Capture One。Narrative 的部分功能需要 Apple 芯片和 macOS 14

## 什么情况下值得为 AI 选片付费

如果你拍婚礼或活动，一天就可能拍下几千张人物照片。在这种场合，AI 选片物有所值。它能比你更快地找出闭眼、脸部跑焦和几乎相同的画面。Louppe 没有人脸或眼睛检测，也不为照片排名

两家服务也都能编辑照片。如果你想用一份订阅在进入 Lightroom 之前完成选片并套用自己的风格，Louppe 不提供这项功能

## 什么情况下自己挑选更合适

有些拍摄没有需要检查的脸：风光、街拍、建筑、产品，或者带着手机散步时拍的照片。还有些照片之间的差别是算法无法衡量的，比如时机、手势，或者你更喜欢哪一版。这时每个决定本来就要由你来做，要做的就是快速做完

Louppe 可以从 [Mac App Store](https://apps.apple.com/app/louppe/id6820131477) 或 [GitHub](https://github.com/murlexander/louppe-media-culler) 免费下载，源代码以 MIT 许可证公开。无需订阅或账户，本地文件夹可离线使用

<!-- try-louppe -->

## 在 Louppe 中快速手动筛选一遍

1. 打开文件夹、存储卡或用 USB 线连接的相机。大文件夹会先打开，详细信息随后继续载入
2. 按 **F** 标记为“是”，按 **D** 标记为“否”。默认情况下，Louppe 会在每次决定后前往下一张照片。拿不准的照片保持“未标记”
3. 按 **P** 开启峰值对焦，无需放大就能看到焦点落在哪里；按 **S** 查看真正的 100%
4. 连拍较多时，选择**排序 → 审阅分组 → 在本机分析文件夹**，把完全重复的照片、可能相似的照片和连拍放在一起查看
5. 筛选出“是”的照片，在网格中检查这批入选照片，然后打开导出，复制入选照片或写入 XMP 附属文件

如果你拍 RAW + JPEG，**筛选 → 将匹配的 RAW + JPEG 作为一张照片**可以让一个决定同时作用于两个文件。视频、音频和只读文本可以放在同一次筛选中，所以拍摄中的视频片段不需要另一个应用

**标记为“否”从不会把文件移到废纸篓**。清理是单独的命令，会把你选定的文件移到 macOS 废纸篓

## 把筛选结果交给编辑软件

导出 → <strong>元数据（XMP）</strong>会把决定、星级和颜色标签写入附属文件，供 Lightroom Classic、Capture One、Adobe Bridge 或 darktable 使用，原文件保持不变。在 Lightroom Classic 中，写入后选择**从文件读取元数据（Read Metadata from Files）**。**文件 → 打开方式**可以在 Lightroom Classic、Capture One、Photoshop 或预览中打开选中的原文件。[在 Lightroom 前筛片的指南](/blog/cull-photos-mac-before-lightroom/)逐步介绍了整个过程

## 实际限制

- 只支持 Apple 芯片和 macOS 14 或更高版本。不支持 Intel Mac、Windows 或 iPad
- 没有 AI 评分、人脸检测或眼睛检测。每一张入选照片都由你决定
- 不编辑照片

如果你已经在为 AI 选片付费，可以找一次没有人物的拍摄试试 Louppe，看看手动筛选一遍是否比检查 AI 的选择更花时间。你也可以先[观看简短演示](/#review-demo)
