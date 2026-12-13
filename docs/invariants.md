# 隐式不变量清单

这里的「不变量」不是某次修复，而是代码默默依赖、但没写在注释里的前提。每一条都给出可判定的形式化陈述；能自动跑的挂在 `tests/property/invariants.mjs`（`HOLDS` / `FAIL` / `SKIP`），跑不了的写清反例与手测方法。

约定：`D` 为任意持久化 JSON，`N(D)=normalizeData(D)`，`P` 为 `playlist`，`ids(P)` 为其中 id 集合。

## 已形式化并有自动断言

| # | 不变量（∀） | 位置 | 状态 | 本轮之前 |
| --- | --- | --- | --- | --- |
| 1 | `∀D: |ids(N(D).playlist)| = |N(D).playlist|`（id 唯一） | `web/js/app.js:456` `normalizeData` | **HOLDS**（补了去重） | 反例：两条 `id:"dup"` 原样保留，`musicEntry('dup')` 永远取第一条，删歌/播放张冠李戴 |
| 2 | `∀D: N(D).music.currentId = '' ∨ currentId ∈ ids(P)` | 同上 | **HOLDS**（补了校验） | 反例：`currentId:"ghost"` 透传，恢复播放得到 null |
| 3 | `∀D: recentIds ⊆ ids(P) ∧ recentIds 无重复` | 同上 | **HOLDS**（补了过滤） | 反例：`["a","a","ghost"]` 原样保留，最近播放出现幽灵/重复 |
| 4 | `∀D: 歌单 id 唯一 ∧ id ≠ 'recent' ∧ P[i].listId ∈ 歌单 ids ∪ {'recent'}` | 同上 | **HOLDS**（`recent` 伪 id 重新生成） | 反例：`musicLists:[{id:'recent'}]` 与虚拟「最近播放」冲突 |
| 5 | `∀D: karaokeSlots ⊆ {0,1} ∧ len ≤ 600` | 同上 | **HOLDS** | 脏值会让 K 歌双槽行号越界 |
| 6 | `∀ 链接文本: extractUrl 结果 ∈ http(s) ∧ 是原文子串 ∧ 幂等` | `extractUrl` | **PASS**（`extract-url`） | — |
| 7 | `∀ 歌词: 时间非降 ∧ 无空行 ∧ 无重复 (t,text)` | `musicLyricParse/Lines` | **PASS**（`lyric-parse`/`lyric-lines`） | — |
| 8 | `∀ 歌名: onlineSongKey 小写、去标点、保留版本词` | `onlineSongKey` | **PASS**（`online-song-key`） | 曾因重复定义丢失版本词 |
| 9 | `∀ 歌名: 同歌判定自反、跨标题不对称` | `onlineSameSong` | **PASS**（`same-song`） | — |
| 10 | `∀ 歌词+offset: 整体平移且顺序不变` | `musicLyricLines` | **PASS**（`lyric-offset`） | — |
| 11 | `∀ 更新日志: 条目数 = li 数 ∧ 分组 ≤ 4` | `updateNotesHtml` | **PASS**（`update-notes`） | — |
| 12 | `∀D: |N(D).playlist| ≤ 40 ∧ 新歌不会被旧歌挤掉` | `web/js/app.js` `normalizeData:539` / `playlistRoom()` / `musicDemoImport` / `musicAddEntryToList` | **HOLDS**（`inv-data-playlist-cap`） | 反例：写入端三处 `push` 无闸，第 41 首重启后被 `slice(-40)` 静默丢掉；现在手动添加 / 演示包 / 数据包导入统一走 `playlistRoom()` 闸，满了给提示不再静默 |
| 13 | `∀ 歌单 L: seq 在 L 内唯一` | `normalizeData:577` 加载重算 + `musicNextSeq()` | **HOLDS**（`inv-data-seq-unique`） | 反例：3 首 seq=1,2,3，删 seq=2 后再加 → 新 seq=3 撞号；现在新歌取该歌单现存最大 seq + 1 |

## 已定位、但还没自动化的反例

| # | 不变量（∀） | 反例 | 影响 | 状态 |
| --- | --- | --- | --- | --- |
| 14 | `playing ∧ loading` 不可同时为真 | 原生 `onPrepared/onCompletion/onError` 与 JS 的 `musicState.loading` 两套状态机，事件乱序（快速切歌）时可同时为真 | 播放键无响应/一直转圈 | 需真机 + `log build` 日志，属性测试无法覆盖 |
| 15 | `document` 上同名监听器至多一个（心跳、keydown、scroll） | `musicPulseEnsure` 用标志位防重；页面级 keydown 在 `closePage` 是否移除未断言 | 反复开合页签后监听器叠加、内存增长 | 未断言 |
| 16 | 清缓存不得删除本地导入文件 | 旧版「音乐播放器缓存/播放列表与歌词」会 `deleteFile` 与清空 playlist | 用户本地歌被删 | 已删除这两项；无运行时断言 |
| 17 | `uaMode ∈ {0,1,2}` | `LoginActivity` 读 prefs 后直接索引 `UA_LIST[uaMode]` | 脏 prefs 越界 | 代码未 clamp；未断言 |
| 18 | `remaining` 单调不增 | 授权扣次 `remaining-1`；换机/回拨系统时间靠 `networkTime` 兜底 | 回拨时间可刷次数 | 依赖网络时间校验收口，未断言 |

## 只在真机成立的运行时不变量

这些不是「想不到」，是断言需要原生信号，属性测试的环境（`file://` + 无网）拿不到：

- 播放器：`position ≤ duration`、`duration>0 ⇒ prepared`、切歌后 `currentId` 与 MediaSession 一致。
- 文件：保存成功 ⇒ 文件存在且大小>0；删除条目 ⇒ 对应缓存文件消失。
- 网络：解析请求必须有超时与取消，且同一时刻只有一条在飞。
- 权限：悬浮窗/通知权限缺失时降级路径不崩。

`inv-tab-stack` 也属于这一类：headless 下没有网络/协议状态，页面栈不初始化，运行器会打印 `SKIP` 而不是伪造 `PASS`。

## 怎么继续

1. 把 #14/#15 做成 `log build` 下的运行时断言：`assert(!(playing&&loading))`、`assert(listenerCount<=1)`，失败写 `run.log`。
2. 搜索适配器（5 家）依赖各家网页接口，改版/风控会失效；309 起 `onlineSearchErrors` 会记录最后一次错误，搜索页显示「平台暂时不可用」、平台胶囊追加「（不可用）」，可补自动降级到下一家。
3. `tests/perf/bench.mjs` 在仓库里并不存在（交接说明里提过），要量性能得先补这个脚本。
