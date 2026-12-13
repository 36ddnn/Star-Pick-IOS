星拾 · 演示歌单（Gitee 分卷）

一、文件说明
- 演示歌单.xsmusic            完整数据包（应用内「导入歌单」直接选它）
- 演示歌单.xsmusic.json       分卷清单：原文件大小、CRC32、每卷大小
- 演示歌单.xsmusic.part1~8    分卷，按顺序拼起来就是上面的完整包

二、上传 Gitee
1. 把 part1~8 和 json 一起上传到仓库（Release 附件或仓库目录都行）。
2. 不要改文件名，part 序号就是拼接顺序。

三、下载后合并（Windows）
  cmd /c copy /b 演示歌单.xsmusic.part1+演示歌单.xsmusic.part2+演示歌单.xsmusic.part3+演示歌单.xsmusic.part4+演示歌单.xsmusic.part5+演示歌单.xsmusic.part6+演示歌单.xsmusic.part7+演示歌单.xsmusic.part8 演示歌单.xsmusic

四、校验
- 大小：44372578 字节
- CRC32：ae7dcc15
- SHA-256：80bdca450400bdd67b1c6c79b856a80a81ad09960c9994c20fb03efca9bb1264

五、导入
星拾 → 音乐 → 播放列表 → 右上「⋮」→ 导入歌单 → 选择合并好的 演示歌单.xsmusic。
导入后是 7 首歌：视频播放测试、渡口、我好想你、如愿、愿与愁、Die For You（为你而战）、茉莉雨。

说明：第 1 首「视频播放测试」是视频文件（MP4，原文件未转码），清单里标记为视频，导入后按视频播放；
其余 6 首是音频。视频没有内嵌封面，列表与播放页用软件 logo 占位。
