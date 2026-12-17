/* Test-only mock of the Android bridge. Not shipped in the APK build. */
(function () {
  'use strict';
  if (window.XingshiNative) return;
  var DATA = {};
  var params = new URLSearchParams(location.search);
  window.__mockReplyDelay = params.get('slow') === '1' ? 900 : 20;
  var persist = params.get('persist') !== '0';
  var launchAction = params.get('launch') || '';
var parseAttempts = 0;
  if (persist) {
    try { DATA = JSON.parse(localStorage.getItem('__mock_data') || '{}'); } catch (e) { DATA = {}; }
  }
  if (params.get('ad') === '1') {
    window.__mockAd = { Switch: 1, Title: '使用提示', notes: '这是一条测试公告，用于检查公告弹窗的排版与关闭逻辑。', Picture: 1, Link: '' };
  }
  if (params.get('ad') === '2') {
    window.__mockAd = { Switch: 1, Title: '使用提示', notes: '这是一条更新后的测试公告，用于检查公告内容变化后的再次弹出。', Picture: 1, Link: '' };
  }
  if (params.get('ad') === 'web') {
    window.__mockAd = { Switch: 1, Title: '公告', notes: '这是一条公告正文，图片下方是内嵌的公告网页。', Picture: 'https://example.com/', Link: 'https://example.com/' };
  }
  if (params.get('ad') === 'image') {
    window.__mockAd = { Switch: 1, Title: '公告', notes: '这是一条图片公告。', Picture: 'https://i1.hdslb.com/bfs/archive/cover-test.jpg', Link: '' };
  }
  if (params.get('ad') === 'html') {
    window.__mockAd = {
      Switch: 1,
      Title: '公告',
      notes: '这是网页公告下方的说明文字。',
      Picture: 'https://gitee.com/dingyiyun/Star-Pick/blob/master/%E7%83%AD%E6%96%87%E4%BB%B6/demo.html',
      Link: ''
    };
  }
  if (params.get('history') === '1') {
    DATA.adState = {
      dismissedHash: '',
      history: [
        {
          hash: 'history-html',
          title: '网页公告',
          content: '这是一条历史网页公告。',
          picture: 'https://gitee.com/dingyiyun/Star-Pick/blob/master/%E7%83%AD%E6%96%87%E4%BB%B6/demo.html',
          link: '',
          receivedAt: Date.now() - 3600000
        },
        {
          hash: 'history-text',
          title: '文字公告',
          content: '这是一条历史文字公告。',
          picture: '',
          link: '',
          receivedAt: Date.now() - 7200000
        }
      ]
    };
    DATA.parseCache = [{ key: 'demo', url: 'https://v.douyin.com/demo/', data: { code: 200, data: { title: '缓存素材', video: 'https://example.com/a.mp4' } }, at: Date.now() - 60000 }];
    DATA.records = [{ url: 'https://v.douyin.com/demo/', success: true, at: Date.now() - 60000 }];
    DATA.adCodeCache = [{ url: 'https://gitee.com/dingyiyun/Star-Pick/raw/master/%E7%83%AD%E6%96%87%E4%BB%B6/demo.html', html: '<html><body>demo</body></html>', at: Date.now() }];
    DATA.checksum = { code: 'XSYWDNEIBFDGDDKDGFC', first: 35, second: 14, createdAt: Date.now(), expiresAt: Date.now() + 86400000 };
    DATA.saves = [
      { id: 'seed-1', kind: 'video', title: '缓存素材一', path: 'DCIM/星拾取图/demo1.mp4', name: 'demo1.mp4', uri: 'content://media/external/file/901', savedAt: Date.now() - 60000, secondaryUri: '', secondaryPath: '' },
      { id: 'seed-2', kind: 'image', title: '缓存素材二', path: 'DCIM/星拾取图/demo2.jpg', name: 'demo2.jpg', uri: 'content://media/external/file/902', savedAt: Date.now() - 120000, secondaryUri: '', secondaryPath: '' }
    ];
  }
  if (params.get('update') === '1') {
    window.__mockLatest = { version: '1.0.1', versionCode: 2, force: '0', content: '修复了解析接口刷新问题，优化保存体验。', url: 'https://gitee.com/dingyiyun/Star-Pick/raw/master/xingshi.apk' };
  }
  if (params.get('auth') === '1') {
    DATA.auth = {
      expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000,
      activatedAt: Date.now(),
      lastShownAt: Date.now(),
      lastVerifiedAt: Date.now(),
      verifyCount: 1,
      mode: 'time',
      remaining: 0,
      networkTime: Date.now()
    };
  }
  if (params.get('auth') === 'count') {
    DATA.auth = {
      expiresAt: 0,
      activatedAt: Date.now(),
      lastShownAt: Date.now(),
      lastVerifiedAt: Date.now(),
      verifyCount: 1,
      mode: 'count',
      remaining: 35,
      networkTime: Date.now()
    };
  }
  if (params.get('land')) window.__musicLandscape = params.get('land');
  if (params.get('blur')) {
    DATA.settings = Object.assign({}, DATA.settings, {
      lyric: { size: 1, family: 'sans', color: '#ffffff', blur: true, blurUser: true, blurLevel: Number(params.get('blur')) || 1.4 }
    });
  }
  if (params.get('merge') === '1') {
    DATA.settings = { materialEnabled: true, materialMerge: true, materialColumns: 1 };
  }
  if (params.get('music') === '1' || params.get('music') === 'empty') {
    DATA.agreement = { accepted: true, version: '1.2.6', acceptedAt: Date.now() };
    DATA.meta = { tourSeen: true, networkNoticeShown: true };
  }
  if (params.get('music') === '1') {
    var coverSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480">' +
      '<rect width="480" height="480" fill="#0B1F3A"/>' +
      '<circle cx="240" cy="196" r="92" fill="#EDF2FA" opacity="0.92"/>' +
      '<circle cx="240" cy="196" r="34" fill="#0B1F3A"/>' +
      '<text x="240" y="368" text-anchor="middle" font-size="40" fill="#EDF2FA">星 拾 音 乐</text></svg>';
    DATA.playlist = [
      {
        id: 'mock-song-1',
        title: '最伟大的作品',
        artist: '周杰伦',
        cover: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(coverSvg),
        source: 'local',
        path: '/data/user/0/com.xingshiqutu.wyyl/files/music/mock-song-1.mp3',
        src: '',
        name: '最伟大的作品.mp3',
        lyrics: '[ti:最伟大的作品]\n[ar:周杰伦]\n[offset:+200]\n[00:00.00]哥穿着复古西装\n[00:02.50][00:08.00]拿着手杖弹着魔法乐章\n[00:06.00]漫步走在莎玛丽丹\n[00:12]被岁月翻新的时光\n[00:16.50]望不到边界的帝国\n[00:20.00]用音符筑成的王座',
        duration: 252000,
        addedAt: Date.now() - 3600000
      },
      {
        id: 'mock-song-2',
        title: '直链测试音频',
        artist: '星拾',
        cover: '',
        source: 'url',
        path: '',
        src: 'https://example.com/demo-audio.mp3',
        name: '',
        lyrics: '',
        duration: 0,
        addedAt: Date.now() - 600000
      }
    ];
    var mockTitle = params.get('mtitle');
    if (mockTitle) DATA.playlist[0].title = mockTitle;
    DATA.music = { currentId: 'mock-song-1', volume: 70 };
  }
  window.__mockLog = [];
  function reply(id, payload) {
    setTimeout(function () {
      try { window.__nativeResult(String(id), payload); } catch (e) { }
    }, window.__mockReplyDelay || 20);
  }
  function now() { return Date.now(); }
  function jsonResponse(body, status) {
    status = status || 200;
    return { ok: status >= 200 && status < 300, status: status, body: body, date: new Date().toUTCString(), url: '', contentType: 'application/json', error: '' };
  }
  function htmlResponse(body) {
    return { ok: true, status: 200, body: body, date: new Date().toUTCString(), url: '', contentType: 'text/html', error: '' };
  }
  var mockMusic = { trackId: '', prepared: false, playing: false, completed: false, position: 0, duration: 0, volume: 70, timer: null };
  function mockMusicStatus() {
    return {
      ok: true, trackId: mockMusic.trackId, prepared: mockMusic.prepared, completed: mockMusic.completed,
      playing: mockMusic.playing, position: mockMusic.position, duration: mockMusic.duration, volume: mockMusic.volume
    };
  }
  function mockMusicTick() {
    if (!mockMusic.playing) return;
    mockMusic.position += 500;
    if (mockMusic.position >= mockMusic.duration) {
      mockMusic.position = mockMusic.duration;
      mockMusic.playing = false;
      mockMusic.completed = true;
    }
  }
  var parseData = {
    code: 200,
    msg: '解析成功',
    data: {
      title: '测试视频标题：这是一条用于界面测试的短视频',
      cover: 'https://i1.hdslb.com/bfs/archive/cover-test.jpg',
      video: 'https://upos-sz-mirrorhw.bilivideo.com/upgcxcode/test-video.mp4',
      music: {
        url: 'https://upos-sz-mirrorhw.bilivideo.com/upgcxcode/test-music.mp3',
        title: '测试背景音乐',
        author: '星拾'
      },
      images: [],
      live_photo: []
    }
  };
  if (params.get('agree') === '1') {
  DATA.agreement = { accepted: true, version: '1.3.5', acceptedAt: Date.now() };
  DATA.meta = DATA.meta || {};
  DATA.meta.tourSeen = true;
  DATA.meta.networkNoticeShown = true;
}
window.XingshiNative = {
    getEnv: function () {
      var env = {
        ok: true, version: '1.0.0', versionCode: 1, packageName: 'com.xingshiqutu.wyyl',
        sdk: 35, model: 'Mock Pixel', manufacturer: 'Test', storage: true, overlay: true,
        install: true, network: true, vpn: false, proxy: false, blockReason: '',
        dataPath: '/data/user/0/com.xingshiqutu.wyyl/files/xingshi-data.json',
        rootFlagPath: '/storage/emulated/0/.xingshiqutu/free.json'
      };
      try {
        var params = new URLSearchParams(location.search);
        if (params.get('offline') === '1') { env.network = false; env.blockReason = 'no_network'; }
        if (params.get('vpn') === '1') { env.vpn = true; env.blockReason = 'vpn'; }
        if (params.get('proxy') === '1') { env.proxy = true; env.blockReason = 'proxy'; }
        if (params.get('brand') === 'xiaomi') { env.manufacturer = 'Xiaomi'; env.model = '14'; }
        if (params.get('brand') === 'other') { env.manufacturer = 'Test'; env.model = 'Mock Pixel'; }
      } catch (e) { }
      return JSON.stringify(env);
    },
    getAppInfo: function () { return this.getEnv(); },
    appSecrets: function () {
      try {
        var raw = atob('A2NOR1EfEFQvDgAADRk7FR9KUw1PBxcfCBpUSFwJGURDFwoKFx0bCF0GDFlCGBoSWkVkR1NKHlQULQIIExweLBYRSxdNTVZaSVFbVl5RWxxfClZGGQhaVUBaREsIC1ZTHktCbVNIS08PBwk+CgVMXVNKAVkZHxBRV0YPFxpGEUQMABceF0cAAgdHC08FBUFHcklORREKAUcmChpJQklMUkJZURhcQlpZSVsLUl4JCBlfXFFGHgwKUksOSwFnT0NJFg87FR9KUw1PBxcfCBpUSFwJGURDFwoKFx0bCF0GDFlCDAwGFQwAE1FEYw1NTQ0NMwwXRUlISxhcXlteSURXVUJaDBhADgJfSlpcShUNDRhVCUFHcklORQAdC1kEGw8OORkHRUlIS0UZGxMYQkZBBgMBR1UEDgwfDQZACRYcRl4YDQ4CDEtkGnk=');
        var key = 'xingshi-mock';
        var out = '';
        for (var i = 0; i < raw.length; i += 1) out += String.fromCharCode(raw.charCodeAt(i) ^ key.charCodeAt(i % key.length));
        return out;
      } catch (e) { return '{}'; }
    },
    takeLaunchAction: function () { var action = launchAction; launchAction = ''; return action; },
    nativeReady: function () { },
    setBarHidden: function () { return ''; },
    getData: function () { return JSON.stringify(DATA); },
    saveData: function (json) {
      try {
        DATA = JSON.parse(json);
        if (persist) localStorage.setItem('__mock_data', json);
      } catch (e) { }
      return JSON.stringify({ ok: true, bytes: String(json || '').length });
    },
    getRootFlag: function () {
      var raw = null;
      try { raw = localStorage.getItem('__mock_root'); } catch (e) { }
      if (!raw) return JSON.stringify({ ok: true, storage: true, exists: false, data: null });
      return JSON.stringify({ ok: true, storage: true, exists: true, data: raw });
    },
    saveRootFlag: function (json) {
      try { localStorage.setItem('__mock_root', json); } catch (e) { }
      return JSON.stringify({ ok: true, path: '/storage/emulated/0/.xingshiqutu/free.json' });
    },
    hasStorageAccess: function () { return true; },
    requestStorageAccess: function () { return true; },
    hasOverlayAccess: function () { return true; },
    requestOverlayAccess: function () { return true; },
    canInstallPackages: function () { return true; },
    requestInstallPermission: function () { return true; },
    isNetworkAvailable: function () { return true; },
    getNetworkTime: function (id) { reply(id, { ok: true, time: now(), source: 'network' }); },
    httpRequest: function (id, method, url, body) {
      var u = String(url || '');
      window.__mockLog.push(method + ' ' + u);
      if (u.indexOf('/user/login/reg') >= 0) { reply(id, htmlResponse("<script>tmsg('注册成功');</script>")); return; }
      if (u.indexOf('suo.run/api/v1/generate') >= 0) {
        window.__mockShortBody = body;
        window.__mockShortSeq = (window.__mockShortSeq || 0) + 1;
        setTimeout(function () {
          reply(id, jsonResponse(JSON.stringify({
            code: 1,
            msg: 'success',
            data: { short_url: 'https://suo.run/s' + window.__mockShortSeq, short_code: 's' + window.__mockShortSeq }
          })));
        }, 120);
        return;
      }
      if (u.indexOf('/user/login/checkUser') >= 0) { reply(id, jsonResponse('{"status":200,"msg":"登陆成功"}')); return; }
      if (u.indexOf('/user/information') >= 0) {
        reply(id, htmlResponse('<label>UID</label><input class="form-control" value="15487979"><label>KEY</label><input class="form-control" value="j3DwohPljvDIUqDjCH">'));
        return;
      }
      if (u.indexOf('/user/index') >= 0) {
        reply(id, htmlResponse('<h5>剩余点数</h5><h3>20 点</h3><p>账号状态：正常</p>'));
        return;
      }
      if (u.indexOf('/home/api') >= 0) {
        parseAttempts += 1;
        var failFirst = false;
        try { failFirst = new URLSearchParams(location.search).get('parsefail') === '1'; } catch (e) { failFirst = false; }
        if (failFirst && parseAttempts === 1) {
          reply(id, jsonResponse(JSON.stringify({ code: 500, msg: '解析失败：该视频已被删除' })));
          return;
        }
        reply(id, jsonResponse(JSON.stringify(window.__mockParse || parseData)));
        return;
      }
      if (u.indexOf('material.json') >= 0) {
        var materialRows = [
          { '标题': '樱花飘落的速度 是我想你的频率# 春樱 # 实况图', '链接': 'https://v.douyin.com/oCiQjhvmH3I/', '预览图': 'https://a1.boltp.com/2026/12/01/6b0e9fe914c7b.png', '精选': '是', '顺序': '3', '类型': '实况图', '头像': 'https://a1.boltp.com/avatar.png', '昵称': '星拾素材库', '主标题': '星拾素材库', '副标题': '精选短视频素材，点击卡片直接解析' },
          { '标题': '城市夜景延时摄影素材', '链接': 'https://v.douyin.com/night001/', '预览图': 'https://a1.boltp.com/2026/12/01/night.png', '精选': '否', '顺序': '1', '类型': '视频' },
          { '标题': '海边落日与浪花实况', '链接': 'https://v.douyin.com/sea002/', '预览图': 'https://a1.boltp.com/2026/12/01/sea.png', '精选': '是', '顺序': '2', '类型': '实况图' },
          { '标题': '海边多段实况合集', '链接': 'https://v.douyin.com/multi003/', '预览图': 'https://a1.boltp.com/2026/12/01/sea.png', '精选': '否', '顺序': '4', '类型': '多实况图' },
          { '标题': '小猪佩奇插画图片', '链接': 'https://v.douyin.com/image004/', '预览图': 'https://a1.boltp.com/2026/12/01/sea.png', '精选': '否', '顺序': '5', '类型': '图片' },
          { '标题': '其他素材示例', '链接': 'https://v.douyin.com/other005/', '预览图': 'https://a1.boltp.com/2026/12/01/sea.png', '精选': '否', '顺序': '6', '类型': '其他' }
        ];
        var text = window.__mockMaterialText || materialRows.map(function (row) { return JSON.stringify(row); }).join('\n');
        setTimeout(function () {
          reply(id, { ok: true, status: 200, body: text, date: new Date().toUTCString(), url: u, contentType: 'application/json', error: '' });
        }, 700);
        return;
      }
      if (u.indexOf('/raw/master/') >= 0 && /\.html(\?|#|$)/i.test(u)) {
        reply(id, htmlResponse('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;background:#0B2E6F;color:#fff;font-family:sans-serif;padding:18px}h1{font-size:20px;margin:0 0 8px}p{font-size:13px;line-height:1.6;margin:0}</style></head><body><h1>热文件公告</h1><p>这段 HTML 已直接在公告弹窗中运行。</p><script>document.body.dataset.ran="1";</script></body></html>'));
        return;
      }
      if (u.indexOf('latest.json') >= 0) {
        if (window.__mockLatest) { reply(id, jsonResponse(JSON.stringify(window.__mockLatest))); return; }
        reply(id, { ok: false, status: 404, body: '', date: new Date().toUTCString(), url: u, contentType: 'text/html', error: '404' });
        return;
      }
      if (u.indexOf('ad.json') >= 0) {
        if (window.__mockAd) { reply(id, jsonResponse(JSON.stringify(window.__mockAd))); return; }
        reply(id, { ok: false, status: 404, body: '', date: new Date().toUTCString(), url: u, contentType: 'text/html', error: '404' });
        return;
      }
      reply(id, { ok: false, status: 404, body: '', date: new Date().toUTCString(), url: u, contentType: '', error: 'not mocked' });
    },
    downloadMedia: function (id, specJson) {
      var spec = {};
      try { spec = JSON.parse(specJson || '{}'); } catch (e) { }
      var kind = spec.kind || 'video';
      var isMotion = kind === 'live';
      var isMusic = kind === 'music';
      var ext = isMotion ? '.jpg' : isMusic ? '.mp3' : (kind === 'image' || kind === 'cover' ? '.jpg' : '.mp4');
      var name = (spec.title || '作品') + '_' + Date.now() + ext;
      reply(id, {
        ok: true, uri: 'content://media/external/file/999', path: (isMusic ? 'Music/' : 'DCIM/') + '星拾取图/' + name,
        name: name,
        mime: isMusic ? 'audio/mpeg' : (kind === 'image' || kind === 'cover' || isMotion ? 'image/jpeg' : 'video/mp4'),
        size: 204800, thumb: '', kind: kind, title: spec.title || '作品', savedAt: now(),
        motion: isMotion, protocol: spec.liveProtocol || 'auto',
        secondaryUri: '',
        secondaryPath: '',
        secondaryName: ''
      });
    },
    downloadUpdate: function (id) { reply(id, { ok: false, error: '测试环境不下载更新' }); },
    installUpdate: function () { return JSON.stringify({ ok: false, error: '测试环境' }); },
    getClipboard: function () { return 'https://www.bilibili.com/video/BV1GJ411x7h7'; },
    copyText: function (text) { window.__lastCopy = text; return true; },
    copyTextAsync: function (id, text) { window.__lastCopy = text; reply(id, { ok: true }); },
    fetchImageData: function (id, url) {
      window.__mockLog.push('IMG ' + String(url || ''));
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"><rect width="16" height="16" fill="#2b2f36"/></svg>';
      reply(id, { ok: true, mime: 'image/svg+xml', dataUrl: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) });
    },
    classifyImage: function (id) {
      setTimeout(function () {
        reply(id, { ok: true, status: 200, body: JSON.stringify(window.__mockNsfw || { drawing: 0.9, neutral: 0.08, hentai: 0.01, porn: 0.01, sexy: 0.01 }) });
      }, 300);
    },
    pickImage: function (id, maxSize, quality) {
      var size = 640;
      var canvas = document.createElement('canvas');
      canvas.width = size; canvas.height = size;
      var ctx = canvas.getContext('2d');
      var grad = ctx.createLinearGradient(0, 0, size, size);
      grad.addColorStop(0, '#1b2a4a'); grad.addColorStop(1, '#7fa8e8');
      ctx.fillStyle = grad; ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = 'rgba(255,255,255,.92)';
      ctx.beginPath(); ctx.arc(size / 2, size * 0.42, size * 0.18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 72px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('封面', size / 2, size * 0.82);
      var dataUrl = canvas.toDataURL('image/jpeg', 0.82);
      setTimeout(function () {
        reply(id, { ok: true, dataUrl: dataUrl, width: size, height: size });
      }, 260);
    },
    diskStats: function (id) {
      setTimeout(function () {
        reply(id, { ok: true, total: 274877906944, free: 107374182400, app: 536870912, other: 166966652928 });
      }, 180);
    },
    scanAppCache: function (id) {
      var steps = [19, 64, 242, 392, 520, 600];
      var values = [10, 28, 50, 68, 84, 94];
      steps.forEach(function (ms, index) {
        setTimeout(function () {
          if (window.__nativeProgress) window.__nativeProgress(id, values[index]);
        }, ms);
      });
      setTimeout(function () {
        reply(id, { ok: true, cacheBytes: 482304, externalBytes: 65536, updateBytes: 0, cacheFiles: 14, cookies: 3 });
      }, 600);
    },
    clearAppCache: function (id) {
      setTimeout(function () { reply(id, { ok: true, freed: 547840 }); }, 500);
    },
    uninstallApp: function (id) {
      window.__mockUninstall = true;
      setTimeout(function () { reply(id, { ok: true }); }, 120);
    },
    openAppSettings: function (id) {
      window.__mockAppSettings = true;
      setTimeout(function () { reply(id, { ok: true }); }, 120);
    },
    deleteSavedMedia: function (id, json) {
      var records = [];
      try { records = JSON.parse(json || '[]'); } catch (e) { }
      var deleted = records.map(function (r, i) { return typeof r.i === 'number' ? r.i : i; });
      window.__mockDeletedMedia = deleted;
      reply(id, { ok: true, deleted: deleted, failed: [], error: '' });
    },
    shareText: function (text) { window.__lastShare = text; return true; },
    isLogBuild: function () { return false; },
    appLog: function (tag, message) { (window.__mockLogs = window.__mockLogs || []).push({ tag: String(tag || ''), message: String(message || '') }); },
    logText: function () { return (window.__mockLogs || []).map(function (row) { return row.tag + '  ' + row.message; }).join('\n'); },
    clearLog: function () { window.__mockLogs = []; },
    shareLog: function () { window.__lastShare = (window.__mockLogs || []).length ? 'log' : ''; return true; },
    openUrl: function () { return true; },
    openBrowser: function (url) { window.__lastBrowserUrl = url; return true; },
    openEmail: function (address) { window.__lastEmail = address; return true; },
    openWechat: function () { return false; },
    openFile: function () { return true; },
    openDirectory: function () { return true; },
    setFloating: function (id, enabled, configJson) {
      if (id === 'config' || id === 'main') {
        window.__mockFloatingConfig = configJson;
        window.__mockFloatingEnabled = enabled;
      }
      return JSON.stringify({ ok: true, enabled: true });
    },
    isFloatingEnabled: function () { return !!window.__mockFloatingEnabled; },
    getFloatingConfig: function () { return window.__mockFloatingConfig || JSON.stringify({ directParse: false, autoSave: false, showTitle: true, showLink: true }); },
    exportLyrics: function (id, fileName, content) {
      setTimeout(function () {
        reply(id, { ok: true, path: '下载/' + fileName + '.lrc' });
      }, 220);
    },
    pickMusic: function (id, kind) {
      setTimeout(function () {
        if (kind === 'lyrics') {
          reply(id, {
            ok: true,
            name: 'demo.lrc',
            text: '[ti:最伟大的作品]\n[ar:周杰伦]\n[offset:+200]\n[00:00.00]哥穿着复古西装\n[00:02.50][00:08.00]拿着手杖弹着魔法乐章\n[00:06.00]漫步走在莎玛丽丹\n[00:12]被岁月翻新的时光\n[00:16.50]望不到边界的帝国\n[00:20.00]用音符筑成的王座'
          });
          return;
        }
        reply(id, {
          ok: true,
          path: '/data/user/0/com.xingshiqutu.wyyl/files/music/mock-song-new.mp3',
          name: 'demo-song.mp3', size: 4194304, ext: 'mp3', mime: 'audio/mpeg',
          title: '最伟大的作品', artist: '周杰伦', duration: 252000
        });
      }, 280);
    },
    musicLoad: function (id, src, trackId, volume) {
      if (mockMusic.timer) { clearInterval(mockMusic.timer); mockMusic.timer = null; }
      mockMusic.trackId = String(trackId || '');
      mockMusic.prepared = false;
      mockMusic.playing = false;
      mockMusic.completed = false;
      mockMusic.position = 0;
      mockMusic.duration = 252000;
      mockMusic.volume = typeof volume === 'number' ? volume : 70;
      setTimeout(function () {
        mockMusic.prepared = true;
        mockMusic.playing = true;
        mockMusic.timer = setInterval(mockMusicTick, 500);
        reply(id, mockMusicStatus());
      }, 500);
    },
    musicStatus: function () { return JSON.stringify(mockMusicStatus()); },
    musicPause: function () { mockMusic.playing = false; return JSON.stringify(mockMusicStatus()); },
    musicResume: function () {
      if (!mockMusic.prepared) return JSON.stringify(mockMusicStatus());
      mockMusic.completed = false;
      if (mockMusic.position >= mockMusic.duration) mockMusic.position = 0;
      mockMusic.playing = true;
      return JSON.stringify(mockMusicStatus());
    },
    musicSeek: function (ms) {
      mockMusic.position = Math.max(0, Math.min(Number(ms) || 0, mockMusic.duration));
      mockMusic.completed = false;
      return JSON.stringify(mockMusicStatus());
    },
    musicSetVolume: function (percent) {
      mockMusic.volume = Math.max(0, Math.min(100, Number(percent) || 0));
      return JSON.stringify(mockMusicStatus());
    },
    musicStop: function () {
      if (mockMusic.timer) { clearInterval(mockMusic.timer); mockMusic.timer = null; }
      mockMusic.trackId = '';
      mockMusic.prepared = false;
      mockMusic.playing = false;
      mockMusic.completed = false;
      mockMusic.position = 0;
      return JSON.stringify(mockMusicStatus());
    },
    musicCacheStats: function (id) {
      setTimeout(function () { reply(id, { ok: true, bytes: 8388608, count: 2 }); }, 120);
    },
    clearMusicCache: function (id) {
      setTimeout(function () { reply(id, { ok: true, bytes: 8388608, deleted: 2 }); }, 200);
    },
    deleteMusicFile: function (id, path) {
      setTimeout(function () { reply(id, { ok: true, bytes: 4194304, deleted: 1, path: String(path || '') }); }, 120);
    },
    musicNotify: function (id, title, artist, cover, playing) {
      window.__mockMusicNotification = { title: title, artist: artist, cover: cover ? cover.length : 0, playing: !!playing };
      setTimeout(function () { reply(id, { ok: true }); }, 30);
    },
    musicNotifyClear: function (id) {
      window.__mockMusicNotification = null;
      setTimeout(function () { reply(id, { ok: true }); }, 30);
    },
    requestNotificationPermission: function (id) {
      setTimeout(function () { reply(id, { ok: true }); }, 30);
    },
    finishApp: function () { },
    toastNative: function () { }
  };
  window.__nativeAction = function () { };
  window.__nativeResume = function () { };
})();



