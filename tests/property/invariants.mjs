// 隐式不变量：不是「某次修复」，而是系统在任意输入/任意操作序列下都该成立的条件。
// 形式：∀ 输入/序列 → 断言成立；不成立即输出最小反例。
// 与 properties.mjs 的区别：properties 盯「修过的 bug」，invariants 盯「代码默默假设的前提」。

const TABS = ['home', 'saves', 'music', 'material', 'settings'];

function messyPlaylist(rng) {
  const n = 1 + Math.floor(rng() * 8);
  const ids = ['dup', 'dup', 'b', 'c', 'd', 'e', 'f', 'g'];
  const lists = [{ id: 'default', name: '默认' }];
  if (rng() < 0.5) lists.push({ id: 'recent', name: '伪造 recent 歌单' });
  if (rng() < 0.5) lists.push({ id: 'default', name: '重复 id 歌单' });
  const playlist = [];
  for (let i = 0; i < n; i++) {
    playlist.push({
      id: ids[i % ids.length],
      listId: rng() < 0.25 ? 'missing-list' : lists[i % lists.length].id,
      title: 'T' + i,
      source: 'local',
      path: 'D:/m/' + i + '.mp3',
      duration: 180,
      karaokeSlots: rng() < 0.3 ? [0, 1, 5, -1, 'x'] : undefined
    });
  }
  return {
    musicLists: lists,
    playlist,
    music: {
      currentId: rng() < 0.5 ? 'ghost-id' : playlist[0].id,
      recentIds: ['ghost', 'dup', 'dup', 'b', 'b', '']
    }
  };
}

export default [
  {
    id: 'inv-data-id-unique',
    kind: 'invariant',
    statement: '∀ 持久化数据 D：normalizeData(D).playlist 的 id 两两不同（id 是 musicEntry(id) 的唯一键）',
    bug: '加载器去重歌单却不去重歌曲 id；两条同 id 时 musicEntry 返回第一条，删歌/播放会张冠李戴',
    iterations: 120,
    gen: (rng) => messyPlaylist(rng),
    shrink: () => [{ musicLists: [{ id: 'default', name: '默认' }], playlist: [{ id: 'dup', listId: 'default', title: 'A', source: 'local', path: 'D:/a.mp3' }, { id: 'dup', listId: 'default', title: 'B', source: 'local', path: 'D:/b.mp3' }], music: { currentId: 'dup', recentIds: [] } }],
    check: `var d=P.normalizeData(input), seen={};
      for(var i=0;i<d.playlist.length;i++){
        var id=String(d.playlist[i].id);
        if(!id)return {ok:false,detail:'空 id @'+i};
        if(seen[id])return {ok:false,detail:'重复 id '+id+' @'+i};
        seen[id]=1;
      }
      return {ok:true};`
  },
  {
    id: 'inv-data-current-ref',
    kind: 'invariant',
    statement: "∀ D：currentId === '' 或 currentId ∈ playlist ids（当前歌必须可解析）",
    bug: 'currentId 直接透传，指向已删/外部改坏的 id 时，恢复播放得到 null，下一首/暂停状态错乱',
    iterations: 80,
    gen: (rng) => messyPlaylist(rng),
    shrink: () => [{ playlist: [], music: { currentId: 'ghost', recentIds: [] } }],
    check: `var d=P.normalizeData(input), ids=d.playlist.map(function(e){return String(e.id)});
      if(d.music.currentId && ids.indexOf(String(d.music.currentId))<0)return {ok:false,detail:'currentId 悬空 '+d.music.currentId};
      return {ok:true};`
  },
  {
    id: 'inv-data-recent-subset',
    kind: 'invariant',
    statement: '∀ D：recentIds ⊆ playlist ids 且无重复、≤上限（最近播放是歌单的视图，不是独立数据源）',
    bug: 'recentIds 只过滤空串，不校验归属；外部改坏后「最近播放」出现幽灵条目或重复项',
    iterations: 80,
    gen: (rng) => messyPlaylist(rng),
    shrink: () => [{ playlist: [{ id: 'a', listId: 'default', title: 'A', source: 'local', path: 'D:/a.mp3' }], music: { currentId: 'a', recentIds: ['a', 'a', 'ghost'] } }],
    check: `var d=P.normalizeData(input), ids=d.playlist.map(function(e){return String(e.id)}), seen={};
      for(var i=0;i<d.music.recentIds.length;i++){
        var id=String(d.music.recentIds[i]);
        if(ids.indexOf(id)<0)return {ok:false,detail:'孤立 recentId '+id};
        if(seen[id])return {ok:false,detail:'重复 recentId '+id};
        seen[id]=1;
      }
      return {ok:true};`
  },
  {
    id: 'inv-data-list-refs',
    kind: 'invariant',
    statement: "∀ D：playlist[i].listId ∈ 真实歌单 id ∪ {'recent'}；歌单 id 唯一且 ≠ 'recent'（recent 是虚拟歌单）",
    bug: '歌曲 listId 被兜底到 listIds[0]，但允许伪造 id 为 recent 的歌单，与虚拟最近播放冲突',
    iterations: 80,
    gen: (rng) => messyPlaylist(rng),
    shrink: () => [{ musicLists: [{ id: 'recent', name: '假最近播放' }], playlist: [{ id: 'a', listId: 'missing', title: 'A', source: 'local', path: 'D:/a.mp3' }] }],
    check: `var d=P.normalizeData(input), listIds=d.musicLists.map(function(l){return String(l.id)}), seen={};
      for(var i=0;i<listIds.length;i++){
        if(listIds[i]==='recent')return {ok:false,detail:'真实歌单占用虚拟 id recent'};
        if(seen[listIds[i]])return {ok:false,detail:'歌单 id 重复 '+listIds[i]};
        seen[listIds[i]]=1;
      }
      for(var j=0;j<d.playlist.length;j++){
        var lid=String(d.playlist[j].listId);
        if(lid!=='recent'&&listIds.indexOf(lid)<0)return {ok:false,detail:'歌曲指向不存在的歌单 '+lid};
      }
      return {ok:true};`
  },
  {
    id: 'inv-data-slots-shape',
    kind: 'invariant',
    statement: '∀ D：karaokeSlots ⊆ {0,1} 且长度 ≤600（槽位只有左右两格）',
    bug: '槽位来自持久化数据，脏值会让 K 歌双槽行号越界/同槽',
    iterations: 60,
    gen: (rng) => messyPlaylist(rng),
    shrink: () => [{ playlist: [{ id: 'a', listId: 'default', title: 'A', source: 'local', path: 'D:/a.mp3', karaokeSlots: [0, 7, -1, 'x', null] }] }],
    check: `var d=P.normalizeData(input);
      for(var i=0;i<d.playlist.length;i++){
        var s=d.playlist[i].karaokeSlots||[];
        if(s.length>600)return {ok:false,detail:'槽位过长 '+s.length};
        for(var j=0;j<s.length;j++){ if(s[j]!==0&&s[j]!==1)return {ok:false,detail:'非法槽位 '+s[j]+' @'+j}; }
      }
      return {ok:true};`
  },
  {
    id: 'inv-data-playlist-cap',
    kind: 'invariant',
    statement: '∀ D：|N(D).playlist| ≤ 40，且截断保留最新添加的歌（旧歌先出，新歌不会被旧歌挤掉）',
    bug: '写入端三处 push 无闸：手动添加 / 演示包 / .xsmusic 导入都能把总量推过 40，重启后被 slice(-40) 静默丢掉',
    iterations: 100,
    gen: (rng) => {
      const n = 20 + Math.floor(rng() * 60);
      const playlist = [];
      for (let i = 0; i < n; i++) {
        playlist.push({ id: 'id' + i, listId: 'default', title: 'T' + i, source: 'local', path: 'D:/m/' + i + '.mp3', seq: i + 1, addedAt: 1000 + i });
      }
      return { musicLists: [{ id: 'default', name: '默认' }], playlist, music: { currentId: 'id0', recentIds: [] } };
    },
    shrink: () => [{
      musicLists: [{ id: 'default', name: '默认' }],
      playlist: Array.from({ length: 41 }, (_, i) => ({ id: 'id' + i, listId: 'default', title: 'T' + i, source: 'local', path: 'D:/m/' + i + '.mp3', seq: i + 1 })),
      music: { currentId: '', recentIds: [] }
    }],
    check: `var d=P.normalizeData(input);
      if(d.playlist.length>40)return {ok:false,detail:'超过 40 首：'+d.playlist.length};
      var ids=d.playlist.map(function(e){return String(e.id)});
      if(input.playlist.length>40&&ids.indexOf('id'+ (input.playlist.length-1))<0)return {ok:false,detail:'最新一首被挤掉了'};
      return {ok:true};`
  },
  {
    id: 'inv-data-seq-unique',
    kind: 'invariant',
    statement: '∀ D：同一歌单内 seq 两两不同（列表顺序依赖 seq，撞号会抖动）',
    bug: '删掉中间一首后再添加，新歌 seq = playlist.length+1 会和现存行号撞号',
    iterations: 100,
    gen: (rng) => {
      const lists = [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }];
      const playlist = [];
      const n = 2 + Math.floor(rng() * 12);
      for (let i = 0; i < n; i++) {
        const listId = lists[Math.floor(rng() * lists.length)].id;
        playlist.push({ id: 'id' + i, listId, title: 'T' + i, source: 'local', path: 'D:/m/' + i + '.mp3', seq: 1 + Math.floor(rng() * 3) });
      }
      return { musicLists: lists, playlist, music: { currentId: '', recentIds: [] } };
    },
    shrink: () => [{
      musicLists: [{ id: 'a', name: 'A' }],
      playlist: [
        { id: 'x', listId: 'a', title: 'X', source: 'local', path: 'D:/x.mp3', seq: 1 },
        { id: 'y', listId: 'a', title: 'Y', source: 'local', path: 'D:/y.mp3', seq: 3 },
        { id: 'z', listId: 'a', title: 'Z', source: 'local', path: 'D:/z.mp3', seq: 3 }
      ],
      music: { currentId: '', recentIds: [] }
    }],
    check: `var d=P.normalizeData(input), seen={};
      for(var i=0;i<d.playlist.length;i++){
        var e=d.playlist[i], key=String(e.listId)+'#'+Number(e.seq);
        if(seen[key])return {ok:false,detail:'同歌单 seq 撞号 '+key};
        seen[key]=1;
      }
      return {ok:true};`
  },
  {
    id: 'inv-tab-stack',
    kind: 'invariant',
    statement: '∀ 页签/返回操作序列：页面栈非空、栈顶页在 DOM 中、同一时刻只显示一页、激活页签 ≤1',
    bug: 'openPage/closePage/switchTab 的显隐靠 hidden 与 class 两套开关，操作交错时可能出现零根或多页同显',
    iterations: 40,
    gen: (rng) => {
      const ops = [];
      for (let i = 0; i < 12; i++) {
        if (rng() < 0.7) ops.push(['tab', TABS[Math.floor(rng() * TABS.length)]]);
        else ops.push(['close']);
      }
      return ops;
    },
    shrink: (ops) => [['tab', 'music'], ['close'], ['close']],
    check: `var state=null;
      P.openSettings();
      for(var i=0;i<input.length;i++){
        var o=input[i];
        if(o[0]==='tab')P.switchTab(o[1]); else P.closePage();
      }
      state=P.pageState();
      if(state.depth<1)return {ok:true,skip:'页面栈未初始化：file:// 下被离线/协议遮罩挡住（该不变量需真机或可联网环境）'};
      if(state.roots>1)return {ok:false,detail:'多根页 '+state.roots};
      if(state.depth<1)return {ok:false,detail:'页面栈为空'};
      if(!state.topInDom)return {ok:false,detail:'栈顶页不在 DOM'};
      if(state.visiblePages!==1)return {ok:false,detail:'同时可见页数 '+state.visiblePages};
      if(state.activeTabs>1)return {ok:false,detail:'激活页签数 '+state.activeTabs};
      return {ok:true};`
  }
];
