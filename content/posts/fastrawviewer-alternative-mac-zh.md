Louppe 是一款免费、开源的 Mac 照片查看与筛选工具。如果你要从 RAW、JPEG 或 RAW + JPEG 文件夹中挑出要保留的照片，并且凭屏幕上看到的画面判断每一张，Louppe 可以替代 FastRawViewer（FRV）。如果你要根据 RAW 数据本身判断曝光，FastRawViewer 正是为此设计的，Louppe 则不是

Louppe 是我开发的，所以这篇比较站在其中一方。FastRawViewer 的信息来自 LibRaw 官方的[首页](https://www.fastrawviewer.com/)、[购买页面](https://www.fastrawviewer.com/purchase)和[下载页面](https://www.fastrawviewer.com/download)，核对日期为 2026 年 12 月 8 日。Louppe 的信息对应 1.15 版

## Louppe 与 FastRawViewer 对比一览

| | Louppe | FastRawViewer |
| --- | --- | --- |
| 价格 | 免费，源代码采用 MIT 许可证 | 2026 年 12 月 9 日为 23.99 美元。一个许可证最多用于两台电脑，Mac 和 Windows 通用同一个密钥，提供 30 天全功能试用 |
| Mac 系统要求 | Apple 芯片，macOS 14 或更高版本 | macOS 10.13 或更高版本，同一个安装包支持 Intel 和 Apple 芯片 |
| Windows | 不支持 | Windows 7 至 11，64 位 |
| 照片显示方式 | 低于 100% 时显示预览，100% 及以上时使用 Apple 的 RAW 渲染 | 渲染 RAW 数据；可在 RAW、内嵌 JPEG 和配对 JPEG 之间切换 |
| 曝光检查 | 根据 RAW 测量的直方图，以及作用于显示图像的剪切叠层 | RAW 直方图，以及基于 RAW 数据的过曝和欠曝提示 |
| 对焦检查 | 真正的 100% 显示和峰值对焦 | 针对边缘和细节的峰值对焦 |
| 标记入选照片 | “是／否”决定、星级和颜色标签 | 评分和标签，写入 XMP |
| 不要的照片 | 清理会把你选定的文件移到 macOS 废纸篓 | 移到 _Rejected 子文件夹 |
| 文件类型 | RAW、JPEG、TIFF、PNG、HEIC、JPEG XL、WebP、AVIF、视频、音频和文本 | RAW、JPEG、TIFF 和 PNG |

FastRawViewer 列出支持 1,316 款相机和手机。它不显示 Sigma Foveon 相机的 RAW 数据

## 什么情况下 FastRawViewer 更合适

FastRawViewer 从 RAW 文件中读取曝光，而不是从处理后的预览中读取。如果你习惯向右曝光，想在编辑前知道 RAW 还剩多少余量，它的 RAW 直方图和剪切统计可以回答这个问题。Louppe 的剪切叠层测量的是显示出来的图像，所以它告诉你的是渲染结果中哪些部分被剪切

它还支持 Intel Mac、较旧的 macOS 版本和 Windows。Louppe 需要运行 macOS 14 或更高版本的 Apple 芯片 Mac

## Louppe 有哪些不同

Louppe 可以从 [Mac App Store](https://apps.apple.com/app/louppe/id6820131477) 或 [GitHub](https://github.com/murlexander/louppe-media-culler) 免费下载，源代码以 MIT 许可证公开。无需账户或许可证密钥，本地文件夹可离线使用

你用“是”和“否”做选择，只有需要第二层筛选时才添加星级或颜色标签。标记为“否”不会移动任何文件。准备好后，清理会把你选定的文件移到废纸篓，导出会把入选照片复制到新文件夹

如果你拍 RAW + JPEG，**筛选 → 将匹配的 RAW + JPEG 作为一张照片**会让每次按快门在选片中只占一个位置。一个决定同时作用于两个文件，导出时两个文件都会复制。没有 JPEG 的 RAW 会与同名的 HEIC/HEIF 或 JPEG XL 文件配对。[RAW + JPEG 指南](/blog/cull-raw-jpeg-pairs-mac/)介绍了什么时候应该把它们分开

视频、音频和只读文本可以和照片放在同一次筛选中。Louppe 还能直接打开你的 Apple 照片图库，无需先导出

<!-- try-louppe -->

## 在 Louppe 中检查对焦和曝光

1. 打开一个文件夹，在图库中查看。按 **F** 标记为“是”，按 **D** 标记为“否”
2. 按 **P** 开启峰值对焦。它在适合窗口和 100% 下都会勾勒清晰的边缘，跑焦的照片几乎没有轮廓线
3. 对焦难以判断时，按 **S** 查看真正的 100%。适合窗口测量的是缩小后的预览，看起来会比 100% 更清晰
4. 按 **X** 打开剪切叠层。Louppe 测量完 RAW 文件后，信息面板中的直方图会从“预览”切换为“RAW”
5. 打开**筛选 → 画质提示**，找出高 ISO、慢快门以及接近纯白或纯黑的区域。画质提示从不替你标记照片

在**设置 → 通用 → RAW 显示**中，你可以在所有缩放比例下都使用 Apple 的 RAW 渲染，而不是预览。[RAW 照片放大到 100% 后为什么会变样](/blog/why-raw-photos-change-when-you-zoom/)解释了两者的区别

## 把筛选结果交给编辑软件

导出 → <strong>元数据（XMP）</strong>会把决定、星级和颜色标签写入 XMP 附属文件，并为 Lightroom Classic、Capture One、Adobe Bridge 和 darktable 提供对应设置。原文件保持不变。**文件 → 打开方式**可以在 Lightroom Classic、Capture One、Photoshop 或预览中打开选中的原文件

## 实际限制

- 只支持 Apple 芯片和 macOS 14 或更高版本。不支持 Intel Mac、Windows 或 iPad
- 不提供基于 RAW 数据的曝光统计，也不能随时切换查看内嵌 JPEG
- 不编辑照片，也不会自动挑选
- Apple 的 RAW 渲染可能与相机 JPEG 或编辑软件不同

用同一次拍摄的副本同时试试两个应用。如果你主要判断对焦、时机和表情，Louppe 可能已经能完成你的筛选。你也可以先[观看简短演示](/#review-demo)
