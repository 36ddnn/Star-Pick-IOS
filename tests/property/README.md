# 属性测试（tests/property）

把「修过的 bug」变成可重复执行的属性断言：随机生成符合语法契约的输入，在真实页面里跑断言；失败时自动收缩到最小反例。

- 运行：`node tests/property/run.mjs`
- 可选：`--iterations=500`、`--seed=123`、`--filter=lyric`、`--browser=D:/path/chrome.exe`
- 依赖：本机 Chrome/Edge（无需 npm 安装）
- 结果：终端 PASS/FAIL + `tests/property/last-run.json`

页面通过 `web/index.html?proptest=1` 暴露 `window.__xsProbe`（只在带该参数时挂载，正式包不受影响）。

## 覆盖的 bug → 属性映射

| # | 修过的 bug（来源） | 属性 | 断言核心 |
| --- | --- | --- | --- |
| 1 | 分享文案里的链接识别错、带脏字符（1.3.8–1.3.9 多次） | `extract-url` | 结果必须是 http(s)、是原文子串、不含空白、再次提取幂等 |
| 2 | 歌词时间轴错乱、offset 不生效、重复行（1.3.9–1.4.0） | `lyric-parse` | 时间非负且非降序、无空行、无重复 (t,text)、上限 24h |
| 3 | 播放页歌词块空白/credits 占位（1.4.0 滚动模式 `index` 未定义） | `lyric-lines` | 行时间单调、无空行、作词作曲等 credits 被过滤 |
| 4 | 同名 Live/翻唱/伴奏被当成同一首（1.3.9） | `online-song-key` | key 小写、去标点、去非版本括号、Live/伴奏等词保留 |
| 5 | 换平台串歌（1.3.9 `onlineSameSong`） | `same-song` | 自己不认自己=真；不同标题=假；有歌手时长差 >20s、缺歌手 >15s 判假 |
| 6 | 播放列表重复标记、「点当前歌重载」（1.4.0 208） | `dup-key` | key 确定、空标题为空 key、格式 `title|artist` |
| 7 | 保存分类筛选丢条目（1.3.9） | `save-category` | 归一只落在 video/live/music/image |
| 8 | 歌词整体偏移 +0.1/-0.1、offset 标签（1.4.0） | `lyric-offset` | 所有行整体平移、顺序不变、文本不错位 |
| 9 | 更新日志分组渲染丢行/乱分组（1.4.0 更新弹窗重做） | `update-notes` | `<li>` 数=条目数、每条都在、分组 ≤4 |

## 这轮跑出来的真实 bug

`onlineSongKey` 在 `web/js/app.js` 里被定义了两遍（原 10787 与 13423 行）。后一份把括号整个删掉、不保留 Live/翻唱/伴奏关键词，函数提升后覆盖了前一份，等于把 1.3.9「同名 Live 不串歌」的修复又弄丢了。已合并成一份实现（保留版本关键词 + 补 `「」《》<>` 与 HTML 实体剥离），`online-song-key` 属性回归通过。

## 不在这套里的 bug

纯视觉/原生层没有可断言的输入输出契约，属性测试替代不了真机回归，例如：横屏封面裁切、黑胶旋转不完整、封面律动失效、底部栏遮挡、二维码弹窗排版、WebView 调试开关、混合内容策略、缓存清理不误删本地文件等。这些依赖截图对比或 `adb`/`logcat`，不在本目录伪造通过。

## 隐式不变量（invariants.mjs）

`properties.mjs` 盯「修过的 bug」，`invariants.mjs` 盯「代码默默假设的前提」：∀ 输入/操作序列下必须成立的条件。清单与反例记录见 `docs/invariants.md`。

当前 6 组：

- `inv-data-id-unique`（歌曲 id 唯一）
- `inv-data-current-ref`（currentId 可解析）
- `inv-data-recent-subset`（recentIds ⊆ playlist 且去重）
- `inv-data-list-refs`（歌单 id 唯一、不占用虚拟 `recent`）
- `inv-data-slots-shape`（karaokeSlots ⊆ {0,1}）
- `inv-tab-stack`（页面栈/显隐一致性；headless 无网络时 **SKIP** 而非伪造通过）

本轮它们抓到 4 个真实反例（重复 id、悬空 currentId、幽灵 recentId、伪 `recent` 歌单），已在 `normalizeData` 修复并回归。`SKIP` 会出现在输出与 `last-run.json` 里，不会计入 PASS。

## 加一条属性

在 `properties.mjs` 追加对象：

```js
{
  id: 'my-bug',
  bug: '一句话说明修的是什么',
  iterations: 100,
  gen: (rng) => ({ ... }),          // 随机输入，必须可 JSON 序列化
  shrink: (input) => [ ... ],        // 可选，返回更小的候选输入
  check: `...`                       // 页面内执行，return {ok,detail}；别写正则字面量
}
```

断言里用 `P.xxx` 调探针函数；需要新函数时在 `web/js/app.js` 的 `?proptest=1` 探针块里加一行。
