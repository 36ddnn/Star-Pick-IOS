// 属性测试用例：每条都对应一个真实修过的 bug（见 README 的映射表）。
// gen(rng) 生成随机输入；check 是页面内执行的断言体，必须 return {ok, detail}。
// 注意：check 会被拼进 <script> 里执行，别在断言体里写正则字面量（模板字符串会吃掉反斜杠）。

function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}

function int(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

const ALPHABET = 'abcABC012 中文歌词测试（）[]【】:：-_.!?/\\|&%$#@~`\'"';

function str(rng, maxLen) {
  const n = int(rng, 0, maxLen);
  let out = '';
  for (let i = 0; i < n; i++) out += ALPHABET[Math.floor(rng() * ALPHABET.length)];
  return out;
}

function timeTag(rng) {
  const m = int(rng, 0, 59);
  const s = int(rng, 0, 59);
  const f = rng() < 0.5 ? '' : '.' + String(int(rng, 0, 99)).padStart(2, '0');
  return '[' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0') + f + ']';
}

function lrc(rng) {
  const lines = [];
  const n = int(rng, 0, 12);
  for (let i = 0; i < n; i++) {
    const r = rng();
    if (r < 0.12) lines.push('[offset:' + int(rng, -3000, 3000) + ']');
    else if (r < 0.2) lines.push('[ti:测试]');
    else if (r < 0.3) lines.push('作词：某人 ' + str(rng, 4));
    else {
      const tags = timeTag(rng) + (rng() < 0.25 ? timeTag(rng) : '');
      lines.push(tags + (str(rng, 8).trim() || '正文' + i));
    }
  }
  return lines.join('\n');
}

function someUrl(rng) {
  return pick(rng, [
    'https://v.douyin.com/abc' + int(rng, 100, 999) + '/',
    'http://xhslink.com/a/' + int(rng, 1, 99),
    'www.bilibili.com/video/BV' + int(rng, 100, 999),
    'notaurl'
  ]);
}

const CATEGORIES = ['video', 'live', 'music', 'image'];
const PUNCT = [' ', '-', '_', '·', '—', '–', ',', '，', '。', '.', "'", '"', '“', '”', '!', '！', '?', '？', ':', '：', ';', '；', '/', '\\', '|', '@', '#', '&', '+', '*', '~', '`'];

export default [
  {
    id: 'extract-url',
    bug: '短视频/图文链接提取（历史多次「链接识别错/带脏字符」修复）',
    iterations: 150,
    gen: (rng) => {
      const parts = [];
      const n = int(rng, 0, 4);
      for (let i = 0; i < n; i++) parts.push(str(rng, 5), rng() < 0.7 ? someUrl(rng) : '');
      return { text: parts.join(pick(rng, [' ', '', '分享：', '\n'])) };
    },
    shrink: (input) => (input.text.length > 1 ? [{ text: input.text.slice(0, Math.ceil(input.text.length / 2)) }] : []),
    check: `var t=input.text||'';var u=P.extractUrl(t);
      if(typeof u!=='string')return {ok:false,detail:'非字符串'};
      if(u){
        var head=u.slice(0,8).toLowerCase();
        var okScheme=head.indexOf('http://')===0||head.indexOf('https://')===0;
        if(!okScheme)return {ok:false,detail:'不是 http(s): '+u};
        if(t.indexOf(u)<0)return {ok:false,detail:'结果不在原文中: '+u};
        if(u.indexOf(' ')>-1||u.indexOf(String.fromCharCode(10))>-1||u.indexOf(String.fromCharCode(9))>-1)return {ok:false,detail:'含空白: '+u};
        if(P.extractUrl(u)!==u)return {ok:false,detail:'不幂等: '+u+' -> '+P.extractUrl(u)};
      }
      return {ok:true};`
  },
  {
    id: 'lyric-parse',
    bug: '歌词时间轴解析错乱 / offset 不生效 / 空行、重复行（1.3.9–1.4.0 多次修复）',
    iterations: 200,
    gen: (rng) => ({ text: lrc(rng) }),
    shrink: (input) => (input.text.length > 1 ? [{ text: input.text.slice(0, Math.ceil(input.text.length / 2)) }] : []),
    check: `var arr=P.musicLyricParse(input.text);
      if(!Array.isArray(arr))return {ok:false,detail:'不是数组'};
      var last=-1;
      for(var i=0;i<arr.length;i++){
        var it=arr[i]||{};
        if(typeof it.text!=='string'||!it.text.trim())return {ok:false,detail:'空文本行 @'+i};
        var t=Number(it.t);
        if(!isFinite(t))return {ok:false,detail:'时间非数字 @'+i};
        if(t<-1||t>86400000)return {ok:false,detail:'时间越界 '+t};
        if(t>=0&&t<last)return {ok:false,detail:'时间倒序 '+last+' -> '+t};
        if(t>=0)last=t;
        if(i&&arr[i-1]&&arr[i-1].t===it.t&&arr[i-1].text===it.text)return {ok:false,detail:'重复行 @'+i};
      }
      return {ok:true};`
  },
  {
    id: 'lyric-lines',
    bug: '播放页歌词块空白/credits 占位/译文错行（1.4.0 滚动模式 index 未定义、首句倒计时）',
    iterations: 200,
    gen: (rng) => ({ lyrics: lrc(rng), lyricsTrans: rng() < 0.3 ? lrc(rng) : '' }),
    shrink: (input) => (input.lyrics.length > 1 ? [{ lyrics: input.lyrics.slice(0, Math.ceil(input.lyrics.length / 2)), lyricsTrans: '' }] : []),
    check: `var lines=P.musicLyricLines({lyrics:input.lyrics,lyricsTrans:input.lyricsTrans});
      if(!Array.isArray(lines))return {ok:false,detail:'不是数组'};
      var last=-1;
      var credits=['作词','作曲','编曲','制作人','词：','曲：','混音','母带'];
      for(var i=0;i<lines.length;i++){
        var l=lines[i]||{};
        var t=Number(l.t);
        if(!isFinite(t)||t<-1)return {ok:false,detail:'时间非法 @'+i};
        if(t>=0&&t<last)return {ok:false,detail:'时间倒序 @'+i};
        if(t>=0)last=t;
        var text=String(l.text||'').trim();
        if(!text)return {ok:false,detail:'空行 @'+i};
        for(var c=0;c<credits.length;c++){if(text.indexOf(credits[c])===0)return {ok:false,detail:'credits 未过滤: '+text};}
      }
      return {ok:true};`
  },
  {
    id: 'online-song-key',
    bug: '同名 Live/翻唱/伴奏被当成同一首（换平台串歌，1.3.9 修复）',
    iterations: 200,
    gen: (rng) => ({ text: str(rng, 24) + pick(rng, ['', '(Live)', '（伴奏）', '[翻唱]', ' - Remix', '(纯音乐)', '？！?']) }),
    shrink: (input) => (input.text.length > 1 ? [{ text: input.text.slice(0, Math.ceil(input.text.length / 2)) }] : []),
    check: `var k=P.onlineSongKey(input.text);
      if(typeof k!=='string')return {ok:false,detail:'非字符串'};
      if(P.onlineSongKey(input.text)!==k)return {ok:false,detail:'不确定'};
      if(k!==k.toLowerCase())return {ok:false,detail:'未转小写: '+k};
      var PUNCT=` + JSON.stringify(PUNCT) + `;
      for(var i=0;i<PUNCT.length;i++){if(k.indexOf(PUNCT[i])>-1)return {ok:false,detail:'未去标点 '+PUNCT[i]+': '+k};}
      return {ok:true};`
  },
  {
    id: 'same-song',
    bug: '搜索/换平台时认错歌（时长与歌手阈值，1.3.9 onlineSameSong 修复）',
    iterations: 200,
    gen: (rng) => {
      const title = str(rng, 8).trim() || '歌名';
      const artist = rng() < 0.25 ? '' : (str(rng, 5).trim() || '歌手');
      const hitArtist = rng() < 0.2 ? '' : artist;
      const dur = int(rng, 0, 400);
      const hitDur = dur + int(rng, -40, 40);
      return { title, artist, dur, hit: { name: rng() < 0.15 ? title + '(Live)' : title, singer: hitArtist, duration: rng() < 0.1 ? 0 : hitDur } };
    },
    shrink: (input) => [{ ...input, title: input.title.slice(0, 1) || 'a' }],
    check: `function S(h,t,a,d){return window.__xsProbe.onlineSameSong(h,t,a,d)}
      var r=S(input.hit,input.title,input.artist,input.dur);
      if(typeof r!=='boolean')return {ok:false,detail:'非布尔'};
      if(input.title&&!S({name:input.title,singer:input.artist,duration:input.dur},input.title,input.artist,input.dur))return {ok:false,detail:'自己不认自己'};
      if(S({name:input.title+'x',singer:input.artist,duration:input.dur},input.title,input.artist,input.dur))return {ok:false,detail:'不同标题判为同曲'};
      if(r){
        var da=Number(input.dur)||0,db=Number(input.hit.duration)||0;
        if(da>0&&db>0&&Math.abs(da-db)>20)return {ok:false,detail:'时长差 '+Math.abs(da-db)+'s 仍判同曲'};
      }
      return {ok:true};`
  },
  {
    id: 'dup-key',
    bug: '播放列表重复标记与「点当前歌重载」判定（musicDupKey，1.4.0 208 补丁）',
    iterations: 150,
    gen: (rng) => ({
      title: rng() < 0.2 ? '' : (str(rng, 10).trim() || '歌名'),
      artist: str(rng, 6)
    }),
    shrink: (input) => (input.title.length > 1 ? [{ ...input, title: input.title.slice(0, 1) }] : []),
    check: `function e(x){return {title:x.title,artist:x.artist}};
      var a=P.musicDupKey(e(input)),b=P.musicDupKey(e(input));
      if(a!==b)return {ok:false,detail:'不确定: '+a+' vs '+b};
      if(typeof a!=='string')return {ok:false,detail:'非字符串'};
      var title=String(input.title||'').trim().toLowerCase();
      var artist=String(input.artist||'').trim().toLowerCase();
      if(!title){if(a!=='')return {ok:false,detail:'空标题却有 key: '+a};return {ok:true};}
      var expect=title+'|'+artist;
      if(a!==expect)return {ok:false,detail:'key 不符: '+a+' != '+expect};
      return {ok:true};`
  },
  {
    id: 'save-category',
    bug: '保存分类筛选丢条目（1.3.9 保存页分类修复）',
    iterations: 120,
    gen: (rng) => ({ kind: pick(rng, ['video', 'live', 'music', 'image', 'gif', '', null, 'VIDEO']) }),
    shrink: () => [],
    check: `var c=P.saveCategoryOf(input);
      if(CATS.indexOf(c)<0)return {ok:false,detail:'未知分类 '+c};
      return {ok:true};`.replace('CATS', JSON.stringify(CATEGORIES))
  },
  {
    id: 'lyric-offset',
    bug: '歌词整体偏移（+0.1s/-0.1s、offset 标签）不生效或把顺序弄乱（1.4.0 歌词编辑修复）',
    iterations: 150,
    gen: (rng) => ({ lyrics: lrc(rng), offset: int(rng, -3000, 3000) }),
    shrink: (input) => [{ ...input, offset: 0 }],
    check: `var base=P.musicLyricLines({lyrics:input.lyrics});
      var shifted=P.musicLyricLines({lyrics:input.lyrics,lyricOffset:input.offset});
      if(base.length!==shifted.length)return {ok:false,detail:'行数变化 '+base.length+' -> '+shifted.length};
      for(var i=0;i<base.length;i++){
        var a=base[i],b=shifted[i];
        if(String(a.text)!==String(b.text))return {ok:false,detail:'文本错位 @'+i};
        if(a.t>=0){
          var want=Math.max(0,Number(a.t)+Number(input.offset));
          if(Number(b.t)!==want)return {ok:false,detail:'偏移不符 @'+i+' '+a.t+'+'+input.offset+'='+b.t+' 期望 '+want};
        }
        if(i&&shifted[i-1].t>=0&&b.t>=0&&b.t<shifted[i-1].t)return {ok:false,detail:'偏移后倒序 @'+i};
      }
      return {ok:true};`
  },
  {
    id: 'update-notes',
    bug: '更新日志分组渲染丢行/乱分组（1.4.0 更新弹窗重做）',
    iterations: 120,
    gen: (rng) => {
      const groups = ['修复', '安全兼容', '更改', '新增'];
      const lines = [];
      const items = [];
      let seq = 0;
      for (let i = 0; i < int(rng, 1, 4); i++) {
        lines.push('【' + pick(rng, groups) + '】');
        const n = int(rng, 1, 4);
        for (let j = 0; j < n; j++) { seq += 1; const s = '条目' + seq + '号'; items.push(s); lines.push(s); }
      }
      return { content: lines.join('；'), items };
    },
    shrink: (input) => (input.items.length > 1 ? [{ content: input.content.split('；').slice(0, -1).join('；'), items: input.items.slice(0, -1) }] : []),
    check: `var html=P.updateNotesHtml(input.content);
      if(typeof html!=='string'||!html.trim())return {ok:false,detail:'空 html'};
      var lis=(html.split('<li>').length-1);
      if(lis!==input.items.length)return {ok:false,detail:'条目数 '+lis+' != '+input.items.length};
      for(var i=0;i<input.items.length;i++){if(html.indexOf(input.items[i])<0)return {ok:false,detail:'丢条目 '+input.items[i]};}
      var heads=(html.split('update-notes-title').length-1);
      if(heads>4)return {ok:false,detail:'分组数 '+heads};
      return {ok:true};`
  },
  {
    id: 'rec-rotate',
    bug: '「为你推荐」一直请求同一批热门歌单，刷新后内容不变（1.4.6 推荐歌单轮换）',
    iterations: 100,
    gen: (rng) => {
      const size = int(rng, 0, 60);
      const pool = Array.from({ length: size }, (_, i) => ({ id: 'pl' + i, name: '歌单' + i }));
      const history = [];
      for (let i = 0; i < int(rng, 0, 3); i++) {
        const batch = [];
        const target = Math.min(5, size);
        while (batch.length < target) {
          const id = 'pl' + int(rng, 0, size - 1);
          if (batch.indexOf(id) < 0) batch.push(id);
        }
        history.push(batch);
      }
      return { pool, history };
    },
    shrink: () => [],
    check: `var P=window.__xsProbe,pool=input.pool,hist=input.history;
      function ids(arr){return arr.map(function(x){return String(x.id||x)});}
      var got=ids(P.msPickRecommendations(pool,hist)),uniq={};
      pool.forEach(function(x){uniq[String(x.id)]=true;});
      var want=Math.min(5,pool.length);
      if(got.length!==want)return {ok:false,detail:'数量 '+got.length+' != '+want};
      var seen={};
      for(var i=0;i<got.length;i++){
        if(!uniq[got[i]])return {ok:false,detail:'不在候选池 '+got[i]};
        if(seen[got[i]])return {ok:false,detail:'同批重复 '+got[i]};
        seen[got[i]]=true;
      }
      if(pool.length>=10){
        var h=[],last=null;
        for(var r=0;r<8;r++){
          var pick=ids(P.msPickRecommendations(pool,h));
          if(last){for(var k=0;k<pick.length;k++)if(last.indexOf(pick[k])>=0)return {ok:false,detail:'第'+r+'轮仍与上一批重复 '+pick[k]};}
          h.unshift(pick);h=h.slice(0,3);last=pick;
        }
      }
      return {ok:true};`
  }
];
