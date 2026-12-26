Louppe 是一款免费、开源的 Mac 照片查看与筛选工具。如果你用 Photo Mechanic（PM）主要是为了浏览一次拍摄、挑出要保留的照片，Louppe 可以免费完成这部分工作。如果你需要从存储卡导入、给照片写图片说明，并赶在截稿前发出，Photo Mechanic 在这方面仍然做得更多

Louppe 是我开发的，所以这篇比较站在其中一方。Photo Mechanic 的信息来自 Camera Bits 官方的[购买页面](https://home.camerabits.com/get-photomechanic/)、[功能介绍](https://home.camerabits.com/tour-photo-mechanic/)和[系统要求](https://docs.camerabits.com/support/solutions/articles/48001080502-system-recommendations-compatibility)，核对日期为 2026 年 12 月 8 日。Louppe 的信息对应 1.16 版

## Louppe 与 Photo Mechanic 对比一览

| | Louppe | Photo Mechanic |
| --- | --- | --- |
| 价格 | 免费，源代码采用 MIT 许可证 | 一次性 299 美元，含一年更新；或订阅，每月 14.99 美元或每年 149 美元 |
| Mac 系统要求 | Apple 芯片，macOS 14 或更高版本 | macOS 13.1 或更高版本 |
| Windows | 不支持 | Windows 10 或更高版本，64 位 |
| 许可证与账户 | 无需账户，也不验证许可证 | 需要定期联网验证许可证 |
| 标记入选照片 | “是／否”决定、星级和颜色标签 | 评级和标记 |
| 存储卡 | 直接打开存储卡或用 USB 线连接的相机，再用导出复制入选照片 | 可同时从多张存储卡导入，并在复制时添加元数据 |
| 图片说明与关键词 | 不支持 | 可逐张或批量添加图片说明、关键词和版权信息，并支持代码替换 |

Camera Bits 还提供 30 天试用。可能另收销售税或增值税，一个许可证供一名用户在最多两台电脑上使用

## 什么情况下 Photo Mechanic 更合适

如果你的筛选最后要写图片说明，选 Photo Mechanic。它能同时从多张存储卡导入，并在导入时添加元数据。代码替换可以用几个按键在图片说明中填入整句话。Louppe 不写 IPTC 图片说明或关键词

Photo Mechanic 还支持 Windows，以及运行 macOS 13.1 的 Mac。Louppe 需要运行 macOS 14 或更高版本的 Apple 芯片 Mac

## Louppe 有哪些不同

Louppe 可以从 [Mac App Store](https://apps.apple.com/app/louppe/id6820131477) 或 [GitHub](https://github.com/murlexander/louppe-media-culler) 免费下载，源代码以 MIT 许可证公开。无需订阅、账户或许可证验证，本地文件夹可离线使用

如果你拍 RAW + JPEG，可以在**筛选 → 将匹配的 RAW + JPEG 作为一张照片**中开启配对。每按一次快门在选片中只占一个位置，一个决定同时作用于两个文件。当 RAW 和 JPEG 需要不同的决定时，关闭这个选项即可。[RAW + JPEG 指南](/blog/cull-raw-jpeg-pairs-mac/)介绍了具体做法

照片、视频、音频和只读文本可以放在同一次筛选中。视频片段和静态照片使用同样的“是／否”决定、星级和颜色标签

需要再看一轮时，**排序 → 审阅分组 → 在本机分析文件夹**会在你的 Mac 上把完全重复的照片、相似照片和连拍分组。它从不替你标记照片

<!-- try-louppe -->

## 用 Louppe 筛选一次拍摄

1. 把存储卡复制到一个文件夹并保留备份，或从 Louppe 的开始界面直接打开存储卡或已连接的相机
2. 按 **F** 标记为“是”，按 **D** 标记为“否”。拿不准的照片保持“未标记”；未标记是正常状态，不代表工作没做完
3. 按 **G** 切换到网格比较相邻照片，再在图库中按 **S** 查看 100%
4. 按 **P** 开启峰值对焦，无需放大就能看到焦点落在哪里；按 **X** 打开剪切叠层，查看高光和阴影剪切
5. 按 **E** 打开导出，保持选中**复制**，检查匹配数量，再把入选照片复制到新文件夹

<strong>标记为“否”从不会把文件移到废纸篓。</strong>清理是单独的命令，会把文件移到 macOS 废纸篓。在文件夹仍打开、文件仍在废纸篓中时，**⌘Z** 可以恢复这批文件

## 把筛选结果交给编辑软件

导出 → <strong>元数据（XMP）</strong>会把决定、星级和颜色标签写入 XMP 附属文件，原文件保持不变。它为 Lightroom Classic、Capture One、Adobe Bridge 和 darktable 提供了对应设置。在 Lightroom Classic 中，写入后选择**从文件读取元数据（Read Metadata from Files）**

要在编辑软件中打开选中的原文件，使用**文件 → 打开方式**。已安装的 Lightroom Classic、Capture One、Photoshop 和预览会出现在列表中。你也可以把照片从网格拖到 Finder 或其他应用中复制。[在 Lightroom 前筛片的指南](/blog/cull-photos-mac-before-lightroom/)逐步介绍了交接过程

## 实际限制

- 只支持 Apple 芯片和 macOS 14 或更高版本。不支持 Intel Mac、Windows 或 iPad
- 不支持 IPTC 图片说明、关键词或多卡导入
- 不编辑照片。Louppe 不会改变照片的外观
- 不会自动挑选。每一张入选照片都由你决定
- 对于 RAW 文件，Louppe 在低于 100% 时显示预览，在 100% 及以上时使用 Apple 的 RAW 渲染。渲染结果可能与相机 JPEG 或编辑软件不同

如果这些限制可以接受，下次拍摄后用照片副本同时试试 Louppe 和 Photo Mechanic。你也可以先[观看简短演示](/#review-demo)
