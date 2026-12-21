(function () {
  'use strict';

  const APP_VERSION = "1.4.5";
  var APP_VERSION_CODE = 386;
  var REMOTE_BASE = 'https://gitee.com/dingyiyun/Star-Pick/raw/master';
  var REPO_PAGE = 'https://gitee.com/dingyiyun/Star-Pick';
  var API_BASE = 'https://api.videoparse.cn';
  var WECHAT_ARTICLE = 'https://mp.weixin.qq.com/s/1Hh4BpAZvAi34QrIqTVqaQ';
  var LIVE_GUIDE_URL = 'https://pcnnn4wh1e50.feishu.cn/wiki/SPEbwzSiHiCLxJkPfMOcP4v6n3c?from=from_copylink';
  var USAGE_GUIDE_URL = 'https://pcnnn4wh1e50.feishu.cn/wiki/POmRwqFKyijXbbkheuyc2VuAnWd?from=from_copylink';
  var SHARE_TEXT = '我正在使用星拾软件，推荐给你使用，打开 https://gitee.com/dingyiyun/Star-Pick 获取。';
  var LIVE_PROTOCOLS = [
    { key: 'auto', name: '自动识别', desc: '按本机品牌选择相册兼容的封装' },
    { key: 'google', name: 'Google 标准', desc: 'Android 通用 Motion Photo 格式' },
    { key: 'oppo', name: 'OPPO / realme / 一加', desc: '附带 OPPO 相册识别标记' },
    { key: 'xiaomi', name: '小米 / Redmi / POCO', desc: '兼容 MIUI 旧版实况字段' },
    { key: 'samsung', name: '三星', desc: '三星相册动态照片格式' },
    { key: 'vivo', name: 'vivo / iQOO', desc: 'vivo 相册动态照片格式' },
    { key: 'huawei', name: '华为 / 荣耀', desc: '华为相册动态照片格式' }
  ];
  var MUSIC_FORMATS = [
    { key: 'mp3', name: 'MP3', desc: '兼容性最好，绝大多数设备都能直接播放' },
    { key: 'wav', name: 'WAV', desc: '无损 PCM，体积较大，适合保留原始音质' },
    { key: 'm4a', name: 'M4A', desc: 'AAC 编码，体积更小，音质接近 MP3' }
  ];
  var MUSIC_SAMPLE_RATES = [
    { value: 0, name: '保持原始', desc: '跟随源音频采样率' },
    { value: 48000, name: '48000 Hz', desc: '高解析音频常用采样率' },
    { value: 44100, name: '44100 Hz', desc: 'CD 音质标准采样率' },
    { value: 32000, name: '32000 Hz', desc: '体积更小，适合语音类内容' },
    { value: 22050, name: '22050 Hz', desc: '体积最小，音质损失较明显' }
  ];
  var MUSIC_BIT_DEPTHS = [
    { value: 16, name: '16 位', desc: '通用位深，兼容性最好' },
    { value: 24, name: '24 位', desc: '更高动态范围，仅 WAV 支持' }
  ];
  var MUSIC_BITRATES = [
    { value: 320, name: '320 kbps', desc: '最高码率，音质最好' },
    { value: 256, name: '256 kbps', desc: '高码率，体积适中' },
    { value: 192, name: '192 kbps', desc: '均衡码率，日常够用' },
    { value: 128, name: '128 kbps', desc: '体积最小，适合只听取信息' }
  ];
  var SAVE_CATEGORIES = [
    { key: 'all', name: '全部' },
    { key: 'image', name: '图片' },
    { key: 'video', name: '视频' },
    { key: 'live', name: '动图' },
    { key: 'music', name: '音乐' }
  ];
  var SAVE_LAYOUTS = [
    { key: 'classic', name: '传统' },
    { key: 'glass', name: '质感' }
  ];
  var DAY = 86400000;
  var HOUR = 3600000;
  var MINUTE = 60000;
  var WEEK = 7 * DAY;
  // 未授权用户每个周期（7 天）可免费解析的次数
  var FREE_WEEK_LIMIT = 3;
  var AD_REWARD_MAX_STACKS = 5;
  var AD_CHANCES_PER_STACK = 3;
  var MAX_SAVES = 60;
  var MAX_RECORDS = 80;
  var CHANGELOG = [
    {
      version: '1.4.5',
      notes: [
        '保存页保存内容列表新增排版切换，可在「传统」与「质感」两种排版间切换；质感排版采用暗黑点阵背景、液态玻璃浮卡、WebGL 三维玻璃文件夹与胶囊按钮。'
      ]
    },
    {
      version: '1.4.4',
      notes: [
        '新增观看广告获取解析次数功能（不影响进群授权）。'
      ]
    },
    {
      version: '1.4.3',
      notes: [
        '优化了音乐播放器体验。'
      ]
    },
    {
      version: '1.4.2',
      notes: [
        '优化了一些UI'
      ]
    },
    {
      version: '1.4.1',
      notes: [
        '【新增】',
        '「宝贝回家」公益寻亲版块上线：解析页底部随机展示一条走失 / 寻亲信息，整张卡片可点开原始寻亲页',
        '解析页新增「字幕解析」模式：自己填 API Key 即可提取视频字幕，按句分段、可一键或分段复制',
        '在线搜索一次 30 首，底部「查看更多」继续翻；搜索结果与在线歌单详情页都能「全部播放」',
        '【优化】',
        '网易云乐评只在播放页出现，改成深色卡片，每 3 到 12 秒翻一张、最多叠三张',
        '没有封面或歌词的歌会自动去平台补齐，找不到隔 10 分钟再试',
        '【修复】',
        '修好繁体界面反复闪烁、歌词页播放按钮点不动、在线歌单详情为空、歌单超 40 首丢歌、平台与播放来源选择重启丢失等问题',
        '【其他】',
        '星拾 Windows 端已上架，可在 https://gitee.com/dingyiyun/star-pick-pc 下载'
      ]
    },
    {
      version: '1.4.0',
      notes: [
        '【修复】',
        '修复歌词部分显示异常的 bug',
        '修复内置浏览器某些场景下卡死的 bug',
        '修复切换页面时偶发弹窗的 bug',
        '修复在线音乐搜索结果经常无法播放的 bug',
        '修复数据包导出兼容 Windows 格式的问题',
        '修复播放页面卡死后播放键失效的问题',
        '修复播放列表点击后无法正常播放的问题',
        '修复歌词在线搜索的问题',
        '修复 K 歌双槽推进的问题',
        '修复底栏遮挡页面与抽屉控件、导致点不到的问题',
        '修复音乐搜索页无法滚动、歌单歌名乱码的问题',
        '【安全兼容】',
        '修复远程调试隐私暴露问题',
        '修复 http 注入泄露隐私问题',
        '【更改】',
        '芸芸平台登录时优先展示 PhoneUA',
        '音乐页底栏随页签切换为「列表 / 搜索」',
        '播放列表顶部不再显示搜索框',
        '未登录提示弹出后自动展开音乐账号抽屉',
        '【新增】',
        '迷你播放条',
        '音乐搜索页：为你推荐、热播榜、最新榜与分类歌单',
        '星拾 Windows 端（https://gitee.com/dingyiyun/star-pick-pc），目前还未发布，项目已建立'
      ]
    },
    {
      version: '1.3.9',
      notes: [
        '【解析与保存】',
        '修复网易云 VIP 歌曲获取不到播放地址、播放来源重命名后重启变回原名的问题',
        '每日壁纸改用新接口，超时自动切换备用来源；视频文件播放不再出现组件异常',
        '【播放列表与歌单】',
        '修复底栏在浅色模式下不适配、遮挡最后一首歌；同一歌单内不再重复添加同一首歌，跨平台重名只在歌单内用黄色歌名提示',
        '新增「最近播放」：自动记录最近 200 首与播放次数，可移除单曲或清空记录',
        '歌单支持导出导入 .xsmusic 数据包；最近播放的菜单新增「缓存设置」，可按首数（100–2000）或体积（100MB–64GB）限制缓存',
        '【播放页】',
        '「更多」面板重排：封面设置、定时播放、音量增益、渐入渐出、频谱设置、封面律动、播放页歌词设置、桌面歌词、自动隐藏底部栏、编辑歌曲、缓存歌曲',
        '封面支持方形、圆形、全屏、黑胶四种样式；黑胶只显示旋转的唱片，全屏与黑胶不参与封面律动',
        '播放页歌词支持滚动与 K 歌两种模式：滚动按当前句居中，行数可选自适应/单行/三行/五行/七行；K 歌固定两行槽位，逐字唱亮',
        '渐入渐出上限扩到 3 分钟，定时播放自定义改用分钟档；两者都有快捷选项、拖动与确定',
        '缓存歌曲在「更多」里显示「已缓存」状态',
        '【音乐与在线】',
        '修复 QQ 音乐授权后读不到登录状态与会员信息的问题（改用网页登录校验并补齐会员接口）',
        '酷我、酷狗、咪咕登录后尝试从 cookie 读取昵称，读不到仍显示「已登录」',
        '在线搜索等全屏抽屉恢复满高展开，不再缩在屏幕底部',
        '【离线与设置】',
        '没有网络时只保留音乐与设置，恢复网络后自动恢复',
        '重写用户协议：新增未成年人使用条款，补充最近播放、缓存上限与离线模式说明',
        '应用权限清单补齐前台服务与媒体播放权限，说明通知与后台播放的用途',
        '个人信息收集清单补充最近播放、封面与歌词设置、缓存上限',
        '功能介绍补充封面样式、播放页歌词、缓存设置、最近播放、离线模式与歌词编辑',
        '新用户引导更新音乐步骤文案，首次启动的协议弹窗增加要点摘要',
        '清理软件缓存时一并清空最近播放记录',
        '导入大体积 .xsmusic 数据包不再因内存不足闪退；导入的歌单时长显示正确，GBK 歌词自动转码；视频歌曲会按视频播放，导出时一并打包'
      ]
    },
    {
      version: '1.3.8',
      notes: [
        '【新增】',
        '音乐功能新增在线搜索，用户可以通过功能设置开启互联网搜索服务后启用该功能',
        '新增桌面歌词、频谱、调 EQ、音质选择、评论区功能',
        '支持上传本地视频后以视频作为封面播放',
        '【优化】',
        '主题配色有所修改，优化了显示效果',
        '修复深色模式不跟随系统显示的 bug'
      ]
    },
    {
      version: '1.3.7',
      notes: [
        '修复换歌、拖动进度条、暂停后重新播放时频谱不显示的问题。',
        '修复了播放器上的一些已知问题。'
      ]
    },
    {
      version: '1.3.6',
      notes: [
        '新增了 Music 播放器、播放歌单与音频解析能力。',
        '该功能比较牛逼，如果不会使用的话，可以在设置页面中的「软件使用帮助指南」获取到帮助。',
        '欢迎各位宝宝更新。'
      ]
    },
    {
      version: '1.3.5',
      notes: ['新增Music播放器。']
    },
    {
      version: '1.3.4',
      notes: [
        '新增解析背景音乐，支持自定义转码。',
        '保存版块新增分类设置。',
        '解析图片可直接设置为背景。'
      ]
    },
    {
      version: '1.3.2',
      notes: ['解析失败时可以直接点击「重新尝试」，重新请求接口后再试一次。']
    },
    {
      version: '1.3.1',
      notes: ['未授权用户每周免费解析次数由 1 次改为 3 次。', '授权成功后免费次数清零，授权过期后仍可正常解析 3 次。', '修复视频与实况内容无法播放的问题。']
    },
    {
      version: '1.3.0',
      notes: ['精简界面提示文案，修复首页横幅背景高度，提示条关闭按钮与首行文字对齐。']
    },
    {
      version: '1.2.6',
      notes: ['新增 主页搜索资源 功能。']
    },
    {
      version: '1.2.5',
      notes: [
        '【新增】',
        '导航结构：固定底部 4 标签栏（解析 / 保存 / 素材 / 设置）；保存、素材升级为独立根页面。',
        '个人化功能：首页个人资料卡、资料编辑页；明暗模式 + 5 套主题强调色；主页 Logo 可调位置/大小、可关闭；自定义首页背景；新版应用图标。',
        '解析、素材：实况时长判断提示；内容多标签分类；多选保存、分享；素材每日缓存、骨架加载屏；上传图片内容安全检测。',
        '合规能力：分组设置页；重构关于页面；完整用户协议、权限说明、个人信息收集清单；首次启动强制协议同意流程；Gitee 仓库访问入口。',
        '缓存管理：完整缓存管理页，支持 12 类缓存分类，提供临时/全部两套清理预设，可单独勾选清理项，清理前展示占用体积。',
        '【修复】',
        'UI 布局：二级页面被状态栏遮挡；底部按钮、提示弹窗被底栏遮挡；素材小屏分类栏裁切；设置行文本对齐错乱；缓存页控件顺序错误。',
        '组件异常：主题、Logo 配置重启丢失。',
        '功能逻辑：长实况保存相册无法播放；协议弹窗内容和详情页不一致；公告弹窗 HTML 空白；浏览器打开仓库失败无降级反馈。',
        '【优化】',
        '素材页常驻刷新按钮改为下拉刷新。',
        '架构：页面任务收敛，一屏只承担单一核心任务，消除重复入口。',
        '解析：自动提取粘贴文本内链接；解析失败输出明确错误信息；视频改为自绘播放控件；多条内容抽屉分类浏览。',
        '素材：支持单/双列视图切换，分类条横向滚动。',
        '视觉交互：统一字号、间距、圆角规范；按钮、开关、复选框增加动效；提升色彩对比度，完善深色模式；点击热区 ≥44px。',
        '本次主要更新内容为 UI 更新，更新内容较多，更新后可能需要较长时间适应新版本。建议所有用户更新。'
      ]
    },
    { version: '1.2.4', notes: ['重大UI更新和主页逻辑变更。'] },
    { version: '1.2.3', notes: ['重大UI更新。'] },
    { version: '1.2.2', notes: ['UI更新。'] },
    { version: '1.2.1', notes: ['优化了部分内容。'] },
    { version: '1.2.0', notes: ['优化了网页展示的效果。'] },
    { version: '1.1.52', notes: ['优化了网页展示的效果。'] },
    { version: '1.1.51', notes: ['优化了融合后的显示状态。'] },
    { version: '1.1.50', notes: ['优化了一些已知问题。'] },
    { version: '1.1.49', notes: ['优化了一些已知问题。'] },
    { version: '1.1.48', notes: ['调整热门素材页顶部按钮布局，设置按钮移至最右侧。'] },
    { version: '1.1.47', notes: ['新增热门素材与解析融合模式，搜索即寻找素材。'] },
    { version: '1.1.46', notes: ['新增次数授权模式。'] },
    { version: '1.1.45', notes: ['全部内容进入时默认不勾选素材，需手动选择后保存。'] },
    { version: '1.1.44', notes: ['新增：热门素材版块，热门素材版块新增分类选择和布局切换。优化公告展示逻辑。优化了部分逻辑体验。建议更新。'] },
    { version: '1.1.43', notes: ['新增：热门素材版块，热门素材版块新增分类选择和布局切换。优化公告展示逻辑。优化了部分逻辑体验。建议更新。'] },
    { version: '1.1.42', notes: ['新增：热门素材版块，热门素材版块新增分类选择和布局切换。优化公告展示逻辑。优化了部分逻辑体验。建议更新。'] },
    { version: '1.1.41', notes: ['新增：热门素材版块，热门素材版块新增分类选择和布局切换。优化公告展示逻辑。优化了部分逻辑体验。建议更新。'] },
    { version: '1.1.40', notes: ['新增：热门素材版块，热门素材版块新增分类选择和布局切换。优化公告展示逻辑。优化了部分逻辑体验。建议更新。'] },
    { version: '1.1.39', notes: ['新增：热门素材版块，热门素材版块新增分类选择和布局切换。优化公告展示逻辑。建议更新。'] },
    { version: '1.1.38', notes: ['新增：热门素材版块，热门素材版块新增分类选择和布局切换。建议更新。'] },
    { version: '1.1.37', notes: ['修复了一些已知问题'] },
    { version: '1.1.36', notes: ['热门素材新增分类筛选，改为双列卡片布局。'] },
    { version: '1.1.35', notes: ['优化了深色模式下的显示效果。'] },
    { version: '1.1.34', notes: ['新增加了素材库，宝宝们可以在素材库中找想要的素材了。'] },
    { version: '1.1.33', notes: ['热门素材新增版权投诉入口。'] },
    { version: '1.1.32', notes: ['修复热门素材主标题和副标题获取失败的问题。'] },
    { version: '1.1.31', notes: ['-'] },
    { version: '1.1.30', notes: ['优化热门素材的标题与卡片尺寸。'] },
    { version: '1.1.29', notes: ['新增热门素材页面，支持精选、默认、最新排序与搜索。'] },
    { version: '1.1.28', notes: ['选中素材的颜色调整为与界面主体色一致。'] },
    { version: '1.1.27', notes: ['存在实况时，主页解析结果只展示实况内容。'] },
    { version: '1.1.26', notes: ['优化了一些已知问题。'] },
    { version: '1.1.25', notes: ['全部内容改为分类卡片浏览，支持选中保存、全选、反选与分享。'] },
    { version: '1.1.24', notes: ['悬浮窗设置入口更名，保存动图关闭时隐藏实况保存协议。'] },
    { version: '1.1.23', notes: ['保存动图设置下增加非小米设备提示。'] },
    { version: '1.1.22', notes: ['悬浮窗附属功能改为二级菜单，与主设置项分开显示。'] },
    { version: '1.1.21', notes: ['修复了悬浮窗操作的bug，修复了悬浮窗部分功能无法正常使用的bug，优化了部分机型卡顿的bug。'] },
    { version: '1.1.20', notes: ['修复了悬浮窗操作的bug，修复了悬浮窗部分功能无法正常使用的bug，优化了部分机型卡顿的bug。'] },
    { version: '1.1.19', notes: ['修复了一些已知问题和动态效果。'] },
    { version: '1.1.18', notes: ['修复了一些已知问题。'] },
    { version: '1.1.17', notes: ['页面背景调整为 #F5F5F5，卡片与控件保持白色。'] },
    { version: '1.1.16', notes: ['页面背景调整为 #E3E3E3，卡片与控件保持白色。'] },
    { version: '1.1.15', notes: ['底部抽屉支持在内容区域上滑两次展开全屏；下拉仍从顶部条开始。'] },
    { version: '1.1.14', notes: ['底部抽屉连续上滑两次后自动打开全屏状态。'] },
    { version: '1.1.13', notes: ['接入视频与图片合法域名白名单，媒体播放和保存仅允许清单内域名。'] },
    { version: '1.1.12', notes: ['修复悬浮窗保存失败的问题，按平台补齐媒体请求来源。', '悬浮窗新增授权校验，授权过期时自动打开应用重新授权。'] },
    { version: '1.1.11', notes: ['修复解析内容无法播放的问题，视频与封面通过应用内媒体代理加载。'] },
    { version: '1.1.10', notes: ['单项保存只写入当前项目，不再附带保存视频封面。'] },
    { version: '1.1.9', notes: ['“全部内容”的保存选中按钮移到内容列表下方，跟随页面滚动。'] },
    { version: '1.1.8', notes: ['公告图片支持直接展示。', 'Picture 为网页时，在公告弹窗中直接内嵌该网页。'] },
    { version: '1.1.7', notes: ['首次引导最后一步新增底部抽屉上拉全屏演示。', '授权卡片所有状态均显示边缘流光。', '公告弹窗改用 notes 作为公告文本。'] },
    { version: '1.1.6', notes: ['新增首次使用聚光灯引导。', '新增网络、VPN 和代理环境检测页面。', '全站页脚统一为 ©无忧易连。'] },
    { version: '1.1.5', notes: ['全页面禁止双指缩放、双击缩放和视图放大。'] },
    { version: '1.1.4', notes: ['压缩首页授权与统计卡片高度，信息展示更紧凑。'] },
    { version: '1.1.3', notes: ['单个实况、视频或图片也可复制对应直链。', '保存实况改为真正的动态照片。', '新增手机厂商识别与实况保存协议切换。'] },
    { version: '1.1.2', notes: ['更新日志展示全部历史版本。', '当前版本使用边框标识。', '补充整理 1.0.0 以来的版本记录。'] },
    { version: '1.1.1', notes: ['短视频解析状态圆点颜色跟随授权状态同步。', '未授权与不足 1 天显示红色。'] },
    { version: '1.1.0', notes: ['悬浮窗面板移除“打开”入口。', '面板弹出位置跟随悬浮球当前位置。', '拖动面板标题可自由移动面板。'] },
    { version: '1.0.9', notes: ['首页授权与统计信息区整体缩小。', '压缩卡片留白与文字尺寸。'] },
    { version: '1.0.8', notes: ['右上角设置改为深色模式切换按钮。', '新增深色主题并同步状态栏、导航栏。'] },
    { version: '1.0.7', notes: ['修复本地保存空状态图标与文字的排列对齐。'] },
    { version: '1.0.6', notes: ['配色调整为深海蓝主题，主色 #022161。', '应用图标同步更新。'] },
    { version: '1.0.5', notes: ['复制校验码改为只复制纯校验码。'] },
    { version: '1.0.4', notes: ['校验码改为锁定输入框样式。', '核对码并入校验码控件展示。'] },
    { version: '1.0.3', notes: ['校验码固定 24 小时有效。', '24 小时内重复打开不刷新校验码。'] },
    { version: '1.0.2', notes: ['修复复制功能。', '解析设置改为在设置页内弹出。', '完善悬浮窗快捷面板。', '关注公众号入口移至设置页并移除底栏。', '修复更新日志点击与检测更新弹窗。'] },
    { version: '1.0.1', notes: ['首页改为白色背景并适配屏幕。', '取消启动时自动申请存储权限。', '校验码改为全字母并增加核对码。', '全部内容支持逐项保存。'] },
    { version: '1.0.0', notes: ['首个正式版本。', '支持短视频解析、图集与实况展示、本地保存。', '支持解析记录、授权激活与在线更新。'] }
  ];

  var Native = window.XingshiNative || null;

  // 接口地址与密钥来自加密资源 web/assets/secrets.dat，由原生层解出后经桥接传入；
  // 网页源码里不保留任何明文 key。
  var AppSecrets = {};
  if (Native && typeof Native.appSecrets === 'function') {
    try {
      var rawSecrets = Native.appSecrets();
      if (rawSecrets) AppSecrets = JSON.parse(rawSecrets) || {};
    } catch (error) {
      AppSecrets = {};
    }
  }

  var state = {
    data: null,
    env: {},
    root: { ok: false, storage: false, exists: false, data: {} },
    clock: { synced: false, base: 0, perf: 0, wall: 0 },
    currentResult: null,
    lastFailedUrl: '',
    checksum: '',
    authModal: null,
    busy: false,
    initStarted: false,
    blocked: false,
    tour: null,
    tourDone: null,
    dismissedAlerts: {},
    tab: 'home',
    pages: [],
    material: { items: [], meta: {}, filter: 'featured', query: '', loading: false, loaded: false },
    materialView: null,
    pendingStorage: false,
    pendingOverlay: false,
    pendingInstall: false,
    desiredOverlay: false,
    refreshSettings: null,
    updateProgress: null,
    otp: '',
    otpBusy: false,
    toastTimer: 0,
    snackTimer: 0,
    progressHandlers: {},
    saveJobs: {},
    seq: 0
  };

  var dom = {};

  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  function $$(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function icon(name, cls) {
    return '<svg class="icon ' + (cls || '') + '" aria-hidden="true"><use href="#i-' + name + '"></use></svg>';
  }

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function delay(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  }

  function uid() {
    return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
  }

  function isObject(value) {
    return !!value && typeof value === 'object' && !Array.isArray(value);
  }

  function asArray(value) {
    if (Array.isArray(value)) return value;
    if (value == null || value === '') return [];
    if (isObject(value)) return Object.keys(value).map(function (key) { return value[key]; });
    return [value];
  }

  function safeJson(text, fallback) {
    if (isObject(text) || Array.isArray(text)) return text;
    try {
      var parsed = JSON.parse(String(text || ''));
      return parsed == null ? fallback : parsed;
    } catch (error) {
      return fallback;
    }
  }

  function nativeParse(value) {
    if (typeof value !== 'string') return value;
    try { return JSON.parse(value); } catch (error) { return value; }
  }

  function defaultValue() {
    return {
      v: 1,
      installId: uid(),
      createdAt: Date.now(),
      auth: { mode: 'time', remaining: 0, expiresAt: 0, activatedAt: 0, lastShownAt: 0, lastVerifiedAt: 0, verifyCount: 0, networkTime: 0 },
      adReward: { stacks: 0, chances: 0 },
      checksum: { code: '', first: 0, second: 0, createdAt: 0, expiresAt: 0 },
      logs: {
        parseClicks: 0, success: 0, fail: 0, pasteClicks: 0, clearClicks: 0,
        apiChanges: 0, opens: 0, authCount: 0, image: 0, video: 0, live: 0
      },
      records: [],
      saves: [],
      playlist: [],
      musicLists: [{ id: 'default', name: '默认歌单', intro: '', cover: '', createdAt: 0 }],
      music: { currentId: '', volume: 70, volumeGain: 100, loudnessNorm: true, mode: 'list', listId: 'default', spectrumOn: true, spectrumStyle: 'wave', coverPulse: false, pulseLevel: 'mid', coverStyle: 'square', cacheLimit: { mode: 'count', count: 200, size: 2, unit: 'GB' } },
      agreement: { accepted: false, version: '', acceptedAt: 0 },
      settings: {
        overlay: false,
        liveSave: false,
        liveSaveTouched: false,
        liveProtocol: 'auto',
        resultColumns: 2,
        copyLink: true,
        directParse: false,
        parseMusic: true,
        musicTranscode: false,
        musicFormat: 'mp3',
        musicSampleRate: 0,
        musicBitDepth: 16,
        musicBitrate: 320,
        musicKeepParams: false,
        savesCategory: 'all',
        savesLayout: 'classic',
        lazyLoad: true,
        floatingDirect: false,
        floatingAutosave: false,
        floatingTitle: true,
        floatingLink: true,
        floatingTapClose: true,
        parseEnabled: true,
        savesEnabled: true,
        musicEnabled: true,
        materialEnabled: true,
        homeMaterialSearch: false,
        onlineSearch: false,
        onlineSearchAgreedAt: 0,
        onlineChannel: '',
        msPlatform: 'tx',
        msSource: 'platform',
        lang: 'zh-Hant',
      parseMode: 'default',
    subtitleKey: '',
        msCache: { at: 0, rec: [], hot: [], newest: [], cat: {} },
        onlineSourceKey: '',
        playQuality: 'auto',
        soundEffect: 'off',
        desktopLyric: false,
    nfComment: true,
        musicHelpClosed: false,
        autoHideTabbar: true,
        eqBands: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      eqOverrides: {},
        soundSources: [],
        materialMerge: false,
        materialColumns: 1,
        theme: '',
        themeMode: 'system',
        homeLogo: true,
        logoPosition: 'tl',
        logoSize: 'md',
        themeColor: 'glass',
        lyric: { size: 1, family: 'sans', color: '#ffffff', blur: false, blurUser: false, blurLevel: 1.4 }
      },
      api: null,
      profile: {
        qq: '3595806501',
        qqCustom: false,
        nickname: '我是奶蛙',
        nicknameCustom: false,
        signature: '这是奶蛙， 你个假粉丝。',
        signatureCustom: false,
        avatarMode: 'qq',
        avatarData: '',
        bgMode: 'daily',
        bgData: '',
        bgSource: '',
        bgDailyDate: '',
        bgDailySrc: '',
        bgDailyData: '',
        bgDailyClearedDate: '',
        bgRefreshSwitch: true
      },
      adState: { dismissedHash: '', history: [] },
      adCodeCache: [],
      parseCache: [],
      shortLinks: [],
      materialCache: { day: '', fetchedAt: 0, items: [], meta: {} },
      meta: {}
    };
  }

  function normalizeData(raw) {
    var base = defaultValue();
    var input = isObject(raw) ? raw : {};
    base.installId = input.installId || base.installId;
    base.createdAt = Number(input.createdAt) || base.createdAt;
    if (isObject(input.agreement)) {
      base.agreement.accepted = input.agreement.accepted === true;
      base.agreement.version = String(input.agreement.version || '');
      base.agreement.acceptedAt = Number(input.agreement.acceptedAt) || 0;
    } else if (isObject(raw) && Object.keys(raw).length > 0) {
      base.agreement.accepted = true;
    }
    if (isObject(input.auth)) {
      base.auth.mode = input.auth.mode === 'count' ? 'count' : 'time';
      base.auth.remaining = Math.max(0, Math.floor(Number(input.auth.remaining) || 0));
      base.auth.expiresAt = Number(input.auth.expiresAt) || 0;
      base.auth.activatedAt = Number(input.auth.activatedAt) || 0;
      base.auth.lastShownAt = Number(input.auth.lastShownAt) || 0;
      base.auth.lastVerifiedAt = Number(input.auth.lastVerifiedAt) || 0;
      base.auth.verifyCount = clamp(Number(input.auth.verifyCount) || 0, 0, 9);
      base.auth.networkTime = Number(input.auth.networkTime) || 0;
    }
    if (isObject(input.adReward)) {
      var adStacks = clamp(Math.floor(Number(input.adReward.stacks) || 0), 0, AD_REWARD_MAX_STACKS);
      var adChances = Math.floor(Number(input.adReward.chances) || 0);
      base.adReward.stacks = adStacks;
      base.adReward.chances = clamp(adChances, 0, adStacks * AD_CHANCES_PER_STACK);
    }
    if (isObject(input.checksum)) {
      base.checksum.code = String(input.checksum.code || '');
      base.checksum.first = clamp(Number(input.checksum.first) || 0, 0, 99);
      base.checksum.second = clamp(Number(input.checksum.second) || 0, 0, 99);
      base.checksum.createdAt = Number(input.checksum.createdAt) || 0;
      base.checksum.expiresAt = Number(input.checksum.expiresAt) || 0;
    }
    if (isObject(input.logs)) {
      Object.keys(base.logs).forEach(function (key) {
        base.logs[key] = Math.max(0, Number(input.logs[key]) || 0);
      });
    }
    if (Array.isArray(input.records)) base.records = input.records.filter(isObject).slice(0, MAX_RECORDS);
    if (Array.isArray(input.saves)) base.saves = input.saves.filter(isObject).slice(0, MAX_SAVES);
    var rawLyric = isObject(input.settings) && isObject(input.settings.lyric) ? input.settings.lyric : {};
    var lyricObj = isObject(base.settings.lyric) ? base.settings.lyric : {};
    var lyricSize = Number(rawLyric.size);
    lyricObj.size = isFinite(lyricSize) ? clamp(lyricSize, 0.8, 1.45) : 1;
    lyricObj.family = /^(sans|serif|mono)$/.test(String(rawLyric.family || '')) ? String(rawLyric.family) : 'sans';
    lyricObj.color = /^#[0-9a-fA-F]{6}$/.test(String(rawLyric.color || '')) ? String(rawLyric.color) : '#ffffff';
    lyricObj.blur = rawLyric.blurUser === true;
    lyricObj.blurUser = rawLyric.blurUser === true;
    var blurLevel = Number(rawLyric.blurLevel);
    lyricObj.blurLevel = isFinite(blurLevel) ? clamp(blurLevel, 0.6, 4) : 1.4;
    lyricObj.align = /^(left|center|right)$/.test(String(rawLyric.align || '')) ? String(rawLyric.align) : 'left';
    var lyricLine = Number(rawLyric.line);
    lyricObj.line = isFinite(lyricLine) ? clamp(lyricLine, 1.2, 2.4) : 1.6;
    lyricObj.nav = rawLyric.nav === true;
    lyricObj.playMode = rawLyric.playMode === 'karaoke' ? 'karaoke' : 'scroll';
    lyricObj.playLines = /^(auto|1|3|5|7)$/.test(String(rawLyric.playLines || '')) ? String(rawLyric.playLines) : 'auto';
    lyricObj.bilingual = ['orig', 'origOnly', 'zh', 'zhOnly'].indexOf(String(rawLyric.bilingual || '')) >= 0 ? String(rawLyric.bilingual) : 'orig';
    base.settings.lyric = lyricObj;
    var rawLists = Array.isArray(input.musicLists) ? input.musicLists : [];
    base.musicLists = rawLists.filter(isObject).slice(0, 12).map(function (list) {
      return {
        id: (function (raw) { var s = String(raw || ''); return (!s || s === 'recent') ? uid() : s; })(list.id),
        name: String(list.name || '').slice(0, 20) || '未命名歌单',
        intro: String(list.intro || '').slice(0, 60),
        cover: typeof list.cover === 'string' && list.cover.indexOf('data:image/') === 0 ? list.cover : '',
        createdAt: Number(list.createdAt) || Date.now(),
        sort: ['manual', 'title', 'artist', 'duration'].indexOf(list.sort) >= 0 ? list.sort : '',
        sortDir: Number(list.sortDir) === -1 ? -1 : 1
      };
    }).filter(function (list, index, all) {
      return all.map(function (item) { return item.id; }).indexOf(list.id) === index;
    });
    if (!base.musicLists.length) base.musicLists = [{ id: 'default', name: '默认歌单', intro: '', cover: '', createdAt: Date.now() }];
    var listIds = base.musicLists.map(function (list) { return list.id; });
    if (Array.isArray(input.playlist)) {
      base.playlist = input.playlist.filter(function (entry) {
        if (!isObject(entry)) return false;
        if (entry.source === 'url') return /^https?:\/\//i.test(String(entry.src || '')) || (isObject(entry.online) && !!String(entry.online.platform || ''));
        return !!entry.path;
      }).slice(-40).map(function (entry) {
        var source = entry.source === 'url' ? 'url' : 'local';
        return {
          id: String(entry.id || uid()),
          listId: listIds.indexOf(String(entry.listId || '')) >= 0
            ? String(entry.listId)
            : (String(entry.listId || '') === 'recent' ? 'recent' : listIds[0]),
          title: String(entry.title || '').slice(0, 40) || '未命名音频',
          artist: String(entry.artist || '').slice(0, 30),
          cover: typeof entry.cover === 'string' && entry.cover.indexOf('data:image/') === 0 ? entry.cover : '',
          coverRemote: typeof entry.coverRemote === 'string' ? entry.coverRemote.slice(0, 500) : '',
          online: isObject(entry.online) && /^(kw|kg|wy|tx|mg)$/.test(String(entry.online.platform || ''))
            ? {
              platform: String(entry.online.platform),
              id: String(entry.online.id || ''),
              albumId: String(entry.online.albumId || '').slice(0, 60),
              lyricUrl: String(entry.online.lyricUrl || '').slice(0, 400)
            }
            : null,
          source: source,
          path: source === 'local' ? String(entry.path || '') : '',
          src: source === 'url' ? String(entry.src || '') : '',
          name: String(entry.name || '').slice(0, 120),
          quality: ['master', 'flac24bit', 'hires', 'flac', '320k', '128k'].indexOf(String(entry.quality || '')) >= 0 ? String(entry.quality) : '',
          kept: entry.kept === true,
          fav: entry.fav === true,
          plays: Math.max(0, Math.min(100000, Number(entry.plays) || 0)),
          lyrics: typeof entry.lyrics === 'string' ? entry.lyrics.slice(0, 24000) : '',
          karaokeSlots: Array.isArray(entry.karaokeSlots)
            ? entry.karaokeSlots.slice(0, 600).map(function (v) { return v ? 1 : 0; })
            : [],
      lyricsTrans: typeof entry.lyricsTrans === 'string' ? entry.lyricsTrans.slice(0, 24000) : '',
          duration: Math.max(0, Number(entry.duration) || 0),
          lyricOffset: clamp(Math.round(Number(entry.lyricOffset) || 0), -60000, 60000),
          video: source === 'local' && entry.video === true,
          coverLocked: source === 'local' && entry.video === true,
            addedAt: Number(entry.addedAt) || Date.now()
        };
      });
      var seqCursor = {};
      base.playlist.forEach(function (entry) {
        seqCursor[entry.listId] = (seqCursor[entry.listId] || 0) + 1;
        entry.seq = seqCursor[entry.listId];
      });
      // 不变量：歌曲 id 唯一（musicEntry(id) 的唯一键，重复会让删歌/播放张冠李戴）
      var seenEntryIds = {};
      base.playlist.forEach(function (entry) {
        var id = String(entry.id || '');
        if (!id || seenEntryIds[id]) {
          do { id = uid(); } while (seenEntryIds[id]);
          entry.id = id;
        }
        seenEntryIds[id] = 1;
      });
    }
    if (isObject(input.music)) {
      base.music.currentId = String(input.music.currentId || '');
      if (base.music.currentId) {
        var curExists = base.playlist.some(function (entry) { return String(entry.id) === base.music.currentId; });
        if (!curExists) base.music.currentId = '';
      }
      var savedVolume = Number(input.music.volume);
      base.music.volume = isFinite(savedVolume) ? clamp(Math.round(savedVolume), 0, 100) : 70;
      var savedMode = String(input.music.mode || '');
      base.music.mode = /^(list|single|shuffle|order)$/.test(savedMode) ? savedMode : 'list';
      var savedListId = String(input.music.listId || '');
      base.music.listId = savedListId === 'recent' || listIds.indexOf(savedListId) >= 0 ? savedListId : listIds[0];
      var entryIds = base.playlist.map(function (entry) { return String(entry.id); });
      var seenRecent = {};
      base.music.recentIds = Array.isArray(input.music.recentIds)
        ? input.music.recentIds.filter(function (id) {
          id = typeof id === 'string' ? id : '';
          if (!id || entryIds.indexOf(id) < 0 || seenRecent[id]) return false;
          seenRecent[id] = 1;
          return true;
        }).slice(0, MUSIC_RECENT_LIMIT)
        : [];
      if (base.music.listId === 'recent' && !base.music.recentIds.length) base.music.listId = listIds[0];
      var savedCacheLimit = isObject(input.music.cacheLimit) ? input.music.cacheLimit : {};
      var cacheLimitMode = savedCacheLimit.mode === 'size' ? 'size' : 'count';
      var cacheLimitCount = Number(savedCacheLimit.count);
      var cacheLimitSize = Number(savedCacheLimit.size);
      var cacheLimitUnit = savedCacheLimit.unit === 'MB' ? 'MB' : 'GB';
      base.music.cacheLimit = {
        mode: cacheLimitMode,
        count: isFinite(cacheLimitCount) ? clamp(Math.round(cacheLimitCount), 100, 2000) : 200,
        size: isFinite(cacheLimitSize) ? clamp(cacheLimitSize, 0.1, 65536) : 2,
        unit: cacheLimitUnit
      };
      var savedXfade = Number(input.music.crossfade);
      base.music.crossfade = isFinite(savedXfade) ? clamp(Math.round(savedXfade), 0, 30) : 0;
      var savedSpectrum = String(input.music.spectrumStyle || '');
      if (savedSpectrum === 'flame') savedSpectrum = 'ripple';
      if (savedSpectrum === 'noodle') savedSpectrum = 'wave2';
      base.music.spectrumStyle = /^(wave|wave2|ripple|galaxy)$/.test(savedSpectrum) ? savedSpectrum : 'wave';
      base.music.spectrumOn = input.music.spectrumOn !== false;
    base.music.volumeGain = [100, 200, 300, 500].indexOf(Number(input.music.volumeGain)) >= 0 ? Number(input.music.volumeGain) : 100;
  base.music.loudnessNorm = input.music.loudnessNorm !== false;
  base.music.coverPulse = input.music.coverPulse === true;
      var savedCoverStyle = String(input.music.coverStyle || '');
      base.music.coverStyle = /^(square|circle|full|vinyl)$/.test(savedCoverStyle) ? savedCoverStyle : 'square';
      if (!musicCoverPulseSupported(base.music.coverStyle)) base.music.coverPulse = false;
      base.music.pulseLevel = String(input.music.pulseLevel || "mid");
      var savedSleep = isObject(input.music.sleep) ? input.music.sleep : null;
      base.music.sleep = savedSleep && (Number(savedSleep.at) > Date.now() - 60000 || savedSleep.whole === true) ? {
        at: Math.max(0, Number(savedSleep.at) || 0),
        whole: savedSleep.whole === true,
        action: savedSleep.action === 'exit' ? 'exit' : 'pause'
      } : null;
    }
    if (Array.isArray(input.parseCache)) {
      var cacheNow = Date.now();
      base.parseCache = input.parseCache.filter(function (entry) {
        return isObject(entry) && entry.key && isObject(entry.data) && cacheNow - Number(entry.at) < HOUR;
      }).slice(0, 6);
    }
    if (Array.isArray(input.shortLinks)) {
      base.shortLinks = input.shortLinks.filter(function (entry) {
        return isObject(entry) && entry.url && entry.shortUrl && Date.now() - Number(entry.at) < 2 * HOUR;
      }).slice(0, 20);
    }
    if (isObject(input.materialCache)) {
      base.materialCache.day = String(input.materialCache.day || '');
      base.materialCache.fetchedAt = Number(input.materialCache.fetchedAt) || 0;
      base.materialCache.items = Array.isArray(input.materialCache.items)
        ? input.materialCache.items.filter(isObject).slice(0, 200)
        : [];
      base.materialCache.meta = isObject(input.materialCache.meta) ? input.materialCache.meta : {};
    }
    if (isObject(input.settings)) {
      Object.keys(base.settings).forEach(function (key) {
        if (typeof input.settings[key] === 'boolean') base.settings[key] = input.settings[key];
      });
      if (input.settings.theme === 'dark' || input.settings.theme === 'light') {
        base.settings.theme = input.settings.theme;
      }
      var savedMode = String(input.settings.themeMode || '');
      if (savedMode === 'dark' || savedMode === 'light' || savedMode === 'system') {
        base.settings.themeMode = savedMode;
      }
      var protocol = String(input.settings.liveProtocol || '');
      if (protocol && LIVE_PROTOCOLS.some(function (entry) { return entry.key === protocol; })) {
        base.settings.liveProtocol = protocol;
      }
      var musicFormat = String(input.settings.musicFormat || '');
      if (MUSIC_FORMATS.some(function (entry) { return entry.key === musicFormat; })) {
        base.settings.musicFormat = musicFormat;
      }
      var musicRate = Number(input.settings.musicSampleRate);
      if (MUSIC_SAMPLE_RATES.some(function (entry) { return entry.value === musicRate; })) {
        base.settings.musicSampleRate = musicRate;
      }
      if (Number(input.settings.musicBitDepth) === 24) base.settings.musicBitDepth = 24;
      var musicBitrate = Number(input.settings.musicBitrate);
      if (MUSIC_BITRATES.some(function (entry) { return entry.value === musicBitrate; })) {
        base.settings.musicBitrate = musicBitrate;
      }
      var savesCategory = String(input.settings.savesCategory || '');
      if (SAVE_CATEGORIES.some(function (entry) { return entry.key === savesCategory; })) {
        base.settings.savesCategory = savesCategory;
      }
      var savesLayout = String(input.settings.savesLayout || '');
      if (SAVE_LAYOUTS.some(function (entry) { return entry.key === savesLayout; })) {
        base.settings.savesLayout = savesLayout;
      }
      if (Number(input.settings.materialColumns) === 2) base.settings.materialColumns = 2;
      if (Number(input.settings.resultColumns) === 1) base.settings.resultColumns = 1;
      var logoPosition = String(input.settings.logoPosition || '');
      if (['tl', 'tr', 'bl', 'br'].indexOf(logoPosition) >= 0) base.settings.logoPosition = logoPosition;
      var logoSize = String(input.settings.logoSize || '');
      if (['sm', 'md', 'lg'].indexOf(logoSize) >= 0) base.settings.logoSize = logoSize;
      if (input.settings.materialMerge === true) base.settings.materialMerge = true;
      if (input.settings.materialEnabled === false) base.settings.materialEnabled = false;
      if (input.settings.parseEnabled === false) base.settings.parseEnabled = false;
      if (input.settings.savesEnabled === false) base.settings.savesEnabled = false;
      if (input.settings.musicEnabled === false) base.settings.musicEnabled = false;
      base.settings.onlineSearchAgreedAt = Math.max(0, Number(input.settings.onlineSearchAgreedAt) || 0);
      // 在线搜索的渠道与已导入的音源也要跟着存档走，否则冷启动会退回未选择状态。
      var channel = String(input.settings.onlineChannel || '');
      if (channel === 'file') channel = '';
    if (['tx', 'wy', 'kw', 'kg', 'mg'].indexOf(channel) >= 0) base.settings.onlineChannel = channel;
      base.settings.onlineSourceKey = String(input.settings.onlineSourceKey || '').replace(/[^A-Za-z0-9_-]/g, '');
      // 搜索平台 / 播放来源也要跨冷启动保留：normalizeData 只搬布尔值和白名单字段，
      // 这两个字符串不在白名单里，之前一重启就退回「球球 + 音乐平台」。
      var msPlatform = String(input.settings.msPlatform || '');
      if (['tx', 'wy', 'kw', 'kg', 'mg'].indexOf(msPlatform) >= 0) base.settings.msPlatform = msPlatform;
      base.settings.msSource = input.settings.msSource === 'config' ? 'config' : 'platform';
      base.settings.lang = input.settings.lang === 'zh-Hans' ? 'zh-Hans' : 'zh-Hant';
    base.settings.parseMode = input.settings.parseMode === 'subtitle' ? 'subtitle' : 'default';
    base.settings.subtitleKey = typeof input.settings.subtitleKey === 'string' ? input.settings.subtitleKey.trim().slice(0, 200) : '';
      // 搜索页缓存（榜单 / 歌单）也跟着存档，冷启动先拿它铺首屏
      var msCacheRaw = input.settings.msCache;
      if (isObject(msCacheRaw)) {
        var msCacheOut = { at: Math.max(0, Number(msCacheRaw.at) || 0), rec: [], hot: [], newest: [], cat: {} };
        ['rec', 'hot', 'newest'].forEach(function (key) {
          if (Array.isArray(msCacheRaw[key])) msCacheOut[key] = msCacheRaw[key].filter(isObject).slice(0, 12);
        });
        if (isObject(msCacheRaw.cat)) {
          Object.keys(msCacheRaw.cat).slice(0, 12).forEach(function (key) {
            if (Array.isArray(msCacheRaw.cat[key])) msCacheOut.cat[key] = msCacheRaw.cat[key].filter(isObject).slice(0, 12);
          });
        }
        base.settings.msCache = msCacheOut;
      }
      var quality = String(input.settings.playQuality || '');
      if (['auto', 'master', 'flac', '320k', '128k'].indexOf(quality) >= 0) base.settings.playQuality = quality;
      var effect = String(input.settings.soundEffect || '');
      if (['off', 'pop', 'rock', 'bass', 'vocal', 'custom'].indexOf(effect) >= 0) base.settings.soundEffect = effect;
      base.settings.desktopLyric = input.settings.desktopLyric === true;
    base.settings.nfComment = input.settings.nfComment !== false;
      base.settings.musicHelpClosed = input.settings.musicHelpClosed === true;
      if (Array.isArray(input.settings.eqBands) && input.settings.eqBands.length) {
        base.settings.eqBands = input.settings.eqBands.map(function (value) {
          return clamp(Math.round(Number(value) || 0), -10, 10);
        });
      }
      if (input.settings.eqOverrides && typeof input.settings.eqOverrides === 'object') {
        var overrides = {};
        ['pop', 'rock', 'bass', 'vocal'].forEach(function (preset) {
          var list = input.settings.eqOverrides[preset];
          if (Array.isArray(list) && list.length === MUSIC_EQ_COUNT) {
            overrides[preset] = list.map(function (value) {
              return clamp(Math.round(Number(value) || 0), -10, 10);
            });
          }
        });
        base.settings.eqOverrides = overrides;
      }
      if (Array.isArray(input.settings.soundSources)) {
        base.settings.soundSources = input.settings.soundSources.filter(function (item) {
          return item && typeof item.key === 'string' && /^[A-Za-z0-9_-]+$/.test(item.key);
        }).slice(0, 8).map(function (item) {
          return {
            key: item.key,
            name: String(item.name || '播放来源').slice(0, 24),
            alias: String(item.alias || '').trim().slice(0, 20),
            size: Math.max(0, Number(item.size) || 0),
            at: item.at === true,
          addedAt: Math.max(0, Number(item.addedAt) || 0)
          };
        });
      }
      if (isObject(input.settings.logins)) {
        var logins = {};
        ['tx', 'wy', 'kw', 'kg', 'mg'].forEach(function (platform) {
          var entry = input.settings.logins[platform];
          if (!isObject(entry) || !isObject(entry.cookies)) return;
          var cookies = {};
          Object.keys(entry.cookies).forEach(function (host) {
            var value = String(entry.cookies[host] || '');
            if (value && host.length < 80) cookies[host] = value.slice(0, 4000);
          });
          if (!Object.keys(cookies).length) return;
          logins[platform] = {
            cookies: cookies,
            at: Math.max(0, Number(entry.at) || 0),
            nick: String(entry.nick || '').slice(0, 32),
            vip: entry.vip ? 1 : 0,
            verified: entry.verified ? 1 : 0
          };
        });
        base.settings.logins = logins;
      }
    }
    if (isObject(input.profile)) {
      var profile = input.profile;
      var profileQq = String(profile.qq || '').trim();
      var qqCustom = profile.qqCustom === true;
      if (!qqCustom && profileQq && profileQq !== '10001' && profileQq !== '3595806501') qqCustom = true;
      base.profile.qqCustom = qqCustom;
      if (/^\d{5,10}$/.test(profileQq)) {
        base.profile.qq = profileQq === '10001' ? '3595806501' : profileQq;
      } else {
        base.profile.qq = '3595806501';
      }
      var nickname = String(profile.nickname || '').trim();
      if (Array.from(nickname).length >= 1 && Array.from(nickname).length <= 7) {
        base.profile.nickname = nickname;
      }
      var nicknameCustom = profile.nicknameCustom === true;
      if (profile.nicknameCustom === undefined) {
        nicknameCustom = !!nickname && nickname !== '星拾用户' && nickname !== '优质用户' && nickname !== '我是奶蛙';
      }
      base.profile.nicknameCustom = nicknameCustom;
      if (!nicknameCustom) base.profile.nickname = '我是奶蛙';
      if (profile.signature !== undefined) {
        base.profile.signature = String(profile.signature || '').slice(0, 30);
      }
      var signatureCustom = profile.signatureCustom === true;
      if (profile.signatureCustom === undefined) {
        signatureCustom = profile.signature !== undefined &&
          profile.signature !== '记录每一次喜欢的素材' && profile.signature !== '这是奶蛙， 你个假粉丝。';
      }
      base.profile.signatureCustom = signatureCustom;
      if (!signatureCustom) base.profile.signature = '';
      if (profile.avatarMode === 'qq' || profile.avatarMode === 'custom' || profile.avatarMode === 'default') {
        base.profile.avatarMode = profile.avatarMode;
      }
      if (String(profile.avatarData || '').indexOf('data:image/') === 0 && String(profile.avatarData).length < 1500000) {
        base.profile.avatarData = String(profile.avatarData);
      }
      if (profile.bgMode === 'daily' || profile.bgMode === 'custom' || profile.bgMode === 'none') {
        base.profile.bgMode = profile.bgMode;
      }
      if (String(profile.bgData || '').indexOf('data:image/') === 0 && String(profile.bgData).length < 2200000) {
        base.profile.bgData = String(profile.bgData);
      }
      if (profile.bgSource === 'parse' || profile.bgSource === 'local') {
        base.profile.bgSource = profile.bgSource;
      }
      if (/^\d{8}$/.test(String(profile.bgDailyDate || ''))) {
        base.profile.bgDailyDate = String(profile.bgDailyDate);
      }
      if (/^https:\/\/bing\.pugb\.vip\//.test(String(profile.bgDailySrc || ''))) {
        base.profile.bgDailySrc = String(profile.bgDailySrc);
      }
      if (/^data:image\//.test(String(profile.bgDailyData || '')) && String(profile.bgDailyData).length < 1600000) {
        base.profile.bgDailyData = String(profile.bgDailyData);
      }
      if (/^\d{8}$/.test(String(profile.bgDailyClearedDate || ''))) {
        base.profile.bgDailyClearedDate = String(profile.bgDailyClearedDate);
      }
      base.profile.bgRefreshSwitch = profile.bgRefreshSwitch !== false;
    }
    if (isObject(input.api)) {
      base.api = {
        uid: String(input.api.uid || ''),
        key: String(input.api.key || ''),
        username: String(input.api.username || ''),
        password: String(input.api.password || '11111'),
        qq: String(input.api.qq || ''),
        points: Number(input.api.points) || 0,
        checkedAt: Number(input.api.checkedAt) || 0,
        status: String(input.api.status || ''),
        lastError: String(input.api.lastError || '')
      };
    }
    if (isObject(input.adState)) {
      base.adState.dismissedHash = String(input.adState.dismissedHash || '');
      base.adState.history = asArray(input.adState.history).filter(isObject).map(function (item) {
        return {
          hash: String(item.hash || ''),
          title: String(item.title || '公告'),
          content: String(item.content || ''),
          picture: String(item.picture || ''),
          link: String(item.link || ''),
          receivedAt: Number(item.receivedAt) || 0
        };
      }).filter(function (item) { return !!item.hash; }).slice(0, 50);
    }
    if (Array.isArray(input.adCodeCache)) {
      base.adCodeCache = input.adCodeCache.filter(function (item) {
        return isObject(item) && item.url && item.html;
      }).map(function (item) {
        return {
          url: String(item.url || ''),
          html: String(item.html || '').slice(0, 524288),
          at: Number(item.at) || 0
        };
      }).slice(0, 10);
    }
    if (isObject(input.meta)) base.meta = input.meta;
    // 免费额度的应用内兜底计数（没有存储权限时使用）
    if (Number(input.freeFallbackAt) > 0) base.freeFallbackAt = Number(input.freeFallbackAt);
    if (isObject(input.freeQuota)) {
      base.freeQuota = {
        start: Number(input.freeQuota.start) || 0,
        used: Math.max(0, Math.floor(Number(input.freeQuota.used) || 0))
      };
    }
    return base;
  }

  function now() {
    if (state.clock.synced) return state.clock.base + (performance.now() - state.clock.perf);
    return Date.now();
  }

  function fmtDate(timestamp) {
    var date = new Date(Number(timestamp) || Date.now());
    var pad = function (n) { return n < 10 ? '0' + n : String(n); };
    return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate()) +
      ' ' + pad(date.getHours()) + ':' + pad(date.getMinutes());
  }

  function fmtDay(timestamp) {
    var date = new Date(Number(timestamp) || Date.now());
    var pad = function (n) { return n < 10 ? '0' + n : String(n); };
    return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
  }

  function dayLabel(key) {
    var today = fmtDay(now());
    var yesterday = fmtDay(now() - DAY);
    if (key === today) return '今天';
    if (key === yesterday) return '昨天';
    return key;
  }


  function remainingClass(ms) {
    if (ms > 5 * DAY) return 'is-green';
    if (ms >= 3 * DAY) return 'is-blue';
    if (ms >= DAY) return 'is-yellow';
    return 'is-red';
  }

  function countClass(times) {
    if (times > 20) return 'is-green';
    if (times > 10) return 'is-blue';
    if (times > 3) return 'is-yellow';
    return 'is-red';
  }

  function authIsCount() {
    return !!(state.data && state.data.auth && state.data.auth.mode === 'count');
  }

  function countRemaining() {
    if (!authIsCount()) return 0;
    return Math.max(0, Math.floor(Number(state.data.auth.remaining) || 0));
  }

  function authActive() {
    if (!state.data || !state.data.auth) return false;
    if (authIsCount()) return countRemaining() > 0;
    return Number(state.data.auth.expiresAt) > now();
  }

  function materialAuthBadgeState() {
    if (!authActive()) {
      return {
        text: authIsCount() ? '已耗尽' : '未授权',
        cls: 'is-red',
        title: authIsCount() ? '次数已用完，点击激活' : '当前未授权，点击激活'
      };
    }
    if (authIsCount()) {
      var times = countRemaining();
      return { text: '剩' + times + '次', cls: countClass(times), title: '次数授权，成功解析扣减1次' };
    }
    var remaining = Number(state.data.auth.expiresAt) - now();
    var text;
    if (remaining >= DAY) text = '剩' + Math.ceil(remaining / DAY) + '天';
    else if (remaining >= HOUR) text = '剩' + Math.ceil(remaining / HOUR) + '时';
    else text = '剩' + Math.max(1, Math.ceil(remaining / MINUTE)) + '分';
    return { text: text, cls: remainingClass(remaining), title: '有效期至 ' + fmtDate(state.data.auth.expiresAt) };
  }

  function updateMaterialAuthBadge() {
    var badge = document.getElementById('materialAuthBadge');
    if (!badge) return;
    var info = materialAuthBadgeState();
    badge.textContent = info.text;
    badge.className = 'material-auth-badge ' + info.cls;
    badge.title = info.title;
    badge.setAttribute('aria-label', info.text + '，' + info.title);
  }

  async function refreshAuthStatus() {
    try { await syncTime(false); } catch (error) { }
    if (state.data) renderInfo();
    updateMaterialAuthBadge();
  }

  // 免费额度按周期计数：{ freeWeekStart, freeUsed }，7 天一个周期，每周期 3 次。
  function freeWindow() {
    var data = state.root.data || {};
    var start = Number(data.freeWeekStart) || 0;
    var used = Math.max(0, Math.floor(Number(data.freeUsed) || 0));
    // 没有存储权限时退化到应用内计数
    if (!start && state.data && state.data.freeQuota) {
      start = Number(state.data.freeQuota.start) || 0;
      used = Math.max(0, Math.floor(Number(state.data.freeQuota.used) || 0));
    }
    if (!start) {
      // 兼容旧版本只记 lastFreeAt 的情况：那次免费解析算作本周期已用 1 次
      var legacy = Number(data.lastFreeAt) || Number(state.data && state.data.freeFallbackAt) || 0;
      if (!legacy) return { start: now(), used: 0 };
      start = legacy;
      used = Math.max(used, 1);
    }
    if (now() - start >= WEEK) return { start: now(), used: 0 };
    return { start: start, used: used };
  }

  function freeRemainingCount() {
    var win = freeWindow();
    return Math.max(0, FREE_WEEK_LIMIT - win.used);
  }

  function freeAvailable() {
    return !authActive() && freeRemainingCount() > 0;
  }

  function adRewardChances() {
    if (!state.data || !state.data.adReward) return 0;
    return Math.max(0, Math.floor(Number(state.data.adReward.chances) || 0));
  }

  function adRewardStacks() {
    if (!state.data || !state.data.adReward) return 0;
    return clamp(Math.floor(Number(state.data.adReward.stacks) || 0), 0, AD_REWARD_MAX_STACKS);
  }

  function addAdRewardStacks(count) {
    if (!state.data) return 0;
    if (!isObject(state.data.adReward)) state.data.adReward = { stacks: 0, chances: 0 };
    var stacks = Math.min(AD_REWARD_MAX_STACKS, adRewardStacks() + Math.max(0, Math.floor(Number(count) || 0)));
    var added = stacks - adRewardStacks();
    if (added > 0) {
      state.data.adReward.stacks = stacks;
      state.data.adReward.chances = Math.min(stacks * AD_CHANCES_PER_STACK, adRewardChances() + added * AD_CHANCES_PER_STACK);
    }
    return added * AD_CHANCES_PER_STACK;
  }

  function consumeAdRewardChance() {
    if (!state.data || !isObject(state.data.adReward)) return false;
    var left = adRewardChances();
    if (left <= 0) return false;
    state.data.adReward.chances = left - 1;
    persist();
    return true;
  }

  function needsActivation() {
    return !authActive() && !freeAvailable() && adRewardChances() <= 0;
  }

  function mediaUrl(value) {
    var url = String(value || '').trim();
    if (!url) return '';
    if (/^http:\/\//i.test(url)) url = 'https://' + url.slice(7);
    if (/^https:\/\//i.test(url) || /^data:image\//i.test(url)) return url;
    return '';
  }

  // Remote CDNs often reject the appassets.local Referer; the native shell
  // proxies playback with a platform-appropriate Referer/User-Agent.
  function playbackUrl(value, type) {
    var url = mediaUrl(value);
    if (!url) return '';
    if (/^data:/i.test(url)) return url;
    if (location.protocol === 'https:' && location.hostname === 'appassets.local') {
      return 'https://appassets.local/__media?type=' + encodeURIComponent(type || '') + '&url=' + encodeURIComponent(url);
    }
    return url;
  }

  function extractUrl(text) {
    var match = String(text || '').match(/https?:\/\/[^\s<>"']+/i);
    if (!match) return '';
    return match[0].replace(/[\s，。；、！？）】》」』.,;!?)\]}]+$/g, '');
  }

  function setButtonBusy(button, busy, label) {
    if (!button) return;
    if (busy) {
      button.dataset.oldHtml = button.innerHTML;
      button.disabled = true;
      button.innerHTML = icon('refresh', 'spin') + '<span>' + esc(label || '处理中') + '</span>';
    } else {
      if (button.dataset.oldHtml) button.innerHTML = button.dataset.oldHtml;
      button.disabled = false;
      delete button.dataset.oldHtml;
      if (button.id === 'parseBtn' && typeof refreshParseModeLabel === 'function') refreshParseModeLabel();
    }
  }

  function toast(message, duration) {
    if (!dom.toast) return;
    clearTimeout(state.toastTimer);
    dom.toast.textContent = String(message || '');
    dom.toast.classList.add('show');
    state.toastTimer = setTimeout(function () {
      dom.toast.classList.remove('show');
    }, duration || 1500);
  }

  // 日志版专用的运行日志；正式包里 Native.appLog 存在但 XLog 未启用，调用无副作用
  function xlog(tag, message) {
    try {
      if (typeof Native !== 'undefined' && Native && typeof Native.appLog === 'function') {
        Native.appLog(String(tag || 'js'), String(message == null ? '' : message));
      }
    } catch (error) { }
  }

  function urlHost(url) {
    var match = /^https?:\/\/([^\/?#]+)/i.exec(String(url || ''));
    return match ? match[1].toLowerCase() : String(url || '').slice(0, 48);
  }

  window.addEventListener('error', function (event) {
    xlog('js.error', (event.message || '') + ' @' + String(event.filename || '').split('/').pop() + ':' + (event.lineno || 0));
  });
  window.addEventListener('unhandledrejection', function (event) {
    var reason = event && event.reason;
    xlog('js.reject', String((reason && reason.message) || reason || '').slice(0, 300));
  });

  function isLogBuild() {
    try { return !!(typeof Native !== 'undefined' && Native && typeof Native.isLogBuild === 'function' && Native.isLogBuild()); } catch (error) { return false; }
  }

  function openRunLogPage() {
    openPage({
      title: '运行日志',
      body: '<div class="run-log-actions"><button class="button" type="button" id="runLogCopy">' + icon('copy') + '复制</button>' +
        '<button class="button" type="button" id="runLogClear">' + icon('trash') + '清空</button></div>' +
        '<pre class="run-log-text" id="runLogText"></pre>',
      onReady: function () {
        var textEl = byId('runLogText');
        function refresh() {
          var text = '';
          try { text = (typeof Native !== 'undefined' && Native && typeof Native.logText === 'function') ? Native.logText() : ''; } catch (error) { }
          textEl.textContent = text || '暂无日志';
          textEl.scrollTop = textEl.scrollHeight;
        }
        refresh();
        byId('runLogCopy').addEventListener('click', function () {
          copyText(textEl.textContent === '暂无日志' ? '' : textEl.textContent).then(function () { toast('日志已复制'); });
        });
        byId('runLogClear').addEventListener('click', function () {
          try { if (Native && typeof Native.clearLog === 'function') Native.clearLog(); } catch (error) { }
          toast('日志已清空');
          refresh();
        });
      }
    });
  }

  function byId(id) {
    return document.getElementById(id);
  }


  function formatByteSize(bytes) {
    var value = Number(bytes) || 0;
    if (value < 1024) return Math.max(0, Math.round(value)) + ' B';
    if (value < 1024 * 1024) return (value / 1024).toFixed(1) + ' KB';
    if (value < 1024 * 1024 * 1024) return (value / (1024 * 1024)).toFixed(1) + ' MB';
    return (value / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
  }

  var SAVE_PHASE_LABEL = {
    download: '正在下载',
    transcode: '正在转码',
    save: '正在写入',
    done: '已完成',
    error: '保存失败'
  };

  function saveProgressHost() {
    var host = byId('saveProgress');
    if (host) return host;
    var actions = document.querySelector('.result-actions');
    if (!actions || !actions.parentNode) return null;
    host = document.createElement('div');
    host.className = 'save-progress';
    host.id = 'saveProgress';
    host.hidden = true;
    host.innerHTML = '<div id="saveProgressList"></div>';
    actions.parentNode.insertBefore(host, actions);
    return host;
  }

  function saveJobRow(id) {
    var host = saveProgressHost();
    if (!host) return null;
    var list = byId('saveProgressList') || host;
    var row = list.querySelector('.save-job[data-job="' + id + '"]');
    if (!row) {
      row = document.createElement('div');
      row.className = 'save-job';
      row.setAttribute('data-job', id);
      row.innerHTML = '<div class="save-job-head">' +
        '<span class="save-job-name"></span>' +
        '<b class="save-job-percent">0%</b>' +
        '</div>' +
        '<div class="save-job-track"><i></i></div>' +
        '<div class="save-job-meta"><span class="save-job-size"></span><span class="save-job-speed"></span></div>' +
        '<div class="save-job-stage" hidden>' +
        '<div class="save-job-head"><span class="save-job-stage-label">正在转码为音频</span><b class="save-job-stage-percent">0%</b></div>' +
        '<div class="save-job-track"><i></i></div>' +
        '</div>';
      list.appendChild(row);
    }
    host.hidden = false;
    return row;
  }

  function renderSaveJob(job) {
    var el = job.el;
    if (!el) return;
    var percentEl = el.querySelector('.save-job-percent');
    var fill = el.querySelector('.save-job-track > i');
    var sizeEl = el.querySelector('.save-job-size');
    var speedEl = el.querySelector('.save-job-speed');
    var stageBox = el.querySelector('.save-job-stage');
    if (percentEl) percentEl.textContent = job.phase === 'error' ? SAVE_PHASE_LABEL.error : Math.round(job.percent) + '%';
    if (fill) fill.style.width = clamp(job.percent, 0, 100) + '%';
    if (sizeEl) {
      if (job.phase === 'transcode') sizeEl.textContent = '原文件已下载，只保留音频';
      else if (job.phase === 'done') sizeEl.textContent = job.total > 0 ? formatByteSize(job.total) : '已保存';
      else if (job.total > 0) sizeEl.textContent = formatByteSize(job.loaded) + ' / ' + formatByteSize(job.total);
      else if (job.loaded > 0) sizeEl.textContent = formatByteSize(job.loaded) + ' / 未知大小';
      else sizeEl.textContent = '等待响应';
    }
    if (speedEl) {
      if (job.phase === 'transcode') speedEl.textContent = '';
      else if (job.speed > 0 && job.total > job.loaded) speedEl.textContent = formatByteSize(job.speed) + '/s · 预计剩余 ' + formatClock(Math.max(1, Math.round((job.total - job.loaded) / job.speed)));
      else if (job.speed > 0) speedEl.textContent = formatByteSize(job.speed) + '/s';
      else speedEl.textContent = '';
    }
    if (stageBox) {
      stageBox.hidden = !job.transcoded;
      var stageFill = stageBox.querySelector('.save-job-track > i');
      var stagePercent = stageBox.querySelector('.save-job-stage-percent');
      if (stageFill) stageFill.style.width = clamp(job.stage, 0, 100) + '%';
      if (stagePercent) stagePercent.textContent = Math.round(job.stage) + '%';
    }
    el.classList.toggle('is-done', job.phase === 'done');
    el.classList.toggle('is-error', job.phase === 'error');
  }

  function renderSaveJobs() {
    var host = byId('saveProgress');
    if (!host) return;
    var ids = Object.keys(state.saveJobs);
    if (!ids.length) {
      var list = byId('saveProgressList');
      if (list) list.innerHTML = '';
      host.hidden = true;
      return;
    }
    ids.forEach(function (id) {
      var job = state.saveJobs[id];
      job.el = saveJobRow(id);
      renderSaveJob(job);
    });
  }

  function startSaveJob(title, kind) {
    var id = 'job' + (++state.seq);
    var row = saveJobRow(id);
    var job = {
      id: id,
      title: title || '未命名内容',
      kind: kind || '',
      el: row,
      phase: 'download',
      percent: 0,
      stage: 0,
      loaded: 0,
      total: 0,
      threads: 1,
      speed: 0,
      lastAt: Date.now(),
      lastBytes: 0,
      transcoded: false,
      timer: 0
    };
    state.saveJobs[id] = job;
    if (row) {
      var name = row.querySelector('.save-job-name');
      if (name) name.textContent = job.title;
    }
    renderSaveJob(job);
    return job;
  }

  function updateSaveJob(job, detail) {
    if (!job || !detail) return;
    var loaded = Math.max(0, Number(detail.downloaded) || 0);
    var total = Math.max(0, Number(detail.total) || 0);
    var percent = Number(detail.percent);
    if (!isFinite(percent) || percent < 0) percent = total > 0 ? loaded * 100 / total : job.percent;
    job.percent = Math.max(job.percent, clamp(percent, 0, 100));
    if (detail.phase) job.phase = String(detail.phase);
    if (job.phase === 'transcode') {
      job.transcoded = true;
      var stage = Number(detail.stagePercent);
      if (isFinite(stage) && stage >= 0) job.stage = Math.max(job.stage, clamp(stage, 0, 100));
    }
    if (loaded > 0) job.loaded = loaded;
    if (total > 0) job.total = total;
    if (Number(detail.threads) > 0) job.threads = Number(detail.threads);
    var now = Date.now();
    if (job.phase === 'download' && job.loaded > job.lastBytes && now - job.lastAt > 240) {
      var instant = (job.loaded - job.lastBytes) * 1000 / (now - job.lastAt);
      if (instant >= 0) job.speed = job.speed ? job.speed * 0.65 + instant * 0.35 : instant;
      job.lastBytes = job.loaded;
      job.lastAt = now;
    }
    renderSaveJob(job);
  }

  function finishSaveJob(job, error) {
    if (!job) return;
    clearTimeout(job.timer);
    job.phase = error ? 'error' : 'done';
    if (!error) {
      job.percent = 100;
      if (job.transcoded) job.stage = 100;
    }
    renderSaveJob(job);
    job.timer = setTimeout(function () {
      delete state.saveJobs[job.id];
      if (job.el && job.el.parentNode) job.el.parentNode.removeChild(job.el);
      renderSaveJobs();
    }, error ? 5000 : 2500);
  }


  function hideSnack() {
    clearTimeout(state.snackTimer);
    if (dom.snackbar) dom.snackbar.classList.remove('show');
  }

  function haptic() {
    try { if (navigator.vibrate) navigator.vibrate(8); } catch (error) { }
  }

  // ---------------- native bridge ----------------

  function nativeSync(name) {
    if (!Native || typeof Native[name] !== 'function') throw new Error('native bridge unavailable');
    var args = Array.prototype.slice.call(arguments, 1);
    return Native[name].apply(Native, args);
  }

  function nativeAsync(name, args, onProgress, timeoutMs, onDetail) {
    if (!Native || typeof Native[name] !== 'function') {
      return Promise.reject(new Error('当前运行环境不支持该操作'));
    }
    var id = 'x' + (++state.seq) + '_' + name;
    return new Promise(function (resolve, reject) {
      var limit = Number(timeoutMs) > 0
        ? Number(timeoutMs)
        : (/download/i.test(name) ? 180000 : 30000);
      var timer = null;
      var settle = function (error) {
        if (timer) clearTimeout(timer);
        timer = null;
        delete state.progressHandlers[id];
        if (error) reject(error);
      };
      var bump = function () {
        if (!timer) return;
        clearTimeout(timer);
        timer = setTimeout(function () {
          settle(new Error('请求超时，请检查网络'));
        }, limit);
      };
      timer = setTimeout(function () {
        settle(new Error('请求超时，请检查网络'));
      }, limit);
      state.progressHandlers[id] = {
        resolve: function (payload) {
          if (timer) clearTimeout(timer);
          timer = null;
          delete state.progressHandlers[id];
          resolve(payload);
        },
        reject: reject,
        onProgress: onProgress,
        onDetail: onDetail,
        bump: bump
      };
      try {
        Native[name].apply(Native, [id].concat(args || []));
      } catch (error) {
        settle(error);
      }
    });
  }

  window.__nativeResult = function (id, payload) {
    var entry = state.progressHandlers[id];
    if (!entry) return;
    entry.resolve(nativeParse(payload) || {});
  };

  window.__nativeProgress = function (id, percent) {
    var entry = state.progressHandlers[id];
    if (!entry || !entry.onProgress) return;
    if (entry.bump) entry.bump();
    entry.onProgress(clamp(Number(percent) || 0, 0, 100));
  };

  window.__nativeProgressDetail = function (id, payload) {
    var entry = state.progressHandlers[id];
    if (!entry || !entry.onDetail) return;
    var detail = nativeParse(payload);
    if (detail && typeof detail === 'object') {
      if (entry.bump) entry.bump();
      entry.onDetail(detail);
    }
  };

  window.__nativeResume = function (envJson) {
    var env = nativeParse(envJson);
    if (isObject(env)) state.env = env;
    if (state.blocked) {
      recheckNetworkGate();
      return;
    }
    try { if (state.data && state.data.settings) syncSystemTheme(systemPrefersDark()); } catch (error) { }
    refreshRoot().catch(function () { });
    if (state.pendingStorage) {
      state.pendingStorage = false;
      if (state.env.storage) toast('存储权限已授权');
    }
    if (state.pendingOverlay) {
      state.pendingOverlay = false;
      if (Native && Native.hasOverlayAccess && Native.hasOverlayAccess()) {
        enableFloating(true, true);
      }
    }
    if (state.pendingInstall) {
      state.pendingInstall = false;
      installReadyUpdate();
    }
    if (state.musicPickPending) showParsingOverlay('正在识别');
    if (typeof state.refreshSettings === 'function') {
      try { state.refreshSettings(); } catch (error) { }
    }
    refreshStoredData();
    musicAdoptNative();
    musicPulseResume();
    if (state.data) {
      ensureDailyWallpaper(false);
      renderProfile();
    }
    renderInfo();
  };

  window.__nativeAdReward = function () {
    try {
      if (!Native || typeof Native.consumeAdRewards !== 'function') return 0;
      var pending = Math.max(0, Math.floor(Number(Native.consumeAdRewards()) || 0));
      if (pending <= 0) return 0;
      var added = addAdRewardStacks(pending);
      if (added > 0) {
        persist();
        renderInfo();
        toast('已获得 ' + added + ' 次解析机会');
      }
      return added;
    } catch (error) {
      return 0;
    }
  };

  function refreshStoredData() {
    try {
      var raw = Native.getData();
      var parsed = nativeParse(raw);
      if (isObject(parsed) && parsed.auth) {
        state.data = normalizeData(parsed);
        renderSaves();
      }
    } catch (error) { }
  }

  window.__nativeAction = function (action) {
    var value = String(action || '');
    if (value === 'paste') {
      pasteClipboard(false);
    } else if (value === 'paste_parse') {
      pasteClipboard(true);
    } else if (value === 'parse') {
      parseCurrent();
    } else if (value === 'open_auth') {
      openAuthDialog(1);
    } else if (value === 'uninstall') {
      openUninstallPage();
    }
  };

  window.__appBack = function () {
    if (musicLand && musicLand.sheet) {
      closeMusicLandSheet();
      return true;
    }
    if (musicLand && musicLand.el) {
      window.__musicLandscape = '';
      closeMusicLandscape();
      try { musicSetOrientation('portrait'); } catch (error) { }
      return true;
    }
    if (musicLyricView && musicLyricView.el) {
      closeLyricView();
      return true;
    }
    if (document.getElementById('mediaViewer')) {
      closeMediaViewer();
      return true;
    }
    if (state.tour) {
      endTour();
      return true;
    }
    var layers = dom.modalRoot ? $$('.modal-layer', dom.modalRoot) : [];
    if (layers.length) {
      var layer = layers[layers.length - 1];
      if (layer.__dismissible && typeof layer.__close === 'function') layer.__close();
      return true;
    }
    if (dom.sheetRoot && dom.sheetRoot.classList.contains('open')) {
      if (typeof dom.sheetRoot.__close === 'function') dom.sheetRoot.__close();
      return true;
    }
    if (state.pages.length) {
      var top = state.pages[state.pages.length - 1];
      if (top && top.mergeRoot) return true;
      if (top && top.root) {
        switchTab('home');
        return true;
      }
      closePage();
      return true;
    }
    if (dom.snackbar && dom.snackbar.classList.contains('show')) {
      hideSnack();
      return true;
    }
    return false;
  };

  // ---------------- data ----------------

  function persist() {
    if (!Native || typeof Native.saveData !== 'function') return false;
    try {
      var result = nativeParse(Native.saveData(JSON.stringify(state.data)));
      if (result && result.ok === false) {
        // The next write will retry; keep the UI responsive.
        return false;
      }
      return true;
    } catch (error) {
      // Ignore storage write failures and retry on the next change.
      return false;
    }
  }

  /* ---------- 软件语言：默认中文繁体 ----------
     界面文案在本地都是简体字面量，切到繁体时统一过一遍系统 ICU 转写（Native.toHant/toHans），
     切回简体再从原文转回去，所以来回切换不会累积误差。 */
  var LANG_OPTIONS = [
    { key: 'zh-Hant', label: '中文（繁體）' },
    { key: 'zh-Hans', label: '中文（简体）' }
  ];
  function appLang() {
    var value = String((state.data.settings || {}).lang || '');
    return value === 'zh-Hans' ? 'zh-Hans' : 'zh-Hant';
  }
  function appLangLabel(key) {
    var target = key || appLang();
    for (var i = 0; i < LANG_OPTIONS.length; i += 1) {
      if (LANG_OPTIONS[i].key === target) return LANG_OPTIONS[i].label;
    }
    return LANG_OPTIONS[0].label;
  }
  function langIsHant() { return appLang() === 'zh-Hant'; }

  var langCache = Object.create(null);
  var langCacheSize = 0;
  function langConvert(text) {
    var src = text == null ? '' : String(text);
    if (!src || !/[\u3400-\u9fff]/.test(src)) return src;
    var key = (langIsHant() ? 'T' : 'S') + src;
    var hit = langCache[key];
    if (hit != null) return hit;
    var out = src;
    try {
      var fn = langIsHant() ? (Native && Native.toHant) : (Native && Native.toHans);
      if (typeof fn === 'function') {
        var converted = fn.call(Native, src);
        if (typeof converted === 'string' && converted) out = converted;
      }
    } catch (error) {
      out = src;
    }
    if (src.length <= 400) {
      if (langCacheSize > 5000) { langCache = Object.create(null); langCacheSize = 0; }
      langCache[key] = out;
      langCacheSize += 1;
    }
    return out;
  }
  function langResetCache() {
    langCache = Object.create(null);
    langCacheSize = 0;
  }
  // 歌词也按当前语言给：平台返回什么就转成用户选的那一套字形，
  // 单独一个小缓存，避免每次滚动都重新转一遍整段歌词。
  var langLyricCache = [];
  function langLyricText(text) {
    var src = text == null ? '' : String(text);
    if (!src || !/[\u3400-\u9fff]/.test(src)) return src;
    var dir = langIsHant() ? 'T' : 'S';
    var token = dir + '|' + src.length + '|' + src.slice(0, 24);
    for (var i = 0; i < langLyricCache.length; i += 1) {
      if (langLyricCache[i].token === token && langLyricCache[i].src === src) return langLyricCache[i].out;
    }
    var out = langConvert(src);
    langLyricCache.unshift({ token: token, src: src, out: out });
    if (langLyricCache.length > 6) langLyricCache.length = 6;
    return out;
  }

  var LANG_SKIP_SELECTOR = 'input,textarea,select,script,style,code,pre,[data-no-lang],[contenteditable="true"]';
  var langOriginals = typeof WeakMap === 'function' ? new WeakMap() : null;
  var langApplying = false;
  var langTimer = 0;
  var langWritten = typeof WeakMap === 'function' ? new WeakMap() : null;

  function langInsideSkip(node) {
    var el = node && node.nodeType === 1 ? node : (node ? node.parentElement : null);
    if (!el || !el.closest) return false;
    try { return !!el.closest(LANG_SKIP_SELECTOR); } catch (error) { return false; }
  }

  function langApplyTextNode(node) {
    if (!node || node.nodeType !== 3) return;
    if (langInsideSkip(node)) return;
    var current = node.nodeValue || '';
    if (!/[\u3400-\u9fff]/.test(current)) return;
    var original = langOriginals ? langOriginals.get(node) : null;
    if (original == null) {
      original = current;
      if (langOriginals) langOriginals.set(node, original);
    }
    var target = langConvert(original);
    if (target && target !== current) {
      node.nodeValue = target;
      if (langWritten) langWritten.set(node, target);
    }
  }

  function langApplyAttrs(el) {
    if (!el || el.nodeType !== 1) return;
    if (langInsideSkip(el)) return;
    var store = el.__langOrig;
    ['placeholder', 'title', 'aria-label'].forEach(function (name) {
      if (!el.hasAttribute(name)) return;
      if (!store) { store = el.__langOrig = {}; }
      var current = el.getAttribute(name) || '';
      if (!/[\u3400-\u9fff]/.test(current) && store[name] == null) return;
      if (store[name] == null) store[name] = current;
      var target = langConvert(store[name]);
      if (target && target !== current) el.setAttribute(name, target);
    });
  }

  function langApplyTree(root) {
    if (!root || langApplying) return;
    if (root.nodeType === 3) { langApplyTextNode(root); return; }
    langApplying = true;
    try {
      var owner = root.nodeType === 9 ? root.body : root;
      if (!owner) return;
      if (typeof document.createTreeWalker === 'function') {
        var walker = document.createTreeWalker(owner, 4, null, false);
        var node = walker.nextNode();
        while (node) {
          langApplyTextNode(node);
          node = walker.nextNode();
        }
      }
      if (owner.nodeType === 1) {
        langApplyAttrs(owner);
        var children = owner.querySelectorAll('*');
        for (var i = 0; i < children.length; i += 1) langApplyAttrs(children[i]);
      }
    } catch (error) {
    } finally {
      langApplying = false;
    }
  }
  function langApplyAll() {
    if (document && document.body) langApplyTree(document.body);
  }

  function langWatch() {
    if (typeof MutationObserver !== 'function' || !document.body) return;
    var observer = new MutationObserver(function (records) {
      if (langApplying) return;
      var added = [];
      var changed = [];
      for (var i = 0; i < records.length; i += 1) {
        var record = records[i];
        if (record.type === 'characterData') {
          // 我们自己写回去的值会再触发一次 characterData，这里跳过，避免自激
          if (record.target && langWritten.get(record.target) === record.target.nodeValue) continue;
          changed.push(record.target);
          continue;
        }
        if (record.type !== 'childList') continue;
        for (var j = 0; j < record.addedNodes.length; j += 1) {
          var node = record.addedNodes[j];
          if (node && (node.nodeType === 1 || node.nodeType === 3)) added.push(node);
        }
      }
      if (!added.length && !changed.length) return;
      // 同步转换：MutationObserver 回调发生在当帧绘制之前，
      // 这样界面不会先画出简体再被改成繁体（那正是「来回闪烁」的原因）。
      clearTimeout(langTimer);
      langTimer = 0;
      for (var k = 0; k < changed.length; k += 1) {
        var textNode = changed[k];
        if (!textNode || textNode.nodeType !== 3 || !textNode.isConnected) continue;
        if (langOriginals) langOriginals.delete(textNode);
        langApplyTextNode(textNode);
      }
      for (var m = 0; m < added.length; m += 1) {
        if (!added[m].isConnected) continue;
        langApplyTree(added[m]);
      }
    });
    observer.observe(document.body, { childList: true, characterData: true, subtree: true });
  }
  function langBootstrap() {
    langWatch();
    langApplyAll();
  }

  function refreshLanguageRow() {
    var el = document.querySelector('[data-lang-row] .setting-value');
    if (el) el.textContent = appLangLabel(appLang());
  }

  function langCloseSheet() {
    if (dom.sheetRoot && typeof dom.sheetRoot.__close === 'function') dom.sheetRoot.__close(true);
  }

  function openLanguageSheet() {
    openSheet({
      title: '软件语言',
      body: function () {
        var list = document.createElement('div');
        list.className = 'ms-opt-list';
        LANG_OPTIONS.forEach(function (item) {
          var on = appLang() === item.key;
          var row = document.createElement('button');
          row.type = 'button';
          row.className = 'ms-opt-row' + (on ? ' is-on' : '');
          row.innerHTML = '<span>' + esc(item.label) + '</span>';
          row.addEventListener('click', function () {
            if (appLang() === item.key) { langCloseSheet(); return; }
            state.data.settings.lang = item.key;
            persist();
            langResetCache();
            langApplyAll();
            refreshLanguageRow();
            langCloseSheet();
            toast('软件语言：' + item.label);
          });
          list.appendChild(row);
        });
        return list;
      }
    });
  }
  var saveTimer = 0;
  function persistSoon() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(persist, 180);
  }

  function addLog(key, count) {
    if (!state.data.logs) state.data.logs = defaultValue().logs;
    state.data.logs[key] = Math.max(0, Number(state.data.logs[key]) || 0) + (count == null ? 1 : count);
    persistSoon();
  }

  function addRecord(record) {
    state.data.records.unshift({
      id: uid(),
      at: now(),
      url: String(record.url || ''),
      input: String(record.input || '').slice(0, 4000),
      success: !!record.success,
      title: String(record.title || '')
    });
    if (state.data.records.length > MAX_RECORDS) state.data.records.length = MAX_RECORDS;
    persistSoon();
  }

  function markFreeUsed() {
    var stamp = now();
    var win = freeWindow();
    state.root.data = Object.assign({}, state.root.data, {
      v: 1,
      installId: state.data.installId,
      freeWeekStart: win.start || stamp,
      freeUsed: Math.min(FREE_WEEK_LIMIT, win.used + 1),
      lastFreeAt: stamp,
      updatedAt: fmtDate(stamp),
      packageName: 'com.xingshiqutu.wyyl'
    });
    var saved = false;
    try {
      if (Native && Native.hasStorageAccess && Native.hasStorageAccess()) {
        var result = nativeParse(Native.saveRootFlag(JSON.stringify(state.root.data)));
        saved = !!(result && result.ok);
        if (!saved && result && result.needStorage) state.env.storage = false;
      }
    } catch (error) {
      saved = false;
    }
    if (!saved) {
      state.data.freeQuota = { start: win.start || stamp, used: Math.min(FREE_WEEK_LIMIT, win.used + 1) };
      state.data.freeFallbackAt = stamp;
      persist();
    } else {
      persistSoon();
    }
    renderInfo();
  }

  // 授权成功后把免费额度清零：这样授权过期后还能再正常解析 3 次。
  function resetFreeQuota() {
    var stamp = now();
    state.root.data = Object.assign({}, state.root.data, {
      v: 1,
      installId: state.data.installId,
      freeWeekStart: stamp,
      freeUsed: 0,
      lastFreeAt: 0,
      updatedAt: fmtDate(stamp),
      packageName: 'com.xingshiqutu.wyyl'
    });
    state.data.freeFallbackAt = 0;
    state.data.freeQuota = { start: stamp, used: 0 };
    var saved = false;
    try {
      if (Native && Native.hasStorageAccess && Native.hasStorageAccess()) {
        var result = nativeParse(Native.saveRootFlag(JSON.stringify(state.root.data)));
        saved = !!(result && result.ok);
        if (!saved && result && result.needStorage) state.env.storage = false;
      }
    } catch (error) {
      saved = false;
    }
    persist();
    return saved;
  }

  async function refreshRoot() {
    try {
      var root = nativeParse(Native.getRootFlag());
      if (!isObject(root)) return;
      state.root = root;
      state.root.data = nativeParse(root.data) || {};
      state.root.data = isObject(state.root.data) ? state.root.data : {};
      state.env.storage = !!root.storage;
    } catch (error) {
      // Keep the previous flag.
    }
    if (state.env.storage && !state.root.data.lastFreeAt && state.data.freeFallbackAt) {
      try {
        var payload = {
          v: 1,
          installId: state.data.installId,
          lastFreeAt: state.data.freeFallbackAt,
          updatedAt: fmtDate(state.data.freeFallbackAt)
        };
        var result = nativeParse(Native.saveRootFlag(JSON.stringify(payload)));
        if (result && result.ok) state.root.data = payload;
      } catch (error) { }
    }
  }

  // ---------------- API ----------------

  function formEncode(values) {
    return Object.keys(values).map(function (key) {
      return encodeURIComponent(key) + '=' + encodeURIComponent(values[key] == null ? '' : values[key]);
    }).join('&');
  }

  async function httpRequest(method, url, body, contentType, headers, timeoutMs) {
    var response = await nativeAsync('httpRequest', [
      method,
      url,
      body || '',
      contentType || '',
      JSON.stringify(headers || {})
    ], null, timeoutMs);
    if (!response) throw new Error('网络无响应');
    if (!response.ok && !response.status) throw new Error(response.error || '网络请求失败');
    return response;
  }

  async function httpFetch(method, url, body, contentType, headers, timeoutMs) {
    var response = await nativeAsync('httpFetch', [
      method,
      url,
      body || '',
      contentType || '',
      JSON.stringify(headers || {})
    ], null, timeoutMs);
    if (!response) throw new Error('网络无响应');
    if (!response.ok && !response.status) throw new Error(response.error || '网络请求失败');
    return response;
  }

  function responseText(response) {
    return String((response && response.body) || '');
  }

  function responseMessage(text) {
    var clean = String(text || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    var json = safeJson(text, null);
    if (json && json.msg) return String(json.msg);
    return clean.slice(0, 120);
  }

  function randomUsername() {
    var letters = 'abcdefghijklmnopqrstuvwxyz';
    var length = 4 + Math.floor(Math.random() * 3);
    var digits = '';
    for (var i = 0; i < length; i += 1) digits += String(Math.floor(Math.random() * 10));
    return letters.charAt(Math.floor(Math.random() * letters.length)) + digits;
  }

  function randomQQ() {
    var length = 5 + Math.floor(Math.random() * 6);
    var value = String(1 + Math.floor(Math.random() * 9));
    for (var i = 1; i < length; i += 1) value += String(Math.floor(Math.random() * 10));
    return value;
  }

  function htmlValue(html, label) {
    var source = String(html || '');
    var safe = String(label).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // Anchor to the label itself: the page contains OTHER "KEY" text earlier,
    // so a loose /KEY.*input/ match can grab the wrong field (e.g. value="1").
    var pattern = new RegExp('<label[^>]*>\\s*' + safe + '\\s*</label>[\\s\\S]{0,400}?<input[^>]*?value=["\']([^"\']+)["\']', 'i');
    var match = source.match(pattern);
    if (match) return match[1].replace(/&amp;/g, '&').trim();
    var namePattern = new RegExp('name=["\']' + String(label).toLowerCase() + '["\'][^>]*?value=["\']([^"\']+)["\']', 'i');
    match = source.match(namePattern);
    return match ? match[1].replace(/&amp;/g, '&').trim() : '';
  }

  async function loginAccount(username, password) {
    var response = await httpRequest(
      'POST',
      API_BASE + '/user/login/checkUser',
      formEncode({ username: username, password: password }),
      'application/x-www-form-urlencoded; charset=UTF-8',
      { 'X-Requested-With': 'XMLHttpRequest' }
    );
    var text = responseText(response);
    var json = safeJson(text, null);
    var ok = false;
    if (json) ok = Number(json.status) === 200 || /成功/.test(String(json.msg || ''));
    if (!ok) ok = /登陆成功|登录成功/.test(text);
    if (!ok) throw new Error(responseMessage(text) || '登录失败');
    return true;
  }

  async function registerAccount(username, password, qq) {
    var response = await httpRequest(
      'POST',
      API_BASE + '/user/login/reg',
      formEncode({ username: username, password: password, qq: qq }),
      'application/x-www-form-urlencoded; charset=UTF-8',
      { 'X-Requested-With': 'XMLHttpRequest' }
    );
    var text = responseText(response);
    var json = safeJson(text, null);
    var ok = false;
    if (json) ok = Number(json.status) === 200 || /成功/.test(String(json.msg || ''));
    if (!ok) ok = /注册成功|登陆成功|登录成功/.test(text);
    if (!ok) throw new Error(responseMessage(text) || '注册失败');
    return true;
  }

  async function fetchInformation() {
    var response = await httpRequest('GET', API_BASE + '/user/information');
    var html = responseText(response);
    var uidValue = htmlValue(html, 'UID');
    var keyValue = htmlValue(html, 'KEY');
    if (!uidValue || !keyValue) throw new Error('无法读取接口账号信息');
    return { uid: uidValue, key: keyValue };
  }

  async function fetchPoints() {
    var response = await httpRequest('GET', API_BASE + '/user/index');
    var html = responseText(response);
    // The page wraps the number in <font> and inserts a "购买点数" button,
    // so strip tags before reading "剩余点数 19 点".
    var text = String(html)
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/gi, ' ')
      .replace(/\s+/g, ' ');
    var match = text.match(/剩余点数[\s\S]{0,120}?(\d+)\s*点/);
    var points = match ? Number(match[1]) : 0;
    var statusMatch = text.match(/账号状态\s*([^\s]{2,10})/);
    return {
      points: Number.isFinite(points) ? points : 0,
      status: statusMatch ? statusMatch[1].replace(/^[：:\s]+/, '').trim() : ''
    };
  }

  async function createAccount() {
    var lastError = null;
    for (var attempt = 0; attempt < 4; attempt += 1) {
      var username = randomUsername();
      var qq = randomQQ();
      var password = '11111';
      try {
        await registerAccount(username, password, qq);
        await loginAccount(username, password);
        var info = await fetchInformation();
        var points = await fetchPoints();
        return {
          uid: info.uid,
          key: info.key,
          username: username,
          password: password,
          qq: qq,
          points: points.points,
          status: points.status,
          checkedAt: now(),
          lastError: ''
        };
      } catch (error) {
        lastError = error;
        await delay(500 + attempt * 400);
      }
    }
    throw lastError || new Error('注册接口失败');
  }

  async function refreshAccount(force) {
    if (state.apiPromise) return state.apiPromise;
    state.apiPromise = (async function () {
      var existing = state.data.api;
      var candidate = null;
      if (existing && existing.username && existing.password) {
        try {
          await loginAccount(existing.username, existing.password);
          var info = await fetchInformation();
          var points = await fetchPoints();
          candidate = Object.assign({}, existing, info, {
            points: points.points,
            status: points.status,
            checkedAt: now(),
            lastError: ''
          });
        } catch (error) {
          candidate = null;
        }
      }
      if (!candidate && existing && existing.uid && existing.key) {
        try {
          var oldPoints = await fetchPoints();
          candidate = Object.assign({}, existing, {
            points: oldPoints.points,
            status: oldPoints.status,
            checkedAt: now(),
            lastError: ''
          });
        } catch (error) {
          candidate = null;
        }
      }
      if (!candidate || candidate.points <= 1) {
        var fresh = await createAccount();
        if (existing && existing.uid && fresh.uid !== existing.uid) {
          addLog('apiChanges');
        }
        candidate = fresh;
      }
      state.data.api = candidate;
      state.data.api.lastError = '';
      persistSoon();
      renderService();
      return candidate;
    })().catch(function (error) {
      if (state.data.api) state.data.api.lastError = String(error.message || error);
      renderService();
      throw error;
    }).finally(function () {
      state.apiPromise = null;
    });
    return state.apiPromise;
  }

  async function ensureApi() {
    try {
      var account = await refreshAccount(false);
      if (account && Number(account.points) <= 1) {
        account = await createAccount();
        state.data.api = account;
        addLog('apiChanges');
        persist();
      }
      return state.data.api;
    } catch (error) {
      if (state.data.api && state.data.api.uid && state.data.api.key) return state.data.api;
      throw new Error('解析接口暂不可用，请稍后重试');
    }
  }

  async function parseWithApi(url) {
    var account = state.data.api;
    if (!account || !account.uid || !account.key) throw new Error('解析接口未就绪');
    var endpoint = API_BASE + '/home/api?type=dsp&uid=' + encodeURIComponent(account.uid) +
      '&key=' + encodeURIComponent(account.key) + '&url=' + encodeURIComponent(url);
    // 解析接口需要完整回源，过短会直接判失败；每次在 10-13 秒之间浮动，避免固定节奏。
    var parseTimeout = 10000 + Math.floor(Math.random() * 3001);
    var response = await httpRequest('GET', endpoint, '', '', null, parseTimeout);
    var text = responseText(response);
    var json = safeJson(text, null);
    if (!json || typeof json !== 'object') throw new Error('接口返回异常，请稍后重试');
    if (Number(json.code) !== 200) throw new Error(String(json.msg || '解析失败'));
    return isObject(json.data) ? json.data : {};
  }

  // ---------------- media model ----------------

  function pickUrl(object, keys) {
    for (var i = 0; i < keys.length; i += 1) {
      var value = object[keys[i]];
      if (typeof value === 'string' && value.trim()) return value.trim();
      if (isObject(value)) {
        var nested = pickUrl(value, ['url', 'video', 'src', 'image', 'cover']);
        if (nested) return nested;
      }
    }
    return '';
  }

  function mediaItemsFrom(data) {
    var items = [];
    var title = String(data.title || '未命名作品');
    var cover = mediaUrl(data.cover || '');
    var lives = asArray(data.live_photo);
    var images = asArray(data.images);
    var video = '';
    if (typeof data.video === 'string') video = data.video;
    else if (isObject(data.video)) video = pickUrl(data.video, ['url', 'video', 'src']);

    lives.forEach(function (live, index) {
      var videoUrl = '';
      var coverUrl = cover;
      if (typeof live === 'string') {
        videoUrl = live;
      } else if (isObject(live)) {
        videoUrl = pickUrl(live, ['video', 'url', 'video_url', 'src', 'play']);
        coverUrl = mediaUrl(pickUrl(live, ['cover', 'image', 'img', 'poster'])) || cover;
      }
      videoUrl = mediaUrl(videoUrl);
      if (videoUrl) {
        var liveDuration = 0;
        if (isObject(live)) liveDuration = Number(live.duration || live.video_duration || 0) || 0;
        items.push({ kind: 'live', url: videoUrl, cover: coverUrl, title: title, index: index + 1, duration: liveDuration });
      }
    });

    video = mediaUrl(video);
    if (video && !items.some(function (item) { return item.url === video; })) {
      items.push({ kind: 'video', url: video, cover: cover, title: title, index: 1 });
    }

    images.forEach(function (image, index) {
      var imageUrl = '';
      if (typeof image === 'string') imageUrl = image;
      else if (isObject(image)) imageUrl = pickUrl(image, ['url', 'image', 'img', 'src', 'cover']);
      imageUrl = mediaUrl(imageUrl);
      if (imageUrl) {
        items.push({ kind: 'image', url: imageUrl, cover: imageUrl, title: title, index: index + 1 });
      }
    });

    if (!items.length && cover) {
      items.push({ kind: 'cover', url: cover, cover: cover, title: title, index: 1 });
    }

    var music = state.data.settings.parseMusic !== false ? data.music : null;
    if (Array.isArray(music)) music = music.length ? music[0] : null;
    var musicUrl = '';
    var musicTitle = '';
    var musicArtist = '';
    var musicCover = '';
    if (typeof music === 'string') {
      musicUrl = music;
    } else if (isObject(music)) {
      musicUrl = pickUrl(music, ['url', 'music', 'src', 'audio', 'play', 'play_url']);
      musicTitle = String(music.title || music.name || music.song || music.music_title || '').trim();
      musicArtist = String(music.author || music.artist || music.singer || music.nickname || '').trim();
      musicCover = mediaUrl(pickUrl(music, ['cover', 'image', 'img', 'poster']));
    }
    musicUrl = mediaUrl(musicUrl);
    var musicFromVideo = false;
    if (!musicUrl && video && state.data.settings.parseMusic !== false) {
      musicUrl = video;
      musicFromVideo = true;
      musicTitle = '';
      musicArtist = '';
      musicCover = cover;
    }
    if (musicUrl && !items.some(function (item) { return item.kind === 'music' && item.url === musicUrl; })) {
      var musicSaveTitle = title || musicTitle || '背景音乐';
      items.push({
        kind: 'music',
        url: musicUrl,
        cover: musicCover,
        title: musicTitle || title || '背景音乐',
        saveTitle: musicSaveTitle,
        artist: musicArtist,
        index: 1,
        fromVideo: musicFromVideo
      });
    }
    return items;
  }

  function parseCacheKey(url) {
    return String(url || '').trim().replace(/[?#].*$/, '').replace(/\/+$/, '');
  }

  function lazyLoadEnabled() {
    return state.data.settings.lazyLoad !== false;
  }

  function cachedParse(url) {
    if (!lazyLoadEnabled()) return null;
    var key = parseCacheKey(url);
    if (!key) return null;
    var list = Array.isArray(state.data.parseCache) ? state.data.parseCache : [];
    var hit = null;
    list.forEach(function (entry) {
      if (entry && entry.key === key && now() - Number(entry.at) < HOUR && isObject(entry.data)) hit = entry;
    });
    if (!hit) {
      state.data.parseCache = list.filter(function (entry) { return entry && now() - Number(entry.at) < HOUR; });
      return null;
    }
    if (!mediaItemsFrom(hit.data).length) {
      state.data.parseCache = list.filter(function (entry) { return entry !== hit; });
      return null;
    }
    return hit;
  }

  function rememberParse(url, data) {
    if (!lazyLoadEnabled()) return;
    var key = parseCacheKey(url);
    if (!key || !isObject(data)) return;
    var list = (Array.isArray(state.data.parseCache) ? state.data.parseCache : []).filter(function (entry) {
      return entry && entry.key !== key && now() - Number(entry.at) < HOUR;
    });
    list.unshift({ key: key, url: String(url || ''), data: data, at: now() });
    state.data.parseCache = list.slice(0, 6);
    persistSoon();
  }

  function buildParsedResult(data, url, timestamp) {
    var title = String(data.title || '未命名作品');
    var mediaItems = mediaItemsFrom(data);
    if (!mediaItems.length) throw new Error('未获取到可展示的内容');
    var hasLive = mediaItems.some(function (item) { return item.kind === 'live'; });
    var items = hasLive ? mediaItems.filter(function (item) { return item.kind === 'live'; }) : mediaItems.slice();
    mediaItems.forEach(function (item) {
      if (item.kind === 'music' && items.indexOf(item) < 0) items.push(item);
    });
    var direct = mediaUrl(data.video || '');
    var allItems = mediaItems.slice();
    var cover = mediaUrl(data.cover || '');
    if (cover && !allItems.some(function (item) { return item.url === cover; })) {
      allItems.push({ kind: 'cover', url: cover, cover: cover, title: title, index: 1 });
    }
    return {
      title: title, items: items, allItems: allItems, direct: direct,
      raw: data, url: url, at: Number(timestamp) || now()
    };
  }

  // ---------------- parsing overlay ----------------

  function showParsingOverlay(title, subtitle) {
    var view = document.getElementById('parseOverlay');
    if (!view) {
      view = document.createElement('div');
      view.id = 'parseOverlay';
      view.className = 'parse-overlay';
      view.hidden = true;
      document.body.appendChild(view);
    }
    view.innerHTML = '<div class="parse-overlay-card" role="status" aria-live="polite">' +
      '<span class="spin">' + icon('refresh') + '</span>' +
      '<strong>' + esc(title || '正在加载素材') + '</strong>' +
      (subtitle ? '<span>' + esc(subtitle) + '</span>' : '') + '</div>';
    view.hidden = false;
    clearTimeout(view.__slowTimer);
    view.__slowTimer = setTimeout(function () {
      if (view.hidden) return;
      var card = view.querySelector('.parse-overlay-card');
      if (!card || card.querySelector('.parse-overlay-slow')) return;
      var slow = document.createElement('span');
      slow.className = 'parse-overlay-slow';
      slow.textContent = '网络较慢，仍在处理';
      card.appendChild(slow);
    }, 20000);
  }

  function hideParsingOverlay() {
    var view = document.getElementById('parseOverlay');
    if (view) { clearTimeout(view.__slowTimer); view.hidden = true; }
  }

  var IMPORT_PHASE_LABEL = {
    copy: '复制文件',
    transcode: '转码为音频',
    probe: '读取信息',
    thumbnail: '生成封面'
  };

  function importEtaText(seconds, percent) {
    if (!isFinite(seconds) || percent < 2 || seconds <= 0) return '正在估算';
    if (seconds < 1) return '不足 1 秒';
    if (seconds < 60) return '约剩 ' + Math.ceil(seconds) + ' 秒';
    var minutes = Math.floor(seconds / 60);
    var rest = Math.round(seconds - minutes * 60);
    if (rest >= 60) { minutes += 1; rest = 0; }
    return '约剩 ' + minutes + ' 分' + (rest ? ' ' + rest + ' 秒' : '钟');
  }

  function showImportOverlay(title) {
    var view = document.getElementById('parseOverlay');
    if (!view) {
      view = document.createElement('div');
      view.id = 'parseOverlay';
      view.className = 'parse-overlay';
      view.hidden = true;
      document.body.appendChild(view);
    }
    view.innerHTML = '<div class="parse-overlay-card parse-import" role="status" aria-live="polite">' +
      '<strong class="parse-import-title">' + esc(title || '正在导入') + '</strong>' +
      '<div class="parse-import-track"><i class="parse-import-fill"></i></div>' +
      '<div class="parse-import-meta"><span class="parse-import-stage"></span><span class="parse-import-eta"></span></div>' +
      '</div>';
    view.hidden = false;
    var fill = view.querySelector('.parse-import-fill');
    var stageEl = view.querySelector('.parse-import-stage');
    var etaEl = view.querySelector('.parse-import-eta');
    var percent = 0;
    var stage = '';
    var startedAt = 0;
    var startPercent = 0;
    var lastPercent = -1;
    var lastAt = 0;
    var recentRate = 0;
    return {
      detail: function (detail) {
        var next = clamp(Number(detail && detail.percent) || 0, 0, 100);
        var phase = String((detail && detail.phase) || '');
        var label = IMPORT_PHASE_LABEL[phase] || '处理中';
        var at = Date.now();
        if (!startedAt) {
          startedAt = at;
          startPercent = next;
          lastAt = at;
          lastPercent = next;
        } else if (next > lastPercent) {
          if (at - lastAt >= 150) {
            var instant = (next - lastPercent) / (at - lastAt);
            recentRate = recentRate > 0 ? recentRate * 0.5 + instant * 0.5 : instant;
          }
          lastAt = at;
          lastPercent = next;
        }
        var elapsed = at - startedAt;
        var average = elapsed >= 400 && next > startPercent ? (next - startPercent) / elapsed : 0;
        var rate = average > 0 && recentRate > 0
          ? Math.max(average, recentRate) * 0.8 + Math.min(average, recentRate) * 0.2
          : Math.max(average, recentRate);
        if (next > percent) percent = next;
        if (label !== stage) {
          stage = label;
          stageEl.textContent = label;
        }
        var eta = rate > 0 ? (100 - percent) / (rate * 1000) : Infinity;
        fill.style.width = percent + '%';
        etaEl.textContent = percent >= 100 ? '已完成' : Math.round(percent) + '% · ' + importEtaText(eta, percent);
      }
    };
  }

  // ---------------- rendering ----------------

  function themeIsDark() {
    return document.documentElement.getAttribute('data-theme') === 'dark';
  }

  var ACCENTS = ['glass', 'blue', 'mint', 'violet', 'sakura', 'orange', 'mist', 'celadon', 'lilac', 'sand'];
  var DEFAULT_ACCENT = 'glass';

  function applyHomeLogo() {
    var logo = $('#homeLogo');
    if (!logo) return;
    var settings = state.data.settings;
    var active = document.querySelector('.tab.is-active');
    var onHome = !active || active.getAttribute('data-tab') === 'home';
    logo.hidden = settings.homeLogo === false || !onHome;
    document.body.classList.toggle('has-home-logo', !logo.hidden);
    logo.dataset.pos = ['tl', 'tr', 'bl', 'br'].indexOf(settings.logoPosition) >= 0 ? settings.logoPosition : 'tl';
    logo.dataset.size = ['sm', 'md', 'lg'].indexOf(settings.logoSize) >= 0 ? settings.logoSize : 'md';
  }

  function applyThemeAccent(name, persist) {
    var accent = ACCENTS.indexOf(name) >= 0 ? name : DEFAULT_ACCENT;
    document.documentElement.dataset.accent = accent;
    if (state.data && state.data.settings) state.data.settings.themeColor = accent;
    if (persist) persistSoon();
  }

  function applyTheme(theme, persist) {
    var dark = theme === 'dark';
    if (dark) document.documentElement.setAttribute('data-theme', 'dark');
    else document.documentElement.removeAttribute('data-theme');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#121418' : '#F5F5F5');
    if (dom.themeToggle) {
      dom.themeToggle.innerHTML = icon(dark ? 'sun' : 'moon');
      dom.themeToggle.setAttribute('aria-label', dark ? '切换浅色模式' : '切换深色模式');
      dom.themeToggle.setAttribute('title', dark ? '切换浅色模式' : '切换深色模式');
    }
    if (persist) {
      state.data.settings.theme = dark ? 'dark' : 'light';
      persistSoon();
      try { localStorage.setItem('xingshi_theme', dark ? 'dark' : 'light'); } catch (error) { }
    }
    try { if (Native && typeof Native.setTheme === 'function') Native.setTheme(dark); } catch (error) { }
  }

  function nativeSystemDark() {
    try {
      if (Native && typeof Native.systemDark === 'function') return !!Native.systemDark();
    } catch (error) { }
    return null;
  }

  function systemPrefersDark() {
    var fromNative = nativeSystemDark();
    if (fromNative !== null) return fromNative;
    return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  }

  function syncSystemTheme(dark) {
    if (!state.data || !state.data.settings) return;
    if (state.data.settings.themeMode !== 'system') return;
    var currentlyDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (currentlyDark === !!dark) return;
    applyTheme(dark ? 'dark' : 'light', true);
    try { render(); } catch (error) { }
  }

  window.__xsSystemTheme = function (dark) {
    try { syncSystemTheme(!!dark); } catch (error) { }
  };

  function resolvedThemeMode(mode) {
    if (mode === 'dark' || mode === 'light') return mode;
    return systemPrefersDark() ? 'dark' : 'light';
  }

  function setThemeMode(mode, persist) {
    var next = (mode === 'dark' || mode === 'light') ? mode : 'system';
    state.data.settings.themeMode = next;
    try { localStorage.setItem('xingshi_theme_mode', next); } catch (error) { }
    applyTheme(resolvedThemeMode(next), persist !== false);
    if (persist !== false) persistSoon();
  }

  function toggleTheme() {
    setThemeMode(themeIsDark() ? 'light' : 'dark', true);
  }

  function profileDateKey() {
    var date = new Date();
    var pad = function (n) { return n < 10 ? '0' + n : String(n); };
    return date.getFullYear() + pad(date.getMonth() + 1) + pad(date.getDate());
  }

  function profileAvatarUrl() {
    var profile = state.data.profile;
    if (profile.avatarMode === 'custom' && profile.avatarData) return profile.avatarData;
    var qq = profile.qq || '3595806501';
    if (profile.avatarMode === 'qq' && qq) {
      return 'https://q1.qlogo.cn/g?b=qq&nk=' + encodeURIComponent(qq) + '&s=640';
    }
    return 'icons/app-icon-512.png';
  }

  // 每日壁纸：当天一张（uhd），下拉刷新换随机一张（rand_hd）；两者接口不混用
  var DAILY_WALLPAPER_API = 'https://bz.w3h5.com/img/uhd';
  var RANDOM_WALLPAPER_API = 'https://bz.w3h5.com/img/rand_hd';
  var FALLBACK_WALLPAPER_API = 'https://myhkw.cn/open/img/bing';

  function dailyWallpaperUrl() {
    return DAILY_WALLPAPER_API;
  }

  function randomWallpaperUrl() {
    return RANDOM_WALLPAPER_API + '?t=' + Date.now();
  }

  // 原生取图 + 超时赛跑：超时返回空串，交给调用方决定回退
  function fetchWallpaperData(url, timeoutMs) {
    return new Promise(function (resolve) {
      var settled = false;
      var timer = setTimeout(function () {
        if (settled) return;
        settled = true;
        resolve('');
      }, Math.max(300, Number(timeoutMs) || 2000));
      var finish = function (value) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(value);
      };
      try {
        nativeAsync('fetchImageData', [url], null, 30000).then(function (result) {
          finish(result && result.ok && result.dataUrl ? String(result.dataUrl) : '');
        }).catch(function () { finish(''); });
      } catch (error) {
        finish('');
      }
    });
  }

  // 3.68MB 的原图转成 base64 会超过本地存档上限，先压成 1440×1120 的 JPEG 再存
  function shrinkWallpaperData(dataUrl) {
    if (!dataUrl || String(dataUrl).indexOf('data:image/') !== 0) return '';
    return new Promise(function (resolve) {
      var image = new Image();
      var timer = setTimeout(function () { image.onload = image.onerror = null; resolve(''); }, 6000);
      image.onload = function () {
        clearTimeout(timer);
        try { resolve(cropBackgroundFromImage(image)); } catch (error) { resolve(''); }
      };
      image.onerror = function () { clearTimeout(timer); resolve(''); };
      image.src = dataUrl;
    });
  }

  function ensureDailyWallpaper(force) {
    if (!state.data || !state.data.profile) return '';
    var profile = state.data.profile;
    if (profile.bgMode !== 'daily') return '';
    var today = profileDateKey();
    if (!force && profile.bgDailyDate === today && profile.bgDailySrc) {
      return profile.bgDailySrc;
    }
    profile.bgDailyDate = today;
    profile.bgDailySrc = force ? randomWallpaperUrl() : dailyWallpaperUrl();
    profile.bgDailyData = '';
    profile.bgDailyClearedDate = '';
    persist();
    return profile.bgDailySrc;
  }

  function profileBackgroundUrl() {
    var profile = state.data.profile;
    if (profile.bgMode === 'custom' && profile.bgData) return profile.bgData;
    if (profile.bgMode === 'daily') {
      if (profile.bgDailyData) return profile.bgDailyData;
      return profile.bgDailySrc || ensureDailyWallpaper(false);
    }
    return '';
  }

  function cropBackgroundFromImage(image) {
    var canvas = document.createElement('canvas');
    canvas.width = 1440;
    canvas.height = 1120;
    var context = canvas.getContext('2d');
    var scale = Math.max(canvas.width / image.width, canvas.height / image.height);
    var sw = canvas.width / scale;
    var sh = canvas.height / scale;
    var sx = Math.max(0, (image.width - sw) / 2);
    var sy = Math.max(0, (image.height - sh) / 2);
    context.drawImage(image, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.82);
  }

  async function setResultBackground(item) {
    if (!item || item.kind !== 'image' || !item.url) return false;
    showParsingOverlay('正在设置背景');
    var objectUrl = '';
    try {
      var response = await fetch(playbackUrl(item.url, 'image'), { cache: 'no-store' });
      if (!response.ok) throw new Error('图片下载失败');
      var blob = await response.blob();
      objectUrl = URL.createObjectURL(blob);
      var dataUrl = await new Promise(function (resolve) {
        var image = new Image();
        image.onload = function () {
          try { resolve(cropBackgroundFromImage(image)); } catch (error) { resolve(''); }
        };
        image.onerror = function () { resolve(''); };
        image.src = objectUrl;
      });
      if (!dataUrl) throw new Error('图片读取失败');
      state.data.profile.bgMode = 'custom';
      state.data.profile.bgData = dataUrl;
      state.data.profile.bgSource = 'parse';
      persist();
      renderProfile();
      refreshAppBackdrop();
      toast('已设为首页背景');
      return true;
    } catch (error) {
      toast(error.message || '设置背景失败');
      return false;
    } finally {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      hideParsingOverlay();
    }
  }

  function profileSettingValues() {
    var profile = state.data.profile;
    return {
      '头像': profile.avatarMode === 'custom' ? '自定义' : (profile.avatarMode === 'default' ? '默认图标' : 'QQ 头像'),
      '资料 QQ': profile.qqCustom ? profile.qq : '默认',
      '昵称': profile.nicknameCustom ? profile.nickname : '默认',
      '个性签名': profile.signatureCustom ? (profile.signature || '未填写') : '默认',
      '背景': profile.bgMode === 'custom'
        ? (profile.bgSource === 'parse' ? '解析结果上传' : '自定义')
        : (profile.bgMode === 'none' ? '纯色' : '每日壁纸')
    };
  }

  function syncProfileSettingRows() {
    var values = profileSettingValues();
    document.querySelectorAll('.page .ui-row').forEach(function (row) {
      var title = row.querySelector('.setting-copy strong');
      var value = row.querySelector('.setting-value');
      if (!title || !value || !Object.prototype.hasOwnProperty.call(values, title.textContent)) return;
      value.textContent = values[title.textContent];
    });
  }

  function applyProfileTone(tone) {
    if (!dom.profileCard) return;
    var dark = tone === 'dark';
    dom.profileCard.classList.toggle('tone-dark', dark);
    dom.profileCard.classList.toggle('tone-light', !dark);
  }

  function detectProfileTone(url) {
    if (!url) {
      applyProfileTone('light');
      return;
    }
    if (state.profileToneUrl === url && state.profileTone) {
      applyProfileTone(state.profileTone);
      return;
    }
    state.profileToneUrl = url;
    var image = new Image();
    image.crossOrigin = 'anonymous';
    image.onload = function () {
      try {
        var canvas = document.createElement('canvas');
        canvas.width = 24;
        canvas.height = 24;
        var context = canvas.getContext('2d', { willReadFrequently: true });
        context.drawImage(image, 0, 0, 24, 24);
        var pixels = context.getImageData(0, 0, 24, 24).data;
        var total = 0;
        for (var i = 0; i < pixels.length; i += 4) {
          total += 0.2126 * pixels[i] + 0.7152 * pixels[i + 1] + 0.0722 * pixels[i + 2];
        }
        state.profileTone = total / (pixels.length / 4) < 132 ? 'dark' : 'light';
      } catch (error) {
        state.profileTone = 'light';
      }
      applyProfileTone(state.profileTone);
    };
    image.onerror = function () {
      state.profileTone = 'light';
      applyProfileTone('light');
    };
    image.src = url;
  }

  function refreshAppBackdrop() {
    if (!dom.appBackdrop || !dom.profileCard) return;
    var background = profileBackgroundUrl();
    var onHome = state.tab === 'home' && !dom.app.hidden;
    if (!background || !onHome) {
      dom.appBackdrop.hidden = true;
      document.body.classList.remove('has-app-bg');
      return;
    }
    var appRect = dom.app.getBoundingClientRect();
    var cardRect = dom.profileCard.getBoundingClientRect();
    dom.appBackdrop.style.height = Math.max(0, Math.round(cardRect.bottom - appRect.top + 16)) + 'px';
    dom.appBackdrop.hidden = false;
    document.body.classList.add('has-app-bg');
  }

  function renderProfile() {
    if (!state.data || !dom.profileCard) return;
    ensureDailyWallpaper(false);
    var profile = state.data.profile;
    var badge = materialAuthBadgeState();
    dom.profileName.textContent = profile.nickname;
    dom.profileName.hidden = false;
    dom.profileSignature.textContent = profile.signature || '该用户为奶蛙，不会写签名。';
    dom.profileSignature.hidden = false;
    if (dom.profileCard) dom.profileCard.classList.remove('is-empty');
    dom.profileSignature.classList.toggle('is-placeholder', !profile.signature);
    dom.profileAuthBadge.textContent = badge.text;
    dom.profileAuthBadge.className = 'profile-auth ' + badge.cls;
    dom.profileAuthBadge.title = badge.title;
    dom.profileAuthBadge.setAttribute('aria-label', badge.text + '，' + badge.title);
    var avatar = profileAvatarUrl();
    if (dom.profileAvatar.getAttribute('src') !== avatar) dom.profileAvatar.src = avatar;
    var background = profileBackgroundUrl();
    if (background) {
      if (dom.appBg.getAttribute('src') !== background) dom.appBg.src = background;
    } else {
      dom.appBg.removeAttribute('src');
    }
    dom.appBackdrop.classList.remove('has-scrim');
    dom.profileCard.classList.toggle('has-photo', !!background);
    detectProfileTone(background);
    refreshAppBackdrop();
    syncProfileSettingRows();
    if (profile.bgMode === 'daily' && profile.bgDailySrc && !profile.bgDailyData) {
      cacheDailyWallpaperData();
    }
  }

  function closeProfileSheet() {
    if (dom.sheetRoot && typeof dom.sheetRoot.__close === 'function') dom.sheetRoot.__close(true);
  }

  function profileActionRow(title, desc, iconName, onClick) {
    var row = document.createElement('button');
    row.type = 'button';
    row.className = 'setting-row ui-row profile-action-row';
    row.innerHTML = '<span class="entry-icon">' + icon(iconName) + '</span>' +
      '<span class="setting-copy"><strong>' + esc(title) + '</strong>' +
      (desc ? '<small>' + esc(desc) + '</small>' : '') + '</span>' + icon('chevron', 'icon-16 muted');
    row.addEventListener('click', onClick);
    return row;
  }

  async function verifyProfileImage(dataUrl) {
    showParsingOverlay('正在检测图片', '请稍候');
    try {
      var result = await nativeAsync('classifyImage', [dataUrl]);
      if (!result || !result.ok) {
        toast('图片检测失败，请检查网络后重试');
        return false;
      }
      var score = {};
      try {
        score = JSON.parse(result.body || '{}');
      } catch (error) {
        toast('图片检测失败，请稍后重试');
        return false;
      }
      var porn = Number(score.porn) || 0;
      var hentai = Number(score.hentai) || 0;
      var sexy = Number(score.sexy) || 0;
      if (porn >= 0.4 || hentai >= 0.4 || porn + hentai >= 0.55 || sexy >= 0.85) {
        toast('图片包含色情内容，无法上传');
        return false;
      }
      return true;
    } finally {
      hideParsingOverlay();
    }
  }

  async function pickProfileImage(kind) {
    var max = kind === 'avatar' ? 720 : 1800;
    try {
      var result = await nativeAsync('pickImage', [max, 84]);
      if (!result || !result.ok) {
        if (!result || !result.cancelled) toast((result && result.error) || '读取图片失败');
        return;
      }
      if (!(await verifyProfileImage(result.dataUrl))) return;
      var dataUrl = await resizeProfileImage(result.dataUrl, kind === 'avatar' ? 512 : 1440, kind === 'avatar' ? 512 : 720);
      if (!dataUrl) return;
      if (kind === 'avatar') {
        state.data.profile.avatarMode = 'custom';
        state.data.profile.avatarData = dataUrl;
      } else {
        var cropped = await openBackgroundCrop(result.dataUrl);
        if (!cropped) return;
        state.data.profile.bgMode = 'custom';
        state.data.profile.bgData = cropped;
        state.data.profile.bgSource = 'local';
      }
      persist();
      renderProfile();
      toast(kind === 'avatar' ? '头像已更新' : '背景已更新');
    } catch (error) {
      toast(error.message || '读取图片失败');
    }
  }

  function openBackgroundCrop(src) {
    return new Promise(function (resolve) {
      var settled = false;
      function done(value) {
        if (settled) return;
        settled = true;
        resolve(value);
      }
      var image = new Image();
      image.onerror = function () {
        toast('图片读取失败');
        done('');
      };
      image.onload = function () {
        var frameW = Math.min(328, Math.max(240, window.innerWidth - 40));
        var frameH = Math.round(frameW * 1120 / 1440);
        var body = document.createElement('div');
        body.className = 'bg-crop';
        var frame = document.createElement('div');
        frame.className = 'bg-crop-frame';
        frame.style.width = frameW + 'px';
        frame.style.height = frameH + 'px';
        var canvas = document.createElement('canvas');
        canvas.width = frameW * 2;
        canvas.height = frameH * 2;
        canvas.className = 'bg-crop-canvas';
        frame.appendChild(canvas);
        var context = canvas.getContext('2d');
        var base = Math.max(frameW / image.width, frameH / image.height);
        var zoom = 1;
        var offsetX = (frameW - image.width * base) / 2;
        var offsetY = (frameH - image.height * base) / 2;
        function clamp() {
          var width = image.width * base * zoom;
          var height = image.height * base * zoom;
          offsetX = Math.min(0, Math.max(frameW - width, offsetX));
          offsetY = Math.min(0, Math.max(frameH - height, offsetY));
        }
        function draw() {
          clamp();
          context.setTransform(2, 0, 0, 2, 0, 0);
          context.clearRect(0, 0, frameW, frameH);
          context.drawImage(image, offsetX, offsetY, image.width * base * zoom, image.height * base * zoom);
        }
        draw();
        var drag = null;
        frame.addEventListener('pointerdown', function (event) {
          drag = { x: event.clientX, y: event.clientY, ox: offsetX, oy: offsetY };
          frame.setPointerCapture(event.pointerId);
          frame.classList.add('is-dragging');
        });
        frame.addEventListener('pointermove', function (event) {
          if (!drag) return;
          offsetX = drag.ox + event.clientX - drag.x;
          offsetY = drag.oy + event.clientY - drag.y;
          draw();
        });
        function endDrag() {
          drag = null;
          frame.classList.remove('is-dragging');
        }
        frame.addEventListener('pointerup', endDrag);
        frame.addEventListener('pointercancel', endDrag);
        var zoomRow = document.createElement('div');
        zoomRow.className = 'bg-crop-zoom';
        zoomRow.innerHTML = '<span class="bg-crop-glyph" aria-hidden="true">−</span>' +
          '<input id="bgCropZoom" type="range" min="1" max="3" step="0.01" value="1" aria-label="缩放">' +
          '<span class="bg-crop-glyph" aria-hidden="true">＋</span>';
        var zoomInput = zoomRow.querySelector('input');
        zoomInput.addEventListener('input', function () {
          var oldScale = base * zoom;
          var centerX = (frameW / 2 - offsetX) / oldScale;
          var centerY = (frameH / 2 - offsetY) / oldScale;
          zoom = Number(zoomInput.value) || 1;
          var nextScale = base * zoom;
          offsetX = frameW / 2 - centerX * nextScale;
          offsetY = frameH / 2 - centerY * nextScale;
          draw();
        });
        body.appendChild(frame);
        body.appendChild(zoomRow);
        var footer = document.createElement('div');
        footer.className = 'profile-edit-actions';
        var cancel = document.createElement('button');
        cancel.type = 'button';
        cancel.className = 'button';
        cancel.textContent = '取消';
        var apply = document.createElement('button');
        apply.type = 'button';
        apply.className = 'button primary';
        apply.textContent = '使用';
        footer.appendChild(cancel);
        footer.appendChild(apply);
        var modal = createModal({
          title: '预览背景',
          body: body,
          footer: footer,
          onClose: function () { done(''); }
        });
        cancel.addEventListener('click', function () { modal.close(); });
        apply.addEventListener('click', function () {
          var scale = base * zoom;
          var sw = frameW / scale;
          var sh = frameH / scale;
          var sx = -offsetX / scale;
          var sy = -offsetY / scale;
          var out = document.createElement('canvas');
          out.width = 1440;
          out.height = 1120;
          var outContext = out.getContext('2d');
          outContext.drawImage(image, sx, sy, sw, sh, 0, 0, 1440, 1020);
          var strip = document.createElement('canvas');
          strip.width = 90;
          strip.height = 6;
          var stripContext = strip.getContext('2d');
          stripContext.drawImage(image, sx, sy + sh * 0.94, sw, sh * 0.06, 0, 0, 90, 6);
          outContext.imageSmoothingEnabled = false;
          outContext.drawImage(strip, 0, 1020, 1440, 100);
          outContext.imageSmoothingEnabled = true;
          var cropped = out.toDataURL('image/jpeg', 0.78);
          done(cropped);
          modal.close();
        });
      };
      image.src = src;
    });
  }

  function resizeProfileImage(src, width, height) {
    return new Promise(function (resolve) {
      var image = new Image();
      image.onload = function () {
        try {
          var canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          var context = canvas.getContext('2d');
          var sourceRatio = image.width / image.height;
          var targetRatio = width / height;
          var sw = image.width;
          var sh = image.height;
          var sx = 0;
          var sy = 0;
          if (sourceRatio > targetRatio) {
            sw = image.height * targetRatio;
            sx = (image.width - sw) / 2;
          } else {
            sh = image.width / targetRatio;
            sy = (image.height - sh) / 2;
          }
          context.drawImage(image, sx, sy, sw, sh, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        } catch (error) {
          resolve('');
        }
      };
      image.onerror = function () { resolve(''); };
      image.src = src;
    });
  }

  function openAvatarActions() {
    var body = document.createElement('div');
    body.className = 'profile-actions';
    body.appendChild(profileActionRow('使用 QQ 头像', '', 'user', function () {
      closeProfileSheet();
      state.data.profile.avatarMode = 'qq';
      state.data.profile.avatarData = '';
      persist();
      renderProfile();
      toast('已使用 QQ 头像');
    }));
    body.appendChild(profileActionRow('从相册上传', '', 'image', function () {
      closeProfileSheet();
      pickProfileImage('avatar');
    }));
    body.appendChild(profileActionRow('恢复默认头像', '', 'spark', function () {
      closeProfileSheet();
      state.data.profile.avatarMode = 'qq';
      state.data.profile.avatarData = '';
      persist();
      renderProfile();
      toast('已恢复默认头像');
    }));
    openSheet({ title: '更换头像', body: body, full: true, className: 'settings-sheet' });
  }

  function openBackgroundActions() {
    var body = document.createElement('div');
    body.className = 'profile-actions';
    body.appendChild(profileActionRow('每日壁纸', '', 'image', function () {
      closeProfileSheet();
      state.data.profile.bgMode = 'daily';
      state.data.profile.bgData = '';
      state.data.profile.bgSource = 'daily';
      ensureDailyWallpaper(false);
      persist();
      renderProfile();
      toast('已切换每日壁纸');
    }));
    body.appendChild(profileActionRow('从相册上传', '', 'image', function () {
      closeProfileSheet();
      pickProfileImage('background');
    }));
    body.appendChild(profileActionRow('恢复纯色背景', '', 'refresh', function () {
      closeProfileSheet();
      state.data.profile.bgMode = 'none';
      state.data.profile.bgData = '';
      state.data.profile.bgSource = '';
      persist();
      renderProfile();
    }));
    openSheet({ title: '更换背景', body: body, full: true, className: 'settings-sheet' });
  }

  function editProfileText(kind) {
    var isName = kind === 'nickname';
    var isQq = kind === 'qq';
    var value = isName ? state.data.profile.nickname : (isQq ? (state.data.profile.qqCustom ? state.data.profile.qq : '') : state.data.profile.signature);
    var footer = document.createElement('div');
    footer.className = 'profile-edit-actions';
    var cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.className = 'button';
    cancel.textContent = '取消';
    var save = document.createElement('button');
    save.type = 'button';
    save.className = 'button primary';
    save.textContent = '保存';
    save.disabled = true;
    footer.appendChild(cancel);
    footer.appendChild(save);
    var body = document.createElement('div');
    body.className = 'profile-edit';
    body.innerHTML = '<label class="profile-edit-field">' + (isQq ? '' : '<span>' + (isName ? '昵称' : '个性签名') + '</span>') +
      '<input id="profileEditInput" type="text" inputmode="' + (isQq ? 'numeric' : 'text') + '" maxlength="' + (isName ? 7 : (isQq ? 10 : 30)) + '" autocomplete="off"></label>';
    var modal = createModal({
      title: isName ? '修改昵称' : (isQq ? '修改资料 QQ' : '修改个性签名'),
      body: body,
      footer: footer
    });
    var input = body.querySelector('#profileEditInput');
    input.value = value || '';
    var validate = function () {
      var next = input.value.trim();
      var length = Array.from(next).length;
      save.disabled = isName ? (length > 7) : (isQq ? !/^\d{5,10}$/.test(next) : length > 30);
    };
    input.addEventListener('input', validate);
    validate();
    setTimeout(function () { input.focus(); input.select(); }, 80);
    cancel.addEventListener('click', function () { modal.close(); });
    save.addEventListener('click', function () {
      var next = input.value.trim();
      if (isName) {
        var length = Array.from(next).length;
        if (length < 1) { toast('奶蛙也有名字，你没有吗？'); return; }
        if (length > 7) return;
        state.data.profile.nickname = next;
        state.data.profile.nicknameCustom = true;
      } else if (isQq) {
        if (!/^\d{5,10}$/.test(next)) return;
        state.data.profile.qq = next;
        state.data.profile.qqCustom = true;
      } else {
        state.data.profile.signature = next.slice(0, 30);
        state.data.profile.signatureCustom = true;
      }
      persist();
      renderProfile();
      modal.close();
      toast('已保存');
    });
    input.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' && !save.disabled) save.click();
    });
  }

  async function handleAuthManage() {
    if (authActive()) {
      var go = await dialogConfirm({
        title: '重置授权',
        message: '重置后将删除当前授权，需要重新激活后才能继续使用。是否继续？',
        confirmText: '重置授权',
        cancelText: '取消'
      });
      if (!go) return;
      state.data.auth.mode = 'time';
      state.data.auth.remaining = 0;
      state.data.auth.expiresAt = 0;
      state.data.auth.activatedAt = 0;
      persist();
      renderInfo();
      await openAuthDialog(1);
      return;
    }
    await openAuthDialog(1);
  }

  function renderInfo() {
    if (!state.data) return;
    renderProfile();
    renderService();
    renderParseButton();
    renderAlerts();
    applyMaterialEntry();
    updateMaterialAuthBadge();
  }

  function renderService() {
    if (!dom.serviceDot) return;
    var api = state.data.api;
    var active = authActive();
    var isCount = authIsCount();
    var remaining = isCount ? countRemaining() : Number(state.data.auth.expiresAt) - now();
    dom.serviceDot.className = 'service-dot ' + (active ? (isCount ? countClass(remaining) : remainingClass(remaining)) : 'is-red');
    if (!state.env.network) {
      dom.serviceDot.title = '网络不可用';
    } else if (api && api.uid && api.key && Number(api.points) > 1) {
      dom.serviceDot.title = '解析服务正常';
    } else if (api && api.lastError) {
      dom.serviceDot.title = '解析服务异常';
    } else {
      dom.serviceDot.title = '正在检查解析服务';
    }
  }

  function renderParseButton() {
    var text = document.getElementById('parseBtnText');
    var paste = document.getElementById('pasteBtn');
    if (!text) return;
    var direct = !!state.data.settings.directParse;
    text.textContent = direct ? '一键解析' : '开始解析';
    if (paste) paste.style.display = direct ? 'none' : '';
  }

  function emptyState(text, iconName) {
    return '<div class="empty-state">' + icon(iconName || 'folder', 'icon-18') + esc(text) + '</div>';
  }

  function renderSaves() {
    if (state.savesView) renderSavesPage(state.savesView);
    if (!dom.saveList) return;
    var saves = state.data.saves.slice().sort(function (a, b) {
      return Number(b.savedAt) - Number(a.savedAt);
    });
    if (!saves.length) {
      dom.saveList.innerHTML = emptyState('暂无保存内容', 'save');
      return;
    }
    dom.saveList.innerHTML = saves.slice(0, 3).map(function (item) { return saveItemHtml(item, false); }).join('');
  }

  var saveSelect = { active: false, ids: {} };

  function saveSelectCount() {
    var n = 0;
    Object.keys(saveSelect.ids).forEach(function (id) { if (saveSelect.ids[id]) n++; });
    return n;
  }

  function saveSelectReset() {
    saveSelect.active = false;
    saveSelect.ids = {};
  }

  function saveItemHtml(item, selectMode, index) {
    var placeholderIcon = item.kind === 'music' ? 'music' : (item.kind === 'image' || item.kind === 'cover' ? 'image' : 'video');
    var thumb = item.thumb && /^data:image\//.test(item.thumb)
      ? '<img class="save-thumb" src="' + esc(item.thumb) + '" alt="">'
      : '<div class="save-thumb placeholder">' + icon(placeholderIcon, 'icon-18') + '</div>';
    var selected = !!(selectMode && saveSelect.ids[item.id]);
    var check = selectMode
      ? '<span class="save-check' + (selected ? ' is-on' : '') + '">' + (selected ? icon('check', 'icon-14') : '') + '</span>'
      : '';
    return '<div class="save-item' + (selected ? ' is-selected' : '') + '" data-save-id="' + esc(item.id) + '" style="--i:' + Math.max(0, Number(index) || 0) + '">' + check +
      thumb +
      '<div class="save-body">' +
      '<p class="save-title">' + esc(item.title || item.name || '未命名作品') + '</p>' +
      '<p class="save-path">' + esc(item.path || item.name || '') + '</p>' +
      '<div class="save-actions">' +
      (item.kind === 'music'
        ? '<button class="save-link" type="button" data-import="' + esc(item.id) + '">' + icon('music', 'icon-14') + '导入播放列表</button>'
        : '') +
      '<button class="save-link" type="button" data-open="' + esc(item.id) + '">' + icon('eye', 'icon-14') + '打开</button>' +
      '<button class="save-link" type="button" data-dir="' + esc(item.id) + '">' + icon('folder', 'icon-14') + '查看目录</button>' +
      '</div></div>' +
      '<button class="save-delete" type="button" data-del="' + esc(item.id) + '" aria-label="删除记录">' + icon('trash', 'icon-16') + '</button>' +
      '</div>';
  }

  function mediaTileHtml(item, index, single) {
    var label = item.kind === 'live' ? '实况' : item.kind === 'video' ? '视频' : item.kind === 'cover' ? '封面' : '图片';
    var kindIcon = item.kind === 'live' ? 'live' : item.kind === 'video' ? 'video' : 'image';
    var frame = '';
    if (item.kind === 'video' || item.kind === 'live') {
      frame = '<video class="media-video" src="' + esc(playbackUrl(item.url, 'video')) + '"' +
        (item.cover ? ' poster="' + esc(playbackUrl(item.cover, 'image')) + '"' : '') +
        ' playsinline preload="' + (item.kind === 'live' ? 'auto' : 'metadata') + '"' +
        (item.kind === 'live' ? ' muted loop autoplay' : '') + '></video>' +
        '<button class="media-play" type="button" aria-label="播放"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></button>';
    } else {
      frame = '<img src="' + esc(playbackUrl(item.url, 'image')) + '" alt="' + esc(label) + '" loading="lazy">';
    }
    return '<div class="media-tile' + (single ? ' wide' : '') + '">' +
      '<div class="media-frame">' + frame +
      '<span class="media-kind">' + icon(kindIcon) + esc(label) + '</span></div>' +
      '<div class="media-foot"><span class="media-name">' + esc(label + ' ' + (item.index || index + 1)) + '</span>' +
      '<button class="media-save" type="button" data-save-index="' + index + '">' + icon('save') + '保存</button></div>' +
      '</div>';
  }

  function directUrlFor(result) {
    if (!result) return '';
    var items = result.items || [];
    if (items.length === 1) return mediaUrl(items[0].url || items[0].cover || '');
    return mediaUrl(result.direct || '');
  }

  var playbackErrorNotified = false;

  function notifyPlaybackError(src) {
    try { console.warn('media error', src); } catch (err) {}
    if (playbackErrorNotified) return false;
    playbackErrorNotified = true;
    toast('内容加载失败，请检查网络后重试');
    setTimeout(function () { playbackErrorNotified = false; }, 4000);
    return true;
  }

  // 代理失败时退回直连（CDN 若接受当前 Referer 就能直接播），只重试一次。
  function rawFromProxy(src) {
    var match = String(src || '').match(/[?&]url=([^&]+)/);
    if (!match) return '';
    try { return decodeURIComponent(match[1]); } catch (err) { return ''; }
  }

  function bindInlineVideoPlayers(root) {
    if (!root) return;
    $$('.media-video', root).forEach(function (video) {
      if (video.dataset.bound === '1') return;
      video.dataset.bound = '1';
      var tile = video.closest('.media-tile');
      var play = tile && tile.querySelector('.media-play');
      function sync() {
        var playing = !video.paused && !video.ended;
        if (tile) tile.classList.toggle('is-playing', playing);
        if (play) play.classList.toggle('is-playing', playing);
      }
      video.addEventListener('play', sync);
      video.addEventListener('pause', sync);
      video.addEventListener('ended', sync);
      video.addEventListener('error', function () {
        var direct = rawFromProxy(video.getAttribute('src'));
        if (direct && video.dataset.directRetry !== '1') {
          video.dataset.directRetry = '1';
          video.src = direct;
          return;
        }
        if (notifyPlaybackError(video.src)) sync();
      });
      function toggle(event) {
        if (event) event.stopPropagation();
        if (video.paused) {
          try { video.currentTime = 0; } catch (err) {}
          var p = video.play();
          if (p && p.catch) p.catch(function () {});
        } else {
          video.pause();
        }
      }
      video.addEventListener('click', toggle);
      if (play) play.addEventListener('click', toggle);
      sync();
    });
  }

  // ---------------- background music ----------------

  var musicPlayer = { el: null, card: null, refresh: null };

  var MUSIC_ICONS = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>'
  };

  function musicIcon(name) {
    return MUSIC_ICONS[name] || MUSIC_ICONS.play;
  }

  function formatClock(seconds) {
    var value = Number(seconds);
    if (!isFinite(value) || value < 0) value = 0;
    var total = Math.floor(value);
    var minutes = Math.floor(total / 60);
    var rest = total % 60;
    return (minutes < 10 ? '0' : '') + minutes + ':' + (rest < 10 ? '0' : '') + rest;
  }

  function musicAudio() {
    if (!musicPlayer.el) {
      var el = document.createElement('audio');
      el.preload = 'none';
      el.setAttribute('playsinline', '');
      musicPlayer.el = el;
    }
    return musicPlayer.el;
  }


  function musicListHtml(musics) {
    var result = state.currentResult;
    var cards = musics.map(function (item) {
      var index = result && result.items ? result.items.indexOf(item) : 0;
      var cover = icon('music') + (item.cover
        ? '<img src="' + esc(playbackUrl(item.cover, 'image')) + '" alt="" loading="lazy" onerror="this.remove()">'
        : '');
      var meta = (item.artist ? esc(item.artist) + ' · ' : '') + '00:00 / 00:00';
      return '<div class="music-card" data-music-index="' + index + '">' +
        '<div class="music-head">' +
        '<span class="music-cover">' + cover + '</span>' +
        '<div class="music-info">' +
        '<p class="music-title">' + esc(item.title || '背景音乐') + '</p>' +
        '<p class="music-meta">' + meta + '</p>' +
        '</div>' +
        '<button class="music-toggle" type="button" data-music-toggle="' + index + '" aria-label="播放背景音乐">' + musicIcon('play') + '</button>' +
        '<button class="music-download" type="button" data-music-save="' + index + '" aria-label="下载背景音乐">' + icon('download') + '</button>' +
        '</div>' +
        '<div class="music-progress" data-music-seek="' + index + '"><i></i></div>' +
        '</div>';
    }).join('');
    return '<div class="music-list"><p class="music-list-title">背景音乐</p>' + cards + '</div>';
  }

  function bindMusicPlayers(root) {
    if (!root) return;
    var audio = musicAudio();
    function refreshActive() {
      if (musicPlayer.refresh) musicPlayer.refresh();
    }
    if (audio.dataset.musicBound !== '1') {
      audio.dataset.musicBound = '1';
      ['timeupdate', 'loadedmetadata', 'durationchange', 'play', 'pause', 'ended'].forEach(function (name) {
        audio.addEventListener(name, refreshActive);
      });
      audio.addEventListener('error', function () {
        var direct = rawFromProxy(audio.getAttribute('src'));
        if (direct && audio.dataset.directRetry !== '1') {
          audio.dataset.directRetry = '1';
          audio.src = direct;
          var retry = audio.play();
          if (retry && retry.catch) retry.catch(function () {});
          return;
        }
        notifyPlaybackError(audio.src);
        refreshActive();
      });
    }
    $$('.music-card', root).forEach(function (card) {
      if (card.dataset.bound === '1') return;
      card.dataset.bound = '1';
      var index = Number(card.getAttribute('data-music-index'));
      var item = state.currentResult && state.currentResult.items ? state.currentResult.items[index] : null;
      if (!item) return;
      var toggle = $('[data-music-toggle]', card);
      var download = $('[data-music-save]', card);
      var meta = $('.music-meta', card);
      var fill = $('.music-progress i', card);
      var seek = $('[data-music-seek]', card);
      var prefix = item.artist ? item.artist + ' · ' : '';

      function render() {
        var active = musicPlayer.card === card;
        var playing = active && !audio.paused && !audio.ended;
        if (toggle) toggle.innerHTML = musicIcon(playing ? 'pause' : 'play');
        card.classList.toggle('is-playing', playing);
        if (meta) meta.textContent = prefix + formatClock(active ? audio.currentTime : 0) + ' / ' + formatClock(active ? audio.duration : 0);
        if (fill) {
          var percent = active && audio.duration ? (audio.currentTime / audio.duration) * 100 : 0;
          fill.style.width = Math.min(100, Math.max(0, percent)) + '%';
        }
      }
      function togglePlay(event) {
        if (event) event.stopPropagation();
        if (musicPlayer.card === card && !audio.paused) {
          audio.pause();
          return;
        }
        if (musicPlayer.card !== card) {
          musicPlayer.card = card;
          musicPlayer.refresh = render;
          audio.dataset.directRetry = '';
          audio.src = playbackUrl(item.url, 'audio');
        }
        var played = audio.play();
        if (played && played.catch) {
          played.catch(function () { toast('音频加载失败，请稍后重试'); });
        }
        render();
      }
      if (toggle) toggle.addEventListener('click', togglePlay);
      card.addEventListener('click', function (event) {
        if (event.target.closest('.music-download') || event.target.closest('.music-progress')) return;
        togglePlay(event);
      });
      if (seek) {
        var dragging = false;
        function seekAt(clientX) {
          if (musicPlayer.card !== card || !audio.duration) return;
          var rect = seek.getBoundingClientRect();
          if (!rect.width) return;
          var ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
          audio.currentTime = ratio * audio.duration;
          render();
        }
        function endSeek() {
          dragging = false;
          seek.classList.remove('is-seeking');
          card.classList.remove('is-seeking');
        }
        seek.addEventListener('pointerdown', function (event) {
          if (musicPlayer.card !== card || !audio.duration) return;
          dragging = true;
          seek.classList.add('is-seeking');
          card.classList.add('is-seeking');
          try { seek.setPointerCapture(event.pointerId); } catch (error) { }
          seekAt(event.clientX);
          event.preventDefault();
        });
        seek.addEventListener('pointermove', function (event) {
          if (!dragging) return;
          seekAt(event.clientX);
          event.preventDefault();
        });
        seek.addEventListener('pointerup', endSeek);
        seek.addEventListener('pointercancel', endSeek);
        seek.addEventListener('lostpointercapture', endSeek);
      }
      if (download) {
        download.addEventListener('click', function (event) {
          event.stopPropagation();
          if (download.disabled) return;
          download.disabled = true;
          download.innerHTML = icon('refresh', 'spin');
          saveItem(item, null, true).then(function (saved) {
            toast(saved && saved.path ? '已保存到 ' + saved.path : '音频已保存到本地');
          }).catch(function (error) {
            toast(error.message || '保存失败');
          }).then(function () {
            download.disabled = false;
            download.innerHTML = icon('download');
          });
        });
      }
      render();
    });
  }

  function showResultSkeleton(count) {
    var total = Math.max(1, Math.min(12, Number(count) || 4));
    var tiles = '';
    for (var i = 0; i < total; i += 1) {
      tiles += '<div class="result-skeleton-tile"><div class="result-skeleton-frame"><span class="result-skeleton-sweep"></span></div>' +
        '<div class="result-skeleton-foot"><span></span><span></span></div></div>';
    }
    dom.resultArea.innerHTML = '<div class="result-card result-skeleton" aria-busy="true" aria-label="正在加载解析结果">' +
      '<div class="result-head">' + icon('check') + '正在加载解析结果</div>' +
      '<div class="media-grid' + (Number(state.data.settings.resultColumns) === 1 ? ' is-single' : '') + '">' + tiles + '</div></div>';
    clearTimeout(state.skeletonSlowTimer);
    state.skeletonSlowTimer = setTimeout(function () {
      var node = document.querySelector('.result-skeleton');
      if (node) node.classList.add('is-slow');
    }, 4000);
    setTimeout(function () {
      if (dom.resultArea && dom.resultArea.querySelector('.result-skeleton')) {
        dom.resultArea.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 30);
  }

  function hideResultSkeleton() {
    clearTimeout(state.skeletonSlowTimer);
    var node = document.querySelector('.result-skeleton');
    if (node) node.remove();
  }

  function preloadResultMedia(items) {
    var jobs = [];
    (items || []).forEach(function (item) {
      var src = item.kind === 'video' || item.kind === 'live' ? (item.cover || '') : (item.url || '');
      if (!src) return;
      jobs.push(new Promise(function (resolve) {
        var img = new Image();
        img.onload = img.onerror = function () { resolve(); };
        img.src = playbackUrl(src, 'image');
      }));
    });
    return Promise.race([
      Promise.all(jobs),
      new Promise(function (resolve) { setTimeout(resolve, 2200); })
    ]);
  }

  function renderResult(result) {
    state.currentResult = result;
    var items = result.items || [];
    var columns = Number(state.data.settings.resultColumns) === 1 ? 1 : 2;
    var mediaItems = items.filter(function (item) { return item.kind !== 'music'; });
    var musicItems = items.filter(function (item) { return item.kind === 'music'; });
    var single = mediaItems.length === 1 || columns === 1;
    var tiles = mediaItems.map(function (item) {
      return mediaTileHtml(item, items.indexOf(item), single);
    }).join('');
    var copyUrl = directUrlFor(result);
    var copyDisabled = !copyUrl;
    dom.resultArea.innerHTML = '<div class="result-card' + (state.data.settings.floatingTitle ? '' : '') + '">' +
      '<div class="result-head">' + icon('check') + '解析成功</div>' +
      '<h3 class="result-title">' + esc(result.title) + '</h3>' +
      '<p class="result-meta">共' + items.length + '项结果</p>' +
      (tiles ? '<div class="media-grid' + (columns === 1 ? ' is-single' : '') + '">' + tiles + '</div>' : '') +
      (musicItems.length ? musicListHtml(musicItems) : '') +
      '<div class="save-progress" id="saveProgress" hidden><div id="saveProgressList"></div></div>' +
      '<div class="result-actions">' +
      '<button class="button" id="copyDirectBtn" type="button"' + (copyDisabled ? ' disabled' : '') + '>' + icon('copy') + '复制直链</button>' +
      '<button class="button" id="allContentBtn" type="button">' + icon('list') + '全部内容</button>' +
      '</div></div>';
    dom.resultArea.classList.add('visible');
    bindInlineVideoPlayers(dom.resultArea);
    bindMusicPlayers(dom.resultArea);
    renderSaveJobs();
    if (!state.data.settings.copyLink) {
      var copyButton = $('#copyDirectBtn', dom.resultArea);
      if (copyButton) copyButton.style.display = 'none';
    }
    $$('[data-save-index]', dom.resultArea).forEach(function (button) {
      button.addEventListener('click', function () {
        var index = Number(button.dataset.saveIndex);
        var item = state.currentResult && state.currentResult.items[index];
        if (item) saveItem(item, button);
      });
    });
    var copy = $('#copyDirectBtn', dom.resultArea);
    if (copy) {
      copy.addEventListener('click', function () {
        var urlToCopy = directUrlFor(state.currentResult);
        if (!urlToCopy) {
          toast('多图或多实况时没有单一内容直链');
          return;
        }
        copyText(urlToCopy);
      });
    }
    var all = $('#allContentBtn', dom.resultArea);
    if (all) all.addEventListener('click', openContentSheet);
    setTimeout(function () {
      if (dom.resultArea && dom.resultArea.classList.contains('visible')) {
        dom.resultArea.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 120);
    renderAlerts();
  }

  function retryParse(button) {
    if (state.busy) return;
    var inputUrl = extractUrl(dom.linkInput.value.trim());
    var url = inputUrl || state.lastFailedUrl || '';
    if (!url) {
      toast('请先粘贴链接');
      return;
    }
    if (!inputUrl) setFieldValue(url);
    if (button) {
      button.disabled = true;
      button.classList.add('is-busy');
    }
    state.lastFailedUrl = '';
    Promise.resolve(parseCurrent({ skipHomeSearch: true, skipCache: true })).then(function () {
      if (button && button.isConnected && !state.busy) {
        button.disabled = false;
        button.classList.remove('is-busy');
      }
    });
  }

  function showParseError(message, url) {
    state.currentResult = null;
    if (url) state.lastFailedUrl = url;
    dom.resultArea.innerHTML = '<div class="result-card">' +
      '<div class="result-head" style="color:var(--red)">' + icon('info') + '解析失败</div>' +
      '<p class="result-title">' + esc(message || '请稍后重试') + '</p>' +
      '<p class="result-meta">请检查链接是否有效，或稍后重新解析</p>' +
      '<div class="result-actions">' +
      '<button class="button" id="retryParseBtn" type="button">' + icon('refresh') + '重新尝试</button>' +
      '</div>' +
      '</div>';
    dom.resultArea.classList.add('visible');
    var retryButton = $('#retryParseBtn', dom.resultArea);
    if (retryButton) {
      retryButton.addEventListener('click', function () { retryParse(retryButton); });
    }
    renderAlerts();
  }

  // ---------------- modals ----------------

  // 抽屉 / 弹窗打开时把底部标签栏让开：底栏的 z-index 是 9999，会盖住抽屉最后几行，
  // 透明的 .tab-hit-shield（9998）还会把抽屉底部的点击吞掉，所以打开时统一把这两层收起来。
  var overlayDepth = 0;
  function overlayShieldPush() {
    overlayDepth += 1;
    document.body.classList.add('overlay-open');
  }
  function overlayShieldPop() {
    overlayDepth = Math.max(0, overlayDepth - 1);
    if (!overlayDepth) document.body.classList.remove('overlay-open');
  }

  function createModal(options) {
    var opts = options || {};
    var stopSubtitle = null;
    var layer = document.createElement('div');
    layer.className = 'modal-layer';
    var scrim = document.createElement('div');
    scrim.className = 'modal-scrim';
    var box = document.createElement('div');
    box.className = 'modal' + (opts.wide ? ' wide' : '') + (opts.className ? ' ' + opts.className : '');
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');

    var head = document.createElement('div');
    head.className = 'modal-head';
    if (opts.title) {
      var title = document.createElement('h2');
      title.className = 'modal-title';
      title.textContent = opts.title;
      head.appendChild(title);
    }
    if (opts.subtitle) {
      var sub = document.createElement('p');
      sub.className = 'modal-sub';
      if (opts.typewriterSubtitle) {
        sub.innerHTML = '<span class="type-text"></span><span class="type-cursor" aria-hidden="true"></span>';
        stopSubtitle = startLoopTypewriter(sub.querySelector('.type-text'), opts.subtitle);
      } else {
        sub.textContent = opts.subtitle;
      }
      head.appendChild(sub);
    }
    if (opts.dismissible !== false) {
      var closeButton = document.createElement('button');
      closeButton.type = 'button';
      closeButton.className = 'modal-close';
      closeButton.setAttribute('aria-label', '关闭');
      closeButton.innerHTML = icon('close');
      closeButton.addEventListener('click', function () { close(); });
      head.appendChild(closeButton);
    }

    var body = document.createElement('div');
    body.className = 'modal-body';
    if (typeof opts.body === 'string') body.innerHTML = opts.body;
    else if (opts.body) body.appendChild(opts.body);

    box.appendChild(head);
    box.appendChild(body);

    var footer = null;
    if (opts.footer) {
      footer = document.createElement('div');
      footer.className = 'modal-foot';
      if (typeof opts.footer === 'string') footer.innerHTML = opts.footer;
      else footer.appendChild(opts.footer);
      box.appendChild(footer);
    }

    var resolveClosed;
    var closed = new Promise(function (resolve) { resolveClosed = resolve; });
    var isClosed = false;
    function close() {
      if (isClosed) return;
      isClosed = true;
      overlayShieldPop();
      if (stopSubtitle) {
        stopSubtitle();
        stopSubtitle = null;
      }
      layer.remove();
      if (typeof opts.onClose === 'function') opts.onClose();
      resolveClosed(true);
    }
    layer.__close = close;
    layer.__dismissible = opts.dismissible !== false;
    scrim.addEventListener('click', function () {
      if (opts.dismissible !== false) close();
    });
    layer.appendChild(scrim);
    layer.appendChild(box);
    dom.modalRoot.appendChild(layer);
    overlayShieldPush();
    return { layer: layer, box: box, body: body, footer: footer, close: close, closed: closed };
  }

  function dialogConfirm(options) {
    return new Promise(function (resolve) {
      var settled = false;
      function finish(value) {
        if (settled) return;
        settled = true;
        resolve(value);
      }
      var footer = document.createElement('div');
      footer.style.display = 'flex';
      footer.style.gap = '8px';
      footer.style.width = '100%';
      var cancel = document.createElement('button');
      cancel.type = 'button';
      cancel.className = 'button';
      cancel.textContent = options.cancelText || '取消';
      var confirm = document.createElement('button');
      confirm.type = 'button';
      confirm.className = 'button ' + (options.danger ? 'danger' : 'primary');
      confirm.textContent = options.confirmText || '确定';
      footer.appendChild(cancel);
      footer.appendChild(confirm);
      var modal = createModal({
        title: options.title,
        subtitle: options.subtitle,
        body: '<p class="modal-text">' + esc(options.message || '') + '</p>',
        footer: footer,
        dismissible: options.dismissible !== false,
        onClose: function () { finish(false); }
      });
      cancel.addEventListener('click', function () {
        finish(false);
        modal.close();
      });
      confirm.addEventListener('click', function () {
        finish(true);
        modal.close();
      });
    });
  }

  function dialogAlert(title, message, buttonText) {
    return new Promise(function (resolve) {
      var footer = document.createElement('div');
      footer.style.width = '100%';
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'button primary';
      button.textContent = buttonText || '知道了';
      footer.appendChild(button);
      var modal = createModal({
        title: title,
        body: '<p class="modal-text">' + esc(message || '') + '</p>',
        footer: footer,
        onClose: function () { resolve(true); }
      });
      button.addEventListener('click', function () { modal.close(); resolve(true); });
    });
  }

  // ---------------- sheets ----------------

  function openSheet(options) {
    var opts = options || {};
    var sheetGen = (dom.sheetRoot.__gen || 0) + 1;
    dom.sheetRoot.__gen = sheetGen;
    if (dom.sheetRoot.classList.contains('open') && typeof dom.sheetRoot.__close === 'function') {
      dom.sheetRoot.__close(true);
    }
    dom.sheetRoot.innerHTML = '';
    var scrim = document.createElement('div');
    scrim.className = 'sheet-scrim';
    var sheet = document.createElement('div');
    sheet.className = 'sheet' + (opts.className ? ' ' + opts.className : '');
    var handle = document.createElement('div');
    handle.className = 'sheet-handle';
    handle.innerHTML = '<span></span>';
    var head = document.createElement('div');
    head.className = 'sheet-head';
    head.innerHTML = '<div><h2 class="sheet-title">' + esc(opts.title || '') + (opts.titleSuffix ? '<span class="sheet-title-meta">' + esc(opts.titleSuffix) + '</span>' : '') + '</h2>' +
      (opts.subtitle ? '<p class="sheet-sub">' + esc(opts.subtitle) + '</p>' : '') + '</div>' +
      '<button class="sheet-close" type="button" aria-label="关闭">' + icon('close') + '</button>';
    var body = document.createElement('div');
    body.className = 'sheet-body';
    var sheetContent = typeof opts.body === 'function' ? opts.body() : opts.body;
    if (typeof sheetContent === 'string') body.innerHTML = sheetContent;
    else if (sheetContent) body.appendChild(sheetContent);
    sheet.appendChild(handle);
    sheet.appendChild(head);
    sheet.appendChild(body);
    var footEl = null;
    if (opts.footer) {
      var foot = document.createElement('div');
      foot.className = 'sheet-footer';
      if (typeof opts.footer === 'string') foot.innerHTML = opts.footer;
      else foot.appendChild(opts.footer);
      sheet.appendChild(foot);
      footEl = foot;
    }
    if (opts.overlay) sheet.appendChild(opts.overlay);
    dom.sheetRoot.appendChild(scrim);
    dom.sheetRoot.appendChild(sheet);
    dom.sheetRoot.classList.add('open');
    scrim.classList.add('show');

    // 默认展开高度：先量一次内容自然高度，能完整放下就整张铺开；放不下才锁到 maxRatio（默认 92vh）并允许滚动
    var startFull = opts.full === true;
    var halfRatio = typeof opts.halfHeight === 'number' ? opts.halfHeight : 0.56;
    var capRatio = typeof opts.maxRatio === 'number' ? opts.maxRatio : 0.92;
    var capHeight = Math.round(window.innerHeight * capRatio);
    var needHeight = 0;
    sheet.style.height = 'auto';
    try { needHeight = sheet.getBoundingClientRect().height; } catch (error) { needHeight = 0; }
    if (needHeight > 0) {
      sheet.style.height = Math.min(needHeight, capHeight) + 'px';
      if (!startFull && !opts.halfFirst && needHeight <= capHeight) startFull = true;
    }
    var height = sheet.getBoundingClientRect().height || capHeight;
    var visible = Math.min(window.innerHeight * halfRatio, height);
    var halfOffset = Math.max(0, height - visible);
    var offset = height;
    var dragging = false;
    var startY = 0;
    var startOffset = 0;
    var lastY = 0;
    var lastTime = 0;
    var velocity = 0;
    var closed = false;
    var upSwipes = 0;
    var bodyDrag = null;
    var userMoved = false;
    var fitObserver = null;
    var fitTimer = 0;

    function setOffset(value, transition) {
      offset = clamp(value, 0, height);
      sheet.style.transition = transition ? 'transform 0.3s cubic-bezier(0.22, 0.9, 0.24, 1)' : 'none';
      sheet.style.transform = 'translate(-50%, ' + offset + 'px)';
      sheet.classList.toggle('at-half', offset > 1);
    }

    function close(immediate) {
      if (closed) return;
      closed = true;
      overlayShieldPop();
      if (fitObserver) { try { fitObserver.disconnect(); } catch (error) { } fitObserver = null; }
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointermove', onBodyMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointerup', onBodyUp);
      window.removeEventListener('pointercancel', onUp);
      window.removeEventListener('pointercancel', onBodyUp);
      if (immediate) {
        dom.sheetRoot.classList.remove('open');
        dom.sheetRoot.innerHTML = '';
      } else {
        setOffset(height, true);
        scrim.classList.remove('show');
        setTimeout(function () {
          if (sheetGen !== dom.sheetRoot.__gen) return;
          if (!dom.sheetRoot.classList.contains('open')) return;
          dom.sheetRoot.classList.remove('open');
          dom.sheetRoot.innerHTML = '';
        }, 280);
      }
      if (typeof opts.onClose === 'function') opts.onClose();
    }

    dom.sheetRoot.__close = close;
    $('.sheet-close', head).addEventListener('click', function () { close(false); });
    scrim.addEventListener('click', function () { close(false); });

    function onDown(event) {
      if (event.target.closest('button')) return;
      dragging = true;
      userMoved = true;
      startY = event.clientY;
      lastY = event.clientY;
      lastTime = performance.now();
      startOffset = offset;
      velocity = 0;
      sheet.classList.add('dragging');
      sheet.style.transition = 'none';
      event.preventDefault();
    }

    function onMove(event) {
      if (!dragging) return;
      var y = event.clientY;
      var dt = Math.max(1, performance.now() - lastTime);
      velocity = (y - lastY) / dt;
      lastY = y;
      lastTime = performance.now();
      setOffset(startOffset + (y - startY), false);
      event.preventDefault();
    }

    function onUp() {
      if (!dragging) return;
      dragging = false;
      sheet.classList.remove('dragging');
      var delta = offset - startOffset;
      var upward = delta < -8;
      if (upward && startOffset >= halfOffset - 4) {
        upSwipes += 1;
      } else if (delta > 8) {
        upSwipes = 0;
      }
      if (upSwipes >= 2) {
        upSwipes = 0;
        setOffset(0, true);
        return;
      }
      if (offset > halfOffset + visible * 0.5 || (velocity > 0.9 && offset > halfOffset)) {
        close(false);
      } else if (offset < halfOffset * 0.55 || (velocity < -0.9 && delta < -60)) {
        setOffset(0, true);
        upSwipes = 0;
      } else {
        setOffset(halfOffset, true);
      }
    }

    function onBodyDown(event) {
      if (event.target.closest('button, input, textarea, select, a, .switch, .checkbox')) return;
      if (offset <= 1) return;
      bodyDrag = { x: event.clientX, y: event.clientY };
    }

    function onBodyMove(event) {
      if (!bodyDrag || dragging || offset <= 1) return;
      var dy = event.clientY - bodyDrag.y;
      var dx = event.clientX - bodyDrag.x;
      if (dy >= -8 || Math.abs(dy) <= Math.abs(dx)) return;
      userMoved = true;
      var originY = bodyDrag.y;
      bodyDrag = null;
      dragging = true;
      startY = originY;
      lastY = originY;
      lastTime = performance.now();
      startOffset = offset;
      velocity = 0;
      sheet.classList.add('dragging');
      sheet.style.transition = 'none';
      event.preventDefault();
      onMove(event);
    }

    function onBodyUp() {
      bodyDrag = null;
    }

    handle.addEventListener('pointerdown', onDown);
    body.addEventListener('pointerdown', onBodyDown);
    head.addEventListener('pointerdown', function (event) {
      if (event.target.closest('button')) return;
      onDown(event);
    });
    window.addEventListener('pointermove', onMove, { passive: false });
    window.addEventListener('pointermove', onBodyMove, { passive: false });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointerup', onBodyUp);
    window.addEventListener('pointercancel', onUp);
    window.addEventListener('pointercancel', onBodyUp);

    sheet.style.transition = 'none';
    sheet.style.transform = 'translate(-50%, 100%)';
    requestAnimationFrame(function () {
      setOffset(startFull ? 0 : halfOffset, true);
    });

    // 异步内容（搜索结果等）渲染完之后再量一次，避免抽屉一直停在初始的矮高度
    function relayout() {
      var prevHeight = height;
      var prevHalf = halfOffset;
      var atHalf = Math.abs(offset - prevHalf) <= 2;
      var atTop = offset <= 1;
      var cap = Math.round(window.innerHeight * capRatio);
      sheet.style.height = 'auto';
      var need = 0;
      try { need = sheet.getBoundingClientRect().height; } catch (error) { need = 0; }
      if (need > 0) {
        height = Math.min(need, cap);
        sheet.style.height = height + 'px';
      }
      var vis = Math.min(window.innerHeight * halfRatio, height);
      halfOffset = Math.max(0, height - vis);
      var target;
      if (!userMoved && !startFull) target = halfOffset;
      else if (atHalf && !atTop) target = halfOffset;
      else if (atTop || offset >= prevHeight - 1) target = 0;
      else target = Math.min(offset, height);
      setOffset(target, false);
    }

    // 抽屉里出现 / 收起可隐藏控件（例如播放页歌词设置换模式、EQ 开关）时内容高度会变，
    // 只在打开瞬间量一次就会出现「下方空一大块」或「内容被切掉」，这里统一重量。
    function scheduleFit() {
      if (closed) return;
      clearTimeout(fitTimer);
      fitTimer = setTimeout(function () {
        fitTimer = 0;
        if (closed || dragging) return;
        relayout();
      }, 120);
    }

    if (window.MutationObserver) {
      try {
        fitObserver = new MutationObserver(scheduleFit);
        fitObserver.observe(body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style', 'hidden'] });
        // 底栏出现 / 收起会改变抽屉底部的留白，也要重量一次
        fitObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });
      } catch (error) { fitObserver = null; }
    }

    overlayShieldPush();
    return { sheet: sheet, body: body, close: close, relayout: relayout, fit: relayout, height: height, halfOffset: halfOffset };
  }

  // ---------------- music player ----------------

  var MUSIC_LIMIT = 40;
  var MUSIC_LYRICS_LIMIT = 24000;

  // 播放列表总量闸：#12 三处 push 统一走这里，避免第 41 首在重启后被 normalizeData 的 slice(-40) 静默丢掉。
  function playlistRoom() {
    return Math.max(0, MUSIC_LIMIT - playlistEntries().length);
  }

  function playlistFullToast() {
    toast('播放列表最多 ' + MUSIC_LIMIT + ' 首，请先删除一些');
  }

  // #13 新歌 seq 取该歌单现存最大 seq + 1；删歌后不会和现存行号撞号。
  function musicNextSeq(listId) {
    var max = 0;
    playlistEntries().forEach(function (item) {
      if (!item || String(item.listId || '') !== String(listId)) return;
      var seq = Number(item.seq) || 0;
      if (seq > max) max = seq;
    });
    return max + 1;
  }

  var MUSIC_SOURCE_LABEL = { local: '本地', url: '直链' };

  var musicState = {
    trackId: '',
    prepared: false,
    playing: false,
    completed: false,
    position: 0,
    duration: 0,
    loading: false,
    error: ''
  };

  var musicView = { page: null, playlist: null, timer: 0, seeking: false, seekMs: 0, lyricKey: '', iconKey: '' };

  function playlistEntries() {
    if (!Array.isArray(state.data.playlist)) state.data.playlist = [];
    var list = state.data.playlist;
    var max = {};
    list.forEach(function (entry) {
      if (!entry) return;
      var listId = String(entry.listId || '');
      var seq = Number(entry.seq);
      if (isFinite(seq) && seq > (max[listId] || 0)) max[listId] = seq;
    });
    var changed = false;
    list.forEach(function (entry) {
      if (!entry) return;
      var listId = String(entry.listId || '');
      var seq = Number(entry.seq);
      if (!isFinite(seq) || seq < 1) {
        max[listId] = (max[listId] || 0) + 1;
        entry.seq = max[listId];
        changed = true;
      }
    });
    if (changed) persist();
    return list;
  }

  function musicSettings() {
    if (!isObject(state.data.music)) state.data.music = { currentId: '', volume: 70 };
    if (typeof state.data.music.currentId !== 'string') state.data.music.currentId = '';
    var volume = Number(state.data.music.volume);
    state.data.music.volume = isFinite(volume) ? clamp(Math.round(volume), 0, 100) : 70;
    if (typeof state.data.music.spectrumStyle !== 'string') state.data.music.spectrumStyle = 'wave';
    return state.data.music;
  }

  var MUSIC_QUALITY_OPTIONS = [
    { key: 'auto', label: '自动', hint: '' },
    { key: 'master', label: '母带', hint: '24bit 以上母带品质' },
    { key: 'flac', label: '无损', hint: 'FLAC 无损' },
    { key: '320k', label: '高品', hint: '320kbps 高品' },
    { key: '128k', label: '标准', hint: '128kbps 省流' }
  ];

  var MUSIC_EFFECT_PRESETS = [
    { key: 'off', label: '无', hint: '不做任何频段调整', bands: null },
    { key: 'pop', label: '流行', hint: '人声清晰，低频柔和', bands: [3, 4, 3, 2, 1, 1, 0, 1, 2, 2] },
    { key: 'rock', label: '摇滚', hint: '两端抬起，鼓点更硬', bands: [4, 5, 3, 1, 0, 0, 2, 3, 3, 2] },
    { key: 'bass', label: '重低音', hint: '加强低频，适合电子与说唱', bands: [6, 5, 4, 2, 0, -1, -2, 0, 1, 1] },
    { key: 'vocal', label: '人声', hint: '中频靠前，适合播客与清唱', bands: [0, 1, 2, 1, 2, 3, 3, 2, 1, 0] },
    { key: 'custom', label: '自定义', hint: '自己调 10 段均衡并保存', bands: null }
  ];

  var MUSIC_EQ_FREQS = ['31', '62', '125', '250', '500', '1k', '2k', '4k', '8k', '16k'];
  var MUSIC_EQ_COUNT = MUSIC_EQ_FREQS.length;

  function musicQualityOption(key) {
    var found = MUSIC_QUALITY_OPTIONS.filter(function (item) { return item.key === key; })[0];
    return found || MUSIC_QUALITY_OPTIONS[0];
  }

  function musicEffectOption(key) {
    var found = MUSIC_EFFECT_PRESETS.filter(function (item) { return item.key === key; })[0];
    return found || MUSIC_EFFECT_PRESETS[0];
  }

  function musicEqZero() {
    var out = [];
    for (var i = 0; i < MUSIC_EQ_COUNT; i += 1) out.push(0);
    return out;
  }

  function musicEqResample(list) {
    var out = [];
    var count = list.length;
    for (var i = 0; i < MUSIC_EQ_COUNT; i += 1) {
      if (count === 0) { out.push(0); continue; }
      var pos = MUSIC_EQ_COUNT > 1 ? (i / (MUSIC_EQ_COUNT - 1)) * (count - 1) : 0;
      var low = Math.min(count - 1, Math.floor(pos));
      var high = Math.min(count - 1, low + 1);
      var ratio = pos - low;
      var value = Number(list[low]) || 0;
      if (high !== low) value = value * (1 - ratio) + (Number(list[high]) || 0) * ratio;
      out.push(clamp(Math.round(value), -10, 10));
    }
    return out;
  }

  function musicEqBands() {
    var list = state.data.settings.eqBands;
    if (!Array.isArray(list) || !list.length) {
      list = musicEqZero();
      state.data.settings.eqBands = list;
    } else if (list.length !== MUSIC_EQ_COUNT) {
      list = musicEqResample(list);
      state.data.settings.eqBands = list;
    }
    return list;
  }

  function musicEqSigned(value) {
    return (value > 0 ? '+' : '') + value;
  }

  // 面板高度百分比：+10dB 在最上、-10dB 在最下，两端各留 8% 给圆点
  function musicEqPercent(value) {
    var ratio = (10 - clamp(Number(value) || 0, -10, 10)) / 20;
    return 8 + ratio * 84;
  }

  function musicEffectBands() {
    var effect = String(state.data.settings.soundEffect || 'off');
    if (effect === 'off') return null;
    if (effect === 'custom') return musicEqBands().slice();
    var overrides = state.data.settings.eqOverrides;
    if (overrides && Array.isArray(overrides[effect]) && overrides[effect].length === MUSIC_EQ_COUNT) {
      return overrides[effect].slice();
    }
    var option = musicEffectOption(effect);
    return option.bands ? option.bands.slice() : null;
  }

  // 把当前的音效（预设或自定义）交给原生 Equalizer，播放器每次 prepare 完都会重新挂上
  var musicEqSynced = '';
  function musicEqSync() {
    var bands = musicEffectBands();
    var payload = JSON.stringify({ enabled: !!bands, bands: bands || musicEqZero() });
    // 每 500ms 的全局心跳都会调到这里；内容没变就别反复重设增益，避免原生每次重挂带来的爆音与日志洪水
    if (payload === musicEqSynced) return;
    musicEqSynced = payload;
    try {
      if (Native && typeof Native.musicEqualizer === 'function') {
        Native.musicEqualizer(payload);
      }
    } catch (error) { }
  }

  // 本地音频：按文件真实参数估音质（采样率 / 位深 / 码率 / 容器），未知才退回设置里的音质
  function musicLocalQualityFromInfo(info) {
    if (!info) return '';
    var sr = Number(info.sampleRate) || 0;
    var br = Number(info.bitrate) || 0;
    var bits = Number(info.bits) || 0;
    var mime = String(info.mime || '').toLowerCase();
    var lossless = /flac|alac|wav|aiff|ape|dsd|dsf|dff|tta/.test(mime);
    if (lossless && ((bits && bits >= 24) || sr >= 96000)) return '母带';
    if (lossless) return '无损';
    var deep = info.deep || null;
    if (deep) {
      var bandwidth = Number(deep.bandwidth) || 0;
      if (bandwidth >= 19500) return '高品';
      if (bandwidth > 0) return '标准';
    }
    if (br >= 256000) return '高品';
    if (br > 0) return '标准';
    return '';
  }

  // 导入时做一次真正的解码分析（30 秒 PCM：有效带宽 + 动态），结果并进 audioInfo.deep
  function musicDeepAnalyzeEntry(entry) {
    if (!entry || entry.online || !entry.path) return;
    var hasDeep = !!(entry.audioInfo && entry.audioInfo.deep);
    var hasEnvelope = !!(entry.audioInfo && entry.audioInfo.envelope);
    if (hasDeep && hasEnvelope) return;
    try {
      var withEnvelope = !hasEnvelope && !(entry.duration > 900000);
      var raw = nativeSync('musicAnalyzeFile', entry.path, JSON.stringify({ envelope: withEnvelope ? 1 : 0 }));
      var info = JSON.parse(String(raw || '{}'));
      if (!info || !info.ok) return;
      entry.audioInfo = entry.audioInfo || {};
      if (!hasDeep) entry.audioInfo.deep = info;
      if (!entry.audioInfo.sampleRate && info.sampleRate) entry.audioInfo.sampleRate = info.sampleRate;
      if (info.envelope && String(info.envelope).length <= 40000) {
        entry.audioInfo.envelope = String(info.envelope);
        entry.audioInfo.envelopeStepMs = Number(info.envelopeStepMs) || 50;
      }
    } catch (error) { }
  }

  // 本地音频只在第一次需要显示时读一次参数，结果挂在 entry 上并持久化
  function musicProbeLocalAudio(entry) {
    if (!entry || entry.online || entry.audioInfo) return;
    var path = String(entry.path || '');
    if (!path || !/^\//.test(path) && path.indexOf(':') < 0) return;
    try {
      var raw = nativeSync('musicProbeFile', path);
      var info = JSON.parse(String(raw || '{}'));
      if (info && info.ok) { entry.audioInfo = info; persistSoon(); }
    } catch (error) { }
  }

  function musicLocalQuality(entry) {
    if (!entry) return '';
    musicProbeLocalAudio(entry);
    var known = entry.audioInfo ? musicLocalQualityFromInfo(entry.audioInfo) : '';
    return known || musicQualityOption(state.data.settings.playQuality).label;
  }

  // 一首歌实际能拿到的音质：在线歌曲记在 entry.quality 上；本地音频按文件参数读，读不到才用设置
  function musicQualityLabel(entry) {
    if (!entry) return '';
    if (!entry.online) return musicLocalQuality(entry) + ' · 本地';
    var key = String(entry.quality || '');
    if (key) return musicQualityOption(key).label;
    return musicQualityOption(state.data.settings.playQuality).label;
  }

  function musicSourceLabel(entry) {
    if (!entry) return '';
    if (entry.online) return onlinePlatformLabel(entry.online.platform) || '在线';
    return MUSIC_SOURCE_LABEL[entry.source] || '本地';
  }

  // 播放页音效标签：没开音效时只显示「音效」，不显示具体音效名
  function musicEffectChipLabel() {
    var key = String(state.data.settings.soundEffect || 'off');
    return key === 'off' ? '音效' : musicEffectOption(key).label;
  }

  function musicTagChips(entry) {
    if (!entry) return '';
    return '<button class="mp-tag" type="button" data-mq>' + esc(musicQualityLabel(entry)) + '</button>' +
      '<button class="mp-tag" type="button" data-me>' + esc(musicEffectChipLabel()) + '</button>';  }

  function musicPreparedWait(timeout) {
    return new Promise(function (resolve) {
      var start = Date.now();
      (function tick() {
        if (musicState.prepared || musicState.error) { resolve(!!musicState.prepared); return; }
        if (Date.now() - start > timeout) { resolve(false); return; }
        setTimeout(tick, 120);
      })();
    });
  }

  // 换音质要重新解析并接着当前进度播，否则只能从头开始
  async function musicQualityReload(entry) {
    if (!entry || !entry.online) return;
    var position = musicState.position || 0;
    var resume = musicState.playing;
    var wanted = String(state.data.settings.playQuality || 'auto');
    entry.src = '';
    entry.quality = '';
    var url = await onlineResolveEntry(entry);
    if (!url) return;
    if (wanted !== 'auto' && entry.quality && musicQualityRank(entry.quality) < musicQualityRank(wanted)) {
      toast('播放来源只提供「' + musicQualityOption(entry.quality).label + '」，已按实际音质播放');
    }
    musicLoad(entry);
    var ready = await musicPreparedWait(9000);
    if (ready) {
      if (position > 300) musicSeekTo(position);
      if (!resume) musicToggle();
    }
  }

  function openMusicQualitySheet() {
    var entry = musicCurrent();
    var current = String(state.data.settings.playQuality || 'auto');
    var rows = MUSIC_QUALITY_OPTIONS.map(function (item) {
      var on = item.key === current;
      return '<button class="setting-row' + (on ? ' is-on' : '') + '" type="button" data-quality="' + item.key + '">' +
        '<span class="setting-copy"><strong>' + item.label + '</strong>' +
        (item.hint ? '<small>' + item.hint + '</small>' : '') + '</span>' +
        '<span class="setting-row-side">' + (on ? icon('check', 'icon-14') : '') + '</span></button>';
    }).join('');
    var sheet = openSheet({
      title: '音质',
      body: '<div class="settings-list flat">' + rows + '</div>'
    });
    sheet.body.addEventListener('click', function (event) {
      var button = event.target.closest('[data-quality]');
      if (!button) return;
      var next = button.getAttribute('data-quality');
      if (next === current) { sheet.close(); return; }
      state.data.settings.playQuality = next;
      if (entry && entry.online) entry.quality = '';
      persist();
      sheet.close();
      musicView.tagKey = '';
      if (musicView.refs && musicView.refs.tags) musicView.tagKey = '';
      musicUpdate();
      toast('音质已切换为「' + musicQualityOption(next).label + '」');
      var target = musicCurrent();
      if (target && target.online) musicQualityReload(target);
    });
  }

  function openMusicEffectSheet() {
    var current = String(state.data.settings.soundEffect || 'off');
    var rows = MUSIC_EFFECT_PRESETS.map(function (item) {
      var on = item.key === current;
      var editable = item.key !== 'off' && item.key !== 'custom';
      var row = '<button class="setting-row' + (on ? ' is-on' : '') + '" type="button" data-effect="' + item.key + '">' +
        '<span class="setting-copy"><strong>' + item.label + '</strong></span>' +
        '<span class="setting-row-side">' + (on ? icon('check', 'icon-14') : '') + '</span></button>';
      if (!editable) return row;
      return '<div class="effect-row">' + row +
        '<button class="effect-edit" type="button" data-effect-edit="' + item.key + '" aria-label="调整' + item.label + '均衡">' + icon('sliders', 'icon-18') + '</button></div>';
    }).join('');
    var sheet = openSheet({ title: '音效', className: 'effect-sheet', body: '<div class="settings-list flat">' + rows + '</div>' });
    sheet.body.addEventListener('click', function (event) {
      var editBtn = event.target.closest('[data-effect-edit]');
      if (editBtn) {
        var editKey = editBtn.getAttribute('data-effect-edit');
        sheet.close();
        openMusicEqSheet(editKey);
        return;
      }
      var button = event.target.closest('[data-effect]');
      if (!button) return;
      var next = button.getAttribute('data-effect');
      sheet.close();
      if (next === 'custom') { openMusicEqSheet('custom'); return; }
      state.data.settings.soundEffect = next;
      persist();
      musicEqSync();
      musicView.tagKey = '';
      musicUpdate();
      toast(next === 'off' ? '已关闭音效' : '音效已切换为「' + musicEffectOption(next).label + '」');
    });
  }

  // 编辑均衡：传 effectKey 时改那一条（自定义传 'custom'，不传则按当前音效）
  function openMusicEqSheet(effectKey) {
    var effect = String(effectKey || state.data.settings.soundEffect || 'custom');
    if (effect === 'off') effect = 'custom';
    var custom = effect === 'custom';
    var preset = custom ? null : musicEffectOption(effect);
    var presetBands = (custom ? musicEqZero() : (preset && preset.bands ? preset.bands : musicEqZero())).slice();
    var stored = custom ? musicEqBands().slice() : musicEffectBands();
    var bands = stored && stored.length === MUSIC_EQ_COUNT ? stored.slice() : presetBands.slice();
    var slots = MUSIC_EQ_FREQS.map(function (label, index) {
      return '<button class="eq-slot" type="button" role="slider" data-eq-band="' + index + '"' +
        ' aria-label="' + label + ' 赫兹" aria-valuemin="-10" aria-valuemax="10"' +
        ' aria-valuenow="' + (bands[index] || 0) + '">' +
        '<span class="eq-track" aria-hidden="true"></span>' +
        '<span class="eq-num" data-eq-value="' + index + '">' + musicEqSigned(bands[index] || 0) + '</span>' +
        '<span class="eq-knob" data-eq-knob="' + index + '"></span>' +
      '</button>';
    }).join('');
    var freqs = MUSIC_EQ_FREQS.map(function (label) {
      return '<span>' + label + '</span>';
    }).join('');
    var sheet = openSheet({
      title: custom ? '自定义均衡' : (preset.label + '均衡'),
      subtitle: '上下拖动调节 10 段增益，范围 -10 到 +10 dB',
      className: 'eq-sheet',
      full: true,
      body: '<div class="eq-panel">' +
        '<div class="eq-plot" data-eq-plot>' +
          '<svg class="eq-curve" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' +
            '<polyline data-eq-line points=""></polyline>' +
          '</svg>' +
          '<div class="eq-slots">' + slots + '</div>' +
        '</div>' +
        '<div class="eq-freqs" aria-hidden="true">' + freqs + '</div>' +
      '</div>',
      footer: '<div class="eq-actions">' +
        '<button class="button ghost" type="button" data-eq-reset>恢复默认</button>' +
        '<button class="button primary" type="button" data-eq-save>保存</button></div>'
    });
    var plot = sheet.body.querySelector('[data-eq-plot]');
    var line = sheet.body.querySelector('[data-eq-line]');

    function paint() {
      var points = bands.map(function (value, index) {
        return ((index + 0.5) / MUSIC_EQ_COUNT * 100).toFixed(2) + ',' + musicEqPercent(value).toFixed(2);
      }).join(' ');
      line.setAttribute('points', points);
      MUSIC_EQ_FREQS.forEach(function (label, index) {
        var slot = sheet.body.querySelector('[data-eq-band="' + index + '"]');
        if (!slot) return;
        var percent = musicEqPercent(bands[index]).toFixed(2) + '%';
        slot.setAttribute('aria-valuenow', bands[index]);
        slot.querySelector('[data-eq-knob]').style.top = percent;
        var num = slot.querySelector('[data-eq-value]');
        num.style.top = percent;
        num.textContent = musicEqSigned(bands[index]);
      });
    }

    function setValue(index, value) {
      bands[index] = clamp(Math.round(Number(value) || 0), -10, 10);
      paint();
    }

    function pointFromEvent(event) {
      var rect = plot.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var index = Math.floor(((event.clientX - rect.left) / rect.width) * MUSIC_EQ_COUNT);
      var ratio = (event.clientY - rect.top) / rect.height;
      setValue(clamp(index, 0, MUSIC_EQ_COUNT - 1), 10 - clamp(ratio, 0, 1) * 20);
    }

    var dragging = false;
    plot.addEventListener('pointerdown', function (event) {
      dragging = true;
      try { plot.setPointerCapture(event.pointerId); } catch (error) { }
      pointFromEvent(event);
      event.preventDefault();
    });
    plot.addEventListener('pointermove', function (event) {
      if (dragging) pointFromEvent(event);
    });
    plot.addEventListener('pointerup', function (event) {
      dragging = false;
      try { plot.releasePointerCapture(event.pointerId); } catch (error) { }
    });
    plot.addEventListener('pointercancel', function () { dragging = false; });

    sheet.body.addEventListener('keydown', function (event) {
      var slot = event.target.closest('[data-eq-band]');
      if (!slot) return;
      var step = event.key === 'ArrowUp' ? 1 : (event.key === 'ArrowDown' ? -1 : 0);
      if (!step) return;
      event.preventDefault();
      var index = Number(slot.getAttribute('data-eq-band'));
      setValue(index, bands[index] + step);
    });

    paint();

    var footer = dom.sheetRoot.querySelector('.sheet-footer');
    if (footer) {
      footer.addEventListener('click', function (event) {
        if (event.target.closest('[data-eq-reset]')) {
          for (var i = 0; i < MUSIC_EQ_COUNT; i += 1) bands[i] = presetBands[i] || 0;
          paint();
          return;
        }
        if (event.target.closest('[data-eq-save]')) {
          if (custom) {
            state.data.settings.eqBands = bands.slice();
            state.data.settings.soundEffect = 'custom';
          } else {
            var overrides = state.data.settings.eqOverrides || {};
            overrides[effect] = bands.slice();
            state.data.settings.eqOverrides = overrides;
            state.data.settings.soundEffect = effect;
          }
          persist();
          musicEqSync();
          sheet.close();
          musicView.tagKey = '';
          musicUpdate();
          toast(custom ? '自定义音效已保存' : '「' + preset.label + '」均衡已保存');
        }
      });
    }
  }

  function openMusicSourceSheet() {
    var entry = musicCurrent();
    var channel = onlineChannel();
    var rows = ONLINE_PLATFORMS.map(function (item) {
      var on = channel === item.key;
      var isSong = !!(entry && entry.online && entry.online.platform === item.key);
      var note = (isSong ? '当前歌曲 · ' : '') + onlineLoginLabel(item.key);
      return '<button class="setting-row' + (on ? ' is-on' : '') + '" type="button" data-source-pick="' + item.key + '">' +
        '<span class="setting-copy"><strong>' + item.label + '</strong>' +
        '<small>' + esc(note) + '</small></span>' +
        '<span class="setting-row-side">' + (on ? icon('check', 'icon-14') : '') + '</span></button>';
    }).join('');
    var sheet = openSheet({
      title: '音乐来源',
      body: '<div class="settings-list flat">' + rows + '</div>'
    });
    sheet.body.addEventListener('click', function (event) {
      var button = event.target.closest('[data-source-pick]');
      if (!button) return;
      var next = button.getAttribute('data-source-pick');
      if (!onlineEnabled()) { toast('请先开启互联网搜索服务'); return; }
      state.data.settings.onlineChannel = next;
      persist();
      sheet.close();
      musicRefresh();
      toast('在线搜索已改用「' + onlinePlatformLabel(next) + '」');
    });
  }

  function musicLists() {
    if (!Array.isArray(state.data.musicLists) || !state.data.musicLists.length) {
      state.data.musicLists = [{ id: 'default', name: '默认歌单', intro: '', cover: '', createdAt: Date.now() }];
    }
    return state.data.musicLists;
  }

  var MUSIC_GAIN_STEPS = [100, 200, 300, 500];
  var MUSIC_RECENT_ID = 'recent';
  var MUSIC_RECENT_LIMIT = 200;

  function musicRecentIds() {
    var settings = musicSettings();
    if (!Array.isArray(settings.recentIds)) settings.recentIds = [];
    return settings.recentIds;
  }

  function musicRecentList() {
    return { id: MUSIC_RECENT_ID, name: '最近播放', intro: '最近' + MUSIC_RECENT_LIMIT + '首播放记录', cover: '', sort: 'manual', sortDir: 1, virtual: true };
  }

  var MUSIC_FAV_ID = 'fav';

  function musicFavList() {
    return { id: MUSIC_FAV_ID, name: '我的收藏', intro: '收藏的歌曲', cover: '', sort: 'manual', sortDir: 1, virtual: true };
  }

  // 我的收藏：和最近播放一样是虚拟歌单，只按条目的收藏标记筛出来，歌曲本体仍在各自歌单里
  function musicFavSongs() {
    return playlistEntries().filter(function (entry) { return !!entry.fav; });
  }

  function musicRecentTouch(entry) {
    if (!entry || !entry.id) return;
    var ids = musicRecentIds();
    var at = ids.indexOf(entry.id);
    if (at >= 0) ids.splice(at, 1);
    ids.unshift(entry.id);
    if (ids.length > MUSIC_RECENT_LIMIT) ids.length = MUSIC_RECENT_LIMIT;
  }

  function musicRecentForget(id) {
    var ids = musicRecentIds();
    var at = ids.indexOf(id);
    if (at >= 0) ids.splice(at, 1);
  }

  function musicRecentClear() {
    if (!musicRecentIds().length) {
      toast('还没有播放记录');
      return;
    }
    dialogConfirm({
      title: '清空播放记录',
      message: '将删除最近播放里的全部 ' + musicRecentIds().length + ' 条记录，歌曲本身不会从歌单里删除。',
      confirmText: '清空',
      cancelText: '取消'
    }).then(function (ok) {
      if (!ok) return;
      musicSettings().recentIds = [];
      persist();
      musicRefresh();
      toast('已清空播放记录');
    });
  }

  function musicRecentSongs() {
    var out = [];
    musicRecentIds().forEach(function (id) {
      var entry = musicEntry(id);
      if (entry) out.push(entry);
    });
    return out;
  }

  function musicListById(id) {
    if (id === MUSIC_RECENT_ID) return onlineEnabled() ? musicRecentList() : null;
    if (id === MUSIC_FAV_ID) return musicFavList();
    var list = musicLists();
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function musicListCurrent() {
    return musicListById(musicSettings().listId) || musicLists()[0];
  }

  var MUSIC_SORTS = [
    { key: 'manual', label: '默认顺序' },
    { key: 'title', label: '按歌名' },
    { key: 'artist', label: '按歌手' },
    { key: 'duration', label: '按时长' }
  ];

  function musicSortInfo(list) {
    var key = list && list.sort;
    var found = null;
    MUSIC_SORTS.forEach(function (item) { if (item.key === key) found = item; });
    if (!found || found.key === 'manual') return { key: 'manual', dir: key === 'manual' && list.sortDir === -1 ? -1 : 1 };
    return { key: found.key, dir: list.sortDir === -1 ? -1 : 1 };
  }

  function musicSortText(list) {
    var info = musicSortInfo(list);
    if (info.key === 'manual') return '默认顺序' + (info.dir === -1 ? ' ↓' : ' ↑');
    var item = null;
    MUSIC_SORTS.forEach(function (row) { if (row.key === info.key) item = row; });
    return (item ? item.label : '默认顺序') + (info.dir === -1 ? ' ↓' : ' ↑');
  }

  function musicSortValue(entry, key) {
    if (key === 'title') return String(entry.title || '').toLowerCase();
    if (key === 'artist') return String(entry.artist || '').toLowerCase();
    if (key === 'duration') return Number(entry.duration) || 0;
    return 0;
  }

  function musicSortedSongs(list) {
    var songs = playlistEntries().filter(function (entry) { return entry.listId === list.id; });
    var info = musicSortInfo(list);
    var out = songs.slice();
    if (info.key !== 'manual') {
      out.sort(function (a, b) {
        var va = musicSortValue(a, info.key);
        var vb = musicSortValue(b, info.key);
        if (va < vb) return -1 * info.dir;
        if (va > vb) return 1 * info.dir;
        return 0;
      });
    } else {
      var order = {};
      songs.forEach(function (entry, index) { order[entry.id] = index; });
      out.sort(function (a, b) {
        var sa = Number(a.seq) || 0;
        var sb = Number(b.seq) || 0;
        if (sa !== sb) return sa - sb;
        return (order[a.id] || 0) - (order[b.id] || 0);
      });
    }
    if (info.dir === -1) out.reverse();
    return out;
  }

  function musicSetSort(list, key, dir) {
    if (!list) return;
    if (key === 'manual') { list.sort = 'manual'; list.sortDir = dir === -1 ? -1 : 1; }
    else { list.sort = key; list.sortDir = dir === -1 ? -1 : 1; }
    persist();
  }

  function openPlaylistAddSheet() {
    var sheet = openSheet({
      title: '添加歌曲',
      body: '<div class="music-sheet-list">' +
        '<button class="music-sheet-row" type="button" data-music-add="audio">' + icon('plus') + '<span>添加本地音频</span></button>' +
        '<button class="music-sheet-row" type="button" data-music-add="url">' + icon('external') + '<span>添加直链</span></button>' +
      '</div>'
    });
    sheet.body.addEventListener('click', function (event) {
      var btn = event.target.closest('[data-music-add]');
      if (!btn) return;
      var kind = btn.getAttribute('data-music-add');
      sheet.close();
      if (kind === 'url') musicAskUrl();
      else musicImportAudio();
    });
  }

  function openPlaylistSort() {
    var list = musicListCurrent();
    var info = musicSortInfo(list);
    var rows = MUSIC_SORTS.map(function (item) {
      var active = item.key === info.key;
      var mark = active ? icon('check') : '';
      var arrow = '';
      if (active) arrow = info.dir === -1 ? ' ↓' : ' ↑';
      return '<button class="music-sheet-row" type="button" data-sort-key="' + item.key + '">' +
        icon(item.key === 'manual' ? 'list' : item.key === 'title' ? 'music' : item.key === 'artist' ? 'user' : 'clock') +
        '<span>' + item.label + arrow + '</span>' + mark + '</button>';
    }).join('');
    var sheet = openSheet({
      title: '排序',
      body: '<div class="music-sheet-list">' + rows + '</div>'
    });
    var body = sheet.body || sheet.page;
    body.addEventListener('click', function (event) {
      var btn = event.target.closest('[data-sort-key]');
      if (!btn) return;
      var key = btn.getAttribute('data-sort-key');
      var now = musicSortInfo(list);
      if (key === 'manual') {
        musicSetSort(list, 'manual', now.key === 'manual' ? (now.dir === -1 ? 1 : -1) : 1);
      } else if (now.key === key) {
        musicSetSort(list, key, now.dir === -1 ? 1 : -1);
      } else {
        musicSetSort(list, key, key === 'duration' ? -1 : 1);
      }
      sheet.close();
      if (musicView.playlist) renderPlaylist(musicView.playlist.body);
      if (musicView.page) musicRender();
    });
  }

  function musicSongs(listId) {
    var id = listId === undefined ? musicSettings().listId : listId;
    if (id === MUSIC_RECENT_ID) return musicRecentSongs();
    if (id === MUSIC_FAV_ID) return musicFavSongs();
    var list = musicListById(id) || musicListCurrent();
    if (!list) return [];
    return musicSortedSongs(list);
  }

  function musicEntry(id) {
    var list = playlistEntries();
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  // The native picker pauses the WebView; on resume the app re-reads stored data and
  // replaces every playlist object, so any entry captured before the picker goes stale.
  function musicLive(entry) {
    if (!entry || !entry.id) return entry;
    return musicEntry(entry.id) || entry;
  }

  // 右下角高通透液态玻璃迷你播放条：可拖动、双击归位、点封面进播放页
  var miniGlass = { el: null, img: null, btn: null, cover: '', playing: null, pos: null, drag: null, lastTap: 0 };

  function miniGlassCss() {
    return [
      '.mini-glass{position:fixed;right:16px;bottom:calc(92px + env(safe-area-inset-bottom));width:104px;height:54px;border-radius:27px;display:flex;align-items:center;justify-content:space-between;padding:2px;z-index:200;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;',
      'background:rgba(18,20,24,.22);',
      '-webkit-backdrop-filter:blur(12px) saturate(160%);backdrop-filter:blur(12px) saturate(160%);',
      'transition:none}',
      '.mini-glass.is-dragging{opacity:1}',
      '.mini-glass[hidden]{display:none}',
      'body.mini-dragging{overflow:hidden!important;touch-action:none;user-select:none;-webkit-user-select:none}',
      'body.mini-dragging .tabbar,body.mini-dragging .page-root,body.mini-dragging .app{pointer-events:none}',
      '.mini-glass::after,.mini-glass::before{display:none}',
      '.mini-cover{width:50px;height:50px;border-radius:50%;overflow:hidden;flex:none;position:relative;z-index:1;background:transparent;cursor:pointer}',
      '.mini-cover img{width:100%;height:100%;display:block;object-fit:cover;animation:miniSpin 14s linear infinite;animation-play-state:paused}',
      '.mini-glass.is-playing .mini-cover img{animation-play-state:running}',
      '@keyframes miniSpin{to{transform:rotate(360deg)}}',
      'html[data-theme="dark"] .mini-glass{background:rgba(255,255,255,.14);}',
      'html[data-theme="dark"] .mini-toggle{color:rgba(26,28,32,.72);filter:none}',
      '.mini-glass-cv{position:absolute;inset:0;width:100%;height:100%;border-radius:inherit;z-index:0;display:none;pointer-events:none}',
      '.mini-glass.is-refract .mini-glass-cv{display:block}',
      '.mini-glass .mini-cover{z-index:2}',
      '.mini-toggle{position:absolute;right:0;top:0;bottom:0;width:50px;border:0;background:transparent;color:#fff;display:grid;place-items:center;z-index:3;cursor:pointer;padding:0}',
      '.mini-toggle:active{opacity:.72}',
      '.mini-toggle svg{width:26px;height:26px;fill:currentColor;display:block;filter:drop-shadow(0 1px 2px rgba(0,0,0,.5)) drop-shadow(0 0 4px rgba(0,0,0,.25))}'
    ].join('');
  }
  function miniGlassSize() {
    var el = miniGlass.el;
    if (el) {
      var r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) return { w: r.width, h: r.height };
    }
    return { w: 104, h: 54 };
  }

  function miniGlassClamp(left, top) {
    var size = miniGlassSize();
    return {
      left: Math.min(Math.max(8, left), Math.max(8, window.innerWidth - size.w - 8)),
      top: Math.min(Math.max(8, top), Math.max(8, window.innerHeight - size.h - 80))
    };
  }

  function miniGlassApplyPos() {
    var el = miniGlass.el;
    if (!el) return;
    var size = miniGlassSize();
    el.style.width = size.w + 'px';
    if (!miniGlass.pos) {
      el.style.left = '';
      el.style.top = '';
      el.style.bottom = 'calc(92px + env(safe-area-inset-bottom))';
      el.style.right = '16px';
      return;
    }
    var c = miniGlassClamp(miniGlass.pos.left, miniGlass.pos.top);
    miniGlass.pos = c;
    el.style.right = 'auto';
    el.style.bottom = 'auto';
    el.style.left = c.left + 'px';
    el.style.top = c.top + 'px';
  }

  function miniGlassStore() {
    try {
      if (!miniGlass.pos) localStorage.removeItem('xingshi.miniGlass.pos');
      else localStorage.setItem('xingshi.miniGlass.pos', JSON.stringify(miniGlass.pos));
    } catch (e) { }
  }

  function miniGlassLoad() {
    try {
      var raw = localStorage.getItem('xingshi.miniGlass.pos');
      if (!raw) return;
      var p = JSON.parse(raw);
      if (p && isFinite(p.left) && isFinite(p.top)) miniGlass.pos = miniGlassClamp(p.left, p.top);
    } catch (e) { }
  }

  function miniGlassCorner() {
    miniGlass.pos = null;
    miniGlassStore();
    miniGlassApplyPos();
  }

  function miniGlassOpenMusic() {
    // 已经在音乐页签里（例如正停在播放列表 / 搜索页）时，switchTab 会直接返回，
    // 这里要显式把播放页叫回来，否则点封面什么都不发生。
    if (state.tab === 'music') {
      musicShowPlayer();
      syncMiniGlass();
      return;
    }
    switchTab('music');
    syncMiniGlass();
  }

  function miniGlassEnsure() {
    if (miniGlass.el) return miniGlass.el;
    var style = document.createElement('style');
    style.id = 'miniGlassStyle';
    style.textContent = miniGlassCss();
    document.head.appendChild(style);
    var el = document.createElement('div');
    el.className = 'mini-glass';
    el.hidden = true;
    el.innerHTML = '<div class="mini-cover" role="button" tabindex="0" aria-label="打开音乐播放页"><img alt=""></div>' +
      '<button class="mini-toggle" type="button" aria-label="播放"></button>';
    var img = el.querySelector('img');
    var btn = el.querySelector('.mini-toggle');
    btn.innerHTML = icon('play', 'icon-solid');
    btn.addEventListener('click', function (event) {
      event.stopPropagation();
      musicToggle();
      setTimeout(syncMiniGlass, 120);
    });

    el.addEventListener('pointerdown', function (event) {
      if (event.target.closest('.mini-toggle')) return;
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      event.preventDefault();
      event.stopPropagation();
      var rect = el.getBoundingClientRect();
      miniGlass.drag = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        left: rect.left,
        top: rect.top,
        moved: false,
        cover: !!event.target.closest('.mini-cover')
      };
      try { el.setPointerCapture(event.pointerId); } catch (e) { }
    });
    el.addEventListener('pointermove', function (event) {
      var d = miniGlass.drag;
      if (!d || d.id !== event.pointerId) return;
      var dx = event.clientX - d.x, dy = event.clientY - d.y;
      if (!d.moved && Math.abs(dx) + Math.abs(dy) > 6) {
        d.moved = true;
        el.classList.add('is-dragging');
        document.body.classList.add('mini-dragging');
      }
      if (!d.moved) return;
      event.preventDefault();
      miniGlass.pos = { left: d.left + dx, top: d.top + dy };
      miniGlassApplyPos();
      if (miniGlassLens.tex) miniGlassLensDraw();
    });
    var finish = function (event) {
      var d = miniGlass.drag;
      if (!d || d.id !== event.pointerId) return;
      miniGlass.drag = null;
      el.classList.remove('is-dragging');
      document.body.classList.remove('mini-dragging');
      miniGlass.lastDrop = Date.now();
      if (d.moved) {
        miniGlass.pos = miniGlassClamp(miniGlass.pos.left, miniGlass.pos.top);
        miniGlassApplyPos();
        miniGlassStore();
        miniGlassLensDraw();
        return;
      }
      if (d.cover) { miniGlassOpenMusic(); return; }
      var now = Date.now();
      if (now - miniGlass.lastTap < 320) { miniGlass.lastTap = 0; miniGlassCorner(); }
      else miniGlass.lastTap = now;
    };
    el.addEventListener('pointerup', finish);
    el.addEventListener('pointercancel', function () {
      miniGlass.drag = null;
      el.classList.remove('is-dragging');
      document.body.classList.remove('mini-dragging');
      miniGlass.lastDrop = Date.now();
    });
    el.addEventListener('touchmove', function (event) {
      if (miniGlass.drag && miniGlass.drag.moved) event.preventDefault();
    }, { passive: false });
    el.addEventListener('contextmenu', function (event) {
      if (miniGlass.drag) event.preventDefault();
    });
    document.addEventListener('click', function (event) {
      if (miniGlass.drag || (Date.now() - (miniGlass.lastDrop || 0) < 160)) {
        if (!event.target.closest('.mini-glass')) {
          event.preventDefault();
          event.stopPropagation();
        }
      }
    }, true);
    document.body.appendChild(el);
    miniGlass.el = el;
    miniGlass.img = img;
    miniGlass.btn = btn;
    miniGlassLoad();
    miniGlassApplyPos();
    window.addEventListener('resize', function () { miniGlassApplyPos(); });
    return el;
  }

  // 逐像素折射透镜（实验开关；当前 WebView 采样效果不稳，默认走 CSS 玻璃）
  var MINI_GLASS_LENS = false;
  var miniGlassLens = { el: null, cv: null, ctx: null, tex: null, data: null, tw: 0, th: 0, need: true, at: 0, lastTab: '' };


  function miniGlassLensLoad(url) {
    var L = miniGlassLens;
    var img = new Image();
    img.onload = function () {
      var c = document.createElement('canvas');
      c.width = Math.min(720, img.naturalWidth);
      c.height = Math.round(img.naturalHeight * (c.width / img.naturalWidth));
      var cx = c.getContext('2d', { willReadFrequently: true });
      cx.drawImage(img, 0, 0, c.width, c.height);
      try { L.data = cx.getImageData(0, 0, c.width, c.height).data; } catch (error) { return; }
      L.tex = img;
      L.tw = c.width;
      L.th = c.height;
      L.need = false;
      if (L.el) L.el.classList.add('is-refract');
      miniGlassLensDraw();
      setTimeout(miniGlassLensDraw, 80);
      setTimeout(miniGlassLensDraw, 450);
    };
    img.onerror = function () { };
    img.src = url;
  }

  function miniGlassLensCapture(force) {
    var L = miniGlassLens;
    var el = miniGlass.el;
    if (!el || el.hidden) return;
    if (!Native || typeof Native.captureBackdrop !== 'function') return;
    var now = Date.now();
    if (!force && now - (L.at || 0) < 500) return;
    L.at = now;
    el.style.visibility = 'hidden';
    setTimeout(function () {
      var url = '';
      try { url = Native.captureBackdrop(720) || ''; } catch (error) { url = ''; }
      el.style.visibility = '';
      if (url && url.indexOf('data:image') === 0) miniGlassLensLoad(url);
    }, 140);
  }

  function miniGlassLensDraw() {
    var L = miniGlassLens;
    if (!L.ctx || !L.tex || !L.data || !L.cv) return;
    var el = miniGlass.el;
    if (!el || el.hidden) return;
    var rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 3);
    var w = Math.max(80, Math.round(rect.width * dpr));
    var h = Math.max(40, Math.round(rect.height * dpr));
    if (L.cv.width !== w || L.cv.height !== h) { L.cv.width = w; L.cv.height = h; }
    var cw = rect.width, ch = rect.height;
    var hw = cw / 2, hh = ch / 2;
    var spine = Math.max(0.001, hw - hh);
    var unit = ch / 78;
    var sxScale = L.tw / Math.max(1, window.innerWidth);
    var syScale = L.th / Math.max(1, window.innerHeight);
    var ctx = L.ctx;
    var out = ctx.createImageData(w, h);
    var px = out.data;
    var data = L.data, tw = L.tw, th = L.th;
    var specX = rect.left + cw * 0.3;
    var specY = rect.top + ch * 0.24;
    function tap(x, y, ch2) {
      x = x < 0 ? 0 : (x > tw - 1 ? tw - 1 : x);
      y = y < 0 ? 0 : (y > th - 1 ? th - 1 : y);
      var x0 = x | 0, y0 = y | 0, fx = x - x0, fy = y - y0;
      var x1 = x0 + 1 > tw - 1 ? tw - 1 : x0 + 1;
      var y1 = y0 + 1 > th - 1 ? th - 1 : y0 + 1;
      var i00 = (y0 * tw + x0) * 4, i10 = (y0 * tw + x1) * 4, i01 = (y1 * tw + x0) * 4, i11 = (y1 * tw + x1) * 4;
      var top = data[i00 + ch2] * (1 - fx) + data[i10 + ch2] * fx;
      var bot = data[i01 + ch2] * (1 - fx) + data[i11 + ch2] * fx;
      return top * (1 - fy) + bot * fy;
    }
    for (var y = 0; y < h; y++) {
      for (var x = 0; x < w; x++) {
        var idx = (y * w + x) * 4;
        var lx = (x + 0.5) / dpr - hw;
        var ly = (y + 0.5) / dpr - hh;
        var sx0 = Math.max(-spine, Math.min(spine, lx));
        var dx = lx - sx0, dy = ly;
        var dist = Math.sqrt(dx * dx + dy * dy);
        var sdf = dist - hh;
        if (sdf > 1) { px[idx + 3] = 0; continue; }
        var nx = dx / (dist || 1), ny = dy / (dist || 1);
        var edge = Math.min(1, Math.max(0, (dist - (hh - 11 * unit)) / (11 * unit)));
        var bend = 1.2 * unit + (1 - edge) * (1 - edge) * 20 * unit;
        var disp = ((1.1 * unit) * (1 - edge) + 0.25 * unit) * 1.0;
        var mag = 1.03 + 0.13 * (1 - edge) * (1 - edge);
        var ccx = rect.left + cw / 2, ccy = rect.top + ch / 2;
        var rawX = rect.left + (x + 0.5) / dpr, rawY = rect.top + (y + 0.5) / dpr;
        var cssX = ccx + (rawX - ccx) / mag - nx * bend + nx * disp;
        var cssY = ccy + (rawY - ccy) / mag - ny * bend + ny * disp;
        var rr = tap(cssX * sxScale + nx * disp * sxScale, cssY * syScale + ny * disp * syScale, 0);
        var gg = tap(cssX * sxScale, cssY * syScale, 1);
        var bb = tap(cssX * sxScale - nx * disp * sxScale, cssY * syScale - ny * disp * syScale, 2);
        var caustic = Math.pow(Math.min(1, Math.max(0, (dist - (hh - 6 * unit)) / (6 * unit))), 3) * 30;
        var spec = Math.exp(-Math.pow((cssX - specX) / (26 * unit), 2) - Math.pow((cssY - specY) / (13 * unit), 2)) * 80;
        var rim = Math.pow(Math.min(1, Math.max(0, (dist - (hh - 1.5 * unit)) / (1.5 * unit))), 2) * 120;
        var hair = Math.pow(Math.min(1, Math.max(0, (dist - (hh - 0.5 * unit)) / (0.5 * unit))), 2) * 34;
        var shade = 1 - 0.3 * Math.pow(edge, 2);
        var rimT = Math.min(1, Math.max(0, (dist - (hh - 2.4 * unit)) / (2.4 * unit)));
        var fringe = Math.pow(rimT, 3) * 80;
        var top = Math.max(0, -ny), bot = Math.max(0, ny);
        var tint = 16;
        px[idx] = Math.min(255, rr * shade + caustic * 0.4 + spec * 0.9 + rim * 0.95 - hair * 0.5 + fringe * (0.15 + bot) + tint);
        px[idx + 1] = Math.min(255, gg * shade + caustic * 0.6 + spec * 0.95 + rim * 0.95 - hair * 0.5 + fringe * 0.25 + tint);
        px[idx + 2] = Math.min(255, bb * shade + caustic * 0.9 + spec + rim - hair * 0.4 + fringe * (0.15 + top) + tint);
        px[idx + 3] = sdf <= 0 ? 255 : Math.round(255 * (1 - sdf));
      }
    }
    ctx.putImageData(out, 0, 0);
  }

  function miniGlassLensSync() {
    if (!MINI_GLASS_LENS) return;
    var L = miniGlassLens;
    var el = miniGlass.el;
    if (!el || el.hidden) return;
    if (state.tab !== L.lastTab) { L.lastTab = state.tab; L.need = true; }
    if (L.need || !L.tex) miniGlassLensCapture(false);
    else miniGlassLensDraw();
  }

  function miniGlassVisible() {
    if (!musicState.trackId || !musicCurrent()) return false;
    if (state.tab !== 'music') return true;
    // 音乐页签下：播放页自己有完整控制条，不再挂迷你条；
    // 播放列表 / 搜索这些子页要让迷你条出现，方便边翻歌边暂停切歌。
    var pages = state.pages || [];
    for (var i = pages.length - 1; i >= 0; i -= 1) {
      var page = pages[i] && pages[i].page;
      if (!page) continue;
      return !page.classList.contains('mp-page');
    }
    return true;
  }

  function syncMiniGlass() {
    var el = miniGlassEnsure();
    if (!miniGlassVisible()) { el.hidden = true; return; }
    el.hidden = false;
    var entry = musicCurrent() || {};
    var cover = String(entry.cover || '');
    // 本地音频常常没有封面，留空会变成一个看不出内容的灰团，统一退到应用图标。
    if (!cover) cover = 'icons/app-icon-512.png';
    if (cover !== miniGlass.cover) {
      miniGlass.cover = cover;
      miniGlass.img.src = cover;
    }
    var status = musicStatus();
    var playing = !!(status && status.playing);
    if (playing !== miniGlass.playing) {
      miniGlass.playing = playing;
      el.classList.toggle('is-playing', playing);
      miniGlass.btn.innerHTML = icon(playing ? 'pause' : 'play', 'icon-solid');
      miniGlass.btn.setAttribute('aria-label', playing ? '暂停' : '播放');
    }
    miniGlassLensSync();
    if (miniGlassLens.tex) miniGlassLensDraw();
  }
  function musicCurrent() {
    var id = musicSettings().currentId;
    var songs = musicSongs();
    for (var i = 0; i < songs.length; i++) {
      if (songs[i].id === id) return songs[i];
    }
    // 当前列表可能不是这首歌所在的歌单（例如「最近播放」），回落到条目本身。
    if (id) {
      var found = musicEntry(id);
      if (found) return found;
    }
    return songs[0] || null;
  }

  function musicSource(entry) {
    if (!entry) return '';
    return entry.source === 'url' ? String(entry.src || '') : String(entry.path || '');
  }

  function musicDurationText(ms) {
    return formatClock(Math.max(0, Math.round((Number(ms) || 0) / 1000)));
  }

  function musicStatus() {
    if (!Native || typeof Native.musicStatus !== 'function') return null;
    try {
      var status = nativeParse(Native.musicStatus());
      return isObject(status) ? status : null;
    } catch (error) {
      return null;
    }
  }

  // Re-attach UI state to the native player (survives WebView reload / page re-entry).
  function musicAdoptNative() {
    var status = musicStatus();
    if (!status || !status.trackId || !status.prepared) return false;
    if (musicState.xfading) return false;
    var entry = musicEntry(status.trackId);
    if (!entry) return false;
    musicState = {
      trackId: status.trackId,
      prepared: true,
      playing: !!status.playing,
      completed: !!status.completed,
      position: Math.max(0, Number(status.position) || 0),
      duration: Math.max(0, Number(status.duration) || 0) || Number(entry.duration) || 0,
      loading: false,
      error: ''
    };
    musicSettings().currentId = entry.id;
    musicNotifKey = '';
    if (musicView.page) {
      musicRender();
      musicStartTick();
      musicSyncNotification(true);
    }
    return true;
  }

  function musicApplyStatus(status) {
    if (!status) return false;
    if (musicState.xfading) return false;
    if ((status.trackId || '') !== (musicState.trackId || '')) return false;
    musicState.prepared = !!status.prepared;
    musicState.playing = !!status.playing;
    musicState.position = Math.max(0, Number(status.position) || 0);
    musicState.syncAt = Date.now();
    musicState.duration = Math.max(0, Number(status.duration) || 0);
    if (musicState.duration && musicState.trackId) {
      var entry = musicEntry(musicState.trackId);
      if (entry && !entry.duration) {
        entry.duration = musicState.duration;
        persistSoon();
      }
    }
    if (status.completed && !musicState.completed) {
      musicState.completed = true;
      return true;
    }
    if (!status.completed) musicState.completed = false;
    return false;
  }

  var musicNotifKey = '';
  var musicDesktopLyricRestored = false;
  var musicNotifAsked = false;

  function musicStop() {
    musicLoadingEnd();
    if (Native && typeof Native.musicStop === 'function') {
      try { Native.musicStop(); } catch (error) { }
    }
    if (Native && typeof Native.musicNotifyClear === 'function') {
      try { Native.musicNotifyClear(''); } catch (error) { }
    }
    musicNotifKey = '';
    musicState = {
      trackId: '', prepared: false, playing: false, completed: false,
      position: 0, duration: 0, loading: false, error: ''
    };
  }

  function musicSyncNotificationLine(text) {
    var value = String(text || '');
    if (musicView.notifText === value) return;
    musicView.notifText = value;
    try {
      if (Native && Native.musicArtistLine) Native.musicArtistLine(value);
    } catch (error) { }
  }

  function musicSyncNotification(force) {
    if (!musicState.trackId) return;
    var entry = musicCurrent();
    if (!entry) {
      if (musicNotifKey) {
        musicNotifKey = '';
        nativeAsync('musicNotifyClear', []);
      }
      return;
    }
    var title = entry.title || '星拾音乐';
    var artist = entry.artist || (entry.source === 'url' ? '播放直链' : '未知歌手');
    var cover = entry.cover || '';
    var playing = !!(musicState.prepared && musicState.playing);
    var key = [entry.id, playing ? '1' : '0', title, artist, cover.length].join('|');
    if (!force && key === musicNotifKey) return;
    musicNotifKey = key;
    musicView.notifText = '';
    // 歌词整段交给原生：后台被挂起时由原生按播放进度自己算当前行，通知栏不会定住
    try { if (Native && Native.musicLyricTrack) Native.musicLyricTrack(String(entry.lyrics || ''), 0, String(entry.lyricsTrans || '')); } catch (error) { }
    // 设置里开着桌面歌词时，换歌后把悬浮窗重新拉起来（重装/重启后开关还是「开」，窗口需要重新 add）
    if (state.data.settings.desktopLyric && String(entry.lyrics || '').trim()) {
      nativeAsync('desktopLyricToggle', [true]).catch(function () { });
    }
    nativeAsync('musicNotify', [title, artist, cover, playing]).then(function (result) {
      if (result && result.needPermission) {
        musicNotifKey = '';
        if (musicNotifAsked) return;
        musicNotifAsked = true;
        nativeAsync('requestNotificationPermission', []).then(function (granted) {
          if (granted && granted.ok) musicSyncNotification(true);
          else toast('未开启通知权限，通知栏不会显示播放状态');
        }).catch(function () { });
        return;
      }
      if (result && result.ok === false) musicNotifKey = '';
    }).catch(function () { musicNotifKey = ''; });
  }

  window.__nativeMediaAction = function (action) {
    var value = action == null ? '' : String(action);
    if (!value) return;
    if (value === 'close') { musicStop(); return; }
    if (!musicCurrent()) return;
    if (value === 'next') { musicStep(1); return; }
    if (value === 'prev') { musicStep(-1); return; }
    if (value === 'toggle') { musicToggle(); return; }
    if (value === 'play') { if (!musicState.playing) musicToggle(); return; }
    if (value === 'pause') { if (musicState.playing) musicToggle(); return; }
    if (value.indexOf('seek:') === 0) {
      musicSeekTo(Number(value.slice(5)) || 0);
    }
  };

  // 选歌后立刻切到这首并挂上骨架屏，等地址解析、原生准备都完成再撤掉
  function musicShowLoading(entry) {
    if (!entry) return;
    musicSettings().currentId = entry.id;
    musicState = {
      trackId: entry.id, prepared: false, playing: false, completed: false,
      position: 0, duration: Number(entry.duration) || 0, loading: true, error: ''
    };
    persistSoon();
    if (musicView.page) musicRender();
  }

  // 播放时若当前平台登录的是会员账号，弹一次 3 秒的提示
  var vipToastTimer = 0;
  var vipToastLastAt = 0;

  function vipToastForEntry(entry) {
    if (!entry || !entry.online) return;
    var info = onlineLoginInfo(entry.online.platform);
    if (!info || !Number(info.vip)) return;
    if (Date.now() - vipToastLastAt < 6000) return;
    vipToastLastAt = Date.now();
    showVipToast();
  }

  function showVipToast() {
    var el = document.getElementById('vipToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'vipToast';
      el.className = 'vip-toast';
      el.innerHTML = '<button class="vip-toast-btn" type="button">尊敬的VIP用户，您正在享受VIP特权</button>';
      el.addEventListener('click', function () {
        el.classList.remove('show');
        clearTimeout(vipToastTimer);
      });
      document.body.appendChild(el);
    }
    positionVipToast(el);
    clearTimeout(vipToastTimer);
    el.classList.add('show');
    vipToastTimer = setTimeout(function () {
      el.classList.remove('show');
    }, 3000);
  }

  // 播放页里贴着封面顶上放（品牌胶囊下面那条空白），不在播放页时退回屏幕顶部
  function positionVipToast(el) {
    if (!el) return;
    var art = document.getElementById('musicArt');
    var rect = art ? art.getBoundingClientRect() : null;
    if (rect && rect.height > 0) {
      el.style.top = Math.max(6, Math.round(rect.top - 40)) + 'px';
      el.style.bottom = 'auto';
      return;
    }
    el.style.top = 'calc(env(safe-area-inset-top) + 56px)';
    el.style.bottom = 'auto';
  }

  var musicLoadingTimer = 0;
  var musicLoadingOwner = 0;
  var musicLoadingSince = 0;

  // 解析地址 + 拉起播放器都可能慢，「正在加载歌曲」要撑到真正开始播放；
  // 每次加载发一个 owner，只允许最新一次加载收遮罩，旧请求晚到不会误伤新遮罩。
  // 20 秒兜底：收遮罩的同时必须解开 loading 锁，否则播放键会一直没反应。
  function musicLoadingStart() {
    musicLoadingOwner += 1;
    var owner = musicLoadingOwner;
    musicLoadingSince = Date.now();
    showParsingOverlay('正在加载歌曲');
    clearTimeout(musicLoadingTimer);
    musicLoadingTimer = setTimeout(function () {
      musicLoadingTimer = 0;
      if (owner !== musicLoadingOwner || !musicState.loading) return;
      hideParsingOverlay();
      musicState.loading = false;
      musicState.error = '加载超时，请检查网络后重试';
      if (musicView.page) musicUpdate();
      toast(musicState.error);
    }, 30000);
    return owner;
  }

  function musicLoadingEnd(owner) {
    if (owner != null && owner !== musicLoadingOwner) return;
    musicLoadingOwner += 1;
    clearTimeout(musicLoadingTimer);
    musicLoadingTimer = 0;
    hideParsingOverlay();
  }

  function musicLoad(entry, owner) {
    if (!entry) return;
    var source = musicSource(entry);
    if (!source) {
      // 地址为空也必须收遮罩、解开 loading，否则界面会卡在「正在加载歌曲」
      if (owner != null) musicLoadingEnd(owner);
      musicState.loading = false;
      musicState.error = '音频地址无效';
      if (musicView.page) musicUpdate();
      toast(musicState.error);
      return;
    }
    musicSettings().currentId = entry.id;
    musicRecentTouch(entry);
    persistSoon();
    musicLoadingSince = Date.now();
    musicState = {
      trackId: entry.id, prepared: false, playing: false, completed: false,
      position: 0, duration: Number(entry.duration) || 0, loading: true, error: ''
    };
    if (musicView.page) musicRender();
    nativeAsync('musicLoad', [source, entry.id, musicSettings().volume], null, 60000).then(function (result) {
      if (owner != null && owner !== musicLoadingOwner) return;
      if (musicState.trackId !== entry.id) {
        if (owner != null) musicLoadingEnd(owner);
        return;
      }
      musicState.loading = false;
      if (!result || result.ok === false) {
        musicLoadingEnd(owner);
        musicState.playing = false;
        musicState.error = (result && result.error) || '无法播放该音频';
        if (musicView.page) musicUpdate();
        if (musicLand.el) updateMusicLandscape();
        musicNotifKey = '';
        nativeAsync('musicNotifyClear', []);
        toast(musicState.error);
        return;
      }
      musicState.prepared = true;
      musicState.playing = true;
      musicLoadingEnd(owner);
      entry.plays = (Number(entry.plays) || 0) + 1;
      persistSoon();
      if (musicView.page) musicUpdate();
      musicSyncNotification(true);
      vipToastForEntry(entry);
    }).catch(function () {
      if (owner != null && owner !== musicLoadingOwner) return;
      if (musicState.trackId !== entry.id) {
        if (owner != null) musicLoadingEnd(owner);
        return;
      }
      musicState.loading = false;
      musicLoadingEnd(owner);
      musicState.error = '播放超时，请检查文件或直链后重试';
      if (musicView.page) musicUpdate();
      toast(musicState.error);
    });
  }

  function musicToggle() {
    var entry = musicCurrent();
    if (!entry) {
      openPlaylistPage();
      return;
    }
    // 原生其实已经准备好这首歌时，先把界面接回来；这样即使 JS 状态卡在 loading，
    // 播放键也不会误判成「重新加载」，直接把当前这首接着放或暂停。
    var nativeStatus = musicStatus();
    if (nativeStatus && nativeStatus.trackId === entry.id && nativeStatus.prepared &&
        (musicState.trackId !== entry.id || !musicState.prepared)) {
      musicAdoptNative();
    }
    if (musicState.loading) {
      // 卡在加载中时播放键不能变成死键：6 秒内提示稍候，超过就重新发起一次
      if (Date.now() - (musicLoadingSince || 0) < 6000) {
        toast('正在加载，请稍候');
        return;
      }
      musicState.loading = false;
      musicLoadingEnd();
      playEntry(entry);
      return;
    }
    var status = musicStatus();
    if (!status || !status.prepared || status.trackId !== entry.id) {
      playEntry(entry);
      return;
    }
    if (status.playing) {
      if (Native && typeof Native.musicPause === 'function') Native.musicPause();
      musicState.playing = false;
    } else {
      if (Native && typeof Native.musicResume === 'function') Native.musicResume();
      musicState.playing = true;
      musicState.completed = false;
      if (typeof musicGlobalEnsure === 'function') musicGlobalEnsure();
    }
    musicUpdate();
    musicSyncNotification(true);
  }

  function musicStep(delta, auto) {
    if (auto) {
      var now = Date.now();
      if (now - musicStepLock < 800) return;
      musicStepLock = now;
    }
    var list = musicSongs();
    if (!list.length) {
      if (!auto) toast('播放列表还是空的，先在播放列表设置中添加音频');
      return;
    }
    var current = musicCurrent();
    var index = current ? list.indexOf(current) : -1;
    var mode = playModeInfo(musicSettings().mode).id;
    if (auto && mode === 'single') {
      musicSeekTo(0);
      if (!musicState.playing) musicToggle();
      return;
    }
    // 手动上一首/下一首：单曲循环只影响自动连播，手动仍按列表走；随机模式手动也随机挑另一首
    var shuffled = mode === 'shuffle' && list.length > 1;
    if (shuffled) {
      var pool = list.filter(function (item) { return item !== current; });
      musicJump(pool[Math.floor(Math.random() * pool.length)]);
      return;
    }
    if (auto && mode === 'order' && index >= list.length - 1) {
      musicState.playing = false;
      musicSeekTo(0);
      musicUpdate();
      return;
    }
    var next = list[(index + delta + list.length) % list.length];
    if (!next) return;
    if (auto && next === current && list.length === 1) {
      musicSeekTo(0);
      if (!musicState.playing) musicToggle();
      return;
    }
    musicJump(next);
  }

  // 在线歌曲的 src 会被清掉（换音质、重启、从搜索加入歌单），切歌必须走带解析的入口，
  // 否则 musicLoad 拿不到地址只会弹「音频地址无效」
  function musicJump(entry) {
    if (!entry) return;
    playEntry(entry);
  }

  var musicGlobalTimer = 0;
  var musicStepLock = 0;
  // 上一次「一首播完自动切歌」的时间：轮询与原生回调会重复通知同一首，用它去重
  var musicEndGuardAt = 0;

  function musicXfadeSeconds() {
    var value = Number(musicSettings().crossfade);
    return isFinite(value) ? clamp(Math.round(value), 0, 180) : 0;
  }

  // 秒数转「1 分 30 秒 / 2 分钟」这种可读写法（注意不要和按毫秒的 musicDurationText 重名）
  function musicSpanText(seconds) {
    var total = Math.max(0, Math.round(Number(seconds) || 0));
    if (total < 60) return total + ' 秒';
    var m = Math.floor(total / 60);
    var s = total % 60;
    if (!s) return m + ' 分钟';
    return m + ' 分 ' + (s < 10 ? '0' : '') + s + ' 秒';
  }

  // 分钟转「1 小时 30 分钟」，定时播放用
  function musicSleepDurationText(minutes) {
    var total = Math.max(0, Math.round(Number(minutes) || 0));
    if (total < 60) return total + ' 分钟';
    var h = Math.floor(total / 60);
    var m = total % 60;
    return m ? h + ' 小时 ' + m + ' 分钟' : h + ' 小时';
  }

  function musicSleepInfo() {
    var info = musicSettings().sleep;
    if (!isObject(info) || !(Number(info.at) > 0)) return null;
    if (Number(info.at) <= Date.now()) return null;
    return info;
  }

  function musicTimeText(ms) {
    var total = Math.max(0, Math.round((Number(ms) || 0) / 1000));
    var minute = Math.floor(total / 60);
    var second = total % 60;
    return minute + ':' + (second < 10 ? '0' : '') + second;
  }

  function musicSleepRemainText() {
    var info = musicSleepInfo();
    if (!info) return '关闭';
    if (info.whole) return '播完这首';
    var left = Math.max(0, info.at - Date.now());
    if (left >= 3600000) {
      var hh = Math.floor(left / 3600000);
      var mm = Math.floor((left % 3600000) / 60000);
      var ss = Math.floor((left % 60000) / 1000);
      return hh + ':' + String(mm).padStart(2, '0') + ':' + String(ss).padStart(2, '0');
    }
    return musicTimeText(left);
  }

  function musicNaturalNext() {
    var list = musicSongs();
    if (list.length < 2) return null;
    var current = musicCurrent();
    var mode = playModeInfo(musicSettings().mode).id;
    if (mode === 'single') return null;
    if (mode === 'shuffle') {
      var pool = list.filter(function (item) { return item !== current; });
      return pool[Math.floor(Math.random() * pool.length)] || null;
    }
    var index = current ? list.indexOf(current) : -1;
    if (mode === 'order' && index >= list.length - 1) return null;
    return list[(index + 1 + list.length) % list.length] || null;
  }

  function musicSleepStop(reason) {
    var info = musicSleepInfo();
    var action = info ? info.action : 'pause';
    musicSettings().sleep = null;
    persist();
    if (action === 'exit') {
      if (Native && typeof Native.finishApp === 'function') {
        toast(reason);
        try { Native.finishApp(); return; } catch (error) { }
      }
      musicStop();
      toast(reason);
      return;
    }
    if (Native && typeof Native.musicPause === 'function') {
      try { Native.musicPause(); } catch (error) { }
    }
    musicState.playing = false;
    if (musicView.page) musicUpdate();
    musicSyncNotification(true);
    toast(reason);
  }

  function musicSleepStart(minutes, whole, action) {
    var span = clamp(Math.round(Number(minutes) || 0), 1, 600);
    musicSettings().sleep = {
      at: Date.now() + span * 60000,
      whole: whole === true,
      action: action === 'exit' ? 'exit' : 'pause'
    };
    persist();
    musicGlobalEnsure();
    toast(whole === true ? '将在当前歌曲播完后结束播放' : '已开始 ' + span + ' 分钟定时播放');
  }

  function musicSleepCancel() {
    if (!musicSleepInfo()) return;
    musicSettings().sleep = null;
    persist();
    toast('已取消定时播放');
  }

  function musicBeginCrossfade(next, seconds) {
    if (!next) return false;
    var source = musicSource(next);
    if (!source) return false;
    var ms = clamp(Math.round((Number(seconds) || 0) * 1000), 300, 30000);
    var fallback = function () { musicJump(next); };
    if (!(Native && typeof Native.musicCrossfade === 'function')) { fallback(); return true; }
    try { Native.musicCrossfade(source, next.id, ms); }
    catch (error) { fallback(); return true; }
    musicState = {
      trackId: next.id, prepared: true, playing: true, completed: false,
      position: 0, duration: Number(next.duration) || 0, loading: false, error: '',
      xfading: { id: next.id, until: Date.now() + ms + 1500 }
    };
    musicSettings().currentId = next.id;
    persistSoon();
    if (musicView.page) { musicRender(); musicStartTick(); }
    musicSyncNotification(true);
    return true;
  }

  var lastSystemVolume = -1;

  // 编辑歌词页的迷你播放条：进入时暂停；在这里点播放后单曲循环，不自动切歌
  var lyricEditorPlay = null;

  function lyricEditorPauseForOpen() {
    var status = musicStatus();
    if (!status || !status.playing) return;
    try { Native.musicPause(); } catch (error) { }
    musicState.playing = false;
    musicState.completed = false;
    musicUpdate();
    musicSyncNotification(true);
  }

  function lyricEditorReplay() {
    if (!lyricEditorPlay) return false;
    try { Native.musicSeek(0); } catch (error) { }
    try { Native.musicResume(); } catch (error) { }
    musicState.position = 0;
    musicState.completed = false;
    musicState.playing = true;
    musicState.xfading = null;
    musicSyncNotification(true);
    return true;
  }

  function musicFollowSystemVolume() {
    if (!Native || typeof Native.musicGetVolume !== 'function') return;
    var value = musicVolumePercent();
    if (!isFinite(value) || value === lastSystemVolume) return;
    lastSystemVolume = value;
    musicSettings().volume = value;
    var fill = document.getElementById('musicVolumeFill');
    if (fill) fill.style.width = value + '%';
  }

  function musicGlobalTick() {
    syncMiniGlass();
    musicFollowSystemVolume();
    if (!musicDesktopLyricRestored && state.data.settings.desktopLyric) {
      musicDesktopLyricRestored = true;
      nativeAsync('desktopLyricToggle', [true]).catch(function () { });
    }
    if (!musicState.trackId) return;
    var info = musicSleepInfo();
    if (info) {
      if (info.whole) {
        if (musicState.completed) { musicSleepStop('定时播放已结束'); return; }
      } else if (Date.now() >= Number(info.at)) {
        musicSleepStop('定时播放已结束');
        return;
      }
    }
    if (musicState.xfading && Date.now() >= Number(musicState.xfading.until)) musicState.xfading = null;
    var xfade = musicXfadeSeconds();
    var current = musicCurrent();
    if (!current) return;
    var duration = Number(musicState.duration) || Number(current.duration) || 0;
    if (musicState.playing && musicState.prepared && !musicState.xfading && !musicState.completed && duration > 0) {
      var remain = duration - musicState.position;
      if (xfade > 0 && remain <= xfade * 1000 + 300 && remain > 0) {
        var next = musicNaturalNext();
        if (next && next !== current) { musicBeginCrossfade(next, xfade); return; }
      }
      if (remain <= 200) {
        if (lyricEditorPlay && lyricEditorPlay.entryId === current.id) { lyricEditorReplay(); return; }
        musicState.completed = true;
        if (xfade <= 0) {
          musicEndGuardAt = Date.now();
          musicStep(1, true);
        }
      }
    }
  }

  // 原生播放器播完一首会主动调这里：后台时页面定时器被系统节流，靠这个通知把下一首接上。
  // 和上面的轮询可能同一首各触发一次，用 musicEndGuardAt 去重，避免连切两首。
  window.__musicTrackEnded = function () {
    if (!musicState.trackId || musicState.completed || musicState.xfading) return;
    if (Date.now() - musicEndGuardAt < 2500) return;
    var current = musicCurrent();
    if (!current) return;
    // 编辑歌词页里要求单曲循环：播完回到开头继续，不往下切
    if (lyricEditorPlay && lyricEditorPlay.entryId === current.id) {
      musicEndGuardAt = Date.now();
      lyricEditorReplay();
      return;
    }
    musicEndGuardAt = Date.now();
    musicState.completed = true;
    var xfade = musicXfadeSeconds();
    if (xfade > 0 && !document.hidden) {
      var next = musicNaturalNext();
      if (next && next !== current) { musicBeginCrossfade(next, xfade); return; }
    }
    musicStep(1, true);
  };

  function musicGlobalEnsure() {
    musicApplyLoudnessNorm();
    musicEqSync();
    var raw = musicSettings().sleep;
    if (isObject(raw) && Number(raw.at) > 0 && !raw.whole && Number(raw.at) <= Date.now()) {
      musicSleepEnd(raw);
    }
    if (musicGlobalTimer) return;
    musicGlobalTimer = setInterval(musicGlobalTick, 500);
  }

  var MUSIC_COVER_STYLES = [
    { key: 'square', label: '方形封面' },
    { key: 'circle', label: '圆形封面' },
    { key: 'full', label: '全屏封面' },
    { key: 'vinyl', label: '黑胶封面' }
  ];

  function musicCoverStyle() {
    var value = String((state.data.music && state.data.music.coverStyle) || 'square');
    return /^(square|circle|full|vinyl)$/.test(value) ? value : 'square';
  }

  function musicCoverStyleLabel(style) {
    var key = style || musicCoverStyle();
    for (var i = 0; i < MUSIC_COVER_STYLES.length; i += 1) {
      if (MUSIC_COVER_STYLES[i].key === key) return MUSIC_COVER_STYLES[i].label;
    }
    return '方形封面';
  }

  // 全屏与黑胶封面不参与封面律动：切换到这两种样式时律动自动关闭
  function musicCoverPulseSupported(style) {
    var key = style || musicCoverStyle();
    return key !== 'full' && key !== 'vinyl';
  }

  function musicCacheRowValue(entry) {
    if (!entry) return '';
    return entry.kept || entry.cacheDone ? '已缓存' : '';
  }

  function musicDesktopLyricApply(on) {
    state.data.settings.desktopLyric = !!on;
    persist();
  }

  function musicDesktopLyricToggle() {
    var next = !state.data.settings.desktopLyric;
    return new Promise(function (resolve) {
      nativeAsync('desktopLyricToggle', [next]).then(function (result) {
        if (result && result.needPermission) {
          dialogConfirm({
            title: '需要悬浮窗权限',
            message: '桌面歌词要显示在其他应用上层，需要开启「显示在其他应用上层」的权限。',
            okText: '去开启'
          }).then(function (ok) {
            if (ok) nativeAsync('desktopLyricSettings', []);
            else toast('未开启悬浮窗权限，桌面歌词暂时不可用');
            resolve(false);
          });
          return;
        }
        if (result && result.noLyric) {
          musicDesktopLyricApply(false);
          toast('这首歌曲没有歌词，桌面歌词不显示');
          resolve(false);
          return;
        }
        if (result && result.ok) {
          musicDesktopLyricApply(next);
          toast(next ? '桌面歌词已开启' : '桌面歌词已关闭');
          resolve(true);
          return;
        }
        resolve(false);
      }).catch(function () { resolve(false); });
    });
  }

  function musicSetCoverPulse(next) {
    if (next && !musicCoverPulseSupported(musicCoverStyle())) {
      toast('当前封面样式不支持封面律动');
      return false;
    }
    state.data.music.coverPulse = !!next;
    persistSoon();
    var pulseEntry = musicCurrent();
    if (next && pulseEntry && !(pulseEntry.audioInfo && pulseEntry.audioInfo.envelope)) {
      toast('正在准备节奏数据…');
      musicPulsePrepare(pulseEntry);
    } else {
      toast(next ? '封面律动已开启' : '封面律动已关闭');
    }
    setTimeout(musicPulseEnsure, 60);
    return true;
  }

  window.__desktopLyricClosed = function () {
    musicDesktopLyricApply(false);
    toast('桌面歌词已关闭');
  };

  function musicGainStep() {
    var value = Number(state.data.music.volumeGain);
    return MUSIC_GAIN_STEPS.indexOf(value) >= 0 ? value : 100;
  }

  function musicGainLabel() {
    var step = musicGainStep();
    return step > 100 ? step + '%' : '关闭';
  }

  function musicApplyGain() {
    var step = musicGainStep();
    if (Native && typeof Native.musicSetGain === 'function') {
      try { Native.musicSetGain(step); } catch (error) { }
    }
    return step;
  }

  function musicLoudnessNormOn() {
    return state.data.music.loudnessNorm !== false;
  }

  function musicApplyLoudnessNorm() {
    if (Native && typeof Native.musicSetLoudnessNormalize === 'function') {
      try { Native.musicSetLoudnessNormalize(musicLoudnessNormOn()); } catch (error) { }
    }
    return musicLoudnessNormOn();
  }

  function musicToggleLoudnessNorm() {
    state.data.music.loudnessNorm = !musicLoudnessNormOn();
    persist();
    musicApplyLoudnessNorm();
    toast(musicLoudnessNormOn() ? '响度统一化已开启' : '响度统一化已关闭');
  }

  function musicCycleGain() {
    var index = MUSIC_GAIN_STEPS.indexOf(musicGainStep());
    var next = MUSIC_GAIN_STEPS[(index + 1) % MUSIC_GAIN_STEPS.length];
    state.data.music.volumeGain = next;
    persist();
    musicApplyGain();
    toast(next > 100 ? ('音量增益已调到 ' + next + '%') : '音量增益已关闭');
  }

  var musicMenuLayer = null;
  var musicMenuTimer = 0;
  var musicMenuKeyHandler = null;

  function musicIsPinned(entry) {
    if (!entry) return false;
    var best = null;
    playlistEntries().forEach(function (item) {
      if (!item || item.listId !== entry.listId) return;
      if (!best || (Number(item.seq) || 0) < (Number(best.seq) || 0)) best = item;
    });
    return best === entry;
  }

  // 置顶时记住原来的下一首，取消置顶就回到那个位置
  function musicUnpinEntry(entry) {
    var list = playlistEntries();
    var idx = list.indexOf(entry);
    if (idx < 0) return;
    var afterId = String(entry.pinAfterId || '');
    list.splice(idx, 1);
    var at = -1;
    if (afterId) {
      for (var i = 0; i < list.length; i++) {
        if (list[i].id === afterId) { at = i; break; }
      }
    }
    if (at < 0) {
      for (var j = 0; j < list.length; j++) {
        if (list[j].listId === entry.listId) at = j + 1;
      }
    }
    if (at < 0) at = list.length;
    list.splice(at, 0, entry);
    entry.pinAfterId = '';
    musicRenumberSeq();
    persist();
    musicRefresh();
    toast('已取消置顶');
  }

  function musicShareEntry(entry, withLyrics) {
    if (!entry) return;
    var text = '我在星拾听《' + (entry.title || '未命名音频') + '》' + (entry.artist ? ' - ' + entry.artist : '');
    if (withLyrics) {
      var lines = musicLyricLines(entry).map(function (line) { return String(line.text || '').trim(); }).filter(Boolean);
      if (!lines.length) { toast('这首歌还没有歌词'); return; }
      text += '\n\n' + lines.join('\n');
    }
    if (Native && typeof Native.shareText === 'function') {
      try { if (Native.shareText(text)) return; } catch (error) { }
    }
    copyText(text);
  }

  function musicCreditLines(entry) {
    var out = [];
    String((entry && entry.lyrics) || '').split(/\r?\n/).forEach(function (line) {
      var text = line.replace(/^\s*(?:\[[^\]]*\]|\(\d+,\d+\)|<[^>]*>)\s*/g, '').trim();
      if (!text || !LYRIC_CREDIT.test(text)) return;
      if (out.indexOf(text) < 0) out.push(text);
    });
    return out.slice(0, 24);
  }

  function openMusicCredits(entry) {
    if (!entry) return;
    var credits = musicCreditLines(entry);
    var meta = [
      ['歌手', entry.artist || '—'],
      ['专辑', entry.album || '—'],
      ['来源', musicSourceLabel(entry) || '—'],
      ['时长', entry.duration ? musicDurationText(entry.duration) : '—']
    ];
    var html = '<div class="music-credits">' +
      (credits.length
        ? '<div class="music-credits-block">' + credits.map(function (line) { return '<p>' + esc(line) + '</p>'; }).join('') + '</div>'
        : '<p class="music-credits-empty">这首歌没有更多信息</p>') +
      '<div class="music-credits-block is-meta">' + meta.map(function (pair) {
        return '<p><span>' + esc(pair[0]) + '</span><strong>' + esc(pair[1]) + '</strong></p>';
      }).join('') + '</div></div>';
    createModal({ title: '关于', body: html });
  }

  // 电台：把各个歌单里同歌手的歌收进一个新歌单，从当前这首开始播
  function musicCreateRadio(entry) {
    if (!entry) return;
    var artist = String(entry.artist || '').trim();
    if (!artist) { toast('这首歌没有歌手信息，暂时不能建电台'); return; }
    var picked = [];
    playlistEntries().forEach(function (item) {
      if (!item || item.id === entry.id) return;
      if (String(item.artist || '').trim() !== artist) return;
      if (picked.some(function (song) { return musicSameSong(song, item); })) return;
      picked.push(item);
    });
    if (!picked.length) { toast('「' + artist + '」的歌还只有这一首，先多收几首再建电台'); return; }
    if (musicLists().length >= 12) { toast('歌单数量已达上限'); return; }
    var list = {
      id: uid(),
      name: artist + ' 电台',
      intro: '以《' + (entry.title || '未命名音频') + '》为种子',
      cover: entry.cover || '',
      sort: '',
      sortDir: 1,
      createdAt: Date.now()
    };
    state.data.musicLists.push(list);
    var seeds = [entry].concat(picked.slice(0, 24));
    var first = null;
    seeds.forEach(function (song, index) {
      var copy = JSON.parse(JSON.stringify(song));
      copy.id = uid();
      copy.listId = list.id;
      copy.seq = index + 1;
      copy.pinAfterId = '';
      copy.addedAt = Date.now();
      state.data.playlist.push(copy);
      if (!first) first = copy;
    });
    musicSettings().listId = list.id;
    musicSettings().currentId = first.id;
    persist();
    musicRefresh();
    toast('「' + artist + '」电台已创建，共 ' + seeds.length + ' 首');
    Promise.resolve(playEntry(first)).catch(function () { });
  }

  function musicMenuTopBtn(key, label, iconName, on) {
    return '<button class="mm-top-btn' + (on ? ' is-on' : '') + '" type="button" data-mm="' + key + '">' +
      icon(iconName) + '<span>' + esc(label) + '</span></button>';
  }

  function musicMenuItem(key, label, iconName, sub, danger) {
    return '<button class="mm-item' + (danger ? ' is-danger' : '') + '" type="button" data-mm="' + key + '">' +
      icon(iconName) +
      '<span class="mm-item-copy"><span class="mm-item-label">' + esc(label) + '</span>' +
      (sub ? '<span class="mm-item-sub">' + esc(sub) + '</span>' : '') + '</span></button>';
  }

  function musicMenuHtml(entry) {
    var cached = !!(entry.kept || entry.cacheDone);
    var sleep = musicSleepInfo();
    return '<div class="mm-top">' +
        musicMenuTopBtn('cache', cached ? '已缓存' : '缓存', 'download') +
        musicMenuTopBtn('fav', entry.fav ? '已收藏' : '收藏', 'star', !!entry.fav) +
        musicMenuTopBtn('more', '更多', 'more') +
      '</div>' +
      '<div class="mm-sep"></div>' +
      musicMenuItem('pin', musicIsPinned(entry) ? '取消置顶歌曲' : '置顶歌曲', 'pin') +
      musicMenuItem('addto', '添加到播放列表', 'plus') +
      '<div class="mm-sep"></div>' +
      musicMenuItem('radio', '创建电台', 'radio') +
      '<div class="mm-sep"></div>' +
      musicMenuItem('sleep', '定时播放', 'clock', sleep ? (sleep.whole ? '播完这首' : musicSleepRemainText()) : '关闭') +
      musicMenuItem('artist', '前往艺人', 'user', entry.artist || '未填写歌手') +
      musicMenuItem('sharelyric', '分享歌词', 'lyrics') +
      musicMenuItem('credits', '关于', 'info') +
      musicMenuItem('delete', '删除该歌曲', 'trash', '', true);
  }

  function musicMenuClose(instant) {
    var layer = musicMenuLayer;
    if (!layer) return;
    musicMenuLayer = null;
    if (musicMenuTimer) { clearTimeout(musicMenuTimer); musicMenuTimer = 0; }
    if (musicMenuKeyHandler) {
      document.removeEventListener('keydown', musicMenuKeyHandler, true);
      musicMenuKeyHandler = null;
    }
    layer.classList.remove('is-open');
    if (instant) {
      if (layer.parentNode) layer.parentNode.removeChild(layer);
      return;
    }
    musicMenuTimer = setTimeout(function () {
      musicMenuTimer = 0;
      if (layer.parentNode) layer.parentNode.removeChild(layer);
    }, 190);
  }

  function openMusicMore(anchor) {
    musicGlobalEnsure();
    var entry = musicCurrent();
    if (!entry) { toast('还没有歌曲'); return; }
    musicMenuClose(true);
    var layer = document.createElement('div');
    layer.className = 'mm-layer';
    layer.innerHTML = '<div class="mm-scrim"></div><div class="mm-card" role="menu" aria-label="歌曲快捷操作"></div>';
    document.body.appendChild(layer);
    musicMenuLayer = layer;
    var card = layer.querySelector('.mm-card');
    card.innerHTML = musicMenuHtml(entry);
    // 菜单打开后补查一次缓存状态：已经下完但未标记的也显示「已缓存」
    if (!(entry.kept || entry.cacheDone) && entry.source === 'url' && /^https?:\/\//i.test(String(entry.src || ''))) {
      musicCacheReady(entry.src).then(function (done) {
        if (!done || musicMenuLayer !== layer) return;
        var btn = card.querySelector('[data-mm="cache"]');
        var label = btn && btn.querySelector('span');
        if (label) label.textContent = '已缓存';
      }).catch(function () { });
    }

    function place() {
      var rect = anchor && document.contains(anchor) ? anchor.getBoundingClientRect() : null;
      var vw = window.innerWidth;
      var vh = window.innerHeight;
      var probe = document.createElement('div');
      probe.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;top:0;height:env(safe-area-inset-top,0px)';
      document.body.appendChild(probe);
      var safeTop = probe.getBoundingClientRect().height || 0;
      probe.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;bottom:0;height:env(safe-area-inset-bottom,0px)';
      var safeBottom = probe.getBoundingClientRect().height || 0;
      document.body.removeChild(probe);
      var margin = 12;
      var minTop = margin + safeTop;
      var maxBottom = vh - margin - safeBottom;
      var cw = card.offsetWidth || 296;
      var right = rect ? Math.min(vw - margin, Math.max(margin + cw, rect.right)) : vw - 16;
      var left = Math.max(margin, right - cw);
      // 先在按钮下方展开；下方空间不够就看上方；两边都不够时选空间大的一边并让卡片内滚动
      var below = rect ? maxBottom - rect.bottom - 10 : maxBottom - 96;
      var above = rect ? rect.top - 10 - minTop : 0;
      var natural = card.scrollHeight || 420;
      var limit = Math.max(220, maxBottom - minTop);
      var height = Math.min(natural, limit);
      var useBelow = below >= height || below >= above;
      var space = useBelow ? below : above;
      var cap = Math.max(220, Math.min(height, space));
      card.style.maxHeight = Math.round(cap) + 'px';
      var finalH = card.offsetHeight || cap;
      var top = useBelow
        ? (rect ? rect.bottom + 10 : 96)
        : (rect ? rect.top - 10 - finalH : 96);
      top = Math.min(Math.max(minTop, top), Math.max(minTop, maxBottom - finalH));
      card.style.left = Math.round(left) + 'px';
      card.style.top = Math.round(top) + 'px';
      card.style.transformOrigin = (useBelow ? 'top ' : 'bottom ') + ((rect && rect.left > vw / 2) ? 'right' : 'left');
    }
    place();
    requestAnimationFrame(function () {
      if (musicMenuLayer === layer) layer.classList.add('is-open');
    });

    musicMenuKeyHandler = function (event) {
      if (event.key === 'Escape') musicMenuClose();
    };
    document.addEventListener('keydown', musicMenuKeyHandler, true);

    layer.querySelector('.mm-scrim').addEventListener('click', function () { musicMenuClose(); });
    card.addEventListener('click', function (event) {
      var btn = event.target.closest('[data-mm]');
      if (!btn) return;
      event.preventDefault();
      event.stopPropagation();
      var key = btn.getAttribute('data-mm');
      musicMenuClose();
      if (key === 'cache') musicCacheCurrent();
      else if (key === 'fav') {
        entry.fav = !entry.fav;
        persist();
        haptic();
        toast(entry.fav ? '已收藏' : '已取消收藏');
      }
      else if (key === 'more') openMusicMoreSheet();
      else if (key === 'pin') {
        if (musicIsPinned(entry)) musicUnpinEntry(entry);
        else musicPinEntry(entry.id);
      }
      else if (key === 'addto') openAddToSheet(entry.id);
      else if (key === 'radio') musicCreateRadio(entry);
      else if (key === 'sleep') openSleepSheet();
      else if (key === 'artist') {
        if (!entry.artist) { toast('这首歌没有歌手信息'); return; }
        openMusicSearchPage({ keyword: entry.artist });
      }
      else if (key === 'credits') openMusicCredits(entry);
      else if (key === 'sharelyric') musicShareEntry(entry, true);
      else if (key === 'delete') musicDelete(entry);
    });
  }

  // 封面样式预览：用当前歌曲封面画出四种样式的缩略图
  function coverStylePreviewHtml(style, cover) {
    var art = cover
      ? '<img src="' + esc(cover) + '" alt="">'
      : '<img class="art-logo" src="assets/logo.png" alt="">';
    if (style === 'full') {
      return '<span class="csp csp-full"' +
        (cover ? ' style="background-image:url(&quot;' + esc(cover) + '&quot;)"' : '') + '>' +
        '<span class="csp-copy"><i></i><i></i></span></span>';
    }
    if (style === 'vinyl') {
      return '<span class="csp">' +
        '<span class="csp-vinyl is-disc-only">' +
          '<span class="csp-disc"><span class="csp-label">' + art + '</span></span>' +
        '</span></span>';
    }
    return '<span class="csp">' +
      '<span class="csp-art' + (style === 'circle' ? ' is-round' : '') + '">' + art + '</span>' +
      '<span class="csp-copy"><i></i><i></i></span></span>';
  }

  function openCoverStyleSheet() {
    var style = musicCoverStyle();
    var entry = musicCurrent();
    var cover = entry && entry.cover ? entry.cover : '';
    var cards = MUSIC_COVER_STYLES.map(function (item) {
      var on = item.key === style;
      return '<button class="csp-card' + (on ? ' is-on' : '') + '" type="button" data-cover-style="' + item.key + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
        coverStylePreviewHtml(item.key, cover) +
        '<span class="csp-name">' + item.label + (on ? icon('check', 'icon-14') : '') + '</span>' +
        '</button>';
    }).join('');
    var sheet = openSheet({ title: '封面设置', body: '<div class="cover-style-grid">' + cards + '</div>' });
    sheet.body.addEventListener('click', function (event) {
      var card = event.target.closest('[data-cover-style]');
      if (!card) return;
      var next = card.getAttribute('data-cover-style');
      if (next === musicCoverStyle()) { sheet.close(); return; }
      state.data.music.coverStyle = next;
      if (!musicCoverPulseSupported(next) && state.data.music.coverPulse === true) {
        state.data.music.coverPulse = false;
        musicPulseStop();
      }
      persist();
      sheet.close();
      if (musicView.page) musicRender();
      else musicRefresh();
      setTimeout(musicPulseEnsure, 60);
    });
  }

  // 音乐使用帮助：优先用应用内浏览器打开飞书文档，壳不支持时退回系统浏览器
  var MUSIC_HELP_URL = 'https://pcnnn4wh1e50.feishu.cn/wiki/POmRwqFKyijXbbkheuyc2VuAnWd#share-ZzoHdXHfhodVl2xCkp7cho5lnKf';

  function openMusicHelp() {
    var url = MUSIC_HELP_URL;
    try {
      if (Native && typeof Native.openBrowser === 'function' && Native.openBrowser(url)) return;
    } catch (error) { }
    try {
      if (Native && typeof Native.openUrl === 'function' && Native.openUrl(url)) return;
    } catch (error) { }
    window.open(url, '_blank', 'noopener');
  }

  // 评论：直接读来源平台的评论接口，按页追加
  async function onlineCommentsFetch(entry, offset) {
    var online = (entry && entry.online) || {};
    var platform = String(online.platform || '');
    var id = String(online.id || '');
    if (!platform || !id) return null;
    var ua = 'Mozilla/5.0 (Linux; Android 13)';
    var limit = 20;
    var page = Math.floor(offset / limit) + 1;
    if (platform === 'wy') {
      var wyRes = await onlineFetch('wy', 'GET', 'https://music.163.com/api/v1/resource/comments/R_SO_4_' + encodeURIComponent(id) + '?limit=' + limit + '&offset=' + offset, '', '', { 'User-Agent': ua, 'Referer': 'https://music.163.com/' }, 12000);
      var wyJson = safeJson(responseText(wyRes), null);
      var wyList = (wyJson && wyJson.comments) || [];
      return {
        total: Number((wyJson && (wyJson.total || wyJson.totals)) || wyList.length),
        list: wyList.map(function (item) {
          return { user: String(((item.user || {}).nickname) || '匿名'), text: String(item.content || ''), time: Number(item.time || 0) };
        })
      };
    }
    if (platform === 'kw') {
      var kwRes = await onlineFetch('kw', 'GET', 'https://m.kuwo.cn/newh5app/wapi/api/comment/commentlist?musicId=' + encodeURIComponent(id) + '&page=' + page + '&rows=' + limit + '&type=comment&prod=kwplayer&src=android&vipVer=1', '', '', { 'User-Agent': ua }, 12000);
      var kwJson = safeJson(responseText(kwRes), null);
      var kwData = (kwJson && (kwJson.data || kwJson)) || {};
      var kwList = kwData.comments || kwData.list || [];
      return {
        total: Number(kwData.total || kwList.length),
        list: kwList.map(function (item) {
          return { user: String(((item.u || {}).name) || item.username || '匿名'), text: String(item.msg || item.content || ''), time: Number(item.time || 0) };
        })
      };
    }
    if (platform === 'kg') {
      var kgRes = await onlineFetch('kg', 'GET', 'https://mobiles.kugou.com/api/v3/comment/get?hash=' + encodeURIComponent(id) + '&page=' + page + '&pagesize=' + limit + '&plat=0&type=0&cmd=commentlist&specialcomment=1&ex=1&src=1', '', '', { 'User-Agent': ua }, 12000);
      var kgJson = safeJson(responseText(kgRes), null);
      var kgData = (kgJson && (kgJson.data || kgJson)) || {};
      var kgList = kgData.list || [];
      return {
        total: Number(kgData.count || kgList.length),
        list: kgList.map(function (item) {
          return { user: String(item.nickname || item.username || '匿名'), text: String(item.content || ''), time: Number(item.time || 0) };
        })
      };
    }
    return null;
  }

  function onlineCommentTime(seconds) {
    var value = Number(seconds || 0);
    if (!value) return '';
    var date = new Date(value * 1000);
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    return (date.getMonth() + 1) + '-' + pad(date.getDate()) + ' ' + pad(date.getHours()) + ':' + pad(date.getMinutes());
  }

  function commentMatchKey(text) {
    return String(text || '')
      .replace(/&nbsp;/g, ' ')
      .replace(/[（(\[【].*?[)）\]】]/g, '')
      .replace(/[\/,，、&·\s]+/g, '')
      .toLowerCase();
  }

  // 当前渠道没有评论区时，去芸芸按「同歌名 + 同歌手」找一首，用它的评论区兜底
  async function onlineCommentsWyMatch(entry) {
    if (!entry) return null;
    var title = commentMatchKey(entry.title);
    var artist = commentMatchKey(entry.artist);
    if (!title) return null;
    var keyword = (String(entry.title || '') + ' ' + String(entry.artist || ''))
      .replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
    var res = await onlineFetch('wy', 'GET',
      'https://music.163.com/api/search/get/web?s=' + encodeURIComponent(keyword) + '&type=1&limit=10&offset=0',
      '', '', { 'User-Agent': 'Mozilla/5.0 (Linux; Android 13)', 'Referer': 'https://music.163.com/' }, 12000);
    var json = safeJson(responseText(res), null);
    var songs = (json && json.result && json.result.songs) || [];
    for (var i = 0; i < songs.length; i += 1) {
      var song = songs[i] || {};
      var name = commentMatchKey(song.name);
      var artists = (song.artists || song.ar || []).map(function (one) {
        return commentMatchKey(one && one.name);
      }).join('/');
      var sameTitle = !!name && (name === title || name.indexOf(title) >= 0 || title.indexOf(name) >= 0);
      var sameArtist = !!artist && (artists.indexOf(artist) >= 0 || artist.indexOf(artists) >= 0);
      if (sameTitle && (sameArtist || !artist)) return { id: String(song.id || ''), name: String(song.name || '') };
    }
    return null;
  }

  async function openMusicComments() {
    var entry = musicCurrent();
    if (!entry || !entry.online) return;
    var label = onlinePlatformLabel(entry.online.platform) || '来源平台';
    var sheet = openSheet({
      title: '评论 · ' + (entry.title || label),
      body: '<div class="comment-list" id="musicComments"><p class="online-empty">正在加载评论…</p></div>',
      maxRatio: 0.9,
      halfHeight: 0.5,
      halfFirst: true
    });
    var box = sheet.body.querySelector('#musicComments');
    var offset = 0;
    var total = 0;
    var busy = false;
    var hintShown = false;
    var resolve = async function (start) {
      try {
        var own = await onlineCommentsFetch(entry, start);
        if (own) return { data: own, hint: '' };
      } catch (error) { }
      var found = null;
      try {
        found = await onlineCommentsWyMatch(entry);
      } catch (error) { }
      if (!found) return { data: null, hint: '' };
      try {
        var wy = await onlineCommentsFetch({ online: { platform: 'wy', id: found.id } }, start);
        if (wy) return { data: wy, hint: label + '渠道不支持展示评论区，已展示该歌曲在芸芸的评论区' };
      } catch (error) { }
      return { data: null, hint: '' };
    };
    var render = function (data, append) {
      var html = data.list.map(function (item) {
        var meta = [item.user, onlineCommentTime(item.time)].filter(Boolean).join(' · ');
        return '<div class="comment-row"><p class="comment-user">' + esc(meta) + '</p><p class="comment-text">' + esc(item.text || '') + '</p></div>';
      }).join('');
      if (append) box.insertAdjacentHTML('beforeend', html);
      else box.innerHTML = html;
    };
    var syncMore = function () {
      var more = sheet.body.querySelector('[data-comment-more]');
      if (!more) return;
      more.hidden = !(offset < total);
    };
    var load = async function (append) {
      if (busy) return;
      busy = true;
      try {
        var picked = await resolve(offset);
        var data = picked.data;
        if (!data) {
          box.innerHTML = '<p class="online-empty">' + label + '暂不支持查看评论</p>';
          return;
        }
        if (picked.hint && !hintShown) {
          hintShown = true;
          box.insertAdjacentHTML('beforebegin', '<p class="comment-hint">' + esc(picked.hint) + '</p>');
        }
        total = data.total || total;
        if (!data.list.length) {
          if (!append) box.innerHTML = '<p class="online-empty">还没有评论</p>';
          return;
        }
        offset += data.list.length;
        render(data, append);
        syncMore();
      } catch (error) {
        box.innerHTML = '<p class="online-empty">评论加载失败，稍后再试</p>';
      } finally {
        busy = false;
      }
    };
    await load(false);
    var more = document.createElement('button');
    more.className = 'button comment-more';
    more.type = 'button';
    more.setAttribute('data-comment-more', '');
    more.textContent = '加载更多评论';
    more.hidden = true;
    more.addEventListener('click', async function () {
      await load(true);
      sheet.relayout();
    });
    sheet.body.appendChild(more);
    syncMore();
    sheet.relayout();
  }

  // 缓存是否已经下完：只查文件，不触发下载
  var musicCacheReadyCache = {};
  async function musicCacheReady(url) {
    var target = String(url || '');
    if (!/^https?:\/\//i.test(target) || /^https?:\/\/127\.0\.0\.1/i.test(target)) return false;
    if (musicCacheReadyCache[target] === true) return true;
    var result = null;
    try { result = await nativeAsync('audioCacheDone', [target], null, 8000); } catch (error) { result = null; }
    if (result && result.done) {
      musicCacheReadyCache[target] = true;
      return true;
    }
    return false;
  }

  // 缓存上限：按首数（100–2000）或按文件大小（100MB–64G），存在音乐设置里
  function musicCacheLimit() {
    var music = musicSettings();
    if (!isObject(music.cacheLimit)) music.cacheLimit = { mode: 'count', count: 200, size: 2, unit: 'GB' };
    var limit = music.cacheLimit;
    if (limit.mode !== 'size') limit.mode = 'count';
    limit.count = clamp(Math.round(Number(limit.count) || 200), 100, 2000);
    limit.size = clamp(Number(limit.size) || 2, 0.1, 65536);
    limit.unit = limit.unit === 'MB' ? 'MB' : 'GB';
    return limit;
  }

  function musicCacheLimitBytes() {
    var limit = musicCacheLimit();
    var unit = limit.unit === 'MB' ? 1024 * 1024 : 1024 * 1024 * 1024;
    return Math.max(100 * 1024 * 1024, Math.min(64 * 1024 * 1024 * 1024, Math.round(limit.size * unit)));
  }

  function musicApplyCacheLimits() {
    var limit = musicCacheLimit();
    var count = limit.mode === 'count' ? limit.count : 0;
    var bytes = limit.mode === 'size' ? musicCacheLimitBytes() : 0;
    nativeAsync('audioCacheLimits', [String(count), String(bytes)], null, 8000).catch(function () { });
  }

  function musicCacheLimitText() {
    var limit = musicCacheLimit();
    if (limit.mode === 'size') return limit.size + ' ' + limit.unit;
    return limit.count + ' 首';
  }

  function openCacheLimitSheet() {
    var limit = musicCacheLimit();
    var body = '<div class="lyr-set">' +
      '<div class="lyr-chips" data-cache-mode>' +
        '<button class="lyr-chip' + (limit.mode === 'count' ? ' is-on' : '') + '" type="button" data-cache-mode-pick="count">按首数</button>' +
        '<button class="lyr-chip' + (limit.mode === 'size' ? ' is-on' : '') + '" type="button" data-cache-mode-pick="size">按大小</button>' +
      '</div>' +
      '<div class="lyr-set-group"' + (limit.mode === 'count' ? '' : ' hidden') + ' data-cache-count-group>' +
        '<div class="lyr-set-label">最多缓存</div>' +
        '<div class="cache-limit-row">' +
          '<input class="music-input cache-limit-input" type="number" inputmode="numeric" min="100" max="2000" step="1" value="' + limit.count + '" data-cache-count>' +
          '<span class="cache-limit-unit">首</span>' +
        '</div>' +
        '<p class="lyr-set-tip">可填 100–2000，默认 200 首。</p>' +
      '</div>' +
      '<div class="lyr-set-group"' + (limit.mode === 'size' ? '' : ' hidden') + ' data-cache-size-group>' +
        '<div class="lyr-set-label">缓存文件不超过</div>' +
        '<div class="cache-limit-row">' +
          '<input class="music-input cache-limit-input" type="number" inputmode="decimal" min="1" step="1" value="' + limit.size + '" data-cache-size>' +
          '<select class="music-select cache-limit-unit" data-cache-unit>' +
            '<option value="MB"' + (limit.unit === 'MB' ? ' selected' : '') + '>MB</option>' +
            '<option value="GB"' + (limit.unit === 'GB' ? ' selected' : '') + '>GB</option>' +
          '</select>' +
        '</div>' +
        '<p class="lyr-set-tip">可填 100MB–64GB，默认 2 GB；超出时先删最久没播放的缓存。</p>' +
      '</div>' +
    '</div>';
    var sheet = openSheet({
      title: '缓存设置',
      body: body,
      className: 'more-sheet',
      onClose: function () { save(true); }
    });
    var countInput = sheet.body.querySelector('[data-cache-count]');
    var sizeInput = sheet.body.querySelector('[data-cache-size]');
    var unitSelect = sheet.body.querySelector('[data-cache-unit]');
    function syncMode() {
      sheet.body.querySelectorAll('[data-cache-mode-pick]').forEach(function (el) {
        el.classList.toggle('is-on', el.getAttribute('data-cache-mode-pick') === limit.mode);
      });
      sheet.body.querySelector('[data-cache-count-group]').hidden = limit.mode !== 'count';
      sheet.body.querySelector('[data-cache-size-group]').hidden = limit.mode !== 'size';
    }
    function syncCount() {
      var value = Math.round(Number(countInput.value) || 0);
      if (value) limit.count = clamp(value, 100, 2000);
      if (document.activeElement !== countInput) countInput.value = String(limit.count);
    }
    function syncSize() {
      var value = Number(sizeInput.value) || 0;
      limit.unit = unitSelect.value === 'MB' ? 'MB' : 'GB';
      if (value) {
        var min = limit.unit === 'MB' ? 100 : 0.1;
        var max = limit.unit === 'MB' ? 65536 : 64;
        limit.size = clamp(value, min, max);
      }
      if (document.activeElement !== sizeInput) sizeInput.value = String(limit.size);
    }
    function save(leaving) {
      syncCount();
      syncSize();
      if (limit.mode === 'count') limit.count = clamp(limit.count, 100, 2000);
      if (limit.mode === 'size') musicCacheLimitBytes();
      persistSoon();
      musicApplyCacheLimits();
      if (leaving) toast('缓存上限已设为 ' + musicCacheLimitText());
    }
    sheet.body.addEventListener('click', function (event) {
      var pick = event.target.closest('[data-cache-mode-pick]');
      if (!pick) return;
      limit.mode = pick.getAttribute('data-cache-mode-pick') === 'size' ? 'size' : 'count';
      syncMode();
      save(false);
    });
    sheet.body.addEventListener('input', function (event) {
      if (event.target === countInput || event.target === sizeInput) save(false);
    });
    sheet.body.addEventListener('change', function (event) {
      if (event.target === unitSelect) save(false);
    });
    if (countInput) countInput.addEventListener('blur', function () { save(false); });
    if (sizeInput) sizeInput.addEventListener('blur', function () { save(false); });
  }

  // 缓存歌曲：音频整段落到 AudioCache 并标成常驻，之后播放不再找服务器要地址
  async function musicCacheCurrent() {
    var entry = musicCurrent();
    if (!entry) { toast('先播放一首歌'); return; }
    if (entry.kept) { toast('这首已经缓存过了'); return; }
    if (entry.source !== 'url') { toast('本地文件，不用再缓存'); return; }
    var url = String(entry.src || '');
    if (!/^https?:\/\//i.test(url) || /^https?:\/\/127\.0\.0\.1/i.test(url)) {
      toast('这首暂时没有在线地址，换一首试试');
      return;
    }
    toast('正在缓存…');
    if (!entry.cover || !entry.lyrics) {
      try { await onlineAttachExtras(entry); } catch (error) { }
      persistSoon();
      musicUpdate();
    }
    var result = null;
    try { result = await nativeAsync('audioCacheKeep', [url], null, 120000); } catch (error) { result = null; }
    if (result && result.ok) {
      entry.kept = true;
      persistSoon();
      musicUpdate();
      toast('已缓存到本地');
    } else {
      toast(result && result.error ? result.error : '缓存失败，检查一下网络');
    }
  }

  // 确保这首有本地缓存，返回是否可用
  async function musicEnsureCached(entry) {
    if (!entry) return false;
    if (entry.kept) return true;
    if (entry.source !== 'url') return true;
    var url = String(entry.src || '');
    if (!/^https?:\/\//i.test(url) || /^https?:\/\/127\.0\.0\.1/i.test(url)) return false;
    var result = null;
    try { result = await nativeAsync('audioCacheKeep', [url], null, 120000); } catch (error) { result = null; }
    if (result && result.ok) {
      entry.kept = true;
      persistSoon();
      return true;
    }
    return false;
  }

  // 删除歌曲时把它的缓存一起清掉
  function musicDropCache(entry) {
    if (!entry) return;
    var url = String(entry.src || '');
    if (!/^https?:\/\//i.test(url) || /^https?:\/\/127\.0\.0\.1/i.test(url)) return;
    try { nativeAsync('audioCacheDrop', [url], null, 30000); } catch (error) { }
  }

  function openPlayLyricSheet() {
    var sample = ['晚风轻拂着旧街', '谁在唱那年的歌', '灯影落在你肩上', '夜色温柔得刚好', '原来故事还没说完', '我们就已走散', '月亮照进窗台'];
    function previewHtml(mode, lines) {
      if (mode === 'karaoke') {
        return [[0, 'left'], [1, 'right'], [2, 'left'], [3, 'right']].map(function (item) {
          return '<span class="plprev-line' + (item[0] === 0 ? ' is-cur' : '') + '" data-align="' + item[1] + '">' + sample[item[0]] + '</span>';
        }).join('');
      }
      var count = lines === 'auto' ? 5 : Math.max(1, Math.min(7, Number(lines) || 3));
      var center = Math.floor(count / 2);
      return sample.slice(0, count).map(function (text, i) {
        return '<span class="plprev-line' + (i === center ? ' is-cur' : '') + '">' + text + '</span>';
      }).join('');
    }
    var body = '<div class="lyr-set">' +
      '<div class="plprev" data-plprev></div>' +
      '<div class="lyr-set-group"><span class="lyr-set-label">模式</span><div class="lyr-chips" data-play-mode>' +
        '<button class="lyr-chip" type="button" data-play-mode-pick="scroll">滚动播放</button>' +
        '<button class="lyr-chip" type="button" data-play-mode-pick="karaoke">K歌模式</button>' +
      '</div></div>' +
      '<div class="lyr-set-group" data-play-lines-group><span class="lyr-set-label">显示行数</span><div class="lyr-chips" data-play-lines>' +
        [['auto', '自适应'], ['1', '单行'], ['3', '三行'], ['5', '五行'], ['7', '七行']].map(function (item) {
          return '<button class="lyr-chip" type="button" data-play-lines-pick="' + item[0] + '">' + item[1] + '</button>';
        }).join('') +
      '</div></div>' +
      '</div>';
    var sheet = openSheet({ title: '播放页歌词设置', body: body, className: 'more-sheet' });
    function paint() {
      var current = playLyricSettings();
      var prev = sheet.body.querySelector('[data-plprev]');
      if (prev) {
        prev.classList.toggle('is-karaoke', current.playMode === 'karaoke');
        prev.innerHTML = previewHtml(current.playMode, current.playLines);
      }
      sheet.body.querySelectorAll('[data-play-mode-pick]').forEach(function (el) {
        el.classList.toggle('is-on', el.getAttribute('data-play-mode-pick') === current.playMode);
      });
      sheet.body.querySelectorAll('[data-play-lines-pick]').forEach(function (el) {
        el.classList.toggle('is-on', el.getAttribute('data-play-lines-pick') === current.playLines);
      });
      var linesGroup = sheet.body.querySelector('[data-play-lines-group]');
      if (linesGroup) linesGroup.hidden = current.playMode === 'karaoke';
    }
    paint();
    sheet.body.addEventListener('click', function (event) {
      var mode = event.target.closest('[data-play-mode-pick]');
      if (mode) {
        playLyricSettings().playMode = mode.getAttribute('data-play-mode-pick') === 'karaoke' ? 'karaoke' : 'scroll';
        persistSoon();
        paint();
        musicUpdate();
        if (sheet.relayout) sheet.relayout();
        return;
      }
      var pick = event.target.closest('[data-play-lines-pick]');
      if (!pick) return;
      playLyricSettings().playLines = String(pick.getAttribute('data-play-lines-pick'));
      persistSoon();
      paint();
      musicUpdate();
      if (sheet.relayout) sheet.relayout();
    });
  }

  function openSpectrumSheet() {
    var chips = MUSIC_SPECTRUM_STYLES.map(function (item) {
      return '<button class="lyr-chip' + (item.id === musicSpectrumStyle() ? ' is-on' : '') + '" type="button" data-spectrum-style="' + item.id + '">' + item.label + '</button>';
    }).join('');
    var body = '<div class="lyr-set">' +
      '<div class="spec-prev" data-spectrum-prev aria-hidden="true"><canvas></canvas></div>' +
      '<div class="lyr-set-row"><span class="lyr-set-label">显示频谱</span>' +
        '<button class="lyr-switch' + (musicSpectrumEnabled() ? ' is-on' : '') + '" type="button" data-spectrum-on aria-label="显示频谱"><i></i></button></div>' +
      '<div class="lyr-set-group" data-spectrum-group><span class="lyr-set-label">外观</span><div class="lyr-chips">' + chips + '</div></div>' +
      '</div>';
    var sheet = openSheet({ title: '频谱设置', body: body, onClose: function () { musicSpectrumPreviewStop(); } });
    function paint() {
      var enabled = musicSpectrumEnabled();
      var current = musicSpectrumStyle();
      var switchEl = sheet.body.querySelector('[data-spectrum-on]');
      if (switchEl) switchEl.classList.toggle('is-on', enabled);
      var group = sheet.body.querySelector('[data-spectrum-group]');
      if (group) group.hidden = !enabled;
      var prev = sheet.body.querySelector('[data-spectrum-prev]');
      if (prev) prev.classList.toggle('is-off', !enabled);
      // 预览直接跑真正的绘制函数，样式、粗细、粒子都和播放页一致
      if (enabled) musicSpectrumPreviewStart();
      else musicSpectrumPreviewStop();
      sheet.body.querySelectorAll('[data-spectrum-style]').forEach(function (el) {
        el.classList.toggle('is-on', el.getAttribute('data-spectrum-style') === current);
      });
      var refs = musicView.refs;
      if (refs && refs.spectrum) refs.spectrum.hidden = !enabled;
      if (enabled) musicSpectrumStart();
      else musicSpectrumStop();
    }
    sheet.body.addEventListener('click', function (event) {
      if (event.target.closest('[data-spectrum-on]')) {
        musicSettings().spectrumOn = !musicSpectrumEnabled();
        persistSoon();
        paint();
        return;
      }
      var chip = event.target.closest('[data-spectrum-style]');
      if (!chip) return;
      musicSettings().spectrumStyle = chip.getAttribute('data-spectrum-style');
      persistSoon();
      paint();
    });
    paint();
  }

  function openXfadeSheet() {
    var body = '<div class="lyr-set">' +
      '<p class="lyr-set-tip">下一首开始前 X 秒与当前歌曲交叉淡化，仅在与下一首衔接时生效。</p>' +
      '<div class="lyr-set-group"><span class="lyr-set-label">淡化时长</span><div class="lyr-chips" data-xfade-group>' +
        [0, 3, 5, 10].map(function (item) {
          var label = item === 0 ? '关闭' : item + ' 秒';
          return '<button class="lyr-chip' + (musicXfadeSeconds() === item ? ' is-on' : '') + '" type="button" data-xfade="' + item + '">' + label + '</button>';
        }).join('') +
        '<button class="lyr-chip" type="button" data-xfade-custom>自定义</button>' +
      '</div></div>' +
      '<div class="lyr-set-group lyr-custom-panel" data-xfade-panel hidden>' +
        '<span class="lyr-set-label">自定义时长</span>' +
        '<div class="lyr-chips" data-xfade-preset-group>' +
          [[15, '15 秒'], [30, '30 秒'], [60, '1 分钟'], [90, '1 分 30 秒'], [120, '2 分钟'], [180, '3 分钟']].map(function (item) {
            return '<button class="lyr-chip" type="button" data-xfade-preset="' + item[0] + '">' + item[1] + '</button>';
          }).join('') +
        '</div>' +
        '<div class="lyr-range-head"><span>拖动设置</span><b data-xfade-value>' + musicSpanText(musicXfadeSeconds() || 5) + '</b></div>' +
        '<input class="lyr-range" type="range" min="1" max="180" step="1" value="' + (musicXfadeSeconds() || 5) + '" data-xfade-range>' +
        '<div class="lyr-range-scale"><span>1 秒</span><span>3 分钟</span></div>' +
        '<div class="lyr-picker-foot"><button class="button primary" type="button" data-xfade-ok>确定</button></div>' +
      '</div></div>';
    var sheet = openSheet({ title: '渐入渐出', body: body });
    var pick = { seconds: musicXfadeSeconds() || 5 };
    var syncValue = function (seconds) {
      pick.seconds = clamp(Math.round(Number(seconds) || 1), 1, 180);
      var range = sheet.body.querySelector('[data-xfade-range]');
      if (range) range.value = String(pick.seconds);
      var label = sheet.body.querySelector('[data-xfade-value]');
      if (label) label.textContent = musicSpanText(pick.seconds);
      sheet.body.querySelectorAll('[data-xfade-preset]').forEach(function (el) {
        el.classList.toggle('is-on', Number(el.getAttribute('data-xfade-preset')) === pick.seconds);
      });
    };
    sheet.body.addEventListener('click', function (event) {
      var chip = event.target.closest('[data-xfade]');
      if (chip) {
        musicSettings().crossfade = clamp(Number(chip.getAttribute('data-xfade')) || 0, 0, 180);
        persistSoon();
        sheet.close();
        toast(musicSettings().crossfade > 0 ? '已设置 ' + musicSpanText(musicSettings().crossfade) + '渐入渐出' : '已关闭渐入渐出');
        return;
      }
      var preset = event.target.closest('[data-xfade-preset]');
      if (preset) { syncValue(preset.getAttribute('data-xfade-preset')); return; }
      if (event.target.closest('[data-xfade-ok]')) {
        musicSettings().crossfade = pick.seconds;
        persistSoon();
        sheet.close();
        toast('已设置 ' + musicSpanText(pick.seconds) + '渐入渐出');
        return;
      }
      if (!event.target.closest('[data-xfade-custom]')) return;
      var panel = sheet.body.querySelector('[data-xfade-panel]');
      if (panel) panel.hidden = false;
      syncValue(musicXfadeSeconds() || 5);
      sheet.body.querySelectorAll('[data-xfade]').forEach(function (el) {
        el.classList.toggle('is-on', false);
      });
      if (event.target.closest('[data-xfade-custom]')) event.target.closest('[data-xfade-custom]').classList.add('is-on');
      // 面板展开后重新量高度，避免下方滑杆被截在屏幕外
      if (sheet.relayout) sheet.relayout();
    });
    sheet.body.addEventListener('input', function (event) {
      var range = event.target.closest('[data-xfade-range]');
      if (!range) return;
      syncValue(range.value);
    });
  }

  function openSleepSheet() {
    var info = musicSleepInfo();
    var whole = info ? info.whole === true : false;
    var action = info && info.action === 'exit' ? 'exit' : 'pause';
    var body = '<div class="lyr-set">' +
      (info ? '<p class="lyr-set-tip">定时中：' + (whole ? '播完当前歌曲后结束' : '剩余 ' + musicSleepRemainText()) + '</p>' : '') +
      '<div class="lyr-set-group"><span class="lyr-set-label">播放时长</span><div class="lyr-chips" data-sleep-min-group>' +
        [[10, '10 分钟'], [20, '20 分钟'], [30, '30 分钟'], [60, '1 小时'], [120, '2 小时'], [180, '3 小时']].map(function (item) {
          return '<button class="lyr-chip' + (item[0] === 20 ? ' is-on' : '') + '" type="button" data-sleep-min="' + item[0] + '">' + item[1] + '</button>';
        }).join('') +
        '<button class="lyr-chip" type="button" data-sleep-custom>自定义</button>' +
        (info ? '<button class=\"lyr-chip is-danger\" type=\"button\" data-sleep-cancel>关闭定时</button>' : '') +
      '</div></div>' +
      '<div class="lyr-set-group"><span class="lyr-set-label">结束时机</span><div class="lyr-chips" data-sleep-when-group>' +
        '<button class="lyr-chip' + (whole ? '' : ' is-on') + '" type="button" data-sleep-when="time">到点结束</button>' +
        '<button class="lyr-chip' + (whole ? ' is-on' : '') + '" type="button" data-sleep-when="whole">播完这首</button>' +
      '</div></div>' +
      '<div class="lyr-set-group"><span class="lyr-set-label">结束操作</span><div class="lyr-chips" data-sleep-act-group>' +
        '<button class="lyr-chip' + (action === 'exit' ? '' : ' is-on') + '" type="button" data-sleep-act="pause">仅暂停</button>' +
        '<button class="lyr-chip' + (action === 'exit' ? ' is-on' : '') + '" type="button" data-sleep-act="exit">停止并关闭软件</button>' +
      '</div></div>' +
      '<div class="lyr-set-group lyr-custom-panel" data-sleep-panel hidden>' +
        '<span class="lyr-set-label">自定义时长</span>' +
        '<div class="lyr-chips" data-sleep-preset-group>' +
          [[15, '15 分钟'], [30, '30 分钟'], [60, '1 小时'], [90, '1 小时 30 分钟'], [120, '2 小时'], [180, '3 小时']].map(function (item) {
            return '<button class="lyr-chip" type="button" data-sleep-preset="' + item[0] + '">' + item[1] + '</button>';
          }).join('') +
        '</div>' +
        '<div class="lyr-range-head"><span>拖动设置</span><b data-sleep-value>' + musicSleepDurationText(20) + '</b></div>' +
        '<input class="lyr-range" type="range" min="1" max="180" step="1" value="20" data-sleep-range>' +
        '<div class="lyr-range-scale"><span>1 分钟</span><span>3 小时</span></div>' +
        '<div class="lyr-picker-foot"><button class="button primary" type="button" data-sleep-apply>确定</button></div>' +
      '</div>' +
      '<div class="lyr-set-actions"><button class="button button-ghost" type="button" data-sleep-close>取消</button><button class="button primary" type="button" data-sleep-start>开始定时</button></div>' +
      '</div>';
    var sheet = openSheet({ title: '定时播放', body: body });
    var selected = { minutes: 20, whole: whole, action: action };
    var rangeEl = sheet.body.querySelector('[data-sleep-range]');
    var syncSleep = function (minutes) {
      selected.minutes = clamp(Math.round(Number(minutes) || 20), 1, 180);
      if (rangeEl) rangeEl.value = String(selected.minutes);
      var label = sheet.body.querySelector('[data-sleep-value]');
      if (label) label.textContent = musicSleepDurationText(selected.minutes);
      sheet.body.querySelectorAll('[data-sleep-preset]').forEach(function (el) {
        el.classList.toggle('is-on', Number(el.getAttribute('data-sleep-preset')) === selected.minutes);
      });
    };
    sheet.body.addEventListener('click', function (event) {
      var when = event.target.closest('[data-sleep-when]');
      if (when) {
        selected.whole = when.getAttribute('data-sleep-when') === 'whole';
        sheet.body.querySelectorAll('[data-sleep-when]').forEach(function (item) {
          item.classList.toggle('is-on', (item.getAttribute('data-sleep-when') === 'whole') === selected.whole);
        });
        return;
      }
      var act = event.target.closest('[data-sleep-act]');
      if (act) {
        selected.action = act.getAttribute('data-sleep-act') === 'exit' ? 'exit' : 'pause';
        sheet.body.querySelectorAll('[data-sleep-act]').forEach(function (item) {
          item.classList.toggle('is-on', item.getAttribute('data-sleep-act') === selected.action);
        });
        return;
      }
      if (event.target.closest('[data-sleep-close]')) { sheet.close(); return; }
      if (event.target.closest('[data-sleep-cancel]')) { sheet.close(); musicSleepCancel(); return; }
      if (event.target.closest('[data-sleep-start]')) {
        sheet.close();
        try { musicSleepStart(selected.minutes, selected.whole, selected.action); }
        catch (error) { toast(String(error && error.message || error)); }
        return;
      }
      var apply = event.target.closest('[data-sleep-apply]');
      if (apply) {
        selected.minutes = clamp(Math.round(Number(rangeEl && rangeEl.value) || selected.minutes), 1, 180);
        sheet.body.querySelectorAll('[data-sleep-min],[data-sleep-custom]').forEach(function (el) {
          el.classList.toggle('is-on', el.getAttribute('data-sleep-custom') !== null);
        });
        toast('已选择 ' + musicSleepDurationText(selected.minutes));
        return;
      }
      var preset = event.target.closest('[data-sleep-preset]');
      if (preset) {
        selected.minutes = clamp(Number(preset.getAttribute('data-sleep-preset')) || 20, 1, 180);
        syncSleep(selected.minutes);
        return;
      }
      var custom = event.target.closest('[data-sleep-custom]');
      if (custom) {
        var panel = sheet.body.querySelector('[data-sleep-panel]');
        if (panel) panel.hidden = false;
        syncSleep(selected.minutes);
        custom.classList.add('is-on');
        if (sheet.relayout) sheet.relayout();
        return;
      }
      var chip = event.target.closest('[data-sleep-min]');
      if (!chip) return;
      selected.minutes = Number(chip.getAttribute('data-sleep-min')) || 20;
      sheet.body.querySelectorAll('[data-sleep-min],[data-sleep-custom]').forEach(function (el) {
        el.classList.toggle('is-on', el === chip);
      });
    });
    sheet.body.addEventListener('input', function (event) {
      var range = event.target.closest('[data-sleep-range]');
      if (!range) return;
      syncSleep(range.value);
    });
  }

  function musicSeekTo(ms) {
    var target = Math.max(0, Math.round(Number(ms) || 0));
    // 拖动/跳转时原生可能短暂报 playing=false，给律动 2 秒豁免，结束后再续上
    musicPulse.holdUntil = Date.now() + 2000;
    var tries = 0;
    var attempt = function () {
      var pos = null;
      if (Native && typeof Native.musicSeek === 'function') {
        try {
          var raw = Native.musicSeek(target);
          if (raw) {
            var parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
            if (parsed && typeof parsed.position === 'number') pos = parsed.position;
          }
        } catch (error) { }
      }
      if (pos !== null && Math.abs(pos - target) <= 1400) {
        musicState.position = pos;
        musicState.completed = false;
        musicUpdate();
        musicPulseEnsure();
        return;
      }
      tries += 1;
      if (tries > 8) {
        musicState.position = target;
        musicState.completed = false;
        musicUpdate();
        musicPulseEnsure();
        return;
      }
      setTimeout(attempt, 260);
    };
    musicState.position = target;
    musicState.completed = false;
    musicUpdate();
    attempt();
  }

  function musicSetVolume(percent) {
    musicApplyGain();
    if (Native && typeof Native.musicSetVolume === 'function') {
      try { Native.musicSetVolume(clamp(Math.round(percent), 0, 100)); } catch (error) { }
    }
  }

  var MUSIC_DEMO_URL = 'https://gitee.com/dingyiyun/Star-Pick/raw/master/%E7%83%AD%E6%96%87%E4%BB%B6/%E6%BC%94%E7%A4%BA%E6%AD%8C%E5%8D%95.xsmusic';
  // Gitee 的匿名 raw 下载上限是 10MB（超过返回 403 large file require login），
  // 所以官方演示包按 6MB 分卷存放，入口换成几百字节的索引 JSON。
  var MUSIC_DEMO_INDEX_URL = 'https://gitee.com/dingyiyun/Star-Pick/raw/master/%E7%83%AD%E6%96%87%E4%BB%B6/%E6%BC%94%E7%A4%BA%E6%AD%8C%E5%8D%95.xsmusic.json';
  var MUSIC_DEMO_PAGE_URL = 'https://gitee.com/dingyiyun/Star-Pick/tree/master/%E7%83%AD%E6%96%87%E4%BB%B6';
  var MUSIC_DEMO_PART_MAX = 64;

  function musicVolumePercent() {
    if (Native && typeof Native.musicGetVolume === 'function') {
      try {
        var value = Number(Native.musicGetVolume());
        if (isFinite(value) && value >= 0) return clamp(Math.round(value), 0, 100);
      } catch (error) { }
    }
    return clamp(Math.round(Number(musicSettings().volume) || 0), 0, 100);
  }

  function musicSyncVolumeBar(fill) {
    if (!fill) return;
    var value = musicVolumePercent();
    musicSettings().volume = value;
    fill.style.width = value + '%';
  }

  function musicDemoDismiss() {
    musicSettings().demoHintHidden = true;
    persist();
    toast('已关闭演示包入口');
  }

  function musicDemoSizeText(bytes) {
    var size = Number(bytes) || 0;
    if (size <= 0) return '未知大小';
    if (size < 1024) return size + ' B';
    if (size < 1024 * 1024) return (size / 1024).toFixed(1) + ' KB';
    return (size / 1024 / 1024).toFixed(2) + ' MB';
  }

  function musicDemoParse(text) {
    var raw = String(text || '').trim();
    if (!raw) return null;
    var data = null;
    try { data = JSON.parse(raw); } catch (error) { }
    var songs = [];
    if (data && Array.isArray(data.songs)) {
      data.songs.forEach(function (song) {
        if (!song) return;
        var url = String(song.url || song.src || song.link || '').trim();
        if (!/^https?:/i.test(url)) return;
        songs.push({
          title: String(song.title || song.name || '').trim(),
          artist: String(song.artist || song.singer || '').trim(),
          url: url,
          cover: String(song.cover || '').trim(),
          lyrics: typeof song.lyrics === 'string' ? song.lyrics : ''
        });
      });
      if (songs.length) {
        return {
          name: String(data.name || '官方演示歌单').trim().slice(0, 20),
          intro: String(data.intro || '').trim().slice(0, 60),
          songs: songs
        };
      }
    }
    raw.split(/\r?\n/).forEach(function (line) {
      var text = String(line || '').trim();
      if (!text || text.charAt(0) === '#') return;
      var parts = text.split('|').map(function (item) { return String(item || '').trim(); });
      var url = '';
      if (parts.length >= 3 && /^https?:/i.test(parts[2])) url = parts[2];
      else if (parts.length >= 1 && /^https?:/i.test(parts[0])) url = parts[0];
      if (!url) return;
      songs.push({
        title: parts.length >= 3 ? parts[0] : '',
        artist: parts.length >= 3 ? parts[1] : '',
        url: url,
        cover: '',
        lyrics: ''
      });
    });
    if (!songs.length) return null;
    return { name: '官方演示歌单', intro: '来自星拾官方演示包', songs: songs };
  }

  function musicDemoImport(pack) {
    if (!pack || !pack.songs.length) return false;
    var list = null;
    musicLists().forEach(function (item) {
      if (!list && item.name === '官方演示歌单') list = item;
    });
    if (!list) {
      if (musicLists().length >= 12) { toast('歌单数量已达上限'); return false; }
      list = {
        id: uid(),
        name: '官方演示歌单',
        intro: pack.intro || '',
        cover: '',
        createdAt: Date.now(),
        sort: '',
        sortDir: 1
      };
      musicLists().push(list);
    }
    var existing = {};
    playlistEntries().forEach(function (entry) {
      var key = entry.source === 'url' ? String(entry.src || '') : String(entry.path || '');
      if (key) existing[key] = true;
    });
    var room = playlistRoom();
    if (!room) { playlistFullToast(); return false; }
    var added = 0;
    pack.songs.forEach(function (song) {
      if (added >= room) return;
      if (!song.url || existing[song.url]) return;
      existing[song.url] = true;
      state.data.playlist.push({
        id: uid(),
        listId: list.id,
        title: String(song.title || '').slice(0, 40) || '未命名音频',
        artist: String(song.artist || '').slice(0, 30),
        cover: /^data:image\//i.test(song.cover || '') ? song.cover : '',
        source: 'url',
        path: '',
        src: song.url,
        name: '',
        lyrics: String(song.lyrics || '').slice(0, MUSIC_LYRICS_LIMIT),
        duration: 0,
        addedAt: Date.now()
      });
      added += 1;
    });
    if (!added) { toast('演示歌单里没有新的音频'); return false; }
    if (added < pack.songs.length) toast('播放列表最多 ' + MUSIC_LIMIT + ' 首，本次导入 ' + added + ' 首');
    var songs = musicSongs(list.id);
    musicSettings().listId = list.id;
    musicSettings().currentId = songs[0] ? songs[0].id : '';
    musicStop();
    persist();
    musicRefresh();
    toast('已导入 ' + added + ' 首到「' + list.name + '」');
    return true;
  }

  // 把原生下载好的演示包分块读成字节：大包一次性转 base64 会撑爆 WebView 内存。
  function musicDemoReadBytes() {
    if (!Native || typeof Native.musicDemoChunk !== 'function') return null;
    var chunkSize = 1024 * 1024;
    var parts = [];
    var total = 0;
    for (var offset = 0; offset < 80 * 1024 * 1024; offset += chunkSize) {
      var base64 = '';
      try {
        base64 = String(Native.musicDemoChunk(offset, chunkSize) || '');
      } catch (error) {
        base64 = '';
      }
      if (!base64) break;
      var part = musicPackBytes(base64);
      if (!part.length) break;
      parts.push(part);
      total += part.length;
    }
    if (!parts.length) return null;
    var bytes = new Uint8Array(total);
    var at = 0;
    parts.forEach(function (part) {
      bytes.set(part, at);
      at += part.length;
    });
    return bytes;
  }

  function musicDemoSleep(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  }

  function musicDemoProgressInfo() {
    try { return JSON.parse(String(Native.musicDemoProgress() || '{}')); } catch (error) { return null; }
  }

  function musicDemoCrcHex(bytes) {
    return ('00000000' + (musicPackCrc32(bytes) >>> 0).toString(16)).slice(-8);
  }

  // 原生同一时间只跑一个下载，分卷必须串行：开始下载后轮询到 done/error/cancelled。
  async function musicDemoDownloadUrl(url, onProgress) {
    if (!url) throw new Error('下载地址为空');
    try { Native.musicDemoStart(url); } catch (error) { throw new Error('无法开始下载'); }
    for (;;) {
      await musicDemoSleep(220);
      var info = musicDemoProgressInfo();
      if (!info) throw new Error('无法读取下载状态');
      if (onProgress) onProgress(info);
      if (info.state === 'done') return info;
      if (info.state === 'cancelled') { var error = new Error('已取消下载'); error.cancelled = true; throw error; }
      if (info.state === 'error') throw new Error(info.error || '网络错误');
    }
  }

  async function musicDemoFetchIndex() {
    if (typeof Native.musicDemoContent !== 'function') return null;
    await musicDemoDownloadUrl(MUSIC_DEMO_INDEX_URL, null);
    var text = '';
    try { text = String(Native.musicDemoContent() || ''); } catch (error) { text = ''; }
    var data = null;
    try { data = JSON.parse(text); } catch (error) { return null; }
    if (!data || data.format !== 'xingshi.demo.parts' || !Array.isArray(data.parts) || !data.parts.length) return null;
    if (data.parts.length > MUSIC_DEMO_PART_MAX) return null;
    var total = 0;
    for (var i = 0; i < data.parts.length; i += 1) {
      var part = data.parts[i];
      if (!part || !part.name || !(Number(part.size) > 0)) return null;
      total += Number(part.size);
    }
    if (total <= 0 || total > 80 * 1024 * 1024) return null;
    data.base = MUSIC_DEMO_INDEX_URL.replace(/[^\/]*$/, '');
    data.size = total;
    return data;
  }


  function musicDemoDownloadFlow() {
    if (!Native || typeof Native.musicDemoStart !== 'function') {
      toast('当前版本不支持下载演示包');
      return;
    }
    var body = '<div class="music-demo-panel">' +
      '<p class="music-demo-hint" data-demo-hint>正在获取演示包信息…</p>' +
      '<div class="music-demo-bar" data-demo-bar hidden><i></i></div>' +
      '<p class="music-demo-sub" data-demo-sub></p>' +
      '<div class="music-demo-actions"><button class="button" type="button" data-demo-close>取消</button>' +
      '<button class="button" type="button" data-demo-browser hidden>用浏览器打开</button>' +
      '<button class="button primary" type="button" data-demo-start hidden>开始下载</button></div>' +
      '</div>';
    var sheet = openSheet({ title: '下载官方演示包', body: body });
    var hint = $('[data-demo-hint]', sheet.body);
    var sub = $('[data-demo-sub]', sheet.body);
    var bar = $('[data-demo-bar]', sheet.body);
    var barFill = bar ? bar.querySelector('i') : null;
    var startBtn = $('[data-demo-start]', sheet.body);
    var browserBtn = $('[data-demo-browser]', sheet.body);
    var closeBtn = $('[data-demo-close]', sheet.body);
    var timer = null;
    var phase = 'probe';
    var stopped = false;
    var index = null;
    var rawClose = sheet.close;
    var realClose = function () {
      stopped = true;
      if (timer) { clearInterval(timer); timer = null; }
      rawClose();
    };
    sheet.close = realClose;
    var setHint = function (text) { if (hint) hint.textContent = text; };
    var setSub = function (text) { if (sub) sub.textContent = text; };
    var setBar = function (percent) {
      if (!bar) return;
      bar.hidden = false;
      if (barFill) barFill.style.width = Math.max(0, Math.min(100, Number(percent) || 0)) + '%';
    };
    var fail = function (message) {
      phase = 'error';
      var text = String(message || '网络错误');
      setHint('下载失败：' + text);
      if (startBtn) startBtn.hidden = true;
      if (closeBtn) closeBtn.textContent = '关闭';
      if (bar) bar.hidden = true;
      if (browserBtn) browserBtn.hidden = !/(403|登录|10MB)/i.test(text);
    };
    var importBytes = async function (bytes) {
      setHint('正在导入演示歌单…');
      setSub('正在写入音频，请稍候');
      var done = await musicPackApply(bytes, { fileName: '演示歌单.xsmusic', reuseName: true, text: setHint });
      realClose();
      if (done.upToDate) toast('演示歌单已是最新，共 ' + done.duplicated + ' 首');
      else toast('已导入「' + done.name + '」，共 ' + done.added + ' 首' +
        (done.duplicated ? '，' + done.duplicated + ' 首已存在' : ''));
    };
    var legacyFinish = async function () {
      var bytes = null;
      try { bytes = musicDemoReadBytes(); } catch (error) { bytes = null; }
      if (bytes && bytes.length > 4 && bytes[0] === 0x50 && bytes[1] === 0x4b) {
        await importBytes(bytes);
        return;
      }
      var text = '';
      try { text = String(Native.musicDemoContent() || ''); } catch (error) { text = ''; }
      if (/require login|403/i.test(text) || (bytes && bytes.length > 0 && bytes.length < 1024)) {
        fail('源站要求登录后才能下载 10MB 以上的文件');
        return;
      }
      var pack = musicDemoParse(text);
      if (!pack) { fail('演示包内容为空或格式无法识别'); return; }
      var ok = musicDemoImport(pack);
      if (!ok) { fail('演示包没有可导入的内容'); return; }
      realClose();
    };
    var pollLegacy = function () {
      if (stopped) return;
      var info = musicDemoProgressInfo();
      if (!info) return;
      var read = Number(info.read) || 0;
      var total = Number(info.total) || 0;
      if (info.state === 'probing') { setHint('正在获取文件大小…'); return; }
      if (info.state === 'probed') {
        if (phase !== 'probe') return;
        phase = 'ready';
        setHint('演示包大小：' + musicDemoSizeText(total));
        if (startBtn) startBtn.hidden = false;
        if (closeBtn) closeBtn.textContent = '取消';
        return;
      }
      if (info.state === 'downloading') {
        phase = 'download';
        setBar(total > 0 ? (read / total) * 100 : 0);
        setHint('正在下载演示包…');
        setSub(musicDemoSizeText(read) + (total > 0 ? ' / ' + musicDemoSizeText(total) : ''));
        if (startBtn) startBtn.hidden = true;
        if (closeBtn) closeBtn.textContent = '取消下载';
        return;
      }
      if (info.state === 'done') {
        if (timer) { clearInterval(timer); timer = null; }
        setBar(100);
        setHint('下载完成，正在导入…');
        setSub(musicDemoSizeText(total || read));
        legacyFinish().catch(function (error) {
          fail(error && error.message ? error.message : '演示包无法读取');
        });
        return;
      }
      if (info.state === 'error') {
        if (timer) { clearInterval(timer); timer = null; }
        fail(info.error || '网络错误');
      }
    };
    var downloadParts = async function () {
      phase = 'download';
      if (typeof Native.musicDemoStartParts !== 'function') throw new Error('当前版本不支持分卷下载');
      var spec = JSON.stringify({ base: index.base, total: index.size, parts: index.parts });
      try { Native.musicDemoStartParts(spec); } catch (error) { throw new Error('无法开始下载'); }
      for (;;) {
        await musicDemoSleep(200);
        if (stopped) return;
        var info = musicDemoProgressInfo();
        if (!info) throw new Error('无法读取下载状态');
        var read = Number(info.read) || 0;
        var total = Number(info.total) || index.size;
        setBar(total > 0 ? (read / total) * 100 : 0);
        setSub(musicDemoSizeText(read) + ' / ' + musicDemoSizeText(total));
        if (info.state === 'done') break;
        if (info.state === 'cancelled') { var cancel = new Error('已取消下载'); cancel.cancelled = true; throw cancel; }
        if (info.state === 'error') throw new Error(info.error || '网络错误');
      }
      if (stopped) return;
      setHint('下载完成，正在校验…');
      var bytes = musicDemoReadBytes();
      if (!bytes || bytes.length !== index.size) throw new Error('演示包大小不符，请重新下载');
      if (index.crc32 && musicDemoCrcHex(bytes) !== String(index.crc32).toLowerCase()) {
        throw new Error('数据包校验失败，请重新下载');
      }
      setBar(100);
      await importBytes(bytes);
    };
    var start = async function () {
      if (startBtn) startBtn.hidden = true;
      if (closeBtn) closeBtn.textContent = '取消下载';
      try {
        if (index) {
          await downloadParts();
          return;
        }
        phase = 'download';
        setHint('正在下载演示包…');
        try { Native.musicDemoStart(MUSIC_DEMO_URL); } catch (error) { fail('无法开始下载'); return; }
        timer = setInterval(pollLegacy, 350);
      } catch (error) {
        if (error && error.cancelled) { fail('已取消下载'); return; }
        fail(error && error.message ? error.message : '网络错误');
      }
    };
    if (startBtn) startBtn.addEventListener('click', function () { start(); });
    if (browserBtn) browserBtn.addEventListener('click', function () {
      if (Native && typeof Native.openBrowser === 'function') {
        try { Native.openBrowser(MUSIC_DEMO_PAGE_URL); } catch (error) { }
      }
    });
    if (closeBtn) closeBtn.addEventListener('click', function () {
      if (phase === 'download') { try { Native.musicDemoCancel(); } catch (error) { } }
      realClose();
    });
    (async function () {
      try { index = await musicDemoFetchIndex(); } catch (error) { index = null; }
      if (stopped) return;
      if (index) {
        phase = 'ready';
        setHint('演示包大小：' + musicDemoSizeText(index.size));
        if (closeBtn) closeBtn.textContent = '取消';
        if (startBtn) startBtn.hidden = false;
        return;
      }
      try { Native.musicDemoProbe(MUSIC_DEMO_URL); } catch (error) { fail('无法连接服务器'); return; }
      timer = setInterval(pollLegacy, 350);
    })();
  }

  function musicStartTick() {
    musicStopTick();
    musicView.timer = setInterval(function () {
      if (!musicView.page || document.hidden) return;
      var status = musicStatus();
      if (!status) return;
      if (status.trackId && status.prepared && status.trackId !== musicState.trackId) {
        if (musicAdoptNative()) return;
      }
      if (musicApplyStatus(status)) {
        if (lyricEditorPlay && lyricEditorPlay.entryId === musicState.trackId) { lyricEditorReplay(); return; }
        musicStep(1, true);
        return;
      }
      musicUpdate();
    }, 500);
  }

  function musicStopTick() {
    if (musicView.timer) {
      clearInterval(musicView.timer);
      musicView.timer = 0;
    }
  }

  // Standard LRC support: [mm:ss.xx] / [mm:ss] / [mm:ss:xx], multiple time tags
  // per line (spaces between tags and tags after the text included), [offset:+-ms],
  // metadata tags, BOM / CRLF, full-width brackets, enhanced <mm:ss.xx> markup.
  var LYRIC_TIME_TAG = /\[\s*(\d{1,3})\s*[:：]\s*(\d{1,2})(?:\s*[.:：]\s*(\d{1,3}))?\s*\]/g;

  function musicLyricParse(text) {
    var src = String(text == null ? '' : text).replace(/^\uFEFF/, '');
    var offset = 0;
    var timed = [];
    var plain = [];
    src.split(/\r?\n/).forEach(function (raw) {
      var line = raw.replace(/\uFEFF/g, '').replace(/［/g, '[').replace(/］/g, ']').trim();
      if (!line) return;
      var off = line.match(/^\[\s*offset\s*:\s*([+-]?\d+)\s*\]$/i);
      if (off) {
        offset = Number(off[1]) || 0;
        return;
      }
      var tags = [];
      var rest = line.replace(LYRIC_TIME_TAG, function (all, mm, ss, frac) {
        var ms = (Number(mm) * 60 + Number(ss)) * 1000;
        if (frac) ms += Number('0.' + frac.slice(0, 3)) * 1000;
        tags.push(Math.round(ms));
        return '';
      });
      // 增强 LRC：正文里夹着 <mm:ss.xx> 逐字标签。标签后到下一个标签前是这个词，
      // 第一个标签之前的文字算行首（通常为空），一并拼进正文但不占词。
      var words = [];
      var wordRe = /<(\d{1,3}):(\d{1,2})(?:[.:](\d{1,3}))?>/g;
      var wm;
      var cursor = 0;
      var prefix = '';
      while ((wm = wordRe.exec(rest))) {
        var piece = rest.slice(cursor, wm.index);
        if (!words.length) prefix += piece;
        else words[words.length - 1].text += piece;
        var wms = (Number(wm[1]) * 60 + Number(wm[2])) * 1000;
        if (wm[3]) wms += Number('0.' + wm[3].slice(0, 3)) * 1000;
        words.push({ t: Math.round(wms), text: '' });
        cursor = wm.index + wm[0].length;
      }
      var tailText = rest.slice(cursor);
      if (words.length) words[words.length - 1].text += tailText;
      var bodyText = (words.length ? (prefix + words.map(function (w) { return w.text; }).join('')) : rest).replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
      var cleanWords = words.map(function (w) {
        return { t: Math.max(0, w.t + offset), text: String(w.text || '') };
      }).filter(function (w) { return w.text !== ''; });
      var useWords = cleanWords.length > 1 && cleanWords[0].t <= cleanWords[cleanWords.length - 1].t;
      if (tags.length) {
        if (bodyText) {
          tags.forEach(function (t) {
            timed.push({ t: Math.max(0, t + offset), text: bodyText, words: useWords ? cleanWords : null });
          });
        }
        return;
      }
      var clean = line.replace(/^(\[[a-zA-Z#]{1,12}:[^\]]*\])+/, '').replace(/\s+/g, ' ').trim();
      if (clean) plain.push({ t: -1, text: clean });

    });
    if (timed.length) {
      timed.sort(function (a, b) { return a.t - b.t; });
      var out = [];
      for (var i = 0; i < timed.length; i++) {
        var prev = out[out.length - 1];
        if (prev && prev.t === timed[i].t && prev.text === timed[i].text) continue;
        out.push(timed[i]);
      }
      return out;
    }
    return plain.slice(0, 200);
  }

  var LYRIC_CREDIT = /^\s*(作词|作曲|编曲|制作人|词|曲|op|sp|混音|母带|录音|监制|吉他|贝斯|鼓|和声|出品|发行|统筹|企划|艺人统筹|封面|文案|演唱|原唱|翻唱)\s*[:：]/i;
  var LYRIC_HEADER = /^[^-]{1,24}\s[-–]\s[^-]{1,24}[（(]/;

  function musicLyricLines(entry) {
    var raw = musicLyricParse(langLyricText(entry && entry.lyrics)).filter(function (line) {
      var text = String(line.text || '');
      return !LYRIC_CREDIT.test(text) && !LYRIC_HEADER.test(text);
    });
    // 同一时间戳连着的两行＝正文＋译文（LRC 里常见），合并成一行显示
    var lines = [];
    for (var r = 0; r < raw.length; r += 1) {
      var cur = raw[r];
      var next = raw[r + 1];
      if (next && Math.abs(Number(next.t) - Number(cur.t)) < 30 && String(next.text || '').trim() && String(next.text || '') !== String(cur.text || '')) {
        lines.push({ t: cur.t, text: cur.text, trans: String(next.text), words: cur.words || null });
        r += 1;
      } else {
        lines.push({ t: cur.t, text: cur.text, words: cur.words || null });
      }
    }
    // 外部翻译（lyricsTrans）补在没配到译文的行上：900ms 内算同一句
    var transLines = musicLyricParse(langLyricText(entry && entry.lyricsTrans));
    var withTrans = lines.map(function (line) {
      if (line.trans || !transLines.length) return line;
      var best = '';
      var bestDiff = 900;
      for (var i = 0; i < transLines.length; i += 1) {
        var diff = Math.abs(Number(transLines[i].t) - Number(line.t));
        if (diff < bestDiff) {
          bestDiff = diff;
          best = String(transLines[i].text || '');
        }
      }
      return { t: line.t, text: line.text, trans: best, words: line.words || null };
    });
    var offset = Number(entry && entry.lyricOffset) || 0;
    if (!offset) return withTrans;
    return withTrans.map(function (line) {
      return {
        t: line.t >= 0 ? Math.max(0, line.t + offset) : line.t,
        text: line.text,
        trans: line.trans,
        words: line.words ? line.words.map(function (w) { return { t: Math.max(0, w.t + offset), text: w.text }; }) : null
      };
    });
  }

  function lyricSettings() {
    if (!isObject(state.data.settings.lyric)) state.data.settings.lyric = { size: 1, family: 'sans', color: '#ffffff', blur: false, blurUser: false, blurLevel: 1.4, align: 'left', line: 1.6, nav: false };
    var cfg = state.data.settings.lyric;
    if (cfg.bilingual !== 'orig' && cfg.bilingual !== 'origOnly' && cfg.bilingual !== 'zh' && cfg.bilingual !== 'zhOnly') cfg.bilingual = 'orig';
    return cfg;
  }

  // 播放页歌词：滚动（可选行数）或 K 歌（左右两行交替）
  var PLAY_LYRIC_MODES = ['scroll', 'karaoke'];
  var PLAY_LYRIC_LINES = ['auto', '1', '3', '5', '7'];

  function playLyricSettings() {
    var cfg = lyricSettings();
    if (PLAY_LYRIC_MODES.indexOf(cfg.playMode) < 0) cfg.playMode = 'scroll';
    if (PLAY_LYRIC_LINES.indexOf(String(cfg.playLines)) < 0) cfg.playLines = 'auto';
    cfg.playLines = String(cfg.playLines);
    return cfg;
  }

  function playLyricModeLabel() {
    var cfg = playLyricSettings();
    if (cfg.playMode === 'karaoke') return 'K歌模式';
    if (cfg.playLines === 'auto') return '滚动 · 自适应';
    return '滚动 · ' + cfg.playLines + ' 行';
  }

  var MUSIC_PULSE_LEVELS = [
    { id: 'small', label: '小振幅', hint: '99% → 101%', in: 0.99, out: 1.01, ms: 380, amp: 0.04 },
    { id: 'mid', label: '中振幅', hint: '98% → 102%', in: 0.98, out: 1.02, ms: 430, amp: 0.055 },
    { id: 'large', label: '大振幅', hint: '97% → 103%', in: 0.97, out: 1.03, ms: 480, amp: 0.07 },
    { id: 'huge', label: '超大振幅', hint: '96% → 104%', in: 0.96, out: 1.04, ms: 540, amp: 0.085 }
  ];


  // 按当前能量自动选档：平缓用小、正常用中、副歌用大、紧张高潮用超大
  function musicPulseLevelFor(value, ratio) {
    if (value < 0.16) return MUSIC_PULSE_LEVELS[0];
    if (ratio < 0.92) return MUSIC_PULSE_LEVELS[0];
    if (ratio < 1.18) return MUSIC_PULSE_LEVELS[1];
    if (ratio < 1.48) return MUSIC_PULSE_LEVELS[2];
    return MUSIC_PULSE_LEVELS[3];
  }


  var LYRIC_BILINGUAL = [
    { id: 'origOnly', label: '原文' },
    { id: 'orig', label: '原文+译文' },
    { id: 'zhOnly', label: '译文' },
    { id: 'zh', label: '译文+原文' }
  ];

  function lyricCjkRatio(text) {
    var value = String(text || '');
    var hit = 0;
    var count = 0;
    for (var i = 0; i < value.length; i += 1) {
      var code = value.charCodeAt(i);
      if (code <= 32) continue;
      count += 1;
      if (code >= 0x4e00 && code <= 0x9fff) hit += 1;
    }
    return count ? hit / count : 0;
  }

  function lyricIsChinese(text) {
    return lyricCjkRatio(text) >= 0.3;
  }

  // 同一行同时有原文与中文译文时，按「歌词双语」设置拆出主行和副行
  function lyricSplitBilingual(line) {
    var text = String(line && line.text || '').trim();
    var trans = String(line && line.trans || '').trim();
    var mode = lyricSettings().bilingual;
    if (!trans) return { main: text, sub: '' };
    if (!text) return { main: trans, sub: '' };
    var textZh = lyricIsChinese(text);
    var transZh = lyricIsChinese(trans);
    if (textZh === transZh) {
      return { main: text, sub: (mode === 'origOnly' || mode === 'zhOnly') ? '' : trans };
    }
    var orig = textZh ? trans : text;
    var zh = textZh ? text : trans;
    if (mode === 'origOnly') return { main: orig, sub: '' };
    if (mode === 'zhOnly') return { main: zh, sub: '' };
    if (mode === 'zh') return { main: zh, sub: orig };
    return { main: orig, sub: zh };
  }

  function lyricOffsetOf(entry) {
    return Math.round(Number(entry && entry.lyricOffset) || 0);
  }

  var LYRIC_FONTS = {
    sans: '-apple-system, BlinkMacSystemFont, "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif',
    serif: '"Noto Serif SC", "Songti SC", "SimSun", Georgia, serif',
    mono: '"SFMono-Regular", "Cascadia Mono", "Noto Sans Mono", Consolas, monospace'
  };

  var PLAY_MODES = [
    { id: 'list', label: '列表播放', icon: 'repeat' },
    { id: 'single', label: '单曲循环', icon: 'repeat-one' },
    { id: 'shuffle', label: '随机播放', icon: 'shuffle' },
    { id: 'order', label: '顺序播放', icon: 'order' }
  ];

  function playModeIds() {
    return PLAY_MODES.map(function (mode) { return mode.id; });
  }

  function playModeInfo(id) {
    for (var i = 0; i < PLAY_MODES.length; i++) {
      if (PLAY_MODES[i].id === id) return PLAY_MODES[i];
    }
    return PLAY_MODES[0];
  }

  function musicVideoSrc(entry) {
    if (!entry || !entry.video || !entry.path) return '';
    if (!musicVideoSrc.cache) musicVideoSrc.cache = {};
    var key = String(entry.path);
    if (Object.prototype.hasOwnProperty.call(musicVideoSrc.cache, key)) return musicVideoSrc.cache[key];
    var url = '';
    try {
      if (Native && typeof Native.musicVideoUrl === 'function') url = String(Native.musicVideoUrl(key) || '');
    } catch (error) {
      url = '';
    }
    musicVideoSrc.cache[key] = url;
    return url;
  }

  function musicVideoSeek(video, seconds) {
    if (!video || !isFinite(seconds) || seconds < 0) return;
    try {
      video.currentTime = seconds;
    } catch (error) {
    }
  }

  // 频谱：原生解码当前歌曲，这里把 32 段能量画成不同外观。
  var MUSIC_SPECTRUM_STYLES = [
    { id: 'wave', label: '音波' },
    { id: 'wave2', label: '音波2' },
    { id: 'ripple', label: '波浪' },
    { id: 'galaxy', label: '细雪' }
  ];
  var MUSIC_SPECTRUM_BANDS = 32;
  var musicSpectrumView = { timer: 0, mode: '', bands: [], particles: [] };

  function musicSpectrumEnabled() {
    return musicSettings().spectrumOn !== false;
  }

  function musicSpectrumStyle() {
    var id = String(musicSettings().spectrumStyle || '');
    for (var i = 0; i < MUSIC_SPECTRUM_STYLES.length; i++) if (MUSIC_SPECTRUM_STYLES[i].id === id) return id;
    return 'wave';
  }

  function musicSpectrumStyleLabel() {
    var id = musicSpectrumStyle();
    for (var i = 0; i < MUSIC_SPECTRUM_STYLES.length; i++) if (MUSIC_SPECTRUM_STYLES[i].id === id) return MUSIC_SPECTRUM_STYLES[i].label;
    return '音波';
  }

  function musicSpectrumReset(mode) {
    var view = musicSpectrumView;
    view.mode = mode;
    view.bands = [];
    view.particles = [];
    for (var i = 0; i < MUSIC_SPECTRUM_BANDS; i++) view.bands[i] = 0;
  }

  // 真正的绘制：给一处 canvas 画当前样式的一帧；播放页与设置面板的预览共用这一份，保证预览和实际一模一样
  function musicSpectrumPaint(canvas, width, height, style, view, values) {
    if (!canvas || !width || !height) return;
    if (view.mode !== style) {
      view.mode = style;
      view.bands = view.bands || [];
      view.particles = [];
      for (var n = 0; n < MUSIC_SPECTRUM_BANDS; n++) view.bands[n] = 0;
    }
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var pixelWidth = Math.round(width * dpr);
    var pixelHeight = Math.round(height * dpr);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    var bands = view.bands;
    // 先取本帧峰值做归一化：最响的频段接近顶，安静频段掉下去，整体起伏更大
    var peak = 0;
    for (var i = 0; i < MUSIC_SPECTRUM_BANDS; i++) {
      var rawValue = values && values[i] != null ? clamp(Number(values[i]) / 100, 0, 1) : 0;
      view.peakBands = view.peakBands || [];
      view.peakBands[i] = rawValue;
      if (rawValue > peak) peak = rawValue;
    }
    var gain = peak > 0.06 ? Math.min(2.2, 1 / peak) : 1;
    for (var j = 0; j < MUSIC_SPECTRUM_BANDS; j++) {
      var level = clamp((view.peakBands[j] || 0) * gain, 0, 1);
      var target = Math.pow(level, 1.15) * 0.96;
      var prev = bands[j] || 0;
      bands[j] = prev + (target - prev) * (target > prev ? 0.34 : 0.18);
      if (bands[j] < 0.015) bands[j] = 0;
      if (bands[j] > 1) bands[j] = 1;
    }

    if (style === 'wave2') musicSpectrumWave2(ctx, width, height, bands);
    else if (style === 'ripple') musicSpectrumRipple(ctx, width, height, bands);
    else if (style === 'galaxy') musicSpectrumGalaxy(ctx, width, height, bands);
    else musicSpectrumWave(ctx, width, height, bands);
  }

  function musicSpectrumDraw() {
    if (!musicState.playing) {
      if (musicSpectrumView.idleDrawn) return;
      musicSpectrumView.idleDrawn = true;
    } else {
      musicSpectrumView.idleDrawn = false;
    }
    var refs = musicView.refs;
    if (!refs || !refs.spectrum || !refs.spectrum.isConnected) return;
    if (!musicSpectrumEnabled()) return;
    var canvas = refs.spectrum.querySelector('canvas');
    if (!canvas) return;
    var width = Math.round(refs.spectrum.clientWidth);
    var height = Math.round(refs.spectrum.clientHeight);
    if (!width || !height) return;
    var values = null;
    if (musicState.playing && !document.hidden && Native && typeof Native.musicSpectrum === 'function') {
      try {
        var raw = Native.musicSpectrum();
        var data = raw ? (typeof raw === 'string' ? JSON.parse(raw) : raw) : null;
        if (data && data.ok && data.bands && data.bands.length) values = data.bands;
      } catch (error) {
        values = null;
      }
    }
    musicSpectrumPaint(canvas, width, height, musicSpectrumStyle(), musicSpectrumView, values);
  }

  function musicSpectrumRoundRect(ctx, x, y, w, h, r) {
    if (typeof ctx.roundRect === 'function') {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, r);
      return;
    }
    ctx.beginPath();
    ctx.rect(x, y, w, h);
  }

  function musicSpectrumWave(ctx, width, height, bands) {
    var gap = 3;
    var padX = 2;
    var padY = 3;
    var usable = width - padX * 2;
    var bar = Math.max(1, (usable - gap * (bands.length - 1)) / bands.length);
    var baseY = height - padY;
    var full = baseY - padY;
    ctx.fillStyle = '#ffffff';
    for (var i = 0; i < bands.length; i++) {
      var value = bands[i];
      var h = Math.min(full, 2 + value * (full - 2));
      ctx.globalAlpha = 0.28 + value * 0.55;
      musicSpectrumRoundRect(ctx, padX + i * (bar + gap), baseY - h, bar, h, Math.min(bar / 2, 2));
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // 「音波2」：借用参考文章（HTML5 Canvas 环形频谱）的画法——等宽细线从同一条基线伸出，线宽与线距固定，
  // 只有长度随频域值变化；这里把环形拉成水平带（不排成圆），线端用平头，不做圆角、不加渐变。
  function musicSpectrumWave2(ctx, width, height, bands) {
    var padX = 2;
    var baseY = height - 3;
    var travel = Math.max(8, baseY - 5);
    var span = Math.max(1, width - padX * 2);
    var pitch = 3.5;
    var count = Math.max(48, Math.round(span / pitch));
    var step = span / count;
    var last = bands.length - 1;
    var smooth = [];
    for (var b = 0; b <= last; b++) {
      var prevBand = b > 0 ? bands[b - 1] : bands[b];
      var nextBand = b < last ? bands[b + 1] : bands[b];
      smooth[b] = prevBand * 0.25 + bands[b] * 0.5 + nextBand * 0.25;
    }
    function valueAt(ratio) {
      var t = clamp(ratio, 0, 1) * last;
      var i0 = Math.floor(t);
      var i1 = Math.min(last, i0 + 1);
      var local = t - i0;
      local = local * local * (3 - 2 * local);
      return smooth[i0] + (smooth[i1] - smooth[i0]) * local;
    }
    ctx.strokeStyle = '#ffffff';
    ctx.lineCap = 'butt';
    ctx.lineJoin = 'miter';
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    for (var i = 0; i < count; i++) {
      var value = valueAt((i + 0.5) / count);
      var len = 2 + value * (travel - 2);
      // 2px 线落在半像素上，边缘正好压在整数像素，缩放后不发虚
      var x = Math.round((padX + (i + 0.5) * step) * 2) / 2;
      ctx.moveTo(x, baseY);
      ctx.lineTo(x, baseY - len);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // 「波浪」：三层起伏的水面，轮廓由 32 段能量插值得到，再叠一条缓慢行进的波纹，让音量稳定时也有浪感；
  // 由淡到浓铺三层、顶层压一条亮边，整体压平在水平带里（不画成圆形）。
  function musicSpectrumRipple(ctx, width, height, bands) {
    var padX = 2;
    var top = 4;
    var baseY = height - 2;
    var full = Math.max(6, baseY - top);
    var span = Math.max(1, width - padX * 2);
    var last = bands.length - 1;
    var smooth = [];
    for (var b = 0; b <= last; b++) {
      var prevBand = b > 0 ? bands[b - 1] : bands[b];
      var nextBand = b < last ? bands[b + 1] : bands[b];
      smooth[b] = prevBand * 0.2 + bands[b] * 0.6 + nextBand * 0.2;
    }
    function heightAt(ratio) {
      var t = clamp(ratio, 0, 1) * last;
      var i0 = Math.floor(t);
      var i1 = Math.min(last, i0 + 1);
      var local = t - i0;
      local = local * local * (3 - 2 * local);
      return smooth[i0] + (smooth[i1] - smooth[i0]) * local;
    }
    function crestHeight(ratio, phase) {
      var energy = heightAt(ratio);
      var swell = Math.sin(ratio * Math.PI * 2 * 1.6 + phase) * (2 + energy * 9) +
        Math.sin(ratio * Math.PI * 2 * 3.4 - phase * 1.3) * (1 + energy * 4);
      var h = 3 + energy * 0.85 * full + swell;
      if (h < 1.5) h = 1.5;
      if (h > full - 2) h = full - 2;
      return h;
    }
    var tick = Date.now() / 850;
    ctx.lineJoin = 'round';
    var grad = ctx.createLinearGradient(0, baseY, 0, baseY - full);
    grad.addColorStop(0, 'rgba(255,255,255,0.05)');
    grad.addColorStop(0.6, 'rgba(255,255,255,0.14)');
    grad.addColorStop(1, 'rgba(255,255,255,0.3)');
    ctx.beginPath();
    for (var x = 0; x <= span; x += 2) {
      var h = crestHeight(x / span, tick);
      if (x === 0) ctx.moveTo(padX + x, baseY - h);
      else ctx.lineTo(padX + x, baseY - h);
    }
    ctx.lineTo(padX + span, baseY);
    ctx.lineTo(padX, baseY);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.globalAlpha = 1;
    ctx.fill();
    // 浪尖压一条亮边
    ctx.beginPath();
    for (var x2 = 0; x2 <= span; x2 += 2) {
      var h2 = crestHeight(x2 / span, tick);
      if (x2 === 0) ctx.moveTo(padX + x2, baseY - h2);
      else ctx.lineTo(padX + x2, baseY - h2);
    }
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.7;
    ctx.globalAlpha = 0.9;
    ctx.stroke();
    // 尾浪：同一曲线错开半个相位往下压 3px，给水面一点流动的反光
    ctx.beginPath();
    for (var x3 = 0; x3 <= span; x3 += 2) {
      var h3 = crestHeight(x3 / span, tick + 0.6) * 0.9 - 3;
      if (h3 < 1.5) h3 = 1.5;
      if (x3 === 0) ctx.moveTo(padX + x3, baseY - h3);
      else ctx.lineTo(padX + x3, baseY - h3);
    }
    ctx.lineWidth = 1.2;
    ctx.globalAlpha = 0.3;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  function musicSpectrumGalaxy(ctx, width, height, bands) {
    var view = musicSpectrumView;
    var count = bands.length;
    var padX = 2;
    var step = (width - padX * 2) / count;
    var baseY = height - 3;
    var travel = Math.max(6, baseY - 5);
    ctx.strokeStyle = '#ffffff';
    ctx.globalAlpha = 0.2;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (var i = 0; i < count; i++) {
      var x = padX + (i + 0.5) * step;
      var y = baseY - bands[i] * travel;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    var particles = view.particles;
    for (i = 0; i < count; i++) {
      if (bands[i] < 0.18) continue;
      if (Math.random() > bands[i] * 0.55) continue;
      particles.push({
        x: padX + (i + 0.5) * step + (Math.random() - 0.5) * step * 0.5,
        y: baseY - bands[i] * travel,
        vx: (Math.random() - 0.5) * 0.34,
        vy: -(0.22 + bands[i] * 1.05) * (0.6 + Math.random() * 0.6),
        life: 1,
        size: 0.7 + Math.random()
      });
    }
    if (particles.length > 120) particles.splice(0, particles.length - 120);
    ctx.fillStyle = '#ffffff';
    for (i = particles.length - 1; i >= 0; i--) {
      var p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.04;
      p.life -= 0.02;
      if (p.life <= 0 || p.y > baseY + 2 || p.y < 2 || p.x < 1 || p.x > width - 1) {
        particles.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = Math.max(0, p.life) * 0.85;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function musicSpectrumStart() {
    if (!musicSpectrumEnabled()) {
      musicSpectrumStop();
      return;
    }
    if (musicSpectrumView.timer) return;
    musicSpectrumReset(musicSpectrumStyle());
    musicSpectrumView.timer = setInterval(musicSpectrumDraw, 60);
  }

  function musicSpectrumStop() {
    if (musicSpectrumView.timer) {
      clearInterval(musicSpectrumView.timer);
      musicSpectrumView.timer = 0;
    }
    musicSpectrumReset('');
  }

  // 设置面板里的预览：同一套 musicSpectrumPaint + 同样的 60ms 节拍，用合成的频段值驱动
  var musicSpectrumPreview = { raf: 0, last: 0, view: null };

  function musicSpectrumPreviewBands(stamp) {
    var t = stamp / 1000;
    var out = [];
    for (var i = 0; i < MUSIC_SPECTRUM_BANDS; i++) {
      var n = i / MUSIC_SPECTRUM_BANDS;
      var v = 0.46 + 0.3 * Math.sin(t * 1.9 + n * 9.4) * Math.sin(t * 1.15 + n * 3.4);
      v += 0.16 * Math.sin(t * 4.1 + n * 15.7);
      v += 0.08 * Math.sin(t * 7.3 + n * 23.1);
      if (n > 0.84) v *= 0.62;
      out.push(clamp(v, 0.04, 0.96) * 100);
    }
    return out;
  }

  function musicSpectrumPreviewFrame(stamp) {
    if (!musicSpectrumPreview.raf) return;
    var canvas = document.querySelector('[data-spectrum-prev] canvas');
    if (!canvas) { musicSpectrumPreviewStop(); return; }
    if (stamp - musicSpectrumPreview.last >= 60) {
      musicSpectrumPreview.last = stamp;
      musicSpectrumPaint(canvas, Math.round(canvas.clientWidth), Math.round(canvas.clientHeight),
        musicSpectrumStyle(), musicSpectrumPreview.view, musicSpectrumPreviewBands(stamp));
    }
    musicSpectrumPreview.raf = requestAnimationFrame(musicSpectrumPreviewFrame);
  }

  function musicSpectrumPreviewStart() {
    musicSpectrumPreviewStop();
    musicSpectrumPreview.view = { mode: '', bands: [], particles: [], peakBands: [] };
    musicSpectrumPreview.last = 0;
    musicSpectrumPreview.raf = requestAnimationFrame(musicSpectrumPreviewFrame);
  }

  function musicSpectrumPreviewStop() {
    if (musicSpectrumPreview.raf) cancelAnimationFrame(musicSpectrumPreview.raf);
    musicSpectrumPreview.raf = 0;
  }

  function musicPageHtml(entry) {
    var cover = entry && entry.cover ? '<img src="' + esc(entry.cover) + '" alt="">' : '';
    var videoSrc = entry && entry.video ? musicVideoSrc(entry) : '';
    var coverStyle = musicCoverStyle();
    var useVinyl = !videoSrc && coverStyle === 'vinyl';
    var useCircle = !videoSrc && coverStyle === 'circle';
    var artInner = videoSrc
      ? '<video class="mp-art-video" muted playsinline preload="metadata" disablepictureinpicture disableremoteplayback tabindex="-1" src="' + esc(videoSrc) + '"' +
        (entry.cover ? ' poster="' + esc(entry.cover) + '"' : '') + '></video>'
      : (useVinyl ? musicVinylHtml(entry && entry.cover ? entry.cover : '', false)
        : (useCircle && cover ? '<span class="mp-cover-round">' + cover + '</span>'
          : cover + (cover ? '' : '<span class="mp-art-empty">' + artPlaceholder() + '</span>')));
    artInner += '<span class="mp-skeleton-cover" aria-hidden="true"></span>';
    var artist = entry && entry.artist ? esc(entry.artist) : '';
    var total = entry && entry.duration ? musicDurationText(entry.duration) : '--:--';
    var videoRatio = videoSrc && Number(entry.videoRatio) > 0 ? Number(entry.videoRatio) : 0;
    return '<div class="mp-root is-cover-' + (videoSrc ? 'square' : coverStyle) + (videoSrc ? ' is-video-song' : '') + '">' +
      '<div class="mp-bg" aria-hidden="true"></div>' +
      '<div class="mp-scrim" aria-hidden="true"></div>' +
      '<div class="mp-stage">' +
        '<div class="mp-brand"><span class="mp-brand-icon"><img src="icons/app-icon-512.png" alt=""></span><span>星拾</span></div>' +
        '<button class="mp-art' + (videoSrc ? ' is-video' : '') + (useVinyl ? ' is-vinyl' : '') + ((useCircle || useVinyl) && musicState.playing ? ' is-playing' : '') + '" id="musicArt" type="button" aria-label="封面"' +
          (videoRatio ? ' style="--mp-ratio:' + videoRatio.toFixed(4) + '"' : '') + '>' +
          artInner +
        '</button>' +
        '<div class="mp-meta">' +
          '<span class="mp-skeleton-lines" aria-hidden="true"><i class="sk-line sk-title"></i><i class="sk-line sk-sub"></i></span>' +
          '<div class="mp-title-row"><h2 class="mp-title" id="musicTitle">' + esc(entry ? (entry.title || '未命名音频') : '未在播放') + '</h2>' +
          '<button class="mp-more mp-comment" type="button" data-music-comment aria-label="评论"' + (entry && entry.online ? '' : ' hidden') + '>' + icon('comment') + '</button>' +
          '<button class="mp-more" type="button" data-music-more aria-label="更多">' + icon('more') + '</button></div>' +
          '<div class="mp-meta-row">' +
            '<p class="mp-artist" id="musicArtist">' + artist + '</p>' +
            '<div class="mp-tags" id="musicTags">' + musicTagChips(entry) + '</div>' +
          '</div>' +
        '</div>' +
        '<button class="mp-lyric" id="musicLyric" type="button" aria-label="歌词"></button>' +
        '<div class="mp-spacer"></div>' +
        '<div class="mp-progress">' +
          '<div class="mp-spectrum" id="musicSpectrum"' + (musicSpectrumEnabled() ? '' : ' hidden') + ' aria-hidden="true"><canvas></canvas></div>' +
          '<div class="mp-track" id="musicSeek"><i id="musicSeekFill"></i></div>' +
          '<div class="mp-times"><span id="musicPosition">' + (entry ? '00:00' : '--:--') + '</span>' +
          '<span class="mp-sleep" id="musicSleepLeft"></span>' +
          '<span id="musicDuration">' + total + '</span></div>' +
        '</div>' +
        '<div class="mp-controls">' +
          '<button class="mp-order" id="musicOrder" type="button" aria-label="播放顺序">' + icon(playModeInfo(musicSettings().mode).icon) + '</button>' +
          '<button class="mp-skip" id="musicPrev" type="button" aria-label="上一首">' + icon('prev', 'icon-solid') + '</button>' +
          '<button class="mp-play' + (entry ? '' : ' is-idle') + '" id="musicPlay" type="button" aria-label="播放">' + icon('play', 'icon-solid') + '</button>' +
          '<button class="mp-skip" id="musicNext" type="button" aria-label="下一首">' + icon('next', 'icon-solid') + '</button>' +
          '<button class="mp-playlist" id="musicPlaylist" type="button" aria-label="播放列表">' + icon('list') + '</button>' +
        '</div>' +
        '<div class="mp-volume">' +
          '<span class="mp-vol" aria-hidden="true">' + icon('volume-low') + '</span>' +
          '<div class="mp-track" id="musicVolume"><i id="musicVolumeFill"></i></div>' +
          '<span class="mp-vol" aria-hidden="true">' + icon('volume-high') + '</span>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function bindPressable(el) {
    if (!el) return;
    el.classList.add('pressable');
    el.addEventListener('pointerdown', function () {
      el.classList.remove('is-popping');
      el.classList.add('is-pressed');
    });
    function release() {
      if (!el.classList.contains('is-pressed')) return;
      el.classList.remove('is-pressed');
      el.classList.add('is-popping');
    }
    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);
    el.addEventListener('pointerleave', release);
    el.addEventListener('animationend', function (event) {
      if (event.animationName === 'press-pop') el.classList.remove('is-popping');
    });
  }

  function bindLongPress(el, handler) {
    if (!el) return;
    var timer = 0;
    var startX = 0;
    var startY = 0;
    var fired = false;
    function clear() {
      if (timer) { clearTimeout(timer); timer = 0; }
    }
    el.addEventListener('pointerdown', function (event) {
      fired = false;
      startX = event.clientX;
      startY = event.clientY;
      clear();
      timer = setTimeout(function () {
        timer = 0;
        fired = true;
        if (navigator.vibrate) navigator.vibrate(12);
        handler(event);
      }, 520);
    });
    el.addEventListener('pointermove', function (event) {
      if (!timer) return;
      if (Math.abs(event.clientX - startX) > 10 || Math.abs(event.clientY - startY) > 10) clear();
    });
    el.addEventListener('pointerup', clear);
    el.addEventListener('pointercancel', clear);
    el.addEventListener('pointerleave', clear);
    el.addEventListener('click', function (event) {
      if (fired) { event.preventDefault(); event.stopPropagation(); fired = false; }
    }, true);
    el.addEventListener('contextmenu', function (event) { event.preventDefault(); });
  }

  function musicBindSeek(track, handler) {
    if (!track) return;
    var active = false;
    function ratioOf(event) {
      var rect = track.getBoundingClientRect();
      var width = rect.width || 1;
      return clamp((event.clientX - rect.left) / width, 0, 1);
    }
    track.addEventListener('pointerdown', function (event) {
      active = true;
      track.classList.add('is-seeking');
      if (track.setPointerCapture) {
        try { track.setPointerCapture(event.pointerId); } catch (e) {}
      }
      handler(ratioOf(event), true);
      event.preventDefault();
    });
    track.addEventListener('pointermove', function (event) {
      if (!active) return;
      handler(ratioOf(event), true);
    });
    function finish(event) {
      if (!active) return;
      active = false;
      track.classList.remove('is-seeking');
      if (event) handler(ratioOf(event), false);
    }
    track.addEventListener('pointerup', finish);
    track.addEventListener('pointercancel', finish);
  }

  function musicRefs(body) {
    return {
      bg: $('.mp-bg', body),
      art: $('#musicArt', body),
      title: $('#musicTitle', body),
      artist: $('#musicArtist', body),
      tags: $('#musicTags', body),
      lyric: $('#musicLyric', body),
      position: $('#musicPosition', body),
      duration: $('#musicDuration', body),
      sleepLeft: $('#musicSleepLeft', body),
      seek: $('#musicSeek', body),
      spectrum: $('#musicSpectrum', body),
      seekFill: $('#musicSeekFill', body),
      volume: $('#musicVolume', body),
      volumeFill: $('#musicVolumeFill', body),
      play: $('#musicPlay', body),
      plays: $('#musicPlays', body),
      order: $('#musicOrder', body),
      playlist: $('#musicPlaylist', body),
      video: $('.mp-art-video', body)
    };
  }

  function musicBind(body) {
    var refs = musicRefs(body);
    musicView.refs = refs;
    var entry = musicCurrent();
    if (refs.tags) {
      refs.tags.addEventListener('click', function (event) {
        var chip = event.target.closest('.mp-tag');
        if (!chip) return;
        if (chip.hasAttribute('data-mq')) { openMusicQualitySheet(); return; }
        if (chip.hasAttribute('data-me')) { openMusicEffectSheet(); return; }
        if (chip.hasAttribute('data-ms')) { openMusicSourceSheet(); }
      });
    }
    musicBindSeek(refs.seek, function (ratio, dragging) {
      var total = musicState.duration || (entry && entry.duration) || 0;
      if (dragging) {
        musicView.seeking = true;
        musicView.seekMs = ratio * total;
        musicView.refs.seekFill.style.width = (ratio * 100).toFixed(2) + '%';
        musicView.refs.position.textContent = musicDurationText(musicView.seekMs);
        return;
      }
      musicView.seeking = false;
      musicSeekTo(ratio * total);
    });
    musicBindSeek(refs.volume, function (ratio, dragging) {
      musicView.refs.volumeFill.style.width = (ratio * 100).toFixed(2) + '%';
      musicSetVolume(ratio * 100);
      if (!dragging) {
        musicSettings().volume = clamp(Math.round(ratio * 100), 0, 100);
        persistSoon();
      }
    });
    musicSyncVolumeBar(refs.volumeFill);
    refs.play.addEventListener('click', musicToggle);
    $('#musicPrev', body).addEventListener('click', function () { musicStep(-1, false); });
    $('#musicNext', body).addEventListener('click', function () { musicStep(1, false); });
    if (refs.order) {
      refs.order.addEventListener('click', function () {
        var modes = playModeIds();
        var index = modes.indexOf(musicSettings().mode);
        var next = modes[(index + 1) % modes.length];
        musicSettings().mode = next;
        persistSoon();
        musicView.modeKey = '';
        musicUpdate();
      });
    }
    function showLyrics() {
      if (Date.now() - (musicView.swipeAt || 0) < 400) return;
      if (!entry) { toast('还没有歌曲'); return; }
      if (!String(entry.lyrics || '')) return;
      openLyricView();
    }
    if (refs.lyric) refs.lyric.addEventListener('click', showLyrics);
    if (refs.playlist) refs.playlist.addEventListener('click', openPlaylistPage);
    var moreButton = $('[data-music-more]', body);
    if (moreButton) moreButton.addEventListener('click', function () { openMusicMore(moreButton); });
    var commentButton = $('[data-music-comment]', body);
    if (commentButton) commentButton.addEventListener('click', openMusicComments);
    if (refs.art) {
      var artPress = null;
      var artDone = 0;
      var artPoint = function (event) {
        var touch = event.changedTouches && event.changedTouches[0];
        return touch ? { x: touch.clientX, y: touch.clientY } : { x: event.clientX, y: event.clientY };
      };
      var artStart = function (event) {
        var point = artPoint(event);
        artPress = point;
      };
      var artFinish = function (event) {
        if (!artPress) return;
        var point = artPoint(event);
        var dx = point.x - artPress.x;
        var dy = point.y - artPress.y;
        artPress = null;
        if (Date.now() - artDone < 400) return;
        if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
        artDone = Date.now();
        musicView.swipeAt = artDone;
        musicStep(dx < 0 ? 1 : -1, true);
      };
      var artMove = function (event) {
        if (!artPress || Date.now() - artDone < 400) return;
        var point = artPoint(event);
        var dx = point.x - artPress.x;
        var dy = point.y - artPress.y;
        if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
        artDone = Date.now();
        artPress = null;
        musicView.swipeAt = artDone;
        musicStep(dx < 0 ? 1 : -1, true);
      };
      refs.art.addEventListener('touchstart', artStart, { passive: true });
      refs.art.addEventListener('touchmove', artMove, { passive: true });
      refs.art.addEventListener('touchend', artFinish, { passive: true });
      refs.art.addEventListener('touchcancel', function () { artPress = null; }, { passive: true });
      refs.art.addEventListener('pointerdown', artStart);
      refs.art.addEventListener('pointermove', artMove);
      refs.art.addEventListener('pointerup', artFinish);
      refs.art.addEventListener('pointercancel', function () { artPress = null; });
    }
    bindPressable(refs.art);
    bindPressable(refs.play);
    bindPressable($('#musicPrev', body));
    bindPressable($('#musicNext', body));
    if (entry) {
      bindLongPress(refs.title, function () { musicEditMeta(entry); });
      bindLongPress(refs.artist, function () { musicEditMeta(entry); });
      bindLongPress(refs.lyric, function () {
      // 长按歌词：循环切换歌词对齐（靠左 → 居中 → 靠右），不弹提示
      var cfg = lyricSettings();
      var order = ['left', 'center', 'right'];
      var index = order.indexOf(cfg.align || 'left');
      if (index < 0) index = 0;
      cfg.align = order[(index + 1) % order.length];
      persistSoon();
      lyricApplyStyle();
      musicUpdate();
    });
    }
    if (refs.video) {
      var applyVideoRatio = function () {
        var width = refs.video.videoWidth;
        var height = refs.video.videoHeight;
        if (!(width > 0) || !(height > 0)) return;
        var ratio = Math.round(width / height * 10000) / 10000;
        if (refs.art) refs.art.style.setProperty('--mp-ratio', ratio.toFixed(4));
        // 视频比例一确定，就按新的画面高度重新排一次上下间距（否则边框与元信息会错位）
        requestAnimationFrame(function () {
          try { musicVideoSlot(); } catch (error) { }
        });
        var current = musicCurrent();
        if (!current) return;
        if (Math.abs((Number(current.videoRatio) || 0) - ratio) < 0.002) return;
        current.videoRatio = ratio;
        persistSoon();
      };
      refs.video.addEventListener('loadedmetadata', applyVideoRatio);
      refs.video.addEventListener('contextmenu', function (event) { event.preventDefault(); });
      if (refs.video.readyState >= 1) applyVideoRatio();
    }
    musicSpectrumStart();
    musicView.lyricKey = '';
    musicView.iconKey = '';
  }

  function setMarqueeText(el, text) {
    if (!el) return;
    var value = String(text == null ? '' : text);
    var inner = el.querySelector('.marquee-inner');
    if (!inner) {
      el.textContent = '';
      inner = document.createElement('span');
      inner.className = 'marquee-inner';
      el.appendChild(inner);
    }
    if (inner.textContent === value && inner.__mqAlive) return;
    if (inner.textContent !== value) inner.textContent = value;
    musicMarqueeStop(el);
    var avail = el.clientWidth;
    if (!avail) return;
    var over = inner.scrollWidth - avail;
    if (over <= 4) return;
    el.classList.add('is-marquee');
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    musicMarqueeStart(inner, over);
  }

  function musicMarqueeStop(el) {
    el.classList.remove('is-marquee');
    var inner = el.querySelector('.marquee-inner');
    if (!inner) return;
    if (inner.__mqTimer) { clearTimeout(inner.__mqTimer); inner.__mqTimer = null; }
    if (inner.__mqAnim) { try { inner.__mqAnim.cancel(); } catch (error) { } inner.__mqAnim = null; }
    inner.__mqAlive = false;
    inner.style.transform = '';
  }

  function musicMarqueeStart(inner, dist) {
    inner.__mqAlive = true;
    inner.style.transform = 'translateX(0px)';
    var speed = 55;
    var scrollMs = Math.max(3200, Math.round(dist / speed * 1000));
    var step = function () {
      if (!inner.__mqAlive || !inner.isConnected) return;
      var anim = inner.animate(
        [{ transform: 'translateX(0px)' }, { transform: 'translateX(' + (-dist) + 'px)' }],
        { duration: scrollMs, easing: 'linear', fill: 'forwards' }
      );
      inner.__mqAnim = anim;
      anim.onfinish = function () {
        if (!inner.__mqAlive) return;
        inner.__mqTimer = setTimeout(function () {
          if (!inner.__mqAlive || !inner.isConnected) return;
          inner.style.transform = 'translateX(0px)';
          try { anim.cancel(); } catch (error) { }
          inner.__mqAnim = null;
          step();
        }, 500);
      };
    };
    step();
  }

  function musicRender() {
    var page = musicView.page;
    if (!page) return;
    try { musicAutoFill(musicCurrent()); } catch (error) { }
    page.body.innerHTML = musicPageHtml(musicCurrent());
    musicBind(page.body);
    musicVideoSlot();
    musicUpdate();
    syncDesktopLyricPage();
  }

  // 视频封面按方形封面的占位居中摆放，歌曲名落在与普通歌曲相同的位置
  function musicVideoSlot() {
    var page = musicView.page;
    if (!page) return;
    var root = page.body.querySelector('.mp-root');
    if (!root) return;
    var art = root.querySelector('.mp-art');
    var meta = root.querySelector('.mp-meta');
    if (!art || !meta) return;
    if (!root.classList.contains('is-video-song')) {
      art.style.marginTop = '';
      meta.style.marginTop = '';
      return;
    }
    var slot = Math.min(window.innerWidth - 48, window.innerHeight * 0.45);
    var height = art.getBoundingClientRect().height;
    var air = height > 0 ? Math.max(0, Math.round((slot - height) / 2)) : 0;
    art.style.marginTop = (6 + air) + 'px';
    meta.style.marginTop = (14 + air) + 'px';
  }

  // 视频歌曲：画面跟着原生播放器走。视频本身静音，声音仍由 MediaPlayer 输出。
  function musicSyncVideo() {
    var refs = musicView.refs;
    if (!refs || !refs.video) return;
    var entry = musicCurrent();
    var video = refs.video;
    if (!entry || !entry.video) {
      if (!video.paused) video.pause();
      return;
    }
    var total = (musicState.duration || entry.duration || 0) / 1000;
    var target = (musicView.seeking ? musicView.seekMs : (musicState.position || 0)) / 1000;
    if (!isFinite(target) || target < 0) target = 0;
    var vd = video.duration;
    if (isFinite(vd) && vd > 0 && target > vd) target = target % vd;
    var drift = Math.abs((video.currentTime || 0) - target);
    if (musicState.playing && !musicState.loading) {
      if (drift > 0.8) musicVideoSeek(video, target);
      if (video.paused) {
        var started = video.play();
        if (started && typeof started.catch === 'function') started.catch(function () {});
      }
    } else {
      if (!video.paused) video.pause();
      if (drift > 0.3) musicVideoSeek(video, target);
    }
    if (total > 0 && target >= total - 0.1 && video.ended) musicVideoSeek(video, 0);
  }

  /* 封面律动：导入时生成的振幅包络（1 字节 / 50ms）在这里按播放位置查表，
     不申请录音权限，也不做实时 FFT，纯前端 rAF 驱动 */
  var musicPulse = { raf: 0, key: '', env: null, step: 50, lastBeat: 0, autoId: '', autoTimer: 0, pending: '', base: 0, lastTs: 0, levelId: '', holdUntil: 0, retryId: '', retryCount: 0, retryTimer: 0 };

  function musicPulseEnvelope(entry) {
    if (!entry) return null;
    // 先吃内存缓存：切后台回来时 state.data 会被持久化数据整体替换，条目上的 envelope 会丢，
    // 但已经解码过的包络还在缓存里，不能因为新条目没有字段就当作没有数据
    if (musicPulse.key === entry.id && musicPulse.env) return musicPulse.env;
    if (!entry.audioInfo || !entry.audioInfo.envelope) return null;
    try {
      var raw = atob(String(entry.audioInfo.envelope));
      var data = new Uint8Array(raw.length);
      for (var i = 0; i < raw.length; i++) data[i] = raw.charCodeAt(i);
      musicPulse.key = entry.id;
      musicPulse.env = data;
      musicPulse.step = Number(entry.audioInfo.envelopeStepMs) || 50;
      return data;
    } catch (error) {
      return null;
    }
  }

  function musicPulseStop() {
    if (musicPulse.raf) cancelAnimationFrame(musicPulse.raf);
    musicPulse.raf = 0;
    var art = document.getElementById('musicArt');
    if (art) art.classList.remove('is-beat');
  }

  function musicPulseFrame() {
    musicPulse.raf = 0;
    var keep = false;
    try { keep = musicPulseTick(); } catch (error) { keep = false; }
    if (!keep) { musicPulseStop(); return; }
    musicPulse.raf = requestAnimationFrame(musicPulseFrame);
  }

  function musicPulseTick() {
    var nowEarly = Date.now();
    if (!musicView.page || document.hidden) return false;
    if (!musicState.playing) return nowEarly < (musicPulse.holdUntil || 0);
    var cover = state.data.music.coverPulse === true && musicCoverPulseSupported();
    var entry = musicCurrent();
    var env = musicPulseEnvelope(entry);
    var value = 0;
    if (env) {
      var index = Math.floor(musicState.position / musicPulse.step);
      if (index >= 0 && index < env.length) value = env[index] / 255;
    }
    var now = nowEarly;
    var dt = musicPulse.lastTs ? Math.min(220, now - musicPulse.lastTs) : 16;
    musicPulse.lastTs = now;
    musicPulse.base = musicPulse.base ? musicPulse.base + (value - musicPulse.base) * (dt / 2000) : value;
    var base = Math.max(0.1, musicPulse.base);
    var ratio = value / base;
    var level = musicPulseLevelFor(value, ratio);
    if (level.id !== musicPulse.levelId) {
      musicPulse.levelId = level.id;
      var artLevel = document.getElementById('musicArt');
      if (artLevel) {
        artLevel.style.setProperty("--beat-in", String(level.in));
        artLevel.style.setProperty("--beat-out", String(level.out));
        artLevel.style.setProperty("--beat-ms", level.ms + "ms");
      }
    }
    if (cover) {
      var art = document.getElementById('musicArt');
      // 阈值压得很低，让整首都在动；只有接近静音才允许停
      var threshold = Math.max(0.07, base * 1.02);
      var beatNow = value >= threshold && now - musicPulse.lastBeat > 190;
      // 保底：安静段超过 0.7 秒没动过，补一下轻的，避免整段静止
      var beatIdle = now - musicPulse.lastBeat > 700 && value >= 0.03;
      if (art && (beatNow || beatIdle)) {
        musicPulse.lastBeat = now;
        art.classList.remove('is-beat');
        void art.offsetWidth;
        art.classList.add('is-beat');
      }
    }
    return true;
  }

  // 拿到可以被解码分析的本地文件：本地歌用自己的路径，在线歌用 AudioCache 里已经下完的临时/常驻缓存
  async function musicPulseFilePath(entry) {
    if (!entry) return '';
    if (!entry.online) return entry.path || '';
    var src = String(entry.src || '');
    if (!/^https?:\/\//i.test(src)) return '';
    if (/^https?:\/\/127\.0\.0\.1/i.test(src)) return '';
    try {
      var done = await nativeAsync('audioCacheDone', [src], null, 8000);
      if (done && done.done && done.path) return String(done.path);
    } catch (error) { }
    return '';
  }

  // 在线歌缓存还没下完时，边播边等：每 4 秒重试一次，最多 40 次（约 2.5 分钟）
  function musicPulseRetry(entry) {
    if (!entry) return;
    if (musicPulse.retryId !== entry.id) { musicPulse.retryId = entry.id; musicPulse.retryCount = 0; }
    if (musicPulse.retryCount >= 40) return;
    musicPulse.retryCount += 1;
    clearTimeout(musicPulse.retryTimer);
    musicPulse.retryTimer = setTimeout(function () {
      var now = musicCurrent();
      if (!now || now.id !== entry.id || !musicState.playing) return;
      musicPulsePrepare(now);
    }, 4000);
  }

  async function musicPulsePrepare(entry) {
    if (!entry) return false;
    if (entry.audioInfo && entry.audioInfo.envelope) return true;
    if (!Native || typeof Native.musicAnalyzeFileAsync !== "function") return false;
    if (musicPulse.pending) return false;
    var filePath = await musicPulseFilePath(entry);
    if (!filePath) { musicPulseRetry(entry); return false; }
    musicPulse.pending = entry.id;
    try {
      var info = await nativeAsync('musicAnalyzeFileAsync', [filePath, JSON.stringify({ envelope: 1 })], null, 300000);
      if (info && info.ok) {
        entry.audioInfo = entry.audioInfo || {};
        if (!entry.audioInfo.deep) entry.audioInfo.deep = info;
        if (info.envelope) {
          entry.audioInfo.envelope = String(info.envelope);
          entry.audioInfo.envelopeStepMs = Number(info.envelopeStepMs) || 50;
        }
        musicPulse.key = "";
        persistSoon();
        if (entry.audioInfo.envelope) { toast('节奏数据已就绪'); musicPulseEnsure(); return true; }
      }
    } catch (error) {
      toast('节奏数据生成失败');
    } finally {
      musicPulse.pending = "";
    }
    return false;
  }

  function musicPulseEnsure() {
    var on = state.data.music.coverPulse === true && musicCoverPulseSupported();
    if (!on || !musicState.playing || !musicView.page || document.hidden) { musicPulseStop(); return; }
    var entryNow = musicCurrent();
    if (entryNow && musicPulseEnvelope(entryNow)) {
      // 包络已就绪（内存缓存也算）：清掉自动分析标记，之后条目被替换掉时还能重新分析
      musicPulse.autoId = '';
    } else if (entryNow && musicPulse.autoId !== entryNow.id) {
      musicPulse.autoId = entryNow.id;
      clearTimeout(musicPulse.autoTimer);
      musicPulse.autoTimer = setTimeout(function () {
        var target = musicCurrent();
        if (!target || target.id !== entryNow.id || !musicState.playing) return;
        musicPulsePrepare(target);
      }, 1000);
    }
    if (musicPulse.raf) return;
    musicPulse.raf = requestAnimationFrame(musicPulseFrame);
  }

  // 回到前台时持久化数据会整体替换歌单对象，条目上的 envelope 可能已经不在，
  // 清掉自动分析标记让律动重新取数据，并确保心跳和 rAF 都活着
  function musicPulseResume() {
    musicPulse.autoId = '';
    musicPulse.lastTs = 0;
    musicPulse.lastBeat = 0;
    if (!musicView.page) return;
    musicStartTick();
    musicPulseEnsure();
  }

  function musicUpdate() {
    if (typeof musicGlobalEnsure === 'function') musicGlobalEnsure();
    musicPulseEnsure();
    var refs = musicView.refs;
    if (!refs || !musicView.page) return;
    if (refs.art) {
      var rootEl = refs.art.closest('.mp-root');
      if (rootEl) {
        rootEl.classList.toggle('is-loading', !!musicState.loading);
        rootEl.setAttribute('aria-busy', musicState.loading ? 'true' : 'false');
      }
    }
    var entry = musicCurrent();
    if (refs.art) {
      var coverKey = musicCoverStyle();
      var spinCover = (coverKey === 'circle' || coverKey === 'vinyl') && !(entry && entry.video);
      refs.art.classList.toggle('is-playing', spinCover && !!musicState.playing);
    }
    if (entry && refs.art && entry.cover && !entry.video) {
      // 只在封面或样式真的变化时重建，否则每次 500ms 心跳都会重建黑胶 DOM，旋转动画被迫从头开始
      var artStyle = musicCoverStyle();
      var artKey = artStyle + '|' + entry.cover;
      if (refs.art.getAttribute('data-art-key') !== artKey) {
        refs.art.setAttribute('data-art-key', artKey);
        var rebuiltArt = artStyle === 'vinyl'
          ? musicVinylHtml(entry.cover, false)
          : (artStyle === 'circle'
            ? '<span class="mp-cover-round"><img src="' + esc(entry.cover) + '" alt=""></span>'
            : '<img src="' + esc(entry.cover) + '" alt="">');
        refs.art.innerHTML = rebuiltArt + '<span class="mp-skeleton-cover" aria-hidden="true"></span>';
      }
    } else if (refs.art) {
      refs.art.removeAttribute('data-art-key');
    }
    var total = musicState.duration || (entry && entry.duration) || 0;
    var position = musicView.seeking ? musicView.seekMs : (musicState.position || 0);
    if (position > total) position = total;
    setMarqueeText(refs.title, entry ? (entry.title || '未命名音频') : '未在播放');
    var commentButton = $('[data-music-comment]', musicView.page.body);
    if (commentButton) commentButton.hidden = !(entry && entry.online);
    if (refs.artist) refs.artist.textContent = entry ? String(entry.artist || '') : '';
    if (refs.lyric) musicRefreshPlayerLyric(refs.lyric, entry, musicState.position || 0);
    if (refs.bg) {
      var bgKey = musicState.loading ? 'loading' : (entry && entry.cover ? String(entry.cover) : '');
      if (musicView.bgKey !== bgKey) {
        musicView.bgKey = bgKey;
        refs.bg.style.backgroundImage = (bgKey && bgKey !== 'loading')
          ? 'url("' + bgKey.replace(/"/g, '\\"') + '")'
          : '';
        refs.bg.classList.toggle('has-cover', !!(bgKey && bgKey !== 'loading'));
      }
    }
    refs.seekFill.style.width = (total > 0 ? clamp(position / total, 0, 1) * 100 : 0).toFixed(2) + '%';
    refs.position.textContent = entry ? (musicView.seeking ? musicDurationText(position) : musicDurationText(position)) : '--:--';
    refs.duration.textContent = total > 0 ? musicDurationText(total) : '--:--';
    if (refs.sleepLeft) {
      var sleepInfo = musicSleepInfo();
      var sleepText = sleepInfo ? (sleepInfo.whole ? '播完这首' : '剩余 ' + musicSleepRemainText()) : '';
      var nowEntry = musicCurrent();
      var hqOn = !!(nowEntry && nowEntry.online && (function (q) { return q === '无损' || q === '母带'; })(musicQualityLabel(nowEntry)));
      var showHq = hqOn && sleepText ? (Math.floor(Date.now() / 8000) % 2 === 0) : hqOn;
      if (showHq) {
        if (!refs.sleepLeft.firstElementChild) refs.sleepLeft.innerHTML = '<span class="mp-hq">高质量</span>';
      } else if (refs.sleepLeft.textContent !== sleepText) {
        refs.sleepLeft.textContent = sleepText;
      }
    }
    var iconKey = musicState.playing ? 'pause' : 'play';
    if (iconKey !== musicView.iconKey) {
      musicView.iconKey = iconKey;
      refs.play.innerHTML = icon(iconKey, 'icon-solid');
    }
    if (refs.order) {
      var mode = playModeInfo(musicSettings().mode);
      var modeKey = mode.id;
      if (modeKey !== musicView.modeKey) {
        musicView.modeKey = modeKey;
        refs.order.innerHTML = icon(mode.icon);
        refs.order.setAttribute('aria-label', mode.label);
      }
      refs.order.classList.toggle('is-on', mode.id !== 'list');
    }
    refs.play.classList.toggle('is-idle', !entry);
    refs.play.setAttribute('aria-label', musicState.playing ? '暂停' : '播放');
    var lyricText = entry ? musicLyricLine(entry, position) : '';
    var artistText = entry ? String(entry.artist || '') : '';
    if (refs.artist && refs.artist.textContent !== artistText) refs.artist.textContent = artistText;
    var tagKey = entry ? musicQualityLabel(entry) + '|' + state.data.settings.soundEffect + '|' + musicSourceLabel(entry) : '';
    if (refs.tags && tagKey !== musicView.tagKey) {
      musicView.tagKey = tagKey;
      refs.tags.innerHTML = musicTagChips(entry);
    }
    if (refs.lyric) musicRefreshPlayerLyric(refs.lyric, entry, position);
    musicSyncNotificationLine(lyricText);
    musicSyncVideo();
    if (musicLyricView.el) musicLyricViewUpdate();
    // 横屏播放器跟着 500ms 心跳一起刷新（进度、时间、歌词高亮）
    if (musicLand.el) updateMusicLandscape();
    musicPulseEnsure();
  }

  // 作词/作曲/编曲/制作人/版权等非正式歌词行：K歌与首句倒计时都不参与
  function lyricIsCreditText(text) {
    var t = String(text || '').trim();
    if (!t || t.length > 40) return false;
    return /^(作词|作曲|编曲|制作人|出品人|出品|监制|录音|混音|母带|和声|吉他|贝斯|鼓手|键盘|弦乐|发行|制作|统筹|企划|封面设计|版权|OP|SP)\s*[:：]/i.test(t)
      || /未经许可|版权归|词曲 |词：|曲：/.test(t);
  }

  function musicSetPlayerLyricBlock(el, entry, position) {
    if (!el) return;
    el.classList.add('is-block');
    el.classList.remove('is-fading');
    var cfg = playLyricSettings();
    var parsed = entry ? musicLyricLines(entry) : [];
    var timed = parsed.some(function (line) { return line.t >= 0; });
    // 滚动模式也按当前播放位置定位；这里单独算一遍，K歌分支用自己的 filtered 列表。
    var curIndex = parsed.length ? musicLyricIndex(parsed, position) : 0;
    el.classList.toggle('is-karaoke', cfg.playMode === 'karaoke');
    el.classList.remove('is-faded');
    // 逐字渐变：即使整份歌词只有逐行时间，也按行时长铺满整句
    el.__lyricLines = parsed;
    if (cfg.playMode === 'karaoke') {
      // K歌双槽：两槽始终放相邻两句（当前句 + 下一句），当前句固定在自己的槽里；
      // 偶数句在左上、奇数句在右下，唱完一句只推进一个槽，整块不滚动。
      var lines = parsed.filter(function (line) {
        var main = String(lyricSplitBilingual(line).main || '').trim();
        return main !== '' && !lyricIsCreditText(main);
      });
      var preStart = !!lines.length && position < Number(lines[0].t) - 150;
      var karaokeIndex = lines.length ? musicLyricIndex(lines, position) : -1;
      if (karaokeIndex < 0) karaokeIndex = 0;
      var curLine = lines[karaokeIndex];
      var nextLine = lines[karaokeIndex + 1];
      // 固定左右槽：显示歌词时一次排好左右顺序并存进这首歌的缓存，之后不再随
      // 时间跳变、拖动进度条改变；清理歌曲/音乐数据时随条目一起删除。
      var slots = entry && Array.isArray(entry.karaokeSlots) && entry.karaokeSlots.length === lines.length
        ? entry.karaokeSlots
        : null;
      if (!slots) {
        slots = lines.map(function (_, i) { return i % 2 === 0 ? 0 : 1; });
        if (entry) {
          entry.karaokeSlots = slots.slice(0, 600);
          persistSoon();
        }
      }
      var curRow = slots[karaokeIndex] ? 1 : 0;
      var nextRow = 1 - curRow;
      var waitFlag = '';
      var waitSec = 0;
      if (preStart && lines.length) {
        var firstGap = Math.max(0, Number(lines[0].t) - position) / 1000;
        waitSec = firstGap;
        if (firstGap > 3) {
          if (firstGap > 5) waitFlag = 'dash';
          else waitFlag = 'dot:0';
        } else if (firstGap > 0) {
          waitFlag = 'dot:' + Math.max(1, Math.min(3, Math.ceil(firstGap)));
        }
      } else if (nextLine) {
        waitSec = (Number(nextLine.t) - position) / 1000;
        var gapSec = (Number(nextLine.t) - Number(curLine.t)) / 1000;
        if (gapSec > 15 && waitSec > 0) {
          if (waitSec > 5) waitFlag = 'dash';
          else if (waitSec > 3) waitFlag = 'dot:0';
          else waitFlag = 'dot:' + Math.max(1, Math.min(3, Math.ceil(waitSec)));
        }
      }
      var faded = !preStart && !nextLine && !!curLine && position > Number(curLine.t) + 5000;
      var karaokeKey = (preStart ? 'p' : 'k') + '|' + karaokeIndex + '|' + lines.length + '|' + waitFlag + '|' + (faded ? 'f' : '');
      el.__lyricIndex = karaokeIndex;
      el.__lyricLines = lines;
      if (el.__lyricBlockKey === karaokeKey) { musicKaraokeKick(); return; }
      el.__lyricBlockKey = karaokeKey;
      function waitMarkup() {
        if (!waitFlag) return '';
        var side = nextRow === 0 ? 'is-left' : 'is-right';
        var inner = '';
        if (waitFlag === 'dash') {
          inner = '<span class="mp-wait is-dash" aria-hidden="true"><i></i><i></i><i></i></span>';
        } else {
          var lit = Math.max(0, Math.min(3, Number(waitFlag.split(':')[1]) || 0));
          inner = '<span class="mp-wait is-dot' + (lit ? ' is-run' : '') + '" aria-hidden="true">' +
            [0, 1, 2].map(function (i) { return '<i' + (i < lit ? ' class="on"' : '') + '></i>'; }).join('') +
            '</span>';
        }
        return '<span class="mp-k-wait ' + side + '">' + inner + '</span>';
      }
      function lineMarkup(slotIndex, row, isCur, extra) {
        var inRange = slotIndex >= 0 && slotIndex < lines.length;
        var text = inRange ? esc(lyricSplitBilingual(lines[slotIndex]).main) : '&nbsp;';
        return '<span class="mp-lyric-line' + (inRange && isCur ? ' is-cur' : '') + '" data-align="' + (row === 0 ? 'left' : 'right') + '">' +
          (extra || '') + '<span class="mp-lyric-text">' + text + '</span></span>';
      }
      var body;
      if (preStart) {
        // 首句之前：只显示第一句（暗色）并带等待倒计时
        body = lineMarkup(0, slots[0] ? 1 : 0, false, waitMarkup());
      } else {
        var curMarkup = lineMarkup(karaokeIndex, curRow, true);
        var nextMarkup = lineMarkup(karaokeIndex + 1, nextRow, false, waitMarkup());
        body = curRow === 0 ? curMarkup + nextMarkup : nextMarkup + curMarkup;
      }
      el.innerHTML = '<span class="mp-karaoke-stack">' + body + '</span>';
      el.classList.toggle('is-faded', faded);
      musicKaraokeKick();
      return;
    }
    var count = 0;
    if (cfg.playLines !== 'auto') count = Math.max(1, Math.min(7, Math.round(Number(cfg.playLines)) || 3));
    if (!count) {
      var height = el.clientHeight || 0;
      count = Math.max(3, Math.min(7, Math.floor((height + 4) / 22) || 3));
    }
    var start = Math.max(0, Math.min(parsed.length - count, curIndex - Math.floor(count / 2)));
    if (start < 0) start = 0;
    var window_ = parsed.slice(start, start + count);
    var key = start + '|' + count + '|' + curIndex + '|' + parsed.length;
    if (el.__lyricBlockKey === key) { musicKaraokeKick(); return; }
    el.__lyricBlockKey = key;
    el.innerHTML = window_.map(function (line, offset) {
      var i = start + offset;
      return '<span class="mp-lyric-line' + (i === curIndex ? ' is-cur' : '') + '"><span class="mp-lyric-text">' + esc(lyricSplitBilingual(line).main) + '</span></span>';
    }).join('') || '<span class="mp-lyric-line is-cur"><span class="mp-lyric-text"></span></span>';
    var curLine = el.querySelector('.mp-lyric-line.is-cur');
    if (curLine && el.scrollHeight > el.clientHeight + 2) {
      el.scrollTop = Math.max(0, curLine.offsetTop - el.clientHeight / 2 + curLine.offsetHeight / 2);
    }
    musicKaraokeKick();
  }

  function musicRefreshPlayerLyric(el, entry, position) {
    if (!el) return;
    // 播放页歌词块沿用歌词设置里的对齐（长按歌词可循环切换）
    var alignValue = lyricSettings().align || 'left';
    if (el.dataset.lvAlign !== alignValue) el.dataset.lvAlign = alignValue;
    var sunk = document.body.classList.contains('is-tabbar-sunk');
    // K歌模式始终用双槽块，不受底栏自动收起影响
    if (!sunk && playLyricSettings().playMode !== 'karaoke') {
      if (el.classList.contains('is-block')) {
        el.classList.remove('is-block');
        el.__lyricBlockKey = '';
        el.setAttribute('data-lyric', '');
        el.textContent = '';
      }
      musicSetPlayerLyric(el, entry ? musicLyricLine(entry, position) : '');
      musicKaraokeKick();
      return;
    }
    musicSetPlayerLyricBlock(el, entry, position);
  }

  function musicSetPlayerLyric(el, text) {
    if (!el) return;
    var value = String(text || '');
    if (el.getAttribute('data-lyric') === value) return;
    el.setAttribute('data-lyric', value);
    var markup = '<span class="mp-lyric-text">' + esc(value) + '</span>';
    if (el.__lyricFade) { clearTimeout(el.__lyricFade); el.__lyricFade = null; }
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      el.innerHTML = markup;
      el.classList.remove('is-fading');
      return;
    }
    el.classList.add('is-fading');
    el.__lyricFade = setTimeout(function () {
      el.innerHTML = markup;
      el.classList.remove('is-fading');
      el.__lyricFade = null;
    }, 200);
  }

  function musicLyricLine(entry, position) {
    if (!entry) return '';
    var text = String(entry.lyrics || '');
    if (!text) return '';
    var lines = musicLyricLines(entry);
    if (!lines.length) return '';
    var timed = lines.some(function (line) { return line.t >= 0; });
    if (!timed) return lyricSplitBilingual(lines[0]).main;
    var index = -1;
    for (var i = 0; i < lines.length; i++) {
      if (lines[i].t >= 0 && lines[i].t <= position + 150) index = i;
    }
    return index >= 0 && lines[index] ? lyricSplitBilingual(lines[index]).main : '';
  }


  function musicRefresh() {
    if (musicView.page) musicRender();
    else musicUpdate();
    if (musicView.playlist) renderPlaylist(musicView.playlist.body);
  }

  // ---------------- music landscape ----------------

  var musicLand = { el: null, sheet: null, refs: null, dir: 'cw', key: '', index: -1, timer: 0, watched: false, rotated: true, count: null };

  function musicLandscapeViewport() {
    return !!(window.matchMedia && window.matchMedia('(orientation: landscape)').matches);
  }

  function musicLandscapeWanted() {
    if (window.__musicLandscape === 'cw' || window.__musicLandscape === 'ccw') return window.__musicLandscape;
    return '';
  }

  function musicLandscapeRotated() {
    return !musicLandscapeViewport();
  }

  function musicSetOrientation(mode) {
    try {
      if (Native && Native.setOrientation) {
        Native.setOrientation(mode);
        return true;
      }
      nativeAsync('setOrientation', [mode], null, 5000).catch(function () { });
    } catch (error) { }
    return false;
  }

  function musicSetBarsHidden(hidden) {
    try {
      if (Native && Native.setBarHidden) {
        Native.setBarHidden(!!hidden);
        return;
      }
      nativeAsync('setBarHidden', [!!hidden], null, 5000).catch(function () { });
    } catch (error) { }
  }

  function musicToggleOrientation() {
    clearTimeout(musicLand.toggleTimer);
    if (musicLandscapeWanted()) {
      window.__musicLandscape = '';
      musicSetOrientation('portrait');
      toast('已切换竖屏');
    } else {
      window.__musicLandscape = 'cw';
      musicSetOrientation('landscape');
      toast('已切换横屏');
    }
    // 等系统转屏落定再绘制：真机跟着转，无原生转屏能力时 260ms 后用旋转布局兜底
    musicLand.toggleTimer = setTimeout(musicLandscapeSync, 260);
  }

  function musicOrientationWatch() {
    if (musicLand.watched) return;
    musicLand.watched = true;
    var onViewport = function () {
      clearTimeout(musicLand.timer);
      musicLand.timer = setTimeout(function () { musicVideoSlot(); musicLandscapeSync(); }, 240);
    };
    window.addEventListener('orientationchange', onViewport);
    window.addEventListener('resize', onViewport);
  }

  // 兼容旧的原生倾斜回调：自动转屏已关闭，这里保持空实现
  window.__nativeTilt = function () { };

  function musicLandscapeSync() {
    var wanted = (state.tab === 'music' && musicView.page) ? musicLandscapeWanted() : '';
    if (!wanted) {
      if (musicLand.el) closeMusicLandscape();
      return;
    }
    if (musicLand.el && (musicLand.dir !== wanted || musicLand.rotated !== musicLandscapeRotated())) closeMusicLandscape();
    if (!musicLand.el) openMusicLandscape(wanted);
    else updateMusicLandscape();
  }

  function musicLandCountdownCancel() {
    var count = musicLand.count;
    musicLand.count = null;
    if (!count) return;
    if (count.dots && count.dots.parentNode) count.dots.parentNode.removeChild(count.dots);
    if (count.line) count.line.classList.remove('is-counting');
    musicLand.index = -1;
  }

  function musicLandCountdown(line, index, time) {
    musicLandCountdownCancel();
    if (!line) return;
    var dots = document.createElement('span');
    dots.className = 'lv-dots';
    dots.innerHTML = '<i></i><i></i><i></i>';
    line.classList.add('is-counting');
    line.appendChild(dots);
    musicLand.count = {
      line: line,
      dots: dots,
      index: index,
      target: time,
      from: Math.max(0, time - 3000),
      shown: 3,
      started: false
    };
    musicSeekTo(Math.max(0, time - 3000));
    if (!musicState.playing) musicToggle();
  }

  function musicLandCountdownTick(position) {
    var count = musicLand.count;
    if (!count) return;
    if (!count.started && position >= count.from + 150) count.started = true;
    var remain = count.target - position;
    if (remain <= 80) {
      musicLandCountdownCancel();
      musicLand.index = -1;
      return;
    }
    if (!count.started) return;
    var dotsNow = Math.min(3, Math.max(1, Math.ceil(remain / 1000)));
    if (dotsNow !== count.shown) {
      count.shown = dotsNow;
      lyricDotsSet(count.dots, dotsNow);
    }
  }

  function musicLandscapeLyricsHtml(entry) {
    var lines = entry ? musicLyricLines(entry) : [];
    if (!lines.length) return '<div class="mpl-empty">这首歌还没有歌词</div>';
    return lines.map(function (line, i) {
      var pair = lyricSplitBilingual(line);
      return '<button class="lv-line" type="button" data-mpl-line="' + i + '" data-mpl-t="' + line.t + '">' +
      '<span class="lv-main">' + esc(pair.main) + '</span>' +
      (pair.sub ? '<span class="lv-trans">' + esc(pair.sub) + '</span>' : '') +
      '</button>';
    }).join('');
  }

  // 没有封面时的占位：软件 logo（白底圆角，深色页面上读作一枚徽章）
  function artPlaceholder() {
    return '<img class="art-logo" src="assets/logo.png" alt="">';
  }

  // 横屏封面：黑胶唱片（封面卡 + 转盘 + 唱臂）
  function musicVinylHtml(cover, sleeve) {
    if (!cover) return '<span class="mp-art-empty">' + artPlaceholder() + '</span>';
    return '' +
      '<span class="mpl-vinyl' + (sleeve === false ? ' is-disc-only' : '') + '">' +
        '<span class="mpl-vinyl-inner">' +
          '<span class="mpl-ring"></span>' +
          '<span class="mpl-platter">' +
            '<span class="mpl-disc"></span>' +
            '<span class="mpl-label" style="background-image:url(&quot;' + esc(cover) + '&quot;)"></span>' +
            '' +
          '</span>' +
          (sleeve === false ? '' : '<span class="mpl-sleeve" style="background-image:url(&quot;' + esc(cover) + '&quot;)"></span>') +
        '</span>' +
      '</span>';
  }

  function musicLandscapeHtml() {
    var entry = musicCurrent();
    var cover = entry && entry.cover ? entry.cover : '';
    var total = entry && entry.duration ? musicDurationText(entry.duration) : '--:--';
    return '' +
      '<div class="mpl-bg" data-mpl-bg aria-hidden="true"></div>' +
      '<div class="mpl-body">' +
        '<div class="mpl-left">' +
          '<span class="mp-brand mpl-brand"><span>星拾</span></span>' +
          '<button class="mp-art mpl-art' + (musicState.playing ? ' is-playing' : '') + '" type="button" data-mpl-art aria-label="歌词">' +
            musicVinylHtml(cover) +
          '</button>' +
          '<div class="mp-meta mpl-meta">' +
            '<h2 class="mp-title">' + esc(entry ? (entry.title || '未命名音频') : '未在播放') + '</h2>' +
            '<p class="mp-artist">' + esc(entry ? (entry.artist || '') : '') + '</p>' +
          '</div>' +
          '<div class="mp-progress mpl-progress">' +
            '<div class="mp-track" data-mpl-seek><i data-mpl-fill></i></div>' +
            '<div class="mp-times"><span data-mpl-pos>' + (entry ? '00:00' : '--:--') + '</span><span data-mpl-dur>' + total + '</span></div>' +
          '</div>' +
          '<div class="mp-controls mpl-controls">' +
            '<button class="mp-order" type="button" data-mpl-order aria-label="播放顺序">' + icon(playModeInfo(musicSettings().mode).icon) + '</button>' +
            '<button class="mp-skip" type="button" data-mpl-prev aria-label="上一首">' + icon('prev', 'icon-solid') + '</button>' +
            '<button class="mp-play' + (entry ? '' : ' is-idle') + '" type="button" data-mpl-play aria-label="播放">' + icon('play', 'icon-solid') + '</button>' +
            '<button class="mp-skip" type="button" data-mpl-next aria-label="下一首">' + icon('next', 'icon-solid') + '</button>' +
            '<button class="mp-playlist" type="button" data-mpl-playlist aria-label="播放列表">' + icon('list') + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="mpl-right">' +
          '<div class="mpl-lyrics" data-mpl-lyrics>' + musicLandscapeLyricsHtml(entry) + '</div>' +
        '</div>' +
      '</div>';
  }

  // 横屏歌单浮层：透明黑底，只列歌名与歌手，点一首直接切歌
  function musicLandSheetRowsHtml() {
    var songs = musicSongs();
    var current = musicState.trackId;
    return songs.map(function (item) {
      var title = item.title || '未命名音频';
      var artist = item.artist || '';
      return '<button class="mpl-sheet-row' + (item.id === current ? ' is-current' : '') + '" type="button" data-mpl-song="' + esc(item.id) + '">' +
        '<span class="mpl-sheet-title">' + esc(title) + '</span>' +
        '<span class="mpl-sheet-artist">' + esc(artist) + '</span>' +
        '</button>';
    }).join('');
  }

  function openMusicLandSheet() {
    if (musicLand.sheet) return;
    var sheet = document.createElement('div');
    sheet.className = 'mpl-sheet';
    sheet.setAttribute('data-mpl-sheet', '');
    sheet.innerHTML = '<div class="mpl-sheet-panel">' +
      '<div class="mpl-sheet-head"><span class="mpl-sheet-count">' + musicSongs().length + ' 首</span>' +
      '<button class="mpl-sheet-close" type="button" data-mpl-sheet-close aria-label="关闭">' + icon('close') + '</button></div>' +
      '<div class="mpl-sheet-list">' + musicLandSheetRowsHtml() + '</div>' +
      '</div>';
    sheet.addEventListener('click', function (event) {
      var closeBtn = event.target.closest('[data-mpl-sheet-close]');
      if (closeBtn) { closeMusicLandSheet(); return; }
      var row = event.target.closest('[data-mpl-song]');
      if (row) {
        var entry = musicEntry(row.getAttribute('data-mpl-song'));
        closeMusicLandSheet();
        if (entry) playEntry(entry);
        setTimeout(function () { try { musicLandscapeSync(); } catch (error) { } }, 0);
        return;
      }
      if (event.target === sheet) closeMusicLandSheet();
    });
    document.body.appendChild(sheet);
    musicLand.sheet = sheet;
    var currentRow = sheet.querySelector('.mpl-sheet-row.is-current');
    if (currentRow && currentRow.scrollIntoView) currentRow.scrollIntoView({ block: 'center' });
  }

  function closeMusicLandSheet() {
    if (musicLand.sheet && musicLand.sheet.parentNode) musicLand.sheet.parentNode.removeChild(musicLand.sheet);
    musicLand.sheet = null;
  }

  function cacheMusicLandRefs(el) {
    return {
      body: el.querySelector('.mpl-body'),
      bg: el.querySelector('[data-mpl-bg]'),
      art: el.querySelector('[data-mpl-art]'),
      title: el.querySelector('.mpl-left .mp-title'),
      artist: el.querySelector('.mpl-left .mp-artist'),
      seek: el.querySelector('[data-mpl-seek]'),
      fill: el.querySelector('[data-mpl-fill]'),
      pos: el.querySelector('[data-mpl-pos]'),
      dur: el.querySelector('[data-mpl-dur]'),
      play: el.querySelector('[data-mpl-play]'),
      order: el.querySelector('[data-mpl-order]'),
      lyrics: el.querySelector('[data-mpl-lyrics]'),
    };
  }

  function bindBrandTester(page) {
    if (page.body.__brandBound) return;
    page.body.__brandBound = true;
    page.body.addEventListener('click', function (event) {
      if (!event.target.closest('.mp-brand')) return;
      event.preventDefault();
      event.stopPropagation();
      musicToggleOrientation();
    });
  }

  function openMusicLandscape(dir) {
    if (musicLand.el) closeMusicLandscape();
    musicLand.dir = dir;
    var rotated = musicLandscapeRotated();
    musicLand.rotated = rotated;
    var el = document.createElement('div');
    el.className = 'mp-land dir-' + dir + (rotated ? ' is-rotated' : '');
    el.innerHTML = musicLandscapeHtml();
    document.body.appendChild(el);
    document.body.classList.add('music-landscape');
    musicLand.el = el;
    musicSetBarsHidden(true);
    musicLand.key = '';
    musicLand.index = -1;
    musicLand.refs = cacheMusicLandRefs(el);
    el.addEventListener('click', function (event) {
      if (event.target.closest('.mpl-brand')) {
        event.preventDefault();
        musicToggleOrientation();
        return;
      }
      if (event.target.closest('[data-mpl-play]')) { musicToggle(); return; }
      if (event.target.closest('[data-mpl-prev]')) { musicStep(-1); return; }
      if (event.target.closest('[data-mpl-next]')) { musicStep(1); return; }
      if (event.target.closest('[data-mpl-order]')) { musicCycleMode(); return; }
      if (event.target.closest('[data-mpl-playlist]')) { openMusicLandSheet(); return; }
      if (event.target.closest('[data-mpl-sheet-close]')) { closeMusicLandSheet(); return; }
      var landSong = event.target.closest('[data-mpl-song]');
      if (landSong) {
        var landEntry = musicEntry(landSong.getAttribute('data-mpl-song'));
        closeMusicLandSheet();
        if (landEntry) playEntry(landEntry);
        return;
      }
      if (event.target.closest('[data-mpl-sheet]')) { closeMusicLandSheet(); return; }
      if (event.target.closest('[data-mpl-art]')) { window.__musicLandscape=''; closeMusicLandscape(); try { musicSetOrientation('portrait'); } catch (error) { } showLyrics(); return; }
      var line = event.target.closest('[data-mpl-line]');
      if (line) {
        var lines = musicLyricLines(musicCurrent());
        var item = lines[Number(line.getAttribute('data-mpl-line'))];
        if (item && item.t >= 0) musicLandCountdown(line, Number(line.getAttribute('data-mpl-line')), item.t);
        return;
      }
    });
    el.addEventListener('pointerdown', function (event) {
      var seek = event.target.closest('[data-mpl-seek]');
      if (seek) {
        musicLand.drag = 'seek';
        applyLandSeek(seek, event.clientX);
        return;
      }
    });
    musicLand.moveHandler = function (event) {
      if (!musicLand.drag) return;
      var refs = musicLand.refs;
      if (!refs) return;
      if (musicLand.drag === 'seek' && refs.seek) applyLandSeek(refs.seek, event.clientX);
    };
    musicLand.upHandler = function () { musicLand.drag = ''; };
    document.addEventListener('pointermove', musicLand.moveHandler);
    document.addEventListener('pointerup', musicLand.upHandler);
    document.addEventListener('pointercancel', musicLand.upHandler);
    updateMusicLandscape();
  }


  function applyLandSeek(node, x) {
    var rect = node.getBoundingClientRect();
    var ratio = Math.max(0, Math.min(1, (x - rect.left) / rect.width));
    if (musicState.duration) musicSeekTo(Math.round(musicState.duration * ratio));
  }

  function musicCycleMode() {
    var ids = playModeIds();
    var current = musicSettings().mode;
    var next = ids[(Math.max(0, ids.indexOf(current)) + 1) % ids.length];
    musicSetMode(next);
  }

  // 播放顺序：竖屏「播放页」与横屏「唱片页」共用同一份 music.mode
  function musicSetMode(id) {
    var ids = playModeIds();
    var next = ids.indexOf(id) >= 0 ? id : ids[0];
    state.data.music.mode = next;
    persistSoon();
    var info = playModeInfo(next);
    var button = document.getElementById('musicOrder');
    if (button) {
      button.innerHTML = icon(info.icon);
      button.setAttribute('aria-label', info.label);
      button.classList.toggle('is-on', info.id !== 'list');
    }
    if (musicLand.refs && musicLand.refs.order) {
      musicLand.refs.order.innerHTML = icon(info.icon);
      musicLand.refs.order.setAttribute('data-icon', info.icon);
      musicLand.refs.order.setAttribute('aria-label', info.label);
      musicLand.refs.order.classList.toggle('is-on', info.id !== 'list');
    }
    musicUpdate();
  }

  function closeMusicLandscape() {
    if (musicLand.moveHandler) {
      document.removeEventListener('pointermove', musicLand.moveHandler);
      document.removeEventListener('pointerup', musicLand.upHandler);
      document.removeEventListener('pointercancel', musicLand.upHandler);
      musicLand.moveHandler = null;
      musicLand.upHandler = null;
    }
    musicLand.drag = '';
    musicSetBarsHidden(false);
    if (musicLand.el && musicLand.el.parentNode) musicLand.el.parentNode.removeChild(musicLand.el);
    closeMusicLandSheet();
    musicLand.el = null;
    musicLand.refs = null;
    musicLand.key = '';
    musicLand.index = -1;
    document.body.classList.remove('music-landscape');
    // 回到竖屏：整页重排一次，避免横屏期间量到的尺寸把歌词、进度条和封面带偏
    if (musicView.page) {
      musicView.lyricKey = '';
      musicView.iconKey = '';
      musicView.tagKey = '';
      musicLyricView.key = '';
      requestAnimationFrame(function () {
        try { musicRender(); } catch (error) { }
        try { lyricApplyStyle(); } catch (error) { }
        try { lyricLayout(); } catch (error) { }
      });
    }
  }


  // 横屏封面按可用高度收放：上下各留 24px，其余元素先量高度，剩下的给唱片
  function musicLandFitArt() {
    if (!musicLand.el || !musicLand.refs || !musicLand.refs.art) return;
    var left = musicLand.el.querySelector('.mpl-left');
    if (!left) return;
    var art = musicLand.refs.art;
    // 用播放器主体（不含顶部品牌行）的实际高度，旋转后也不会拿到竖屏值
    var main = musicLand.el.querySelector('.mpl-main');
    var base = main ? main.clientHeight : 0;
    if (!base) base = (window.innerHeight || document.documentElement.clientHeight || 0) - 26;
    if (!base) return;
    var mcs = window.getComputedStyle ? getComputedStyle(main || left) : null;
    var vpad = mcs ? (parseFloat(mcs.paddingTop) || 0) + (parseFloat(mcs.paddingBottom) || 0) : 0;
    var room = Math.max(48, base - vpad);
    if (musicLand.fitAt === room && musicLand.fitKey === musicLand.key) return;
    musicLand.fitKey = musicLand.key;
    // 用内容高度算：容器会被拉到整屏高，offsetHeight 量不出溢出，只能累加子项
    var cs = window.getComputedStyle ? getComputedStyle(left) : null;
    var pad = cs ? (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0) : 0;
    var gap = cs ? (parseFloat(cs.rowGap) || parseFloat(cs.gap) || 0) : 0;
    var others = 0;
    var nodes = left.children;
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i] === art) continue;
      others += nodes[i].offsetHeight || 0;
    }
    var content = pad + others + gap * Math.max(0, nodes.length - 1) + (art.offsetHeight || 220);
    var size = (art.offsetHeight || 220) + (room - content);
    size = Math.max(48, Math.min(220, Math.floor(size)));
    // 兜底：短屏 media query 等还可能加减，按实测再收几档，直到整列在可用高度内
    for (var pass = 0; pass < 8; pass++) {
      art.style.setProperty('--mpl-art', size + 'px');
      var real = pad + gap * Math.max(0, nodes.length - 1);
      for (var k = 0; k < nodes.length; k++) real += nodes[k].offsetHeight || 0;
      if (real <= room || size <= 40) break;
      size = Math.max(40, size - 4);
    }
    musicLand.fitAt = room;
    art.style.setProperty('--mpl-art', size + 'px');
  }

  function updateMusicLandscape() {
    if (!musicLand.el) return;
    if (!document.body.classList.contains('music-landscape')) document.body.classList.add('music-landscape');
    var entry = musicCurrent();
    var rotated = musicLandscapeRotated();
    var refs = musicLand.refs;
    var key = (entry ? entry.id : 'none') + '|' + (entry ? String(entry.lyrics || '').length : 0) + '|' + musicLand.dir + '|' + (rotated ? 'r' : 'n');
    if (key !== musicLand.key) {
      musicLand.key = key;
      musicLand.index = -1;
      musicLandCountdownCancel();
      musicLand.el.className = 'mp-land dir-' + musicLand.dir + (rotated ? ' is-rotated' : '');
      closeMusicLandSheet();
      musicLand.el.innerHTML = musicLandscapeHtml();
      musicLand.refs = cacheMusicLandRefs(musicLand.el);
      refs = musicLand.refs;
    }
    var cover = entry && entry.cover ? entry.cover : '';
    if (refs.bg) {
      refs.bg.style.backgroundImage = cover ? 'url("' + cover + '")' : 'none';
    }
    if (refs.art) {
      if (refs.art.getAttribute('data-cover') !== cover) {
        refs.art.setAttribute('data-cover', cover);
        refs.art.innerHTML = musicVinylHtml(cover);
      }
      refs.art.classList.toggle('is-playing', !!musicState.playing);
    }
    if (refs.title) setMarqueeText(refs.title, entry ? (entry.title || '未命名音频') : '未在播放');
    if (refs.artist) refs.artist.textContent = entry ? (entry.artist || '') : '';
    var duration = musicState.duration || (entry ? entry.duration : 0) || 0;
    var position = Math.min(musicState.position || 0, duration || 0);
    if (refs.fill) refs.fill.style.width = (duration ? Math.round(position * 1000 / duration) / 10 : 0) + '%';
    if (refs.pos) refs.pos.textContent = entry ? formatClock(position / 1000) : '--:--';
    if (refs.dur) refs.dur.textContent = duration ? formatClock(duration / 1000) : '--:--';
    if (refs.play) {
      var stateKey = musicState.playing ? 'pause' : 'play';
      if (refs.play.getAttribute('data-icon') !== stateKey) {
        refs.play.setAttribute('data-icon', stateKey);
        refs.play.innerHTML = icon(stateKey, 'icon-solid');
        refs.play.setAttribute('aria-label', musicState.playing ? '暂停' : '播放');
        refs.play.classList.toggle('is-idle', !entry);
      }
    }
    if (refs.order) {
      var orderInfo = playModeInfo(musicSettings().mode);
      if (refs.order.getAttribute('data-icon') !== orderInfo.icon) {
        refs.order.setAttribute('data-icon', orderInfo.icon);
        refs.order.innerHTML = icon(orderInfo.icon);
        refs.order.setAttribute('aria-label', orderInfo.label);
      }
    }
    musicLandCountdownTick(position);
    musicLandFitArt();
    if (musicLand.refs && musicLand.refs.art) {
      var artBox = musicLand.refs.art.getBoundingClientRect();
      var artLimit = Math.min(220, Math.floor((window.innerHeight || 0) * 0.46));
      if (artBox.width > artLimit + 1 || artBox.height > artLimit + 1) musicLand.refs.art.style.setProperty('--mpl-art', artLimit + 'px');
    }
    var lines = entry ? musicLyricLines(entry) : [];
    var index = lines.length ? musicLyricIndex(lines, position) : -1;
    if (musicLand.count) index = musicLand.count.index;
    if (refs.lyrics) {
      lyricApplyStyleTo(refs.lyrics);
      refs.lyrics.classList.toggle('has-current', index >= 0);
      if (index !== musicLand.index) {
        musicLand.index = index;
        var nodes = refs.lyrics.querySelectorAll('.lv-line');
        for (var i = 0; i < nodes.length; i++) {
          nodes[i].classList.toggle('is-current', i === index);
          nodes[i].classList.toggle('is-near', Math.abs(i - index) <= 1);
          nodes[i].classList.toggle('is-far', index >= 0 && (i < index - 3 || i > index + 8));
        }
        var cur = nodes[index];
        if (cur && refs.lyrics.scrollTo) {
          // 上面留三行：用相邻小字号行的高度换算，当前句上方可见约 3 行，剩下的高度全给下面
          var near = nodes[index - 1] || nodes[index + 1] || cur;
          var unit = near.offsetHeight || cur.offsetHeight || 1;
          refs.lyrics.scrollTo({ top: Math.max(0, cur.offsetTop - unit * 3), behavior: 'smooth' });
        }
      }
    }
  }

  // ---------------- lyric view ----------------

  var musicLyricView = {
    el: null,
    key: '',
    index: -1,
    follow: true,
    timer: 0,
    guard: 0,
    settle: 0,
    programmatic: false,
    probe: null,
    focusTop: 0,
    resize: null
  };

  function musicLyricIndex(lines, position) {
    var index = 0;
    for (var i = 0; i < lines.length; i++) {
      if (lines[i].t >= 0 && lines[i].t <= position + 150) index = i;
    }
    return index;
  }

  // ---------------- 逐字歌词（卡拉 OK 渐变） ----------------
  // 有 <mm:ss.xx> 逐字时间就按词推进，没有就按整行时间线性铺满，
  // 两种都只驱动一个 0~1 的进度变量，由 CSS 用渐变裁切文字上色。
  var musicKaraoke = { raf: 0, key: '', lines: [] };

  function musicKaraokeLines(entry) {
    if (!entry || !String(entry.lyrics || '')) return [];
    var key = entry.id + '|' + String(entry.lyrics).length + '|' + String(entry.lyricsTrans || '').length + '|' + (Number(entry.lyricOffset) || 0);
    if (key !== musicKaraoke.key) {
      musicKaraoke.key = key;
      musicKaraoke.lines = musicLyricLines(entry);
    }
    return musicKaraoke.lines;
  }

  function musicKaraokeFill(lines, index, position) {
    if (index < 0 || !lines[index] || !(lines[index].t >= 0)) return -1;
    var line = lines[index];
    var next = lines[index + 1];
    var start = line.t;
    var nextStart = next && next.t > start ? next.t : start + 5200;
    // 按字数估一个自然的唱完时间，避免两句之间隔很久时进度条慢慢爬
    var estimate = Math.min(9000, Math.max(1400, String(line.text || '').length * 230));
    var end = Math.min(nextStart, start + estimate);
    if (end - start < 500) end = start + 500;
    if (position <= start) return 0;
    var words = line.words;
    if (words && words.length > 1) {
      var total = 0;
      var i;
      for (i = 0; i < words.length; i += 1) total += Math.max(1, String(words[i].text || '').length);
      var acc = 0;
      for (i = 0; i < words.length; i += 1) {
        var len = Math.max(1, String(words[i].text || '').length);
        var wStart = words[i].t;
        var wEnd = words[i + 1] ? words[i + 1].t : Math.min(nextStart, wStart + Math.max(400, len * 260));
        if (position < wStart) break;
        if (wEnd > wStart && position < wEnd) {
          acc += (position - wStart) / (wEnd - wStart) * len;
          break;
        }
        acc += len;
      }
      return Math.min(1, Math.max(0, acc / total));
    }
    return Math.min(1, Math.max(0, (position - start) / (end - start)));
  }

  // 逐字（歌词页）：把当前句拆成单字，按字符顺序点亮，换行后继续从下一行左边开始
  function lyricKaraokePaint(view, fill) {
    if (!view || fill < 0 || !view.querySelector) return;
    var main = view.querySelector('.lv-line.is-current .lv-main');
    if (!main) return;
    if (!main.__kcRaw) main.__kcRaw = main.textContent || '';
    if (!main.querySelector('.lv-ch')) {
      var raw = String(main.__kcRaw || '');
      var html = '';
      for (var i = 0; i < raw.length; i += 1) {
        html += '<span class="lv-ch" data-ch="' + i + '">' + esc(raw.charAt(i)) + '</span>';
      }
      main.innerHTML = html;
      main.classList.add('is-kc');
      main.__kcWhole = -1;
    }
    var chars = main.querySelectorAll('.lv-ch');
    var total = chars.length;
    if (!total) return;
    var exact = Math.max(0, Math.min(1, fill)) * total;
    var whole = Math.floor(exact);
    var frac = exact - whole;
    for (var j = 0; j < total; j += 1) {
      var ch = chars[j];
      ch.classList.toggle('is-sung', j < whole);
      var singing = j === whole && frac > 0.01;
      ch.classList.toggle('is-singing', singing);
      if (singing) ch.style.setProperty('--cp', (frac * 100).toFixed(1) + '%');
    }
    main.__kcWhole = whole;
  }

  function musicKaraokeApply() {
    var entry = musicCurrent();
    var lines = entry ? musicKaraokeLines(entry) : [];
    var pos = musicView.seeking ? musicView.seekMs : (musicState.position || 0);
    if (musicState.playing && !musicView.seeking && musicState.syncAt) {
      pos += Math.min(1200, Math.max(0, Date.now() - musicState.syncAt));
    }
    var touched = 0;
    var targets = [];
    if (musicLyricView.el && musicLyricView.index >= 0) {
      targets.push({ el: musicLyricView.el, index: musicLyricView.index });
    }
    var player = musicView.refs ? musicView.refs.lyric : null;
    if (player && player.classList.contains('is-block') && player.__lyricIndex >= 0) {
      targets.push({ el: player, index: player.__lyricIndex });
    } else if (player && player.getAttribute('data-lyric')) {
      targets.push({ el: player, index: musicLyricIndex(lines, pos), single: true, timeLine: lines });
    }
    var land = document.querySelector('.mpl-lyrics');
    if (land) {
      var cur = land.querySelector('.lv-line.is-current');
      if (cur) {
        var nodes = land.querySelectorAll('.lv-line');
        targets.push({ el: land, index: Array.prototype.indexOf.call(nodes, cur) });
      }
    }
    for (var t = 0; t < targets.length; t += 1) {
      var target = targets[t];
      var fill = musicKaraokeFill(lines, target.index, pos);
      // 没有逐行时间的歌词不做渐变，保持原来的纯文本可读性
      if (target.single) {
        if (target.el.__lyricTimed !== (fill >= 0)) {
          target.el.__lyricTimed = fill >= 0;
          target.el.classList.toggle('is-karaoke', fill >= 0);
        }
      }
      target.el.style.setProperty('--kk', fill < 0 ? '0' : String(fill));
      if (target.el === musicLyricView.el) lyricKaraokePaint(target.el, fill);
      touched += 1;
    }
    return touched;
  }

  function musicKaraokeStep() {
    musicKaraoke.raf = 0;
    var touched = musicKaraokeApply();
    if (touched && musicState.playing && !document.hidden) musicKaraokeKick();
  }

  function musicKaraokeKick() {
    if (musicKaraoke.raf || document.hidden) return;
    musicKaraoke.raf = window.requestAnimationFrame(musicKaraokeStep);
  }


  function lyricViewListHtml(entry) {
    return musicLyricLines(entry).map(function (line, i) {
      var pair = lyricSplitBilingual(line);
      return '<button class="lv-line" type="button" data-lv-index="' + i + '" data-lv-t="' + line.t + '">' +
        '<span class="lv-main">' + esc(pair.main) + '</span>' +
        (pair.sub ? '<span class="lv-trans">' + esc(pair.sub) + '</span>' : '') +
        '</button>';
    }).join('');
  }

  // 单行高度用只含一个字符的探针行量取：探针不会换行，因此焦点槽位不会因为
  // 某句歌词折行、或首行恰好是长句而被撑高。
  function lyricUnitHeight() {
    var view = musicLyricView;
    if (!view.el) return 0;
    if (!view.probe || view.probe.parentNode !== view.el) {
      var probe = document.createElement('span');
      probe.className = 'lv-line lv-probe';
      probe.setAttribute('aria-hidden', 'true');
      probe.textContent = '1';
      view.el.appendChild(probe);
      view.probe = probe;
    }
    return view.probe.offsetHeight || 0;
  }

  function lyricLayout() {
    var view = musicLyricView;
    if (!view.el) return;
    var box = $('.lyric-view-lines', view.el);
    if (!box) return;
    var lineH = lyricUnitHeight() || view.lineH || 40;
    view.lineH = lineH;
    /* 焦点槽位：当前行顶边固定在距离列表顶部 lineH * 3 + 10 的位置，
       也就是上方保留三行给已唱过的歌词。 */
    var boxH = box.clientHeight || 0;
    if (boxH > lineH * 3) {
      var portrait = window.innerWidth <= window.innerHeight;
      view.focusTop = Math.round(boxH * (portrait ? 0.20 : 0.30));
      view.focusTop = Math.max(Math.round(lineH * 1.2), Math.min(view.focusTop, Math.round(boxH - lineH * 1.8)));
    } else {
      view.focusTop = Math.round(lineH * 3 + 10);
    }
    box.style.paddingTop = view.focusTop + 'px';
    box.style.paddingBottom = Math.max(lineH * 2, boxH - view.focusTop - lineH) + 'px';
  }

  // 未唱到的部分用同色低透明度，颜色来自歌词设置，不写死白色
  function lyricUnsungColor(color) {
    var value = String(color || '#ffffff').trim();
    var m = value.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
    if (m) {
      var hex = m[1];
      if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
      var r = parseInt(hex.slice(0, 2), 16);
      var g = parseInt(hex.slice(2, 4), 16);
      var b = parseInt(hex.slice(4, 6), 16);
      return 'rgba(' + r + ',' + g + ',' + b + ',0.34)';
    }
    var rgb = value.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
    if (rgb) return 'rgba(' + rgb[1] + ',' + rgb[2] + ',' + rgb[3] + ',0.34)';
    return 'rgba(255,255,255,0.34)';
  }

  function lyricApplyStyleTo(el) {
    if (!el) return;
    var cfg = lyricSettings();
    el.style.setProperty('--lv-scale', String(cfg.size));
    el.style.setProperty('--lv-color', cfg.color);
    el.style.setProperty('--lv-unsung', lyricUnsungColor(cfg.color));
    el.style.setProperty('--lv-font', LYRIC_FONTS[cfg.family] || LYRIC_FONTS.sans);
    var blurLevel = Number(cfg.blurLevel);
    if (!isFinite(blurLevel) || blurLevel < 0.6) blurLevel = 1.4;
    el.style.setProperty('--lv-blur', blurLevel.toFixed(1) + 'px');
    el.style.setProperty('--lv-align', cfg.align || 'left');
    el.dataset.lvAlign = cfg.align || 'left';
    var lineHeight = Number(cfg.line);
    if (!isFinite(lineHeight) || lineHeight < 1.2) lineHeight = 1.6;
    el.style.setProperty('--lv-line', String(lineHeight));
    el.classList.toggle('is-blurred', cfg.blur === true);
  }

  function lyricApplyStyle() {
    var view = musicLyricView;
    if (!view.el) return;
    lyricApplyStyleTo(view.el);
    view.el.classList.toggle('is-nav-on', lyricSettings().nav === true);
  }

  function lyricScrollToCurrent(smooth) {
    var view = musicLyricView;
    if (!view.el) return;
    var box = $('.lyric-view-lines', view.el);
    if (!box) return;
    var line = $('.lv-line.is-current', box);
    if (!line) return;
    view.programmatic = true;
    var focus = view.focusTop || Math.round((view.lineH || 40) * 3 + 10);
    /* 用视口矩形求当前行顶边在滚动内容里的坐标：与它自己折几行、
       与前一句是否折行都无关，落点只由 focus 决定。 */
    var offsetInBox = line.getBoundingClientRect().top - box.getBoundingClientRect().top;
    var top = Math.max(0, Math.round(box.scrollTop + offsetInBox - focus));
    if (typeof box.scrollTo === 'function') {
      try { box.scrollTo({ top: top, behavior: smooth ? 'smooth' : 'auto' }); }
      catch (error) { box.scrollTop = top; }
    } else {
      box.scrollTop = top;
    }
    /* 平滑滚动落定后再校正一次：滚动动画的终点由浏览器决定，
       中途若有行高变化就会差几个像素，这里按实际矩形把焦点行校回槽位。 */
    clearTimeout(view.settle);
    if (view.settleEnd) {
      box.removeEventListener('scrollend', view.settleEnd);
      view.settleEnd = null;
    }
    var settleFocus = function () {
      if (view.settleEnd) {
        box.removeEventListener('scrollend', view.settleEnd);
        view.settleEnd = null;
      }
      clearTimeout(view.settle);
      view.settle = 0;
      var cur = $('.lv-line.is-current', box);
      if (!cur || !view.follow) return;
      var drift = cur.getBoundingClientRect().top - box.getBoundingClientRect().top;
      var want = Math.max(0, Math.round(box.scrollTop + drift - focus));
      if (Math.abs(box.scrollTop - want) > 1) box.scrollTop = want;
    };
    if (smooth && 'onscrollend' in box) {
      view.settleEnd = settleFocus;
      box.addEventListener('scrollend', settleFocus);
    }
    view.settle = setTimeout(settleFocus, smooth ? 560 : 0);
    clearTimeout(view.guard);
    view.guard = setTimeout(function () { view.programmatic = false; }, smooth ? 700 : 80);
  }

  function lyricDotsSet(node, count) {
    if (!node) return;
    var html = '';
    for (var i = 0; i < count; i++) html += '<i></i>';
    node.innerHTML = html;
  }

  function lyricFinishCountdown() {
    var view = musicLyricView;
    view.countdown = null;
    view.locked = -1;
    view.follow = true;
    view.index = -1;
    if (view.dots && view.dots.parentNode) view.dots.parentNode.removeChild(view.dots);
    view.dots = null;
    var counting = view.el ? $('.lv-line.is-counting', view.el) : null;
    if (counting) counting.classList.remove('is-counting');
  }

  function lyricCancelCountdown() {
    lyricFinishCountdown();
  }

  function lyricStartCountdown(line, index, time) {
    var view = musicLyricView;
    lyricCancelCountdown();
    view.locked = index;
    view.follow = false;
    clearTimeout(view.timer);
    line.classList.add('is-counting');
    var dots = document.createElement('span');
    dots.className = 'lv-dots';
    dots.innerHTML = '<i></i><i></i><i></i>';
    line.appendChild(dots);
    view.dots = dots;
    var from = Math.max(0, time - 3000);
    view.countdown = { target: time, from: from, started: false, shown: 3, at: Date.now() };
    if (!musicState.playing) musicToggle();
    musicSeekTo(from);
    musicLyricViewUpdate();
    lyricScrollToCurrent(true);
  }

  function musicLyricViewUpdate() {
    var view = musicLyricView;
    if (!view.el) return;
    var entry = musicCurrent();
    if (!entry || !String(entry.lyrics || '')) { closeLyricView(); return; }
    var lines = musicLyricLines(entry);
    var box = $('.lyric-view-lines', view.el);
    if (!box) return;
    var cfg = lyricSettings();
    var key = entry.id + ':' + lines.length + ':' + String(entry.lyrics).length + ':' + lyricOffsetOf(entry) + ':' + cfg.size + ':' + cfg.family + ':' + cfg.color + ':' + (cfg.blur ? 1 : 0) + ':' + Number(cfg.line || 1.6);
    if (!lines.length) { closeLyricView(); return; }
    if (key !== view.key) {
      view.key = key;
      view.index = -1;
      box.innerHTML = lyricViewListHtml(entry);
      var strong = $('.lyric-view-copy strong', view.el);
      var small = $('.lyric-view-copy small', view.el);
      var art = $('.lyric-view-art', view.el);
      if (strong) setMarqueeText(strong, entry.title || '未命名音频');
      if (small) small.textContent = entry.artist || '';
      if (art) art.innerHTML = entry.cover ? '<img src="' + esc(entry.cover) + '" alt="">' : artPlaceholder();
      var bg = $('.lyric-view-bg', view.el);
      if (bg) {
        bg.style.backgroundImage = entry.cover ? 'url("' + String(entry.cover).replace(/"/g, '\\"') + '")' : '';
      }
      lyricApplyStyle();
      lyricLayout();
      view.follow = view.locked < 0;
      view.fresh = true;
      if (view.follow) lyricScrollToCurrent(false);
    }
    var playBtn = $('.lyric-view-play', view.el);
    if (playBtn) {
      var playIcon = musicState.playing ? 'pause' : 'play';
      if (playIcon !== view.playIcon) {
        view.playIcon = playIcon;
        playBtn.innerHTML = playIcon === 'pause' ? icon('pause', 'icon-solid') : icon('play');
        playBtn.setAttribute('aria-label', musicState.playing ? '暂停' : '播放');
      }
    }
    var position = musicView.seeking ? musicView.seekMs : (musicState.position || 0);
    var cd = view.countdown;
    if (cd) {
      var posMs = Number(position) || 0;
      if (!cd.started) {
        if (posMs >= cd.from + 150) cd.started = true;
        else if (Date.now() - cd.at > 7000) { lyricFinishCountdown(); cd = null; }
      }
      if (cd && cd.started) {
        var remain = cd.target - posMs;
        var dotsNow = remain <= 80 ? 0 : Math.min(3, Math.max(1, Math.ceil(remain / 1000)));
        if (dotsNow !== cd.shown) { cd.shown = dotsNow; lyricDotsSet(view.dots, dotsNow); }
        if (dotsNow === 0) { lyricFinishCountdown(); cd = null; }
      }
    }
    var timed = lines.some(function (line) { return line.t >= 0; });
    var index = view.locked >= 0 ? view.locked : (timed ? musicLyricIndex(lines, position) : -1);
    view.el.classList.toggle('has-current', index >= 0);
    view.el.classList.toggle('is-static', !timed);
    if (index !== view.index) {
      var nodes = box.querySelectorAll('.lv-line');
      var current = box.querySelector('.lv-line.is-current');
      if (current) current.classList.remove('is-current');
      var near = box.querySelectorAll('.lv-line.is-near');
      for (var i = 0; i < near.length; i++) near[i].classList.remove('is-near');
      view.index = index;
      if (index >= 0 && nodes[index]) {
        nodes[index].classList.add('is-current');
        if (nodes[index - 1]) nodes[index - 1].classList.add('is-near');
        if (nodes[index + 1]) nodes[index + 1].classList.add('is-near');
      }
      if (view.follow) {
        lyricScrollToCurrent(index >= 0 && !view.fresh);
        view.fresh = false;
      }
    }
    musicKaraokeKick();
  }

  function closeLyricView() {
    var view = musicLyricView;
    lyricCancelCountdown();
    if (view.timer) clearTimeout(view.timer);
    if (view.guard) clearTimeout(view.guard);
    if (view.settle) clearTimeout(view.settle);
    view.timer = 0;
    view.guard = 0;
    view.settle = 0;
    view.programmatic = false;
    view.follow = true;
    view.index = -1;
    view.locked = -1;
    view.key = '';
    view.probe = null;
    window.removeEventListener('resize', view.resize || lyricLayout);
    view.resize = null;
    if (!view.el) return;
    view.el.remove();
    view.el = null;
    document.body.classList.remove('is-lyric-view');
    // 从歌词页返回后先把底栏弹出来，停在播放页 6 秒后再自动沉回去
    musicTabbarRise();
    syncMusicTabbar(true);
  }

  function lyricShiftLabel(ms) {
    var seconds = ms / 1000;
    return (seconds > 0 ? '+' : seconds < 0 ? '-' : '±') + Math.abs(seconds).toFixed(1) + 's';
  }

  

  var LYRIC_SIZE_STEPS = [0.72, 0.86, 0.95, 1, 1.18, 1.38, 1.62];

  function openLyricSettings() {
    var cfg = lyricSettings();
    function freshCfg() { cfg = lyricSettings(); return cfg; }
    var entry = musicCurrent();
    var fontOpts = [{ v: 'sans', l: '系统' }, { v: 'serif', l: '衬线' }, { v: 'mono', l: '等宽' }];
    var colorOpts = ['#ffffff', '#ffe6a7', '#a9c8f5', '#b8f0cf', '#ffc9d6'];
    var offset = lyricOffsetOf(entry);
    var html = '<div class="lyr-set">' +
      '<div class="lyr-set-group"><span class="lyr-set-label">歌词双语</span><div class="lyr-chips" data-lyr-bilingual-group>' +
        LYRIC_BILINGUAL.map(function (item) {
          return '<button class="lyr-chip' + ((cfg.bilingual || 'orig') === item.id ? ' is-on' : '') + '" type="button" data-lyr-bilingual="' + item.id + '">' + item.label + '</button>';
        }).join('') + '</div></div>' +
      '<div class="lyr-set-group"><span class="lyr-set-label">歌词大小</span>' +
        '<input class="lyr-range" type="range" min="0.72" max="1.62" step="0.05" value="' + cfg.size + '" data-lyr-range aria-label="歌词大小">' +
        '<div class="lyr-range-ticks"><span>小</span><span>标准</span><span>大</span></div>' +
      '</div>' +
      '<div class="lyr-set-group"><span class="lyr-set-label">歌词位置</span><div class="lyr-chips" data-lyr-align-group>' +
        [['left', '靠左'], ['center', '居中'], ['right', '靠右']].map(function (item) {
          return '<button class="lyr-chip' + ((cfg.align || 'left') === item[0] ? ' is-on' : '') + '" type="button" data-lyr-align="' + item[0] + '">' + item[1] + '</button>';
        }).join('') + '</div></div>' +
      '<div class="lyr-set-group"><span class="lyr-set-label">行间距</span>' +
        '<input class="lyr-range" type="range" min="1.2" max="2.4" step="0.1" value="' + Number(cfg.line || 1.6).toFixed(1) + '" data-lyr-line aria-label="行间距">' +
        '<div class="lyr-range-ticks"><span>紧凑</span><span>标准</span><span>宽松</span></div>' +
      '</div>' +
      '<div class="lyr-set-group"><span class="lyr-set-label">歌词时间</span>' +
        '<div class="lyr-shift">' +
          '<button class="lyr-chip" type="button" data-lyr-shift="100">+0.1</button>' +
          '<button class="lyr-chip" type="button" data-lyr-shift="500">+0.5</button>' +
          '<button class="lyr-shift-value" type="button" data-lyr-shift-reset data-lyr-shift-value aria-label="恢复默认时间">' + lyricShiftLabel(offset) + '</button>' +
          '<button class="lyr-chip" type="button" data-lyr-shift="-100">-0.1</button>' +
          '<button class="lyr-chip" type="button" data-lyr-shift="-500">-0.5</button>' +
        '</div>' +
      '</div>' +
      '<div class="lyr-set-group"><span class="lyr-set-label">歌词字体</span><div class="lyr-chips" data-lyr-font-group>' +
        fontOpts.map(function (item) {
          return '<button class="lyr-chip' + (item.v === cfg.family ? ' is-on' : '') + '" type="button" data-lyr-family="' + item.v + '">' + item.l + '</button>';
        }).join('') + '</div></div>' +
      '<div class="lyr-set-group"><span class="lyr-set-label">歌词颜色</span><div class="lyr-colors">' +
        colorOpts.map(function (color) {
          return '<button class="lyr-color' + (color === cfg.color ? ' is-on' : '') + '" type="button" data-lyr-color="' + color + '" style="background:' + color + '"></button>';
        }).join('') +
        '<button class="lyr-color lyr-color-custom" type="button" data-lyr-wheel-toggle aria-label="自定义颜色"><span>自定义</span></button>' +
      '</div></div>' +
      '<div class="lyr-set-row"><span class="lyr-set-label">非焦点模糊</span>' +
        '<button class="lyr-switch' + (cfg.blur === true ? ' is-on' : '') + '" type="button" data-lyr-blur aria-label="非焦点模糊"><i></i></button>' +
      '</div>' +
      '<div class="lyr-set-row lyr-blur-level"' + (cfg.blur === true ? '' : ' hidden') + ' data-lyr-blur-row>' +
        '<span class="lyr-set-label">模糊程度</span>' +
        '<div class="lyr-blur-range">' +
          '<input class="lyr-range" type="range" min="0.6" max="4" step="0.2" value="' + Number(cfg.blurLevel || 1.4).toFixed(1) + '" data-lyr-blur-range aria-label="模糊程度">' +
        '</div>' +
      '</div>' +
      '<div class="lyr-set-row"><span class="lyr-set-label">显示切歌按钮</span>' +
        '<button class="lyr-switch' + (cfg.nav === true ? ' is-on' : '') + '" type="button" data-lyr-nav-toggle aria-label="显示切歌按钮"><i></i></button>' +
      '</div>' +
    '</div>';
    var sheet = openSheet({ title: '歌词设置', body: html });
    var body = sheet.body;
    body.addEventListener('input', function (event) {
      if (event.target.closest('[data-lyr-line]')) {
        freshCfg();
        var lineValue = Number(event.target.value);
        if (!isFinite(lineValue)) return;
        cfg.line = clamp(lineValue, 1.2, 2.4);
        refresh(true);
        return;
      }
      if (!event.target.closest('[data-lyr-blur-range]')) return;
      freshCfg();
      var value = Number(event.target.value);
      if (!isFinite(value)) return;
      cfg.blurLevel = clamp(value, 0.6, 4);
      refresh();
    });
    body.addEventListener('click', function (event) {
      var bilingualBtn = event.target.closest('[data-lyr-bilingual]');
      if (bilingualBtn) {
        freshCfg();
        cfg.bilingual = bilingualBtn.getAttribute('data-lyr-bilingual') || 'orig';
        var bilingualGroup = body.querySelectorAll('[data-lyr-bilingual]');
        for (var b = 0; b < bilingualGroup.length; b += 1) {
          bilingualGroup[b].classList.toggle('is-on', bilingualGroup[b] === bilingualBtn);
        }
        musicView.lyricKey = '';
        refresh(true);
        try { musicUpdate(); } catch (error) { }
        return;
      }
      var alignBtn = event.target.closest('[data-lyr-align]');
      if (alignBtn) {
        freshCfg();
        cfg.align = alignBtn.getAttribute('data-lyr-align') || 'left';
        var alignGroup = body.querySelectorAll('[data-lyr-align]');
        for (var i = 0; i < alignGroup.length; i += 1) {
          alignGroup[i].classList.toggle('is-on', alignGroup[i] === alignBtn);
        }
        refresh(true);
        return;
      }
      var navToggle = event.target.closest('[data-lyr-nav-toggle]');
      if (navToggle) {
        freshCfg();
        cfg.nav = cfg.nav !== true;
        navToggle.classList.toggle('is-on', cfg.nav);
        persistSoon();
        lyricApplyStyle();
      }
    });
    function refresh(reflow) {
      freshCfg();
      persistSoon();
      var view = musicLyricView;
      if (!view.el) return;
      if (!reflow) {
        lyricApplyStyle();
        return;
      }
      var box = view.el.querySelector('.lyric-view-lines');
      var keep = box ? box.scrollTop : 0;
      view.key = '';
      lyricApplyStyle();
      lyricLayout();
      musicLyricViewUpdate();
      if (box) box.scrollTop = keep;
      lyricScrollToCurrent(false);
    }
    function markColor(color) {
      var group = body.querySelectorAll('[data-lyr-color]');
      var matched = false;
      for (var i = 0; i < group.length; i++) {
        var on = group[i].getAttribute('data-lyr-color') === color;
        if (on) matched = true;
        group[i].classList.toggle('is-on', on);
      }
      var custom = body.querySelector('[data-lyr-wheel-toggle]');
      if (custom) custom.classList.toggle('is-on', !matched);
    }
    markColor(cfg.color);
    var range = body.querySelector('[data-lyr-range]');
    var sizeValue = body.querySelector('[data-lyr-size-value]');
    if (range) {
      var pressValue = null;
      var pressX = 0;
      range.addEventListener('pointerdown', function (event) {
        pressValue = Number(range.value) || 1;
        pressX = event.clientX;
      });
      range.addEventListener('pointerup', function (event) {
        if (pressValue === null) return;
        var moved = Math.abs((Number(range.value) || 1) - pressValue) > 0.001 || Math.abs(event.clientX - pressX) > 6;
        pressValue = null;
        if (moved) return;
        var rect = range.getBoundingClientRect();
        var ratio = rect.width > 0 ? clamp((event.clientX - rect.left) / rect.width, 0, 1) : 0.5;
        var raw = 0.72 + ratio * 0.9;
        var nearest = LYRIC_SIZE_STEPS[0];
        for (var i = 1; i < LYRIC_SIZE_STEPS.length; i++) {
          if (Math.abs(LYRIC_SIZE_STEPS[i] - raw) < Math.abs(nearest - raw)) nearest = LYRIC_SIZE_STEPS[i];
        }
        cfg.size = nearest;
        range.value = String(nearest);
        range.dispatchEvent(new Event('input', { bubbles: true }));
      });
      range.addEventListener('input', function () {
        freshCfg();
        cfg.size = clamp(Number(range.value) || 1, 0.72, 1.62);
        refresh(true);
      });
    }
    body.addEventListener('click', function (event) {
      var fontBtn = event.target.closest('[data-lyr-family]');
      if (fontBtn) {
        cfg.family = fontBtn.getAttribute('data-lyr-family');
        var fontGroup = body.querySelectorAll('[data-lyr-family]');
        for (var j = 0; j < fontGroup.length; j++) fontGroup[j].classList.toggle('is-on', fontGroup[j] === fontBtn);
        refresh();
        return;
      }
      var colorBtn = event.target.closest('[data-lyr-color]');
      if (colorBtn) {
        cfg.color = colorBtn.getAttribute('data-lyr-color');
        var input = body.querySelector('[data-lyr-color-input]');
        if (input) input.value = cfg.color;
        markColor(cfg.color);
        refresh();
        return;
      }
      var shiftBtn = event.target.closest('[data-lyr-shift]');
      if (shiftBtn) {
        var live = musicCurrent();
        if (!live) { toast('还没有歌曲'); return; }
        var delta = Number(shiftBtn.getAttribute('data-lyr-shift')) || 0;
        live.lyricOffset = clamp(lyricOffsetOf(live) + delta, -60000, 60000);
        var label = body.querySelector('[data-lyr-shift-value]');
        if (label) label.textContent = lyricShiftLabel(live.lyricOffset);
        persist();
        refresh(true);
        return;
      }
      if (event.target.closest('[data-lyr-shift-reset]')) {
        var current = musicCurrent();
        if (!current) { toast('还没有歌曲'); return; }
        current.lyricOffset = 0;
        var valueLabel = body.querySelector('[data-lyr-shift-value]');
        if (valueLabel) valueLabel.textContent = lyricShiftLabel(0);
        persist();
        refresh(true);
        return;
      }
      var blurBtn = event.target.closest('[data-lyr-blur]');
      if (blurBtn) {
        cfg.blur = cfg.blur !== true;
        if (state.data.settings && state.data.settings.lyric) state.data.settings.lyric.blurUser = cfg.blur;
        blurBtn.classList.toggle('is-on', cfg.blur === true);
        var blurRow = body.querySelector('[data-lyr-blur-row]');
        if (blurRow) blurRow.hidden = cfg.blur !== true;
        refresh();
      }
    });
    function hsvToHex(h, s, v) {
      var c = v * s;
      var x = c * (1 - Math.abs(((h / 60) % 2) - 1));
      var m = v - c;
      var rgb = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
      return '#' + rgb.map(function (n) {
        var value = Math.round((n + m) * 255);
        return ('0' + value.toString(16)).slice(-2);
      }).join('');
    }
    function paintWheel(canvas, dot, event) {
      var rect = canvas.getBoundingClientRect();
      var radius = rect.width / 2;
      var dx = event.clientX - rect.left - radius;
      var dy = event.clientY - rect.top - radius;
      var dist = Math.min(radius, Math.sqrt(dx * dx + dy * dy));
      var hue = (Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360;
      cfg.color = hsvToHex(hue, dist / radius, 1);
      markColor(cfg.color);
      var custom = body.querySelector('[data-lyr-wheel-toggle]');
      if (custom) custom.style.background = cfg.color;
      if (dot) {
        var angle = Math.atan2(dy, dx);
        dot.hidden = false;
        dot.style.left = (radius + Math.cos(angle) * dist) + 'px';
        dot.style.top = (radius + Math.sin(angle) * dist) + 'px';
      }
      refresh();
    }
    function openWheelModal() {
      var wrap = document.createElement('div');
      wrap.className = 'lyr-wheel-modal';
      wrap.innerHTML = '<div class="lyr-wheel-box"><canvas class="lyr-wheel" width="180" height="180"></canvas><i class="lyr-wheel-dot" hidden></i></div>';
      var modal = createModal({ title: '自定义颜色', body: wrap });
      var canvas = wrap.querySelector('canvas');
      var dot = wrap.querySelector('.lyr-wheel-dot');
      var size = canvas.width;
      var radius = size / 2;
      var ctx = canvas.getContext('2d');
      var image = ctx.createImageData(size, size);
      for (var y = 0; y < size; y++) {
        for (var x = 0; x < size; x++) {
          var dx = x - radius + 0.5;
          var dy = y - radius + 0.5;
          var dist = Math.sqrt(dx * dx + dy * dy);
          var offset = (y * size + x) * 4;
          if (dist > radius) { image.data[offset + 3] = 0; continue; }
          var hue = (Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360;
          var hex = hsvToHex(hue, Math.min(1, dist / radius), 1);
          image.data[offset] = parseInt(hex.slice(1, 3), 16);
          image.data[offset + 1] = parseInt(hex.slice(3, 5), 16);
          image.data[offset + 2] = parseInt(hex.slice(5, 7), 16);
          image.data[offset + 3] = 255;
        }
      }
      ctx.putImageData(image, 0, 0);
      canvas.addEventListener('click', function (event) {
        paintWheel(canvas, dot, event);
        if (modal && typeof modal.close === 'function') modal.close();
      });
      canvas.addEventListener('pointerdown', function (event) {
        event.preventDefault();
        try { canvas.setPointerCapture(event.pointerId); } catch (e) { }
        paintWheel(canvas, dot, event);
      });
      canvas.addEventListener('pointermove', function (event) {
        if (!canvas.hasPointerCapture(event.pointerId)) return;
        event.preventDefault();
        paintWheel(canvas, dot, event);
      });
      canvas.addEventListener('pointerup', function (event) {
        if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
        if (modal && typeof modal.close === 'function') modal.close();
      });
    }
    body.addEventListener('click', function (event) {
      if (!event.target.closest('[data-lyr-wheel-toggle]')) return;
      openWheelModal();
    });
  }

  function openLyricView() {
    var entry = musicCurrent();
    if (!entry || !String(entry.lyrics || '')) return;
    if (!musicLyricLines(entry).length) return;
    closeLyricView();
    var el = document.createElement('div');
    el.className = 'lyric-view';
    el.innerHTML =
      '<div class="lyric-view-bg"></div>' +
      '<div class="lyric-view-scrim"></div>' +
      '<div class="lyric-view-head">' +
        '<button class="lyric-view-close" type="button" aria-label="收起歌词">' +
          '<span class="lyric-view-art"></span>' +
          '<span class="lyric-view-copy"><strong></strong><small></small></span>' +
        '</button>' +
        '<div class="lyric-view-tools">' +
          '<button class="lyric-view-nav" type="button" data-lv-nav="-1" aria-label="上一曲">' + icon('prev', 'icon-solid') + '</button>' +
          '<button class="lyric-view-nav" type="button" data-lv-nav="1" aria-label="下一曲">' + icon('next', 'icon-solid') + '</button>' +
          '<button class="lyric-view-more" type="button" aria-label="歌词设置">' + icon('more') + '</button>' +
        '</div>' +
      '</div>' +
      '<div class="lyric-view-lines"></div>' +
      '<button class="lyric-view-play" id="lyricViewPlay" type="button" aria-label="播放">' + icon('play') + '</button>';
    document.body.appendChild(el);
    document.body.classList.add('is-lyric-view');
    var view = musicLyricView;
    view.el = el;
    view.key = '';
    view.index = -1;
    view.locked = -1;
    view.follow = true;
    view.playIcon = '';
    musicLyricViewUpdate();
    var box = $('.lyric-view-lines', el);
    box.addEventListener('scroll', function () {
      if (view.programmatic) return;
      view.follow = false;
      clearTimeout(view.timer);
      view.timer = setTimeout(function () {
        if (view.locked >= 0) return;
        view.follow = true;
        lyricScrollToCurrent(true);
      }, 3000);
    });
    box.addEventListener('click', function (event) {
      var line = event.target.closest('[data-lv-t]');
      if (!line) return;
      var time = Number(line.getAttribute('data-lv-t'));
      var index = Number(line.getAttribute('data-lv-index'));
      if (!isFinite(time) || time < 0) return;
      lyricStartCountdown(line, index, time);
    });
    var playBtn = $('.lyric-view-play', el);
    if (playBtn) {
      playBtn.addEventListener('click', function (event) {
        event.preventDefault();
        event.stopPropagation();
        musicToggle();
        // 原生状态接回来后刷新一次图标，避免界面和声音不同步
        setTimeout(function () {
          try { musicAdoptNative(); } catch (error) { }
          musicUpdate();
          if (musicLyricView.el) musicLyricViewUpdate();
        }, 260);
      });
    }
    el.addEventListener('click', function (event) {
      var navBtn = event.target.closest('[data-lv-nav]');
      if (navBtn) {
        musicStep(Number(navBtn.getAttribute('data-lv-nav')) || 1, true);
        setTimeout(function () {
          var next = musicCurrent();
          if (!next) return;
          if (!String(next.lyrics || '')) {
            closeLyricView();
            toast('这首歌还没有歌词');
          }
        }, 400);
        return;
      }
      if (event.target.closest('.lyric-view-more')) {
        event.stopPropagation();
        openLyricSettings();
        return;
      }
      if (event.target.closest('.lyric-view-play')) return;
      if (event.target.closest('.lyric-view-lines')) return;
      if (event.target.closest('.lyric-view-close')) closeLyricView();
    });
    view.resize = function () {
      lyricLayout();
      if (view.follow) lyricScrollToCurrent(false);
    };
    window.addEventListener('resize', view.resize);
  }

  function openMusicPage() {
    return openPage({
      title: '',
      root: true,
      body: function () {
        var wrap = document.createElement('div');
        wrap.className = 'mp-root-host';
        return wrap;
      },
      onReady: function (page) {
        state.musicPane = 'player';
        syncMusicTabLabels();
        musicView.page = page;
        page.page.classList.add('mp-page');
        if (dom.tabbar) dom.tabbar.classList.add('is-music');
        document.body.classList.add('music-mode');
        musicRender();
        musicStartTick();
        musicSyncNotification(false);
        musicOrientationWatch();
        window.__musicLandscape = '';
        musicLandscapeSync();
        musicSetOrientation('portrait');
        bindBrandTester(page);
      },
      onClose: function () {
        closeLyricView();
        closeMusicLandscape();
        window.__musicLandscape = '';
        try { nativeAsync('stopTilt', [], null, 5000); } catch (error) { }
        musicSetOrientation('portrait');
        musicStopTick();
        musicSpectrumStop();
        if (dom.tabbar) dom.tabbar.classList.remove('is-music');
        document.body.classList.remove('music-mode');
        musicView.page = null;
        musicView.refs = null;
      }
    });
  }

  function openPlaylistPage() {
    openPage({
      title: '播放列表',
      body: function () {
        var wrap = document.createElement('div');
        wrap.className = 'music-pl';
        return wrap;
      },
      onReady: function (entry) {
        state.musicPane = 'list';
        syncMusicTabLabels();
        musicView.playlist = entry;
        entry.body.classList.add('music-pl-body');
        renderPlaylist(entry.body);
      },
      onClose: function () {
        musicView.playlist = null;
        playlistSelectReset();
        // 关掉播放列表后回到播放页，底栏高亮与「播放页可见」判断都靠这个状态
        if (state.tab === 'music') {
          state.musicPane = 'player';
          syncMusicTabLabels();
        }
      }
    });
  }

  // ---------------- 音乐搜索页（QQ 音乐 PC 歌单） ----------------

  var QQ_PC_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36';
  var MS_CATS = [
    { id: '10000000', name: '全部' },
    { id: '1', name: '华语' },
    { id: '2', name: '欧美' },
    { id: '7', name: '流行' },
    { id: '8', name: '摇滚' },
    { id: '9', name: '民谣' },
    { id: '10', name: '电子' }
  ];
  var msView = { entry: null, cat: '10000000' };

  async function qqPcJson(url) {
    var res = await onlineFetch('tx', 'GET', url, '', '', {
      'User-Agent': QQ_PC_UA,
      'Referer': 'https://y.qq.com/'
    }, 15000);
    var text = responseText(res);
    var json = safeJson(text, null);
    if (!json) {
      var start = text.indexOf('{');
      var end = text.lastIndexOf('}');
      if (start >= 0 && end > start) json = safeJson(text.slice(start, end + 1), null);
    }
    if (!json) throw new Error('数据解析失败');
    return json;
  }

  function msCover(url) {
    return url ? String(url).replace(/^http:/, 'https:') : '';
  }

  function msCardHtml(item) {
    var name = item.name || '歌单';
    var meta = item.meta || '';
    return '<button class="ms-card" type="button" data-ms-list="' + esc(item.id) + '" data-ms-name="' + esc(name) + '">' +
      '<span class="ms-card-art">' + (item.cover ? '<img loading="lazy" src="' + esc(msCover(item.cover)) + '" alt="">' : '') + '</span>' +
      '<strong>' + esc(name) + '</strong>' +
      (meta ? '<small>' + esc(meta) + '</small>' : '') +
      '</button>';
  }

  function msSongHtml(song, index) {
    // 播放键右边再挂一颗加号：点它把这首加到自己选的歌单，点行内其它地方仍是播放。
    var addKey = String(song.platform || 'tx') + ':' + String(song.id || '');
    return '<button class="ms-song" type="button" data-ms-platform="' + esc(song.platform || 'tx') + '" data-ms-song="' + esc(song.id) + '" data-ms-title="' + esc(song.name) + '" data-ms-singer="' + esc(song.singer) + '">' +
      '<span class="ms-song-rank">' + ((Number(index) || 0) + 1) + '</span>' +
      '<span class="ms-song-copy"><strong>' + esc(song.name) + '</strong><small>' + esc(song.singer) + '</small></span>' +
      '<span class="ms-song-play">' + icon('play', 'icon-14') + '</span>' +
      '<span class="ms-song-add" data-ms-add="' + esc(addKey) + '" role="button" aria-label="加到歌单">' + icon('plus', 'icon-14') + '</span></button>';
  }

  function msLoadingHtml(text) {
    return '<p class="ms-loading">' + esc(text || '正在加载…') + '</p>';
  }

  function msErrorHtml(text) {
    return '<p class="ms-empty">' + esc(text || '加载失败，点此重试') + '</p>';
  }

  async function msLoadLists(box, catId) {
    if (!box) return;
    box.innerHTML = msLoadingHtml();
    try {
      var json = await qqPcJson('https://c.y.qq.com/splcloud/fcgi-bin/fcg_get_diss_by_tag.fcg?categoryId=' + encodeURIComponent(catId) + '&sortId=5&sin=0&ein=5&utf8=1&format=json');
      var list = ((json.data || {}).list || []).map(function (item) {
        var count = Number(item.listen_num || item.listennum || 0);
        return {
          id: item.dissid,
          name: item.dissname,
          cover: item.imgurl,
          meta: count ? (count > 10000 ? (Math.round(count / 1000) / 10) + ' 万播放' : count + ' 播放') : ''
        };
      }).filter(function (item) { return item.id; });
      msCache().rec = list;
      box.innerHTML = list.length ? list.map(msCardHtml).join('') : msErrorHtml('暂无歌单');
    } catch (error) {
      box.innerHTML = msErrorHtml();
      box.classList.add('is-retry');
    }
  }

  async function msLoadRank(box, topid, cacheKey) {
    if (!box) return;
    box.innerHTML = msLoadingHtml();
    try {
      var json = await qqPcJson('https://c.y.qq.com/v8/fcg-bin/fcg_v8_toplist_cp.fcg?topid=' + topid + '&utf8=1&format=json&page=detail&tpl=3&song_begin=0&song_num=6');
      var list = (json.songlist || []).map(function (row) {
        var data = row.data || {};
        return {
          id: data.songmid,
          name: data.songname,
          singer: (data.singer || []).map(function (s) { return s.name; }).join('、')
        };
      }).filter(function (song) { return song.id; });
      if (cacheKey) msCache()[cacheKey] = list;
      box.innerHTML = list.length ? list.map(msSongHtml).join('') : msErrorHtml('暂无数据');
    } catch (error) {
      box.innerHTML = msErrorHtml();
    }
  }

  async function msLoadCategorySongs(box, catId) {
    if (!box) return;
    box.innerHTML = msLoadingHtml();
    try {
      var json = await qqPcJson('https://c.y.qq.com/splcloud/fcgi-bin/fcg_get_diss_by_tag.fcg?categoryId=' + encodeURIComponent(catId) + '&sortId=5&sin=0&ein=5&utf8=1&format=json');
      var list = ((json.data || {}).list || []).map(function (item) {
        return { id: item.dissid, name: item.dissname, cover: item.imgurl };
      }).filter(function (item) { return item.id; });
      msCache().cat[String(catId)] = list;
      box.innerHTML = list.length ? list.map(msCardHtml).join('') : msErrorHtml('暂无歌单');
    } catch (error) {
      box.innerHTML = msErrorHtml();
    }
  }

  function msSectionHtml(title, inner, extra) {
    return '<section class="ms-sec"><header class="ms-sec-head"><h3>' + esc(title) + '</h3>' + (extra || '') + '</header>' + inner + '</section>';
  }

  function msPlatformPref() {
    var key = msPrefs().msPlatform;
    for (var i = 0; i < ONLINE_PLATFORMS.length; i += 1) if (ONLINE_PLATFORMS[i].key === key) return key;
    return 'tx';
  }

  // 搜索平台 / 播放来源存在 settings 里（默认值也在那儿），早期版本误写进 music，这里兼容读一次。
  function msPrefs() {
    var settings = state.data.settings || (state.data.settings = {});
    var legacy = state.data.music || {};
    if (!settings.msPlatform) settings.msPlatform = legacy.msPlatform || 'tx';
    if (!settings.msSource) settings.msSource = legacy.msSource || 'platform';
    return settings;
  }
  function msSourcePref() { return msPrefs().msSource === 'config' ? 'config' : 'platform'; }

  function msOptionLabel(kind) {
    if (kind === 'source') return msSourcePref() === 'config' ? '其他配置' : '音乐平台';
    return onlinePlatformLabel(msPlatformPref()) || '球球';
  }

  // 搜索结果只替换页面内容，不会重新走一遍打开流程；这里把音乐区的页签高亮钉回「搜索」，
  // 否则 state.musicPane 被别的流程改回 'player' 后底栏会错高亮成「音乐」。
  function msSyncPane() {
    if (state.tab !== 'music') return;
    state.musicPane = 'search';
    syncMusicTabLabels();
  }

  // 左侧那颗平台按钮同时承载「搜索平台」和「播放来源」两个设置，点开一个抽屉就能改完。
  function msRefreshOptionButtons(root) {
    if (!root) return;
    var pf = root.querySelector('.ms-pf-text');
    if (!pf) return;
    var dead = !!onlineSearchErrors[msPlatformPref()];
    pf.textContent = msOptionLabel('platform') + (dead ? '（不可用）' : '');
    pf.classList.toggle('is-off', dead);
  }

  function msSourceName(item) {
    if (!item) return '';
    return String(item.alias || item.name || '播放来源');
  }

  function msOptionsSheetHtml() {
    var platformRows = ONLINE_PLATFORMS.map(function (item) {
      var dead = !!onlineSearchErrors[item.key];
      return '<button class="ms-opt-row' + (item.key === msPlatformPref() ? ' is-on' : '') + '" type="button" data-ms-pick-platform="' + item.key + '">' +
        '<span>' + esc(item.label) + (dead ? '（不可用）' : '') + '</span></button>';
    }).join('');
    var count = onlineSources().length;
    return '<div class="ms-opt-sheet">' +
      '<p class="ms-opt-title">搜索平台</p>' + platformRows +
      '<p class="ms-opt-title">播放来源</p>' +
      '<button class="ms-opt-row' + (msSourcePref() === 'platform' ? ' is-on' : '') + '" type="button" data-ms-pick-source="platform"><span>音乐平台</span></button>' +
      '<button class="ms-opt-row' + (msSourcePref() === 'config' ? ' is-on' : '') + '" type="button" data-ms-pick-source="config"><span>其他配置' + (count ? '（' + count + '）' : '') + '</span></button>' +
      '</div>';
  }

  function openMsOptionsSheet(root) {
    var sheet = openSheet({ title: '搜索设置', body: msOptionsSheetHtml() });
    sheet.body.addEventListener('click', function (event) {
      var pfPick = event.target.closest('[data-ms-pick-platform]');
      if (pfPick) {
        msPrefs().msPlatform = pfPick.getAttribute('data-ms-pick-platform');
        persistSoon();
        sheet.close();
        msRefreshOptionButtons(root);
        return;
      }
      var srcPick = event.target.closest('[data-ms-pick-source]');
      if (!srcPick) return;
      if (srcPick.getAttribute('data-ms-pick-source') === 'platform') {
        msPrefs().msSource = 'platform';
        persistSoon();
        sheet.close();
        msRefreshOptionButtons(root);
        return;
      }
      sheet.close();
      openMsConfigSheet(root);
    });
  }

  // 选了「其他配置」后：有已导入的就让人挑一个，没有就直接进导入，不在中间插一句空状态说明。
  function openMsConfigSheet(root) {
    var list = onlineSources();
    var current = onlineCurrentSource();
    var rows = list.map(function (item) {
      var on = msSourcePref() === 'config' && current && current.key === item.key;
      return '<button class="ms-opt-row' + (on ? ' is-on' : '') + '" type="button" data-ms-pick-config="' + esc(item.key) + '">' +
        '<span>' + esc(msSourceName(item)) + '</span></button>';
    }).join('');
    var sheet = openSheet({
      title: '其他配置',
      body: '<div class="ms-opt-sheet">' + rows +
        '<button class="ms-opt-row ms-opt-import" type="button" data-ms-import-config><span>导入其他配置</span>' + icon('plus', 'icon-16') + '</button>' +
        '</div>'
    });
    sheet.body.addEventListener('click', function (event) {
      var pick = event.target.closest('[data-ms-pick-config]');
      if (pick) {
        var key = pick.getAttribute('data-ms-pick-config');
        state.data.settings.onlineSourceKey = key;
        msPrefs().msSource = 'config';
        persistSoon();
        sheet.close();
        msRefreshOptionButtons(root);
        musicRefresh();
        msSyncPane();
        var picked = null;
        for (var i = 0; i < list.length; i += 1) if (list[i].key === key) picked = list[i];
        toast('播放来源：' + msSourceName(picked));
        return;
      }
      if (event.target.closest('[data-ms-import-config]')) {
        sheet.close();
        openMsImportSheet(root);
      }
    });
  }

  // 粘贴进来的配置没有文件名，取内容里第一行有意义的文字当名字，取不到就退回「粘贴的配置」。
  function msConfigName(text) {
    var lines = String(text || '').split(/\r?\n/);
    for (var i = 0; i < lines.length && i < 12; i += 1) {
      var line = lines[i].replace(/^\s*(\/\/+|\/\*+|\*+)\s*/, '').replace(/\*\/\s*$/, '').trim();
      if (!line) continue;
      if (line.length > 18) line = line.slice(0, 18);
      return line;
    }
    return '粘贴的配置';
  }

  // 导入配置：既能选文件，也能直接把配置内容粘进来，粘完存成音源文件。
  function openMsImportSheet(root) {
    var body = document.createElement('div');
    body.className = 'ms-import';
    body.innerHTML = '<textarea class="ms-cfg-input" id="msCfgText" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="把配置内容粘贴到这里"></textarea>';
    var footer = document.createElement('div');
    footer.className = 'ms-import-actions';
    var fromFile = document.createElement('button');
    fromFile.type = 'button';
    fromFile.className = 'button';
    fromFile.textContent = '选择文件';
    var save = document.createElement('button');
    save.type = 'button';
    save.className = 'button primary';
    save.textContent = '保存';
    footer.appendChild(fromFile);
    footer.appendChild(save);
    var sheet = openSheet({ title: '导入其他配置', body: body, footer: footer });
    var input = body.querySelector('#msCfgText');
    setTimeout(function () { try { input.focus(); } catch (error) {} }, 60);

    fromFile.addEventListener('click', function () {
      sheet.close();
      onlineImportSource().then(function () {
        msPrefs().msSource = 'config';
        persistSoon();
        msRefreshOptionButtons(root);
      });
    });

    save.addEventListener('click', async function () {
      var text = String(input.value || '');
      if (!text.trim()) {
        toast('先粘贴配置内容');
        return;
      }
      save.disabled = true;
      var saved = null;
      try {
        saved = await nativeAsync('writeSoundSource', [msConfigName(text), text], null, 60000);
      } catch (error) {
        saved = null;
      }
      save.disabled = false;
      if (!saved || !saved.ok) {
        toast((saved && saved.error) || '导入失败');
        return;
      }
      var list = state.data.settings.soundSources;
      if (!Array.isArray(list)) list = state.data.settings.soundSources = [];
      list.push({ key: saved.key, name: String(saved.name || '粘贴的配置').slice(0, 24), size: Number(saved.size) || 0, at: saved.at === true, addedAt: Date.now() });
      state.data.settings.onlineSourceKey = saved.key;
      msPrefs().msSource = 'config';
      delete lxHosts[saved.key];
      delete lxSourceFailAt[saved.key];
      persist();
      sheet.close();
      msRefreshOptionButtons(root);
      musicRefresh();
      msSyncPane();
      toast('已导入配置');
    });
  }

  function msPageHtml() {
    var chips = MS_CATS.map(function (cat) {
      return '<button class="ms-chip' + (cat.id === msView.cat ? ' is-on' : '') + '" type="button" data-ms-cat="' + cat.id + '">' + esc(cat.name) + '</button>';
    }).join('');
    return '<div class="ms-searchbar">' +
        '<button class="ms-pf" type="button" data-ms-options aria-label="搜索平台与播放来源">' +
          '<span class="ms-pf-text">' + esc(msOptionLabel('platform')) + '</span>' +
          icon('chevron', 'icon-14') +
        '</button>' +
        '<input id="msSearchInput" type="search" placeholder="搜索歌曲、歌手" autocomplete="off" enterkeyhint="search" aria-label="搜索歌曲、歌手">' +
        '<button class="ms-search-go" type="button" data-ms-go aria-label="搜索">' + icon('search', 'icon-18') + '</button>' +
      '</div>' +
      '<div class="ms-results" id="msResults" hidden></div>' +
      msSectionHtml('为你推荐', '<div class="ms-cards" id="msRec">' + msLoadingHtml() + '</div>') +
      msSectionHtml('热播榜', '<div class="ms-ranks" id="msHot">' + msLoadingHtml() + '</div>') +
      msSectionHtml('最新榜', '<div class="ms-ranks" id="msNew">' + msLoadingHtml() + '</div>') +
      msSectionHtml('分类歌单', '<div class="ms-chips" id="msChips">' + chips + '</div><div class="ms-cards" id="msCat">' + msLoadingHtml() + '</div>');
  }

  // 在线搜索结果：一次 30 首，底部「查看更多」再取 30 首累加。
  var msSearchState = { platform: '', keyword: '', page: 0, songs: [], seen: {}, busy: false, ended: false };

  function msSearchHeadHtml(state) {
    return '<div class="ms-results-head"><strong>「' + esc(state.keyword) + '」</strong>' +
      '<span>' + esc(onlinePlatformLabel(state.platform)) + (state.songs.length ? ' · ' + state.songs.length + ' 首' : '') + '</span>' +
      (state.songs.length
        ? '<span class="music-pl-actions ms-head-play"><button class="music-pl-icon" type="button" data-ms-playall aria-label="全部播放" title="全部播放">' + icon('play', 'icon-14') + '</button></span>'
        : '') +
      '</div>';
  }

  function msSearchListHtml(state) {
    var rows = state.songs.map(function (song, index) {
      return msSongHtml(song, index);
    }).join('');
    var more = '';
    if (!state.ended) {
      more = '<button class="ms-more" type="button" data-ms-search-more' + (state.busy ? ' disabled' : '') + '>' +
        (state.busy ? '正在加载…' : '查看更多') + '</button>';
    }
    return rows + more;
  }

  // 把当前结果整批塞进当前歌单（去重），再从第一首开始播。
  async function msPlayAllSongs(platform, songs) {
    var list = (Array.isArray(songs) ? songs : []).filter(Boolean);
    if (!list.length) { toast('还没有歌曲'); return; }
    if (onlineBlockWithoutLogin(platform)) return;
    var target = musicListCurrent();
    var pool = musicSongs(target.id);
    var added = 0;
    var firstEntry = null;
    list.forEach(function (song) {
      var dupKey = musicDupKey({ title: onlineClean(song.name || ''), artist: onlineClean(song.singer || '') });
      var existed = null;
      for (var i = 0; i < pool.length; i += 1) {
        var cand = pool[i];
        if (!cand || !cand.online) continue;
        if (cand.online.platform !== song.platform) continue;
        if (String(cand.online.id) === String(song.id) || (!!dupKey && musicDupKey(cand) === dupKey)) { existed = cand; break; }
      }
      if (!existed) {
        existed = onlineEntryFor({ platform: song.platform, id: song.id, name: song.name, singer: song.singer, album: song.album || '' }, target.id);
        playlistEntries().push(existed);
        pool.push(existed);
        added += 1;
      }
      if (!firstEntry) firstEntry = existed;
    });
    if (added) { persist(); musicRefresh(); }
    if (!firstEntry) { toast('没有可播放的歌曲'); return; }
    toast(added ? ('已加入 ' + added + ' 首，从第一首开始播放') : ('从「' + (target.name || '播放列表') + '」里的这一首开始播放'));
    playEntry(firstEntry);
  }

  async function msSearchFetch(body, box, mode) {
    var state = msSearchState;
    if (state.busy) return;
    var first = mode === 'new';
    if (!first && state.ended) return;
    state.busy = true;
    if (first) {
      state.page = 0;
      state.songs = [];
      state.seen = {};
      state.ended = false;
      msView.searchIndex = {};
      box.hidden = false;
      box.innerHTML = msSearchHeadHtml(state) + msLoadingHtml();
    } else if (box) {
      box.innerHTML = msSearchHeadHtml(state) + msSearchListHtml(state);
    }
    try {
      // 有的平台一页只给 20 条，这里按「每批 30 首」补齐；补齐后多出来的先退回去，
      // 下次点「查看更多」再取，保证界面上的数字是整 30、60、90 这样累加。
      var batch = 30;
      var before = state.songs.length;
      var attempts = 0;
      while (state.songs.length < before + batch && attempts < 3 && !state.ended) {
        state.page += 1;
        attempts += 1;
        var pageList = await onlineSearchPlatform(state.platform, state.keyword, state.page);
        if (!pageList.length) { state.ended = true; break; }
        pageList.forEach(function (item) {
          var key = String(item.platform) + ':' + String(item.id);
          if (state.seen[key]) return;
          state.seen[key] = true;
          state.songs.push({ platform: item.platform, id: item.id, name: item.name, singer: item.singer, album: item.album || '' });
          msView.searchIndex[key] = state.songs[state.songs.length - 1];
        });
      }
      if (state.songs.length > before + batch) {
        var overflow = state.songs.splice(before + batch);
        overflow.forEach(function (song) {
          delete state.seen[String(song.platform) + ':' + String(song.id)];
          delete msView.searchIndex[String(song.platform) + ':' + String(song.id)];
        });
      }
      var added = state.songs.length - before;
      state.busy = false;
      if (!state.songs.length) {
        // 适配器抛错时不再显示成「没有找到歌曲」，避免平台失效被误当成搜不到。
        var reason = onlineSearchErrors[state.platform] || '';
        var label = onlinePlatformLabel(state.platform);
        var tip = reason ? '「' + label + '」暂时不可用' : '没有找到歌曲';
        box.innerHTML = '<div class="ms-results-head"><strong>「' + esc(state.keyword) + '」</strong><span>' + esc(label) + '</span></div>' + msErrorHtml(tip);
        msRefreshOptionButtons(body);
        if (reason) toast(tip);
        msSyncPane();
        return;
      }
      box.innerHTML = msSearchHeadHtml(state) + msSearchListHtml(state);
      msRefreshOptionButtons(body);
      msSyncPane();
      if (first) box.scrollIntoView({ block: 'start' });
      if (!first && !added && state.ended) toast('没有更多了');
    } catch (error) {
      state.busy = false;
      box.innerHTML = msSearchHeadHtml(state) + (state.songs.length ? msSearchListHtml(state) : msErrorHtml('「' + onlinePlatformLabel(state.platform) + '」暂时不可用'));
      msSyncPane();
    }
  }

  function msRunSearch(body, keyword) {
    var box = body.querySelector('#msResults');
    if (!box) return;
    msSearchState.platform = msPlatformPref();
    msSearchState.keyword = keyword;
    msSearchState.busy = false;
    return msSearchFetch(body, box, 'new');
  }

  // ---- 搜索页缓存：拉到的榜单 / 歌单先落本地，下次进来先用缓存秒开 ----
  function msCache() {
    var settings = msPrefs();
    if (!isObject(settings.msCache)) settings.msCache = { at: 0, rec: [], hot: [], newest: [], cat: {} };
    var cache = settings.msCache;
    if (!Array.isArray(cache.rec)) cache.rec = [];
    if (!Array.isArray(cache.hot)) cache.hot = [];
    if (!Array.isArray(cache.newest)) cache.newest = [];
    if (!isObject(cache.cat)) cache.cat = {};
    if (!isFinite(Number(cache.at))) cache.at = 0;
    return cache;
  }

  function msCacheStamp() {
    var cache = msCache();
    cache.at = Date.now();
    persistSoon();
  }

  // 当天是否已经刷过一次（跨天 / 首次进入都要自动刷一次）
  function msRefreshedToday() {
    var at = Number(msCache().at) || 0;
    if (!at) return false;
    var last = new Date(at);
    var now = new Date();
    return last.getFullYear() === now.getFullYear() && last.getMonth() === now.getMonth() && last.getDate() === now.getDate();
  }

  function msPaintCache(body) {
    if (!body) return;
    var cache = msCache();
    var rec = body.querySelector('#msRec');
    if (rec && cache.rec.length) rec.innerHTML = cache.rec.map(msCardHtml).join('');
    var hot = body.querySelector('#msHot');
    if (hot && cache.hot.length) hot.innerHTML = cache.hot.map(msSongHtml).join('');
    var newer = body.querySelector('#msNew');
    if (newer && cache.newest.length) newer.innerHTML = cache.newest.map(msSongHtml).join('');
    var cat = body.querySelector('#msCat');
    var catList = cache.cat[String(msView.cat)] || [];
    if (cat && catList.length) cat.innerHTML = catList.map(msCardHtml).join('');
  }

  // 刷新 = 真的再调一次网页接口，成功后就着 loaders 把结果写进本地缓存
  function msRefreshSections(body) {
    if (!body) return Promise.resolve();
    return Promise.all([
      msLoadLists(body.querySelector('#msRec'), '10000000'),
      msLoadRank(body.querySelector('#msHot'), '26', 'hot'),
      msLoadRank(body.querySelector('#msNew'), '27', 'newest'),
      msLoadCategorySongs(body.querySelector('#msCat'), msView.cat)
    ]).then(function () {
      msCacheStamp();
    }, function () {
      msCacheStamp();
    });
  }

  // 弹性下拉刷新：阻尼衰减 + 图标跟着进度转 + 过阈值松手才刷 + 弹簧回弹
  function bindSearchPull(entry) {
    var body = entry && entry.body;
    if (!body) return;
    var content = body.querySelector('.ms-wrap');
    if (!content) return;
    body.style.position = 'relative';
    var indicator = document.createElement('div');
    indicator.className = 'ms-ptr';
    indicator.innerHTML = '<span class="ms-ptr-icon">' + icon('refresh') + '</span><span class="ms-ptr-text">下拉刷新</span>';
    body.insertBefore(indicator, content);
    var iconWrap = indicator.querySelector('.ms-ptr-icon');
    var label = indicator.querySelector('.ms-ptr-text');
    var THRESHOLD = 56;
    var MAX_PULL = 96;
    var pulling = false;
    var startY = 0;
    var distance = 0;
    var refreshing = false;

    function render(px, animate) {
      // 回弹用带过冲的曲线，收手时会轻轻弹一下再落位
      content.style.transition = animate ? 'transform 0.52s cubic-bezier(0.18, 1.34, 0.32, 1)' : 'none';
      content.style.transform = px > 0 ? 'translateY(' + px + 'px)' : '';
      indicator.style.transform = 'translateY(' + (px - 44) + 'px)';
      indicator.style.opacity = px > 2 ? '1' : '0';
      indicator.classList.toggle('is-visible', px > 2);
      if (!refreshing) {
        var progress = clamp(px / THRESHOLD, 0, 1);
        iconWrap.style.setProperty('--ms-ptr-rotate', Math.round(progress * 260) + 'deg');
        label.textContent = px >= THRESHOLD ? '松开刷新' : '下拉刷新';
      }
    }

    function settle() {
      render(0, true);
      setTimeout(function () { if (!refreshing) indicator.style.opacity = '0'; }, 560);
    }

    async function refreshByPull() {
      if (refreshing) return;
      refreshing = true;
      indicator.classList.add('is-refreshing');
      label.textContent = '正在刷新';
      render(THRESHOLD, false);
      try { await msRefreshSections(body); } catch (error) { }
      refreshing = false;
      indicator.classList.remove('is-refreshing');
      label.textContent = '已刷新';
      settle();
    }

    body.addEventListener('touchstart', function (event) {
      if (refreshing || body.scrollTop > 0) return;
      pulling = true;
      startY = event.touches[0].clientY;
      distance = 0;
    }, { passive: true });

    body.addEventListener('touchmove', function (event) {
      if (!pulling || refreshing) return;
      var dy = event.touches[0].clientY - startY;
      if (dy <= 0 || body.scrollTop > 0) {
        if (distance > 0) { pulling = false; settle(); }
        return;
      }
      event.preventDefault();
      // 指数阻尼：拉得越远，增量越小，永远不会把内容甩飞
      distance = MAX_PULL * (1 - Math.exp(-dy / 110));
      render(distance, false);
    }, { passive: false });

    body.addEventListener('touchend', function () {
      if (!pulling || refreshing) return;
      pulling = false;
      if (distance >= THRESHOLD) refreshByPull();
      else settle();
    }, { passive: true });

    body.addEventListener('touchcancel', function () {
      if (!pulling) return;
      pulling = false;
      settle();
    }, { passive: true });

    return { refreshByPull: refreshByPull };
  }

  // 搜索结果 / 歌单里的「+」→ 选歌单抽屉
  function openMsAddSheet(item) {
    if (!item || !item.id) return;
    var lists = musicLists();
    var rows = lists.map(function (list) {
      var count = musicSongs(list.id).length;
      return '<button class="ms-opt-row" type="button" data-ms-add-list="' + esc(list.id) + '">' +
        '<span>' + esc(list.name) + '</span><small>' + count + ' 首</small></button>';
    }).join('');
    var sheet = openSheet({
      title: '添加到歌单',
      body: '<div class="ms-opt-list">' + rows + '</div>'
    });
    var body = sheet.body || sheet.page;
    body.addEventListener('click', function (event) {
      var pick = event.target.closest('[data-ms-add-list]');
      if (!pick) return;
      var listId = pick.getAttribute('data-ms-add-list');
      sheet.close();
      msAddToPlaylist(item, listId);
    });
  }

  function msAddToPlaylist(item, listId) {
    var list = musicListById(listId) || musicLists()[0];
    if (!list) return;
    var exists = playlistEntries().some(function (row) {
      return row && row.listId === list.id && row.online &&
        row.online.platform === item.platform && String(row.online.id) === String(item.id);
    });
    if (exists) {
      toast('已在「' + list.name + '」中');
      return;
    }
    if (playlistRoom() <= 0) {
      playlistFullToast();
      return;
    }
    var entry = onlineEntryFor(item, list.id);
    entry.seq = musicNextSeq(list.id);
    playlistEntries().push(entry);
    persist();
    musicRefresh();
    toast('已加到「' + list.name + '」');
    onlineCacheEntry(entry);
  }

  function msSearchPrefill(body, keyword) {
    if (!body) return;
    var input = body.querySelector('#msSearchInput');
    if (!input) return;
    input.value = keyword;
    msRunSearch(body, keyword);
  }

  function openMusicSearchPage(options) {
    var opts = options || {};
    var keyword = String(opts.keyword || '').trim();
    if (!onlineEnabled()) { toast('请先开启互联网搜索服务'); return; }
    var top = state.pages.length ? state.pages[state.pages.length - 1] : null;
    if (top && top.page && top.page.classList.contains('ms-page')) {
      if (keyword) msSearchPrefill(top.body, keyword);
      return;
    }
    state.musicPane = 'search';
    syncMusicTabLabels();
    var entry = openPage({
      title: '搜索',
      body: function () {
        var wrap = document.createElement('div');
        wrap.className = 'ms-wrap';
        wrap.innerHTML = msPageHtml();
        return wrap;
      },
      onReady: function (page) {
        page.page.classList.add('ms-page');
        msView.entry = page;
        var body = page.body;
        body.addEventListener('click', function (event) {
          var chip = event.target.closest('[data-ms-cat]');
          if (chip) {
            msView.cat = chip.getAttribute('data-ms-cat');
            $$('[data-ms-cat]', body).forEach(function (button) { button.classList.toggle('is-on', button === chip); });
            msLoadCategorySongs(body.querySelector('#msCat'), msView.cat);
            return;
          }
          var card = event.target.closest('[data-ms-list]');
          if (card) { openMusicQqListPage(card.getAttribute('data-ms-list'), card.getAttribute('data-ms-name')); return; }
          if (event.target.closest('[data-ms-playall]')) {
            msPlayAllSongs(msSearchState.platform, msSearchState.songs);
            return;
          }
          if (event.target.closest('[data-ms-search-more]')) {
            msSearchFetch(body, body.querySelector('#msResults'), 'more');
            return;
          }
          var addBtn = event.target.closest('[data-ms-add]');
          if (addBtn) {
            // 加号在行按钮里面，先拦下来，别让它冒泡成「播放这首」
            event.preventDefault();
            event.stopPropagation();
            var addKey = addBtn.getAttribute('data-ms-add') || '';
            var addPlatform = addKey.split(':')[0] || 'tx';
            var addId = addKey.slice(addPlatform.length + 1);
            var indexedAdd = msView.searchIndex && msView.searchIndex[addKey];
            var rowAdd = addBtn.closest('[data-ms-song]');
            openMsAddSheet(indexedAdd || {
              platform: addPlatform,
              id: addId,
              name: rowAdd ? rowAdd.getAttribute('data-ms-title') : '',
              singer: rowAdd ? rowAdd.getAttribute('data-ms-singer') : '',
              album: ''
            });
            return;
          }
          var song = event.target.closest('[data-ms-song]');
          if (song) {
            var songPlatform = song.getAttribute('data-ms-platform') || 'tx';
            var songId = song.getAttribute('data-ms-song');
            var indexed = msView.searchIndex && msView.searchIndex[songPlatform + ':' + songId];
            onlinePlay(indexed || { platform: songPlatform, id: songId, name: song.getAttribute('data-ms-title'), singer: song.getAttribute('data-ms-singer'), album: '' });
            return;
          }
          if (event.target.closest('[data-ms-options]')) {
            openMsOptionsSheet(body);
            return;
          }
          if (event.target.closest('[data-ms-go]')) {
            var input = body.querySelector('#msSearchInput');
            var keyword = input ? input.value.trim() : '';
            if (!keyword) return;
            msRunSearch(body, keyword);
          }
        });
        body.addEventListener('keydown', function (event) {
          if (event.key !== 'Enter') return;
          if (!event.target || event.target.id !== 'msSearchInput') return;
          event.preventDefault();
          var keyword = event.target.value.trim();
          if (keyword) msRunSearch(body, keyword);
        });
        bindSearchPull(page);
        msPaintCache(body);
        if (keyword) msSearchPrefill(body, keyword);
        // 当天第一次进搜索页（或从来没缓存过）自动刷一次，把结果落到本地
        else if (!msRefreshedToday()) msRefreshSections(body);
      },
      onClose: function () {
        msView.entry = null;
        if (state.tab === 'music' && state.musicPane === 'search') {
          state.musicPane = 'player';
          syncMusicTabLabels();
        }
      }
    });
    return entry;
  }

  // 歌单详情：老的 fcg_ucc_getcdinfo_byids_cp 接口现在返回 {"subcode":4000,"msg":"check privacy error!"}，
  // 只有 total 没有 songlist，页面就显示成 0 首。改用 v8/fcg_v8_playlist_cp.fcg，一页 30 首，
  // 首页 30 首先渲染，剩下的在列表底部用「加载更多」按 total_song_num 继续翻页。
  async function msQqListPage(disstid, begin, size) {
    var json = await qqPcJson('https://c.y.qq.com/v8/fcg-bin/fcg_v8_playlist_cp.fcg?id=' + encodeURIComponent(disstid) +
      '&format=json&newsong=1&song_begin=' + (Number(begin) || 0) + '&song_num=' + (Number(size) || 30));
    var cd = (json && json.data && json.data.cdlist && json.data.cdlist[0]) || null;
    if (!cd) return null;
    var songs = (cd.songlist || []).map(function (song) {
      return {
        platform: 'tx',
        id: song.mid || '',
        name: song.name || song.title || '',
        singer: (song.singer || []).map(function (s) { return s.name; }).join('、')
      };
    }).filter(function (song) { return song.id; });
    return {
      songs: songs,
      total: Number(cd.total_song_num || cd.songnum || 0) || 0,
      name: cd.dissname || '',
      cover: cd.logo || ''
    };
  }

  function openMusicQqListPage(disstid, name) {
    var entry = openPage({
      title: name || '歌单',
      body: function () {
        var wrap = document.createElement('div');
        wrap.className = 'ms-list-wrap';
        wrap.innerHTML = msLoadingHtml('正在加载歌单…');
        return wrap;
      },
      onReady: function (page) {
        var body = page.body;
        var songs = [];
        var seen = Object.create(null);
        var total = 0;
        var loaded = false;

        function head(readyTotal) {
          var count = songs.length;
          var suffix = readyTotal && readyTotal > count ? ' / ' + readyTotal : '';
          var playAll = count
            ? '<span class="music-pl-actions ms-head-play"><button class="music-pl-icon" type="button" data-ms-list-playall aria-label="全部播放" title="全部播放">' + icon('play', 'icon-14') + '</button></span>'
            : '';
          return '<div class="ms-list-head"><div class="ms-list-head-row"><span class="ms-list-head-copy"><strong>' + esc(name || '歌单') + '</strong><small>' + count + suffix + ' 首</small></span>' + playAll + '</div></div>';
        }

        function restHtml(busy) {
          if (!total || songs.length >= total) return '';
          var label = busy ? '正在加载…' : '加载更多 · 已加载 ' + songs.length + ' / ' + total;
          return '<button class="ms-more" type="button" data-ms-more' + (busy ? ' disabled' : '') + '>' + label + '</button>';
        }

        function paint(extra, busy) {
          if (!songs.length) {
            body.innerHTML = head(total) + '<div class="ms-ranks ms-list-songs">' + msErrorHtml('这张歌单暂无歌曲，点此重试') + '</div>';
            loaded = true;
            return;
          }
          var listHtml = songs.map(msSongHtml).join('') + restHtml(busy);
          if (!loaded || !extra) {
            body.innerHTML = head(total) + '<div class="ms-ranks ms-list-songs">' + listHtml + '</div>';
            loaded = true;
            return;
          }
          var box = body.querySelector('.ms-list-songs');
          if (!box) { loaded = false; paint(false, busy); return; }
          box.innerHTML = listHtml;
          var headEl = body.querySelector('.ms-list-head small');
          if (headEl) headEl.textContent = songs.length + (total && total > songs.length ? ' / ' + total : '') + ' 首';
        }

        function absorb(result) {
          if (!result) return false;
          if (result.name) { name = result.name; }
          if (result.total) total = result.total;
          var added = 0;
          result.songs.forEach(function (song) {
            if (seen[song.id]) return;
            seen[song.id] = true;
            songs.push(song);
            added += 1;
          });
          return added > 0;
        }

        var moreBusy = false;

        async function loadMore() {
          if (moreBusy || (total && songs.length >= total)) return;
          moreBusy = true;
          paint(true, true);
          try {
            var begin = songs.length;
            var next = await msQqListPage(disstid, begin, 30);
            var guard = 0;
            while (next && begin < total && !absorb(next) && guard < 2) {
              guard += 1;
              begin += next.songs.length;
              next = await msQqListPage(disstid, begin, 30);
            }
            if (next) absorb(next);
            moreBusy = false;
            paint(true, false);
            if (!total || songs.length < total) {
              if (guard >= 2) toast('这一页没取到歌，稍后再试');
            }
          } catch (error) {
            moreBusy = false;
            paint(true, false);
            toast('加载失败，稍后再试');
          }
        }

        async function load() {
          body.innerHTML = msLoadingHtml('正在加载歌单…');
          songs = []; seen = Object.create(null); total = 0; loaded = false; moreBusy = false;
          try {
            var first = await msQqListPage(disstid, 0, 30);
            if (!first) { body.innerHTML = msErrorHtml('这张歌单暂时打不开，点此重试'); return; }
            absorb(first);
            paint(false);
          } catch (error) {
            if (!songs.length) body.innerHTML = msErrorHtml('歌单加载失败，点此重试');
          }
        }

        load();

        body.addEventListener('click', function (event) {
          var empty = event.target.closest('.ms-empty');
          if (empty) { load(); return; }
          if (event.target.closest('[data-ms-list-playall]')) { msPlayAllSongs('tx', songs.slice()); return; }
          if (event.target.closest('[data-ms-more]')) { loadMore(); return; }
          var addBtn = event.target.closest('[data-ms-add]');
          if (addBtn) {
            event.preventDefault();
            event.stopPropagation();
            var addKey = addBtn.getAttribute('data-ms-add') || 'tx:';
            var addId = addKey.slice(addKey.indexOf(':') + 1);
            var addRow = addBtn.closest('[data-ms-song]');
            openMsAddSheet({
              platform: addKey.split(':')[0] || 'tx',
              id: addId,
              name: addRow ? addRow.getAttribute('data-ms-title') : '',
              singer: addRow ? addRow.getAttribute('data-ms-singer') : '',
              album: ''
            });
            return;
          }
          var song = event.target.closest('[data-ms-song]');
          if (!song) return;
          onlinePlay({ platform: 'tx', id: song.getAttribute('data-ms-song'), name: song.getAttribute('data-ms-title'), singer: song.getAttribute('data-ms-singer'), album: '' });
        });
      }
    });
    return entry;
  }

  // ---------------- online search（在线搜索） ----------------

  var ONLINE_PLATFORMS = [
    { key: 'tx', label: '球球' },
    { key: 'wy', label: '芸芸' },
    { key: 'kw', label: '沃沃' },
    { key: 'kg', label: '汪汪' },
    { key: 'mg', label: '喵喵' }
  ];

  var onlineResultsIndex = {};

  function onlinePlatformLabel(key) {
    for (var i = 0; i < ONLINE_PLATFORMS.length; i += 1) {
      if (ONLINE_PLATFORMS[i].key === key) return ONLINE_PLATFORMS[i].label;
    }
    return '';
  }

  function onlineEnabled() {
    return !!(state.data && state.data.settings && state.data.settings.onlineSearch && musicEnabled());
  }

  function onlineSyncViews() {
    if (musicView && musicView.playlist) renderPlaylist(musicView.playlist.body);
  }

  function onlineSources() {
    var list = state.data.settings.soundSources;
    if (!Array.isArray(list)) return [];
    return list.filter(function (item) { return item && item.key; });
  }

  function onlineCurrentSource() {
    var key = String(state.data.settings.onlineSourceKey || '');
    var list = onlineSources();
    for (var i = 0; i < list.length; i += 1) {
      if (list[i].key === key) return list[i];
    }
    return null;
  }

  function onlineChannel() {
    return String(state.data.settings.onlineChannel || '');
  }

  var ONLINE_LOGIN = {
    tx: { label: '球球', url: 'https://y.qq.com/', hosts: ['y.qq.com', 'u.y.qq.com', 'c.y.qq.com', 'i.y.qq.com', 'c6.y.qq.com', 'music.qq.com'] },
    wy: { label: '芸芸', url: 'https://music.163.com/#/login', hosts: ['music.163.com'] },
    kw: { label: '沃沃', url: 'https://www.kuwo.cn/', hosts: ['www.kuwo.cn', 'search.kuwo.cn'] },
    kg: { label: '汪汪', url: 'https://www.kugou.com/', hosts: ['www.kugou.com', 'songsearch.kugou.com'] },
    mg: { label: '喵喵', url: 'https://music.migu.cn/', hosts: ['music.migu.cn', 'app.c.nf.migu.cn'] }
  };

  function onlineLogins() {
    if (!isObject(state.data.settings.logins)) state.data.settings.logins = {};
    return state.data.settings.logins;
  }

  function onlineLoginInfo(platform) {
    var info = onlineLogins()[platform];
    if (!isObject(info) || !isObject(info.cookies)) return null;
    return info;
  }

  function onlineLoginCount() {
    return Object.keys(ONLINE_LOGIN).filter(function (key) { return !!onlineLoginInfo(key); }).length;
  }

  function onlineLoginLabel(platform) {
    var info = onlineLoginInfo(platform);
    if (!info) return '未登录';
    return info.vip ? '已登录 · VIP' : '已登录';
  }
  // 播放前先查登录：没登录就直接拒绝，不要先把歌曲信息拉下来再发现没权限。
  function onlineBlockWithoutLogin(platform) {
    if (onlineLoginInfo(platform)) return false;
    if (msSourcePref() === 'config' && sourcePriorityList().length) return false;
    var label = onlinePlatformLabel(platform) || '对应平台';
    if (Date.now() - lastResolveToastAt > 1500) {
      lastResolveToastAt = Date.now();
      toast('还未登录' + label + '，先到「音乐账号」登录再播放');
    }
    setTimeout(function () {
      try { openOnlineAccountSheet(); } catch (error) { }
    }, 360);
    return true;
  }

  function onlineAccountSummary() {
    var count = onlineLoginCount();
    if (!count) return '未登录';
    return count + ' 个平台已登录';
  }

  function onlineCookieHeader(platform) {
    var info = onlineLoginInfo(platform);
    if (!info) return '';
    var parts = [];
    var seen = {};
    Object.keys(info.cookies).forEach(function (host) {
      String(info.cookies[host] || '').split(';').forEach(function (part) {
        var index = part.indexOf('=');
        if (index <= 0) return;
        var name = part.slice(0, index).trim();
        if (!name || seen[name]) return;
        seen[name] = true;
        parts.push(part.trim());
      });
    });
    return parts.join('; ');
  }

  function onlinePlatformForUrl(url) {
    var text = String(url || '').toLowerCase();
    if (/163\.com|126\.net|music\.126/.test(text)) return 'wy';
    if (/qq\.com|gtimg\.cn/.test(text)) return 'tx';
    if (/kuwo\.cn/.test(text)) return 'kw';
    if (/kugou\.com/.test(text)) return 'kg';
    if (/migu\.(cn|com)|music\.migu/.test(text)) return 'mg';
    return '';
  }

  function onlineFetch(platform, method, url, body, contentType, headers, timeoutMs) {
    var merged = {};
    if (headers) Object.keys(headers).forEach(function (key) { merged[key] = headers[key]; });
    var cookie = platform ? onlineCookieHeader(platform) : '';
    if (cookie) merged.Cookie = cookie;
    return httpFetch(method, url, body, contentType, merged, timeoutMs);
  }

  function onlineCookieMap(info) {
    var map = {};
    if (!isObject(info) || !isObject(info.cookies)) return map;
    Object.keys(info.cookies).forEach(function (host) {
      String(info.cookies[host] || '').split(';').forEach(function (part) {
        var index = part.indexOf('=');
        if (index <= 0) return;
        var name = part.slice(0, index).trim();
        var value = part.slice(index + 1).trim();
        if (name && value && !map[name]) map[name] = value;
      });
    });
    return map;
  }

  // 酷我 / 酷狗 / 咪咕 没有像网易云、QQ 那样现成的昵称接口，登录页只给 cookie。
  // 这三个站有的账号会把昵称写进 cookie，先从 cookie 里捞一次，捞不到就只显示「已登录」。
  var ONLINE_NICK_COOKIES = ['nickname', 'nickName', 'nick', 'userName', 'username', 'uname', 'user_nick', 'displayName', 'user_nickname'];

  function onlineNickFromCookies(info) {
    var jar = onlineCookieMap(info);
    for (var i = 0; i < ONLINE_NICK_COOKIES.length; i += 1) {
      var raw = jar[ONLINE_NICK_COOKIES[i]];
      if (!raw) continue;
      var value = raw;
      try { value = decodeURIComponent(raw.replace(/\+/g, ' ')); } catch (error) { value = raw; }
      value = String(value || '').trim();
      if (!value || value.length > 24) continue;
      if (/^[0-9a-f]{16,}$/i.test(value)) continue; // 十六进制票据，不是昵称
      if (/^[0-9%_.-]+$/.test(value)) continue;    // 纯数字或纯符号
      return value;
    }
    return '';
  }

  var QQ_NICK_KEYS = ['nick', 'nickname', 'name', 'nickName'];
  var QQ_VIP_FLAGS = ['vipType', 'vipFlag', 'isVip', 'isVIP', 'isVipUser', 'vip', 'svip', 'star', 'ystar', 'huge_vip', 'huge_vip_flag', 'year_flag', 'huge_year_flag', 'twelve', 'isGreenVip', 'isSuperGreenVip', 'greenVip', 'superGreenVip', 'vipLevel'];

  // 会员标识分散在 identity / userinfo 等嵌套块里，取所有会员字段里的最大值，任一 > 0 即会员。
  function qqVipFlag(node) {
    var best = 0;
    (function walk(current, depth) {
      if (!current || typeof current !== 'object' || depth > 5) return;
      QQ_VIP_FLAGS.forEach(function (name) {
        if (current[name] === undefined || current[name] === null || typeof current[name] === 'object') return;
        var value = Number(current[name]);
        if (isFinite(value) && value > best) best = value;
      });
      Object.keys(current).forEach(function (name) {
        if (current[name] && typeof current[name] === 'object') walk(current[name], depth + 1);
      });
    })(node, 0);
    return best;
  }

  function pickDeep(node, names, depth) {
    if (!node || typeof node !== 'object' || depth > 5) return '';
    for (var i = 0; i < names.length; i += 1) {
      var direct = node[names[i]];
      if (direct !== undefined && direct !== null && direct !== '' && typeof direct !== 'object') return direct;
    }
    var keys = Object.keys(node);
    for (var k = 0; k < keys.length; k += 1) {
      var child = node[keys[k]];
      if (child && typeof child === 'object') {
        var found = pickDeep(child, names, depth + 1);
        if (found !== '') return found;
      }
    }
    return '';
  }

  function qqGTK(key) {
    var h = 5381;
    var text = String(key || '');
    for (var i = 0; i < text.length; i += 1) h = (h * 33 + text.charCodeAt(i)) & 0x7fffffff;
    return String(h);
  }

  async function onlineProbeProfile(platform) {
    var result = { known: false, logged: false, nick: '', vip: 0 };
    if (platform !== 'wy' && platform !== 'tx') return result;
    result.known = true;
    try {
      if (platform === 'wy') {
        var wy = await onlineFetch('wy', 'GET', 'https://music.163.com/api/nuser/account/get', '', '', { 'User-Agent': 'Mozilla/5.0', 'Referer': 'https://music.163.com/' }, 12000);
        var wyJson = safeJson(responseText(wy), null);
        var profile = wyJson && wyJson.profile;
        var account = wyJson && wyJson.account;
        var nick = String((profile && profile.nickname) || (account && account.nickname) || '');
        // 未登录时接口会下发游客 profile（昵称「云村村民xxxx」），只有 account 存在且非游客才算登录。
        if (account && (account.id || account.uid || account.userId) && !/^云村村民/.test(nick)) {
          result.logged = true;
          result.nick = nick;
          result.vip = Number(profile && profile.vipType) > 0 ? 1 : 0;
        }
      } else {
        var info = onlineLoginInfo('tx');
        var jar = onlineCookieMap(info);
        var uin = String(jar.uin || jar.wxuin || jar.pqq_uin || '').replace(/^o/i, '').replace(/[^\d]/g, '').replace(/^0+(?=\d)/, '');
        var key = String(jar.qqmusic_key || jar.qm_keyst || jar.music_key || '');
        if (!uin && !key) { result.known = true; return result; }
        // 页面接口校验登录态要带 uin 与 g_tk，缺 uin 时无法确认，保留已保存的登录态。
        if (!uin) { result.known = false; return result; }
        var gtk = qqGTK(key);
        // 网页登录态的权威校验：未登录时这个接口固定回 code 1000，登录后按 uin 读自己主页。
        var homeUrl = 'https://c6.y.qq.com/rsc/fcgi-bin/fcg_get_profile_homepage.fcg?g_tk=' + gtk
          + '&format=json&inCharset=utf-8&outCharset=utf-8&notice=0&cid=205360838&needNewCode=0'
          + '&loginUin=' + encodeURIComponent(uin) + '&hostUin=0&userid=' + encodeURIComponent(uin) + '&reqfrom=1';
        var home = await onlineFetch('tx', 'GET', homeUrl, '', '', { 'User-Agent': 'Mozilla/5.0', 'Referer': 'https://y.qq.com/' }, 12000);
        var homeJson = safeJson(responseText(home), null);
        var homeCode = homeJson ? Number(homeJson.code) : NaN;
        if (homeCode === 0) {
          result.logged = true;
          result.nick = String(pickDeep(homeJson.data || {}, QQ_NICK_KEYS, 0) || '');
        }
        // 兜底再问一次账号信息：登录成功时 req.code 为 0，未登录是 500003。
        var infoPayload = JSON.stringify({
          comm: {
            ct: 24, cv: 0, uin: uin, qqmusic_key: key, format: 'json',
            inCharset: 'utf-8', outCharset: 'utf-8', notice: 0, platform: 'yqq.json', needNewCode: 0
          },
          req: { module: 'music.UserInfo.userInfo', method: 'GetLoginUserInfo', param: {} }
        });
        var infoRes = await onlineFetch('tx', 'POST', 'https://u.y.qq.com/cgi-bin/musicu.fcg', infoPayload, 'application/json', { 'User-Agent': 'Mozilla/5.0', 'Referer': 'https://y.qq.com/' }, 12000);
        var infoJson = safeJson(responseText(infoRes), null);
        var infoCode = infoJson && infoJson.req ? Number(infoJson.req.code) : NaN;
        var infoData = infoJson && infoJson.req && infoJson.req.data;
        if (infoCode === 0) {
          result.logged = true;
          if (!result.nick) result.nick = String(pickDeep(infoData || {}, QQ_NICK_KEYS, 0) || '');
        }
        // 会员等级：vip_login_base 是 QQ 音乐网页端自用的接口，登录后才下发 identity 明细。
        var vipPayload = JSON.stringify({
          comm: {
            ct: 24, cv: 0, uin: uin, qqmusic_key: key, format: 'json',
            inCharset: 'utf-8', outCharset: 'utf-8', notice: 0, platform: 'yqq.json', needNewCode: 0
          },
          req: { module: 'VipLogin.VipLoginInter', method: 'vip_login_base', param: {} }
        });
        var vipRes = await onlineFetch('tx', 'POST', 'https://u.y.qq.com/cgi-bin/musicu.fcg', vipPayload, 'application/json', { 'User-Agent': 'Mozilla/5.0', 'Referer': 'https://y.qq.com/' }, 12000);
        var vipJson = safeJson(responseText(vipRes), null);
        var vipCode = vipJson && vipJson.req ? Number(vipJson.req.code) : NaN;
        var vipData = vipJson && vipJson.req && vipJson.req.data;
        if (vipCode === 0 && vipData) {
          result.vip = qqVipFlag(vipData) > 0 ? 1 : 0;
          if (!result.nick) result.nick = String(pickDeep(vipData, QQ_NICK_KEYS, 0) || '');
        }
        if (!result.logged && homeCode !== 1000 && infoCode !== 1000) {
          // 三个接口都没给出明确结论（网络或接口异常），不要据此清掉已保存的登录态。
          result.known = false;
        }
      }
    } catch (error) { result.known = false; }
    return result;
  }


  async function onlineLoginStart(platform) {
    var config = ONLINE_LOGIN[platform];
    if (!config) return;
    var response = null;
    try {
      response = await nativeAsync('platformLogin', [config.url, JSON.stringify(config.hosts), config.label], null, 600000);
    } catch (error) {
      toast('无法打开登录页');
      return;
    }
    if (!response || !response.ok) {
      if (response && response.cancelled) toast('已取消登录');
      return;
    }
    var cookies = {};
    try { cookies = JSON.parse(response.cookies || '{}'); } catch (error) { cookies = {}; }
    if (!Object.keys(cookies).length) {
      toast('没有读到登录信息，请登录后再点完成');
      return;
    }
    onlineLogins()[platform] = { cookies: cookies, at: Date.now(), nick: '', vip: 0, verified: 0 };
    persist();
    var probe = await onlineProbeProfile(platform);
    if (probe.known && !probe.logged) {
      delete onlineLogins()[platform];
      persist();
      onlineSyncViews();
      toast('没有检测到登录状态，请在页面登录后点完成');
      return;
    }
    var info = onlineLoginInfo(platform);
    if (info) {
      info.verified = probe.known ? 1 : 0;
      info.nick = probe.nick || onlineNickFromCookies(info) || '';
      info.vip = probe.vip;
      persist();
    }
    onlineSyncViews();
    if (probe.vip) toast('已登录' + config.label + '（会员）');
    else toast('已登录' + config.label);
  }

  function openOnlineAccountSheet() {
    var rows = ['tx', 'wy', 'kw', 'kg', 'mg'].map(function (key) {
      var config = ONLINE_LOGIN[key];
      var info = onlineLoginInfo(key);
      var detail = info ? (info.nick || (info.vip ? '会员' : '已登录')) : '未登录';
      return '<button class="online-scope-row' + (info ? ' is-on' : '') + '" type="button" data-online-account="' + key + '">' +
        '<span class="online-scope-name">' + config.label + '</span>' +
        '<span class="online-account-state">' + esc(detail) + '</span></button>';
    }).join('');
    var sheet = openSheet({ title: '音乐账号', body: '<div class="online-results">' + rows + '</div>' });
    sheet.body.addEventListener('click', function (event) {
      var button = event.target.closest('[data-online-account]');
      if (!button) return;
      var key = button.getAttribute('data-online-account');
      var config = ONLINE_LOGIN[key];
      var info = onlineLoginInfo(key);
      if (!info) {
        sheet.close();
        onlineLoginStart(key);
        return;
      }
      dialogConfirm({
        title: config.label,
        message: '已登录' + (info.nick ? '：' + info.nick : '') + '。退出后需要重新登录才能继续使用该平台。',
        confirmText: '退出登录',
        danger: true
      }).then(function (ok) {
        if (!ok) return;
        delete onlineLogins()[key];
        persist();
        onlineSyncViews();
        sheet.close();
        toast('已退出' + config.label + '账号');
      });
    });
  }

  function onlineSourceLabel(item) {
    if (!item) return '';
    var alias = String(item.alias || '').trim();
    return alias || String(item.name || '播放来源');
  }

  function onlineScopeLabel() {
    var channel = onlineChannel();
    var name = onlinePlatformLabel(channel) || '全部平台';
    var source = onlineCurrentSource();
    if (source) return name + ' · ' + onlineSourceLabel(source);
    return name;
  }

  function onlineSearchHtml() {
    return '<div class="online-search" id="onlineSearchBox">' +
      icon('search', 'icon-18') +
      '<input id="onlineSearchInput" type="search" placeholder="在线搜索" autocomplete="off" enterkeyhint="search" aria-label="在线搜索">' +
      '<button class="online-scope" type="button" data-online-scope aria-haspopup="dialog">' +
      '<span>' + esc(onlineScopeLabel()) + '</span>' + icon('chevron', 'icon-14') + '</button>' +
    '</div>';
  }

  function openOnlineScopeSheet() {
    var channel = onlineChannel();
    var currentKey = String(state.data.settings.onlineSourceKey || '');
    var rows = [''].concat(ONLINE_PLATFORMS.map(function (item) { return item.key; })).map(function (key) {
      var item = key ? { key: key, label: onlinePlatformLabel(key) } : { key: '', label: '全部平台' };
      var on = channel === key;
      return '<button class="online-scope-row' + (on ? ' is-on' : '') + '" type="button" data-online-platform="' + item.key + '">' +
        '<span class="online-scope-name">' + item.label + '</span>' +
        '<span class="online-account-state">' + (key ? esc(onlineLoginLabel(key)) : '') + '</span>' +
        '<span class="online-scope-mark">' + (on ? icon('check', 'icon-14') : '') + '</span></button>';
    }).join('');
    var noneRow = '<button class="online-scope-row' + (!currentKey ? ' is-on' : '') + '" type="button" data-online-source="">' +
      '<span class="online-scope-name">使用音乐平台</span><span class="online-scope-mark">' + (!currentKey ? icon('check', 'icon-14') : '') + '</span></button>';
    var sources = onlineSources().map(function (item) {
      var on = item.key === currentKey;
      return '<div class="online-scope-item">' +
        '<button class="online-scope-row' + (on ? ' is-on' : '') + '" type="button" data-online-source="' + esc(item.key) + '">' +
        '<span class="online-scope-name">' + esc(onlineSourceLabel(item)) + '</span>' +
        '<span class="online-scope-mark">' + (on ? icon('check', 'icon-14') : '') + '</span></button>' +
        '<button class="online-scope-edit" type="button" data-online-source-rename="' + esc(item.key) + '" aria-label="重命名播放来源">' + icon('edit', 'icon-16') + '</button>' +
        '<button class="online-scope-del" type="button" data-online-source-del="' + esc(item.key) + '" aria-label="移除播放来源">' + icon('trash', 'icon-16') + '</button>' +
      '</div>';
    }).join('');
    var body = '<div class="online-scope-list">' +
      '<p class="online-scope-title">音乐平台</p>' + rows +
      '<div class="online-scope-sep"></div>' +
      '<p class="online-scope-title">播放来源</p>' + noneRow + sources +
      '</div>' +
      '<button class="button online-import" type="button" data-online-import>' + icon('plus', 'icon-18') + '<span>导入其他付费平台</span></button>';
    var sheet = openSheet({ title: '搜索范围', body: body });
    sheet.body.addEventListener('click', function (event) {
      var platformButton = event.target.closest('[data-online-platform]');
      if (platformButton) {
        var platformKey = platformButton.getAttribute('data-online-platform');
        state.data.settings.onlineChannel = platformKey;
        persist();
        sheet.close();
        musicRefresh();
        if (platformKey && !onlineLoginInfo(platformKey) && ONLINE_LOGIN[platformKey]) {
          dialogConfirm({
            title: ONLINE_LOGIN[platformKey].label,
            message: '非会员账号可能无法播放歌曲，建议登录会员账号。',
            confirmText: '去登录',
            cancelText: '稍后'
          }).then(function (ok) {
            if (ok) onlineLoginStart(platformKey);
          });
        }
        return;
      }
      var sourceButton = event.target.closest('[data-online-source]');
      if (sourceButton) {
        var sourceKey = sourceButton.getAttribute('data-online-source');
        state.data.settings.onlineSourceKey = sourceKey || '';
        persist();
        sheet.close();
        musicRefresh();
        return;
      }
      var remove = event.target.closest('[data-online-source-del]');
      if (remove) {
        onlineRemoveSource(remove.getAttribute('data-online-source-del'));
        sheet.close();
        return;
      }
      var rename = event.target.closest('[data-online-source-rename]');
      if (rename) {
        onlineRenameSource(rename.getAttribute('data-online-source-rename'));
        sheet.close();
        return;
      }
      if (event.target.closest('[data-online-import]')) {
        sheet.close();
        onlineImportSource();
      }
    });
  }

  async function onlineImportSource() {
    var picked = null;
    try {
      picked = await nativeAsync('pickSoundSource', [], null, 180000);
    } catch (error) {
      picked = null;
    }
    if (!picked) return;
    if (picked.cancelled) return;
    if (!picked.ok) {
      toast(picked.error || '导入播放来源失败');
      return;
    }
    var list = state.data.settings.soundSources;
    if (!Array.isArray(list)) list = state.data.settings.soundSources = [];
    var name = String(picked.name || '播放来源').slice(0, 24);
    list.push({ key: picked.key, name: name, size: Number(picked.size) || 0, at: picked.at === true, addedAt: Date.now() });

    state.data.settings.onlineSourceKey = picked.key;
    delete lxHosts[picked.key];
    delete lxSourceFailAt[picked.key];
    persist();
    musicRefresh();
    toast('已导入「' + name + '」');
  }

  function onlineRenameSource(key) {
    var list = onlineSources();
    var item = null;
    for (var i = 0; i < list.length; i += 1) {
      if (list[i].key === key) { item = list[i]; break; }
    }
    if (!item) return;
    var realName = String(item.name || '播放来源');
    var body = document.createElement('div');
    body.className = 'music-info';
    body.innerHTML = '<label>显示名称<input class="music-input" id="srcAlias" type="text" maxlength="20" value="' + esc(String(item.alias || realName)) + '" placeholder="' + esc(realName) + '"></label>';
    var footer = document.createElement('div');
    footer.className = 'modal-actions';
    var cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.className = 'button';
    cancel.textContent = '取消';
    var save = document.createElement('button');
    save.type = 'button';
    save.className = 'button primary';
    save.textContent = '保存';
    footer.appendChild(cancel);
    footer.appendChild(save);
    var modal = createModal({ title: '重命名播放来源', body: body, footer: footer });
    cancel.addEventListener('click', function () { modal.close(); });
    save.addEventListener('click', function () {
      var input = body.querySelector('#srcAlias');
      var next = String(input ? input.value : '').trim().slice(0, 20);
      if (!next || next === realName) delete item.alias;
      else item.alias = next;
      persist();
      musicRefresh();
      toast(next && next !== realName ? '已重命名为「' + next + '」' : '已恢复原名称');
      modal.close();
      openOnlineScopeSheet();
    });
  }

  function onlineRemoveSource(key) {
    var list = state.data.settings.soundSources;
    if (!Array.isArray(list)) return;
    state.data.settings.soundSources = list.filter(function (item) { return item.key !== key; });
    if (state.data.settings.onlineSourceKey === key) {
      var rest = onlineSources();
      state.data.settings.onlineSourceKey = rest.length ? rest[0].key : "";
    }
    delete lxHosts[key];
    delete lxSourceFailAt[key];
    persist();
    musicRefresh();
    nativeAsync("deleteSoundSource", [key], null, 10000).catch(function () { });
    toast("已删除该平台");
  }

  function onlineClean(text) {
    return String(text || '')
      .replace(/<[^>]*>/g, '')
      .replace(/\\u([0-9a-fA-F]{4})/g, function (all, hex) { return String.fromCharCode(parseInt(hex, 16)); })
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/g, "'")
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function onlineResultsHtml(items) {
    var ok = items.filter(function (item) { return !item.error; });
    if (!ok.length) return '<p class="online-empty">没有搜索到歌曲</p>';
    return ok.map(function (item) {
      var key = item.platform + '|' + item.id;
      onlineResultsIndex[key] = item;
      return '<div class="online-result" role="button" tabindex="0" data-online-play="' + esc(key) + '">' +
        '<span class="online-result-copy"><strong>' + esc(onlineClean(item.name)) + '</strong>' +
        '<small>' + esc(onlineClean([item.singer, item.album].filter(Boolean).join(' · '))) + '</small></span>' +
        '<span class="online-result-src">' + esc(onlinePlatformLabel(item.platform)) + '</span>' +
        '<button class="online-result-add" type="button" data-online-add="' + esc(key) + '" aria-label="加到当前歌单">' + icon('plus') + '</button></div>';
    }).join('');
  }

  async function onlineSearchRun(keyword) {
    var query = String(keyword || '').trim();
    if (!query) return;
    var channel = onlineChannel();
    var targets = channel ? [channel] : ONLINE_PLATFORMS.map(function (item) { return item.key; });


    onlineResultsIndex = {};
    var sheet = openSheet({
      title: '在线搜索',
      full: true,
      body: '<div class="online-results" id="onlineResults"><p class="online-empty">正在搜索「' + esc(query) + '」…</p></div>'
    });
    var box = sheet.body.querySelector('#onlineResults');
    var lists = await Promise.all(targets.map(function (platform) {
      return onlineSearchPlatform(platform, query).catch(function () { return []; });
    }));
    var flat = [];
    lists.forEach(function (list) { flat = flat.concat(list); });
    if (box) box.innerHTML = onlineResultsHtml(flat);
    if (typeof sheet.relayout === 'function') sheet.relayout();
    sheet.body.addEventListener('click', function (event) {
      var add = event.target.closest('[data-online-add]');
      if (add) {
        event.preventDefault();
        event.stopPropagation();
        var added = onlineResultsIndex[add.getAttribute('data-online-add')];
        if (added) onlineAddFromSearch(added, add);
        return;
      }
      var hit = event.target.closest('[data-online-play]');
      if (!hit) return;
      var item = onlineResultsIndex[hit.getAttribute('data-online-play')];
      if (!item) return;
      sheet.close();
      onlinePlay(item);
    });
  }

  // 统一搜索适配层：平台适配器只负责「请求 + 归一化成统一 song 对象」，
  // 分页、重试、去重、错误归类、字段清洗都收在这一层，换平台只需要加一条适配器。
  var ONLINE_SEARCH_PAGE_SIZE = 30;
  var onlineSearchErrors = {};

  var ONLINE_SEARCH_ADAPTERS = [
    { key: 'tx', label: '球球', search: onlineSearchTx },
    { key: 'wy', label: '网易云', search: onlineSearchWy },
    { key: 'kw', label: '酷我', search: onlineSearchKw },
    { key: 'kg', label: '酷狗', search: onlineSearchKg },
    { key: 'mg', label: '咪咕', search: onlineSearchMg }
  ];

  function onlineSearchAdapter(platform) {
    for (var i = 0; i < ONLINE_SEARCH_ADAPTERS.length; i += 1) {
      if (ONLINE_SEARCH_ADAPTERS[i].key === platform) return ONLINE_SEARCH_ADAPTERS[i];
    }
    return null;
  }

  function onlineCleanText(value) {
    return String(value == null ? '' : value)
      // 有的接口把文本二次转义过，会直接把 \u0026、\u4e00 这种字面量返回来（还可能带两层反斜杠），
      // 不解码的话歌名/歌手里会原样显示出「周杰伦\u0026五月天」。
      .replace(/\\+u([0-9a-fA-F]{4})/g, function (match, hex) {
        return String.fromCharCode(parseInt(hex, 16));
      })
      .replace(/\\+\//g, '/')
      .replace(/\\+(["'])/g, '$1')
      .replace(/<[^>]*>/g, ' ')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/[\u0000-\u001f\u007f]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function onlineNormalizeSong(platform, item) {
    if (!item) return null;
    var id = onlineCleanText(item.id).slice(0, 120);
    var name = onlineCleanText(item.name).slice(0, 80);
    if (!id || !name) return null;
    return {
      platform: platform,
      id: id,
      name: name,
      singer: onlineCleanText(item.singer).slice(0, 80),
      album: onlineCleanText(item.album).slice(0, 80),
      cover: String(item.cover || '').trim().slice(0, 500),
      duration: Math.max(0, Math.round(Number(item.duration) || 0)),
      albumId: item.albumId ? String(item.albumId).slice(0, 120) : '',
      lyricUrl: item.lyricUrl ? String(item.lyricUrl).slice(0, 500) : ''
    };
  }

  function onlineNormalizeSongs(platform, list) {
    var out = [];
    var seen = {};
    (Array.isArray(list) ? list : []).forEach(function (item) {
      var song = onlineNormalizeSong(platform, item);
      if (!song) return;
      var key = song.id + '|' + song.name;
      if (seen[key]) return;
      seen[key] = true;
      out.push(song);
    });
    return out;
  }

  async function onlineSearchPlatform(platform, keyword, page) {
    var adapter = onlineSearchAdapter(platform);
    var query = onlineCleanText(keyword);
    if (!adapter || !query) return [];
    var pageNo = Math.max(1, Math.round(Number(page) || 1));
    var lastError = null;
    for (var attempt = 0; attempt < 2; attempt += 1) {
      try {
        var list = await adapter.search(query, pageNo);
        var songs = onlineNormalizeSongs(platform, list);
        delete onlineSearchErrors[platform];
        return songs;
      } catch (error) {
        lastError = error;
        if (attempt === 0) await delay(300);
      }
    }
    onlineSearchErrors[platform] = String((lastError && lastError.message) || '搜索失败');
    if (typeof console !== 'undefined' && console.warn) console.warn('[online] ' + platform + ' 搜索失败', lastError);
    return [];
  }

  async function onlineSearchKw(keyword, page) {
    var pageNo = Math.max(1, Math.round(Number(page) || 1));
    var url = 'https://search.kuwo.cn/r.s?all=' + encodeURIComponent(keyword) +
      '&ft=music&itemset=web_2013&client=kt&pn=' + ((pageNo - 1) * ONLINE_SEARCH_PAGE_SIZE) + '&rn=' + ONLINE_SEARCH_PAGE_SIZE + '&rformat=json&encoding=utf8';
    var response = await onlineFetch('kw', 'GET', url, '', '', { 'User-Agent': 'Mozilla/5.0', 'Referer': 'https://www.kuwo.cn/' }, 15000);
    var raw = responseText(response).trim();
    var json = null;
    try {
      json = JSON.parse(raw);
    } catch (error) {
      json = JSON.parse(raw.replace(/'/g, '"'));
    }
    var list = (json && json.abslist) || [];
    return list.map(function (item) {
      return {
        platform: 'kw',
        id: String(item.MUSICRID || '').replace(/^MUSIC_/, ''),
        name: String(item.SONGNAME || '').trim(),
        singer: String(item.ARTIST || '').trim(),
        album: String(item.ALBUM || '').trim(),
        cover: kwCoverPath(item.pic || item.albumpic || item.web_albumpic_short || item.albumpic_short || ''),
        duration: Math.round((Number(item.DURATION) || 0) * 1000)
      };
    }).filter(function (item) { return item.id && item.name; });
  }

  async function onlineSearchKg(keyword, page) {
    var pageNo = Math.max(1, Math.round(Number(page) || 1));
    var url = 'https://songsearch.kugou.com/song_search_v2?keyword=' + encodeURIComponent(keyword) +
      '&page=' + pageNo + '&pagesize=' + ONLINE_SEARCH_PAGE_SIZE + '&platform=WebFilter&tag=em&filter=2&iscorrection=1&privilege_filter=0';
    var response = await onlineFetch('kg', 'GET', url, '', '', { 'User-Agent': 'Mozilla/5.0', 'Referer': 'https://www.kugou.com/' }, 15000);
    var json = safeJson(responseText(response), null);
    var info = (json && json.data && json.data.lists) || [];
    if (!Array.isArray(info)) info = [];
    return info.map(function (item) {
      var singers = Array.isArray(item.Singers)
        ? item.Singers.map(function (one) { return one && one.name; }).filter(Boolean).join('/')
        : String(item.SingerName || item.Singers || '');
      return {
        platform: 'kg',
        id: String(item.FileHash || item.hash || ''),
        albumId: String(item.AlbumID || item.album_id || ''),
        name: String(item.SongName || item.songname || '').trim(),
        singer: String(singers || '').trim(),
        album: String(item.AlbumName || item.album_name || '').trim(),
        cover: String(item.Image || item.img || item.album_img || (item.trans_param && item.trans_param.union_cover) || '').replace('{size}', '400'),
        duration: Math.round((Number(item.Duration) || 0) * 1000)
      };
    }).filter(function (item) { return item.id && item.name; });
  }

  async function onlineSearchWy(keyword, page) {
    var pageNo = Math.max(1, Math.round(Number(page) || 1));
    var url = 'https://music.163.com/api/search/get/web?s=' + encodeURIComponent(keyword) + '&type=1&offset=' + ((pageNo - 1) * ONLINE_SEARCH_PAGE_SIZE) + '&limit=' + ONLINE_SEARCH_PAGE_SIZE;
    var response = await onlineFetch('wy', 'GET', url, '', '', {
      'User-Agent': 'Mozilla/5.0 (Linux; Android 13)',
      'Referer': 'https://music.163.com/'
    }, 15000);
    var json = safeJson(responseText(response), null);
    var songs = (json && json.result && json.result.songs) || [];
    return songs.map(function (item) {
      var artists = (item.artists || item.ar || []).map(function (a) { return a.name; }).join('/');
      return {
        platform: 'wy',
        id: String(item.id || ''),
        name: String(item.name || '').trim(),
        singer: String(artists || '').trim(),
        album: String((item.album && item.album.name) || (item.al && item.al.name) || '').trim(),
        cover: String((item.album && item.album.picUrl) || (item.al && item.al.picUrl) || '').trim(),
        duration: Math.round(Number(item.duration || item.dt) || 0)
      };
    }).filter(function (item) { return item.id && item.name; });
  }

  async function onlineSearchTx(keyword, page) {
    var pageNo = Math.max(1, Math.round(Number(page) || 1));
    var payload = {
      comm: { ct: 11, cv: 1003006 },
      req: {
        method: 'DoSearchForQQMusicMobile',
        module: 'music.search.SearchCgiService',
        param: { search_type: 0, query: keyword, page_num: pageNo, num_per_page: ONLINE_SEARCH_PAGE_SIZE }
      }
    };
    var response = await onlineFetch('tx', 'POST', 'https://u.y.qq.com/cgi-bin/musicu.fcg', JSON.stringify(payload), 'application/json', {
      'User-Agent': 'Mozilla/5.0',
      'Referer': 'https://y.qq.com/'
    }, 15000);
    var json = safeJson(responseText(response), null);
    var body = (json && json.req && json.req.data && json.req.data.body) || {};
    var list = body.item_song || (body.song && (body.song.list || body.song.itemlist)) || [];
    if (!Array.isArray(list)) list = [];
    return list.map(function (item) {
      var singers = (item.singer || []).map(function (a) { return a.name; }).join('/');
      var albumMid = String((item.album && item.album.mid) || item.albummid || '');
      return {
        platform: 'tx',
        id: String(item.mid || item.songmid || ''),
        name: String(item.name || item.title || item.songname || '').trim(),
        singer: String(singers || '').trim(),
        album: String((item.album && item.album.name) || '').trim(),
        cover: albumMid ? 'https://y.gtimg.cn/music/photo_new/T002R500x500M000' + albumMid + '.jpg' : '',
        duration: Math.round((Number(item.interval) || 0) * 1000)
      };
    }).filter(function (item) { return item.id && item.name; });
  }

  async function onlineSearchMg(keyword, page) {
    var pageNo = Math.max(1, Math.round(Number(page) || 1));
    var url = 'https://app.c.nf.migu.cn/MIGUM2.0/v1.0/content/search_all.do?&text=' + encodeURIComponent(keyword) +
      '&pageNo=' + pageNo + '&pageSize=' + ONLINE_SEARCH_PAGE_SIZE + '&searchSwitch=' + encodeURIComponent(JSON.stringify({ song: 1, album: 0, singer: 0, tagSong: 1 }));
    var response = await onlineFetch('mg', 'GET', url, '', '', { 'User-Agent': 'Mozilla/5.0', 'Referer': 'https://m.music.migu.cn/' }, 15000);
    var json = safeJson(responseText(response), null);
    var list = (json && json.songResultData && json.songResultData.result) || [];
    if (!Array.isArray(list)) list = [];
    return list.map(function (item) {
      var singers = (item.singers || []).map(function (a) { return a.name; }).join('/');
      var albums = (item.albums || []).map(function (a) { return a.name; }).join('/');
      return {
        platform: 'mg',
        id: String(item.copyrightId || item.contentId || item.id || ''),
        lyricUrl: String(item.lyricUrl || item.lrcUrl || '').trim(),
        name: String(item.name || '').trim(),
        singer: String(singers || '').trim(),
        album: String(albums || '').trim(),
        cover: String(item.img3 || item.img2 || item.img1 || item.pic || '').replace('{size}', '400'),
        duration: Math.round((Number(item.duration) || 0) * 1000)
      };
    }).filter(function (item) { return item.id && item.name; });
  }

  var lastDirectQuality = '';

  // 没选音源时走平台自带接口：带上登录 cookie，会员账号能拿到更高码率的直链
  async function onlinePlatformDirectUrl(item) {
    lastDirectQuality = '';
    var platform = item.platform;
    var id = String(item.id || '').replace(/^MUSIC_/, '');
    if (!id) return '';
    var ua = 'Mozilla/5.0 (Linux; Android 13)';
    if (platform === 'kw') {
      var br = musicQualityRank(state.data.settings.playQuality) >= 2 ? '320kmp3' : '128kmp3';
      try {
        var kwJson = await onlineFetch('kw', 'GET', 'https://antiserver.kuwo.cn/anti.s?type=convert_url3&br=' + br + '&response=url&rid=MUSIC_' + encodeURIComponent(id), '', '', { 'User-Agent': ua }, 12000);
        var kwData = safeJson(responseText(kwJson), null);
        if (kwData && /^https?:\/\//.test(String(kwData.url || ''))) { lastDirectQuality = br === '320kmp3' ? '320k' : '128k'; return String(kwData.url); }
      } catch (error) { }
      try {
        var kwPlain = await onlineFetch('kw', 'GET', 'https://antiserver.kuwo.cn/anti.s?type=convert_url&format=mp3&response=url&rid=MUSIC_' + encodeURIComponent(id), '', '', { 'User-Agent': ua }, 12000);
        var kwUrl = String(responseText(kwPlain) || '').trim();
        if (/^https?:\/\//.test(kwUrl)) { lastDirectQuality = '128k'; return kwUrl; }
      } catch (error) { }
      return '';
    }
    if (platform === 'wy') {
      var wyBrs = ['999000', '320000', '192000', '128000'];
      for (var wi = 0; wi < wyBrs.length; wi += 1) {
        try {
          // ids 的方括号必须编码，否则服务端会当参数错误处理
          var wyRes = await onlineFetch('wy', 'GET', 'https://music.163.com/api/song/enhance/player/url?ids=%5B' + encodeURIComponent(id) + '%5D&br=' + wyBrs[wi], '', '', { 'User-Agent': ua, 'Referer': 'https://music.163.com/' }, 12000);
          var wyJson = safeJson(responseText(wyRes), null);
          var wyItem = wyJson && wyJson.data && wyJson.data[0];
          if (wyItem && /^https?:\/\//.test(String(wyItem.url || ''))) {
            lastDirectQuality = wyBrs[wi] === '999000' ? 'flac' : (wyBrs[wi] === '320000' ? '320k' : '128k');
            return String(wyItem.url);
          }
        } catch (error) { }
      }
      return '';
    }
    if (platform === 'tx') {
      try {
        var txRes = await onlineFetch('tx', 'GET', 'https://c.y.qq.com/base/fcgi-bin/fcg_music_express_mobile3.fcg?format=json205361747&platform=yqq&cid=205361747&songmid=' + encodeURIComponent(id) + '&filename=C400' + encodeURIComponent(id) + '.m4a&guid=10000', '', '', { 'User-Agent': ua, 'Referer': 'https://y.qq.com/' }, 12000);
        var txJson = safeJson(responseText(txRes), null);
        var txVkey = txJson && txJson.data && txJson.data.items && txJson.data.items[0] && txJson.data.items[0].vkey;
        if (txVkey) {
          lastDirectQuality = '128k';
          return 'https://dl.stream.qqmusic.qq.com/C400' + encodeURIComponent(id) + '.m4a?vkey=' + encodeURIComponent(txVkey) + '&guid=10000&uin=0&fromtag=66';
        }
      } catch (error) { }
      return '';
    }
    if (platform === 'kg') {
      try {
        var kgUrl = 'https://wwwapi.kugou.com/yy/index.php?r=play/getdata&hash=' + encodeURIComponent(id) + '&mid=1&platid=4';
        if (item.albumId) kgUrl += '&album_id=' + encodeURIComponent(item.albumId);
        var kgRes = await onlineFetch('kg', 'GET', kgUrl, '', '', { 'User-Agent': ua, 'Referer': 'https://www.kugou.com/' }, 12000);
        var kgJson = safeJson(responseText(kgRes), null);
        var kgData = (kgJson && kgJson.data) || {};
        if (/^https?:\/\//.test(String(kgData.play_url || ''))) return String(kgData.play_url);
      } catch (error) { }
      return '';
    }
    return '';
  }

  // 备选方案：按网易云歌曲 ID 解析直链，带上网易云登录 cookie 可拿 VIP 歌曲
  var WYY_BACKUP_URL = AppSecrets.wyyBackupUrl || '';
  var WYY_BACKUP_KEY = AppSecrets.wyyBackupKey || '';

  function wyyBackupApplies() {
    var wyInfo = onlineLoginInfo('wy');
    if (wyInfo && wyInfo.vip) return true;
    return msSourcePref() === 'config';
  }

  async function wyyBackupFindId(item) {
    var id = String(item.id || '').replace(/^MUSIC_/, '').trim();
    if (item.platform === 'wy' && /^\d+$/.test(id)) return id;
    var name = String(item.name || '').trim();
    if (!name) return '';
    var singer = String(item.singer || '').trim();
    try {
      // 接口只认网易云 ID：其他平台的歌先按歌名 + 歌手搜一次网易云，挑最接近的一首
      var list = await onlineSearchWy(singer ? name + ' ' + singer : name, 1);
      if (!Array.isArray(list) || !list.length) return '';
      var lowerName = name.toLowerCase();
      var singerParts = singer.toLowerCase().split(/[\/,、\s]+/).filter(Boolean);
      var best = null;
      var bestScore = 0;
      for (var i = 0; i < list.length && i < 10; i += 1) {
        var song = list[i];
        var songName = String(song.name || '').trim().toLowerCase();
        var score = 0;
        if (songName === lowerName) score += 4;
        else if (songName.indexOf(lowerName) >= 0 || lowerName.indexOf(songName) >= 0) score += 2;
        var songSinger = String(song.singer || '').toLowerCase();
        for (var s = 0; s < singerParts.length; s += 1) {
          if (songSinger.indexOf(singerParts[s]) >= 0) { score += 1; break; }
        }
        if (score > bestScore) { bestScore = score; best = song; }
      }
      if (best && best.id) return String(best.id);
    } catch (error) { }
    return '';
  }

  async function wyyBackupUrl(item) {
    if (!wyyBackupApplies() || !WYY_BACKUP_URL || !WYY_BACKUP_KEY) return '';
    var id = await wyyBackupFindId(item);
    if (!id) return '';
    var params = 'apikey=' + encodeURIComponent(WYY_BACKUP_KEY) + '&id=' + encodeURIComponent(id);
    if (onlineLoginInfo('wy')) {
      var cookie = onlineCookieHeader('wy');
      if (cookie) params += '&cookie=' + encodeURIComponent(cookie);
    }
    try {
      // 不能用 onlineFetch：它会把网易云 cookie 也塞进请求头，这里只需按文档把 cookie 放 query
      var res = await httpFetch('GET', WYY_BACKUP_URL + '?' + params, '', '', { 'User-Agent': 'Mozilla/5.0 (Linux; Android 13)' }, 15000);
      var json = safeJson(responseText(res), null);
      var data = (json && (json.data || json.result)) || {};
      var url = String(data.url || (data.data && data.data.url) || '');
      if (/^https?:\/\//.test(url)) {
        var encodeType = String(data.encode_type || '').toLowerCase();
        lastResolveQuality = encodeType.indexOf('flac') >= 0 ? 'flac' : (Number(data.size) > 6000000 ? '320k' : '128k');
        return url;
      }
    } catch (error) { }
    if (lastSourceTrace) lastSourceTrace.push('备选方案失败');
    return '';
  }

  async function onlineResolveCore(item) {
    if (!item) return '';
    if (onlineBlockWithoutLogin(item.platform)) return '';
    if (!onlineEnabled()) {
      toast('互联网服务被关闭，无法播放');
      return '';
    }
    var preferConfig = msSourcePref() === 'config';
    var sources = sourcePriorityList();
    async function tryConfigSources() {
      if (!sources.length) return '';
      try {
        var resolved = await lxResolveFromSources(item);
        return resolved || '';
      } catch (error) {
        if (lastSourceTrace) lastSourceTrace.push('音源脚本异常');
        return '';
      }
    }
    async function tryPlatformDirect() {
      // 没登录就别去问平台要信息：先验账号再取歌，避免抓到信息却播不了
      if (!onlineLoginInfo(item.platform)) return '';
      try {
        var direct = await onlinePlatformDirectUrl(item);
        if (direct) { lastResolveQuality = lastDirectQuality; return direct; }
      } catch (error) {
        if (lastSourceTrace) lastSourceTrace.push('平台直连失败');
      }
      return '';
    }
    var first = preferConfig ? await tryConfigSources() : await tryPlatformDirect();
    if (first) return first;
    var second = preferConfig ? await tryPlatformDirect() : await tryConfigSources();
    if (second) return second;
    // 网易云 VIP 登录态或「其他配置」播放来源解析失败时，走网易云备选接口
    var backup = await wyyBackupUrl(item);
    if (backup) return backup;
    // 公开接口也拿不到时，走网易云外链跳转：会 302 到可直接播放的 mp3，非 VIP 也能出声
    if (item.platform === 'wy') {
      var outer = 'https://music.163.com/song/media/outer/url?id=' + encodeURIComponent(item.id) + '.mp3';
      lastResolveQuality = '128k';
      return outer;
    }
    return '';
  }

  function onlineResolveFailToast(item) {
    var label = onlinePlatformLabel(item.platform) || '对应平台';
    var sources = sourcePriorityList();
    var detail = (lastSourceTrace && lastSourceTrace.length) ? String(lastSourceTrace[0]).slice(0, 40) : '';
    function show(text) {
      lastResolveToastAt = Date.now();
      toast(text);
    }
    try {
      var probe = onlineProbeProfile(item.platform);
      probe.then(function (result) {
        if (result.known && !result.logged) {
          show('没有检测到' + label + '登录状态，先到「音乐账号」登录再播放');
          // 提示后自动展开登录平台抽屉，用户可直接点对应平台去登录
          setTimeout(function () {
            try { openOnlineAccountSheet(); } catch (error3) {}
          }, 420);
        } else {
          show('这首歌暂时取不到播放地址' + (detail ? '（' + detail + '）' : '') + '，可更换歌单里的其他版本或稍后重试');
        }
      }).catch(function () {
        show('这首歌暂时取不到播放地址' + (detail ? '（' + detail + '）' : '') + '，可稍后重试');
      });
    } catch (error2) {
      show('这首歌暂时取不到播放地址' + (detail ? '（' + detail + '）' : '') + '，可稍后重试');
    }
  }

  // 同一首歌的解析并发去重：连点、预取、列表里再点同一首时共用同一个 Promise，避免重复请求互相覆盖状态
  var onlineResolveInflight = {};
  // 解析结果 → 换平台信息：调用方按 url 取，避免并发时相互覆盖
  var lastResolveTargets = Object.create(null);
  function onlineResolveTargetFor(url) { return (url && lastResolveTargets[url]) || null; }

  function onlineWithTimeout(promise, ms) {
    return new Promise(function (resolve) {
      var done = false;
      var timer = setTimeout(function () {
        if (done) return;
        done = true;
        resolve('');
      }, Math.max(300, Number(ms) || 300));
      Promise.resolve(promise).then(function (value) {
        if (done) return;
        done = true;
        clearTimeout(timer);
        resolve(value);
      }).catch(function () {
        if (done) return;
        done = true;
        clearTimeout(timer);
        resolve('');
      });
    });
  }

  async function onlineResolveItem(item) {
    if (!item) return '';
    if (onlineBlockWithoutLogin(item.platform)) return '';
    var key = String(item.platform || '') + ':' + String(item.id || '');
    var startedAt = Date.now();
    xlog('resolve.start', key + ' ' + String(item.name || item.title || ''));
    if (key !== ':' && onlineResolveInflight[key]) { xlog('resolve.join', key); return onlineResolveInflight[key]; }
    var task = (async function () {
      var info = Object.assign({}, item);
      var url = await onlineResolveCore(info);
      var target = null;
      if (!url) target = await onlineRescueResolve(info);
      if (target && target.url) url = target.url;
      if (!url) {
        xlog('resolve.fail', key + ' ' + (Date.now() - startedAt) + 'ms');
        onlineResolveFailToast(item);
        return '';
      }
      xlog('resolve.ok', key + ' ' + urlHost(url) + ' ' + (Date.now() - startedAt) + 'ms' + (target ? ' via=' + target.platform : ''));
      if (url) {
        lastResolveTargets[url] = target || null;
        var keys = Object.keys(lastResolveTargets);
        for (var k = 0; k < keys.length - 30; k += 1) delete lastResolveTargets[keys[k]];
      }
      if (target) toast('原平台取不到地址，已换到' + (onlinePlatformLabel(target.platform) || '其他平台') + '播放');
      return url;
    })();
    if (key !== ':') onlineResolveInflight[key] = task;
    try {
      return await task;
    } finally {
      if (key !== ':' && onlineResolveInflight[key] === task) delete onlineResolveInflight[key];
    }
  }


  // 同一首歌去别的平台找一遍：原平台取不到地址时（版权/会员/接口抽风），换一个平台照样能放
  function onlineSongKey(text) {
    return String(text || '').toLowerCase()
      .replace(/&[a-z]+;/g, '')
      .replace(/[\(（\[【「《<]([^)）\]】」》>]*)[\)）\]】」》>]/g, function (all, inner) {
        return /live|演唱会|伴奏|纯音乐|remix|dj|翻唱|版/i.test(inner) ? ' ' + inner + ' ' : '';
      })
      .replace(/[\s\-_·・—–,，。.'"“”‘’!！?？:：;；\/\\|@#&+*~`]/g, '');
  }

  function onlineArtistKey(text) {
    return String(text || '').toLowerCase().replace(/\s+/g, '').split(/[\/、&,，]/)[0] || '';
  }

  function onlineSameSong(hit, title, artist, duration) {
    if (!hit) return false;
    if (onlineSongKey(hit.name) !== onlineSongKey(title)) return false;
    var a = onlineArtistKey(artist);
    var b = onlineArtistKey(hit.singer);
    if (!a || !b) {
      // 缺歌手信息时只认时长接近的版本，避免换到同名 Live / 翻唱
      var x = Number(duration) || 0;
      var y = Number(hit.duration) || 0;
      return !(x > 0 && y > 0 && Math.abs(x - y) > 15);
    }
    if (!(a === b || b.indexOf(a) >= 0 || a.indexOf(b) >= 0)) return false;
    var da = Number(duration) || 0;
    var db = Number(hit.duration) || 0;
    if (da > 0 && db > 0 && Math.abs(da - db) > 20) return false;
    return true;
  }

  // 原平台取不到地址时，换别的平台搜同名歌再解析；不修改入参，只返回结构化结果，由调用方一次性回写
  async function onlineRescueResolve(info) {
    var title = String(info.name || '').trim();
    var artist = String(info.singer || '').trim();
    if (!title) return null;
    var deadline = Date.now() + 12000;
    var order = ['kw', 'tx', 'kg', 'mg'];
    for (var index = 0; index < order.length; index += 1) {
      if (Date.now() > deadline) break;
      var platform = order[index];
      if (platform === info.platform) continue;
      var list = [];
      try {
        list = await onlineSearchPlatform(platform, (title + ' ' + artist).trim(), 1);
      } catch (error) { continue; }
      if (Date.now() > deadline) return null;
      for (var i = 0; i < list.length && i < 15; i += 1) {
        var remaining = deadline - Date.now();
        if (remaining <= 300) return null;
        var hit = list[i];
        if (!onlineSameSong(hit, title, artist, info.duration)) continue;
        var info2 = {
          platform: platform,
          id: hit.id,
          name: hit.name,
          singer: hit.singer,
          album: hit.album,
          duration: hit.duration,
          lyricUrl: hit.lyricUrl || ''
        };
        var url = '';
        try {
          url = await onlineWithTimeout(onlinePlatformDirectUrl(info2), remaining);
        } catch (error2) { url = ''; }
        if (!url && Date.now() < deadline) {
          try {
            url = await onlineWithTimeout(lxResolveFromSources(info2), deadline - Date.now());
          } catch (error3) { url = ''; }
        }
        if (url) {
          return {
            url: url,
            platform: platform,
            id: String(hit.id),
            lyricUrl: hit.lyricUrl || '',
            albumId: hit.albumId || '',
            cover: hit.cover || ''
          };
        }
      }
    }
    return null;
  }

  async function onlineResolveEntry(entry) {
    if (!entry || !entry.online) return '';
    if (onlineBlockWithoutLogin(entry.online.platform)) return '';
    var info = {
      platform: entry.online.platform,
      id: entry.online.id,
      name: entry.title || entry.name || '',
      singer: entry.artist || '',
      album: entry.album || '',
      duration: Number(entry.duration) || 0
    };
    var url = await onlineResolveItem(info);
    if (!url) return '';
    var target = onlineResolveTargetFor(url);
    if (target && target.url === url) {
      entry.online.platform = target.platform;
      entry.online.id = String(target.id);
      entry.online.lyricUrl = target.lyricUrl || '';
      if (target.albumId) entry.online.albumId = target.albumId;
      if (target.cover) entry.coverRemote = target.cover;
    }
    entry.src = url;
    entry.quality = lastResolveQuality || '';
    persist();
    return url;
  }

  function onlineEntryFor(item, listId) {
    return {
      id: uid(),
      listId: listId,
      title: onlineClean(item.name || '在线歌曲').slice(0, 40),
      artist: onlineClean(item.singer || '').slice(0, 40),
      album: onlineClean(item.album || '').slice(0, 40),
      cover: '',
      coverRemote: item.cover || '',
      source: 'url',
      path: '',
      src: '',
      name: onlineClean(item.name || ''),
      lyrics: '',
      duration: Number(item.duration) || 0,
      online: { platform: item.platform, id: item.id, albumId: item.albumId || '', lyricUrl: item.lyricUrl || '' },
      quality: '',
      addedAt: Date.now()
    };
  }

  // 搜索结果里的「+」：加到当前歌单；当前是最近播放就只进最近播放，当前是我的收藏就收藏起来（新歌落到默认歌单并打上收藏）
  async function onlineAddFromSearch(item, button) {
    var list = musicListCurrent();
    var recentOnly = list.id === MUSIC_RECENT_ID;
    var favOnly = list.id === MUSIC_FAV_ID;
    var targetId = recentOnly ? MUSIC_RECENT_ID : (favOnly ? ((musicLists()[0] || {}).id || '') : list.id);
    var entry = null;
    playlistEntries().forEach(function (row) {
      if (entry) return;
      if (
        row.online && row.online.platform === item.platform && row.online.id === String(item.id) &&
        (favOnly ? row.fav : row.listId === targetId)
      ) entry = row;
    });
    if (favOnly) {
      var existedFav = !!entry;
      if (!entry) {
        playlistEntries().forEach(function (row) {
          if (entry) return;
          if (row.online && row.online.platform === item.platform && row.online.id === String(item.id)) entry = row;
        });
      }
      if (!entry) {
        entry = onlineEntryFor(item, targetId);
        playlistEntries().push(entry);
      }
      entry.fav = true;
      musicRecentTouch(entry);
      persist();
      musicRefresh();
      if (button) button.classList.add('is-done');
      toast(existedFav ? '已在「我的收藏」中' : '已收藏');
      onlineCacheEntry(entry);
      return;
    }
    var existed = !!entry;
    if (!entry) {
      entry = onlineEntryFor(item, targetId);
      playlistEntries().push(entry);
    }
    musicRecentTouch(entry);
    persist();
    musicRefresh();
    if (button) button.classList.add('is-done');
    if (existed) {
      toast('已在「' + (recentOnly ? '最近播放' : list.name) + '」中');
      return;
    }
    toast(recentOnly ? '已加到最近播放' : '已加到「' + list.name + '」');
    onlineCacheEntry(entry);
  }

  // 临时缓存：封面、歌词、歌曲信息随条目落到本地（音频缓存仍按 72 小时规则在播放时自动进行）
  async function onlineCacheEntry(entry) {
    if (!entry || !entry.online) return;
    try { await onlineAttachExtras(entry); } catch (error) { }
    persistSoon();
  }

  async function onlinePlay(item) {
    if (!item) return;
    // 搜索结果里点的这首就是正在放的那首：直接接回当前播放，不要复制一条新记录再重新解析
    var playingStatus = musicStatus();
    if (playingStatus && playingStatus.trackId) {
      var playingEntry = musicEntry(playingStatus.trackId);
      if (playingEntry && playingEntry.online && playingEntry.online.platform === item.platform &&
          (String(playingEntry.online.id) === String(item.id) ||
           musicDupKey(playingEntry) === musicDupKey({ title: onlineClean(item.name || ''), artist: onlineClean(item.singer || '') }))) {
        if (musicView.playlist) closePage();
        playEntry(playingEntry);
        return;
      }
    }
    var list = musicListCurrent();
    // 同平台同名同歌手（或同一首歌）已经在当前歌单里：直接播放它，不再重复添加
    var dupKey = musicDupKey({ title: onlineClean(item.name || ''), artist: onlineClean(item.singer || '') });
    var existed = null;
    var pool = musicSongs(list.id);
    for (var i = 0; i < pool.length; i += 1) {
      var candidate = pool[i];
      if (!candidate || !candidate.online) continue;
      if (candidate.online.platform !== item.platform) continue;
      if (String(candidate.online.id) === String(item.id) || (!!dupKey && musicDupKey(candidate) === dupKey)) {
        existed = candidate;
        break;
      }
    }
    if (existed) {
      if (musicView.playlist) closePage();
      toast('已在「' + (list.name || '播放列表') + '」中，直接播放');
      playEntry(existed);
      return;
    }
    if (onlineBlockWithoutLogin(item.platform)) return;
    var entry = onlineEntryFor(item, list.id);
    var prevCurrentId = musicSettings().currentId || '';
    playlistEntries().push(entry);
    persist();
    musicRefresh();
    musicShowLoading(entry);
    if (musicView.playlist) closePage();
    musicLoadingStart();
    var url = null;
    try {
      url = await onlineResolveItem(item);
    } catch (error) {
      url = null;
    }
    if (musicState.trackId !== entry.id) { musicLoadingEnd(); return; }
    if (!url) {
      musicLoadingEnd();
      musicState.loading = false;
      musicState.error = '暂时无法获取播放地址';
      musicSettings().currentId = prevCurrentId;
      persistSoon();
      if (musicView.page) musicUpdate();
      if (Date.now() - lastResolveToastAt > 3000) toast('暂时无法获取播放地址，已加入播放列表，可再点一次重试');
      return;
    }
    var target = onlineResolveTargetFor(url);
    if (target && target.url === url) {
      entry.online.platform = target.platform;
      entry.online.id = String(target.id);
      entry.online.lyricUrl = target.lyricUrl || '';
      if (target.albumId) entry.online.albumId = target.albumId;
      if (target.cover) entry.coverRemote = target.cover;
    } else {
      entry.online.platform = item.platform;
      entry.online.id = String(item.id);
      entry.online.lyricUrl = item.lyricUrl || entry.online.lyricUrl || '';
    }
    entry.src = url;
    entry.quality = lastResolveQuality || '';
    persist();
    musicLoad(entry);
    onlineCacheEntry(entry);
  }

  async function playEntry(entry) {
    if (!entry) return;
    xlog('play.entry', String(entry.id) + ' ' + (entry.online ? (entry.online.platform + '/' + entry.online.id) : 'local') + ' ' + String(entry.title || ''));
    // 正在放的那一首和点进来的这条其实是同一首歌（搜索里又点了一次、或者保存在别的歌单里）：
    // 直接用正在放的那条，不要再新建/重解析；否则会出现「旧的还在响、新的转圈圈」。
    var nativeStatus = musicStatus();
    if (nativeStatus && nativeStatus.trackId && nativeStatus.prepared && nativeStatus.trackId !== entry.id) {
      var playingEntry = musicEntry(nativeStatus.trackId);
      if (playingEntry && playingEntry.online && entry.online &&
          playingEntry.online.platform === entry.online.platform &&
          (String(playingEntry.online.id) === String(entry.online.id) ||
           musicDupKey(playingEntry) === musicDupKey(entry))) {
        entry = playingEntry;
      }
    }
    // 这条已经在原生播放器里准备好了：点歌只负责把界面接回来，绝不重新解析。
    // 否则点一下「当前播放」就会把正在放的声音推倒重来，网慢时就会卡在加载里。
    if (nativeStatus && nativeStatus.trackId === entry.id && nativeStatus.prepared) {
      xlog('play.adopt', 'track=' + entry.id + ' pos=' + nativeStatus.position);
      musicSettings().currentId = entry.id;
      musicState.trackId = entry.id;
      musicState.prepared = true;
      musicState.loading = false;
      musicState.error = '';
      musicState.completed = false;
      musicState.position = Math.max(0, Number(nativeStatus.position) || 0);
      musicState.duration = Math.max(0, Number(nativeStatus.duration) || 0) || Number(entry.duration) || 0;
      musicState.playing = !!nativeStatus.playing;
      if (!nativeStatus.playing) {
        try { if (Native && typeof Native.musicResume === 'function') Native.musicResume(); } catch (error) { }
        musicState.playing = true;
        musicSyncNotification(true);
      }
      persistSoon();
      if (musicView.page) {
        musicRender();
        musicStartTick();
      }
      return;
    }
    if (!entry.online) {
      musicLoad(entry);
      return;
    }
    // 手动缓存过的歌：直接用本地缓存播放，不再找服务器要地址
    if (entry.kept && entry.src) {
      musicLoad(entry);
      return;
    }
    // 以前播过、缓存已经下完的：直接用缓存地址，不用再解析、也不受登录限制
    if (entry.src && await musicCacheReady(entry.src)) {
      musicLoad(entry);
      onlineAttachExtras(entry);
      return;
    }
    if (entry.online && onlineBlockWithoutLogin(entry.online.platform)) return;
    musicShowLoading(entry);
    var owner = musicLoadingStart();
    var url = '';
    try {
      url = await onlineResolveEntry(entry);
    } catch (error) {
      url = '';
    }
    if (musicState.trackId !== entry.id) { musicLoadingEnd(owner); return; }
    if (!url) {
      musicLoadingEnd(owner);
      musicState.loading = false;
      musicState.error = '无法获取播放地址';
      if (musicView.page) musicUpdate();
      if (Date.now() - lastResolveToastAt > 3000) toast(musicState.error + '，可稍后重试');
      return;
    }
    musicLoad(entry, owner);
    onlineAttachExtras(entry);
  }

  // ---------------- lx 音源宿主 ----------------

  var lxHosts = {};
  var lxSourceFailAt = {};

  // 从脚本头部注释里取 @name / @version：脚本自检会把这两项和自身比对，填错会拒绝初始化
  function lxScriptMeta(scriptText) {
    var text = String(scriptText || '').slice(0, 4096);
    function pick(key) {
      var match = new RegExp('@' + key + '\\s+([^\\r\\n*]+)', 'i').exec(text);
      return match ? onlineCleanText(match[1]) : '';
    }
    return { name: pick('name'), version: pick('version') };
  }

  function lxBufferFromText(text) {
    return new TextEncoder().encode(String(text));
  }

  function lxBytesToString(bytes) {
    return new TextDecoder('utf-8').decode(bytes);
  }

  function lxBufferUtils() {
    return {
      from: function (value, encoding) { return lxBufferFromText(value); },
      bufToString: function (bytes, format) {
        var view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || []);
        if (format === 'base64') {
          var binary = '';
          for (var i = 0; i < view.length; i += 1) binary += String.fromCharCode(view[i]);
          return btoa(binary);
        }
        if (format === 'hex') {
          var out = '';
          for (var j = 0; j < view.length; j += 1) out += view[j].toString(16).padStart(2, '0');
          return out;
        }
        return lxBytesToString(view);
      },
      strToBuf: function (text, format) {
        if (format === 'base64') {
          var binary = atob(String(text || ''));
          var bytes = new Uint8Array(binary.length);
          for (var i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
          return bytes;
        }
        return lxBufferFromText(text || '');
      }
    };
  }

  function lxCreateHost(key, scriptText) {
    var handlers = {};
    var runtime = { sources: null, waiters: [] };
    var meta = lxScriptMeta(scriptText);
    var api = {
      EVENT_NAMES: { request: 'request', inited: 'inited', updateAlert: 'updateAlert' },
      env: 'mobile',
      version: '2.0.0',
      currentScriptInfo: {
        name: meta.name || key,
        description: '',
        version: meta.version || '1.0.0',
        author: '',
        homepage: '',
        rawScript: scriptText
      },
      on: function (name, fn) {
        if (typeof fn === 'function') handlers[name] = fn;
      },
      send: function (name, data) {
        if (name !== 'inited') return;
        runtime.sources = (data && data.sources) || {};
        runtime.waiters.splice(0).forEach(function (fn) { fn(runtime.sources); });
      },
      request: function (url, options, callback) {
        var opts = options;
        var done = callback;
        if (typeof opts === 'function') {
          done = opts;
          opts = {};
        }
        if (typeof done !== 'function') done = function () { };
        var settings = opts || {};
        var method = String(settings.method || 'GET').toUpperCase();
        var headers = settings.headers || {};
        var payload = settings.body == null ? '' : settings.body;
        var contentType = '';
        if (typeof payload !== 'string') {
          payload = JSON.stringify(payload);
          contentType = 'application/json';
        } else if (payload) {
          contentType = /^\s*[\[{]/.test(payload) ? 'application/json' : 'application/x-www-form-urlencoded';
        }
        var detected = onlinePlatformForUrl(url);
        onlineFetch(detected, method, url, payload, contentType, headers, 20000)
          .then(function (response) {
            var text = String((response && response.body) || '');
            var body = text;
            if (/^\s*[\[{]/.test(text)) {
              try { body = JSON.parse(text); } catch (error) { body = text; }
            }
            done(null, {
              statusCode: Number(response && response.status) || 0,
              headers: (response && response.headers) || {},
              body: body
            });
          })
          .catch(function (error) {
            done(error || new Error('网络请求失败'), null);
          });
      },
      utils: { buffer: lxBufferUtils() }
    };
    globalThis.lx = api;
    window.lx = api;
    try {
      new Function(scriptText)();
    } catch (error) {
      // 脚本末尾常带自检 throw，注册信息已经拿到就继续用。
    }
    return {
      handlers: handlers,
      wait: function (timeout) {
        return new Promise(function (resolve, reject) {
          if (runtime.sources) {
            resolve(runtime.sources);
            return;
          }
          var timer = setTimeout(function () { reject(new Error('播放来源未能初始化')); }, timeout || 12000);
          runtime.waiters.push(function (sources) {
            clearTimeout(timer);
            resolve(sources);
          });
        });
      }
    };
  }

  function lxMusicInfo(item) {
    var id = item.id;
    var info = {
      songmid: item.id,
      mid: item.id,
      hash: item.id,
      id: item.id,
      rid: item.id,
      musicId: item.id,
      musicrid: 'MUSIC_' + item.id,
      copyrightId: item.id,
      strMediaMid: item.id,
      name: item.name,
      songname: item.name,
      songName: item.name,
      title: item.name,
      singer: item.singer,
      singername: item.singer,
      artist: item.singer,
      albumName: item.album,
      albumname: item.album,
      album: item.album,
      interval: item.duration,
      duration: item.duration
    };
    info.meta = { mid: id, songmid: id, songid: id, id: id, hash: id };
    if (item.platform === 'tx') info.meta.qq = { mid: id, songmid: id, songid: id };
    else if (item.platform === 'wy') info.meta.wy = { id: id };
    else if (item.platform === 'kw') info.meta.kw = { id: id, rid: id };
    else if (item.platform === 'kg') info.meta.kg = { id: id, hash: id };
    else if (item.platform === 'mg') info.meta.mg = { id: id, copyrightId: id };
    return info;
  }

  function lxExtractUrl(value, depth) {
    depth = depth || 0;
    if (value == null || depth > 5) return '';
    if (typeof value === 'string') {
      var text = value.trim();
      if (/^https?:\/\//i.test(text)) return text;
      try { return lxExtractUrl(JSON.parse(text), depth + 1); } catch (error) { return ''; }
    }
    if (Array.isArray(value)) {
      for (var i = 0; i < value.length; i += 1) {
        var found = lxExtractUrl(value[i], depth + 1);
        if (found) return found;
      }
      return '';
    }
    if (typeof value === 'object') {
      var keys = ['url', 'musicUrl', 'playUrl', 'play_url', 'audio', 'src', 'link', 'data', 'body', 'result', 'music', 'song'];
      for (var k = 0; k < keys.length; k += 1) {
        var hit = lxExtractUrl(value[keys[k]], depth + 1);
        if (hit) return hit;
      }
    }
    return '';
  }

  function lxQualityChain(definition, wanted) {
    var fallback = {
      auto: ['master', 'flac24bit', 'hires', 'flac', '320k', '128k'],
      master: ['master', 'flac24bit', 'hires', 'flac', '320k', '128k'],
      flac24bit: ['flac24bit', 'hires', 'flac', '320k', '128k'],
      hires: ['hires', 'flac', '320k', '128k'],
      flac: ['flac', '320k', '128k'],
      '320k': ['320k', '128k'],
      '128k': ['128k']
    };
    var supported = ((definition && definition.qualitys) || []).map(function (entry) {
      return typeof entry === 'string' ? entry : entry && entry.type;
    }).filter(Boolean);
    var chain = fallback[wanted] || [wanted, 'flac', '320k', '128k'];
    var out = [];
    chain.forEach(function (quality) {
      if (!quality || out.indexOf(quality) >= 0) return;
      if (supported.length && supported.indexOf(quality) < 0) return;
      out.push(quality);
    });
    // 高音质（母带/24bit）失败时必须还能掉到 320k / 128k，否则 VIP 歌曲会直接报「无法获取播放地址」
    if (out.indexOf('128k') < 0) out.push('128k');
    return out.length ? out.slice(0, 8) : lxPickQuality(definition, wanted);
  }

  function lxPickQuality(definition, wanted) {
    var list = (definition && definition.qualitys) || [];
    var types = list.map(function (item) { return typeof item === 'string' ? item : item.type; });
    if (types.indexOf(wanted) >= 0) return wanted;
    if (types.indexOf('320k') >= 0) return '320k';
    return types[0] || wanted;
  }

  async function onlineCoverData(remote) {
    var url = String(remote || '').trim().replace('{size}', '400');
    if (!url) return '';
    if (/^data:image\//i.test(url)) return url;
    if (!/^https?:\/\//i.test(url)) return '';
    if (/music\.126\.net/i.test(url) && url.indexOf('?') < 0) url += '?param=300y300';
    try {
      var result = await nativeAsync('fetchImageData', [url]);
      if (result && result.ok && /^data:image\//i.test(result.dataUrl || '')) return result.dataUrl;
    } catch (error) { }
    return '';
  }

  function onlineEntryMusicInfo(entry) {
    return {
      platform: entry.online.platform,
      id: entry.online.id,
      name: entry.name || entry.title || '',
      singer: entry.artist || '',
      album: entry.album || '',
      duration: Number(entry.duration) || 0
    };
  }

  async function onlineWyCover(id) {
    var key = String(id || '').trim();
    if (!key) return '';
    try {
      var payload = encodeURIComponent(JSON.stringify([{ id: Number(key) || key }]));
      var response = await onlineFetch('wy', 'GET', 'https://music.163.com/api/v3/song/detail?c=' + payload, '', '', {
        'User-Agent': 'Mozilla/5.0 (Linux; Android 13)',
        'Referer': 'https://music.163.com/'
      }, 15000);
      var json = safeJson(responseText(response), null);
      var song = json && json.songs && json.songs[0];
      return String((song && song.al && song.al.picUrl) || '').trim();
    } catch (error) {
      return '';
    }
  }

  function onlineDecodeEntities(text) {
    return String(text || '')
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;|&apos;/gi, "'")
      .replace(/&nbsp;/gi, ' ');
  }

  // 酷我返回的封面常是相对路径（如 120/s4s62/73/x.jpg），要补成图床地址
  function kwCoverPath(value) {
    var path = String(value || '').trim();
    if (!path) return '';
    if (/^https?:\/\//i.test(path)) return path;
    return 'https://img1.kuwo.cn/star/albumcover/' + path.replace(/^\/+/, '');
  }

  function onlineKwLrc(list) {
    return (list || []).map(function (item) {
      var seconds = Number(item && item.time) || 0;
      var minutes = Math.floor(seconds / 60);
      var rest = (seconds - minutes * 60).toFixed(2);
      if (rest.length < 5) rest = '0' + rest;
      return '[' + String(minutes).padStart(2, '0') + ':' + rest + ']' + String((item && item.lineLyric) || '');
    }).join('\n');
  }

  /* 歌词：优先走平台公开歌词接口（与 Mineradio server.js 的 /api/platform-lyric 同源），
     脚本没有实现 lyric 动作时也能拿到；失败再退回音源脚本。 */
  async function onlinePlatformLyric(entry) {
    var on = entry && entry.online;
    if (!on) return '';
    var id = String(on.id || '');
    var ua = 'Mozilla/5.0 (Linux; Android 13)';
    try {
      if (on.platform === 'wy' && id) {
        var wy = await onlineFetch('wy', 'GET', 'https://music.163.com/api/song/lyric?id=' + encodeURIComponent(id) + '&lv=1&kv=1&tv=1', '', '', { 'User-Agent': ua, 'Referer': 'https://music.163.com/' }, 15000);
        var wyJson = safeJson(responseText(wy), null);
        return onlineDecodeEntities((wyJson && wyJson.lrc && wyJson.lrc.lyric) || '');
      }
      if (on.platform === 'kw' && id) {
        var kw = await onlineFetch('kw', 'GET', 'https://m.kuwo.cn/newh5/singles/songinfoandlrc?musicId=' + encodeURIComponent(id.replace(/^MUSIC_/, '')), '', '', { 'User-Agent': ua, 'Referer': 'https://m.kuwo.cn/' }, 15000);
        var kwJson = safeJson(responseText(kw), null);
        return onlineKwLrc(kwJson && kwJson.data && kwJson.data.lrclist);
      }
      if (on.platform === 'kg' && id) {
        var kgUrl = 'https://www.kugou.com/yy/index.php?r=play/getdata&hash=' + encodeURIComponent(id);
        if (on.albumId) kgUrl += '&album_id=' + encodeURIComponent(on.albumId);
        var kg = await onlineFetch('kg', 'GET', kgUrl, '', '', { 'User-Agent': ua, 'Referer': 'https://www.kugou.com/' }, 15000);
        var kgJson = safeJson(responseText(kg), null);
        return onlineDecodeEntities((kgJson && kgJson.data && kgJson.data.lyrics) || '');
      }
      if (on.platform === 'tx' && id) {
        var tx = await onlineFetch('tx', 'GET', 'https://c.y.qq.com/lyric/fcgi-bin/fcg_query_lyric_new.fcg?songmid=' + encodeURIComponent(id) + '&format=json&nobase64=1', '', '', { 'User-Agent': ua, 'Referer': 'https://y.qq.com/' }, 15000);
        var txText = responseText(tx).trim().replace(/^MusicJsonCallback\(/, '').replace(/\)\s*;?$/, '');
        var txJson = safeJson(txText, null);
        return onlineDecodeEntities((txJson && txJson.lyric) || '');
      }
      if (on.platform === 'mg' && on.lyricUrl) {
        var mg = await onlineFetch('mg', 'GET', on.lyricUrl, '', '', { 'User-Agent': ua, 'Referer': 'https://m.music.migu.cn/' }, 15000);
        return onlineDecodeEntities(responseText(mg));
      }
    } catch (error) { }
    return '';
  }

  /* 翻译歌词：芸芸和球球的接口本来就带译文，顺手取回来做双语 */
  async function onlinePlatformTranslation(entry) {
    var on = entry && entry.online;
    if (!on) return '';
    var id = String(on.id || '');
    var ua = 'Mozilla/5.0 (Linux; Android 13)';
    try {
      if (on.platform === 'wy' && id) {
        var wy = await onlineFetch('wy', 'GET',
          'https://music.163.com/api/song/lyric?id=' + encodeURIComponent(id) + '&lv=-1&kv=-1&tv=-1',
          '', '', { 'User-Agent': ua, 'Referer': 'https://music.163.com/' }, 12000);
        var wyJson = safeJson(responseText(wy), null);
        return onlineDecodeEntities((wyJson && wyJson.tlyric && wyJson.tlyric.lyric) || '');
      }
      if (on.platform === 'tx' && id) {
        var tx = await onlineFetch('tx', 'GET',
          'https://c.y.qq.com/lyric/fcgi-bin/fcg_query_lyric_new.fcg?songmid=' + encodeURIComponent(id) + '&format=json&nobase64=1',
          '', '', { 'User-Agent': ua, 'Referer': 'https://y.qq.com/' }, 12000);
        var txText = responseText(tx).trim().replace(/^MusicJsonCallback\(/, '').replace(/\)\s*;?$/, '');
        var txJson = safeJson(txText, null);
        return onlineDecodeEntities((txJson && (txJson.trans || txJson.trans_lyric || '')));
      }
    } catch (error) { }
    return '';
  }

  /* 封面：搜索结果里没有图时，用平台接口补（酷我 songinfoandlrc、酷狗 play/getdata）。 */
  async function onlinePlatformCover(entry) {
    var on = entry && entry.online;
    if (!on) return '';
    var id = String(on.id || '');
    var ua = 'Mozilla/5.0 (Linux; Android 13)';
    try {
      if (on.platform === 'kw' && id) {
        var kw = await onlineFetch('kw', 'GET', 'https://m.kuwo.cn/newh5/singles/songinfoandlrc?musicId=' + encodeURIComponent(id.replace(/^MUSIC_/, '')), '', '', { 'User-Agent': ua, 'Referer': 'https://m.kuwo.cn/' }, 15000);
        var kwJson = safeJson(responseText(kw), null);
        var kwData = (kwJson && kwJson.data) || {};
        return kwCoverPath(kwData.pic || (kwData.songinfo && kwData.songinfo.pic) || '');
      }
      if (on.platform === 'kg' && id) {
        var kgUrl = 'https://www.kugou.com/yy/index.php?r=play/getdata&hash=' + encodeURIComponent(id);
        if (on.albumId) kgUrl += '&album_id=' + encodeURIComponent(on.albumId);
        var kg = await onlineFetch('kg', 'GET', kgUrl, '', '', { 'User-Agent': ua, 'Referer': 'https://www.kugou.com/' }, 15000);
        var kgJson = safeJson(responseText(kg), null);
        var kgData = (kgJson && kgJson.data) || {};
        return String(kgData.album_img || kgData.img || kgData.cover || '').replace('{size}', '400').trim();
      }
    } catch (error) { }
    return '';
  }

  async function onlineAttachExtras(entry, remoteCover) {
    if (!entry || !entry.online) return;
    var changed = false;
    if (!entry.cover) {
      var remote = remoteCover || entry.coverRemote;
      if (!remote && entry.online.platform === 'wy') remote = await onlineWyCover(entry.online.id);
      if (!remote) remote = await onlinePlatformCover(entry);
      if (remote && !entry.coverRemote) {
        entry.coverRemote = String(remote).slice(0, 500);
        changed = true;
      }
      var cover = await onlineCoverData(remote);
      if (cover) {
        entry.cover = cover;
        changed = true;
      }
    }
    if (!entry.lyrics) {
      var platformLyric = await onlinePlatformLyric(entry);
      if (platformLyric && /\[\d{1,2}:\d{1,2}/.test(platformLyric)) {
        entry.lyrics = platformLyric.slice(0, MUSIC_LYRICS_LIMIT);
        changed = true;
      }
    }
    if (!entry.lyrics) {
      try {
        var found = await lxSourceForPlatform(entry.online.platform);
        if (found && typeof found.host.handlers.request === 'function') {
          var result = await found.host.handlers.request({
            action: 'lyric',
            source: entry.online.platform,
            info: { musicInfo: lxMusicInfo(onlineEntryMusicInfo(entry)) }
          });
          var raw = typeof result === 'string' ? result : (result && (result.lyric || (result.data && (result.data.lyric || result.data.lrc))));
          var text = String(raw || '').trim();
          if (text && /\[\d{1,2}:\d{1,2}/.test(text)) {
            entry.lyrics = text.slice(0, MUSIC_LYRICS_LIMIT);
            changed = true;
          }
        }
      } catch (error) { }
    }
    if (!entry.lyricsTrans) {
      var trans = await onlinePlatformTranslation(entry);
      if (trans && /\[\d{1,2}:\d{1,2}/.test(trans)) {
        entry.lyricsTrans = trans.slice(0, MUSIC_LYRICS_LIMIT);
        changed = true;
      }
    }
    if (!changed) return;
    persist();
    musicRefresh();
    if (entry.id === musicState.trackId) {
      try { if (Native && Native.musicLyricTrack) Native.musicLyricTrack(String(entry.lyrics || ''), 0, String(entry.lyricsTrans || '')); } catch (error) { }
    }
  }

  /* 播放时自动补封面 / 歌词：默认封面（没有 cover）或没有歌词的歌曲，
     用「歌名 + 歌手」去平台搜一条最像的，把封面转成 data URL、歌词落到条目上，
     跟着本地 data.json 一起存下来，下次进来直接有。 */
  var musicAutoFillState = { key: '', busy: false };
  var MUSIC_AUTOFILL_RETRY = 10 * 60 * 1000;

  function musicAutoFillKey(entry) {
    if (!entry) return '';
    return String(entry.id || '') + '|' + String(entry.title || entry.name || '') + '|' + String(entry.artist || '');
  }

  function musicAutoFillNeed(entry) {
    if (!entry) return false;
    if (!String(entry.title || entry.name || '').trim()) return false;
    if (entry.video) return false;
    var needCover = !entry.cover;
    var needLyric = !String(entry.lyrics || '');
    return needCover || needLyric;
  }

  function musicAutoFillNorm(text) {
    return String(text || '').toLowerCase().replace(/[\s\-_()（）\[\]【】·.,，、'"!！?？:：;；/\\]/g, '');
  }

  function musicAutoFillPick(list, name, artist) {
    var target = musicAutoFillNorm(name);
    var targetArtist = musicAutoFillNorm(artist);
    var best = null;
    var bestScore = 0;
    (list || []).forEach(function (item) {
      var norm = musicAutoFillNorm(item && item.name);
      if (!norm) return;
      var score = 0;
      if (target && norm === target) score = 3;
      else if (target && (norm.indexOf(target) >= 0 || target.indexOf(norm) >= 0)) score = 1;
      if (!score) return;
      if (targetArtist && musicAutoFillNorm(item.singer).indexOf(targetArtist) >= 0) score += 2;
      if (String(item.cover || '').trim()) score += 0.5;
      if (score > bestScore) {
        bestScore = score;
        best = item;
      }
    });
    return best;
  }

  async function musicAutoFill(entry) {
    if (!musicAutoFillNeed(entry)) return;
    if (musicAutoFillState.busy) return;
    var key = musicAutoFillKey(entry);
    if (musicAutoFillState.key === key) return;
    var tried = Number(entry.fillTry) || 0;
    if (tried && Date.now() - tried < MUSIC_AUTOFILL_RETRY) return;
    musicAutoFillState.busy = true;
    musicAutoFillState.key = key;
    entry.fillTry = Date.now();
    persistSoon();
    try {
      var name = String(entry.title || entry.name || '');
      var artist = String(entry.artist || '');
      var needCover = !entry.cover;
      var hadCover = false;
      if (needCover && entry.coverRemote) {
        var localData = '';
        try { localData = await onlineCoverData(entry.coverRemote); } catch (error) { localData = ''; }
        if (localData) {
          entry.cover = localData;
          hadCover = true;
          needCover = false;
        }
      }
      if (hadCover && !musicAutoFillNeed(entry)) {
        persist();
        musicRefresh();
        return;
      }
      var keyword = (name + ' ' + artist).trim();
      var platforms = ['wy', 'tx', 'kw', 'kg', 'mg'];
      var hit = null;
      for (var i = 0; i < platforms.length && !hit; i += 1) {
        var list = null;
        try { list = await onlineSearchPlatform(platforms[i], keyword, 1); } catch (error) { list = null; }
        hit = musicAutoFillPick(list, name, artist);
      }
      if (!hit) return;
      var probe = {
        online: { platform: hit.platform, id: hit.id, albumId: hit.albumId || '' },
        name: name,
        artist: artist
      };
      var changed = false;
      if (!entry.cover && !entry.video) {
        var remote = String(hit.cover || '').trim();
        if (!remote && hit.platform === 'wy') {
          try { remote = String(await onlineWyCover(hit.id) || '').trim(); } catch (error) { remote = ''; }
        }
        if (!remote) {
          try { remote = String(await onlinePlatformCover(probe) || '').trim(); } catch (error) { remote = ''; }
        }
        if (!remote) {
          for (var pi = 0; pi < platforms.length && !remote; pi += 1) {
            if (platforms[pi] === hit.platform) continue;
            var altList = null;
            try { altList = await onlineSearchPlatform(platforms[pi], keyword, 1); } catch (error) { altList = null; }
            var altHit = musicAutoFillPick(altList, name, artist);
            if (altHit && String(altHit.cover || '').trim()) remote = String(altHit.cover).trim();
          }
        }
        if (remote) {
          var data = await onlineCoverData(remote);
          if (data) {
            entry.cover = data;
            changed = true;
          }
          if (!entry.coverRemote) entry.coverRemote = String(remote).slice(0, 500);
        }
      }
      if (!String(entry.lyrics || '')) {
        var lyric = String(await onlinePlatformLyric(probe) || '');
        if (lyric && /\[\d{1,2}:\d{1,2}/.test(lyric)) {
          entry.lyrics = lyric.slice(0, MUSIC_LYRICS_LIMIT);
          changed = true;
        }
        if (!String(entry.lyricsTrans || '')) {
          var trans = String(await onlinePlatformTranslation(probe) || '');
          if (trans && /\[\d{1,2}:\d{1,2}/.test(trans)) entry.lyricsTrans = trans.slice(0, MUSIC_LYRICS_LIMIT);
        }
      }
      if (!changed) return;
      persist();
      musicRefresh();
      if (entry.id === musicState.trackId) {
        try {
          if (Native && Native.musicLyricTrack) Native.musicLyricTrack(String(entry.lyrics || ''), 0, String(entry.lyricsTrans || ''));
        } catch (error) { }
      }
    } catch (error) {
    } finally {
      musicAutoFillState.busy = false;
    }
  }
  async function lxHostGet(source) {
    var host = lxHosts[source.key];
    if (host) return host;
    var file = await nativeAsync('readSoundSource', [source.key], null, 30000);
    if (!file || !file.ok || !file.text) return null;
    host = lxCreateHost(source.key, file.text);
    lxHosts[source.key] = host;
    return host;
  }

  // 多脚本音源：优先用当前选中的，其次按导入顺序；单个脚本初始化失败会被短暂跳过，
  // 避免每次播放都卡在同一个坏脚本上。
  function sourcePriorityList() {
    var list = onlineSources();
    var ordered = [];
    var seen = {};
    var current = onlineCurrentSource();
    if (current) {
      ordered.push(current);
      seen[current.key] = true;
    }
    list.forEach(function (item) {
      if (!item || seen[item.key]) return;
      seen[item.key] = true;
      ordered.push(item);
    });
    return ordered;
  }

  async function lxSourceCapabilities(source) {
    var host = await lxHostGet(source);
    if (!host) return null;
    var sources = await host.wait(8000);
    return { source: source, host: host, sources: sources || {} };
  }

  async function lxSourceForPlatform(platform) {
    var order = sourcePriorityList();
    for (var index = 0; index < order.length; index += 1) {
      var failedAt = lxSourceFailAt[order[index].key];
      if (failedAt && Date.now() - failedAt < 60000) continue;
      try {
        var caps = await lxSourceCapabilities(order[index]);
        if (caps && caps.sources[platform] && typeof caps.host.handlers.request === 'function') {
          return { source: order[index], host: caps.host };
        }
      } catch (error) {
        lxSourceFailAt[order[index].key] = Date.now();
      }
    }
    return null;
  }

  var lastResolveQuality = '';
  var lastResolveToastAt = 0;
  var lastSourceTrace = [];

  // 音源文件里每个平台都会声明自己支持的音质（难度等级从高到低），
  // 取不到就用内置降级链，保证每次都能按「声明 → 实取」的顺序逐级验证。
  function lxScriptLadder(definition) {
    var list = [];
    try {
      var raw = definition && definition.qualitys;
      if (Array.isArray(raw)) list = raw.slice();
      else if (raw && typeof raw === 'object') {
        Object.keys(raw).forEach(function (k) { if (Array.isArray(raw[k])) list = list.concat(raw[k]); });
      }
    } catch (error) { }
    return list.map(function (x) { return String(x || '').trim(); }).filter(Boolean);
  }

  function musicQualityRank(key) {
    var ranks = { master: 5, flac24bit: 4, hires: 3, flac: 3, '320k': 2, '128k': 1 };
    return ranks[String(key || '')] || 0;
  }

  // 实际音频是什么音质：先看扩展名，再用总字节数 ÷ 时长算码率
  async function onlineAudioQuality(url, durationSec) {
    var address = String(url || '');
    var path = address.split('?')[0];
    var ext = ((/\.([a-z0-9]{2,4})$/i.exec(path) || [])[1] || '').toLowerCase();
    var bytes = 0;
    try {
      var response = await httpFetch('GET', address, '', '', { Range: 'bytes=0-1' }, 12000);
      var headers = (response && response.headers) || {};
      var range = String(headers['content-range'] || headers['Content-Range'] || '');
      var match = /bytes\s+\d+-\d+\/(\d+)/i.exec(range);
      if (match) bytes = Number(match[1]) || 0;
      else if (headers['content-length']) bytes = Number(headers['content-length']) || 0;
    } catch (error) { }
    var kbps = durationSec > 0 && bytes > 0 ? (bytes * 8) / durationSec / 1000 : 0;
    if (ext === 'flac' || ext === 'wav' || ext === 'ape') return 'flac';
    if (ext === 'mp3' || ext === 'm4a' || ext === 'aac' || ext === 'ogg') {
      if (kbps >= 240) return '320k';
      return '128k';
    }
    if (kbps >= 700) return 'flac';
    if (kbps >= 240) return '320k';
    return kbps > 0 ? '128k' : '';
  }

  // 用户选的 master / hires 是「要脚本能给的最高档」，不要求脚本一定声明同名档位；
  // 真正向脚本请求的是映射后的档位，其他档位保持原样。
  function lxTopDeclaredQuality(declared) {
    var best = '';
    var bestRank = 0;
    (declared || []).forEach(function (quality) {
      var rank = musicQualityRank(quality);
      if (rank > bestRank) {
        bestRank = rank;
        best = quality;
      }
    });
    return best;
  }

  function lxMappedWanted(wanted, declared) {
    if (!wanted || wanted === 'auto') return 'auto';
    if (wanted === 'master' || wanted === 'hires') return lxTopDeclaredQuality(declared) || wanted;
    return wanted;
  }

  async function lxResolveUrl(source, item, budgetMs) {
    var host = await lxHostGet(source);
    if (!host) throw new Error('读取播放来源文件失败');
    var sources = await host.wait(12000);
    var definition = sources[item.platform];
    if (!definition) throw new Error('播放来源不支持「' + (onlinePlatformLabel(item.platform) || item.platform) + '」');
    if (typeof host.handlers.request !== 'function') throw new Error('播放来源没有响应播放请求');
    var wanted = String(state.data.settings.playQuality || 'auto');
    var declared = lxScriptLadder(definition);
    var mapped = lxMappedWanted(wanted, declared);
    var qualities = lxQualityChain({ qualitys: declared }, mapped);
    if (declared.length) qualities = qualities.concat(declared.filter(function (q) {
      return qualities.indexOf(q) < 0;
    }));
    var acceptRank = wanted === 'auto' ? 0 : Math.min(musicQualityRank(mapped), musicQualityRank('flac'));
    var failures = [];
    var fallback = null;
    var deadline = Date.now() + Math.max(4000, Number(budgetMs) || 12000);
    for (var index = 0; index < qualities.length; index += 1) {
      var quality = qualities[index];
      if (fallback && Date.now() > deadline) break;
      try {
        var requestTimeout = Math.max(2000, Math.min(7000, deadline - Date.now()));
        var result = await Promise.race([
          host.handlers.request({
            action: 'musicUrl',
            source: item.platform,
            info: { musicInfo: lxMusicInfo(item), type: quality, quality: quality }
          }),
          new Promise(function (_, reject) { setTimeout(function () { reject(new Error('播放来源超时')); }, requestTimeout); })
        ]);
        var url = lxExtractUrl(result);
        if (/^http:\/\/mcp\.nianxinxz\.com\//i.test(url)) url = url.replace(/^http:/i, 'https:');
        if (!url) { failures.push(quality + ':空地址'); continue; }
        var real = quality === '128k' ? '128k' : await onlineAudioQuality(url, Number(item.duration) || 0);
        var realRank = musicQualityRank(real);
        if (wanted === 'auto' || realRank >= acceptRank) {
          lastResolveQuality = real || quality;
          return url;
        }
        fallback = fallback || { url: url, quality: real || quality };
        failures.push(quality + ':' + (real || '未知') + '偏低');
      } catch (error) {
        failures.push(quality + ':' + ((error && error.message) || '解析失败'));
      }
    }
    if (fallback) {
      lastResolveQuality = fallback.quality;
      return fallback.url;
    }
    throw new Error(failures.length ? failures.slice(0, 2).join('；') : '播放来源没有返回可播放地址');
  }

  // 按「当前源 → 导入顺序」逐个脚本试；一个脚本不支持该平台或取不到地址就换下一个
  async function lxResolveFromSources(item) {
    var order = sourcePriorityList();
    var trace = [];
    var startedAt = Date.now();
    for (var index = 0; index < order.length; index += 1) {
      var source = order[index];
      var alias = onlineSourceLabel(source);
      xlog('lx.try', alias + ' source=' + source.key + ' platform=' + item.platform);
      var failedAt = lxSourceFailAt[source.key];
      if (failedAt && Date.now() - failedAt < 60000) {
        trace.push(alias + '：初始化失败');
        xlog('lx.skip', alias + ' 初始化失败（60 秒内）');
        continue;
      }
      try {
        var caps = await lxSourceCapabilities(source);
        if (!caps) {
          lxSourceFailAt[source.key] = Date.now();
          trace.push(alias + '：读取失败');
          xlog('lx.skip', alias + ' 读取能力失败');
          continue;
        }
        if (!caps.sources[item.platform]) {
          trace.push(alias + '：不支持该平台');
          xlog('lx.skip', alias + ' 不支持 ' + item.platform);
          continue;
        }
        var url = await lxResolveUrl(source, item, 6000);
        if (url) {
          xlog('lx.ok', alias + ' ' + urlHost(url) + ' ' + (Date.now() - startedAt) + 'ms');
          return url;
        }
        trace.push(alias + '：没有可用地址');
        xlog('lx.miss', alias + ' 没有可用地址');
      } catch (error) {
        trace.push(alias + '：' + ((error && error.message) || '解析失败'));
        xlog('lx.fail', alias + ' ' + ((error && error.message) || '解析失败'));
      }
    }
    lastSourceTrace = trace;
    xlog('lx.done', trace.join(' | ') + ' ' + (Date.now() - startedAt) + 'ms');
    return '';
  }

  function musicDupKey(entry) {
    if (!entry) return '';
    var title = String(entry.title || '').trim().toLowerCase();
    var artist = String(entry.artist || '').trim().toLowerCase();
    if (!title) return '';
    return title + '|' + artist;
  }

  // 只在同一个歌单内部统计重复：不同歌单之间允许存在同一首歌，也不标色
  function musicDupMap(entries) {
    var seen = {};
    (entries || []).forEach(function (entry) {
      var key = musicDupKey(entry);
      if (!key) return;
      seen[key] = (seen[key] || 0) + 1;
    });
    return seen;
  }

  function playlistRowHtml(entry, current, index, options) {
    var cover = entry.cover ? '<img src="' + esc(entry.cover) + '" alt="">' : artPlaceholder();
    var parts = [];
    if (entry.artist) parts.push(entry.artist);
    parts.push(entry.online ? (onlinePlatformLabel(entry.online.platform) || '在线') : (MUSIC_SOURCE_LABEL[entry.source] || '本地'));
    var selected = !!(playlistSelect.active && playlistSelect.ids[entry.id]);
    var recent = !!(options && options.recent);
    var fav = !!(options && options.fav);
    return '<div class="music-swipe' + (selected ? ' is-selected' : '') + '" data-music-id="' + esc(entry.id) + '">' +
      (recent
        ? '<button class="music-swipe-pin" type="button" data-music-addto="' + esc(entry.id) + '">' + icon('plus') + '<span>添加到</span></button>'
        : '<button class="music-swipe-pin" type="button" data-music-pin="' + esc(entry.id) + '">' + icon('pin') + '<span>置顶</span></button>') +
      '<button class="music-swipe-edit" type="button" data-music-edit="' + esc(entry.id) + '">' + icon('edit') + '<span>编辑</span></button>' +
      '<button class="music-swipe-del" type="button" data-music-delete="' + esc(entry.id) + '">' + icon(fav ? 'star' : 'trash') + '<span>' + (fav ? '取消收藏' : '删除') + '</span></button>' +
      '<div class="music-row' + (current ? ' is-current' : '') + '" role="button" tabindex="0">' +
      '<span class="music-row-art">' + cover +
        (isFinite(index) ? '<span class="music-row-seq">' + (index + 1) + '</span>' : '') +
      '</span>' +
      '<span class="music-row-copy"><strong' + (options && options.dup ? ' class="is-dup"' : '') + '>' + esc(entry.title || '未命名音频') + '</strong>' +
      '<small>' + esc(parts.join(' · ')) + '</small></span>' +
      (recent && !playlistSelect.active && Number(entry.plays) > 2
        ? '<em class="music-row-plays">' + Number(entry.plays) + ' 次</em>'
        : '') +
      '<span class="music-row-check' + (selected ? ' is-on' : '') + '" aria-hidden="true">' + icon('check', 'icon-14') + '</span>' +
      '</div></div>';
  }

  function playlistHeadHtml(list, count) {
    return '<div class="music-pl-head">' +
      '<button class="music-pl-cover" type="button" data-pl-switch aria-label="切换歌单">' +
        (list.cover ? '<img src="' + esc(list.cover) + '" alt="">' : '<img class="music-pl-logo" src="icons/app-icon-512.png" alt="">') + '</button>' +
      '<button class="music-pl-copy" type="button" data-pl-switch>' +
        '<strong>' + esc(list.name) + '</strong>' +
        '<small>' + esc(list.intro || '还没有介绍') + '</small>' +
      '</button>' +
      '<button class="music-pl-more" type="button" data-pl-more aria-label="歌单设置">' + icon('more') + '</button>' +
    '</div>';
  }

  function playlistHelpHtml() {
    if (state.data.settings.musicHelpClosed) return '';
    return '<div class="music-pl-help" data-pl-help-row>' +
      '<span class="music-pl-help-text">建议查看使用文档</span>' +
      '<button class="music-pl-help-link" type="button" data-pl-help>立即查看</button>' +
      '<button class="music-pl-help-close" type="button" data-pl-help-close aria-label="关闭提示">' + icon('close', 'icon-14') + '</button>' +
      '</div>';
  }

  // 我的收藏入口：单独一行放在顶部提示条下方，点击整页加载收藏歌单
  function playlistFavHtml() {
    var current = musicListCurrent();
    if (current.id === MUSIC_FAV_ID) return '';
    return '<button class="music-pl-fav" type="button" data-pl-fav>' +
      icon('star') + '<span>我的收藏</span>' +
      '<em>' + musicFavSongs().length + ' 首</em>' +
      icon('chevron', 'icon-14') +
    '</button>';
  }

  function renderPlaylist(body) {
    var list = musicListCurrent();
    var songs = musicSongs(list.id);
    var current = musicCurrent();
    if (body.__plListId !== list.id) {
      body.__plListId = list.id;
      playlistSelectReset();
    }
    if (playlistSelect.active) {
      var alive = {};
      songs.forEach(function (entry) { alive[entry.id] = true; });
      Object.keys(playlistSelect.ids).forEach(function (id) {
        if (!alive[id]) delete playlistSelect.ids[id];
      });
      if (!playlistSelectCount()) playlistSelectReset();
    }
    var recentList = list.id === MUSIC_RECENT_ID;
    var favList = list.id === MUSIC_FAV_ID;
    var virtualList = recentList || favList;
    var dupMap = musicDupMap(songs);
    var sortInfo = musicSortInfo(list);
    var sortLabel = sortInfo.key === 'manual' ? '默认顺序' : musicSortText(list);
    var sortCls = 'music-pl-sort' + (sortInfo.key !== 'manual' ? ' is-sorted' : '') + (sortInfo.dir === -1 ? ' is-reverse' : '');
    var multiCls = 'music-pl-sort' + (playlistSelect.active ? ' is-on' : '');
    body.innerHTML = playlistHelpHtml() + playlistFavHtml() + playlistHeadHtml(list, songs.length) +
      '<div class="music-pl-sec"><span class="music-pl-sec-left"><span class="music-pl-count">' + songs.length + ' 首</span></span><span class="music-pl-sec-right">' +
        '<button class="' + multiCls + '" type="button" data-pl-multi aria-label="' + (playlistSelect.active ? '取消多选' : '多选') + '" title="' + (playlistSelect.active ? '取消多选' : '多选') + '">' + icon('multi', 'icon-14') + '</button>' +
        (virtualList ? '' : '<button class="' + sortCls + '" type="button" data-pl-sort aria-label="' + esc(sortLabel) + '，点击切换排序" title="' + esc(sortLabel) + '">' + icon('sort') + '</button>') +
        (recentList ? '<button class="music-pl-sort" type="button" data-pl-clear aria-label="清空记录" title="清空记录">' + icon('trash', 'icon-14') + '</button>' : '') +
        '<span class="music-pl-actions">' +
          '<button class="music-pl-icon" type="button" data-pl-playall aria-label="全部播放" title="全部播放">' + icon('play', 'icon-14') + '</button>' +
          '<button class="music-pl-icon" type="button" data-pl-shuffle aria-label="随机播放" title="随机播放">' + icon('shuffle', 'icon-14') + '</button>' +
          (favList ? '' : '<button class="music-pl-icon" type="button" data-pl-new aria-label="添加歌曲" title="添加歌曲">' + icon('plus', 'icon-14') + '</button>') +
        '</span>' +
        '</span></div>' +
      '<div class="music-pl-list' + (songs.length ? '' : ' is-empty') + '">' +
        (songs.length
          ? songs.map(function (entry, index) {
              var key = musicDupKey(entry);
              return playlistRowHtml(entry, current && current.id === entry.id, index, { recent: list.id === MUSIC_RECENT_ID, fav: favList, dup: !!key && dupMap[key] > 1 });
            }).join('')
          : '<div class="music-empty"><strong>这个歌单还是空的</strong></div>') +
      '</div>' +
      '<div class="saves-select-bar music-pl-selectbar" id="musicSelectBar" hidden>' +
        '<button class="text-button" type="button" data-pl-sel="exit">退出</button>' +
        '<span class="saves-select-count">已选 0 项</span>' +
        '<button class="text-button" type="button" data-pl-sel="all">全选</button>' +
        '<button class="text-button" type="button" data-pl-sel="saveas">下载</button>' +
        '<button class="saves-select-delete" type="button" data-pl-sel="delete">' + (favList ? '取消收藏' : '删除') + '</button>' +
      '</div>';
    if (!body.__bound) {
      body.__bound = true;
      body.addEventListener('click', function (event) {
        if (body.__swiped) { body.__swiped = false; return; }
        if (body.__holdUntil && Date.now() < body.__holdUntil) { body.__holdUntil = 0; return; }
        var selButton = event.target.closest('[data-pl-sel]');
        if (selButton) { playlistSelectAct(selButton.getAttribute('data-pl-sel')); return; }
        if (event.target.closest('[data-online-scope]')) { openOnlineScopeSheet(); return; }
        if (event.target.closest('[data-pl-help-close]')) {
          state.data.settings.musicHelpClosed = true;
          persistSoon();
          var helpRow = $('[data-pl-help-row]', body);
          if (helpRow) helpRow.hidden = true;
          return;
        }
        if (event.target.closest('[data-pl-help]')) { openMusicHelp(); return; }
        if (event.target.closest('[data-pl-multi]')) {
          if (playlistSelect.active) {
            playlistSelectReset();
          } else {
            playlistSelect.active = true;
            playlistSelect.ids = {};
          }
          playlistSelectSync(body);
          return;
        }
        if (playlistSelect.active) {
          var selRow = event.target.closest('[data-music-id]');
          if (selRow && !event.target.closest('button')) playlistSelectToggle(selRow.getAttribute('data-music-id'));
          return;
        }
        var add = event.target.closest('[data-music-add]');
        if (add) {
          if (add.getAttribute('data-music-add') === 'url') musicAskUrl();
          else musicImportAudio();
          return;
        }
        if (event.target.closest('[data-pl-playall]')) {
          var queue = musicSongs();
          if (!queue.length) { toast('歌单还是空的'); return; }
          playEntry(queue[0]);
          closePage();
          return;
        }
        if (event.target.closest('[data-pl-shuffle]')) {
          var pool = musicSongs();
          if (!pool.length) { toast('歌单还是空的'); return; }
          musicSettings().mode = 'shuffle';
          persistSoon();
          playEntry(pool[Math.floor(Math.random() * pool.length)]);
          closePage();
          return;
        }
        if (event.target.closest('[data-pl-new]')) {
          openPlaylistAddSheet();
          return;
        }
        if (event.target.closest('[data-pl-sort]')) { openPlaylistSort(); return; }
        if (event.target.closest('[data-pl-clear]')) { musicRecentClear(); return; }

        if (event.target.closest('[data-pl-fav]')) {
          if (musicSwitchList(MUSIC_FAV_ID)) toast('已切换到「我的收藏」');
          return;
        }
        if (event.target.closest('[data-pl-switch]')) { openPlaylistPicker(); return; }
        if (event.target.closest('[data-pl-more]')) { openPlaylistSheet(); return; }
        var del = event.target.closest('[data-music-delete]');
        if (del) {
          var victim = musicEntry(del.getAttribute('data-music-delete'));
          if (victim) musicDelete(victim);
          return;
        }
        var addTo = event.target.closest('[data-music-addto]');
        if (addTo) { openAddToSheet(addTo.getAttribute('data-music-addto')); return; }
        var pin = event.target.closest('[data-music-pin]');
        if (pin) { musicPinEntry(pin.getAttribute('data-music-pin')); return; }
        var edit = event.target.closest('[data-music-edit]');
        if (edit) {
          var target = musicEntry(edit.getAttribute('data-music-edit'));
          if (target) openSongInfoSheet(target);
          return;
        }
        var row = event.target.closest('[data-music-id]');
        if (row) {
          var opened = row.closest('.music-swipe');
          if (opened && (opened.classList.contains('is-open') || opened.classList.contains('is-open-left'))) {
            opened.classList.remove('is-open');
            opened.classList.remove('is-open-left');
            return;
          }
          var entry = musicEntry(row.getAttribute('data-music-id'));
          if (entry) {
            playEntry(entry);
            closePage();
          }
        }
      });
      bindPlaylistSwipe(body);
      bindPlaylistGestures(body);
    }
    var onlineInput = body.querySelector('#onlineSearchInput');
    if (onlineInput && !onlineInput.__bound) {
      onlineInput.__bound = true;
      onlineInput.addEventListener('keydown', function (event) {
        if (event.key !== 'Enter') return;
        event.preventDefault();
        var keyword = onlineInput.value;
        onlineInput.value = '';
        onlineInput.blur();
        onlineSearchRun(keyword);
      });
    }
    playlistSelectSync(body);
  }

  var playlistSelect = { active: false, ids: {} };

  function playlistSelectCount() {
    var total = 0;
    Object.keys(playlistSelect.ids).forEach(function (id) {
      if (playlistSelect.ids[id]) total += 1;
    });
    return total;
  }

  function playlistSelectReset() {
    playlistSelect.active = false;
    playlistSelect.ids = {};
  }

  function playlistSelectSync(body) {
    if (!body) return;
    var selecting = !!playlistSelect.active;
    body.classList.toggle('is-pl-selecting', selecting);
    var multiBtn = body.querySelector('[data-pl-multi]');
    if (multiBtn) {
      multiBtn.classList.toggle('is-on', selecting);
      multiBtn.setAttribute('aria-label', selecting ? '取消多选' : '多选');
      multiBtn.setAttribute('title', selecting ? '取消多选' : '多选');
    }
    var rows = body.querySelectorAll('.music-swipe[data-music-id]');
    var allOn = rows.length > 0;
    var bar = body.querySelector('#musicSelectBar');
    if (bar) {
      bar.hidden = !selecting;
      var countEl = bar.querySelector('.saves-select-count');
      if (countEl) countEl.textContent = '已选 ' + playlistSelectCount() + ' 项';
      var allEl = bar.querySelector('[data-pl-sel="all"]');
      if (allEl) {
        Array.prototype.forEach.call(rows, function (node) {
          if (!playlistSelect.ids[node.getAttribute('data-music-id')]) allOn = false;
        });
        allEl.textContent = allOn ? '取消全选' : '全选';
      }
    }
    Array.prototype.forEach.call(rows, function (wrap) {
      var id = wrap.getAttribute('data-music-id');
      var on = !!playlistSelect.ids[id];
      wrap.classList.toggle('is-selected', on);
      var check = wrap.querySelector('.music-row-check');
      if (check) check.classList.toggle('is-on', on);
    });
  }

  function playlistSelectEnter(id) {
    if (musicListCurrent().id === MUSIC_RECENT_ID) {
      toast('最近播放不支持多选删除');
      return;
    }
    var body = musicView.playlist && musicView.playlist.body;
    playlistSelect.active = true;
    playlistSelect.ids = {};
    if (id) playlistSelect.ids[id] = true;
    playlistSelectSync(body);
  }

  function playlistSelectToggle(id) {
    if (!id) return;
    var body = musicView.playlist && musicView.playlist.body;
    if (playlistSelect.ids[id]) delete playlistSelect.ids[id];
    else {
      playlistSelect.active = true;
      playlistSelect.ids[id] = true;
    }
    if (!playlistSelectCount()) playlistSelectReset();
    playlistSelectSync(body);
  }

  function playlistSelectAct(kind) {
    var body = musicView.playlist && musicView.playlist.body;
    if (!body) return;
    if (kind === 'delete') { playlistDeleteSelected(); return; }
    if (kind === 'saveas') { playlistDownloadSelected(); return; }
    if (kind === 'exit') {
      playlistSelectReset();
      playlistSelectSync(body);
      return;
    }
    if (kind === 'all') {
      var rows = body.querySelectorAll('.music-pl-list .music-swipe[data-music-id]');
      var every = rows.length > 0;
      Array.prototype.forEach.call(rows, function (node) {
        if (!playlistSelect.ids[node.getAttribute('data-music-id')]) every = false;
      });
      playlistSelect.active = true;
      playlistSelect.ids = {};
      if (!every) {
        Array.prototype.forEach.call(rows, function (node) {
          playlistSelect.ids[node.getAttribute('data-music-id')] = true;
        });
      }
      if (!playlistSelectCount()) playlistSelectReset();
      playlistSelectSync(body);
    }
  }

  function playlistUpdateSeqLabels(body) {
    var list = musicListCurrent();
    var rows = body.querySelectorAll('.music-pl-list .music-swipe[data-music-id]');
    Array.prototype.forEach.call(rows, function (node, index) {
      var seq = node.querySelector('.music-row-seq');
      if (seq) seq.textContent = String(index + 1);
    });
    var chip = body.querySelector('[data-pl-sort]');
    if (chip) {
      var info = musicSortInfo(list);
      chip.classList.toggle('is-reverse', info.dir === -1);
      chip.classList.toggle('is-sorted', info.key !== 'manual');
      var sortLabel = info.key === 'manual' ? '默认顺序' : musicSortText(list);
      chip.setAttribute('aria-label', sortLabel + '，点击切换排序');
      chip.setAttribute('title', sortLabel);
    }
    if (rows.length) {
      var current = musicCurrent();
      Array.prototype.forEach.call(rows, function (node) {
        var row = node.querySelector('.music-row');
        if (!row) return;
        row.classList.toggle('is-current', !!current && current.id === node.getAttribute('data-music-id'));
      });
    }
  }

  function playlistCommitOrder(body) {
    var list = musicListCurrent();
    var entries = playlistEntries();
    var domIds = [];
    Array.prototype.forEach.call(body.querySelectorAll('.music-pl-list .music-swipe[data-music-id]'), function (node) {
      domIds.push(node.getAttribute('data-music-id'));
    });
    if (!domIds.length) return false;
    var byId = {};
    var ordered = [];
    domIds.forEach(function (id) {
      var entry = musicEntry(id);
      if (entry && entry.listId === list.id) {
        byId[id] = entry;
        ordered.push(entry);
      }
    });
    if (ordered.length !== domIds.length) return false;
    var slots = [];
    entries.forEach(function (entry, index) {
      if (entry.listId === list.id) slots.push(index);
    });
    if (slots.length !== ordered.length) return false;
    var changed = false;
    slots.forEach(function (slot, index) {
      if (entries[slot] !== ordered[index]) changed = true;
      entries[slot] = ordered[index];
    });
    if (!changed) return false;
    state.data.playlist = entries;
    musicSetSort(list, 'manual', 1);
    musicRenumberSeq();
    persist();
    playlistUpdateSeqLabels(body);
    if (navigator.vibrate) navigator.vibrate(8);
    toast('已保存手动排序');
    return true;
  }

  function bindPlaylistGestures(body) {
    var press = null;
    var drag = null;

    function clearPress() {
      if (press && press.timer) clearTimeout(press.timer);
      press = null;
    }

    function closeSwipes() {
      Array.prototype.forEach.call(body.querySelectorAll('.music-swipe.is-open, .music-swipe.is-open-left'), function (node) {
        node.classList.remove('is-open');
        node.classList.remove('is-open-left');
      });
    }

    function applyDrag() {
      if (!drag) return;
      drag.wrap.style.transform = 'translateY(' + drag.dy.toFixed(1) + 'px)';
    }

    function placeDrag() {
      if (!drag) return;
      var list = drag.list;
      var siblings = Array.prototype.filter.call(list.children, function (node) {
        return node !== drag.wrap && node.classList && node.classList.contains('music-swipe');
      });
      var target = null;
      for (var i = 0; i < siblings.length; i++) {
        var rect = siblings[i].getBoundingClientRect();
        if (drag.y < rect.top + rect.height / 2) { target = siblings[i]; break; }
      }
      if (target === drag.wrap.nextElementSibling) return;
      if (!target && drag.wrap === list.lastElementChild) return;
      var before = drag.wrap.getBoundingClientRect().top;
      if (target) list.insertBefore(drag.wrap, target);
      else list.appendChild(drag.wrap);
      drag.dy -= drag.wrap.getBoundingClientRect().top - before;
      drag.reordered = true;
      applyDrag();
    }

    function autoScroll() {
      if (!drag) return;
      var list = drag.list;
      var rect = list.getBoundingClientRect();
      var edge = 56;
      var step = 0;
      if (drag.y < rect.top + edge) step = -Math.min(14, Math.ceil((rect.top + edge - drag.y) / 3));
      else if (drag.y > rect.bottom - edge) step = Math.min(14, Math.ceil((drag.y - (rect.bottom - edge)) / 3));
      if (step) {
        var before = list.scrollTop;
        list.scrollTop = before + step;
        var moved = list.scrollTop - before;
        if (moved) {
          drag.dy += moved;
          applyDrag();
          placeDrag();
        }
      }
      drag.raf = requestAnimationFrame(autoScroll);
    }

    function startDrag(wrap, y) {
      var list = body.querySelector('.music-pl-list');
      if (!list) return;
      if (musicListCurrent().id === MUSIC_RECENT_ID || musicListCurrent().id === MUSIC_FAV_ID) return;
      drag = {
        wrap: wrap,
        list: list,
        y: y,
        anchor: y,
        dy: 0,
        raf: 0,
        reordered: false
      };
      clearPress();
      closeSwipes();
      body.classList.add('is-pl-dragging');
      wrap.classList.add('is-dragging');
      wrap.style.transition = 'none';
      applyDrag();
      if (navigator.vibrate) navigator.vibrate(8);
      drag.raf = requestAnimationFrame(autoScroll);
    }

    function endDrag() {
      if (!drag) return;
      var wrap = drag.wrap;
      var reordered = drag.reordered;
      if (drag.raf) cancelAnimationFrame(drag.raf);
      body.classList.remove('is-pl-dragging');
      wrap.classList.remove('is-dragging');
      wrap.style.transform = '';
      wrap.style.transition = '';
      drag = null;
      clearPress();
      if (!reordered) return;
      body.__holdUntil = Date.now() + 500;
      var saved = playlistCommitOrder(body);
      if (saved && playlistSelect.active) {
        playlistSelectReset();
        playlistSelectSync(body);
      }
    }

    body.addEventListener('pointerdown', function (event) {
      if (event.button !== undefined && event.button > 0) return;
      var wrap = event.target.closest('.music-swipe');
      if (!wrap || !body.contains(wrap)) return;
      if (event.target.closest('button') || event.target.closest('.music-row-check')) return;
      var id = wrap.getAttribute('data-music-id');
      clearPress();
      press = {
        id: id,
        wrap: wrap,
        x: event.clientX,
        y: event.clientY,
        armed: false,
        timer: 0
      };
      press.timer = setTimeout(function () {
        if (!press) return;
        press.armed = true;
        press.timer = 0;
        if (navigator.vibrate) navigator.vibrate(12);
        if (!playlistSelect.active) {
          playlistSelectEnter(press.id);
        } else if (!playlistSelect.ids[press.id]) {
          playlistSelectToggle(press.id);
        }
        body.__holdUntil = Date.now() + 350;
      }, 460);
    }, true);

    body.addEventListener('pointermove', function (event) {
      if (drag) {
        drag.y = event.clientY;
        drag.dy += event.clientY - drag.anchor;
        drag.anchor = event.clientY;
        applyDrag();
        placeDrag();
        return;
      }
      if (!press) return;
      var dx = event.clientX - press.x;
      var dy = event.clientY - press.y;
      if (!press.armed) {
        if (Math.abs(dx) > 10 || Math.abs(dy) > 10) clearPress();
        return;
      }
      if (Math.abs(dy) >= 4 && Math.abs(dy) > Math.abs(dx)) {
        startDrag(press.wrap, event.clientY);
        if (drag) {
          drag.dy += event.clientY - drag.anchor;
          drag.anchor = event.clientY;
          applyDrag();
          placeDrag();
        }
        return;
      }
      if (Math.abs(dx) > 12) clearPress();
    }, true);

    body.addEventListener('pointerup', function () {
      if (drag) { endDrag(); return; }
      if (press && press.armed) body.__holdUntil = Date.now() + 500;
      clearPress();
    }, true);

    body.addEventListener('pointercancel', function () {
      if (drag) { endDrag(); return; }
      clearPress();
    }, true);

    body.addEventListener('touchmove', function (event) {
      if (!drag) return;
      if (event.cancelable) event.preventDefault();
    }, { passive: false });

    body.addEventListener('contextmenu', function (event) {
      var wrap = event.target.closest('.music-swipe');
      if (!wrap || !body.contains(wrap)) return;
      event.preventDefault();
      clearPress();
      var id = wrap.getAttribute('data-music-id');
      if (playlistSelect.active) playlistSelectToggle(id);
      else {
        if (navigator.vibrate) navigator.vibrate(12);
        playlistSelectEnter(id);
      }
      body.__holdUntil = Date.now() + 350;
    });
  }

  function bindPlaylistSwipe(body) {
    var start = null;
    var OPEN = 84;
    function closeAll(except) {
      var rows = body.querySelectorAll('.music-swipe');
      for (var i = 0; i < rows.length; i++) {
        if (rows[i] === except) continue;
        rows[i].classList.remove('is-open');
        rows[i].classList.remove('is-open-left');
      }
    }
    body.addEventListener('pointerdown', function (event) {
      if (playlistSelect.active) return;
      var wrap = event.target.closest('.music-swipe');
      if (!wrap || event.target.closest('.music-swipe-del') || event.target.closest('.music-swipe-edit') || event.target.closest('.music-swipe-pin')) return;
      start = { wrap: wrap, x: event.clientX, y: event.clientY };
    });
    body.addEventListener('pointerup', function (event) {
      if (!start || playlistSelect.active) return;
      var wrap = start.wrap;
      var dx = event.clientX - start.x;
      var dy = event.clientY - start.y;
      var moved = Math.abs(dx) > 24 && Math.abs(dx) > Math.abs(dy);
      start = null;
      if (moved) {
        body.__swiped = true;
        setTimeout(function () { body.__swiped = false; }, 80);
        var wasRight = wrap.classList.contains('is-open');
        var wasLeft = wrap.classList.contains('is-open-left');
        var openRight = dx < 0;
        var openLeft = dx > 0;
        if ((wasRight && openLeft) || (wasLeft && openRight)) {
          wrap.classList.remove('is-open');
          wrap.classList.remove('is-open-left');
          return;
        }
        wrap.classList.toggle('is-open', openRight);
        wrap.classList.toggle('is-open-left', openLeft);
        if (openRight || openLeft) closeAll(wrap);
      }
    });
    body.addEventListener('pointercancel', function () { start = null; });
  }

  function openSongInfoSheet(entry, onSaved, opts) {
    var draft = !!(opts && opts.draft);
    var body = document.createElement('div');
    body.className = 'music-info';
    var locked = !!(entry.video || entry.coverLocked);
    body.innerHTML =
      (locked
        ? '<div class="music-info-cover is-locked">' +
            (entry.cover ? '<img src="' + esc(entry.cover) + '" alt="">' : icon('image')) +
            '<span>封面取自视频</span></div>'
        : '<button class="music-info-cover" type="button" data-info-cover>' +
            (entry.cover ? '<img src="' + esc(entry.cover) + '" alt="">' : icon('image')) +
            '<span>更换封面</span></button>') +
      '<label>歌曲名称<input class="music-input" id="songInfoTitle" type="text" maxlength="40" value="' + esc(entry.title || '') + '"></label>' +
      '<label>歌手<input class="music-input" id="songInfoArtist" type="text" maxlength="30" value="' + esc(entry.artist || '') + '"></label>' +
      (draft ? '' :
        '<button class="music-info-lyrics" type="button" data-info-lyrics>' + icon('lyrics') + '<span>' + (entry.lyrics ? '编辑歌词' : '添加歌词') + '</span></button>');
    var footer = document.createElement('div');
    footer.className = 'modal-actions';
    var cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.className = 'button';
    cancel.textContent = '取消';
    var save = document.createElement('button');
    save.type = 'button';
    save.className = 'button primary';
    save.textContent = '保存';
    footer.appendChild(cancel);
    footer.appendChild(save);
    var modal = createModal({ title: '编辑歌曲信息', body: body, footer: footer });
    cancel.addEventListener('click', function () { modal.close(); });
    body.addEventListener('click', function (event) {
      if (event.target.closest('[data-info-lyrics]')) {
        var lyTitle = String($('#songInfoTitle', body).value || '').trim().slice(0, 40);
        var lyArtist = String($('#songInfoArtist', body).value || '').trim().slice(0, 30);
        var live = musicLive(entry) || entry;
        live.title = lyTitle || '未命名音频';
        live.artist = lyArtist;
        persist();
        musicRefresh();
        modal.close();
        setTimeout(function () { openLyricsEditor(live); }, 380);
        return;
      }
      if (!event.target.closest('[data-info-cover]')) return;
      pickCoverFlow(entry).then(function (prepared) {
        if (!prepared) return;
        entry = draft ? entry : (musicLive(entry) || entry);
        entry.cover = prepared;
        var cover = body.querySelector('[data-info-cover]');
        if (cover) cover.innerHTML = '<img src="' + esc(prepared) + '" alt=""><span>更换封面</span>';
        if (!draft) {
          persist();
          musicRefresh();
        }
      });
    });
    save.addEventListener('click', function () {
      var title = String($('#songInfoTitle', body).value || '').trim().slice(0, 40);
      var artist = String($('#songInfoArtist', body).value || '').trim().slice(0, 30);
      entry = draft ? entry : (musicLive(entry) || entry);
      entry.title = title || '未命名音频';
      entry.artist = artist;
      if (!draft) {
        persist();
        musicRefresh();
        toast('歌曲信息已更新');
      }
      modal.close();
      if (typeof onSaved === 'function') onSaved(entry);
    });
  }

  // 切换歌单：弹窗选择和播放列表顶部的「我的收藏」入口共用，保证行为一致
  function musicSwitchList(id) {
    var current = musicListCurrent();
    if (!id || id === current.id) return false;
    musicStop();
    musicSettings().listId = id;
    var songs = musicSongs(id);
    musicSettings().currentId = songs[0] ? songs[0].id : '';
    persist();
    musicRefresh();
    return true;
  }

  function openPlaylistPicker() {
    var current = musicListCurrent();
    var demoRow = musicSettings().demoHintHidden ? '' :
      '<div class="music-demo-row">' +
      '<button class="music-sheet-row is-demo" type="button" data-demo-pack>' + icon('download') + '<span>下载官方演示包</span></button>' +
      '<button class="music-demo-close" type="button" data-demo-dismiss aria-label="关闭">' + icon('close') + '</button>' +
      '</div>';
    var sheet = openSheet({
      title: '切换歌单',
      body: demoRow + '<div class="music-sheet-list">' +
        (onlineEnabled()
          ? '<button class="music-sheet-row' + (current.id === MUSIC_RECENT_ID ? ' is-current' : '') + '" type="button" data-pick-list="' + MUSIC_RECENT_ID + '">' +
            icon('clock') + '<span>最近播放</span><em>' + musicSongs(MUSIC_RECENT_ID).length + ' 首</em></button>'
          : '') +
        '<button class="music-sheet-row' + (current.id === MUSIC_FAV_ID ? ' is-current' : '') + '" type="button" data-pick-list="' + MUSIC_FAV_ID + '">' +
          icon('star') + '<span>我的收藏</span><em>' + musicSongs(MUSIC_FAV_ID).length + ' 首</em></button>' +
        musicLists().map(function (list) {
        return '<button class="music-sheet-row' + (list.id === current.id ? ' is-current' : '') + '" type="button" data-pick-list="' + esc(list.id) + '">' +
          icon('list') + '<span>' + esc(list.name) + '</span><em>' + musicSongs(list.id).length + ' 首</em></button>';
      }).join('') + '</div>'
    });
    sheet.body.addEventListener('click', function (event) {
      if (event.target.closest('[data-demo-dismiss]')) {
        event.stopPropagation();
        musicDemoDismiss();
        sheet.close();
        return;
      }
      if (event.target.closest('[data-demo-pack]')) {
        event.stopPropagation();
        sheet.close();
        musicDemoDownloadFlow();
        return;
      }
      var action = event.target.closest('[data-pick-list]');
      if (!action) return;
      var id = action.getAttribute('data-pick-list');
      sheet.close();
      if (!musicSwitchList(id)) return;
      toast('已切换到「' + (musicListById(id) || current).name + '」');
    });
  }

  function musicSameSong(a, b) {
    if (!a || !b) return false;
    if (a.id === b.id) return true;
    if (a.online && b.online) return a.online.platform === b.online.platform && String(a.online.id) === String(b.online.id);
    if (!a.online && !b.online) return !!a.path && a.path === b.path;
    return false;
  }

  function musicAddEntryToList(entry, listId) {
    var list = musicListById(listId);
    if (!list || !entry) return;
    var exists = musicSongs(listId).some(function (item) { return musicSameSong(item, entry); });
    if (exists) { toast('「' + list.name + '」里已经有这首了'); return; }
    if (!playlistRoom()) { playlistFullToast(); return; }
    var copy = JSON.parse(JSON.stringify(entry));
    copy.id = uid();
    copy.listId = listId;
    copy.seq = musicNextSeq(listId);
    copy.addedAt = Date.now();
    state.data.playlist.push(copy);
    persist();
    musicRefresh();
    toast('已添加到「' + list.name + '」');
  }

  function openAddToSheet(id) {
    var entry = musicEntry(id);
    if (!entry) return;
    var rows = musicLists().map(function (list) {
      var exists = musicSongs(list.id).some(function (item) { return musicSameSong(item, entry); });
      return '<button class="music-sheet-row" type="button" data-addto-list="' + esc(list.id) + '">' +
        icon('list') + '<span>' + esc(list.name) + '</span><em>' + (exists ? '已添加' : musicSongs(list.id).length + ' 首') + '</em></button>';
    }).join('');
    var sheet = openSheet({
      title: '添加到',
      body: '<div class="music-sheet-list">' + rows + '</div>'
    });
    sheet.body.addEventListener('click', function (event) {
      var btn = event.target.closest('[data-addto-list]');
      if (!btn) return;
      var listId = btn.getAttribute('data-addto-list');
      sheet.close();
      musicAddEntryToList(entry, listId);
    });
  }

  var MUSIC_PACK_FORMAT = 'xingshi.music.pack';
  var MUSIC_PACK_VERSION = 1;
  var musicPackCrcCache = null;

  function musicPackCrumb() {
    if (musicPackCrcCache) return musicPackCrcCache;
    var table = new Uint32Array(256);
    for (var i = 0; i < 256; i++) {
      var value = i;
      for (var bit = 0; bit < 8; bit++) value = value & 1 ? (0xEDB88320 ^ (value >>> 1)) : (value >>> 1);
      table[i] = value >>> 0;
    }
    musicPackCrcCache = table;
    return table;
  }

  function musicPackCrc32(bytes) {
    var table = musicPackCrumb();
    var crc = 0xFFFFFFFF;
    for (var i = 0; i < bytes.length; i++) crc = table[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }

  function musicPackBytes(base64) {
    var clean = String(base64 || '').replace(/\s+/g, '');
    if (!clean) return new Uint8Array(0);
    var raw = atob(clean);
    var out = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
  }

  function musicPackBase64Sync(bytes) {
    var chunks = [];
    var step = 0x2000;
    for (var i = 0; i < bytes.length; i += step) {
      chunks.push(String.fromCharCode.apply(null, bytes.subarray(i, i + step)));
    }
    return btoa(chunks.join(''));
  }

  function musicPackBase64Async(bytes) {
    return new Promise(function (resolve, reject) {
      try {
        var reader = new FileReader();
        reader.onload = function () {
          var text = String(reader.result || '');
          var comma = text.indexOf(',');
          resolve(comma >= 0 ? text.slice(comma + 1) : '');
        };
        reader.onerror = function () { reject(new Error('数据编码失败')); };
        reader.readAsDataURL(new Blob([bytes]));
      } catch (error) {
        reject(error);
      }
    });
  }

  function musicPackDataUrl(value) {
    var text = String(value || '');
    var match = /^data:([^;,]+);base64,/i.exec(text);
    if (!match) return null;
    try {
      return { mime: match[1].toLowerCase(), bytes: musicPackBytes(text.slice(match[0].length)) };
    } catch (error) {
      return null;
    }
  }

  function musicPackExtFor(mime) {
    var type = String(mime || '').toLowerCase();
    if (type.indexOf('png') >= 0) return '.png';
    if (type.indexOf('webp') >= 0) return '.webp';
    if (type.indexOf('gif') >= 0) return '.gif';
    return '.jpg';
  }

  function musicPackMimeFor(name) {
    var text = String(name || '').toLowerCase();
    if (/\.png$/.test(text)) return 'image/png';
    if (/\.webp$/.test(text)) return 'image/webp';
    if (/\.gif$/.test(text)) return 'image/gif';
    return 'image/jpeg';
  }

  function musicPackAudioExt(name) {
    var match = /(\.[a-z0-9]{1,5})$/i.exec(String(name || ''));
    return match ? match[1].toLowerCase() : '.mp3';
  }

  function musicPackCoverUrl(ref, map) {
    var value = String(ref || '').trim();
    if (!value) return '';
    if (/^data:image\//i.test(value)) return value;
    if (/^https?:/i.test(value)) return '';
    var data = map && map[value];
    if (!data || !data.length) return '';
    return 'data:' + musicPackMimeFor(value) + ';base64,' + musicPackBase64Sync(data);
  }

  async function musicPackDeflate(bytes) {
    if (typeof CompressionStream !== 'function') return null;
    try {
      var stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));
      return new Uint8Array(await new Response(stream).arrayBuffer());
    } catch (error) {
      return null;
    }
  }

  async function musicPackInflate(bytes) {
    if (typeof DecompressionStream !== 'function') return null;
    try {
      var stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      return new Uint8Array(await new Response(stream).arrayBuffer());
    } catch (error) {
      return null;
    }
  }

  async function musicPackZipBuild(files) {
    var encoder = new TextEncoder();
    var now = new Date();
    var time = ((now.getHours() << 11) | (now.getMinutes() << 5) | Math.floor(now.getSeconds() / 2)) & 0xFFFF;
    var day = (((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate()) & 0xFFFF;
    var parts = [];
    var central = [];
    var offset = 0;
    for (var i = 0; i < files.length; i++) {
      var nameBytes = encoder.encode(files[i].name);
      var data = files[i].bytes;
      var crc = musicPackCrc32(data);
      var method = 0;
      var body = data;
      if (data.length <= 262144) {
        var packed = await musicPackDeflate(data);
        if (packed && packed.length < data.length) {
          method = 8;
          body = packed;
        }
      }
      var local = new Uint8Array(30 + nameBytes.length);
      var lv = new DataView(local.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true);
      lv.setUint16(8, method, true);
      lv.setUint16(10, time, true);
      lv.setUint16(12, day, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, body.length, true);
      lv.setUint32(22, data.length, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      local.set(nameBytes, 30);
      parts.push(local, body);
      var item = new Uint8Array(46 + nameBytes.length);
      var ev = new DataView(item.buffer);
      ev.setUint32(0, 0x02014b50, true);
      ev.setUint16(4, 20, true);
      ev.setUint16(6, 20, true);
      ev.setUint16(8, 0x0800, true);
      ev.setUint16(10, method, true);
      ev.setUint16(12, time, true);
      ev.setUint16(14, day, true);
      ev.setUint32(16, crc, true);
      ev.setUint32(20, body.length, true);
      ev.setUint32(24, data.length, true);
      ev.setUint16(28, nameBytes.length, true);
      ev.setUint16(30, 0, true);
      ev.setUint16(32, 0, true);
      ev.setUint16(34, 0, true);
      ev.setUint16(36, 0, true);
      ev.setUint32(38, 0, true);
      ev.setUint32(42, offset, true);
      item.set(nameBytes, 46);
      central.push(item);
      offset += local.length + body.length;
    }
    var cdSize = 0;
    central.forEach(function (part) { cdSize += part.length; });
    var end = new Uint8Array(22);
    var ev2 = new DataView(end.buffer);
    ev2.setUint32(0, 0x06054b50, true);
    ev2.setUint16(8, central.length, true);
    ev2.setUint16(10, central.length, true);
    ev2.setUint32(12, cdSize, true);
    ev2.setUint32(16, offset, true);
    var out = new Uint8Array(offset + cdSize + 22);
    var cursor = 0;
    parts.forEach(function (part) {
      out.set(part, cursor);
      cursor += part.length;
    });
    central.forEach(function (part) {
      out.set(part, cursor);
      cursor += part.length;
    });
    out.set(end, cursor);
    return out;
  }

  async function musicPackZipRead(bytes) {
    var view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    var start = Math.max(0, bytes.length - 65558);
    var eocd = -1;
    for (var i = bytes.length - 22; i >= start; i--) {
      if (view.getUint32(i, true) === 0x06054b50) {
        eocd = i;
        break;
      }
    }
    if (eocd < 0) throw new Error('不是有效的星拾数据包');
    var count = view.getUint16(eocd + 10, true);
    var cursor = view.getUint32(eocd + 16, true);
    var decoder = new TextDecoder();
    var files = [];
    for (var n = 0; n < count; n++) {
      if (cursor + 46 > bytes.length || view.getUint32(cursor, true) !== 0x02014b50) throw new Error('数据包目录损坏');
      var method = view.getUint16(cursor + 10, true);
      var compSize = view.getUint32(cursor + 20, true);
      var nameLen = view.getUint16(cursor + 28, true);
      var extraLen = view.getUint16(cursor + 30, true);
      var commentLen = view.getUint16(cursor + 32, true);
      var localOffset = view.getUint32(cursor + 42, true);
      var name = decoder.decode(bytes.subarray(cursor + 46, cursor + 46 + nameLen));
      if (localOffset + 30 > bytes.length) throw new Error('数据包内容损坏');
      var dataStart = localOffset + 30 + view.getUint16(localOffset + 26, true) + view.getUint16(localOffset + 28, true);
      var raw = bytes.subarray(dataStart, dataStart + compSize);
      var content = raw;
      if (method === 8) {
        content = await musicPackInflate(raw);
        if (!content) throw new Error('无法解压数据包');
      } else if (method !== 0) {
        throw new Error('不支持的数据包压缩方式');
      }
      files.push({ name: name, bytes: content });
      cursor += 46 + nameLen + extraLen + commentLen;
    }
    return files;
  }

  function musicPackFileName(name) {
    var clean = String(name || '歌单').replace(/[\\/*?"<>|]/g, '_').slice(0, 20) || '歌单';
    var now = new Date();
    var pad = function (value) { return (value < 10 ? '0' : '') + value; };
    var random = Math.floor(Math.random() * 900000) + 100000;
    return '「' + clean + '」星拾数据包' + now.getFullYear() + '-' + (now.getMonth() + 1) + '-' + now.getDate() +
      '+' + pad(now.getHours()) + '时' + pad(now.getMinutes()) + '分' + pad(now.getSeconds()) + '秒' + '+' + random + '.xsmusic';
  }

  function musicPackUniqueName(base) {
    var name = String(base || '导入歌单').replace(/\s+/g, ' ').trim().slice(0, 20) || '导入歌单';
    var used = {};
    musicLists().forEach(function (list) { used[list.name] = true; });
    if (!used[name]) return name;
    var stem = name.slice(0, 19);
    for (var i = 1; i < 100; i++) {
      if (!used[stem + i]) return stem + i;
    }
    return stem + String(Date.now()).slice(-4);
  }

  function musicPackPanel(title, text) {
    var sheet = openSheet({
      title: title,
      body: '<div class="music-demo-panel"><p class="music-demo-hint" data-pack-hint>' + esc(text) + '</p></div>'
    });
    return {
      text: function (value) {
        var node = sheet.body.querySelector('[data-pack-hint]');
        if (node) node.textContent = value;
      },
      close: function () {
        try { sheet.close(); } catch (error) { }
      }
    };
  }

  async function musicPackExport() {
    if (!Native || typeof Native.exportMusicPack !== 'function') {
      toast('当前版本不支持导出歌单');
      return;
    }
    var list = musicListCurrent();
    var songs = musicSongs(list.id);
    var panel = musicPackPanel('导出歌单', '正在整理歌曲信息…');
    var skippedVideo = 0;
    try {
      var files = [];
      var manifest = {
        format: MUSIC_PACK_FORMAT,
        version: MUSIC_PACK_VERSION,
        exportedAt: Date.now(),
        app: typeof APP_VERSION === 'string' ? APP_VERSION : '',
        playlist: { name: String(list.name || '').slice(0, 20), intro: String(list.intro || '').slice(0, 60), cover: '' },
        songs: []
      };
      var cover = musicPackDataUrl(list.cover);
      if (cover) {
        var coverName = 'cover' + musicPackExtFor(cover.mime);
        files.push({ name: coverName, bytes: cover.bytes });
        manifest.playlist.cover = coverName;
      }
      for (var i = 0; i < songs.length; i++) {
        var entry = songs[i];
        var slot = ('0' + (i + 1)).slice(-2);
        panel.text('正在整理 ' + (i + 1) + '/' + songs.length + '：' + (entry.title || '未命名音频'));
        var item = {
          order: i + 1,
          title: String(entry.title || '').slice(0, 40),
          artist: String(entry.artist || '').slice(0, 30),
          source: entry.source === 'url' ? 'url' : 'local',
          src: entry.source === 'url' ? String(entry.src || '') : '',
          name: String(entry.name || '').slice(0, 120),
          duration: Math.max(0, Number(entry.duration) || 0),
          lyrics: String(entry.lyrics || '').slice(0, MUSIC_LYRICS_LIMIT),
          online: entry.online ? {
            platform: String(entry.online.platform || ''),
            id: String(entry.online.id || ''),
            albumId: String(entry.online.albumId || ''),
            lyricUrl: String(entry.online.lyricUrl || '').slice(0, 400)
          } : null,
          coverRemote: String(entry.coverRemote || '').slice(0, 400),
          cover: '',
          audio: ''
        };
        var art = musicPackDataUrl(entry.cover);
        if (art) {
          var artName = 'songs/' + slot + '/cover' + musicPackExtFor(art.mime);
          files.push({ name: artName, bytes: art.bytes });
          item.cover = artName;
        }
        if (item.source === 'url') {
          item.missing = !item.online && !/^https?:/i.test(item.src);
        } else if (entry.path) {
          var read = null;
          try {
            read = await nativeAsync('readMusicFileBase64', [entry.path], null, 300000);
          } catch (error) {
            read = null;
          }
          if (read && read.ok && read.base64) {
            var mediaName = 'songs/' + slot + (entry.video ? '/video' : '/audio') + musicPackAudioExt(entry.path);
            files.push({ name: mediaName, bytes: musicPackBytes(read.base64) });
            item.audio = mediaName;
            if (entry.video) item.video = true;
          } else {
            item.missing = true;
          }
        } else {
          item.missing = true;
          if (entry.video) skippedVideo++;
        }
        manifest.songs.push(item);
      }
      files.unshift({ name: 'manifest.json', bytes: new TextEncoder().encode(JSON.stringify(manifest)) });
      panel.text('正在压缩数据包…');
      var zip = await musicPackZipBuild(files);
      if (zip.length > 76 * 1024 * 1024) throw new Error('数据包超过 76MB，请先减少歌曲再导出');
      panel.text('正在写入下载目录…');
      var base64 = await musicPackBase64Async(zip);
      var result = await nativeAsync('exportMusicPack', [musicPackFileName(list.name), base64], null, 600000);
      panel.close();
      if (!result || result.ok === false) {
        toast((result && result.error) || '导出失败');
        return;
      }
      toast('已导出到 ' + String(result.path || '下载目录') + (skippedVideo ? '（跳过 ' + skippedVideo + ' 首视频歌曲）' : ''));
    } catch (error) {
      panel.close();
      toast('导出失败：' + (error && error.message ? error.message : '未知错误'));
    }
  }

  // 把一份 .xsmusic 的字节展开成歌单与歌曲。options：
  //   fileName   兜底歌单名（清单里没写名称时用）
  //   text       进度文案回调
  //   reuseName  同名歌单已存在时复用它（演示包重复下载不会越建越多）
  async function musicPackApply(bytes, options) {
    options = options || {};
    var fileName = String(options.fileName || '');
    var setText = typeof options.text === 'function' ? options.text : function () { };
    var files = await musicPackZipRead(bytes);
    var map = {};
    files.forEach(function (file) {
      if (file && file.name) map[file.name] = file.bytes;
    });
    if (!map['manifest.json']) throw new Error('数据包里没有歌单清单');
    var manifest = JSON.parse(new TextDecoder().decode(map['manifest.json']));
    if (!manifest || manifest.format !== MUSIC_PACK_FORMAT || !Array.isArray(manifest.songs)) throw new Error('不是星拾歌单数据包');
    var baseName = (String((manifest.playlist && manifest.playlist.name) || '').trim() || fileName.replace(/\.xsmusic$/i, '').trim()).slice(0, 20);
    var intro = String((manifest.playlist && manifest.playlist.intro) || '').slice(0, 60);
    var cover = musicPackCoverUrl(manifest.playlist && manifest.playlist.cover, map);
    var list = null;
    if (options.reuseName && baseName) {
      musicLists().forEach(function (candidate) {
        if (!list && candidate.name === baseName) list = candidate;
      });
    }
    var reused = !!list;
    if (list) {
      if (intro) list.intro = intro;
      if (cover) list.cover = cover;
    } else {
      if (musicLists().length >= 12) throw new Error('歌单数量已达上限（12 个）');
      list = {
        id: uid(),
        name: musicPackUniqueName(baseName),
        intro: intro,
        cover: cover,
        createdAt: Date.now(),
        sort: '',
        sortDir: 1
      };
      musicLists().push(list);
    }
    var known = {};
    if (reused) {
      playlistEntries().forEach(function (entry) {
        if (entry.listId === list.id) known[(entry.title || '') + '\u0001' + (entry.artist || '')] = true;
      });
    }
    var room = MUSIC_LIMIT - playlistEntries().length;
    var added = 0;
    var onlineAdded = [];
    var skipped = 0;
    var duplicated = 0;
    for (var i = 0; i < manifest.songs.length; i++) {
      var item = manifest.songs[i] || {};
      var title = String(item.title || '').slice(0, 40) || '未命名音频';
      var artist = String(item.artist || '').slice(0, 30);
      if (reused && known[title + '\u0001' + artist]) { duplicated += 1; continue; }
      if (room <= 0) { skipped += 1; continue; }
      var source = item.source === 'url' ? 'url' : 'local';
      var online = null;
      if (item.online && item.online.platform && item.online.id) {
        online = {
          platform: String(item.online.platform),
          id: String(item.online.id),
          albumId: String(item.online.albumId || ''),
          lyricUrl: String(item.online.lyricUrl || '')
        };
        source = 'url';
      }
      var entry = {
        id: uid(),
        listId: list.id,
        title: title,
        artist: artist,
        cover: musicPackCoverUrl(item.cover, map),
        coverRemote: String(item.coverRemote || ''),
        online: online,
        source: source,
        path: '',
        src: source === 'url' ? String(item.src || '') : '',
        name: String(item.name || '').slice(0, 120),
        lyrics: String(item.lyrics || '').slice(0, MUSIC_LYRICS_LIMIT),
        duration: Math.max(0, Number(item.duration) || 0),
        lyricOffset: 0,
        addedAt: Date.now()
      };
      if (source === 'url') {
        if (!entry.online && !/^https?:/i.test(entry.src)) { skipped += 1; continue; }
      } else {
        var payload = item.audio ? map[item.audio] : null;
        if (!payload || !payload.length) { skipped += 1; continue; }
        setText('正在写入音频 ' + (added + 1) + '：' + title);
        var writeName = entry.name || ('audio' + musicPackAudioExt(item.audio));
        var written = null;
        try {
          var writeBase64 = await musicPackBase64Async(payload);
          written = await nativeAsync('writeMusicFileBase64', [writeName, writeBase64], null, 300000);
        } catch (error) {
          written = null;
        }
        if (!written || written.ok === false || !written.path) { skipped += 1; continue; }
        entry.path = String(written.path);
        entry.video = item.video === true;
        if (!entry.name && written.name) entry.name = String(written.name).slice(0, 120);
      }
      known[title + '\u0001' + artist] = true;
      state.data.playlist.push(entry);
      if (online) onlineAdded.push(entry);
      room -= 1;
      added += 1;
    }
    if (!added && duplicated) {
      // 同名歌单已是最新，不算失败
      return { name: list.name, added: 0, skipped: skipped, duplicated: duplicated, reused: true, upToDate: true };
    }
    if (!added) {
      if (!reused) {
        var lists = musicLists();
        var at = -1;
        lists.forEach(function (candidate, index) {
          if (candidate.id === list.id) at = index;
        });
        if (at >= 0) lists.splice(at, 1);
      }
      throw new Error('数据包里没有可导入的歌曲');
    }
    musicRenumberSeq();
    musicSettings().listId = list.id;
    musicStop();
    var first = musicSongs(list.id)[0];
    musicSettings().currentId = first ? first.id : '';
    persist();
    musicRefresh();
    var needSource = 0;
    var needLogin = 0;
    for (var j = 0; j < onlineAdded.length; j++) {
      var onlineEntry = onlineAdded[j];
      var sourceDef = null;
      try { sourceDef = await lxSourceForPlatform(onlineEntry.online.platform); } catch (error) { sourceDef = null; }
      if (!sourceDef) { needSource += 1; continue; }
      if (onlineEntry.online.platform === 'wy' || onlineEntry.online.platform === 'tx') {
        try {
          var probe = await onlineProbeProfile(onlineEntry.online.platform);
          if (probe && probe.known && !probe.logged) needLogin += 1;
        } catch (error) { }
      }
    }
    return { name: list.name, added: added, skipped: skipped, duplicated: duplicated, reused: reused, needSource: needSource, needLogin: needLogin };
  }

  async function musicPackImport() {
    if (!Native || typeof Native.pickMusic !== 'function') {
      toast('当前版本不支持导入歌单');
      return;
    }
    var picked = null;
    try {
      picked = await nativeAsync('pickMusic', ['pack'], null, 600000);
    } catch (error) {
      picked = null;
    }
    if (!picked || picked.ok === false) {
      if (picked && picked.cancelled) return;
      toast((picked && picked.error) || '选择数据包失败');
      return;
    }
    var fileName = String(picked.name || '');
    if (!/\.xsmusic$/i.test(fileName)) {
      toast('只能导入 .xsmusic 数据包');
      return;
    }
    var panel = musicPackPanel('导入歌单', '正在解压数据包…');
    try {
      var bytes = null;
      if (picked.base64) {
        bytes = musicPackBytes(picked.base64);
      } else if (Number(picked.size) > 0 && Native && typeof Native.readPackChunk === 'function') {
        panel.text('正在读取数据包 ' + musicDemoSizeText(picked.size) + '…');
        var total = Number(picked.size) || 0;
        var chunks = [];
        var loaded = 0;
        while (loaded < total) {
          var chunkBase64 = '';
          try { chunkBase64 = String(Native.readPackChunk(loaded, 1048576) || ''); } catch (error2) { chunkBase64 = ''; }
          if (!chunkBase64) break;
          var piece = musicPackBytes(chunkBase64);
          if (!piece.length) break;
          chunks.push(piece);
          loaded += piece.length;
        }
        if (!loaded) throw new Error('无法读取数据包');
        bytes = new Uint8Array(loaded);
        var cursor = 0;
        chunks.forEach(function (piece) { bytes.set(piece, cursor); cursor += piece.length; });
      }
      if (!bytes || !bytes.length) throw new Error('数据包是空的');
      if (Number(picked.size) > 0 && bytes.length !== Number(picked.size)) throw new Error('数据包大小不符');
      var done = await musicPackApply(bytes, { fileName: fileName, text: panel.text });
      panel.close();
      var notes = [];
      if (done.duplicated) notes.push(done.duplicated + ' 首已存在');
      if (done.skipped) notes.push(done.skipped + ' 首无法导入');
      if (done.needSource) notes.push(done.needSource + ' 首需导入播放来源');
      else if (done.needLogin) notes.push(done.needLogin + ' 首需登录平台账号');
      toast('已导入「' + done.name + '」，共 ' + done.added + ' 首' + (notes.length ? '，' + notes.join('，') : ''));
    } catch (error) {
      panel.close();
      toast('导入失败：' + (error && error.message ? error.message : '数据包无法读取'));
    }
  }

  function openPlaylistSheet() {
    var list = musicListCurrent();
    var virtual = list.id === MUSIC_RECENT_ID || list.id === MUSIC_FAV_ID;
    var sheet = openSheet({
      title: list.name,
      body: '<div class="music-sheet-list">' +
        (virtual ? '' : '<button class="music-sheet-row" type="button" data-pl-act="info">' + icon('edit') + '<span>编辑歌单信息</span></button>') +
        '<button class="music-sheet-row" type="button" data-pl-act="import">' + icon('folder') + '<span>导入歌单</span><em>' + playlistEntries().length + ' / ' + MUSIC_LIMIT + ' 首</em></button>' +
        (virtual ? '' : '<button class="music-sheet-row" type="button" data-pl-act="export">' + icon('download') + '<span>导出歌单</span></button>') +
        '<button class="music-sheet-row" type="button" data-pl-act="new">' + icon('plus') + '<span>新建歌单</span></button>' +
        (list.id === MUSIC_RECENT_ID ? '<button class="music-sheet-row" type="button" data-pl-act="cache">' + icon('download') + '<span>缓存设置</span><em>' + musicCacheLimitText() + '</em></button>' : '') +
        (virtual ? '' : '<button class="music-sheet-row is-danger" type="button" data-pl-act="delete">' + icon('trash') + '<span>删除当前歌单</span></button>') +
      '</div>'
    });
    sheet.body.addEventListener('click', function (event) {
      var action = event.target.closest('[data-pl-act]');
      if (!action) return;
      var kind = action.getAttribute('data-pl-act');
      sheet.close();
      if (kind === 'info') playlistEditInfo(list);
      else if (kind === 'import') musicPackImport();
      else if (kind === 'export') musicPackExport();
      else if (kind === 'new') playlistEditInfo(null);
      else if (kind === 'cache') openCacheLimitSheet();
      else if (kind === 'delete') playlistDelete(list);
    });
  }

  function playlistEditInfo(list, isNew) {
    var target = list || { id: uid(), name: '', intro: '', cover: '', createdAt: Date.now() };
    var editing = !!list;
    var body = document.createElement('div');
    body.className = 'music-info';
    body.innerHTML =
      '<button class="music-info-cover" type="button" data-pl-info-cover>' +
        (target.cover ? '<img src="' + esc(target.cover) + '" alt="">' : icon('image')) +
        '<span>设置封面</span></button>' +
      '<label>歌单名称<input class="music-input" id="plName" type="text" maxlength="20" value="' + esc(target.name || '') + '" placeholder="例如：通勤"></label>' +
      '<label>介绍（可选）<input class="music-input" id="plIntro" type="text" maxlength="60" value="' + esc(target.intro || '') + '" placeholder="一句话描述这个歌单"></label>';
    var footer = document.createElement('div');
    footer.className = 'modal-actions';
    var cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.className = 'button';
    cancel.textContent = '取消';
    var save = document.createElement('button');
    save.type = 'button';
    save.className = 'button primary';
    save.textContent = isNew === false ? '保存' : (editing ? '保存' : '创建');
    footer.appendChild(cancel);
    footer.appendChild(save);
    var modal = createModal({ title: editing ? '编辑歌单' : '新建歌单', body: body, footer: footer });
    cancel.addEventListener('click', function () { modal.close(); });
    body.addEventListener('click', function (event) {
      if (!event.target.closest('[data-pl-info-cover]')) return;
      pickCoverFlow(target, '歌单封面').then(function (prepared) {
        if (!prepared) return;
        target.cover = prepared;
        var cover = body.querySelector('[data-pl-info-cover]');
        if (cover) cover.innerHTML = '<img src="' + esc(prepared) + '" alt=""><span>设置封面</span>';
      });
    });
    save.addEventListener('click', function () {
      var name = String($('#plName', body).value || '').trim().slice(0, 20);
      if (!name) { toast('给歌单起个名字'); return; }
      target.name = name;
      target.intro = String($('#plIntro', body).value || '').trim().slice(0, 60);
      if (editing) {
        persist();
      } else {
        if (musicLists().length >= 12) { toast('最多 12 个歌单'); return; }
        musicLists().push(target);
        musicSettings().listId = target.id;
        musicSettings().currentId = '';
        persist();
      }
      modal.close();
      musicRefresh();
      toast(editing ? '歌单信息已更新' : '已新建歌单');
    });
  }

  async function playlistDelete(list) {
    if (musicLists().length <= 1) { toast('至少保留一个歌单'); return; }
    var count = musicSongs(list.id).length;
    var confirmed = await dialogConfirm({
      title: '删除歌单',
      message: count
        ? '将删除「' + list.name + '」和其中的 ' + count + ' 首歌，本地缓存音频也会一并删除，无法恢复。'
        : '将删除空歌单「' + list.name + '」，无法恢复。',
      confirmText: '删除',
      danger: true
    });
    if (!confirmed) return;
    var songs = musicSongs(list.id);
    for (var i = 0; i < songs.length; i++) {
      if (songs[i].source === 'local' && songs[i].path && Native && typeof Native.deleteMusicFile === 'function') {
        try { await nativeAsync('deleteMusicFile', [songs[i].path]); } catch (error) { }
      }
    }
    var removedIds = songs.map(function (item) { return item.id; });
    state.data.playlist = playlistEntries().filter(function (item) { return removedIds.indexOf(item.id) < 0; });
    state.data.musicLists = musicLists().filter(function (item) { return item.id !== list.id; });
    musicSettings().listId = musicLists()[0].id;
    var rest = musicSongs();
    musicSettings().currentId = rest[0] ? rest[0].id : '';
    musicStop();
    persist();
    musicRefresh();
    toast('已删除歌单');
  }

  function musicEditMeta(entry) {
    openSongInfoSheet(entry);
  }

  function coverLoadImage(src) {
    return new Promise(function (resolve, reject) {
      var image = new Image();
      var timer = setTimeout(function () {
        image.onload = image.onerror = null;
        reject(new Error('timeout'));
      }, 9000);
      image.onload = function () { clearTimeout(timer); resolve(image); };
      image.onerror = function () { clearTimeout(timer); reject(new Error('decode')); };
      image.src = src;
    });
  }

  async function coverPrepare(dataUrl) {
    var image = await coverLoadImage(dataUrl);
    var attempts = [
      { size: 640, quality: 0.86 },
      { size: 560, quality: 0.8 },
      { size: 480, quality: 0.74 }
    ];
    var last = '';
    for (var i = 0; i < attempts.length; i += 1) {
      var limit = attempts[i].size;
      var w = image.naturalWidth || image.width;
      var h = image.naturalHeight || image.height;
      if (!w || !h) break;
      var scale = Math.min(1, limit / Math.max(w, h));
      w = Math.max(1, Math.round(w * scale));
      h = Math.max(1, Math.round(h * scale));
      var canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      var ctx = canvas.getContext('2d');
      if (!ctx) break;
      ctx.drawImage(image, 0, 0, w, h);
      var out = canvas.toDataURL('image/jpeg', attempts[i].quality);
      last = out;
      if (out && out.length <= 700000) return out;
    }
    if (last && last.length <= 1500000) return last;
    throw new Error('cover too large');
  }

  function openCoverPreview(entry, dataUrl, label) {
    return new Promise(function (resolve) {
      var body = document.createElement('div');
      body.className = 'cover-preview';
      body.innerHTML = '<img src="' + esc(dataUrl) + '" alt="">';
      var footer = document.createElement('div');
      footer.className = 'modal-actions';
      var cancel = document.createElement('button');
      cancel.type = 'button';
      cancel.className = 'button';
      cancel.textContent = '取消';
      var apply = document.createElement('button');
      apply.type = 'button';
      apply.className = 'button primary';
      apply.textContent = '使用这张';
      footer.appendChild(cancel);
      footer.appendChild(apply);
      var settled = false;
      var modal = createModal({
        title: label || '封面预览',
        body: body,
        footer: footer,
        onClose: function () { if (!settled) { settled = true; resolve(false); } }
      });
      function finish(value) {
        if (settled) return;
        settled = true;
        resolve(value);
        modal.close();
      }
      cancel.addEventListener('click', function () { finish(false); });
      apply.addEventListener('click', function () { finish(true); });
    });
  }

  async function pickCoverFlow(entry, label) {
    var result;
    try {
      result = await nativeAsync('pickImage', [560, 80], null, 300000);
    } catch (error) {
      toast('选择图片失败');
      return '';
    }
    if (!result || result.ok === false) {
      if (result && result.cancelled) return '';
      toast((result && result.error) || '选择图片失败');
      return '';
    }
    var picked = String(result.dataUrl || result.dataURL || result.url || '');
    if (!picked) {
      toast('图片读取失败，请换一张图');
      return '';
    }
    var prepared = picked;
    try {
      prepared = await coverPrepare(picked);
    } catch (error) {
      prepared = picked;
    }
    try {
      await coverLoadImage(prepared);
    } catch (error) {
      toast('这张图片无法读取，请换一张');
      return '';
    }
    var accepted = await openCoverPreview(entry, prepared, label);
    if (!accepted) return '';
    return prepared;
  }


  async function musicPickLyrics(entry) {
    var result;
    try {
      result = await nativeAsync('pickMusic', ['lyrics'], null, 300000);
    } catch (error) {
      toast('选择歌词文件失败');
      return;
    }
    if (!result || result.ok === false) {
      if (result && result.cancelled) return;
      toast((result && result.error) || '选择歌词文件失败');
      return;
    }
    var text = String(result.text || '').trim();
    if (!text) {
      toast('歌词文件是空的');
      return;
    }
    entry = musicLive(entry);
    if (!entry) { toast('这首歌已不在播放列表里'); return; }
    entry.lyrics = text.slice(0, MUSIC_LYRICS_LIMIT);
    persist();
    musicRefresh();
    toast('歌词已添加');
  }

  function lrcTimeText(ms) {
    var total = Math.max(0, Math.round(Number(ms) / 10) * 10);
    var minutes = Math.floor(total / 60000);
    var seconds = Math.floor((total % 60000) / 1000);
    var centis = Math.floor((total % 1000) / 10);
    return (minutes < 10 ? '0' : '') + minutes + ':' + (seconds < 10 ? '0' : '') + seconds + '.' + (centis < 10 ? '0' : '') + centis;
  }

  var ONLINE_LYRIC_ORDER = ['tx', 'wy', 'kg', 'kw', 'mg'];

  function onlinePickLyricSong(list, title, artist) {
    var titleKey = onlineSongKey(title);
    var artistKey = onlineSongKey(artist);
    var best = null;
    var bestScore = 0;
    (Array.isArray(list) ? list : []).forEach(function (song) {
      var songTitle = onlineSongKey(song.name);
      var songArtist = onlineSongKey(song.singer);
      var score = 0;
      if (songTitle && songTitle === titleKey) score = 3;
      else if (titleKey && songTitle && (songTitle.indexOf(titleKey) >= 0 || titleKey.indexOf(songTitle) >= 0)) score = 2;
      if (score && artistKey && songArtist && (songArtist.indexOf(artistKey) >= 0 || artistKey.indexOf(songArtist) >= 0)) score += 2;
      if (score > bestScore) { bestScore = score; best = song; }
    });
    return bestScore >= 2 ? best : null;
  }

  async function onlineFindLyricBySong(title, artist, platform) {
    var platforms = [];
    var key = ONLINE_LYRIC_ORDER.indexOf(platform) >= 0 ? platform : '';
    if (key) platforms.push(key);
    ONLINE_LYRIC_ORDER.forEach(function (item) { if (platforms.indexOf(item) < 0) platforms.push(item); });
    var queries = [];
    var first = (title + ' ' + (artist || '')).trim();
    if (first) queries.push(first);
    if (title && title !== first) queries.push(title);
    for (var p = 0; p < platforms.length; p += 1) {
      for (var q = 0; q < queries.length; q += 1) {
        var list = [];
        try { list = await onlineSearchPlatform(platforms[p], queries[q], 1); } catch (error) { list = []; }
        var pick = onlinePickLyricSong(list, title, artist);
        if (!pick) continue;
        var text = '';
        try {
          text = await onlinePlatformLyric({ online: { platform: platforms[p], id: pick.id, albumId: pick.albumId || '', lyricUrl: pick.lyricUrl || '' } });
        } catch (error) { text = ''; }
        if (text && String(text).trim()) {
          return { text: String(text), name: pick.name, singer: pick.singer, platform: platforms[p], platformLabel: (onlineSearchAdapter(platforms[p]) || {}).label || platforms[p] };
        }
      }
    }
    return null;
  }


  function lrcShiftTimes(text, delta) {
    return text.split(/\r?\n/).map(function (line) {
      return line.replace(/\[(\d{1,3}):(\d{1,2})(?:[.:](\d{1,3}))?\]/g, function (all, mm, ss, frac) {
        var ms = (Number(mm) * 60 + Number(ss)) * 1000;
        if (frac) ms += Number('0.' + frac.slice(0, 3)) * 1000;
        return '[' + lrcTimeText(Math.max(0, ms + delta)) + ']';
      });
    }).join('\n');
  }

  function openLyricsEditor(entry) {
    openPage({
      title: '编辑歌词',
      body: function () {
        var wrap = document.createElement('div');
        wrap.className = 'lyr-editor';
        wrap.innerHTML =
          '<div class="lyr-editor-player">' +
            '<button class="lyr-editor-play" type="button" data-lyr-play aria-label="播放">' + icon('play') + '</button>' +
            '<div class="lyr-track" data-lyr-track><i data-lyr-fill></i></div>' +
            '<span class="lyr-editor-time" data-lyr-time>00:00</span>' +
          '</div>' +
          '<div class="lyr-editor-tools">' +
            '<button class="button" type="button" data-lyr-insert="line">' + icon('plus') + '<span>整句插入当前时间</span></button>' +
            '<button class="button" type="button" data-lyr-shift="100">整体+0.1s</button>' +
            '<button class="button" type="button" data-lyr-shift="-100">整体-0.1s</button>' +
            '<span class="lyr-editor-seek">' +
              '<button class="button lyr-insert-caret" type="button" data-lyr-insert="caret">逐字插入时间</button>' +
              '<button class="button lyr-seek is-back" type="button" data-lyr-seek="-500" aria-label="后退 0.5 秒">' + icon('chevron') + '</button>' +
              '<button class="button lyr-seek" type="button" data-lyr-seek="500" aria-label="前进 0.5 秒">' + icon('chevron') + '</button>' +
            '</span>' +
          '</div>' +
          '<textarea class="lyr-editor-input" id="lyrEditorInput" maxlength="' + MUSIC_LYRICS_LIMIT + '" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="[00:12.30] 第一句歌词&#10;[00:17.80] 第二句歌词"></textarea>' +
          '<p class="lyr-editor-hint">支持标准 .lrc：时间标签 [分:秒.毫秒]、[分:秒]，一行可写多个时间；[offset:±毫秒] 会整体平移；[ti:]/[ar:] 等元数据会被忽略。播放时按时间轴滚动，不写时间标签则按纯文本显示。</p>' +
          '<div class="lyr-editor-foot">' +
            '<div class="lyr-editor-actions">' +
              '<button class="button" type="button" data-lyr-online>' + icon('search') + '<span>获取联网歌词</span></button>' +
              '<button class="button" type="button" data-lyr-pick>' + icon('lyrics') + '<span>导入歌词</span></button>' +
              '<button class="button" type="button" data-lyr-export>' + icon('share') + '<span>导出歌词</span></button>' +
              '<button class="button danger" type="button" data-lyr-remove>' + icon('trash') + '<span>删除歌词</span></button>' +
            '</div>' +
            '<button class="button primary" type="button" data-lyr-save>保存歌词</button>' +
          '</div>';
        return wrap;
      },
      onReady: function (page) {
        page.body.classList.add('lyr-editor-page');
        var input = page.body.querySelector('#lyrEditorInput');
        input.value = String(entry.lyrics || '');
        var playBtn = page.body.querySelector('[data-lyr-play]');
        var track = page.body.querySelector('[data-lyr-track]');
        var fill = page.body.querySelector('[data-lyr-fill]');
        var timeEl = page.body.querySelector('[data-lyr-time]');
        var lastPlaying = null;
        lyricEditorPauseForOpen();
        if (playBtn) {
          playBtn.addEventListener('click', function () {
            var st = musicStatus();
            if (st && st.trackId === entry.id && st.prepared) {
              if (st.playing) {
                try { Native.musicPause(); } catch (error) { }
                musicState.playing = false;
              } else {
                try { Native.musicResume(); } catch (error) { }
                musicState.playing = true;
                musicState.completed = false;
              }
              musicSyncNotification(true);
              return;
            }
            if (!musicSource(entry) && !entry.online) { toast('这首歌还没有可播放的音频'); return; }
            playEntry(entry);
          });
        }
        if (track) {
          musicBindSeek(track, function (ratio, dragging) {
            var st = musicStatus();
            var dur = (st && st.trackId === entry.id && Number(st.duration)) || Number(entry.duration) || 0;
            if (fill) fill.style.width = (ratio * 100) + '%';
            if (!dragging && dur > 0) musicSeekTo(ratio * dur);
          });
        }
        // 本地秒表：原生状态 400ms 才回来一次，这里按最近一次状态做线性插值，
        // 让时间显示逐厘秒走（00.00→00.99），而不是每次跳 50 厘秒。
        var clock = { pos: 0, at: performance.now(), playing: false, dur: Number(entry.duration) || 0 };
        var clockPos = function () {
          var p = clock.pos + (clock.playing ? (performance.now() - clock.at) : 0);
          return clock.dur > 0 ? Math.min(Math.max(0, p), clock.dur) : Math.max(0, p);
        };
        var timer = setInterval(function () {
          if (!playBtn || !fill || !timeEl) return;
          var st = musicStatus();
          var isCurrent = !!(st && st.trackId === entry.id);
          var playing = !!(isCurrent && st.playing);
          var pos = isCurrent ? Math.max(0, Number(st.position) || 0) : 0;
          var dur = (isCurrent && Number(st.duration)) || Number(entry.duration) || 0;
          if (isCurrent) {
            musicState.position = pos;
            if (Number(st.duration)) musicState.duration = Number(st.duration);
            // 原生位置比本地插值只慢不到 0.4 秒时不回拨，避免数字来回跳
            var predicted = clockPos();
            var keepSmooth = playing && clock.playing && pos < predicted && predicted - pos < 1200;
            if (!keepSmooth) {
              clock.pos = pos;
              clock.at = performance.now();
              clock.playing = playing;
              clock.dur = dur;
            }
          } else {
            clock.playing = false;
          }
          if (playing !== lastPlaying) {
            lastPlaying = playing;
            playBtn.innerHTML = icon(playing ? 'pause' : 'play', 'icon-solid');
            playBtn.setAttribute('aria-label', playing ? '暂停' : '播放');
          }
          if (!track.classList.contains('is-seeking')) {
            fill.style.width = (dur > 0 ? clamp(clockPos() / dur, 0, 1) * 100 : 0) + '%';
            timeEl.textContent = lrcTimeText(clockPos());
          }
          if (isCurrent && st.completed) lyricEditorReplay();
        }, 400);
        var clockTimer = setInterval(function () {
          if (!timeEl) return;
          if (track && track.classList.contains('is-seeking')) return;
          if (!clock.playing) return;
          var nowPos = clockPos();
          timeEl.textContent = lrcTimeText(nowPos);
          if (fill && clock.dur > 0) fill.style.width = (clamp(nowPos / clock.dur, 0, 1) * 100) + '%';
        }, 50);
        lyricEditorPlay = { entryId: entry.id, timer: timer, clockTimer: clockTimer };
        page.body.addEventListener('click', async function (event) {
          var onlineBtn = event.target.closest('[data-lyr-online]');
          if (onlineBtn) {
            if (onlineBtn.disabled) return;
            var onlineHtml = onlineBtn.innerHTML;
            onlineBtn.disabled = true;
            onlineBtn.innerHTML = icon('refresh') + '<span>获取中</span>';
            try {
              var found = await onlineFindLyricBySong(
                String(entry.name || entry.title || ''),
                String(entry.singer || entry.artist || ''),
                String(entry.platform || '')
              );
              if (!found) { toast('没有找到可用的联网歌词'); return; }
              if (input.value.trim() && input.value.trim() !== String(found.text).trim()) {
                var goFetch = await dialogConfirm({ title: '获取联网歌词', message: '将用「' + (found.name || '') + '」的歌词替换编辑框内容，是否继续？', confirmText: '替换歌词' });
                if (!goFetch) return;
              }
              input.value = String(found.text).slice(0, MUSIC_LYRICS_LIMIT);
              input.focus();
              toast('已获取 ' + (found.platformLabel || '平台') + ' 歌词');
            } catch (error) {
              toast('联网歌词获取失败，请稍后再试');
            } finally {
              onlineBtn.innerHTML = onlineHtml;
              onlineBtn.disabled = false;
            }
            return;
          }
          var insertBtn = event.target.closest('[data-lyr-insert]');
          if (insertBtn) {
            var timeText = lrcTimeText(clockPos());
            if (insertBtn.getAttribute('data-lyr-insert') === 'line') {
              var selStart = input.selectionStart || 0;
              var lineStart = input.value.lastIndexOf('\n', Math.max(0, selStart - 1)) + 1;
              var after = input.value.slice(lineStart);
              var leading = after.match(/^(\s*)\[[0-9:.]+\]/);
              if (leading) {
                var tagStart = lineStart + leading[1].length;
                var tagEnd = tagStart + leading[0].length - leading[1].length;
                input.value = input.value.slice(0, tagStart) + '[' + timeText + ']' + input.value.slice(tagEnd);
                var lineCaret = tagStart + timeText.length + 2;
                input.focus();
                input.setSelectionRange(lineCaret, lineCaret);
                toast('已更新这一句的时间');
                return;
              }
              var indent = (after.match(/^\s*/) || [''])[0].length;
              var insertAt = lineStart + indent;
              input.value = input.value.slice(0, insertAt) + '[' + timeText + ']' + input.value.slice(insertAt);
              var lineCaret2 = insertAt + timeText.length + 2;
              input.focus();
              input.setSelectionRange(lineCaret2, lineCaret2);
              toast('已插入整句时间');
              return;
            }
            var caretAt = input.selectionStart || 0;
            var beforeCaret = input.value.slice(0, caretAt);
            var openTag = beforeCaret.lastIndexOf('[');
            var closeTag = beforeCaret.lastIndexOf(']');
            if (openTag > closeTag) {
              var tagClose = input.value.indexOf(']', caretAt);
              if (tagClose >= 0) caretAt = tagClose + 1;
            }
            var caretTag = '[' + timeText + ']';
            input.value = input.value.slice(0, caretAt) + caretTag + input.value.slice(caretAt);
            var caretAfter = caretAt + caretTag.length;
            // 跳到下一个字之后，方便连点逐字打点
            while (caretAfter < input.value.length && input.value.charAt(caretAfter) === ' ') caretAfter += 1;
            if (caretAfter < input.value.length && input.value.charAt(caretAfter) !== '\n' && input.value.charAt(caretAfter) !== '\r') {
              caretAfter += 1;
            }
            input.focus();
            input.setSelectionRange(caretAfter, caretAfter);
            return;
          }
          var seekStep = event.target.closest('[data-lyr-seek]');
          if (seekStep) {
            var stepMs = Number(seekStep.getAttribute('data-lyr-seek')) || 0;
            var stSeek = musicStatus();
            if (!stSeek || stSeek.trackId !== entry.id) { toast('请先播放这首歌再调进度'); return; }
            var curPos = clockPos();
            var durSeek = Number(stSeek.duration) || Number(entry.duration) || 0;
            var nextPos = Math.max(0, curPos + stepMs);
            if (durSeek > 0) nextPos = Math.min(nextPos, Math.max(0, durSeek - 200));
            musicSeekTo(nextPos);
            clock.pos = nextPos;
            clock.at = performance.now();
            clock.dur = durSeek;
            if (fill && durSeek > 0) fill.style.width = (clamp(nextPos / durSeek, 0, 1) * 100) + '%';
            if (timeEl) timeEl.textContent = lrcTimeText(nextPos);
            return;
          }
          var shift = event.target.closest('[data-lyr-shift]');
          if (shift) {
            var delta = Number(shift.getAttribute('data-lyr-shift')) || 0;
            input.value = lrcShiftTimes(input.value, delta);
            toast('全部时间轴已调整 ' + (delta > 0 ? '+' : '') + delta / 1000 + ' 秒');
            return;
          }
          if (event.target.closest('[data-lyr-pick]')) {
            if (String(input.value || '').trim()) {
              var okPick = await dialogConfirm({ title: '导入歌词', message: '导入会覆盖编辑框中的当前歌词内容，是否继续？', confirmText: '继续导入' });
              if (!okPick) return;
            }
            musicPickLyrics(entry).then(function () {
              var live = musicLive(entry);
              if (live) input.value = String(live.lyrics || '');
            });
            return;
          }
          if (event.target.closest('[data-lyr-export]')) {
            var lrc = String(input.value || '').replace(/\r\n/g, '\n').trim();
            if (!lrc) { toast('还没有歌词可以导出'); return; }
            var live0 = musicLive(entry) || entry;
            live0.lyrics = lrc;
            persist();
            var payload = '[ti:' + String(live0.title || '星拾歌词') + ']\n[ar:' + String(live0.artist || '') + ']\n' + lrc;
            var fileName = String(live0.title || '星拾歌词').replace(/[\\/:*?"<>|]/g, '_');
            nativeAsync('exportLyrics', [fileName, payload], null, 30000).then(function (res) {
              if (res && res.ok) {
                toast('已导出到 ' + (res.path || '下载'));
                return;
              }
              var shared = false;
              try { shared = Native.shareText(payload); } catch (e) { shared = false; }
              if (shared) toast('已打开分享，可另存为 .lrc');
              else if (Native.copyText(payload)) toast('歌词已复制');
              else toast('导出失败，请重试');
            }).catch(function () {
              toast('导出失败，请重试');
            });
            return;
          }
          if (event.target.closest('[data-lyr-remove]')) {
            var okRemove = await dialogConfirm({ title: '删除歌词', message: '将删除《' + String((musicLive(entry) || entry).title || '当前歌曲') + '》的全部歌词，无法恢复。', confirmText: '删除', danger: true });
            if (!okRemove) return;
            var live = musicLive(entry) || entry;
            live.lyrics = '';
            persist();
            musicRefresh();
            if (musicLyricView.el) { musicLyricView.key = ''; musicLyricViewUpdate(); }
            closePage();
            toast('已移除歌词');
            return;
          }
          if (event.target.closest('[data-lyr-save]')) {
            var text = String(input.value || '').replace(/\r\n/g, '\n').trim().slice(0, MUSIC_LYRICS_LIMIT);
            // 导入歌词会经原生选择器，期间 WebView 被暂停、恢复后整个播放列表对象被替换，
            // 打开编辑页时捕获的 entry 就成了游离对象，写进去也存不下来。
            var live = entry && entry.id ? musicEntry(entry.id) : entry;
            if (!live) {
              toast('这首歌已不在播放列表里');
              closePage();
              return;
            }
            live.lyrics = text;
            if (!persist()) {
              toast('保存失败，请重试');
              return;
            }
            if (musicView.page && musicCurrent() === live) musicRefresh();
            if (musicLyricView.el) { musicLyricView.key = ''; musicLyricViewUpdate(); }
            toast(text ? '歌词已保存' : '已清空歌词');
            closePage();
          }
        });
      },
      onClose: function () {
        if (lyricEditorPlay && lyricEditorPlay.timer) clearInterval(lyricEditorPlay.timer);
        if (lyricEditorPlay && lyricEditorPlay.clockTimer) clearInterval(lyricEditorPlay.clockTimer);
        lyricEditorPlay = null;
      }
    });
  }

  function musicImportAudioSpec() {
    var settings = state.data.settings;
    var spec = {
      audioFormat: settings.musicTranscode ? (settings.musicFormat || 'mp3') : 'mp3',
      audioSampleRate: Number(settings.musicSampleRate) || 0,
      audioBitDepth: Number(settings.musicBitDepth) || 16,
      audioBitrate: Number(settings.musicBitrate) || (settings.musicTranscode ? 320 : 192),
      audioKeepParams: !!settings.musicKeepParams
    };
    if (!settings.musicTranscode) {
      spec.audioSampleRate = 0;
      spec.audioBitDepth = 16;
      spec.audioBitrate = 192;
      spec.audioKeepParams = false;
    }
    spec.askVideo = true;
    return JSON.stringify(spec);
  }

  function musicVideoChoice(info) {
    return new Promise(function (resolve) {
      var settled = false;
      function finish(value) {
        if (settled) return;
        settled = true;
        resolve(value);
      }
      var footer = document.createDocumentFragment();
      var audio = document.createElement('button');
      audio.type = 'button';
      audio.className = 'button';
      audio.textContent = '音频格式';
      var video = document.createElement('button');
      video.type = 'button';
      video.className = 'button primary';
      video.textContent = '视频格式';
      footer.appendChild(audio);
      footer.appendChild(video);
      var modal = createModal({
        title: '「' + String(info.title || '视频') + '」怎么加入',
        footer: footer,
        onClose: function () { finish('cancel'); }
      });
      audio.addEventListener('click', function () { finish('audio'); modal.close(); });
      video.addEventListener('click', function () { finish('video'); modal.close(); });
    });
  }

  var importOverlayView = null;

  function importProgressHandler(title) {
    return function (detail) {
      if (!importOverlayView || !document.querySelector('.parse-import')) {
        importOverlayView = showImportOverlay(title);
      }
      importOverlayView.detail(detail);
    };
  }

  function resetImportOverlay() {
    importOverlayView = null;
    hideParsingOverlay();
  }

  async function musicImportAudio() {
    if (!playlistRoom()) { playlistFullToast(); return; }
    var result;
    state.musicPickPending = true;
    try {
      result = await nativeAsync('pickMusic', ['audio', musicImportAudioSpec()], null, 600000, importProgressHandler('正在导入音频'));
    } catch (error) {
      toast('选择音频失败');
      return;
    } finally {
      state.musicPickPending = false;
      resetImportOverlay();
    }
    if (!result || result.ok === false) {
      if (result && result.cancelled) return;
      toast((result && result.error) || '选择音频失败');
      return;
    }
    if (result.videoChoice) {
      var mode = await musicVideoChoice(result);
      if (mode === 'cancel') {
        try {
          await nativeAsync('musicVideoCommit', [String(result.token || ''), 'cancel', '{}'], null, 60000);
        } catch (error) {
        }
        return;
      }
      try {
        var commitSpec = JSON.parse(musicImportAudioSpec());
        commitSpec.name = String(result.name || '');
        commitSpec.mime = String(result.mime || '');
        var committed = await nativeAsync('musicVideoCommit', [String(result.token || ''), mode, JSON.stringify(commitSpec)], null, 1800000, importProgressHandler(mode === 'video' ? '正在加入视频' : '正在导入音频'));
        if (!committed || committed.ok === false) {
          toast((committed && committed.error) || '视频处理失败');
          return;
        }
        result = committed;
      } catch (error) {
        toast('视频处理失败');
        return;
      } finally {
        resetImportOverlay();
      }
    }
    var name = String(result.name || '');
    var base = name.replace(/\.[^.]+$/, '');
    var entry = {
      id: uid(),
      listId: musicListCurrent().id,
      title: String(result.title || base || '未命名音频').slice(0, 40),
      artist: String(result.artist || '').slice(0, 30),
      cover: result.video ? String(result.cover || '') : '',
      source: 'local',
      path: String(result.path || ''),
      src: '',
      name: name,
      lyrics: '',
      duration: Math.max(0, Number(result.duration) || 0),
      video: !!result.video,
      coverLocked: !!result.video,
      addedAt: Date.now()
    };
    if (!entry.path) {
      toast('音频缓存失败，请重试');
      return;
    }
    var first = musicSongs().length === 0;
    playlistEntries().push(entry);
    if (first) musicSettings().currentId = entry.id;
    musicDeepAnalyzeEntry(entry);
    persist();
    musicRefresh();
    if (entry.video) {
      toast('视频已添加到播放列表');
      if (first) musicLoad(entry);
      openSongInfoSheet(entry);
      return;
    }
    toast(result.converted ? '视频已转为音频并添加到播放列表' : '已添加到播放列表，并缓存到应用内');
    if (first) musicLoad(entry);
    openSongInfoSheet(entry, function (saved) {
      openLyricsEditor(musicLive(saved) || saved);
    });
  }

  function musicAskUrl() {
    if (!playlistRoom()) { playlistFullToast(); return; }
    var body = document.createElement('div');
    body.className = 'music-form';
    body.innerHTML =
      '<label>播放直链<input class="music-input" id="musicUrlInput" type="url" maxlength="800" placeholder="https://music.com/1.mp3" autocapitalize="off" autocorrect="off" spellcheck="false"></label>' +
      '<label>歌曲名称（可选）<input class="music-input" id="musicUrlTitle" type="text" maxlength="40" placeholder="留空则使用链接里的文件名"></label>';
    var footer = document.createElement('div');
    footer.style.cssText = 'display:flex;gap:8px;width:100%';
    var cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.className = 'button';
    cancel.textContent = '取消';
    var save = document.createElement('button');
    save.type = 'button';
    save.className = 'button primary';
    save.textContent = '添加';
    footer.appendChild(cancel);
    footer.appendChild(save);
    var modal = createModal({
      title: '添加播放直链',
      body: body,
      footer: footer
    });
    cancel.addEventListener('click', function () { modal.close(); });
    save.addEventListener('click', function () {
      var url = String($('#musicUrlInput', body).value || '').trim();
      if (!/^https?:\/\/[^\s]+$/i.test(url)) {
        toast('请输入以 http 或 https 开头的音频地址');
        return;
      }
      var title = String($('#musicUrlTitle', body).value || '').trim().slice(0, 40);
      if (!title) {
        try {
          var path = new URL(url).pathname.split('/').filter(Boolean).pop() || '在线音频';
          title = decodeURIComponent(path).replace(/\.[^.]+$/, '');
        } catch (error) {
          title = '在线音频';
        }
      }
      var first = musicSongs().length === 0;
      var entry = {
        id: uid(),
        listId: musicListCurrent().id,
        title: title.slice(0, 40) || '在线音频',
        artist: '',
        cover: '',
        source: 'url',
        path: '',
        src: url,
        name: title,
        lyrics: '',
        duration: 0,
        addedAt: Date.now()
      };
      playlistEntries().push(entry);
      if (first) musicSettings().currentId = entry.id;
      persist();
      modal.close();
      musicRefresh();
      toast('已添加播放直链');
      if (first) musicLoad(entry);
    });
    setTimeout(function () {
      var input = $('#musicUrlInput', body);
      if (input) input.focus();
    }, 220);
  }

  async function musicDelete(entry) {
    var fromRecent = musicListCurrent().id === MUSIC_RECENT_ID;
    var fromFav = musicListCurrent().id === MUSIC_FAV_ID;
    var confirmed = await dialogConfirm({
      title: fromRecent ? '从最近播放移除' : (fromFav ? '取消收藏' : '删除歌曲'),
      message: fromRecent
        ? '《' + (entry.title || '该歌曲') + '》只会从「最近播放」里移除，原歌单里的文件保留'
        : (fromFav
          ? '《' + (entry.title || '该歌曲') + '》只会从「我的收藏」里移除，歌曲和歌单里的文件保留'
          : '《' + (entry.title || '该歌曲') + '》将被删除播放列表和缓存，无法恢复'),
      confirmText: fromRecent ? '移除' : (fromFav ? '取消收藏' : '删除'),
      danger: !fromRecent && !fromFav
    });
    if (!confirmed) return;
    if (fromRecent) {
      musicRecentForget(entry.id);
      persist();
      musicRefresh();
      toast('已从最近播放移除');
      return;
    }
    if (fromFav) {
      entry.fav = false;
      persist();
      musicRefresh();
      toast('已取消收藏');
      return;
    }
    if (entry.source === 'local' && entry.path && Native && typeof Native.deleteMusicFile === 'function') {
      try { await nativeAsync('deleteMusicFile', [entry.path]); } catch (error) { }
    }
    musicDropCache(entry);
    var wasCurrent = musicSettings().currentId === entry.id;
    state.data.playlist = playlistEntries().filter(function (item) { return item.id !== entry.id; });
    musicRecentForget(entry.id);
    musicRenumberSeq();
    if (wasCurrent) {
      musicStop();
      musicSettings().currentId = playlistEntries()[0] ? playlistEntries()[0].id : '';
    }
    persist();
    musicRefresh();
    toast('已从播放列表删除');
  }

  async function playlistDeleteSelected() {
    var body = musicView.playlist && musicView.playlist.body;
    var fromFav = musicListCurrent().id === MUSIC_FAV_ID;
    var ids = Object.keys(playlistSelect.ids).filter(function (id) { return playlistSelect.ids[id]; });
    if (!ids.length) { toast(fromFav ? '请选择要取消收藏的歌曲' : '请选择要删除的歌曲'); return; }
    ids = ids.filter(function (id) { return !!musicEntry(id); });
    if (!ids.length) {
      playlistSelectReset();
      if (body) playlistSelectSync(body);
      return;
    }
    if (fromFav) {
      var confirmedFav = await dialogConfirm({
        title: '取消收藏',
        message: '将把选中的 ' + ids.length + ' 首歌从「我的收藏」里移除，歌曲本身保留',
        confirmText: '取消收藏',
        danger: false
      });
      if (!confirmedFav) return;
      for (var f = 0; f < ids.length; f++) {
        var favEntry = musicEntry(ids[f]);
        if (favEntry) favEntry.fav = false;
      }
      playlistSelectReset();
      persist();
      musicRefresh();
      toast(ids.length > 1 ? '已取消收藏 ' + ids.length + ' 首歌曲' : '已取消收藏');
      return;
    }
    var single = ids.length === 1 ? musicEntry(ids[0]) : null;
    var confirmed = await dialogConfirm({
      title: '删除歌曲',
      message: single
        ? '《' + (single.title || '该歌曲') + '》将被删除播放列表和缓存，无法恢复'
        : '将删除选中的 ' + ids.length + ' 首歌和缓存，无法恢复',
      confirmText: '删除',
      danger: true
    });
    if (!confirmed) return;
    var currentId = musicSettings().currentId;
    var hitCurrent = ids.indexOf(currentId) >= 0;
    for (var i = 0; i < ids.length; i++) {
      var entry = musicEntry(ids[i]);
      if (!entry) continue;
      if (entry.source === 'local' && entry.path && Native && typeof Native.deleteMusicFile === 'function') {
        try { await nativeAsync('deleteMusicFile', [entry.path]); } catch (error) { }
      }
      musicDropCache(entry);
    }
    var gone = {};
    ids.forEach(function (id) { gone[id] = true; });
    state.data.playlist = playlistEntries().filter(function (item) { return !gone[item.id]; });
    ids.forEach(musicRecentForget);
    musicRenumberSeq();
    if (hitCurrent) {
      musicStop();
      var next = musicSongs(musicListCurrent().id);
      musicSettings().currentId = next[0] ? next[0].id : '';
    }
    playlistSelectReset();
    persist();
    musicRefresh();
    toast(ids.length > 1 ? '已删除 ' + ids.length + ' 首歌曲' : '已从播放列表删除');
  }

  // 多选「下载」：先确保每首都有本地缓存，再把音频 + 同名 .lrc 写进「下载/星拾」
  async function playlistDownloadSelected() {
    var ids = Object.keys(playlistSelect.ids).filter(function (id) { return playlistSelect.ids[id]; });
    if (!ids.length) { toast('请选择要下载的歌曲'); return; }
    var entries = ids.map(musicEntry).filter(Boolean);
    if (!entries.length) return;
    toast('正在准备下载…');
    var cached = [];
    for (var i = 0; i < entries.length; i += 1) {
      var ok = await musicEnsureCached(entries[i]);
      if (ok) cached.push(entries[i]);
    }
    if (!cached.length) {
      toast('这些歌曲都没能缓存，检查一下网络');
      return;
    }
    var items = cached.map(function (entry) {
      return {
        name: onlineClean(entry.title || '未命名音频'),
        artist: onlineClean(entry.artist || ''),
        path: entry.source === 'local' ? String(entry.path || '') : '',
        url: entry.source === 'url' ? String(entry.src || '') : '',
        mime: String(entry.mime || 'audio/mpeg'),
        lyrics: String(entry.lyrics || '')
      };
    });
    var targetName = '下载/星拾';
    toast('正在保存到「' + targetName + '」…');
    var result = null;
    try {
      result = await nativeAsync('exportSongs', ['', JSON.stringify(items)], null, 300000);
    } catch (error) {
      result = null;
    }
    if (!result || !result.ok) {
      toast(result && result.error ? result.error : '保存失败');
      return;
    }
    var failed = result.failed && result.failed.length ? result.failed.length : 0;
    if (failed) toast('已保存 ' + result.saved + ' 首，' + failed + ' 首没能保存');
    else toast('已保存 ' + result.saved + ' 首到「' + targetName + '」');
  }

  function musicRenumberSeq() {    var cursor = {};
    playlistEntries().forEach(function (item) {
      cursor[item.listId] = (cursor[item.listId] || 0) + 1;
      item.seq = cursor[item.listId];
    });
  }

  function musicPinEntry(id) {
    var entry = musicEntry(id);
    if (!entry) return;
    var list = playlistEntries();
    var firstIndex = -1;
    list.forEach(function (item, index) {
      if (firstIndex < 0 && item && item.listId === entry.listId) firstIndex = index;
    });
    var idx = list.indexOf(entry);
    if (idx === firstIndex) {
      var pl0 = musicListById(entry.listId);
      if (pl0 && pl0.sort) { pl0.sort = ''; pl0.sortDir = 1; persist(); musicRefresh(); }
      toast('已经在最前面');
      return;
    }
    if (idx >= 0 && firstIndex >= 0) {
      entry.pinAfterId = list[idx + 1] ? String(list[idx + 1].id || '') : '';
      list.splice(idx, 1);
      if (idx < firstIndex) firstIndex -= 1;
      list.splice(firstIndex, 0, entry);
      musicRenumberSeq();
    }
    var pl = musicListById(entry.listId);
    if (pl) { pl.sort = ''; pl.sortDir = 1; }
    persist();
    musicRefresh();
    if (navigator.vibrate) navigator.vibrate(8);
    toast('已置顶');
  }

  // ---------------- pages ----------------

  function openPage(options) {
    var root = dom.pageRoot;
    root.classList.add('open');
    var bare = !!options.bare;
    var page = document.createElement('div');
    page.className = 'page' + (options.root ? ' is-root' : '') + (bare ? ' is-bare' : '');
    var head = document.createElement('div');
    head.className = 'page-head';
    if (!bare) {
      head.innerHTML = (options.root ? '' : '<button class="back-button" type="button" aria-label="返回">' + icon('arrow') + '</button>') +
        (options.brand
          ? '<div class="page-brand"><img src="icons/app-icon-512.png" alt=""><h2>星拾</h2></div>'
          : '<h2>' + esc(options.title || '') + '</h2>');
    }
    var body = document.createElement('div');
    body.className = 'page-body';
    var content = typeof options.body === 'function' ? options.body() : options.body;
    if (typeof content === 'string') body.innerHTML = content;
    else if (content) body.appendChild(content);
    if (!bare) page.appendChild(head);
    page.appendChild(body);
    root.appendChild(page);
    var entry = { page: page, body: body, root: !!options.root, mergeRoot: !!options.mergeRoot, onBack: options.onBack, onClose: options.onClose };
    state.pages.push(entry);
    syncMiniGlass();
    if (bare) document.body.classList.add('hide-tabbar');
    var back = $('.back-button', head);
    if (back) {
      back.addEventListener('click', function () {
        if (typeof entry.onBack === 'function') entry.onBack();
        else closePage();
      });
    }
    if (typeof options.onReady === 'function') options.onReady(entry);
    syncDesktopLyricPage();
    return entry;
  }

  function closePage() {
    var entry = state.pages.pop();
    syncMiniGlass();
    if (!entry) return;
    entry.page.remove();
    if (!state.pages.length) dom.pageRoot.classList.remove('open');
    if (!state.pages.some(function (item) { return item.page.classList.contains('is-bare'); })) {
      document.body.classList.remove('hide-tabbar');
    }
    if (typeof entry.onClose === 'function') entry.onClose();
    syncDesktopLyricPage();
  }

  function closeAllPages() {
    while (state.pages.length) closePage();
  }

  // 标签页 DOM 缓存：音乐/保存在切走后保留节点，回来直接挂回，避免整页重建。
  var tabPageCache = { music: null, saves: null };

  function cacheableTab(tab) {
    return tab === 'music' || tab === 'saves';
  }

  function stashTabPage(tab) {
    if (!cacheableTab(tab)) {
      closeAllPages();
      return;
    }
    while (state.pages.length > 1) closePage();
    var entry = state.pages[0];
    if (!entry || !entry.root) {
      closeAllPages();
      return;
    }
    state.pages.pop();
    entry.page.remove();
    if (!state.pages.length) dom.pageRoot.classList.remove('open');
    document.body.classList.remove('hide-tabbar');
    tabPageCache[tab] = entry;
    if (tab === 'saves') {
      saveSelectReset();
      disposeSavesGlass();
      document.body.classList.remove('saves-glass-on');
    }
  }

  function restoreTabPage(tab) {
    var entry = tabPageCache[tab];
    if (!entry) return null;
    tabPageCache[tab] = null;
    dom.pageRoot.classList.add('open');
    dom.pageRoot.appendChild(entry.page);
    state.pages.push(entry);
    if (tab === 'saves') {
      saveSelectReset();
      renderSavesPage(entry);
    }
    if (tab === 'music') musicUpdate();
    return entry;
  }

  // ---------------- bottom tabs ----------------

  var TAB_ORDER = ['home', 'saves', 'music', 'material', 'settings'];

  function tabIndex(tab) {
    var index = TAB_ORDER.indexOf(tab);
    return index < 0 ? 0 : index;
  }

  function tabButton(tab) {
    return dom.tabbar ? $('[data-tab="' + tab + '"]', dom.tabbar) : null;
  }

  var MUSIC_PANE_TABS = [
    { tab: 'saves', pane: 'list', alt: '列表', altIcon: 'i-list', name: '保存', icon: 'i-save' },
    { tab: 'material', pane: 'search', alt: '搜索', altIcon: 'i-search', name: '素材', icon: 'i-spark' }
  ];

  function syncMusicTabLabels() {
    if (!dom.tabbar) return;
    var inMusic = state.tab === 'music';
    var pane = state.musicPane || 'player';
    MUSIC_PANE_TABS.forEach(function (item) {
      var button = tabButton(item.tab);
      if (!button) return;
      var label = $('.tab-label', button);
      var use = $('.tab-icon use', button);
      var text = inMusic ? item.alt : item.name;
      var iconId = inMusic ? item.altIcon : item.icon;
      if (label) label.textContent = text;
      if (use) use.setAttribute('href', '#' + iconId);
      button.setAttribute('aria-label', text);
      var active = inMusic ? pane === item.pane : state.tab === item.tab;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    if (inMusic) {
      var musicButton = tabButton('music');
      if (musicButton) {
        var playerActive = pane === 'player';
        musicButton.classList.toggle('is-active', playerActive);
        musicButton.setAttribute('aria-selected', playerActive ? 'true' : 'false');
      }
    }
    var activeButton = null;
    if (inMusic) {
      if (pane === 'list') activeButton = tabButton('saves');
      else if (pane === 'search') activeButton = tabButton('material');
      else activeButton = tabButton('music');
    }
    if (activeButton && dom.tabLiquid && !dom.tabbar.hidden) {
      var navRect = dom.tabbar.getBoundingClientRect();
      var rect = activeButton.getBoundingClientRect();
      dom.tabLiquid.style.left = (rect.left - navRect.left) + 'px';
      dom.tabLiquid.style.width = rect.width + 'px';
    }
  }

  function musicShowPlayer() {
    if (state.tab !== 'music') { switchTab('music', false); return; }
    while (state.pages.length > 1) closePage();
    var top = state.pages[state.pages.length - 1];
    // 播放列表 / 搜索页会把播放页顶掉，这里必须把播放页重新立起来：
    // 否则底栏已经切回「音乐」，画面还停在列表上。
    if (!top || !top.page || !top.page.classList.contains('mp-page')) {
      while (state.pages.length) closePage();
      openMusicPage();
    }
    state.musicPane = 'player';
    syncMusicTabLabels();
  }

  function animateTabPage(page, direction) {
    if (!page || !direction) return;
    // 用 Web Animations 在合成线程做位移/淡入，避免 class 切换触发整页样式重算
    if (typeof page.animate !== 'function') return;
    var dx = direction > 0 ? 28 : -28;
    try {
      page.animate([
        { transform: 'translate3d(' + dx + 'px,0,0)', opacity: 0.55 },
        { transform: 'translate3d(0,0,0)', opacity: 1 }
      ], { duration: 380, easing: 'cubic-bezier(0.2,0.86,0.2,1)' });
    } catch (error) { }
  }

  function setTabActive(tab, animate) {
    if (!dom.tabbar) return;
    var buttons = $$('.tab', dom.tabbar);
    buttons.forEach(function (button) {
      var active = button.getAttribute('data-tab') === tab;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-selected', active ? 'true' : 'false');
      if (active && animate && typeof button.animate === 'function') {
        try {
          button.animate([{ transform: 'scale(0.94)' }, { transform: 'scale(1)' }], { duration: 320, easing: 'cubic-bezier(0.2,0.86,0.2,1)' });
        } catch (error) { }
      }
    });
    var liquid = dom.tabLiquid;
    if (dom.tabbar) dom.tabbar.classList.toggle('is-music', tab === 'music');
    var target = tabButton(tab);
    if (!liquid || !target || dom.tabbar.hidden) return;
    var navRect = dom.tabbar.getBoundingClientRect();
    var rect = target.getBoundingClientRect();
    var left = rect.left - navRect.left;
    var width = rect.width;
    var currentLeft = parseFloat(liquid.style.left);
    var currentWidth = parseFloat(liquid.style.width);
    if (!isFinite(currentLeft) || !isFinite(currentWidth)) {
      liquid.style.left = left + 'px';
      liquid.style.width = width + 'px';
      return;
    }
    if (!animate) {
      liquid.style.left = left + 'px';
      liquid.style.width = width + 'px';
      return;
    }
    if (liquid.getAnimations) liquid.getAnimations().forEach(function (animation) { animation.cancel(); });
    var unionLeft = Math.min(currentLeft, left);
    var unionRight = Math.max(currentLeft + currentWidth, left + width);
    liquid.animate([
      { left: currentLeft + 'px', width: currentWidth + 'px', transform: 'scaleY(1)' },
      { left: unionLeft + 'px', width: (unionRight - unionLeft) + 'px', transform: 'scaleY(0.92)', offset: 0.32 },
      { left: left + 'px', width: width + 'px', transform: 'scaleY(1.03)', offset: 0.82 },
      { left: left + 'px', width: width + 'px', transform: 'scaleY(1)' }
    ], {
      duration: 400,
      easing: 'cubic-bezier(0.2, 0.86, 0.2, 1.04)'
    });
    liquid.style.left = left + 'px';
    liquid.style.width = width + 'px';
    syncMusicTabLabels();
  }

  function syncDesktopLyricPage() {
    var pages = state.pages || [];
    var top = pages.length ? pages[pages.length - 1] : null;
    var visible = state.tab === 'music' && !!top && top.page.classList.contains('mp-page');
    try { if (Native && Native.musicLyricPage) Native.musicLyricPage(visible); } catch (error) { }
    syncMusicTabbar(visible);
    syncMusicTabLabels();
  }

  // 音乐播放页停留 6 秒后把底部标签栏沉到屏幕外，点任意非按钮处再弹回来
  var musicTabbarSunk = false;
  var musicTabbarTimer = 0;

  function musicTabbarAutoHide() {
    return state.data.settings.autoHideTabbar !== false;
  }

  function musicTabbarRise() {
    clearTimeout(musicTabbarTimer);
    musicTabbarTimer = 0;
    if (!musicTabbarSunk) return;
    musicTabbarSunk = false;
    if (dom.tabbar) dom.tabbar.classList.remove('is-sunk');
    document.body.classList.remove('is-tabbar-sunk');
    musicView.lyricKey = '';
    try { musicUpdate(); } catch (error) { }
  }

  function syncMusicTabbar(onPlayer) {
    document.body.classList.toggle('is-player-tabs', !!onPlayer);
    if (!dom.tabbar) return;
    if (!onPlayer || !musicTabbarAutoHide()) {
      musicTabbarRise();
      return;
    }
    if (musicTabbarSunk || musicTabbarTimer) return;
    musicTabbarTimer = setTimeout(function () {
      musicTabbarTimer = 0;
      if (!musicTabbarAutoHide() || !dom.tabbar) return;
      var pages = state.pages || [];
      var top = pages.length ? pages[pages.length - 1] : null;
      if (state.tab !== 'music' || !top || !top.page.classList.contains('mp-page')) return;
      musicTabbarSunk = true;
      dom.tabbar.classList.add('is-sunk');
      document.body.classList.add('is-tabbar-sunk');
      musicView.lyricKey = '';
      try { musicUpdate(); } catch (error) { }
    }, 6000);
  }

  function musicTabbarOnTouch(event) {
    if (!musicTabbarSunk) return;
    var node = event.target;
    if (node && node.closest && node.closest('button, a, input, textarea, select, .tabbar')) return;
    musicTabbarRise();
    syncMusicTabbar(true);
  }

  function musicTabbarAutoHideToggle() {
    var next = !musicTabbarAutoHide();
    state.data.settings.autoHideTabbar = next;
    persist();
    if (next) syncDesktopLyricPage();
    else musicTabbarRise();
    toast(next ? '已开启' : '已关闭');
  }

  document.addEventListener('pointerdown', musicTabbarOnTouch, true);

  function switchTab(tab, animate) {
    if (state.blocked) return;
    if (!featureTabEnabled(tab)) return;
    if (offlineMusicOnly() && tab !== 'music' && tab !== 'settings') return;
    if (materialMergeEnabled() && tab !== 'material') return;
    if (state.tab === tab && (tab === 'home' ? !state.pages.length : state.pages.length)) return;
    if (dom.sheetRoot && typeof dom.sheetRoot.__close === 'function') dom.sheetRoot.__close(true);
    var previous = tabIndex(state.tab);
    var next = tabIndex(tab);
    var direction = next === previous ? 1 : (next > previous ? 1 : -1);
    var leavingTab = state.tab;
    state.tab = tab;
    syncMiniGlass();
    state.musicPane = 'player';
    if (state.data && state.data.meta) {
      state.data.meta.lastTab = tab === 'home' ? '' : tab;
      persistSoon();
    }
    stashTabPage(leavingTab);
    if (dom.app) dom.app.hidden = tab !== 'home';
    setTabActive(tab, animate !== false);
    applyHomeLogo();
    refreshAppBackdrop();
    if (tab === 'home') {
      window.scrollTo(0, 0);
      animateTabPage(dom.homeView, direction);
      syncDesktopLyricPage();
      bbhjEnter();
      return;
    }
    var entry = restoreTabPage(tab);
    if (!entry) {
      if (tab === 'saves') entry = openSavesPage();
      else if (tab === 'music') entry = openMusicPage();
      else if (tab === 'material') entry = openMaterialPage({ fromTab: true });
      else if (tab === 'settings') entry = openSettingsPage({ root: true });
      if (entry && cacheableTab(tab)) tabPageCache[tab] = entry;
    }
    if (entry) animateTabPage(entry.page, direction);
    syncDesktopLyricPage();
    syncMusicTabLabels();
  }

  function updateTabbarVisibility() {
    if (!dom.tabbar) return;
    var hidden = !!state.blocked || materialMergeEnabled();
    dom.tabbar.hidden = hidden;
    document.body.classList.toggle('has-tabbar', !hidden);
    if (!hidden) {
      applyFeatureTabs();
      setTabActive(state.tab || 'home', false);
      syncMusicTabLabels();
    }
  }

  function saveCategoryOf(save) {
    var kind = save && save.kind;
    if (kind === 'video' || kind === 'live' || kind === 'music') return kind;
    return 'image';
  }

  function saveCategoryName(key) {
    var entry = SAVE_CATEGORIES.filter(function (item) { return item.key === key; })[0];
    return entry ? entry.name : '全部';
  }

  function saveCategoryIcon(key) {
    if (key === 'video') return 'video';
    if (key === 'live') return 'live';
    if (key === 'music') return 'music';
    if (key === 'all') return 'grid';
    return 'image';
  }

  function openSavesCategoryPicker(entry) {
    var body = document.createElement('div');
    body.className = 'settings-list';
    var current = state.data.settings.savesCategory || 'all';
    var sheet = null;
    SAVE_CATEGORIES.forEach(function (category) {
      var count = state.data.saves.filter(function (save) {
        return category.key === 'all' || saveCategoryOf(save) === category.key;
      }).length;
      body.appendChild(settingRow(category.name, '', count + ' 个', function () {
        state.data.settings.savesCategory = category.key;
        persist();
        if (sheet) sheet.close();
        renderSavesPage(entry);
      }, current === category.key ? 'check' : saveCategoryIcon(category.key)));
    });
    sheet = openSheet({ title: '分类设置', body: body, className: 'settings-sheet' });
  }

  function saveLayoutOf() {
    var layout = state.data && state.data.settings && state.data.settings.savesLayout;
    return layout === 'glass' ? 'glass' : 'classic';
  }

  function saveLayoutName(key) {
    var entry = SAVE_LAYOUTS.filter(function (item) { return item.key === key; })[0];
    return entry ? entry.name : '传统';
  }

  function openSavesLayoutPicker(entry) {
    var body = document.createElement('div');
    body.className = 'settings-list';
    var current = saveLayoutOf();
    var sheet = null;
    SAVE_LAYOUTS.forEach(function (layout) {
      body.appendChild(settingRow(layout.name, '', '', function () {
        if (saveLayoutOf() !== layout.key) {
          state.data.settings.savesLayout = layout.key;
          persist();
        }
        if (sheet) sheet.close();
        renderSavesPage(entry);
      }, current === layout.key ? 'check' : (layout.key === 'glass' ? 'image' : 'grid')));
    });
    sheet = openSheet({ title: '排版', body: body, className: 'settings-sheet' });
  }

  function renderSavesPage(entry) {
    if (!entry) return;
    var list = $('#savesPageList', entry.page);
    if (!list) return;
    var category = state.data.settings.savesCategory || 'all';
    var layout = saveLayoutOf();
    var glass = layout === 'glass';
    var wrap = list.parentNode && list.parentNode.classList.contains('saves-page') ? list.parentNode : $('#savesGlassStage', entry.page) && $('#savesGlassStage', entry.page).parentNode;
    entry.page.classList.toggle('is-saves-glass', glass);
    document.body.classList.toggle('saves-glass-on', glass);
    if (wrap) wrap.classList.toggle('is-glass', glass);
    var all = state.data.saves.slice().sort(function (a, b) {
      return Number(b.savedAt) - Number(a.savedAt);
    });
    var saves = category === 'all' ? all : all.filter(function (save) {
      return saveCategoryOf(save) === category;
    });
    var label = $('#savesCategoryLabel', entry.page);
    if (label) label.textContent = saveCategoryName(category);
    var count = $('#savesPageCount', entry.page);
    if (count) {
      count.textContent = all.length
        ? '共 ' + saves.length + ' 个' + (category === 'all' ? '作品' : saveCategoryName(category)) + ' · 星拾'
        : '星拾';
    }
    if (!saves.length) {
      if (saveSelect.active) saveSelectReset();
      var emptyBar = $('#savesSelectBar', entry.page);
      if (emptyBar) emptyBar.hidden = true;
      list.innerHTML = emptyState(category === 'all' ? '暂无保存内容' : '当前分类暂无内容', 'save');
      syncSavesGlass(entry, 0);
      return;
    }
    list.innerHTML = saves.map(function (item, index) { return saveItemHtml(item, saveSelect.active, index); }).join('');
    var bar = $('#savesSelectBar', entry.page);
    if (bar) {
      bar.hidden = !saveSelect.active;
      var count = $('#savesSelectCount', bar);
      if (count) count.textContent = '已选 ' + saveSelectCount() + ' 项';
      var toggle = $('#savesSelectAll', bar);
      if (toggle) toggle.textContent = saveSelectCount() === saves.length ? '取消全选' : '全选';
    }
    if (saveSelect.active) {
      Array.prototype.forEach.call(list.querySelectorAll('.save-item'), function (node) {
        node.classList.toggle('is-selected', !!saveSelect.ids[node.getAttribute('data-save-id')]);
      });
    }
    if (glass && wrap) {
      var animKey = layout + '|' + category + '|' + saves.map(function (save) { return save.id; }).join(',');
      var animate = entry.glassAnimKey !== animKey;
      entry.glassAnimKey = animKey;
      wrap.classList.remove('is-entering');
      if (animate) {
        void wrap.offsetWidth;
        wrap.classList.add('is-entering');
      }
    } else if (wrap) {
      wrap.classList.remove('is-entering');
    }
    syncSavesGlass(entry, saves.length);
  }

  function openSavesPage() {
    var wrap = document.createElement('div');
    wrap.className = 'saves-page';
    wrap.innerHTML = '<div class="saves-page-head"><p id="savesPageCount"></p>' +
      '<div class="saves-head-actions">' +
      '<button class="text-button" type="button" id="savesCategoryBtn"><span id="savesCategoryLabel">' + esc(saveCategoryName(state.data.settings.savesCategory || 'all')) + '</span>' + icon('chevron', 'icon-14') + '</button>' +
      '<button class="text-button" type="button" id="savesDirBtn">查看目录' + icon('chevron', 'icon-14') + '</button>' +
      '<button class="text-button" type="button" id="savesLayoutBtn">排版' + icon('chevron', 'icon-14') + '</button>' +
      '</div></div>' +
      '<div class="saves-glass-stage" id="savesGlassStage" hidden><canvas id="savesGlassCanvas" aria-hidden="true"></canvas></div>' +
      '<div class="save-list" id="savesPageList"></div>' +
      '<div class="saves-select-bar" id="savesSelectBar" hidden>' +
      '<button class="text-button" type="button" id="savesSelectExit">退出</button>' +
      '<span class="saves-select-count" id="savesSelectCount">已选 0 项</span>' +
      '<button class="text-button" type="button" id="savesSelectAll">全选</button>' +
      '<button class="saves-select-delete" type="button" id="savesSelectDelete">删除</button>' +
      '</div>';
    var entry = openPage({
      title: '保存',
      root: true,
      body: wrap
    });
    state.savesView = entry;
    saveSelectReset();
    entry.onClose = function () { saveSelectReset(); disposeSavesGlass(); document.body.classList.remove('saves-glass-on'); if (state.savesView === entry) state.savesView = null; };
    renderSavesPage(entry);
    var categoryButton = $('#savesCategoryBtn', wrap);
    if (categoryButton) {
      categoryButton.addEventListener('click', function () {
        openSavesCategoryPicker(entry);
      });
    }
    var dirButton = $('#savesDirBtn', wrap);
    if (dirButton) {
      dirButton.addEventListener('click', function () {
        if (!Native.openDirectory()) toast('未找到保存目录');
      });
    }
    var layoutButton = $('#savesLayoutBtn', wrap);
    if (layoutButton) {
      layoutButton.addEventListener('click', function () {
        openSavesLayoutPicker(entry);
      });
    }
    var bar = $('#savesSelectBar', wrap);
    function savesVisibleList() {
      var category = state.data.settings.savesCategory || 'all';
      return state.data.saves.slice().sort(function (a, b) { return Number(b.savedAt) - Number(a.savedAt); })
        .filter(function (save) { return category === 'all' || saveCategoryOf(save) === category; });
    }
    if (bar) {
      $('#savesSelectExit', bar).addEventListener('click', function () {
        savesExitSelect(entry);
      });
      $('#savesSelectAll', bar).addEventListener('click', function () {
        var all = savesVisibleList();
        var every = all.every(function (save) { return saveSelect.ids[save.id]; });
        saveSelect.ids = {};
        if (!every) all.forEach(function (save) { saveSelect.ids[save.id] = true; });
        renderSavesPage(entry);
      });
      $('#savesSelectDelete', bar).addEventListener('click', function () {
        savesDeleteSelected(entry);
      });
    }
    var pressTimer = null;
    var pressPoint = null;
    function cancelPress() {
      if (pressTimer) { clearTimeout(pressTimer); pressTimer = null; }
      pressPoint = null;
    }
    wrap.addEventListener('pointerdown', function (event) {
      if (saveSelect.active) return;
      if (event.target.closest('button')) return;
      var card = event.target.closest('[data-save-id]');
      if (!card) return;
      pressPoint = { x: event.clientX, y: event.clientY };
      var id = card.getAttribute('data-save-id');
      cancelPress();
      pressTimer = setTimeout(function () {
        pressTimer = null;
        saveSelect.active = true;
        saveSelect.ids = {};
        saveSelect.ids[id] = true;
        if (navigator.vibrate) navigator.vibrate(12);
        renderSavesPage(entry);
      }, 520);
    });
    wrap.addEventListener('pointermove', function (event) {
      if (!pressPoint) return;
      if (Math.abs(event.clientX - pressPoint.x) > 10 || Math.abs(event.clientY - pressPoint.y) > 10) cancelPress();
    });
    wrap.addEventListener('pointerup', cancelPress);
    wrap.addEventListener('pointercancel', cancelPress);
    wrap.addEventListener('contextmenu', function (event) {
      var card = event.target.closest('[data-save-id]');
      if (!card) return;
      event.preventDefault();
      cancelPress();
      if (saveSelect.active) {
        var cid = card.getAttribute('data-save-id');
        if (!saveSelect.ids[cid]) { saveSelect.ids[cid] = true; renderSavesPage(entry); }
        return;
      }
      saveSelect.active = true;
      saveSelect.ids = {};
      saveSelect.ids[card.getAttribute('data-save-id')] = true;
      if (navigator.vibrate) navigator.vibrate(12);
      renderSavesPage(entry);
    });
    wrap.addEventListener('click', function (event) {
      if (saveSelect.active) {
        var card = event.target.closest('[data-save-id]');
        if (card && !event.target.closest('button')) {
          var cardId = card.getAttribute('data-save-id');
          if (saveSelect.ids[cardId]) delete saveSelect.ids[cardId];
          else saveSelect.ids[cardId] = true;
          if (!saveSelectCount()) { saveSelect.active = false; }
          renderSavesPage(entry);
          return;
        }
        if (event.target.closest('button')) return;
      }
      var del = event.target.closest('[data-del]');
      if (del) {
        deleteSave(del.getAttribute('data-del'));
        return;
      }
      var importButton = event.target.closest('[data-import]');
      if (importButton) {
        var importItem = state.data.saves.find(function (save) { return save.id === importButton.getAttribute('data-import'); });
        if (importItem) importSaveToMusic(importItem);
        return;
      }
      var open = event.target.closest('[data-open]');
      if (open) {
        var item = state.data.saves.find(function (save) { return save.id === open.getAttribute('data-open'); });
        if (item) openSaved(item);
        return;
      }
      if (event.target.closest('[data-dir]') && !Native.openDirectory()) toast('未找到保存目录');
    });
    return entry;
  }

  // ---------------- saves page glass layout (WebGL) ----------------

  var savesGlass = null;

  function disposeSavesGlass() {
    if (!savesGlass) return;
    var heap = savesGlass;
    savesGlass = null;
    try { heap.dispose(); } catch (error) { }
  }

  function syncSavesGlass(entry, count) {
    var page = entry && entry.page;
    if (!page) return;
    var stage = $('#savesGlassStage', page);
    var canvas = $('#savesGlassCanvas', page);
    if (saveLayoutOf() !== 'glass' || !stage || !canvas) {
      disposeSavesGlass();
      if (stage) stage.hidden = true;
      return;
    }
    var folders = Math.min(5, Math.max(0, Number(count) || 0));
    stage.hidden = folders === 0;
    if (!folders) {
      disposeSavesGlass();
      return;
    }
    if (!savesGlass || savesGlass.canvas !== canvas) {
      disposeSavesGlass();
      savesGlass = createSavesGlass(canvas, stage, folders);
    }
    savesGlass.count = folders;
    savesGlass.start();
  }

  function glassMat4Perspective(fovy, aspect, near, far) {
    var f = 1 / Math.tan(fovy / 2);
    var nf = 1 / (near - far);
    return [
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) * nf, -1,
      0, 0, 2 * far * near * nf, 0
    ];
  }

  function glassMat4LookAt(eye, center, up) {
    var zx = eye[0] - center[0], zy = eye[1] - center[1], zz = eye[2] - center[2];
    var zl = Math.hypot(zx, zy, zz) || 1;
    zx /= zl; zy /= zl; zz /= zl;
    var xx = up[1] * zz - up[2] * zy, xy = up[2] * zx - up[0] * zz, xz = up[0] * zy - up[1] * zx;
    var xl = Math.hypot(xx, xy, xz) || 1;
    xx /= xl; xy /= xl; xz /= xl;
    var yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    return [
      xx, yx, zx, 0,
      xy, yy, zy, 0,
      xz, yz, zz, 0,
      -(xx * eye[0] + xy * eye[1] + xz * eye[2]),
      -(yx * eye[0] + yy * eye[1] + yz * eye[2]),
      -(zx * eye[0] + zy * eye[1] + zz * eye[2]),
      1
    ];
  }

  function glassFolderGeometry() {
    var kx = 0.30, ky = 0.10, thickness = 0.055;
    var body = { cx: 0, cy: -0.06, w: 0.78, h: 0.56, exp: 4.5, seg: 72 };
    var tab = { cx: -0.42, cy: 0.60, w: 0.34, h: 0.13, exp: 2.6, seg: 48 };

    function bendZ(x, y) { return -kx * x * x - ky * y * y; }

    function boundaryPoint(shape, angle) {
      var c = Math.cos(angle), s = Math.sin(angle), p = 2 / shape.exp;
      return [
        shape.cx + shape.w * (c < 0 ? -1 : 1) * Math.pow(Math.abs(c), p),
        shape.cy + shape.h * (s < 0 ? -1 : 1) * Math.pow(Math.abs(s), p)
      ];
    }

    function pushVertex(part, x, y, zOff, radial, back) {
      var nx = 2 * kx * x, ny = 2 * ky * y;
      var nl = Math.sqrt(nx * nx + ny * ny + 1);
      nx /= nl; ny /= nl;
      var nz = 1 / nl;
      if (back) { nx = -nx; ny = -ny; nz = -nz; }
      part.v.push(x, y, bendZ(x, y) + zOff, nx, ny, nz, radial);
    }

    function sheetPart(shape, zOff, back) {
      var part = { v: [], i: [] };
      var rings = [0, 0.32, 0.60, 0.82, 1];
      var seg = shape.seg;
      var starts = [];
      for (var r = 0; r < rings.length; r++) {
        starts.push(part.v.length / 7);
        if (r === 0) {
          pushVertex(part, shape.cx, shape.cy, zOff, 0, back);
          continue;
        }
        for (var t = 0; t < seg; t++) {
          var pt = boundaryPoint(shape, Math.PI * 2 * t / seg);
          var x = shape.cx + rings[r] * (pt[0] - shape.cx);
          var y = shape.cy + rings[r] * (pt[1] - shape.cy);
          pushVertex(part, x, y, zOff, rings[r], back);
        }
      }
      var center = starts[0];
      for (var t1 = 0; t1 < seg; t1++) {
        part.i.push(center, starts[1] + t1, starts[1] + (t1 + 1) % seg);
      }
      for (var r1 = 1; r1 < rings.length - 1; r1++) {
        for (var t2 = 0; t2 < seg; t2++) {
          var a = starts[r1] + t2, b = starts[r1] + (t2 + 1) % seg;
          var c = starts[r1 + 1] + t2, d = starts[r1 + 1] + (t2 + 1) % seg;
          part.i.push(a, c, b, b, c, d);
        }
      }
      return part;
    }

    function rimPart(shape, zOff) {
      var part = { v: [], i: [] };
      var seg = shape.seg;
      for (var t = 0; t <= seg; t++) {
        var pt = boundaryPoint(shape, Math.PI * 2 * (t % seg) / seg);
        var x = pt[0], y = pt[1];
        var z = bendZ(x, y) + zOff;
        var rx = x - shape.cx, ry = y - shape.cy;
        var rl = Math.hypot(rx, ry) || 1;
        part.v.push(x, y, z, rx / rl, ry / rl, 0, 1);
        part.v.push(x, y, z - thickness, rx / rl, ry / rl, 0, 1);
      }
      for (var t2 = 0; t2 < seg; t2++) {
        var a = t2 * 2, b = a + 1, c = a + 2, d = a + 3;
        part.i.push(a, b, c, c, b, d);
      }
      return part;
    }

    var parts = [
      sheetPart(body, -thickness, true),
      sheetPart(tab, -thickness, true),
      rimPart(body, 0),
      rimPart(tab, 0),
      sheetPart(body, 0, false),
      sheetPart(tab, 0, false)
    ];
    var verts = [];
    var indices = [];
    var base = 0;
    parts.forEach(function (part) {
      var k;
      for (k = 0; k < part.v.length; k++) verts.push(part.v[k]);
      for (k = 0; k < part.i.length; k++) indices.push(part.i[k] + base);
      base += part.v.length / 7;
    });
    return {
      verts: new Float32Array(verts),
      indices: new Uint16Array(indices),
      indexCount: indices.length
    };
  }

  function createSavesGlass(canvas, stage, initialCount) {
    var gl = null;
    try {
      var attrs = { alpha: true, antialias: true, depth: false, stencil: false, premultipliedAlpha: true };
      gl = canvas.getContext('webgl', attrs) || canvas.getContext('experimental-webgl', attrs);
    } catch (error) { gl = null; }

    function makeFallback() {
      stage.classList.add('is-fallback');
      var released = false;
      return {
        canvas: canvas,
        stage: stage,
        count: initialCount,
        fallback: true,
        start: function () { },
        dispose: function () {
          if (released) return;
          released = true;
          stage.classList.remove('is-fallback');
          stage.hidden = true;
        }
      };
    }
    if (!gl) return makeFallback();

    var vertexSource = [
      'attribute vec3 aPos;',
      'attribute vec3 aNormal;',
      'attribute float aRadial;',
      'uniform mat4 uProj;',
      'uniform mat4 uView;',
      'uniform float uTheta;',
      'uniform float uRadius;',
      'uniform float uBob;',
      'uniform float uScale;',
      'varying vec3 vWorldPos;',
      'varying vec3 vWorldNormal;',
      'varying float vRadial;',
      'void main() {',
      '  vec3 p = aPos * uScale;',
      '  vec3 n = aNormal;',
      '  float s = sin(uTheta);',
      '  float c = cos(uTheta);',
      '  vec3 rp = vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c);',
      '  vec3 rn = vec3(n.x * c + n.z * s, n.y, -n.x * s + n.z * c);',
      '  vec3 world = vec3(uRadius * s, uBob, -uRadius + uRadius * c) + rp;',
      '  vWorldPos = world;',
      '  vWorldNormal = rn;',
      '  vRadial = aRadial;',
      '  gl_Position = uProj * uView * vec4(world, 1.0);',
      '}'
    ].join('\n');

    var fragmentSource = [
      'precision mediump float;',
      'varying vec3 vWorldPos;',
      'varying vec3 vWorldNormal;',
      'varying float vRadial;',
      'uniform vec3 uCamPos;',
      'uniform vec3 uTint;',
      'uniform float uOpacity;',
      'uniform float uTime;',
      'vec3 glassEnv(vec2 p) {',
      '  vec3 col = mix(vec3(0.012, 0.016, 0.024), vec3(0.045, 0.062, 0.088), smoothstep(-0.8, 0.9, p.y));',
      '  float band = exp(-pow((p.y - 0.30 + 0.10 * sin(p.x * 2.6 + uTime * 0.25)) * 2.0, 2.0));',
      '  col += vec3(0.16, 0.27, 0.36) * band * 0.75;',
      '  float streak = exp(-pow((p.x * 0.55 + p.y * 0.35 - 0.12) * 4.2, 2.0));',
      '  col += vec3(0.42, 0.56, 0.66) * streak * 0.28;',
      '  vec2 g = fract(p * 26.0) - 0.5;',
      '  col += vec3(0.045, 0.065, 0.085) * smoothstep(0.40, 0.5, 1.0 - length(g) * 1.7);',
      '  return col;',
      '}',
      'void main() {',
      '  vec3 N = normalize(vWorldNormal);',
      '  if (!gl_FrontFacing) N = -N;',
      '  vec3 V = normalize(uCamPos - vWorldPos);',
      '  float ndv = clamp(dot(N, V), 0.0, 1.0);',
      '  float fresnel = pow(1.0 - ndv, 3.0);',
      '  vec3 R = refract(-V, N, 0.68);',
      '  vec2 uv = vRadial * vec2(0.72, 0.52) + R.xy * 0.72 + vec2(R.z * 0.28, 0.0);',
      '  float ca = 0.01;',
      '  vec3 refr = vec3(',
      '    glassEnv(uv + R.xy * ca).r,',
      '    glassEnv(uv).g,',
      '    glassEnv(uv - R.xy * ca).b',
      '  );',
      '  vec3 body = mix(refr, uTint, 0.36);',
      '  float rim = smoothstep(0.78, 0.98, vRadial);',
      '  vec3 L = normalize(vec3(0.35, 0.85, 0.7));',
      '  vec3 H = normalize(V + L);',
      '  float spec = pow(max(dot(N, H), 0.0), 80.0);',
      '  float sheen = pow(max(dot(N, H), 0.0), 10.0) * 0.22;',
      '  vec3 col = body * (0.58 + 0.42 * ndv);',
      '  col += uTint * rim * 0.5;',
      '  col += vec3(0.86, 0.94, 1.0) * (spec * 0.85 + sheen);',
      '  col += vec3(0.72, 0.88, 1.0) * fresnel * 0.32;',
      '  float alpha = mix(0.26, 0.82, clamp(rim * 0.75 + fresnel * 0.7, 0.0, 1.0));',
      '  alpha = clamp(alpha + spec * 0.5, 0.0, 1.0) * uOpacity;',
      '  float dist = length(uCamPos - vWorldPos);',
      '  float fog = smoothstep(2.6, 6.2, dist);',
      '  alpha *= 1.0 - fog * 0.5;',
      '  col = mix(col, vec3(0.02, 0.025, 0.032), fog * 0.45);',
      '  gl_FragColor = vec4(col * alpha, alpha);',
      '}'
    ].join('\n');

    var program = null, vbo = null, ibo = null, indexCount = 0;
    var aPos = -1, aNormal = -1, aRadial = -1;
    var uProj = null, uView = null, uTheta = null, uRadius = null, uBob = null, uScale = null;
    var uCamPos = null, uTint = null, uOpacity = null, uTime = null;

    function compile(type, source) {
      var shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        var log = gl.getShaderInfoLog(shader);
        gl.deleteShader(shader);
        throw new Error('saves glass shader: ' + log);
      }
      return shader;
    }

    try {
      var vs = compile(gl.VERTEX_SHADER, vertexSource);
      var fs = compile(gl.FRAGMENT_SHADER, fragmentSource);
      program = gl.createProgram();
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        throw new Error('saves glass link: ' + gl.getProgramInfoLog(program));
      }
      gl.useProgram(program);
      aPos = gl.getAttribLocation(program, 'aPos');
      aNormal = gl.getAttribLocation(program, 'aNormal');
      aRadial = gl.getAttribLocation(program, 'aRadial');
      uProj = gl.getUniformLocation(program, 'uProj');
      uView = gl.getUniformLocation(program, 'uView');
      uTheta = gl.getUniformLocation(program, 'uTheta');
      uRadius = gl.getUniformLocation(program, 'uRadius');
      uBob = gl.getUniformLocation(program, 'uBob');
      uScale = gl.getUniformLocation(program, 'uScale');
      uCamPos = gl.getUniformLocation(program, 'uCamPos');
      uTint = gl.getUniformLocation(program, 'uTint');
      uOpacity = gl.getUniformLocation(program, 'uOpacity');
      uTime = gl.getUniformLocation(program, 'uTime');

      var geo = glassFolderGeometry();
      indexCount = geo.indexCount;
      vbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.bufferData(gl.ARRAY_BUFFER, geo.verts, gl.STATIC_DRAW);
      ibo = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, geo.indices, gl.STATIC_DRAW);
      var stride = 7 * 4;
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, stride, 0);
      gl.enableVertexAttribArray(aNormal);
      gl.vertexAttribPointer(aNormal, 3, gl.FLOAT, false, stride, 3 * 4);
      gl.enableVertexAttribArray(aRadial);
      gl.vertexAttribPointer(aRadial, 1, gl.FLOAT, false, stride, 6 * 4);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.CULL_FACE);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.clearColor(0, 0, 0, 0);
    } catch (error) {
      try {
        if (vbo) gl.deleteBuffer(vbo);
        if (ibo) gl.deleteBuffer(ibo);
        if (program) gl.deleteProgram(program);
      } catch (ignore) { }
      return makeFallback();
    }

    var eye = [0, 0.72, 3.6];
    var count = initialCount;
    var rot = 0;
    var rotVel = 0;
    var running = false;
    var rafId = 0;
    var disposed = false;
    var lastTime = 0;
    var reducedMotion = false;
    try {
      reducedMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (error) { reducedMotion = false; }

    var dragging = false;
    var dragId = -1;
    var dragStartX = 0;
    var dragStartRot = 0;
    var lastMoveTime = 0;

    function resize() {
      if (disposed) return;
      var rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = Math.max(1, Math.round(rect.width * dpr));
      var h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
    }

    function draw(time) {
      if (disposed || !gl || !program) return;
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);
      var aspect = (canvas.width || 1) / (canvas.height || 1);
      gl.uniformMatrix4fv(uProj, false, new Float32Array(glassMat4Perspective(0.62, aspect, 0.1, 30)));
      gl.uniformMatrix4fv(uView, false, new Float32Array(glassMat4LookAt(eye, [0, -0.12, -0.2], [0, 1, 0])));
      gl.uniform3f(uCamPos, eye[0], eye[1], eye[2]);
      gl.uniform1f(uTime, time);
      gl.uniform1f(uRadius, 2.0);
      gl.uniform1f(uScale, 0.92);
      var spacing = 0.28;
      var n = Math.max(1, count);
      var order = [];
      for (var i = 0; i < n; i++) order.push(i);
      order.sort(function (a, b) {
        return Math.abs(b - (n - 1) / 2) - Math.abs(a - (n - 1) / 2);
      });
      for (var k = 0; k < order.length; k++) {
        var idx = order[k];
        var theta = (idx - (n - 1) / 2) * spacing + rot;
        var bob = reducedMotion ? 0 : Math.sin(time * 0.9 + idx * 0.7) * 0.022;
        gl.uniform1f(uTheta, theta);
        gl.uniform1f(uBob, bob);
        gl.uniform3f(uTint,
          0.72 + 0.08 * Math.cos(idx * 1.7),
          0.84 + 0.06 * Math.sin(idx * 1.3),
          0.95);
        gl.uniform1f(uOpacity, idx === (n - 1) / 2 ? 1.0 : 0.9);
        gl.drawElements(gl.TRIANGLES, indexCount, gl.UNSIGNED_SHORT, 0);
      }
    }

    function frame(now) {
      rafId = 0;
      if (disposed || !running) return;
      if (!canvas.isConnected) { running = false; lastTime = 0; return; }
      if (!lastTime) lastTime = now;
      var dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      if (!dragging) {
        rotVel += (-55 * rot - 10 * rotVel) * dt;
        rot += rotVel * dt;
        if (Math.abs(rot) < 0.0004 && Math.abs(rotVel) < 0.002) { rot = 0; rotVel = 0; }
      }
      draw(now / 1000);
      rafId = window.requestAnimationFrame(frame);
    }

    function start() {
      if (disposed) return;
      resize();
      if (reducedMotion) { draw(0); return; }
      if (running) return;
      if (!canvas.isConnected) return;
      running = true;
      lastTime = 0;
      rafId = window.requestAnimationFrame(frame);
    }

    function stop() {
      running = false;
      lastTime = 0;
      if (rafId) { window.cancelAnimationFrame(rafId); rafId = 0; }
    }

    function onDown(event) {
      if (disposed) return;
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      dragging = true;
      dragId = event.pointerId;
      dragStartX = event.clientX;
      dragStartRot = rot;
      rotVel = 0;
      lastMoveTime = performance.now();
      try { canvas.setPointerCapture(event.pointerId); } catch (error) { }
    }

    function onMove(event) {
      if (!dragging || event.pointerId !== dragId) return;
      var now = performance.now();
      var dt = Math.max(1, now - lastMoveTime);
      var prev = rot;
      rot = Math.max(-0.6, Math.min(0.6, dragStartRot + (event.clientX - dragStartX) * 0.0038));
      rotVel = Math.max(-3.5, Math.min(3.5, (rot - prev) / (dt / 1000)));
      lastMoveTime = now;
      if (reducedMotion) draw(now / 1000);
    }

    function onUp(event) {
      if (!dragging || event.pointerId !== dragId) return;
      dragging = false;
      dragId = -1;
      try { canvas.releasePointerCapture(event.pointerId); } catch (error) { }
    }

    function onVisibility() {
      if (disposed) return;
      if (document.hidden) stop();
      else if (canvas.isConnected) start();
    }

    function onWindowResize() {
      resize();
      if (!running) draw(performance.now() / 1000);
    }

    var resizeObs = null;
    if (typeof ResizeObserver === 'function') {
      resizeObs = new ResizeObserver(function () {
        resize();
        if (!running || reducedMotion) draw(performance.now() / 1000);
      });
      resizeObs.observe(canvas);
    }

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);
    canvas.addEventListener('lostpointercapture', onUp);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('resize', onWindowResize);

    return {
      canvas: canvas,
      stage: stage,
      count: count,
      start: start,
      dispose: function () {
        if (disposed) return;
        disposed = true;
        stop();
        document.removeEventListener('visibilitychange', onVisibility);
        window.removeEventListener('resize', onWindowResize);
        canvas.removeEventListener('pointerdown', onDown);
        canvas.removeEventListener('pointermove', onMove);
        canvas.removeEventListener('pointerup', onUp);
        canvas.removeEventListener('pointercancel', onUp);
        canvas.removeEventListener('lostpointercapture', onUp);
        if (resizeObs) { try { resizeObs.disconnect(); } catch (error) { } resizeObs = null; }
        try {
          if (vbo) gl.deleteBuffer(vbo);
          if (ibo) gl.deleteBuffer(ibo);
          if (program) gl.deleteProgram(program);
        } catch (error) { }
        vbo = null; ibo = null; program = null;
      }
    };
  }

  // ---------------- popular material ----------------

  var MATERIAL_TABS = [
    { key: 'featured', label: '精选' },
    { key: 'default', label: '默认' },
    { key: 'latest', label: '最新' }
  ];

  var MATERIAL_CATEGORIES = [
    { key: 'all', label: '全部' },
    { key: 'live', label: '实况图' },
    { key: 'multi-live', label: '多实况图' },
    { key: 'video', label: '视频' },
    { key: 'image', label: '图片' },
    { key: 'other', label: '其他' }
  ];

  function parseEnabled() {
    return !(state.data && state.data.settings.parseEnabled === false);
  }

  function savesEnabled() {
    return !(state.data && state.data.settings.savesEnabled === false);
  }

  function musicEnabled() {
    return !(state.data && state.data.settings.musicEnabled === false);
  }

  // 断网且音乐功能开着时，不拦「无网络」页，只保留音乐页；音乐关掉则仍走原来的无网络提示页。
  function offlineMusicOnly(env) {
    var source = env || state.env || {};
    if (source.network === undefined) return false;
    return networkGateReason(source) === 'no_network' && musicEnabled();
  }

  function featureTabEnabled(tab) {
    if (tab === 'home') return parseEnabled();
    if (tab === 'saves') return savesEnabled();
    if (tab === 'music') return musicEnabled();
    if (tab === 'material') return materialEnabled();
    return true;
  }

  function firstEnabledTab() {
    var order = ['home', 'saves', 'music', 'material'];
    for (var i = 0; i < order.length; i += 1) {
      if (featureTabEnabled(order[i])) return order[i];
    }
    return 'settings';
  }

  var applyingTabs = false;

  function normalizeFeatureSettings() {
    var settings = state.data && state.data.settings;
    if (!settings) return;
    var parse = settings.parseEnabled !== false;
    if (settings.savesEnabled !== parse) {
      settings.savesEnabled = parse;
      persistSoon();
    }
  }

  function applyFeatureTabs() {
    normalizeFeatureSettings();
    if (applyingTabs) return;
    applyingTabs = true;
    try {
      var gateEnv = state.env || {};
      if (gateEnv.network === false && !musicEnabled()) {
        applyingTabs = false;
        showOfflinePage('no_network');
        return;
      }
      var offlineOnly = offlineMusicOnly();
      var allowed = function (tab) {
        if (!featureTabEnabled(tab)) return false;
        if (offlineOnly) return tab === 'music';
        return true;
      };
      ['home', 'saves', 'music', 'material'].forEach(function (tab) {
        var button = tabButton(tab);
        if (button) button.hidden = !allowed(tab);
      });
      var current = state.tab || 'home';
      if (!allowed(current)) {
        var next = offlineOnly ? 'music' : firstEnabledTab();
        state.tab = '';
        switchTab(next, false);
      } else {
        setTabActive(current, false);
      }
    } finally {
      applyingTabs = false;
    }
  }

  function materialEnabled() {
    return !!(state.data && state.data.settings.materialEnabled);
  }

  function materialMergeEnabled() {
    return !!(materialEnabled() && state.data && state.data.settings.materialMerge);
  }

  function restoreHomeAfterMaterial() {
    if (dom.app) dom.app.hidden = false;
    closeAllPages();
    state.tab = 'home';
    applyHomeLogo();
    updateTabbarVisibility();
    setTabActive('home', false);
    renderProfile();
    refreshAppBackdrop();
    window.scrollTo(0, 0);
  }

  function applyMaterialEntry() {
    var enabled = materialEnabled();
    if (dom.materialEntry) dom.materialEntry.hidden = !enabled;
    var tab = tabButton('material');
    if (tab) tab.hidden = !enabled || offlineMusicOnly();
    if (!enabled && state.tab === 'material') switchTab(offlineMusicOnly() ? 'music' : 'home', false);
    else if (state.tab) setTabActive(state.tab, false);
  }

  function materialColumns() {
    return Number(state.data && state.data.settings.materialColumns) === 2 ? 2 : 1;
  }

  function applyMaterialColumns() {
    var list = document.getElementById('materialList');
    if (!list) return;
    var double = materialColumns() === 2;
    list.classList.toggle('is-double', double);
    var toggle = document.getElementById('materialViewToggle');
    if (toggle) {
      toggle.innerHTML = icon(double ? 'list' : 'grid');
      var label = double ? '切换为单列' : '切换为双列';
      toggle.setAttribute('aria-label', label);
      toggle.setAttribute('title', label);
    }
    if (list.querySelector('.material-card.is-skeleton')) {
      list.innerHTML = materialSkeletonCards();
    }
  }

  function materialValue(object, keys) {
    if (!isObject(object)) return '';
    for (var i = 0; i < keys.length; i += 1) {
      var value = object[keys[i]];
      if (value != null && String(value).trim() !== '') return value;
    }
    return '';
  }

  function scanJsonObjects(text) {
    var output = [];
    var depth = 0;
    var start = -1;
    var inString = false;
    var escaped = false;
    for (var i = 0; i < text.length; i += 1) {
      var ch = text.charAt(i);
      if (inString) {
        if (escaped) escaped = false;
        else if (ch === '\\') escaped = true;
        else if (ch === '"') inString = false;
        continue;
      }
      if (ch === '"') { inString = true; continue; }
      if (ch === '{') {
        if (depth === 0) start = i;
        depth += 1;
      } else if (ch === '}') {
        depth -= 1;
        if (depth === 0 && start >= 0) {
          var chunk = text.slice(start, i + 1);
          var obj = safeJson(chunk, null);
          if (!isObject(obj)) obj = safeJson(chunk.replace(/,\s*([}\]])/g, '$1'), null);
          if (isObject(obj)) output.push(obj);
          start = -1;
        }
        if (depth < 0) depth = 0;
      }
    }
    return output;
  }

  function normalizeMaterial(item, index) {
    if (!isObject(item)) return null;
    var title = String(materialValue(item, ['标题', 'title', '名称', 'name']) || '').trim();
    if (!title) return null;
    var link = String(materialValue(item, ['链接', 'link', 'url', '地址', '地址链接']) || '').trim();
    var preview = String(materialValue(item, ['预览图', 'preview', 'previewUrl', 'cover', '图片', '封面', 'thumbnail']) || '').trim();
    var featuredRaw = String(materialValue(item, ['精选', 'featured', 'isFeatured']) || '').trim().toLowerCase();
    var featured = ['是', '1', 'true', 'yes', 'y'].indexOf(featuredRaw) >= 0;
    var order = Number(materialValue(item, ['顺序', 'order', 'sort', 'index']));
    if (!isFinite(order) || order <= 0) order = index + 1;
    return {
      id: 'material-' + index,
      title: title,
      link: link,
      preview: preview,
      featured: featured,
      order: order,
      index: index,
      type: String(materialValue(item, ['类型', 'type', 'category', '标签', 'tag']) || '').trim(),
      avatar: String(materialValue(item, ['头像', 'avatar', 'avatarUrl', 'avatar_url', '作者头像']) || '').trim(),
      nickname: String(materialValue(item, ['昵称', 'nickname', 'author', '作者', '用户名']) || '').trim(),
      heading: String(materialValue(item, ['主标题', 'mainTitle', 'heading']) || '').trim(),
      subheading: String(materialValue(item, ['副标题', 'subtitle', 'subheading']) || '').trim()
    };
  }

  function parseMaterialText(text) {
    var raw = String(text || '').replace(/^\uFEFF/, '').trim();
    if (!raw) return { items: [], meta: {} };
    var parsed = safeJson(raw, null);
    var root = null;
    var items = [];
    var scanned = null;
    if (Array.isArray(parsed)) {
      items = parsed;
    } else if (isObject(parsed)) {
      root = parsed;
      var wrapped = parsed['素材'] || parsed.material || parsed.items || parsed.list;
      if (Array.isArray(wrapped)) items = wrapped;
      else if (materialValue(parsed, ['标题', 'title', '名称', 'name'])) items = [parsed];
    }
    if (!items.length) {
      scanned = scanJsonObjects(raw);
      items = scanned;
    }
    items = items.map(normalizeMaterial).filter(Boolean);
    if (!scanned) scanned = scanJsonObjects(raw);
    var metaSource = null;
    for (var i = 0; i < scanned.length; i += 1) {
      if (!materialValue(scanned[i], ['标题', 'title', '名称', 'name']) &&
          materialValue(scanned[i], ['主标题', 'mainTitle', 'heading'])) {
        metaSource = scanned[i];
        break;
      }
    }
    var source = isObject(root) && !Array.isArray(root) ? root : (metaSource || {});
    var first = items[0] || {};
    var meta = {
      avatar: String(materialValue(source, ['头像', 'avatar', 'avatarUrl', 'avatar_url']) || materialValue(first, ['头像', 'avatar', 'avatarUrl', 'avatar_url']) || '').trim(),
      heading: String(materialValue(source, ['主标题', 'mainTitle', 'heading']) || materialValue(first, ['主标题', 'mainTitle', 'heading']) || '').trim(),
      subheading: String(materialValue(source, ['副标题', 'subtitle', 'subheading']) || materialValue(first, ['副标题', 'subtitle', 'subheading']) || '').trim()
    };
    return { items: items, meta: meta };
  }

  function materialAvatarHtml(avatar) {
    var img = avatar
      ? '<img src="' + esc(avatar) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">'
      : '';
    return '<span class="material-avatar">' + icon('spark') + img + '</span>';
  }

  function materialSkeletonCard() {
    return '<div class="material-card is-skeleton">' +
      '<div class="material-preview"></div>' +
      '<div class="material-card-body"><div class="material-card-title">' +
      '<span class="skeleton-line title"></span><span class="skeleton-line title short"></span>' +
      '</div></div></div>';
  }

  function materialSkeletonCards() {
    var count = materialColumns() === 2 ? 6 : 3;
    var cards = '';
    for (var i = 0; i < count; i += 1) cards += materialSkeletonCard();
    return cards;
  }

  function materialSkeletonHtml() {
    return '<div class="material-hero is-skeleton" id="materialProfile">' +
      '<span class="material-avatar skeleton-block"></span>' +
      '<div class="material-hero-copy"><span class="skeleton-line material-nickname"></span>' +
      '<span class="skeleton-line material-hero-sub"></span></div></div>' +
      '<div class="material-search">' + icon('link', 'icon-18') +
      '<input id="materialSearch" type="search" placeholder="搜索素材或粘贴链接" autocomplete="off" enterkeyhint="search" aria-label="搜索素材"></div>' +
      '<p class="material-search-status" id="materialSearchStatus" aria-live="polite" hidden></p>' +
      '<div class="material-toolbar">' +
      '<div class="material-categories" id="materialCategories" role="tablist" aria-label="素材分类">' +
      MATERIAL_CATEGORIES.map(function (category) {
        return '<button class="material-category' + (category.key === 'all' ? ' is-active' : '') + '" type="button" role="tab" data-material-category="' + category.key + '" aria-selected="' + (category.key === 'all' ? 'true' : 'false') + '">' + category.label + '</button>';
      }).join('') + '</div>' +
      '<div class="material-sort" id="materialSort">' +
      '<button class="material-sort-button" id="materialSortButton" type="button" aria-haspopup="listbox" aria-expanded="false">' +
      '<span id="materialSortLabel">精选</span>' + icon('chevron', 'icon-14') + '</button>' +
      '<div class="material-sort-menu" id="materialSortMenu" role="listbox" aria-label="排序方式" hidden>' +
      MATERIAL_TABS.map(function (tab) {
        return '<button class="material-sort-option' + (tab.key === 'featured' ? ' is-active' : '') + '" type="button" role="option" data-material-tab="' + tab.key + '" aria-selected="' + (tab.key === 'featured' ? 'true' : 'false') + '">' + tab.label + '</button>';
      }).join('') + '</div></div></div>' +
      '<div class="material-list' + (materialColumns() === 2 ? ' is-double' : '') + '" id="materialList">' +
      materialSkeletonCards() + '</div>';
  }

  function materialCategoryOf(item) {
    var type = String(item && item.type ? item.type : '').toLowerCase();
    if (/多\s*实况|多实况|multi\s*live/.test(type)) return 'multi-live';
    if (/实况|动图|live\s*photo|live/.test(type)) return 'live';
    if (/视频|video/.test(type)) return 'video';
    if (/图片|图集|image|photo|album/.test(type)) return 'image';
    return 'other';
  }

  function materialCategoryLabel(key) {
    for (var i = 0; i < MATERIAL_CATEGORIES.length; i += 1) {
      if (MATERIAL_CATEGORIES[i].key === key) return MATERIAL_CATEGORIES[i].label;
    }
    return '其他';
  }

  function materialFilteredItems() {
    var query = state.material.query.trim().toLowerCase();
    var items = state.material.items.filter(function (item) {
      if (query && item.title.toLowerCase().indexOf(query) < 0 &&
          String(item.link || '').toLowerCase().indexOf(query) < 0) return false;
      if (state.material.category !== 'all' && materialCategoryOf(item) !== state.material.category) return false;
      if (state.material.filter === 'featured' && !item.featured) return false;
      return true;
    });
    items.sort(function (a, b) {
      if (a.order !== b.order) return a.order - b.order;
      return a.index - b.index;
    });
    if (state.material.filter === 'latest' || state.material.filter === 'featured') items.reverse();
    return items;
  }

  function renderMaterialProfile() {
    var profile = document.getElementById('materialProfile');
    if (!profile) return;
    var meta = state.material.meta || {};
    var heading = meta.heading || '待获取';
    profile.className = 'material-hero';
    profile.innerHTML = materialAvatarHtml(meta.avatar) +
      '<div class="material-hero-copy"><p class="material-nickname">' + esc(heading) + '</p></div>';
  }

  function renderMaterialCategories() {
    var categories = document.getElementById('materialCategories');
    if (!categories) return;
    $$('.material-category', categories).forEach(function (button) {
      var active = button.getAttribute('data-material-category') === state.material.category;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-selected', active ? 'true' : 'false');
    });
  }

  function renderMaterialTabs() {
    var button = document.getElementById('materialSortButton');
    var label = document.getElementById('materialSortLabel');
    var menu = document.getElementById('materialSortMenu');
    if (!button || !label || !menu) return;
    var activeLabel = '精选';
    var options = $$('[data-material-tab]', menu);
    options.forEach(function (option) {
      var active = option.getAttribute('data-material-tab') === state.material.filter;
      option.classList.toggle('is-active', active);
      option.setAttribute('aria-selected', active ? 'true' : 'false');
      if (active) activeLabel = option.textContent;
    });
    label.textContent = activeLabel;
    button.setAttribute('aria-expanded', menu.hidden ? 'false' : 'true');
  }

  function materialCardHtml(item) {
    var preview = item.preview
      ? '<img src="' + esc(item.preview) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">'
      : '';
    var typeLabel = item.type || materialCategoryLabel(materialCategoryOf(item));
    var typeTag = '<span class="material-type">' + esc(typeLabel) + '</span>';
    var featured = item.featured ? '<span class="material-featured" aria-label="精选">' + icon('spark') + '</span>' : '';
    return '<button class="material-card" type="button" data-material-link="' + esc(item.link) + '">' +
      '<div class="material-preview"><span class="material-preview-fallback">' + icon('image') + '</span>' + preview + typeTag + featured + '</div>' +
      '<div class="material-card-body"><p class="material-card-title"><span class="material-card-title-text">' + esc(item.title) + '</span></p>' +
      '</div>' +
      '</button>';
  }

  function materialResultCardHtml(item, index) {
    var label = item.kind === 'live' ? '实况图' : item.kind === 'video' ? '视频' : item.kind === 'cover' ? '封面' : '图片';
    var rawPreview = item.kind === 'image' || item.kind === 'cover'
      ? item.url
      : (item.cover || '');
    var preview = rawPreview ? playbackUrl(rawPreview, 'image') : '';
    var image = preview
      ? '<img src="' + esc(preview) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">'
      : '';
    return '<button class="material-card" type="button" data-result-index="' + index + '">' +
      '<div class="material-preview"><span class="material-preview-fallback">' + icon('image') + '</span>' +
      image + '<span class="material-type">' + esc(label) + '</span></div>' +
      '<div class="material-card-body"><p class="material-card-title">' +
      '<span class="material-card-title-text">' + esc(state.currentResult ? state.currentResult.title : '') + '</span></p></div></button>';
  }

  function renderMaterialResults() {
    var list = document.getElementById('materialList');
    if (!list) return;
    applyMaterialColumns();
    var items = state.material.results || [];
    list.innerHTML = items.map(materialResultCardHtml).join('');
  }

  function renderMaterialList() {
    var list = document.getElementById('materialList');
    if (!list) return;
    applyMaterialColumns();
    if (state.material.results && state.material.results.length) {
      renderMaterialResults();
      return;
    }
    if (state.material.loading) return;
    if (state.material.error) {
      list.innerHTML = '<div class="material-empty">' + icon('info', 'icon-24') +
        '<p>' + esc(state.material.error) + '</p>' +
        '<button class="button primary" type="button" id="materialRetry">重新加载</button></div>';
      return;
    }
    var items = materialFilteredItems();
    if (!items.length) {
      var emptyText = '暂无素材';
      if (state.material.query) emptyText = '没有找到相关素材';
      else if (state.material.category !== 'all') emptyText = '暂无' + materialCategoryLabel(state.material.category) + '素材';
      else if (state.material.filter === 'featured') emptyText = '暂无精选素材，试试默认分类';
      list.innerHTML = '<div class="material-empty">' + icon('spark', 'icon-24') +
        '<p>' + esc(emptyText) + '</p></div>';
      return;
    }
    list.innerHTML = items.map(materialCardHtml).join('');
  }

  function renderMaterialAll() {
    renderMaterialProfile();
    renderMaterialCategories();
    renderMaterialTabs();
    renderMaterialList();
  }

  function materialDayKey(timestamp) {
    var date = new Date(Number(timestamp) || Date.now());
    return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
  }

  async function loadMaterial(force) {
    if (!state.materialView) return false;
    var cache = state.data.materialCache || { day: '', items: [], meta: {} };
    var cachedItems = Array.isArray(cache.items) ? cache.items : [];
    var today = materialDayKey();
    if (!force && cachedItems.length) {
      state.material.items = cachedItems;
      state.material.meta = isObject(cache.meta) ? cache.meta : {};
      state.material.loading = false;
      state.material.loaded = true;
      state.material.error = '';
      renderMaterialAll();
      if (cache.day === today) return true;
    }
    if (force) {
      state.material.results = null;
      state.material.error = '';
    }
    state.material.loading = true;
    state.material.loaded = false;
    if (!state.material.items.length) renderMaterialList();
    try {
      var url = REMOTE_BASE + '/material.json?t=' + Date.now();
      var response = await httpRequest('GET', url);
      if (Number(response.status) === 404) throw new Error('素材库暂未上线');
      if (!response.ok) throw new Error('素材加载失败，请检查网络');
      var parsed = parseMaterialText(responseText(response));
      if (!parsed.items.length) throw new Error('素材库暂无内容');
      state.material.items = parsed.items;
      state.material.meta = parsed.meta;
      state.material.loading = false;
      state.material.loaded = true;
      state.data.materialCache = {
        day: today,
        fetchedAt: Date.now(),
        items: parsed.items.slice(0, 200),
        meta: parsed.meta
      };
      persist();
      renderMaterialAll();
      return true;
    } catch (error) {
      state.material.loading = false;
      state.material.loaded = true;
      if (!state.material.items.length) {
        state.material.error = error && error.message ? error.message : '素材加载失败';
      }
      renderMaterialList();
      return false;
    }
  }

  var materialHomeFetchPromise = null;

  async function ensureMaterialForHome() {
    if (state.materialView && state.material.items && state.material.items.length) {
      return state.material.items;
    }
    var cache = state.data.materialCache;
    if (cache && Array.isArray(cache.items) && cache.items.length) return cache.items;
    if (materialHomeFetchPromise) return materialHomeFetchPromise;
    materialHomeFetchPromise = (async function () {
      try {
        var response = await httpRequest('GET', REMOTE_BASE + '/material.json?t=' + Date.now());
        if (!response.ok) return [];
        var parsed = parseMaterialText(responseText(response));
        if (!parsed.items.length) return [];
        state.data.materialCache = {
          day: materialDayKey(),
          fetchedAt: Date.now(),
          items: parsed.items.slice(0, 200),
          meta: parsed.meta
        };
        persist();
        return parsed.items;
      } catch (error) {
        return [];
      } finally {
        materialHomeFetchPromise = null;
      }
    })();
    return materialHomeFetchPromise;
  }

  async function tryHomeMaterialSearch(input) {
    var settings = state.data.settings;
    if (!materialEnabled() || !settings.homeMaterialSearch) return null;
    var text = String(input || '').trim();
    if (!text) return null;
    // A link is a parsing request, not a material-library query.
    if (extractUrl(text)) return null;
    var query = text;
    if (!query) return null;
    showParsingOverlay('正在搜索热门资源', '先查素材库，未找到再解析');
    var items = await Promise.race([
      ensureMaterialForHome(),
      new Promise(function (resolve) { setTimeout(function () { resolve([]); }, 2500); })
    ]);
    var q = query.toLowerCase();
    var matches = items.filter(function (item) {
      var title = String(item.title || '').toLowerCase();
      if (!title) return false;
      return title.indexOf(q) >= 0 || q.indexOf(title) >= 0;
    }).slice(0, 8);
    hideParsingOverlay();
    if (!matches.length) return null;
    toast('热门资源中找到 ' + matches.length + ' 项');
    return query.length <= 24 ? query : matches[0].title;
  }

  function bindMaterialPull(entry) {
    var body = entry.body;
    var view = body.querySelector('.material-view');
    if (!view) return;
    body.style.position = 'relative';
    var indicator = document.createElement('div');
    indicator.className = 'material-pull';
    indicator.innerHTML = '<span class="material-pull-icon">' + icon('refresh') + '</span>' +
      '<span class="material-pull-text">下拉刷新</span>';
    body.insertBefore(indicator, view);
    var iconWrap = indicator.querySelector('.material-pull-icon');
    var label = indicator.querySelector('.material-pull-text');
    var pulling = false;
    var startY = 0;
    var distance = 0;
    var refreshing = false;

    function renderPull(px, animate) {
      view.style.transition = animate ? 'transform 0.42s cubic-bezier(0.2, 0.9, 0.24, 1.12)' : 'none';
      view.style.transform = px > 0 ? 'translateY(' + px + 'px)' : '';
      indicator.style.transform = 'translateY(' + (px - 46) + 'px)';
      indicator.style.opacity = px > 2 ? '1' : '0';
      indicator.classList.toggle('is-visible', px > 2);
      if (!refreshing) {
        var progress = clamp(px / 54, 0, 1);
        iconWrap.style.setProperty('--pull-rotate', Math.round(progress * 220) + 'deg');
        label.textContent = px >= 54 ? '松开刷新' : '下拉刷新';
      }
    }

    function resetPull() {
      renderPull(0, true);
      setTimeout(function () { if (!refreshing) indicator.style.opacity = '0'; }, 430);
    }

    async function refreshByPull() {
      if (refreshing) return;
      refreshing = true;
      indicator.classList.add('is-refreshing');
      label.textContent = '正在刷新';
      renderPull(52, false);
      await loadMaterial(true);
      refreshing = false;
      indicator.classList.remove('is-refreshing');
      resetPull();
    }

    body.addEventListener('touchstart', function (event) {
      if (refreshing || state.material.loading || body.scrollTop > 0) return;
      pulling = true;
      startY = event.touches[0].clientY;
      distance = 0;
    }, { passive: true });

    body.addEventListener('touchmove', function (event) {
      if (!pulling || refreshing) return;
      var dy = event.touches[0].clientY - startY;
      if (dy <= 0 || body.scrollTop > 0) {
        pulling = false;
        resetPull();
        return;
      }
      event.preventDefault();
      distance = Math.min(86, dy * 0.46);
      renderPull(distance, false);
    }, { passive: false });

    body.addEventListener('touchend', function () {
      if (!pulling || refreshing) return;
      pulling = false;
      if (distance >= 54) refreshByPull();
      else resetPull();
    }, { passive: true });

    body.addEventListener('touchcancel', function () {
      if (!pulling) return;
      pulling = false;
      resetPull();
    }, { passive: true });
  }

  function openMaterialPage(options) {
    var settings = options || {};
    var initialQuery = String(settings.query || '').trim();
    state.material = {
      items: [],
      meta: {},
      filter: initialQuery ? 'default' : 'featured',
      category: 'all',
      query: initialQuery,
      results: null,
      loading: true,
      loaded: false,
      error: ''
    };
    var mergeRoot = materialMergeEnabled();
    var entry = openPage({
      title: mergeRoot ? '星拾' : '热门素材',
      root: true,
      mergeRoot: mergeRoot,
      onBack: mergeRoot ? function () { } : null,
      body: function () {
        var wrap = document.createElement('div');
        wrap.className = 'material-view';
        wrap.innerHTML = materialSkeletonHtml();
        return wrap;
      },
      onReady: function (pageEntry) {
        state.materialView = pageEntry;
        var head = pageEntry.page.querySelector('.page-head');
        if (head) {
          var actions = document.createElement('div');
          actions.className = 'material-head-actions';
          head.appendChild(actions);
          if (materialMergeEnabled()) {
            var authBadge = document.createElement('button');
            authBadge.type = 'button';
            authBadge.id = 'materialAuthBadge';
            authBadge.className = 'material-auth-badge is-red';
            authBadge.addEventListener('click', function () {
              handleAuthManage();
            });
            actions.appendChild(authBadge);
            updateMaterialAuthBadge();
          }
          var viewToggle = document.createElement('button');
          viewToggle.type = 'button';
          viewToggle.className = 'material-view-toggle';
          viewToggle.id = 'materialViewToggle';
          viewToggle.addEventListener('click', async function () {
            await refreshAuthStatus();
            state.data.settings.materialColumns = materialColumns() === 2 ? 1 : 2;
            persist();
            applyMaterialColumns();
          });
          actions.appendChild(viewToggle);

          if (materialMergeEnabled()) {            var gear = document.createElement('button');
            gear.type = 'button';
            gear.className = 'material-refresh material-settings';
            gear.id = 'materialSettingsBtn';
            gear.setAttribute('aria-label', '打开设置');
            gear.setAttribute('title', '设置');
            gear.innerHTML = icon('settings');
            gear.addEventListener('click', function () { openSettingsPage(); });
            actions.appendChild(gear);
          }
        }
        var body = pageEntry.body;
        body.addEventListener('click', function (event) {
          var sortButton = event.target.closest('#materialSortButton');
          if (sortButton) {
            var sortMenu = document.getElementById('materialSortMenu');
            if (sortMenu) sortMenu.hidden = !sortMenu.hidden;
            renderMaterialTabs();
            return;
          }
          var category = event.target.closest('[data-material-category]');
          if (category) {
            refreshAuthStatus();
            state.material.category = category.getAttribute('data-material-category');
            state.material.results = null;
            hideMaterialSearchStatus();
            if (state.material.category !== 'all' && state.material.filter === 'featured') {
              state.material.filter = 'default';
            }
            var menuAfterCategory = document.getElementById('materialSortMenu');
            if (menuAfterCategory) menuAfterCategory.hidden = true;
            renderMaterialCategories();
            renderMaterialTabs();
            renderMaterialList();
            return;
          }
          var tab = event.target.closest('[data-material-tab]');
          if (tab) {
            refreshAuthStatus();
            state.material.filter = tab.getAttribute('data-material-tab');
            state.material.results = null;
            hideMaterialSearchStatus();
            var menuAfterTab = document.getElementById('materialSortMenu');
            if (menuAfterTab) menuAfterTab.hidden = true;
            renderMaterialTabs();
            renderMaterialList();
            return;
          }
          if (!event.target.closest('.material-sort')) {
            var menuOutside = document.getElementById('materialSortMenu');
            if (menuOutside && !menuOutside.hidden) {
              menuOutside.hidden = true;
              renderMaterialTabs();
            }
          }
          var retry = event.target.closest('#materialRetry');
          if (retry) { loadMaterial(); return; }
          var resultCard = event.target.closest('[data-result-index]');
          if (resultCard) {
            refreshAuthStatus();
            var resultIndex = Number(resultCard.getAttribute('data-result-index'));
            openContentSheet(state.material.results && state.material.results[resultIndex]);
            return;
          }
          var card = event.target.closest('[data-material-link]');
          if (card) useMaterialLink(card.getAttribute('data-material-link'));
        });
        var search = document.getElementById('materialSearch');
        if (search) {
          var searchAuthTimer = 0;
          var pasteTimer = 0;
          function submitMaterialLink() {
            var linked = extractUrl(search.value);
            if (!linked) return;
            if (materialMergeEnabled()) findMaterialFromSearch();
            else useMaterialLink(linked);
          }
          search.addEventListener('input', function () {
            state.material.query = search.value;
            state.material.results = null;
            hideMaterialSearchStatus();
            renderMaterialList();
            clearTimeout(searchAuthTimer);
            searchAuthTimer = setTimeout(refreshAuthStatus, 220);
          });
          search.addEventListener('paste', function () {
            clearTimeout(pasteTimer);
            pasteTimer = setTimeout(function () {
              if (state.busy || !extractUrl(search.value)) return;
              submitMaterialLink();
            }, 120);
          });
          search.addEventListener('keydown', function (event) {
            if (event.key !== 'Enter') return;
            event.preventDefault();
            clearTimeout(pasteTimer);
            if (materialMergeEnabled()) findMaterialFromSearch();
            else submitMaterialLink();
          });
        }
        if (initialQuery) {
          var initialSearch = document.getElementById('materialSearch');
          if (initialSearch) initialSearch.value = initialQuery;
        }
        renderMaterialCategories();
        renderMaterialTabs();
        applyMaterialColumns();
        bindMaterialPull(pageEntry);
        loadMaterial();
      }
    });
    entry.onClose = function () { state.materialView = null; };
    return entry;
  }

  function enterMergeMaterial() {
    if (!materialMergeEnabled()) return null;
    if (state.materialView && state.materialView.mergeRoot) return state.materialView;
    if (state.materialView) closeAllPages();
    updateTabbarVisibility();
    return openMaterialPage();
  }

  async function useMaterialLink(link) {
    var value = String(link || '').trim();
    if (!value) return;
    if (materialMergeEnabled()) {
      await refreshAuthStatus();
      findMaterialFromInput(value);
      return;
    }
    switchTab('home', false);
    setFieldValue(value);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(function () {
      if (!state.busy) parseCurrent();
    }, 180);
  }

  function setMaterialSearchStatus(text, busy) {
    var status = document.getElementById('materialSearchStatus');
    if (!status) return;
    status.textContent = text || '';
    status.hidden = !text;
    status.classList.toggle('is-busy', !!busy);
  }

  function hideMaterialSearchStatus() {
    setMaterialSearchStatus('', false);
  }

  async function findMaterialFromSearch() {
    if (!materialMergeEnabled()) return;
    await refreshAuthStatus();
    var input = document.getElementById('materialSearch');
    var raw = input ? input.value.trim() : '';
    if (!raw) return;
    var query = raw.toLowerCase();
    var libraryMatches = state.material.items.filter(function (item) {
      return item.title && item.title.toLowerCase().indexOf(query) >= 0;
    });
    if (libraryMatches.length) {
      state.material.query = raw;
      state.material.category = 'all';
      if (state.material.filter === 'featured') state.material.filter = 'default';
      state.material.results = null;
      renderMaterialAll();
      setMaterialSearchStatus('素材库中找到 ' + libraryMatches.length + ' 项，点击卡片查看');
      return;
    }
    findMaterialFromInput(raw);
  }

  async function findMaterialFromInput(raw) {
    if (state.busy) return;
    var input = String(raw || '').trim();
    var url = extractUrl(input);
    if (!url) {
      setMaterialSearchStatus('没有找到相关素材，请粘贴分享链接');
      return;
    }
    state.busy = true;
    showParsingOverlay();
    addLog('parseClicks');
    try {
      var access = await ensureAccess();
      if (!access.ok) {
        setMaterialSearchStatus('授权后可继续寻找素材');
        return;
      }
      var cached = cachedParse(url);
      if (cached) {
        var cachedResult = buildParsedResult(cached.data, url, cached.at);
        state.currentResult = cachedResult;
        state.material.results = cachedResult.items;
        renderMaterialList();
        setMaterialSearchStatus('已找到 ' + cachedResult.items.length + ' 项素材，点击卡片查看');
        addRecord({ input: input, url: url, success: true, title: cachedResult.title, cached: true });
        persist();
        hideParsingOverlay();
        openContentSheet();
        return;
      }
      setMaterialSearchStatus('正在寻找素材…', true);
      var account = await ensureApi();
      if (!account || !account.uid) throw new Error('接口未就绪');
      if (Number(account.points) <= 1) throw new Error('接口点数不足');
      var data = await parseWithApi(url);
      var result = buildParsedResult(data, url);
      if (authIsCount()) state.data.auth.remaining = Math.max(0, countRemaining() - 1);
      var counts = { image: 0, video: 0, live: 0 };
      result.allItems.forEach(function (item) {
        if (item.kind === 'image' || item.kind === 'cover') counts.image += 1;
        else if (item.kind === 'video') counts.video += 1;
        else if (item.kind === 'live') counts.live += 1;
      });
      addLog('success');
      addLog('image', counts.image);
      addLog('video', counts.video);
      addLog('live', counts.live);
      addRecord({ input: input, url: url, success: true, title: result.title });
      rememberParse(url, data);
      renderInfo();
      persist();
      state.currentResult = result;
      state.material.results = result.items;
      renderMaterialList();
      setMaterialSearchStatus('已找到 ' + result.items.length + ' 项素材，点击卡片查看');
      if (access.free) markFreeUsed();
      if (access.ad) consumeAdRewardChance();
      hideParsingOverlay();
      openContentSheet();
    } catch (error) {
      addLog('fail');
      addRecord({ input: input, url: url, success: false, title: String(error.message || '寻找素材失败') });
      if (state.data.api) state.data.api.lastError = String(error.message || error);
      renderService();
      setMaterialSearchStatus('没有找到相关素材，请检查链接后重试');
    } finally {
      state.busy = false;
      hideParsingOverlay();
      var status = document.getElementById('materialSearchStatus');
      if (status) status.classList.remove('is-busy');
    }
  }

  // ---------------- settings ----------------

  function settingRow(title, desc, value, onClick, iconName) {
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'setting-row ui-row';
    button.innerHTML = '<span class="entry-icon' + (iconName ? '' : ' is-placeholder') + '" aria-hidden="true">' +
      (iconName ? icon(iconName) : '') + '</span>' +
      '<span class="setting-copy"><strong>' + esc(title) + '</strong>' +
      (desc ? '<small>' + esc(desc) + '</small>' : '') + '</span>' +
      (value ? '<span class="setting-value">' + esc(value) + '</span>' : '') +
      icon('chevron', 'icon-16 muted');
    button.addEventListener('click', onClick);
    return button;
  }

  function switchRow(title, desc, checked, onChange, nested, iconName) {
    var row = document.createElement('div');
    row.className = 'setting-switch-row ui-row' + (nested ? ' nested' : '');
    row.innerHTML = '<span class="entry-icon' + (iconName ? '' : ' is-placeholder') + '" aria-hidden="true">' +
      (iconName ? icon(iconName) : '') + '</span>' +
      '<div class="setting-copy"><strong>' + esc(title) + '</strong>' +
      (desc ? '<small>' + esc(desc) + '</small>' : '') + '</div>';
    var control = document.createElement('button');
    control.type = 'button';
    control.className = 'switch';
    control.setAttribute('role', 'switch');
    control.setAttribute('aria-checked', checked ? 'true' : 'false');
    control.innerHTML = '<span class="knob"></span>';
    var busy = false;
    control.addEventListener('click', async function () {
      if (busy) return;
      busy = true;
      var next = control.getAttribute('aria-checked') !== 'true';
      control.setAttribute('aria-checked', next ? 'true' : 'false');
      control.classList.add('switching');
      setTimeout(function () { control.classList.remove('switching'); }, 280);
      haptic();
      try {
        var result = await onChange(next);
        if (result === false) control.setAttribute('aria-checked', next ? 'false' : 'true');
      } catch (error) {
        control.setAttribute('aria-checked', next ? 'false' : 'true');
        toast(error.message || '设置失败');
      }
      busy = false;
    });
    row.appendChild(control);
    return row;
  }

  function saveSettings() {
    persist();
    applyFloatingConfig();
    renderAlerts();
  }

  function applyFloatingConfig() {
    if (!Native || !Native.setFloating) return;
    var config = {
      directParse: !!state.data.settings.floatingDirect,
      autoSave: !!state.data.settings.floatingAutosave,
      showTitle: !!state.data.settings.floatingTitle,
      showLink: !!state.data.settings.floatingLink,
      tapClose: !!state.data.settings.floatingTapClose
    };
    try {
      var result = nativeParse(Native.setFloating('config', !!state.data.settings.overlay, JSON.stringify(config)));
      if (result && result.needOverlay) state.desiredOverlay = true;
    } catch (error) { }
  }

  function enableFloating(enabled, silent) {
    if (enabled && Native && Native.hasOverlayAccess && !Native.hasOverlayAccess()) {
      state.desiredOverlay = true;
      state.pendingOverlay = true;
      Native.requestOverlayAccess();
      if (!silent) toast('请在系统设置中允许悬浮窗');
      return false;
    }
    var config = {
      directParse: !!state.data.settings.floatingDirect,
      autoSave: !!state.data.settings.floatingAutosave,
      showTitle: !!state.data.settings.floatingTitle,
      showLink: !!state.data.settings.floatingLink,
      tapClose: !!state.data.settings.floatingTapClose
    };
    try {
      var result = nativeParse(Native.setFloating('main', enabled, JSON.stringify(config)));
      if (!result || !result.ok) {
        if (result && result.needOverlay) {
          state.desiredOverlay = true;
          state.pendingOverlay = true;
          Native.requestOverlayAccess();
        }
        return false;
      }
      state.data.settings.overlay = enabled;
      persist();
      if (!silent) toast(enabled ? '悬浮窗已开启' : '悬浮窗已关闭');
      return true;
    } catch (error) {
      toast('悬浮窗设置失败');
      return false;
    }
  }

  function protocolLabel(key) {
    var found = LIVE_PROTOCOLS.filter(function (entry) { return entry.key === key; })[0];
    return found ? found.name : '自动识别';
  }

  function brandProtocol() {
    var env = state.env || {};
    var brand = String((env.manufacturer || '') + ' ' + (env.model || '')).toLowerCase();
    if (brand.indexOf('oppo') >= 0 || brand.indexOf('realme') >= 0 || brand.indexOf('oneplus') >= 0) return 'oppo';
    if (brand.indexOf('xiaomi') >= 0 || brand.indexOf('redmi') >= 0 || brand.indexOf('poco') >= 0) return 'xiaomi';
    if (brand.indexOf('samsung') >= 0) return 'samsung';
    if (brand.indexOf('vivo') >= 0 || brand.indexOf('iqoo') >= 0) return 'vivo';
    if (brand.indexOf('huawei') >= 0 || brand.indexOf('honor') >= 0) return 'huawei';
    return 'google';
  }

  function isXiaomiDevice() {
    var env = state.env || {};
    var brand = String((env.manufacturer || '') + ' ' + (env.model || '')).toLowerCase();
    return /xiaomi|redmi|poco/.test(brand);
  }

  function applyManufacturerDefaults() {
    if (!state.data || !state.data.settings || state.data.settings.liveSaveTouched) return;
    var desired = isXiaomiDevice();
    if (state.data.settings.liveSave !== desired) {
      state.data.settings.liveSave = desired;
      persist();
    }
  }

  function renderAlerts() {
    if (!dom.alertStack) return;
    document.body.classList.toggle('has-auth-alert', !authActive());
    var candidates = [];
    if (!authActive()) {
      candidates.push({
        key: 'auth',
        tone: 'danger',
        icon: 'i-shield',
        text: '软件免费，需进群授权；未授权每周可试用 ' + FREE_WEEK_LIMIT + ' 次，本周剩余 ' + freeRemainingCount() + ' 次。' +
          (adRewardChances() > 0 ? '观看广告剩余解析次数 ' + adRewardChances() + ' 次。' : '')
      });
    }
    var current = state.currentResult;
    var items = current ? (current.allItems || current.items || []) : [];
    if (items.length > 9) {
      candidates.push({
        key: 'many:' + String(current.at || current.url || items.length),
        tone: 'warning',
        icon: 'i-info',
        text: '解析结果较多，可能无法完整显示。'
      });
    }
    if (!isXiaomiDevice() && !state.data.settings.liveSave) {
      candidates.push({
        key: 'device',
        tone: 'warning',
        icon: 'i-info',
        text: '本机无法直接保存动图，可下载「剪映」手动转为 live 图。'
      });
    }
    var activeKeys = candidates.map(function (item) { return item.key; });
    Object.keys(state.dismissedAlerts).forEach(function (key) {
      if (activeKeys.indexOf(key) < 0) delete state.dismissedAlerts[key];
    });
    var list = candidates.filter(function (item) { return !state.dismissedAlerts[item.key]; });
    if (!list.length) {
      dom.alertStack.innerHTML = '';
      return;
    }
    dom.alertStack.innerHTML = list.map(function (item) {
      return '<div class="alert alert-' + item.tone + '" data-alert-key="' + esc(item.key) + '">' +
        '<svg class="icon icon-16"><use href="#' + item.icon + '"></use></svg>' +
        '<span class="alert-text">' + esc(item.text) +
          (item.key === 'device' ? ' <button class="alert-link" type="button" data-live-guide>查看转动图方案</button>' : '') +
        '</span>' +
        '<button class="alert-close" type="button" data-alert-close="' + esc(item.key) + '" aria-label="关闭提示">' +
        '<svg class="icon icon-16"><use href="#i-close"></use></svg></button></div>';
    }).join('');
  }


  function openLiveProtocolPicker() {
    var body = document.createElement('div');
    var group = document.createElement('div');
    group.className = 'settings-group';
    group.style.marginTop = '8px';
    var selected = state.data.settings.liveProtocol || 'auto';
    var sheet = null;
    LIVE_PROTOCOLS.forEach(function (entry) {
      var current = entry.key === selected;
      group.appendChild(settingRow(entry.name, entry.desc, current ? '使用中' : '', function () {
        state.data.settings.liveProtocol = entry.key;
        saveSettings();
        if (sheet) sheet.close();
        if (typeof state.refreshSettings === 'function') state.refreshSettings();
        toast(entry.key === 'auto' ? '已切换为自动识别（' + protocolLabel(brandProtocol()) + '）' : '已切换为 ' + entry.name);
      }, current ? 'check' : 'image'));
    });
    body.appendChild(group);
    sheet = openSheet({ title: '实况保存协议', body: body });
    return sheet;
  }

  function openResultLayoutPicker() {
    var body = document.createElement('div');
    var group = document.createElement('div');
    group.className = 'settings-group';
    group.style.marginTop = '8px';
    var current = Number(state.data.settings.resultColumns) === 1 ? 1 : 2;
    var sheet = null;
    [{ value: 2, name: '双列展示', desc: '' }, { value: 1, name: '单列展示', desc: '' }].forEach(function (entry) {
      var active = entry.value === current;
      group.appendChild(settingRow(entry.name, entry.desc, active ? '使用中' : '', function () {
        state.data.settings.resultColumns = entry.value;
        saveSettings();
        if (state.currentResult) renderResult(state.currentResult);
        if (sheet) sheet.close();
        if (typeof state.refreshSettings === 'function') state.refreshSettings();
      }, active ? 'check' : 'grid'));
    });
    body.appendChild(group);
    sheet = openSheet({ title: '解析结果排版', body: body });
    return sheet;
  }


  function openFloatingSettings() {
    var body = document.createElement('div');
    function subSwitch(title, desc, value, onChange, iconName) {
      return switchRow(title, desc, !!value, function (next) {
        onChange(next);
        saveSettings();
        if (state.refreshSettings) state.refreshSettings();
        return true;
      }, true, iconName);
    }
    function renderSub() {
      body.innerHTML = '';
      var group = document.createElement('div');
      group.className = 'settings-group settings-list';
      group.style.marginTop = '8px';
      group.appendChild(subSwitch('粘贴后直接解析', '', state.data.settings.floatingDirect, function (next) {
        state.data.settings.floatingDirect = next;
      }, 'link'));
      group.appendChild(subSwitch('解析后直接保存', '', state.data.settings.floatingAutosave, function (next) {
        state.data.settings.floatingAutosave = next;
      }, 'download'));
      group.appendChild(subSwitch('标题展示', '', state.data.settings.floatingTitle, function (next) {
        state.data.settings.floatingTitle = next;
      }, 'list'));
      group.appendChild(subSwitch('直联展示', '', state.data.settings.floatingLink, function (next) {
        state.data.settings.floatingLink = next;
      }, 'external'));
      group.appendChild(subSwitch('点击旁白关闭悬浮窗', '', state.data.settings.floatingTapClose, function (next) {
        state.data.settings.floatingTapClose = next;
      }, 'close'));
      body.appendChild(group);
    }
    renderSub();
    return openSheet({
      title: '悬浮窗功能设置',
      body: body,
      className: 'settings-sheet',
      full: true
    });
  }

  function musicFormatLabel() {
    var key = state.data.settings.musicFormat || 'mp3';
    var hit = MUSIC_FORMATS.filter(function (entry) { return entry.key === key; })[0];
    return hit ? hit.name : 'MP3';
  }

  function musicSampleRateLabel() {
    if (state.data.settings.musicKeepParams) return '保持原始';
    var rate = Number(state.data.settings.musicSampleRate) || 0;
    return rate > 0 ? rate + ' Hz' : '保持原始';
  }

  function musicBitDepthLabel() {
    if ((state.data.settings.musicFormat || 'mp3') !== 'wav') return '16 位';
    if (state.data.settings.musicKeepParams) return '保持原始';
    return (Number(state.data.settings.musicBitDepth) === 24 ? 24 : 16) + ' 位';
  }

  function musicBitrateLabel() {
    if (state.data.settings.musicKeepParams) return '自动';
    return (Number(state.data.settings.musicBitrate) || 320) + ' kbps';
  }

  function openMusicPicker(title, entries, current, apply, onDone) {
    var body = document.createElement('div');
    var group = document.createElement('div');
    group.className = 'settings-group';
    group.style.marginTop = '8px';
    var sheet = null;
    entries.forEach(function (entry) {
      var active = String(entry.value) === String(current);
      group.appendChild(settingRow(entry.name, entry.desc, active ? '使用中' : '', function () {
        apply(entry.value);
        saveSettings();
        if (sheet) sheet.close();
        if (typeof state.refreshSettings === 'function') state.refreshSettings();
        if (typeof onDone === 'function') onDone();
      }, active ? 'check' : (entry.icon || 'music')));
    });
    body.appendChild(group);
    sheet = openSheet({ title: title, body: body });
    return sheet;
  }

  function openMusicFormatPicker(onDone) {
    openMusicPicker('音频转码格式', MUSIC_FORMATS.map(function (entry) {
      return { value: entry.key, name: entry.name, desc: entry.desc };
    }), state.data.settings.musicFormat || 'mp3', function (value) {
      state.data.settings.musicFormat = value;
    }, onDone);
  }

  function openMusicSampleRatePicker(onDone) {
    openMusicPicker('音频采样率', MUSIC_SAMPLE_RATES.map(function (entry) {
      return { value: entry.value, name: entry.name, desc: entry.desc, icon: 'settings' };
    }), Number(state.data.settings.musicSampleRate) || 0, function (value) {
      state.data.settings.musicSampleRate = Number(value) || 0;
    }, onDone);
  }

  function openMusicBitDepthPicker(onDone) {
    var wav = (state.data.settings.musicFormat || 'mp3') === 'wav';
    var entries = wav ? MUSIC_BIT_DEPTHS.map(function (entry) {
      return { value: entry.value, name: entry.name, desc: entry.desc, icon: 'settings' };
    }) : [{
      value: 16,
      name: '16 位',
      desc: 'MP3 / M4A 为有损格式，固定 16 位；需要 24 位请选择 WAV',
      icon: 'settings'
    }];
    openMusicPicker('背景音乐位深', entries,
      Number(state.data.settings.musicBitDepth) === 24 ? 24 : 16, function (value) {
        state.data.settings.musicBitDepth = Number(value) === 24 ? 24 : 16;
      }, onDone);
  }

  function openMusicBitratePicker(onDone) {
    openMusicPicker('背景音乐码率', MUSIC_BITRATES.map(function (entry) {
      return { value: entry.value, name: entry.name, desc: entry.desc, icon: 'settings' };
    }), Number(state.data.settings.musicBitrate) || 320, function (value) {
      state.data.settings.musicBitrate = Number(value) || 320;
    }, onDone);
  }

  function openParseSettings() {
    var body = document.createElement('div');
    body.className = 'parse-settings-page';
    function render() {
      body.innerHTML = '';
      var liveWarn = null;
      var group = document.createElement('div');
      group.className = 'settings-group settings-list';
      group.style.marginTop = '16px';
      group.appendChild(switchRow('悬浮窗功能', '', !!state.data.settings.overlay, async function (next) {
        if (next) {
          if (!Native.hasOverlayAccess()) {
            var go = await dialogConfirm({
              title: '悬浮窗权限',
              message: '悬浮窗需要在系统设置中允许“显示在其他应用上层”。是否前往授权？',
              confirmText: '去授权',
              cancelText: '稍后'
            });
            if (!go) return false;
            state.pendingOverlay = true;
            Native.requestOverlayAccess();
            toast('授权后返回应用即可开启');
            return false;
          }
          var ok = enableFloating(true, false);
          render();
          return ok;
        }
        var off = enableFloating(false, false);
        render();
        return off;
      }, false, 'spark'));
      if (state.data.settings.overlay) {
        group.appendChild(settingRow('悬浮窗功能设置', '', '', openFloatingSettings, 'settings'));
      }
      group.appendChild(switchRow('保存动图功能', '', !!state.data.settings.liveSave, function (next) {
        state.data.settings.liveSave = next;
        state.data.settings.liveSaveTouched = true;
        saveSettings();
        render();
        return true;
      }, false, 'image'));
      if (!isXiaomiDevice()) {
        liveWarn = document.createElement('div');
        liveWarn.className = 'alert alert-warning settings-alert';
        liveWarn.setAttribute('role', 'note');
        liveWarn.innerHTML = '<span class="alert-icon">' + icon('info') + '</span>' +
          '<p class="alert-text">本机无法直接保存动图，可下载「剪映」手动转为 live 图。' +
          ' <button class="alert-link" type="button" data-live-guide>查看转动图方案</button></p>';
      }
      if (state.data.settings.liveSave) {
        group.appendChild(settingRow('实况保存协议', '', '', openLiveProtocolPicker, 'live'));
      }
      group.appendChild(switchRow('解析背景音乐', '', !!state.data.settings.parseMusic, function (next) {
        state.data.settings.parseMusic = next;
        saveSettings();
        if (state.currentResult) renderResult(state.currentResult);
        render();
        return true;
      }, false, 'music'));
      group.appendChild(settingRow('解析结果排版', '', Number(state.data.settings.resultColumns) === 1 ? '单列' : '双列', openResultLayoutPicker, 'grid'));
      group.appendChild(switchRow('复制直联功能', '', !!state.data.settings.copyLink, function (next) {
        state.data.settings.copyLink = next;
        saveSettings();
        if (state.currentResult) renderResult(state.currentResult);
        return true;
      }, false, 'link'));
      group.appendChild(switchRow('粘贴后直接解析', '', !!state.data.settings.directParse, function (next) {
        state.data.settings.directParse = next;
        saveSettings();
        renderParseButton();
        return true;
      }, false, 'arrow'));
      group.appendChild(switchRow('惰性加载', '', state.data.settings.lazyLoad !== false, async function (next) {
        if (!next) {
          var confirmed = await dialogConfirm({
            title: '关闭惰性加载',
            message: '关闭后每次解析都会重新请求，将消耗大量内存和流量。是否继续关闭？',
            confirmText: '继续关闭',
            cancelText: '保持开启'
          });
          if (!confirmed) return false;
        }
        state.data.settings.lazyLoad = next;
        saveSettings();
        return true;
      }, false, 'clock'));
      body.appendChild(group);
      if (liveWarn) body.appendChild(liveWarn);
    }
    render();
    var page = openPage({
      title: '解析设置',
      body: body,
      onClose: function () {
        if (state.refreshSettings === refresh) state.refreshSettings = null;
      }
    });
    function refresh() {
      if (page && page.page && page.page.parentNode) render();
    }
    state.refreshSettings = refresh;
    return page;
  }

  async function resumeUninstallPrompts() {
    setTimeout(async function () {
      try { await checkUpdate(); } catch (error) { }
      try { await maybeShowAd(true); } catch (error) { }
    }, 260);
  }

  function openUninstallPage() {
    var body = document.createElement('div');
    body.className = 'uninstall-page';
    body.innerHTML = '<div class="uninstall-mark"><img src="icons/app-icon-512.png" alt=""></div>' +
      '<h3 class="uninstall-title">真的要卸载吗</h3>' +
      '<p class="uninstall-size">当前软件仅占用 <strong id="uninstallSizeValue">计算中…</strong> 内存</p>' +
      '<div class="uninstall-actions">' +
      '<button class="button" type="button" id="uninstallCache">去清理缓存</button>' +
      '<button class="button danger" type="button" id="uninstallLeave">仍要卸载</button>' +
      '<button class="button primary" type="button" id="uninstallStay">再想想</button>' +
      '</div>' +
      '<p class="uninstall-wechat">以后需要时，可在微信公众号「无忧易连」重新下载。</p>';
    openPage({ bare: true, body: body });
    nativeAsync('diskStats', []).then(function (data) {
      var value = document.getElementById('uninstallSizeValue');
      if (value && data && data.ok) {
        var bytes = Number(data.app) || 0;
        var text = bytes >= 1073741824 ? (bytes / 1073741824).toFixed(1) + ' GB' : Math.max(1, Math.round(bytes / 1048576)) + ' MB';
        value.textContent = text;
      }
    }).catch(function () { });
    var stay = document.getElementById('uninstallStay');
    if (stay) stay.addEventListener('click', function () {
      switchTab('home', false);
      resumeUninstallPrompts();
    });
    var cache = document.getElementById('uninstallCache');
    if (cache) cache.addEventListener('click', function () {
      closePage();
      switchTab('settings', false);
      setTimeout(function () { openCachePage({ returnHome: true }); }, 160);
    });
    var leave = document.getElementById('uninstallLeave');
    if (leave) leave.addEventListener('click', function () {
      dialogConfirm({
        title: '确认卸载',
        message: '将打开系统的应用信息页面，请在页面中点击「卸载」。以后可在微信公众号「无忧易连」重新下载。',
        confirmText: '打开应用信息',
        cancelText: '取消',
        danger: true
      }).then(function (ok) {
        if (!ok) return;
        nativeAsync('openAppSettings', []).catch(function () { });
      });
    });
  }

  function openCachePage(options) {
    var opts = options || {};
    var wrap = document.createElement('div');
    wrap.className = 'cache2';
    var report = null;
    var selected = {};
    var busy = false;
    var scanned = false;
    var disks = null;
    var bootMode = false;
    var bootProgress = 0;
    var scope = 'temp';
    var onlineCache = { bytes: 0, count: 0 };

    function scopeSelection(name) {
      if (name === 'all') {
        return { sys: true, storage: true, profile: true, daily: true, short: true, material: true, parse: true, auth: true, adCode: true, history: true, records: true, saves: true, onlineAudio: true, onlineMeta: true };
      }
      return { sys: true, storage: true, profile: true, daily: true, short: true, adCode: true, material: false, parse: false, auth: false, history: false, records: false, saves: false, onlineAudio: false, onlineMeta: false };
    }

    function bytesText(bytes) {
      var value = Number(bytes) || 0;
      if (value < 1024) return value + ' B';
      if (value < 1024 * 1024) return (value / 1024).toFixed(1) + ' KB';
      if (value < 1024 * 1024 * 1024) return (value / (1024 * 1024)).toFixed(1) + ' MB';
      return (value / (1024 * 1024 * 1024)).toFixed(1) + ' GB';
    }

    function blobBytes(value) {
      if (Array.isArray(value) && value.length === 0) return 0;
      try { return new Blob([JSON.stringify(value)]).size; } catch (error) { return 0; }
    }

    function localStorageBytes() {
      var total = 0;
      try {
        for (var i = 0; i < localStorage.length; i++) {
          var key = localStorage.key(i) || '';
          total += key.length + String(localStorage.getItem(key) || '').length;
        }
      } catch (error) { }
      return total * 2;
    }

    function dataUrlBytes(value) {
      var text = String(value || '');
      var comma = text.indexOf(',');
      if (comma < 0) return 0;
      return Math.max(0, Math.floor((text.length - comma - 1) * 0.75));
    }

    function storageCardHtml() {
      if (!disks) {
        return '<section class="cache2-storage"><div class="cache2-storage-loading">读取手机存储信息…</div></section>';
      }
      var total = Math.max(1, Number(disks.total) || 0);
      var app = Math.max(0, Number(disks.app) || 0);
      var other = Math.max(0, Number(disks.other) || 0);
      var free = Math.max(0, Number(disks.free) || 0);
      var sum = Math.max(1, app + other + free);
      var c = 263.89;
      // 扇区太小时肉眼看不见（本软件常只有几十 MB），给非零项留最小可见弧，再按比例回填到最大那块
      var minLen = c * 0.018;
      var raw = [app / sum * c, other / sum * c, free / sum * c];
      var vals = [app, other, free];
      var lens = raw.map(function (v, i) { return vals[i] > 0 ? Math.max(v, minLen) : 0; });
      var lensSum = lens.reduce(function (a, b) { return a + b; }, 0);
      if (lensSum > c) {
        lens = lens.map(function (v) { return v * c / lensSum; });
      } else {
        var biggest = 0;
        for (var li = 1; li < lens.length; li += 1) { if (lens[li] > lens[biggest]) biggest = li; }
        lens[biggest] += c - lensSum;
      }
      var appLen = lens[0];
      var otherLen = lens[1];
      var freeLen = lens[2];
      return '<section class="cache2-storage">' +
        '<div class="cache2-storage-head"><span>手机存储</span><strong>' + esc(bytesText(total)) + '</strong></div>' +
        '<div class="cache2-storage-body">' +
        '<div class="cache2-donut">' +
        '<svg viewBox="0 0 100 100" aria-hidden="true">' +
        '<circle class="cache2-donut-track" cx="50" cy="50" r="42"></circle>' +
        '<circle class="cache2-donut-seg is-app" cx="50" cy="50" r="42" stroke-dasharray="' + appLen.toFixed(2) + ' ' + c + '" stroke-dashoffset="0"></circle>' +
        '<circle class="cache2-donut-seg is-other" cx="50" cy="50" r="42" stroke-dasharray="' + otherLen.toFixed(2) + ' ' + c + '" stroke-dashoffset="-' + appLen.toFixed(2) + '"></circle>' +
        '<circle class="cache2-donut-seg is-free" cx="50" cy="50" r="42" stroke-dasharray="' + freeLen.toFixed(2) + ' ' + c + '" stroke-dashoffset="-' + (appLen + otherLen).toFixed(2) + '"></circle>' +
        '</svg><div class="cache2-donut-center"><strong>' + esc(bytesText(app + other)) + '</strong><span>已用空间</span></div></div>' +
        '<div class="cache2-legend">' +
        '<div><i class="is-app"></i><span>本软件</span><strong>' + esc(bytesText(app)) + '</strong></div>' +
        '<div><i class="is-other"></i><span>其他软件</span><strong>' + esc(bytesText(other)) + '</strong></div>' +
        '<div><i class="is-free"></i><span>可用空间</span><strong>' + esc(bytesText(free)) + '</strong></div>' +
        '</div></div></section>';
    }

    async function loadDiskStats() {
      try {
        var result = await nativeAsync('diskStats', []);
        if (result && result.ok) disks = result;
      } catch (error) { }
      if (bootMode) return;
      if (scanned) renderReport();
      else renderIdle();
    }


    function appCaches() {
      var data = state.data;
      return {
        parse: { bytes: blobBytes(data.parseCache || []), count: (data.parseCache || []).length },
        auth: {
          bytes: blobBytes({ checksum: data.checksum || {}, verified: data.auth.lastVerifiedAt || 0, time: data.auth.networkTime || 0 }),
          count: (data.checksum && data.checksum.code) || data.auth.lastVerifiedAt ? 1 : 0
        },
        adCode: { bytes: blobBytes(data.adCodeCache || []), count: (data.adCodeCache || []).length },
        history: { bytes: blobBytes((data.adState && data.adState.history) || []), count: ((data.adState && data.adState.history) || []).length },
        records: { bytes: blobBytes(data.records || []), count: (data.records || []).length },
        saves: { bytes: 0, count: (data.saves || []).length },
        profile: {
          bytes: dataUrlBytes(data.profile.avatarData) + dataUrlBytes(data.profile.bgData),
          count: (data.profile.avatarMode === 'custom' && data.profile.avatarData ? 1 : 0) +
            (data.profile.bgMode === 'custom' && data.profile.bgData ? 1 : 0)
        },
        daily: { bytes: dataUrlBytes(data.profile.bgDailyData), count: data.profile.bgDailyData ? 1 : 0 },
        short: { bytes: blobBytes(data.shortLinks || []), count: (data.shortLinks || []).length },
        material: { bytes: blobBytes(data.materialCache || {}), count: (data.materialCache && (data.materialCache.items || []).length) || 0 },
        musicData: {
          bytes: blobBytes((data.playlist || []).map(function (entry) {
            return { id: entry.id, title: entry.title, artist: entry.artist, lyrics: entry.lyrics || '', cover: entry.cover || '' };
          })),
          count: (data.playlist || []).length,
          lyrics: (data.playlist || []).filter(function (entry) { return !!(entry.lyrics || '').trim(); }).length
        }
      };
    }

    function rowHtml(key, title, detail, size) {
      return '<button class="cache2-row' + (selected[key] ? ' is-selected' : '') + '" type="button" data-cache="' + key + '">' +
        '<span class="cache2-check">' + icon('check') + '</span>' +
        '<span class="cache2-copy"><strong>' + esc(title) + '</strong><small>' + esc(detail) + '</small></span>' +
        '<span class="cache2-size">' + esc(size) + '</span></button>';
    }

    function renderBootProgress(percent) {
      bootMode = true;
      bootProgress = Math.max(0, Math.min(100, Math.round(Number(percent) || 0)));
      wrap.innerHTML = '<div class="cache2-boot">' +
        '<span class="cache2-boot-icon">' + icon('refresh') + '</span>' +
        '<strong>正在扫描缓存</strong>' +
        '<div class="cache2-progress"><i style="width:' + bootProgress + '%"></i></div>' +
        '<p><span id="cache2BootPercent">' + bootProgress + '</span>%</p>' +
        '</div>';
    }

    function setBootProgress(percent) {
      bootProgress = Math.max(bootProgress, Math.min(100, Math.round(Number(percent) || 0)));
      var bar = wrap.querySelector('.cache2-progress i');
      var label = wrap.querySelector('#cache2BootPercent');
      if (bar) bar.style.width = bootProgress + '%';
      if (label) label.textContent = bootProgress;
    }

    function renderIdle() {
      wrap.innerHTML = storageCardHtml() + '<div class="cache2-intro">' +
        '<span class="cache2-mark">' + icon('trash') + '</span>' +
        '<strong>扫描后可清理</strong>' +
        '<p>临时无用缓存包括网页缓存、登录数据（含音乐平台登录状态）、资料图片、每日壁纸、短链接与公告网页代码。在线歌曲缓存单独一组：在线音频、在线歌词与封面，清理后播放列表和本地歌曲原样保留，下次播放会重新缓存。解析记录、素材列表、已保存素材等归入全部数据缓存。播放列表、本地歌曲的音频/歌词/封面、导入的播放来源文件、音效与音质设置、主题配色、缓存上限设置、迷你播放条位置都不在清理范围内；清理「登录与本地存储」会退出所有音乐平台账号。</p>' +
        '</div>' +
        '<button class="button primary cache2-scan" type="button">' + icon('refresh') + '<span>扫描缓存</span></button>';
    }


    function textBytes(text) {
      try { return new Blob([String(text || '')]).size; } catch (error) { return 0; }
    }
    function onlineMetaStats() {
      var bytes = 0;
      var count = 0;
      (state.data.playlist || []).forEach(function (entry) {
        if (!entry || entry.source !== 'url') return;
        var text = String(entry.lyrics || '') + String(entry.cover || '') + String(entry.coverRemote || '');
        if (!text) return;
        bytes += textBytes(text);
        count++;
      });
      return { bytes: bytes, count: count };
    }
    function totalSelected() {
      var total = 0;
      var files = 0;
      Object.keys(selected).forEach(function (key) {
        if (!selected[key] || !report || !report[key]) return;
        total += report[key].bytes || 0;
        if (key === 'saves') files += report[key].count || 0;
      });
      return { bytes: total, files: files };
    }

    function renderReport() {
      var app = appCaches();
      report = {
        sys: { bytes: (report && report.sys ? report.sys.bytes : 0), count: (report && report.sys ? report.sys.count : 0), detail: (report && report.sys ? report.sys.detail : '') },
        storage: { bytes: localStorageBytes(), count: 1 },
        parse: app.parse,
        auth: app.auth,
        adCode: app.adCode,
        history: app.history,
        records: app.records,
        saves: app.saves,
        profile: app.profile,
        daily: app.daily,
        short: app.short,
        material: app.material,
        onlineAudio: { bytes: onlineCache.bytes, count: onlineCache.count },
        onlineMeta: onlineMetaStats()
      };
      var sum = totalSelected();
      var musicDetail = report.onlineAudio.count
        ? report.onlineAudio.count + ' 首已缓存的在线音频'
        : '暂无在线音频缓存';
      wrap.innerHTML = storageCardHtml() +
        '<div class="cache2-summary"><span>已选可清理</span><strong>' + esc(bytesText(sum.bytes)) +
        (sum.files ? ' + ' + sum.files + ' 个文件' : '') + '</strong></div>' +
        '<div class="cache2-tabs" role="tablist">' +
        '<button class="cache2-tab' + (scope === 'temp' ? ' is-active' : '') + '" type="button" role="tab" aria-selected="' + (scope === 'temp') + '" data-cache-scope="temp">临时无用缓存</button>' +
        '<button class="cache2-tab' + (scope === 'all' ? ' is-active' : '') + '" type="button" role="tab" aria-selected="' + (scope === 'all') + '" data-cache-scope="all">全部数据缓存</button>' +
        '</div>' +
        '<div class="cache2-list">' +
        '<div class="cache2-group-title">临时无用缓存</div>' +
        rowHtml('sys', '网页与文件缓存', report.sys.detail || 'WebView 缓存、临时文件与更新包', bytesText(report.sys.bytes)) +
        rowHtml('storage', '登录与本地存储', 'Cookie、localStorage 与网页数据', bytesText(report.storage.bytes)) +
        rowHtml('profile', '资料图片缓存', report.profile.count + ' 张头像或背景图片', bytesText(report.profile.bytes)) +
        rowHtml('daily', '每日壁纸缓存', report.daily.count ? '今日壁纸已缓存到本地' : '暂无每日壁纸缓存', bytesText(report.daily.bytes)) +
        rowHtml('short', '短链接缓存', report.short.count + ' 条 2 小时内分享链接', bytesText(report.short.bytes)) +
        rowHtml('adCode', '公告网页代码', report.adCode.count + ' 份公告页面代码', bytesText(report.adCode.bytes)) +
        '<div class="cache2-group-title">在线歌曲缓存</div>' +
        rowHtml('onlineAudio', '在线歌曲音频', musicDetail, bytesText(report.onlineAudio.bytes)) +
        rowHtml('onlineMeta', '在线歌词与封面', report.onlineMeta.count ? report.onlineMeta.count + ' 首已缓存歌词或封面' : '暂无歌词与封面缓存', bytesText(report.onlineMeta.bytes)) +
        '<div class="cache2-group-title">全部数据缓存</div>' +
        rowHtml('material', '素材列表缓存', report.material.count + ' 条素材列表数据', bytesText(report.material.bytes)) +
        rowHtml('parse', '解析结果缓存', report.parse.count + ' 条近 1 小时解析结果', bytesText(report.parse.bytes)) +
        rowHtml('auth', '授权过程缓存', report.auth.count ? '校验码与验证时间缓存' : '暂无授权过程缓存', bytesText(report.auth.bytes)) +
        rowHtml('history', '公告历史', report.history.count + ' 条已接收公告', bytesText(report.history.bytes)) +
        rowHtml('records', '解析记录', report.records.count + ' 条解析输入记录', bytesText(report.records.bytes)) +
        rowHtml('saves', '已保存素材', report.saves.count + ' 个本地文件', report.saves.count + ' 个') +
        '</div>' +
        '<button class="button primary cache2-clear" type="button">清理选中</button>' +
        '<button class="button cache2-rescan" type="button">重新扫描</button>';
      var donut = $('.cache2-donut', wrap);
      if (donut) donut.addEventListener('click', function () {
        if (donut.classList.contains('is-loading')) return;
        donut.classList.add('is-loading');
        loadDiskStats();
      });
    }

    async function scan(auto) {
      if (busy) return;
      busy = true;
      scanned = false;
      renderBootProgress(0);
      var sys = { ok: false, cacheBytes: 0, externalBytes: 0, updateBytes: 0, cacheFiles: 0, cookies: 0 };
      try {
        sys = await nativeAsync('scanAppCache', [], function (percent) {
          setBootProgress(Math.min(94, percent));
        });
        setBootProgress(94);
      } catch (error) { }
      try {
        var stats = await nativeAsync('diskStats', []);
        if (stats && stats.ok) disks = stats;
      } catch (error) { }
      try {
        var musicStats = await nativeAsync('audioCacheStats', []);
        if (musicStats && musicStats.ok) {
          onlineCache = { bytes: Math.max(0, Number(musicStats.bytes) || 0), count: Math.max(0, Number(musicStats.count) || 0) };
        }
      } catch (error) { }
      setBootProgress(100);
      report = {
        sys: {
          bytes: (Number(sys.cacheBytes) || 0) + (Number(sys.externalBytes) || 0),
          count: Number(sys.cacheFiles) || 0,
          detail: (Number(sys.cacheFiles) || 0) + ' 个文件 · ' + (Number(sys.cookies) || 0) + ' 项登录数据'
        }
      };
      selected = scopeSelection(scope);
      await new Promise(function (resolve) { setTimeout(resolve, 220); });
      bootMode = false;
      scanned = true;
      busy = false;
      renderReport();
    }

    async function clearSelected() {
      if (busy || !scanned) return;
      var names = {
        sys: '网页与文件缓存', storage: '登录与本地存储', profile: '资料图片缓存', daily: '每日壁纸缓存',
        short: '短链接缓存', adCode: '公告网页代码', material: '素材列表缓存', parse: '解析结果缓存',
        auth: '授权过程缓存', history: '公告历史', records: '解析记录', onlineAudio: '在线歌曲音频',
        onlineMeta: '在线歌词与封面', saves: '已保存素材'
      };
      var picked = Object.keys(names).filter(function (key) { return selected[key]; });
      if (!picked.length) {
        toast('请先选择要清理的内容');
        return;
      }
      var confirmed = await dialogConfirm({
        title: '清理选中缓存',
        message: '将清理：' + picked.map(function (key) { return names[key]; }).join('、') + '。已保存素材删除后无法恢复。',
        confirmText: '清理',
        cancelText: '取消'
      });
      if (!confirmed) return;
      busy = true;
      var failed = false;
      var before = report ? totalSelected() : { bytes: 0, files: 0 };
      if (selected.sys || selected.storage) {
        try {
          var result = await nativeAsync('clearAppCache', []);
          if (!result || !result.ok) failed = true;
        } catch (error) { failed = true; }
      }
      if (selected.saves && (state.data.saves || []).length) {
        var targets = state.data.saves.map(function (save, index) {
          return { i: index, uri: save.uri || '', secondaryUri: save.secondaryUri || '', path: save.path || '', secondaryPath: save.secondaryPath || '' };
        });
        try {
          var deleted = await nativeAsync('deleteSavedMedia', [JSON.stringify(targets)]);
          var removed = deleted && Array.isArray(deleted.deleted) ? deleted.deleted : [];
          var set = new Set(removed);
          state.data.saves = state.data.saves.filter(function (save, index) { return !set.has(index); });
          if (!deleted || !deleted.ok || removed.length < targets.length) failed = true;
        } catch (error) { failed = true; }
      }
      if (selected.onlineAudio) {
        try {
          var audioCleared = await nativeAsync('audioCacheClear', []);
          if (!audioCleared || !audioCleared.ok) failed = true;
        } catch (error) { failed = true; }
        (state.data.playlist || []).forEach(function (entry) {
          if (entry && entry.source === 'url') entry.kept = false;
        });
        onlineCache = { bytes: 0, count: 0 };
      }
      if (selected.onlineMeta) {
        (state.data.playlist || []).forEach(function (entry) {
          if (!entry || entry.source !== 'url') return;
          entry.lyrics = '';
          entry.lyric = '';
          entry.cover = '';
          entry.coverRemote = '';
        });
      }
      if (selected.parse) state.data.parseCache = [];
      if (selected.auth) {
        state.data.checksum = { code: '', first: 0, second: 0, createdAt: 0, expiresAt: 0 };
        state.data.auth.lastVerifiedAt = 0;
        state.data.auth.networkTime = 0;
      }
      if (selected.adCode) state.data.adCodeCache = [];
      if (selected.history) {
        state.data.adState.history = [];
        state.data.adState.dismissedHash = '';
      }
      if (selected.records) state.data.records = [];
      if (selected.profile) {
        if (state.data.profile.avatarMode === 'custom') {
          state.data.profile.avatarMode = 'default';
          state.data.profile.avatarData = '';
        }
        if (state.data.profile.bgMode === 'custom') {
          state.data.profile.bgMode = 'none';
          state.data.profile.bgData = '';
        }
      }
      if (selected.daily) {
        state.data.profile.bgDailyData = '';
        state.data.profile.bgDailyClearedDate = profileDateKey();
        state.dailyCacheFailedSrc = '';
      }
      if (selected.short) state.data.shortLinks = [];
      if (selected.material) {
        state.data.materialCache = { day: '', fetchedAt: 0, items: [], meta: {} };
      }
      persist();
      if (selected.profile) renderProfile();
      if (selected.onlineAudio || selected.onlineMeta) musicRefresh();
      try { localStorage.setItem('xingshi_theme', themeIsDark() ? 'dark' : 'light'); } catch (error) { }
      busy = false;
      scanned = false;
      report = null;
      toast((failed ? '已清理 ' + bytesText(before.bytes) + '，部分内容清理失败' : '已清理 ' + bytesText(before.bytes)));
      if (opts.returnHome) {
        setTimeout(function () {
          switchTab('home', false);
          resumeUninstallPrompts();
        }, 420);
        return;
      }
      setTimeout(function () { scan(true); }, 320);
    }

    wrap.addEventListener('click', function (event) {
      var scopeBtn = event.target.closest('[data-cache-scope]');
      if (scopeBtn && scanned) {
        scope = scopeBtn.getAttribute('data-cache-scope') === 'all' ? 'all' : 'temp';
        selected = scopeSelection(scope);
        renderReport();
        return;
      }
      var row = event.target.closest('[data-cache]');
      if (row && scanned) {
        var key = row.getAttribute('data-cache');
        selected[key] = !selected[key];
        renderReport();
        return;
      }
      if (event.target.closest('.cache2-scan') || event.target.closest('.cache2-rescan')) {
        scan();
        return;
      }
      if (event.target.closest('.cache2-clear')) clearSelected();
    });

    renderBootProgress(0);
    var page = openPage({ title: '清理软件缓存', body: wrap });
    setTimeout(function () { scan(true); }, 80);
    return page;
  }


  function openProfileSettingsPage() {
    openPage({
      title: '资料设置',
      body: function () {
        var values = profileSettingValues();
        var wrap = document.createElement('div');
        wrap.className = 'settings-list';
        wrap.appendChild(settingRow('头像', '', values['头像'], openAvatarActions, 'user'));
        wrap.appendChild(settingRow('资料 QQ', '', values['资料 QQ'], function () { editProfileText('qq'); }, 'link'));
        wrap.appendChild(settingRow('昵称', '', values['昵称'], function () { editProfileText('nickname'); }, 'info'));
        wrap.appendChild(settingRow('个性签名', '', values['个性签名'], function () { editProfileText('signature'); }, 'list'));
        wrap.appendChild(settingRow('背景', '', values['背景'], openBackgroundActions, 'image'));
        wrap.appendChild(switchRow('主页刷新切换背景', '', state.data.profile.bgRefreshSwitch !== false, function (next) {
          state.data.profile.bgRefreshSwitch = next;
          persist();
          renderProfile();
        }, false, 'refresh'));
        return wrap;
      }
    });
  }

  function openThemeAppearancePage() {
    var body = document.createElement('div');
    body.className = 'theme-page';
    function render() {
      var selectedMode = state.data.settings.themeMode || 'system';
      body.innerHTML = '<section class="theme-section"><h3>外观模式</h3><div class="theme-modes">' +
        '<button class="theme-mode' + (selectedMode === 'light' ? ' is-active' : '') + '" data-mode="light" type="button">' + icon('sun') + '浅色</button>' +
        '<button class="theme-mode' + (selectedMode === 'dark' ? ' is-active' : '') + '" data-mode="dark" type="button">' + icon('moon') + '深色</button>' +
        '<button class="theme-mode' + (selectedMode === 'system' ? ' is-active' : '') + '" data-mode="system" type="button">' + icon('settings') + '跟随系统</button></div></section>' +
        '<section class="theme-section"><h3>主题配色</h3><div class="theme-colors">' +
        [['glass', '液态玻璃', '#CBD9DF'], ['blue', '经典蓝', '#022161'], ['mint', '薄荷绿', '#0B6B4F'], ['violet', '柔紫', '#5B3FA8'], ['sakura', '樱花粉', '#A33A6B'], ['orange', '暖橙', '#A85A18'], ['mist', '雾蓝', '#5B8798'], ['celadon', '青瓷', '#5E8A80'], ['lilac', '藕荷', '#96738F'], ['sand', '沙金', '#A78349']].map(function (item) {
          var active = state.data.settings.themeColor === item[0];
          return '<button class="theme-color' + (active ? ' is-active' : '') + '" data-accent="' + item[0] + '" type="button" style="--swatch:' + item[2] + '">' +
            '<i></i><span>' + item[1] + '</span></button>';
        }).join('') + '</div></section>' +
        '<div class="theme-reset-row"><button class="theme-reset-link" id="themeReset" type="button">恢复默认</button></div>';
      var logoSection = document.createElement('section');
      logoSection.className = 'theme-section';
      logoSection.innerHTML = '<h3>主页</h3><div class="theme-switch-row"><span>主页logo</span>' +
        '<button class="switch" id="homeLogoToggle" type="button" role="switch" aria-checked="' +
        (state.data.settings.homeLogo === false ? 'false' : 'true') + '"><span class="knob"></span></button></div>' +
        '<div class="logo-prefs" id="logoPrefs"' + (state.data.settings.homeLogo === false ? ' hidden' : '') + '>' +
        '<span class="logo-label">位置</span><div class="logo-choice-row">' +
        [['tl', '左上'], ['tr', '右上'], ['bl', '左下'], ['br', '右下']].map(function (item) {
          return '<button class="logo-choice' + ((state.data.settings.logoPosition || 'tl') === item[0] ? ' is-active' : '') + '" data-logo-pos="' + item[0] + '" type="button">' + item[1] + '</button>';
        }).join('') + '</div>' +
        '<span class="logo-label">大小</span><div class="logo-choice-row is-three">' +
        [['sm', '小'], ['md', '中'], ['lg', '大']].map(function (item) {
          return '<button class="logo-choice' + ((state.data.settings.logoSize || 'md') === item[0] ? ' is-active' : '') + '" data-logo-size="' + item[0] + '" type="button">' + item[1] + '</button>';
        }).join('') + '</div></div>';
      body.insertBefore(logoSection, body.querySelector('.theme-reset-row'));
      $('#homeLogoToggle', logoSection).addEventListener('click', function () {
        var control = this;
        var next = control.getAttribute('aria-checked') !== 'true';
        control.setAttribute('aria-checked', next ? 'true' : 'false');
        state.data.settings.homeLogo = next;
        applyHomeLogo();
        var prefs = $('#logoPrefs', logoSection);
        if (prefs) prefs.hidden = !next;
        persistSoon();
      });
      logoSection.querySelectorAll('[data-logo-pos]').forEach(function (button) {
        button.addEventListener('click', function () {
          state.data.settings.logoPosition = button.dataset.logoPos;
          applyHomeLogo();
          persistSoon();
          render();
        });
      });
      logoSection.querySelectorAll('[data-logo-size]').forEach(function (button) {
        button.addEventListener('click', function () {
          state.data.settings.logoSize = button.dataset.logoSize;
          applyHomeLogo();
          persistSoon();
          render();
        });
      });
      body.querySelectorAll('[data-mode]').forEach(function (button) {
        button.addEventListener('click', function () {
          setThemeMode(button.dataset.mode, true);
          render();
        });
      });
      body.querySelectorAll('[data-accent]').forEach(function (button) {
        button.addEventListener('click', function () {
          applyThemeAccent(button.dataset.accent, true);
          render();
        });
      });
      $('#themeReset', body).addEventListener('click', async function () {
        var go = await dialogConfirm({
          title: '恢复默认外观',
          message: '将主题模式、主题配色、主页logo开关、位置和大小恢复为默认设置。是否继续？',
          confirmText: '恢复默认'
        });
        if (!go) return;
        setThemeMode('system', false);
        applyThemeAccent(DEFAULT_ACCENT, false);
        state.data.settings.homeLogo = true;
        state.data.settings.logoPosition = 'tl';
        state.data.settings.logoSize = 'md';
        applyHomeLogo();
        persistSoon();
        render();
        toast('已恢复默认外观');
      });
    }
    render();
    openPage({ title: '主题与外观', body: body });
  }

  // 播放相关的设置统一放在这里，播放页三点菜单只管歌曲快捷操作
  function musicPlaybackSettingsBody() {
    var entry = musicCurrent();
    var body = document.createElement('div');
    body.className = 'settings-list';
    var sleep = musicSleepInfo();
    var xfade = musicXfadeSeconds();
    var gainRow = settingRow('音量增益', '', musicGainLabel(), function () {
      musicCycleGain();
      var value = gainRow.querySelector('.setting-value');
      if (value) value.textContent = musicGainLabel();
    }, 'volume-high');
    body.appendChild(settingRow('封面设置', '', musicCoverStyleLabel(), openCoverStyleSheet, 'image'));
    body.appendChild(settingRow('播放页歌词设置', '', playLyricModeLabel(), openPlayLyricSheet, 'lyrics'));
    body.appendChild(settingRow('频谱设置', '', musicSpectrumEnabled() ? musicSpectrumStyleLabel() : '关闭', openSpectrumSheet, 'chart'));
    body.appendChild(settingRow('定时播放', '', sleep ? (sleep.whole ? '播完这首' : musicSleepRemainText()) : '关闭', openSleepSheet, 'clock'));
    body.appendChild(settingRow('渐入渐出', '', xfade > 0 ? musicSpanText(xfade) : '关闭', openXfadeSheet, 'sliders'));
    body.appendChild(gainRow);
    body.appendChild(switchRow('响度统一化', '', musicLoudnessNormOn(), function (next) {
      if (next !== musicLoudnessNormOn()) musicToggleLoudnessNorm();
      return true;
    }, false, 'volume'));
    body.appendChild(switchRow('封面律动', '', !!state.data.music.coverPulse, function (next) {
      return musicSetCoverPulse(next);
    }, false, 'spark'));
    body.appendChild(switchRow('网易云乐评', '', nfOn(), function (next) {
      if (next !== nfOn()) nfToggle();
      return true;
    }, false, 'comment'));
    body.appendChild(switchRow('桌面歌词', '', !!state.data.settings.desktopLyric, function (next) {
      if (next === !!state.data.settings.desktopLyric) return true;
      return musicDesktopLyricToggle();
    }, false, 'music'));
    body.appendChild(switchRow('自动隐藏底部栏', '', musicTabbarAutoHide(), function (next) {
      if (next !== musicTabbarAutoHide()) musicTabbarAutoHideToggle();
      return true;
    }, false, 'eye'));
    body.appendChild(settingRow('编辑歌曲', entry ? (entry.title || '') : '', '', function () {
      var current = musicCurrent();
      if (!current) { toast('还没有歌曲'); return; }
      openSongInfoSheet(current, null, {});
    }, 'edit'));
    var cacheRow = settingRow('缓存歌曲', '', musicCacheRowValue(entry) || '未缓存', function () {
      musicCacheCurrent();
      setTimeout(function () {
        var value = cacheRow.querySelector('.setting-value');
        if (value) value.textContent = musicCacheRowValue(musicCurrent()) || '未缓存';
      }, 800);
    }, 'download');
    body.appendChild(cacheRow);
    return body;
  }

  function openMusicPlaybackPage() {
    openPage({ title: '音乐播放', body: musicPlaybackSettingsBody() });
  }

  // 快捷菜单里的「更多」：打开原来那个「更多」设置页
  function openMusicMoreSheet() {
    var entry = musicCurrent();
    if (!entry) { toast('还没有歌曲'); return; }
    openSheet({
      title: '更多',
      titleSuffix: musicSourceLabel(entry),
      body: musicPlaybackSettingsBody(),
      className: 'more-sheet'
    });
  }

  function openSettingsPage(options) {
    var opts = options || {};
    openPage({
      title: '设置',
      brand: true,
      root: !!opts.root,
      body: function () {
        var wrap = document.createElement('div');
        wrap.className = 'settings-list';
        wrap.appendChild(settingRow('软件使用帮助指南', '', '', openUsageGuide, 'external'));
        wrap.appendChild(settingRow('解析设置', '', '', openParseSettings, 'settings'));
        wrap.appendChild(settingRow('资料设置', '', '', openProfileSettingsPage, 'user'));
        wrap.appendChild(settingRow('功能设置', '', '', openFeatureSettingsPage, 'settings'));
        wrap.appendChild(settingRow('音乐播放', '', '', openMusicPlaybackPage, 'music'));
        wrap.appendChild(settingRow('主题外观', '', '', openThemeAppearancePage, 'image'));
        var langRow = settingRow('软件语言', '', appLangLabel(appLang()), openLanguageSheet, 'settings');
        langRow.setAttribute('data-lang-row', '1');
        wrap.appendChild(langRow);
        wrap.appendChild(settingRow('分享应用给好友', '', '', openShareDialog, 'share'));
        wrap.appendChild(settingRow('关于我们', '', APP_VERSION, openAboutPage, 'info'));
        wrap.appendChild(settingRow('用户协议', '', '', openAgreementPage, 'shield'));
        wrap.appendChild(settingRow('应用权限', '', '', openPermissionPage, 'key'));
        wrap.appendChild(settingRow('个人信息收集清单', '', '', openPrivacyListPage, 'user'));
        wrap.appendChild(settingRow('清理软件缓存', '', '', openCachePage, 'trash'));
        if (isLogBuild()) {
          wrap.appendChild(settingRow('运行日志', '', '', openRunLogPage, 'clipboard'));
        }
        var stats = document.createElement('div');
        stats.className = 'settings-stats';
        function statCard(title, value, onClick) {
          var card = document.createElement('button');
          card.type = 'button';
          card.className = 'stat-card';
          card.innerHTML = '<span class="card-kicker">' + title + '</span>' +
            '<span class="stat-value">' + value + '</span>';
          card.addEventListener('click', onClick);
          return card;
        }
        stats.appendChild(statCard('解析次数', String(state.data.logs.success || 0), openLogsSheet));
        stats.appendChild(statCard('解析记录', String(state.data.records.length || 0), openRecordsSheet));
        var view = document.createElement('div');
        view.appendChild(stats);
        view.appendChild(wrap);
        return view;
      }
    });
  }


  function onlineSearchNoticeAccepted() {
    return !!state.data.settings.onlineSearchAgreedAt;
  }

  function askOnlineSearchConsent() {
    return new Promise(function (resolve) {
      var settled = false;
      var watcher = 0;
      function finish(value) {
        if (settled) return;
        settled = true;
        if (watcher) clearInterval(watcher);
        resolve(value);
      }
      var body = document.createElement('div');
      body.className = 'consent-body';
      body.innerHTML =
        '<p>互联网搜索服务开启后，您可以通过搜索的方式搜索在线歌曲，可以选择您拥有会员的平台进行搜索，搜索后可以在本播放器内播放在线歌曲。非对应平台会员可能会导致无法搜索、无法播放等问题存在。</p>' +
        '<p>用户也可以通过导入其他付费平台的播放来源来进行搜索。</p>' +
        '<p>开启后您的使用记录将会被记录，如果不同意请拒绝。</p>';
      var footer = document.createElement('div');
      footer.className = 'consent-actions';
      var refuse = document.createElement('button');
      refuse.type = 'button';
      refuse.className = 'button secondary';
      refuse.textContent = '拒绝';
      var accept = document.createElement('button');
      accept.type = 'button';
      accept.className = 'button primary';
      accept.textContent = '同意并开启';
      footer.appendChild(refuse);
      footer.appendChild(accept);
      var modal = createModal({
        title: '互联网搜索服务',
        body: body,
        footer: footer,
        dismissible: false,
        className: 'consent-modal',
        onClose: function () { finish(false); }
      });
      refuse.addEventListener('click', function () {
        finish(false);
        modal.close();
      });
      accept.addEventListener('click', function () {
        finish(true);
        modal.close();
      });
      watcher = setInterval(function () {
        if (!document.contains(modal.layer)) finish(false);
      }, 300);
    });
  }

  function openFeatureSettingsPage() {
    var wrap = document.createElement('div');
    wrap.className = 'settings-list';

    function syncSwitch(row, value) {
      var control = row ? row.querySelector('.switch') : null;
      if (control) control.setAttribute('aria-checked', value ? 'true' : 'false');
    }
    function setParsePair(value) {
      state.data.settings.parseEnabled = value;
      state.data.settings.savesEnabled = value;
      persist();
      applyFeatureTabs();
      syncSwitch(savesRow, value);
    }
    var parseRow = switchRow('解析功能', '', parseEnabled(), function (next) {
      if (!next && !musicEnabled()) {
        toast('解析和音乐至少保留一个');
        return false;
      }
      setParsePair(next);
      toast(next ? '已开启解析功能' : '已关闭解析功能');
    }, false, 'link');
    var savesRow = switchRow('保存功能', '', savesEnabled(), function (next) {
      if (!next && !musicEnabled()) {
        toast('解析和音乐至少保留一个');
        return false;
      }
      setParsePair(next);
      syncSwitch(parseRow, next);
      toast(next ? '已开启保存功能' : '已关闭保存功能');
    }, false, 'download');
    var musicRow = switchRow('音乐功能', '', musicEnabled(), function (next) {
      if (!next && !parseEnabled()) {
        toast('解析和音乐至少保留一个');
        return false;
      }
      state.data.settings.musicEnabled = next;
      persist();
      applyFeatureTabs();
      onlineSearchRow.hidden = !next;
      accountRow.hidden = !next;
      toast(next ? '已开启音乐功能' : '已关闭音乐功能');
    }, false, 'music');

    var onlineSearchRow = switchRow('互联网搜索服务', '', !!state.data.settings.onlineSearch, function (next) {
      if (!next) {
        state.data.settings.onlineSearch = false;
        if (musicSettings().listId === MUSIC_RECENT_ID) musicSettings().listId = musicLists()[0].id;
        persist();
        onlineSyncViews();
        toast('已关闭互联网搜索服务');
        return true;
      }
      if (onlineSearchNoticeAccepted()) {
        state.data.settings.onlineSearch = true;
        persist();
        onlineSyncViews();
        toast('已开启互联网搜索服务');
        return true;
      }
      return askOnlineSearchConsent().then(function (ok) {
        if (ok) {
          state.data.settings.onlineSearchAgreedAt = Date.now();
          state.data.settings.onlineSearch = true;
          persist();
        }
        syncSwitch(onlineSearchRow, !!state.data.settings.onlineSearch);
        onlineSyncViews();
        if (!ok) return false;
        toast('已开启互联网搜索服务');
        return true;
      });
    }, true, 'search');
    onlineSearchRow.hidden = !musicEnabled();

    var accountRow = settingRow('音乐账号', '', onlineAccountSummary(), function () {
      openOnlineAccountSheet();
    }, 'music');
    accountRow.hidden = !musicEnabled();

    var mergeRow = switchRow('热门素材和解析融合', '', !!state.data.settings.materialMerge, function (next) {
      state.data.settings.materialMerge = next;
      persist();
      if (next) {
        dom.app.hidden = true;
        closeAllPages();
        updateTabbarVisibility();
        setTimeout(enterMergeMaterial, 60);
        toast('已开启融合模式');
      } else {
        restoreHomeAfterMaterial();
        toast('已关闭融合模式');
      }
    }, false, 'link');
    mergeRow.hidden = !materialEnabled();

    var materialRow = switchRow('素材功能', '', materialEnabled(), function (next) {
      state.data.settings.materialEnabled = next;
      if (!next) state.data.settings.materialMerge = false;
      persist();
      applyFeatureTabs();
      mergeRow.hidden = !next;
      homeSearchRow.hidden = !next;
      if (!next) restoreHomeAfterMaterial();
      toast(next ? '已开启素材功能' : '已关闭素材功能');
    }, false, 'spark');

    var homeSearchRow = switchRow('主页搜索资源', '',
      !!state.data.settings.homeMaterialSearch, function (next) {
        state.data.settings.homeMaterialSearch = next;
        persist();
        toast(next ? '已开启主页搜索资源' : '已关闭主页搜索资源');
      }, true, 'search');
    homeSearchRow.hidden = !materialEnabled();

    wrap.appendChild(parseRow);
    wrap.appendChild(savesRow);
    wrap.appendChild(musicRow);
    wrap.appendChild(onlineSearchRow);
    wrap.appendChild(accountRow);
    wrap.appendChild(materialRow);
    wrap.appendChild(homeSearchRow);
    wrap.appendChild(mergeRow);

    var audioBox = document.createElement('div');
    function renderAudioBox() {
      var settings = state.data.settings;
      audioBox.innerHTML = '';
      audioBox.appendChild(switchRow('音频转码', '', !!settings.musicTranscode, function (next) {
        settings.musicTranscode = next;
        persist();
        renderAudioBox();
        toast(next ? '已开启音频转码' : '已关闭音频转码');
        return true;
      }, false, 'refresh'));
      if (!settings.musicTranscode) return;
      audioBox.appendChild(switchRow('只转格式不修改参数', '', !!settings.musicKeepParams, function (next) {
        settings.musicKeepParams = next;
        persist();
        renderAudioBox();
        return true;
      }, false, 'link'));
      audioBox.appendChild(settingRow('转码格式', '', musicFormatLabel(), function () {
        openMusicFormatPicker(function () { renderAudioBox(); });
      }, 'music'));
      audioBox.appendChild(settingRow('采样率', '', musicSampleRateLabel(), function () {
        openMusicSampleRatePicker(function () { renderAudioBox(); });
      }, 'settings'));
      audioBox.appendChild(settingRow('位深', '', musicBitDepthLabel(), function () {
        openMusicBitDepthPicker(function () { renderAudioBox(); });
      }, 'settings'));
      if ((settings.musicFormat || 'mp3') !== 'wav') {
        audioBox.appendChild(settingRow('码率', '', musicBitrateLabel(), function () {
          openMusicBitratePicker(function () { renderAudioBox(); });
        }, 'settings'));
      }
    }
    renderAudioBox();
    wrap.appendChild(audioBox);

    openPage({ title: '功能设置', body: wrap });
  }

  function openAboutPage() {
    var wrap = document.createElement('div');
    wrap.innerHTML = '<div class="about-brand"><img src="icons/app-icon-512.png" alt=""><div>' +
      '<h2>星拾</h2></div></div>' +
      '<div class="about-version"><span>版本 ' + APP_VERSION + '</span></div>';
    var group = document.createElement('div');
    group.className = 'settings-group';
    group.appendChild(settingRow('关注公众号', '', '', openWechatDialog, 'qr'));
    group.appendChild(settingRow('功能介绍', '', '', openFeatureGuide, 'list'));
    group.appendChild(settingRow('检测更新', '', '', manualCheckUpdate, 'refresh'));
    group.appendChild(settingRow('更新日志', '', '', openChangelog, 'list'));
    group.appendChild(settingRow('历史公告', '', '', openAdHistory, 'info'));
    group.appendChild(settingRow('访问仓库', '', '', openRepository, 'link'));
    group.appendChild(settingRow('备案信息', '', '', function () {
      dialogAlert('备案信息', '本应用为个人学习与研究工具，不提供互联网新闻信息服务，尚未进行ICP备案。请在下载后24小时内删除全部文件和解析内容。请勿用于商业用途。');
    }, 'shield'));
    group.appendChild(settingRow('开源信息', '', '', function () {
      dialogAlert('开源信息', '本应用使用原生HTML、CSS、JavaScript与Android WebView 构建。解析能力由第三方接口提供，软件仅用于学习交流，请在下载后24小时内删除全部文件和解析内容。');
    }, 'info'));
    group.appendChild(settingRow('版权投诉', '', '', function () {
      Native.openEmail('cheyiem@88.com');
    }, 'shield'));
    wrap.appendChild(group);
    openPage({ title: '关于我们', body: wrap });
  }

  function openRepository() {
    if (Native.openBrowser && Native.openBrowser(REPO_PAGE)) return;
    if (Native.openUrl && Native.openUrl(REPO_PAGE)) return;
    toast('无法打开软件仓库');
  }

  function legalSection(title, body) {
    return '<section><h3>' + esc(title) + '</h3>' + body + '</section>';
  }

  var AGREEMENT_INTRO = '欢迎使用星拾。请在使用本软件前阅读并理解以下条款。继续使用即表示你同意遵守本协议。';

  function agreementSections() {
    return [
      legalSection('一、服务说明',
        '<p>星拾是一款面向个人学习与研究的短视频链接解析、素材浏览、音乐播放和本地保存工具。软件本身不生产、不存储视频或音频内容，解析结果由第三方接口返回。</p>' +
        '<p>本软件免费提供，不含付费解锁、广告投放或会员订阅。开发者有权为修复问题、适配接口或改进体验而更新软件。</p>' +
        '<p>音乐功能包含本地音频播放、在线搜索、评论区、桌面歌词、频谱、音效（EQ）与音质选择，以及最近播放、封面样式、播放页歌词与缓存上限设置。播放页可开启迷你播放条，在其他页面继续控制播放；迷你播放条的位置只记在本机。在线搜索需要你在「功能设置 - 互联网搜索服务」中主动开启，搜索与取流由第三方音乐平台或你自行导入的播放来源文件完成，软件只做转发与播放。</p>' +
        '<p>没有网络时，软件只保留音乐与设置，其余需要联网的页面暂时隐藏；恢复网络后自动恢复。最近播放默认保留 200 首，音乐缓存按你在「缓存设置」里选择的首数或体积上限自动淘汰最久未播放的内容。</p>' +
        '<p>设置页的「软件使用帮助指南」通过应用内置浏览器打开第三方托管的说明文档，用于介绍解析、保存、音乐与歌单等功能的用法。</p>' +
        '<p>星拾另有 Windows 桌面版（<span class="legal-strong">gitee.com/dingyiyun/star-pick-pc</span>），目前仍在开发、尚未发布；桌面版为独立程序，与本机数据不互通。</p>'),
      legalSection('二、使用规则',
        '<ul><li>仅解析你拥有合法访问权限的链接，不得利用本软件抓取、传播侵权、违法或敏感内容。</li>' +
        '<li>解析内容仅用于个人学习，不得用于商业用途、二次分发、批量采集或搭建镜像服务。</li>' +
        '<li>请在下载后 24 小时内删除全部解析文件和缓存，避免侵犯原作者权益。</li>' +
        '<li>不得对软件进行反向工程、恶意篡改、绕过授权机制或干扰第三方接口正常运行。</li></ul>'),
      legalSection('三、内容与知识产权',
        '<p>解析得到的视频、图片、实况、封面及标题等内容的权利归原平台或原作者所有。软件界面、图标、文字与代码的知识产权归开发者所有。</p>' +
        '<p>你应自行确认使用行为符合原平台规则和当地法律法规。因使用解析内容产生的纠纷由你自行承担。</p>'),
      legalSection('四、服务可用性',
        '<p>解析能力依赖第三方接口，可能因接口调整、网络异常、平台限制或维护而暂时不可用。开发者不承诺服务永久可用，也不对解析结果的完整性、准确性作保证。</p>'),
      legalSection('五、免责声明',
        '<p>在法律允许的范围内，开发者不对因使用或无法使用本软件造成的直接或间接损失承担责任。请勿将本软件用于任何违法用途。</p>'),
      legalSection('六、音乐播放与本地文件',
        '<p>音乐播放器支持导入本地音频、添加播放直链、创建与切换歌单、长按多选与拖动排序、编辑歌曲信息与歌词，以及定时播放和渐入渐出。导入本地音频时会在应用内复制一份缓存用于播放，删除歌曲或清理缓存会同时删除该副本。</p>' +
        '<p>歌词、封面和歌曲信息可能来自你导入的文件或网络，其权利归原作者或权利人所有。请仅导入你有权使用的音频与歌词，不得用于商业传播。</p>' +
        '<p>歌单可以导出为 <span class="legal-strong">.xsmusic</span> 数据包（写入系统下载目录），其中包含歌单封面、名称、介绍、歌曲顺序与歌词，以及本地音频文件本身。请勿把含有他人作品的音频分发给他人或公开传播；导出、转发前请自行确认你拥有相应权利。</p>' +
        '<p>导入歌单时只会读取你在系统文件选择器中挑中的 <span class="legal-strong">.xsmusic</span> 文件，解压、写入音乐目录均在本地完成，不会上传到开发者服务器。</p>' +
        '<p>定时播放到点时可选择仅暂停播放或停止播放并关闭软件，选择关闭软件前请自行保存需要保留的内容。</p>' +
        '<p>音乐缓存设有上限，可在「最近播放 - 缓存设置」里按首数（100–2000）或体积（100MB–64GB）限制；超出后会先淘汰最久没播放的缓存。该设置与缓存内容都只保存在本机。</p>'),
      legalSection('七、在线音乐、播放来源与评论',
        '<p>在线搜索仅在你开启「互联网搜索服务」后可用。搜索词、歌曲信息和取流请求会发送到你选择的音乐平台接口；播放能力取决于该平台是否开放、你的账号是否具备对应会员权益，以及你所选播放来源是否可用。</p>' +
        '<p>登录音乐平台时，账号密码只在应用内置浏览器中由平台自己接收，软件不读取、不保存你的密码，只保留平台下发的登录状态（Cookie）。你可以随时在平台页面退出登录，或在「清理软件缓存 - 登录与本地存储」中清除。</p>' +
        '<p>登录页支持手机号、验证码与扫码登录：二维码由平台页面生成并显示在软件内，扫码动作在你的手机音乐 App 内完成，软件只保留平台登录后的 Cookie。登录页默认按平台适配：网易云/芸芸使用手机 UA，需要二维码时再临时切换到电脑版。</p>' +
        '<p>「导入其他付费平台」允许你上传一个 .js 播放来源文件，它保存在本机、仅在软件的网页视图内运行，不会被上传。该文件的来源、内容与合法性由你自行负责；软件不提供破解付费内容的能力，也不对其取流结果作任何保证。</p>' +
        '<p>评论区内容由各平台返回，仅用于展示，软件不保存、不发布、不修改评论。歌词与译文来自平台接口或你导入的文件，权利归原作者所有。</p>' +
        '<p>音质选择、音效（EQ）、频谱外观、桌面歌词样式与主题配色都属于本机显示与播放设置，不涉及账号数据。</p>'),
      legalSection('八、未成年人使用',
        '<p>本软件面向具备完全民事行为能力的用户。未满 18 周岁的用户应在监护人陪同下阅读本协议并使用软件，监护人应当对未成年人的使用行为进行指导和监督。软件不含付费项目，也不会主动向未成年人收集个人信息。</p>'),
      legalSection('九、桌面歌词与浮层',
        '<p>桌面歌词会以悬浮窗形式显示在其他应用上层，仅在播放中且你开启「桌面歌词」时出现；你可以随时拖动、点击关闭，或在设置里关闭该功能。</p>'),
      legalSection('十、帮助指南与外部链接',
        '<p>「软件使用帮助指南」由第三方文档平台托管，页面内容与可用性由该平台决定。打开时软件只传递网址，不会附带你的账号或歌单数据。</p>' +
        '<p>软件内其他跳转（公众号文章、软件仓库、演示包下载地址）同样指向第三方服务，请自行判断其内容。</p>'),
      legalSection('十一、协议变更与联系',
        '<p>协议更新后会在软件内展示，继续使用视为接受更新内容。如不同意，请停止使用并卸载软件。</p>' +
        '<p>联系方式：<span class="legal-strong">cheyiem@88.com</span></p>')
    ];
  }

  function buildLegalBody(intro, sections) {
    var wrap = document.createElement('div');
    wrap.className = 'legal-page';
    wrap.innerHTML = '<div class="legal-meta"><span>生效日期：2026-12-10</span><span>适用版本：' +
      esc(APP_VERSION) + '</span></div><p class="legal-intro">' + intro + '</p>' +
      sections.join('');
    return wrap;
  }

  function openLegalPage(title, intro, sections) {
    var wrap = buildLegalBody(intro, sections);
    openPage({ title: title, body: wrap });
    return wrap;
  }

  function openAgreementPage() {
    openLegalPage('用户协议', AGREEMENT_INTRO, agreementSections());
  }

  function openPermissionPage() {
    var wrap = openLegalPage('应用权限',
      '星拾只申请实现对应功能所需的权限。除网络权限外，其余权限均由你主动开启，可随时在系统设置中关闭。',
      [
        legalSection('网络与网络状态',
          '<p><span class="legal-strong">INTERNET、ACCESS_NETWORK_STATE</span></p>' +
          '<p>用于访问解析接口、检查更新、加载公告和素材库，以及获取网络时间校验授权。关闭后软件无法正常解析。</p>'),
        legalSection('存储与文件访问',
          '<p><span class="legal-strong">MANAGE_EXTERNAL_STORAGE、WRITE_EXTERNAL_STORAGE（Android 10 及以下）</span></p>' +
          '<p>用于把解析的视频、图片、实况保存到公共目录 <span class="legal-strong">DCIM/星拾取图</span>、背景音乐保存到 <span class="legal-strong">Music/星拾取图</span>，把导出的歌单数据包写入 <span class="legal-strong">下载</span> 目录，以及查看和清理本应用创建的文件。该权限可在系统设置中关闭，关闭后仅影响公共目录的保存与查看。</p>'),
        legalSection('文件选择器',
          '<p>添加本地音频、导入歌词与导入歌单数据包时，软件通过系统文件选择器获取你选中的单个文件，不申请读取整个存储的权限，也不会遍历或上传其他文件。取消选择不会读取任何内容。</p>'),
        legalSection('悬浮窗与桌面歌词',
          '<p><span class="legal-strong">SYSTEM_ALERT_WINDOW</span></p>' +
          '<p>仅在你开启“悬浮窗功能”或“桌面歌词”时使用：前者用于在其他应用上方显示快捷粘贴、解析和保存面板，后者用于在播放时把歌词显示在其他应用上层。未开启时不使用该权限，拒绝只影响这两处浮层。</p>'),
        legalSection('安装未知应用',
          '<p><span class="legal-strong">REQUEST_INSTALL_PACKAGES</span></p>' +
          '<p>仅用于软件内下载并安装新版本。是否允许由系统安装界面决定，拒绝后不影响其他功能。</p>'),
        legalSection('通知与前台服务',
          '<p><span class="legal-strong">POST_NOTIFICATIONS、FOREGROUND_SERVICE、FOREGROUND_SERVICE_MEDIA_PLAYBACK、FOREGROUND_SERVICE_SPECIAL_USE</span></p>' +
          '<p>在悬浮窗服务或音乐播放（后台播放、通知栏媒体控制）运行时显示常驻通知，保证服务不被系统回收，并在通知栏提供播放/暂停/切歌操作。拒绝通知权限只会隐藏通知栏控制，不会影响主界面播放。</p>'),
        legalSection('振动',
          '<p><span class="legal-strong">VIBRATE</span></p>' +
          '<p>用于按钮、保存完成等轻量触感反馈，可在系统设置中关闭。</p>'),
        legalSection('音量控制',
          '<p><span class="legal-strong">MODIFY_AUDIO_SETTINGS</span></p>' +
          '<p>用于在播放器内调节系统媒体音量：拖动音量条时修改的是系统媒体音量，不会额外录音或监听麦克风。</p>'),
        legalSection('应用内浏览器',
          '<p>「软件使用帮助指南」等入口使用应用内置浏览器打开网页，复用网络权限，不额外申请权限，也不读取其他应用的浏览器数据。</p>'),
        legalSection('剪贴板',
          '<p>剪贴板不是系统权限。只有在你点击“粘贴”、长按输入框或开启“粘贴后直接解析”时，软件才读取当前剪贴板文本，不会在后台监听剪贴板。</p>'),
        legalSection('未申请的权限',
          '<p>本软件不申请相机、麦克风、通讯录、短信、通话记录、精确定位或身体传感器权限，也不读取与功能无关的个人文件。</p>')
      ]);
  }

  function openPrivacyListPage() {
    openLegalPage('个人信息收集清单',
      '本清单说明星拾在你使用过程中收集、保存和使用的信息。除实现解析、更新、公告和素材浏览所必需的请求外，开发者不运营用于集中存储你个人信息的服务器。',
      [
        legalSection('账号与接口授权',
          '<p>为实现第三方解析接口的自动注册，软件会生成随机用户名、固定密码、随机 QQ 号，并保存接口返回的 UID、KEY 和剩余点数。</p>' +
          '<p>上述信息保存在应用私有目录，仅用于登录和调用解析接口；注册与登录请求会发送至第三方接口平台。</p>'),
        legalSection('头像、昵称与个性签名',
          '<p>头像、昵称、个性签名、背景图和资料 QQ 均由你主动填写或选择。头像可从 QQ 头像、相册或默认图标中选择。</p>' +
          '<p>这些资料仅保存在本机，用于首页展示和生成分享内容，不会上传到开发者服务器。你可以随时更换或恢复默认。</p>'),
        legalSection('链接与解析内容',
          '<p>当你粘贴或输入链接时，软件会提取其中的 URL 并提交给第三方解析接口，以获取标题、封面、视频、图片和实况地址。</p>' +
          '<p>解析结果、输入记录和成功/失败状态默认仅保存在本机，可在“解析记录”或“清理软件缓存”中删除。</p>'),
        legalSection('剪贴板',
          '<p>只有在你主动点击“粘贴”、长按输入框，或开启“粘贴后直接解析”并执行粘贴时，软件才读取剪贴板文本；不会在后台持续读取或上传剪贴板内容。</p>'),
        legalSection('音乐播放与歌单',
          '<p>导入本地音频时，软件会把音频复制一份到应用私有目录用于播放，并保存歌名、歌手、时长、封面和歌词内容；添加播放直链时保存链接与歌单归属；同时记录播放次数、最近播放的歌曲顺序（最多 200 首）、播放顺序、定时播放与渐入渐出设置、播放页歌词模式与显示行数、封面样式与封面律动开关、歌词样式、音质选择、音效（EQ）、频谱外观、桌面歌词位置、缓存上限与主题配色。</p>' +
          '<p>播放列表、歌词、导入的音频副本和上述设置仅保存在本机，不会上传到开发者服务器。从播放列表删除单曲时，会同时删除这首歌在本机的音频副本；清理软件缓存不会删除播放列表，也不会删除本地歌曲的音频、歌词与封面。</p>'),
        legalSection('在线搜索与播放来源',
          '<p>开启互联网搜索服务后，你输入的搜索词、所选平台与歌曲标识会发送到对应音乐平台接口；登录状态下还会携带该平台下发的登录凭证。搜索历史不写入本地记录，仅在当前页面内使用。</p>' +
          '<p>上传的 .js 播放来源文件保存在应用私有目录，只在本地网页视图内执行，不会上传；其文件名会作为搜索范围里的播放来源名称显示。删除播放来源或卸载软件会移除该文件。</p>'),
        legalSection('音乐账号登录与扫码',
          '<p>登录音乐平台时，手机号、验证码与密码只在平台页面内提交，软件不读取、不保存密码；登录成功后仅保留平台下发的 Cookie 用于取流和会员信息展示。</p>' +
          '<p>扫码登录时，二维码由平台页面生成并显示在软件内，扫码与确认在你的手机音乐 App 内完成，软件不接触扫码凭据；你在「完成」后保存的同样只是 Cookie。清理「登录与本地存储」会退出所有音乐平台账号。</p>'),
        legalSection('评论浏览',
          '<p>打开评论区时，软件用当前歌曲的平台标识向该平台请求评论列表，内容只在本次浏览中显示，不写入本地存储，也不会替你发布、点赞或回复。</p>'),
        legalSection('主题与界面设置',
          '<p>浅色/深色/跟随系统的选择、十种主题配色、主页 logo 的位置与大小、频谱外观、桌面歌词的字号与位置，都只保存在本机，用于恢复你的界面偏好，不上传、不用于统计。</p>'),
        legalSection('歌单数据包导入导出',
          '<p>导出歌单时，软件把你选中歌单的封面、名称、介绍、歌曲顺序、歌名、歌手、歌词以及本地音频文件打包写入系统下载目录，文件名由歌单名称与导出时间生成。</p>' +
          '<p>导入歌单时，软件只读取你在系统文件选择器中选中的 <span class="legal-strong">.xsmusic</span> 文件，在本地解压后把歌曲写入应用私有目录；未被选中的文件不会被读取。</p>' +
          '<p>打包与解压全部在本机完成，数据包不会上传到开发者服务器，也不会被用于统计。</p>'),
        legalSection('帮助指南',
          '<p>点击「软件使用帮助指南」时，软件把固定网址交给应用内置浏览器打开，不携带你的账号、歌单、链接或解析记录。文档页面由第三方平台托管，其访问日志由该平台按其隐私政策处理。</p>'),
        legalSection('使用统计与日志',
          '<p>软件在本机记录解析次数、成功/失败次数、粘贴/清空次数、接口更换次数、软件打开次数和授权次数，用于在“使用统计”中展示。统计不会上传。</p>'),
        legalSection('设备与存储信息',
          '<p>“清理软件缓存”会读取本应用的缓存大小、公共存储的已用/可用空间以及本应用创建的文件数量。软件不收集设备唯一标识、IMEI、MAC 地址、通讯录或位置信息。</p>'),
        legalSection('第三方共享',
          '<p>解析链接会发送给第三方解析接口；更新清单、公告和素材列表从 Gitee 仓库加载；打开公众号文章时会跳转微信；「软件使用帮助指南」在应用内置浏览器中加载飞书文档页面。除上述必要请求外，软件不会向第三方出售或共享你的个人信息。</p>'),
        legalSection('保存期限与删除',
          '<p>本地资料和缓存会一直保存在设备上，直到你手动清理、恢复默认或卸载软件。卸载会删除应用私有目录中的数据（含播放列表、歌词与导入音频副本）；已保存到公共目录的文件和导出的 .xsmusic 数据包需另行删除。</p>' +
          '<p>“清理软件缓存”分三组：临时无用缓存清理网页缓存、登录数据、资料图片、壁纸、短链接和公告网页代码；在线歌曲缓存单独一组，清理在线音频、在线歌词与封面，播放列表与本地歌曲保留；全部数据缓存另外清理解析记录、素材列表和已保存素材。</p>' +
          '<p>音乐缓存受“缓存设置”里的上限约束，超出上限时会先删除最久没播放的缓存；这部分淘汰只发生在本机，不需要你手动清理。</p>'),
        legalSection('你的权利与联系',
          '<p>你可以通过“资料设置”修改资料，通过“清理软件缓存”删除解析记录、授权缓存、在线歌曲缓存、素材与保存素材；播放列表和本地歌曲不会被清理。如对个人信息处理有疑问，请联系：<span class="legal-strong">cheyiem@88.com</span></p>')
      ]);
  }

  function openFeatureGuide() {
    var body = document.createElement('div');
    body.className = 'feature-guide';
    body.innerHTML = '<section><h3>短视频解析</h3><p>粘贴分享链接后解析视频、图片、实况与封面，支持保存到本地；解析背景音乐可直接用作播放素材。</p></section>' +
      '<section><h3>热门素材</h3><p>浏览星拾素材库，可按分类筛选、搜索，也可以直接粘贴链接寻找同款。</p></section>' +
      '<section><h3>音乐播放与歌单</h3><p>导入本地音频或添加播放直链，支持歌单、封面与歌词编辑、定时播放、渐入渐出和后台播放通知控制。列表页长按任意歌曲进入多选，可批量删除；长按后上下拖动即可手动排序，松手后序号自动重排。播放页右上角“更多”可调整定时、渐入渐出与歌词设置。</p>' +
      '<button class="button demo-download-button" type="button" data-demo-download>' + icon('download') + '下载演示包</button></section>' +
      '<section><h3>封面样式与律动</h3><p>播放页「更多 - 封面设置」可切换方形、圆形、全屏和黑胶四种封面：圆形与黑胶在播放时会跟着唱片旋转，黑胶只显示旋转的唱片。全屏与黑胶不参与封面律动，切过去会自动关闭律动，避免动画打架。</p></section>' +
      '<section><h3>播放页歌词</h3><p>「更多 - 播放页歌词设置」可选滚动播放或 K歌模式：滚动时按当前句居中滚动，行数可设自适应、单行、三行、五或七行；K歌模式固定两行槽位，第一句在左、第二句在右，后面按奇偶替换这两行，不滚动也不位移。歌词会按字符逐个唱亮。</p></section>' +
      '<section><h3>最近播放与缓存设置</h3><p>播放列表顶部有「最近播放」，自动记录最近 200 首和播放次数。点它右侧的三个点，菜单最后一项是「缓存设置」：可按首数（100–2000，默认 200）或文件体积（100MB–64GB，默认 2GB）限制缓存，超出上限先淘汰最久没播放的内容。</p></section>' +
      '<section><h3>离线模式</h3><p>没有网络时，软件只保留音乐与设置，解析、保存、素材等需要联网的页面自动隐藏；恢复网络后重新出现，不需要重启软件。</p></section>' +
      '<section><h3>歌词编辑</h3><p>歌曲「更多 - 编辑歌曲 - 编辑歌词」里可以逐行编辑歌词，支持导入导出 .lrc；页面顶部有迷你播放条，能拖动进度、播放与暂停，进入编辑页会自动暂停，播放时单曲循环不自动切歌。</p></section>' +
      '<section><h3>歌单数据包</h3><p>在播放列表页点歌单右侧的更多，可把整个歌单导出为 .xsmusic 数据包（含封面、名称、介绍、歌曲顺序、歌词与本地音频），文件保存在系统下载目录；导入时选择 .xsmusic 文件即可新增一个歌单，重名会自动加编号。</p></section>' +
      '<section><h3>本地保存</h3><p>解析结果可单条保存，全部内容支持多选保存和分享。</p></section>' +
      '<section><h3>清理软件缓存</h3><p>“清理软件缓存”分三组：临时无用缓存清理网页缓存、登录数据、资料图片、壁纸、短链接和公告网页代码；在线歌曲缓存单独一组，清理在线音频、在线歌词与封面，播放列表和本地歌曲原样保留；全部数据缓存另外清理解析记录、素材列表和已保存素材。</p></section>' +
      '<section><h3>在线搜索</h3><p>在「功能设置 - 互联网搜索服务」开启后，播放列表页顶部会出现在线搜索框。点右侧范围可以先选平台（QQ音乐、网易云、酷我、酷狗、咪咕）或导入其他付费平台的播放来源文件；输入歌名搜索，点结果直接播放或加进当前歌单。未登录时也能搜索，能否播放取决于平台与会员权益。</p></section>' +
      '<section><h3>桌面歌词</h3><p>播放页「更多」里开启桌面歌词后，歌词会浮在其他应用上层：点圆点切换关闭态、点「×」收起，长按拖动可以换位置，正文与译文分两行显示。</p></section>' +
      '<section><h3>频谱</h3><p>播放页「更多 - 频谱设置」里能切换音波、音波2、波浪、细雪等样式，也可以整体关闭；面板顶部按当前样式实时预览，预览和播放页用的是同一套绘制。</p></section>' +
      '<section><h3>音效与音质</h3><p>歌曲信息右侧可以切音效（原声、流行、摇滚、重低音、人声、自定义）和音质（自动、母带、无损、高品、标准）。自定义 EQ 支持 10 段增益调节，也能在预设基础上微调并保存。</p></section>' +
      '<section><h3>评论区</h3><p>播放页标题右侧的评论按钮会打开当前歌曲的评论；若这首歌来自不提供评论的渠道，会自动展示它在其他平台的评论区，并在顶部说明来源。</p></section>' +
      '<section><h3>视频封面</h3><p>导入本地视频作为音频时，软件会把视频首帧当作封面；封面会跟随主题色做模糊铺底，也可以长按封面手动更换。</p></section>' +
      '<section><h3>主题配色</h3><p>「主题外观」提供浅色/深色/跟随系统三种模式，以及液态玻璃、经典蓝、薄荷绿、柔紫、樱花粉、暖橙、雾蓝、青瓷、藕荷、沙金十种配色。</p></section>' +
      '<section><h3>使用帮助</h3><p>设置页顶部的“软件使用帮助指南”会在应用内置浏览器里打开图文说明，包含解析、保存、音乐与歌单的操作步骤和常见问题。</p></section>' +
      '<section><h3>迷你播放条</h3><p>在播放页「更多」里打开后，离开播放页也会在右下角保留一枚玻璃胶囊：封面、播放/暂停，拖动可换位置，点封面回到播放页，双击回到右下角；播放页里自动隐藏。</p></section>' +
      '<section><h3>音乐账号登录</h3><p>「功能设置 - 音乐账号」里可以选择平台。网易云/芸芸默认打开手机版登录页，支持手机号+验证码；也可以点「扫码登录」按提示切到电脑版显示二维码，用对应 App 扫码，成功后点右上角「完成」保存登录状态。</p></section>' +
      '<section><h3>Windows 桌面版</h3><p>星拾 Windows 端项目已建立（gitee.com/dingyiyun/star-pick-pc），目前尚未发布。桌面版为独立程序，歌单与数据不自动同步。</p></section>',
      '<section><h3>悬浮窗</h3><p>开启悬浮窗后，可以在其他应用上方快速粘贴、解析和保存。</p></section>';
    body.addEventListener('click', function (event) {
      if (!event.target.closest('[data-demo-download]')) return;
      event.stopPropagation();
      musicDemoDownloadFlow();
    });
    openPage({ title: '功能介绍', body: body });
  }

  function openChangelog() {
    var wrap = document.createElement('div');
    wrap.className = 'changelog-list';
    CHANGELOG.forEach(function (entry) {
      var current = entry.version === APP_VERSION;
      var item = document.createElement('section');
      item.className = 'changelog-item' + (current ? ' current' : '');
      var head = document.createElement('div');
      head.className = 'changelog-head';
      head.innerHTML = '<span class="changelog-version">' + esc(entry.version) + '</span>' +
        (current ? '<span class="changelog-current">当前版本</span>' : '');
      var list = document.createElement('ul');
      list.className = 'changelog-notes';
      entry.notes.forEach(function (note) {
        var line = document.createElement('li');
        if (/^【.+】$/.test(note)) line.className = 'changelog-section';
        line.textContent = note;
        list.appendChild(line);
      });
      item.appendChild(head);
      item.appendChild(list);
      wrap.appendChild(item);
    });
    openSheet({
      title: '更新日志',
      body: wrap
    });
  }

  function openDebugPage() {
    var wrap = document.createElement('div');
    var api = state.data.api || {};
    wrap.innerHTML = '<div class="settings-group" style="margin-top:8px">' +
      '<div class="debug-row"><span>用户名</span><span>' + esc(api.username || '未注册') + '</span></div>' +
      '<div class="debug-row"><span>密码</span><span>11111</span></div>' +
      '<div class="debug-row"><span>QQ</span><span>' + esc(api.qq || '-') + '</span></div>' +
      '<div class="debug-row"><span>UID</span><span>' + esc(api.uid || '-') + '</span></div>' +
      '<div class="debug-row"><span>KEY</span><span>' + esc(api.key || '-') + '</span></div>' +
      '<div class="debug-row"><span>剩余点数</span><span>' + esc(api.points == null ? '-' : api.points) + '</span></div>' +
      '<div class="debug-row"><span>状态</span><span>' + esc(api.status || '未知') + '</span></div>' +
      '</div>' +
      '<p class="setting-group-title">手动配置</p>' +
      '<input class="debug-input" id="debugUid" placeholder="UID" value="' + esc(api.uid || '') + '">' +
      '<input class="debug-input" id="debugKey" placeholder="KEY" value="' + esc(api.key || '') + '">' +
      '<div class="auth-actions"><button class="button" id="debugRefresh" type="button">刷新点数</button>' +
      '<button class="button primary" id="debugSave" type="button">保存手动配置</button></div>' +
      '<p class="panel-desc" style="margin-top:12px">该页面仅用于接口测试，正式使用无需进入。</p>';
    openPage({ title: '接口调试', body: wrap });
    $('#debugRefresh', wrap).addEventListener('click', async function () {
      try {
        await refreshAccount(true);
        toast('点数已刷新');
        closePage();
        openDebugPage();
      } catch (error) {
        toast(error.message || '刷新失败');
      }
    });
    $('#debugSave', wrap).addEventListener('click', function () {
      if (!state.data.api) state.data.api = {};
      var uidValue = $('#debugUid', wrap).value.trim();
      var keyValue = $('#debugKey', wrap).value.trim();
      if (!uidValue || !keyValue) {
        toast('UID 和 KEY 不能为空');
        return;
      }
      state.data.api.uid = uidValue;
      state.data.api.key = keyValue;
      state.data.api.checkedAt = now();
      persist();
      toast('配置已保存');
    });
  }

  // ---------------- logs and records ----------------

  function openLogsSheet() {
    var logs = state.data.logs;
    var cells = [
      ['点击解析', logs.parseClicks], ['成功次数', logs.success],
      ['失败次数', logs.fail], ['点击粘贴', logs.pasteClicks],
      ['点击清空', logs.clearClicks], ['接口更换', logs.apiChanges],
      ['软件打开', logs.opens], ['授权次数', logs.authCount]
    ];
    var body = '<div class="log-grid">' + cells.map(function (cell) {
      return '<div class="log-cell"><span class="log-label">' + esc(cell[0]) + '</span><span class="log-value">' + esc(cell[1]) + '</span></div>';
    }).join('') + '</div>' +
      '<div class="log-success"><p class="log-success-title">成功解析内容</p><div class="log-success-grid">' +
      '<div><strong>' + esc(logs.image || 0) + '</strong>图片</div>' +
      '<div><strong>' + esc(logs.video || 0) + '</strong>视频</div>' +
      '<div><strong>' + esc(logs.live || 0) + '</strong>动图</div></div></div>' +
      '<details class="log-extra"><summary>展开更多</summary><p class="panel-desc">接口剩余点数：' +
      esc(state.data.api && state.data.api.points != null ? state.data.api.points : '-') + '</p></details>';
    openSheet({ title: '使用统计', body: body });
  }

  function openRecordsSheet() {
    var onlySuccess = false;
    var body = document.createElement('div');
    function render() {
      var records = state.data.records.filter(function (record) {
        return !onlySuccess || record.success;
      });
      body.innerHTML = '<div class="record-filter"><button class="chip' + (onlySuccess ? ' is-active' : '') +
        '" id="recordSuccessOnly" type="button">仅看成功</button></div>';
      if (!records.length) {
        body.innerHTML += emptyState('暂无解析记录', 'list');
      } else {
        body.innerHTML += '<div class="record-list">' + records.map(function (record) {
          return '<div class="record-item">' +
            '<div class="record-head"><span class="record-status' + (record.success ? '' : ' fail') + '">' +
            icon(record.success ? 'check' : 'info') + (record.success ? '解析成功' : '解析失败') + '</span>' +
            '<span class="record-time">' + esc(fmtDate(record.at)) + '</span></div>' +
            '<p class="record-text">' + esc(record.input || record.url || '-') + '</p>' +
            '</div>';
        }).join('') + '</div>';
      }
      $('#recordSuccessOnly', body).addEventListener('click', function () {
        onlySuccess = !onlySuccess;
        render();
      });
    }
    render();
    openSheet({ title: '解析记录', body: body });
  }

  // ---------------- local saves ----------------

  function openAllSaves() {
    var modal = createModal({
      title: '本地保存',
      wide: true,
      dismissible: true,
      body: ''
    });
    var currentFolder = null;
    state.refreshSavesModal = function () {
      if (currentFolder) showFolder(currentFolder);
      else showFolders();
    };
    var closeSaves = modal.close;
    modal.close = function (immediate) {
      state.refreshSavesModal = null;
      closeSaves(immediate);
    };

    function allSaves() {
      return state.data.saves.slice().sort(function (a, b) {
        return Number(b.savedAt) - Number(a.savedAt);
      });
    }

    function toolbar() {
      return '<div class="sheet-toolbar"><span class="panel-desc">图片视频保存到 DCIM/星拾取图，背景音乐保存到 Music/星拾取图</span>' +
        '<button class="text-button" type="button" id="savesOpenDir">' + icon('folder', 'icon-14') + '查看目录</button></div>';
    }

    function bindDir() {
      var button = $('#savesOpenDir', modal.body);
      if (button) {
        button.addEventListener('click', function () {
          if (!Native.openDirectory()) toast('未找到保存目录');
        });
      }
    }

    function showFolders() {
      currentFolder = null;
      var saves = allSaves();
      var title = $('.modal-title', modal.box);
      if (title) title.textContent = '本地保存';
      if (!saves.length) {
        modal.body.innerHTML = toolbar() + emptyState('暂无保存内容', 'folder');
        bindDir();
        return;
      }
      var groups = new Map();
      saves.forEach(function (item) {
        var key = fmtDay(item.savedAt);
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(item);
      });
      var cards = Array.from(groups.keys()).map(function (key) {
        var list = groups.get(key);
        var first = list[0];
        var cover = first.thumb && /^data:image\//.test(first.thumb)
          ? '<img class="folder-cover" src="' + esc(first.thumb) + '" alt="">'
          : '<div class="folder-cover placeholder">' + icon('folder', 'icon-18') + '</div>';
        return '<button class="folder-card" type="button" data-folder="' + esc(key) + '">' + cover +
          '<span class="folder-name">' + esc(dayLabel(key)) + '<span class="folder-count">' + list.length + ' 项</span></span>' +
          '</button>';
      }).join('');
      modal.body.innerHTML = toolbar() + '<div class="folder-grid">' + cards + '</div>';
      bindDir();
      $$('[data-folder]', modal.body).forEach(function (button) {
        button.addEventListener('click', function () {
          showFolder(button.dataset.folder);
        });
      });
    }

    function showFolder(key) {
      currentFolder = key;
      var list = allSaves().filter(function (save) { return fmtDay(save.savedAt) === key; });
      var title = $('.modal-title', modal.box);
      if (title) title.textContent = '本地保存 · ' + dayLabel(key);
      modal.body.innerHTML = toolbar() +
        '<button class="text-button" type="button" id="folderBack" style="margin:4px 0 8px">' +
        icon('chevron', 'icon-14') + '返回文件夹</button>' +
        '<div class="save-list">' + list.map(saveItemHtml).join('') + '</div>';
      bindDir();
      var back = $('#folderBack', modal.body);
      if (back) {
        var backIcon = $('.icon', back);
        if (backIcon) backIcon.style.transform = 'rotate(180deg)';
        back.addEventListener('click', showFolders);
      }
    }

    modal.body.addEventListener('click', function (event) {
      var importButton = event.target.closest('[data-import]');
      if (importButton) {
        var importItem = state.data.saves.find(function (save) { return save.id === importButton.dataset.import; });
        if (importItem) importSaveToMusic(importItem);
        return;
      }
      var openButton = event.target.closest('[data-open]');
      if (openButton) {
        var item = state.data.saves.find(function (save) { return save.id === openButton.dataset.open; });
        if (item) openSaved(item);
        return;
      }
      var deleteButton = event.target.closest('[data-del]');
      if (deleteButton) {
        var folder = currentFolder;
        deleteSave(deleteButton.dataset.del);
        if (folder) showFolder(folder);
        else showFolders();
        return;
      }
      var dirButton = event.target.closest('[data-dir]');
      if (dirButton) {
        if (!Native.openDirectory()) toast('未找到保存目录');
      }
    });

    showFolders();
  }

  function openSaved(item) {
    if (!item) return;
    if (!item.uri) {
      toast('文件地址不可用');
      return;
    }
    if (!Native.openFile(item.uri)) toast('没有可打开该文件的应用');
  }

  async function importSaveToMusic(item) {
    if (!item) return;
    if (playlistEntries().length >= MUSIC_LIMIT) {
      toast('播放列表最多 ' + MUSIC_LIMIT + ' 首');
      return;
    }
    var source = String(item.uri || item.path || '');
    if (!source) {
      toast('文件地址不可用');
      return;
    }
    if (playlistEntries().some(function (entry) { return entry.importKey === source; })) {
      toast('该音频已在播放列表中');
      return;
    }
    var draftTitle = String(item.title || item.name || '').replace(/\.[^.]+$/, '') || '未命名音频';
    openSongInfoSheet({ title: draftTitle, artist: '', cover: item.thumb || '' }, function (edited) {
      performImportSaveToMusic(item, source, edited);
    }, { draft: true });
  }

  async function performImportSaveToMusic(item, source, edited) {
    var result;
    try {
      result = await nativeAsync('importSavedAudio', [source], null, 300000);
    } catch (error) {
      toast(error && error.message ? error.message : '导入失败');
      return;
    }
    if (!result || result.ok === false) {
      toast((result && result.error) || '导入失败');
      return;
    }
    var name = String(result.name || item.name || '');
    var title = String((edited && edited.title) || result.title || item.title || name.replace(/\.[^.]+$/, '') || '未命名音频');
    var artist = String((edited && edited.artist) || result.artist || item.artist || '');
    var cover = String((edited && edited.cover) || '');
    var first = playlistEntries().length === 0;
    var entry = {
      id: uid(),
      listId: musicListCurrent().id,
      title: title,
      artist: artist,
      cover: cover,
      source: 'local',
      path: String(result.path || ''),
      src: '',
      name: name,
      lyrics: '',
      duration: Number(result.duration) || 0,
      addedAt: Date.now(),
      importKey: source
    };
    playlistEntries().push(entry);
    musicDeepAnalyzeEntry(entry);
    if (first) musicSettings().currentId = entry.id;
    persist();
    musicRefresh();
    toast('已导入播放列表');
    if (first) musicLoad(entry);
  }

  async function deleteSave(id) {
    var item = state.data.saves.find(function (save) { return save.id === id; });
    if (!item) return;
    var title = item.title || item.name || '未命名作品';
    var confirmed = await dialogConfirm({
      title: '删除保存',
      message: '《' + title + '》将被删除保存记录和源文件，无法恢复',
      confirmText: '删除',
      danger: true
    });
    if (!confirmed) return;
    var result = await removeSavedFile(item);
    if (result && result.ok === false && result.deleted !== true) {
      toast((result.error || '无法删除源文件') + '，保存记录未删除');
      if (state.savesView) renderSavesPage(state.savesView);
      return;
    }
    state.data.saves = state.data.saves.filter(function (save) { return save.id !== id; });
    persist();
    renderSaves();
    if (state.savesView) renderSavesPage(state.savesView);
    toast(result && result.existed === false ? '源文件不存在，保存记录已删除' : '已删除保存记录和源文件');
  }

  async function removeSavedFile(item) {
    var source = String(item.uri || '');
    var path = String(item.path || item.secondaryPath || '');
    try {
      return await nativeAsync('deleteSavedFile', [source, path], null, 60000);
    } catch (error) {
      return { ok: false, error: error && error.message ? error.message : '删除失败' };
    }
  }

  function savesExitSelect(entry) {
    saveSelectReset();
    if (entry) renderSavesPage(entry);
  }

  async function savesDeleteSelected(entry) {
    var ids = Object.keys(saveSelect.ids).filter(function (id) { return saveSelect.ids[id]; });
    if (!ids.length) {
      toast('请选择要删除的保存');
      return;
    }
    var confirmed = await dialogConfirm({
      title: '删除保存',
      message: '将删除选中的 ' + ids.length + ' 项保存记录和源文件，无法恢复',
      confirmText: '删除',
      danger: true
    });
    if (!confirmed) return;
    var removed = 0;
    var failed = 0;
    var missing = 0;
    for (var i = 0; i < ids.length; i++) {
      var item = state.data.saves.find(function (save) { return save.id === ids[i]; });
      if (!item) continue;
      var result = await removeSavedFile(item);
      if (result && result.ok === false && result.deleted !== true) { failed++; continue; }
      if (result && result.existed === false) missing++;
      state.data.saves = state.data.saves.filter(function (save) { return save.id !== ids[i]; });
      removed++;
    }
    persist();
    savesExitSelect(entry);
    renderSaves();
    if (state.savesView) renderSavesPage(state.savesView);
    if (!removed && failed) toast('删除失败，请稍后重试');
    else if (failed) toast('已删除 ' + removed + ' 项，' + failed + ' 项删除失败');
    else if (missing === removed) toast('源文件不存在，已删除 ' + removed + ' 项保存记录');
    else toast('已删除 ' + removed + ' 项保存记录和源文件');
  }

  function closeMediaViewer() {
    var viewer = document.getElementById('mediaViewer');
    if (!viewer) return;
    var video = viewer.querySelector('video');
    if (video) {
      video.pause();
      video.removeAttribute('src');
      video.load();
    }
    viewer.remove();
    document.body.classList.remove('media-view-open');
  }

  function openMediaViewer(item) {
    if (!item) return;
    closeMediaViewer();
    var kind = item.kind === 'live' || item.kind === 'video' ? 'video' : 'image';
    var src = kind === 'video' ? playbackUrl(item.url, 'video') : playbackUrl(item.url || item.cover, 'image');
    var poster = item.cover ? playbackUrl(item.cover, 'image') : '';
    var live = item.kind === 'live';
    var media = kind === 'video'
      ? '<video src="' + esc(src) + '"' + (poster ? ' poster="' + esc(poster) + '"' : '') +
        ' playsinline preload="auto"' + (live ? ' muted loop autoplay' : '') + '></video>' +
        '<button class="media-viewer-play" type="button" aria-label="播放"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></button>'
      : '<img src="' + esc(src) + '" alt="">';
    var viewer = document.createElement('div');
    viewer.className = 'media-viewer';
    viewer.id = 'mediaViewer';
    viewer.innerHTML = '<button class="media-viewer-close" type="button" aria-label="关闭">' + icon('close') + '</button>' +
      '<div class="media-viewer-stage">' + media + '</div>' +
      '<p class="media-viewer-title">' + esc(item.title || '素材预览') + '</p>';
    document.body.appendChild(viewer);
    document.body.classList.add('media-view-open');
    viewer.addEventListener('click', function (event) {
      if (event.target === viewer || event.target.closest('.media-viewer-close')) closeMediaViewer();
    });
    var viewerVideo = viewer.querySelector('video');
    if (viewerVideo) {
      var viewerPlay = viewer.querySelector('.media-viewer-play');
      function syncViewerPlay() {
        if (viewerPlay) viewerPlay.classList.toggle('is-playing', !viewerVideo.paused && !viewerVideo.ended);
      }
      viewerVideo.addEventListener('play', syncViewerPlay);
      viewerVideo.addEventListener('pause', syncViewerPlay);
      viewerVideo.addEventListener('ended', syncViewerPlay);
      viewerVideo.addEventListener('error', function () {
        var direct = rawFromProxy(viewerVideo.getAttribute('src'));
        if (direct && viewerVideo.dataset.directRetry !== '1') {
          viewerVideo.dataset.directRetry = '1';
          viewerVideo.src = direct;
          try { viewerVideo.play(); } catch (err) {}
          return;
        }
        notifyPlaybackError(viewerVideo.src);
      });
      function toggleViewerPlay(event) {
        if (event) event.stopPropagation();
        if (viewerVideo.paused) {
          var p = viewerVideo.play();
          if (p && p.catch) p.catch(function () {});
        } else {
          viewerVideo.pause();
        }
      }
      viewerVideo.addEventListener('click', toggleViewerPlay);
      if (viewerPlay) viewerPlay.addEventListener('click', toggleViewerPlay);
      syncViewerPlay();
    }
  }

  function shortLinkKey(url) {
    return String(url || '').trim();
  }

  function cachedShortLink(url) {
    var key = shortLinkKey(url);
    if (!key) return '';
    var list = Array.isArray(state.data.shortLinks) ? state.data.shortLinks : [];
    var hit = null;
    var alive = [];
    list.forEach(function (entry) {
      if (!entry || !entry.shortUrl || now() - Number(entry.at) >= 2 * HOUR) return;
      alive.push(entry);
      if (entry.url === key) hit = entry;
    });
    if (alive.length !== list.length) state.data.shortLinks = alive;
    return hit ? String(hit.shortUrl) : '';
  }

  function rememberShortLink(url, shortUrl) {
    var key = shortLinkKey(url);
    if (!key || !shortUrl) return;
    var list = (Array.isArray(state.data.shortLinks) ? state.data.shortLinks : []).filter(function (entry) {
      return entry && entry.url !== key && now() - Number(entry.at) < 2 * HOUR;
    });
    list.unshift({ url: key, shortUrl: String(shortUrl), at: now() });
    state.data.shortLinks = list.slice(0, 20);
    persistSoon();
  }

  async function requestShortLink(url) {
    var cached = cachedShortLink(url);
    if (cached) return cached;
    var payload = {
      url: String(url || ''),
      expire: 7,
      custom_code: '',
      password: '',
      ua_stay: 1,
      ua_plan: ['IOS', 'Android', 'PC', 'other'],
      site_id: 1
    };
    var result = await nativeAsync('httpRequest', [
      'POST',
      'https://suo.run/api/v1/generate',
      JSON.stringify(payload),
      'application/json',
      '{}'
    ]);
    if (!result || !result.ok || Number(result.status) < 200 || Number(result.status) >= 300) {
      throw new Error('短链接服务不可用');
    }
    var data = JSON.parse(result.body || '{}');
    if (Number(data.code) !== 1 || !data.data || !data.data.short_url) {
      throw new Error((data && data.msg) || '短链接生成失败');
    }
    var shortUrl = String(data.data.short_url);
    rememberShortLink(url, shortUrl);
    return shortUrl;
  }

  function shareTypeName(item, counters) {
    var kind = item.kind || 'image';
    var key = kind === 'live' ? 'live' : (kind === 'video' ? 'video' : (kind === 'cover' ? 'cover' : 'image'));
    counters[key] = (counters[key] || 0) + 1;
    var label = key === 'live' ? '动图' : (key === 'video' ? '视频' : (key === 'cover' ? '封面' : '图片'));
    return label + counters[key];
  }

  async function shareSelectedMaterials(chosen, title) {
    var counters = { live: 0, video: 0, image: 0, cover: 0 };
    var lines = [];
    var header = '我通过「星拾」软件分享以下素材给你，素材仅2小时内有效，请尽快保存：\n' +
      '标题：' + String(title || '星拾') + '\n' +
      '==========';
    var footer = '==========\n' +
      '“星拾”可通过「gitee.com/dingyiyun/Star-Pick」下载。';
    try {
      for (var i = 0; i < chosen.length; i++) {
        showParsingOverlay('正在生成分享链接', (i + 1) + '/' + chosen.length);
        var item = chosen[i];
        var shortUrl = await requestShortLink(item.url);
        var typeName = shareTypeName(item, counters);
        lines.push('「' + (i + 1) + '」：「' + typeName + '」：' + shortUrl + '。');
      }
    } finally {
      hideParsingOverlay();
    }
    var text = header + '\n' + lines.join('\n') + '\n' + footer;
    var shared = false;
    try { shared = !!Native.shareText(text); } catch (error) { shared = false; }
    if (!shared) toast('没有可用的分享应用');
  }

  function openContentSheet(focusItem) {
    if (!state.currentResult) return;
    var items = state.currentResult.allItems || state.currentResult.items || [];
    var selected = new Set();
    var sharing = false;
    if (focusItem) {
      var focusIndex = items.indexOf(focusItem);
      if (focusIndex < 0) {
        focusIndex = items.findIndex(function (item) {
          return item.kind === focusItem.kind && item.url === focusItem.url;
        });
      }
      if (focusIndex >= 0) selected.add(focusIndex);
    }
    var activeFilter = 'all';
    var filterTabs = [
      { key: 'all', label: '全部' },
      { key: 'live', label: '动图' },
      { key: 'video', label: '视频' },
      { key: 'image', label: '图片' },
      { key: 'music', label: '音乐' },
      { key: 'cover', label: '封面' }
    ];

    function categoryOf(item) {
      if (item.kind === 'live') return 'live';
      if (item.kind === 'video') return 'video';
      if (item.kind === 'music') return 'music';
      if (item.kind === 'cover') return 'cover';
      return 'image';
    }
    function kindLabel(kind) {
      if (kind === 'live') return '动图';
      if (kind === 'video') return '视频';
      if (kind === 'music') return '音乐';
      if (kind === 'cover') return '封面';
      return '图片';
    }
    function kindIcon(kind) {
      if (kind === 'live') return 'live';
      if (kind === 'video') return 'video';
      if (kind === 'music') return 'music';
      return 'image';
    }

    var body = document.createElement('div');
    body.className = 'content-browser';
    body.innerHTML = '<div class="content-tabs" role="tablist" aria-label="内容分类">' +
      filterTabs.map(function (tab) {
        return '<button class="content-tab' + (tab.key === 'all' ? ' is-active' : '') + '" type="button" role="tab" ' +
          'aria-selected="' + (tab.key === 'all' ? 'true' : 'false') + '" data-filter="' + tab.key + '">' + tab.label + '</button>';
      }).join('') +
      '<span class="content-tab-indicator" aria-hidden="true"></span></div>' +
      '<div class="content-grid" id="contentGrid"></div>';

    var fab = document.createElement('div');
    fab.className = 'content-fab';
    fab.innerHTML = '<div class="content-fab-menu" id="contentFabMenu" hidden>' +
      '<button type="button" data-batch="background" id="contentSetBackground" hidden>' + icon('image') + '<span>设置为背景</span></button>' +
      '<button type="button" data-batch="all">' + icon('check') + '<span>全选素材</span></button>' +
      '<button type="button" data-batch="none">' + icon('close') + '<span>取消全选</span></button>' +
      '<button type="button" data-batch="invert">' + icon('refresh') + '<span>反选素材</span></button>' +
      '<button type="button" data-batch="share">' + icon('share') + '<span>分享素材</span></button>' +
      '<button type="button" data-batch="copy" id="contentCopyDirect" hidden>' + icon('link') + '<span>复制直联</span></button></div>' +
      '<div class="content-fab-row">' +
      '<button class="content-save-main" id="contentSaveMain" type="button"></button>' +
      '<button class="content-fab-toggle" id="contentFabToggle" type="button" aria-label="更多保存操作" aria-expanded="false">' +
      icon('chevron') + '</button></div>';

    var grid = $('#contentGrid', body);
    var tabButtons = $$('.content-tab', body);
    var indicator = $('.content-tab-indicator', body);
    var saveMain = $('#contentSaveMain', fab);
    var fabToggle = $('#contentFabToggle', fab);
    var fabMenu = $('#contentFabMenu', fab);

    function visibleIndices() {
      return items.map(function (item, index) { return index; }).filter(function (index) {
        return activeFilter === 'all' || categoryOf(items[index]) === activeFilter;
      });
    }

    function thumbFor(item) {
      if (item.kind === 'video') return item.cover || '';
      if (item.kind === 'live') return item.cover || '';
      if (item.kind === 'music') return item.cover || '';
      return item.url || '';
    }

    function cardHtml(item, index) {
      var kind = categoryOf(item);
      var label = kindLabel(kind);
      var thumb = thumbFor(item);
      var image = thumb ? '<img src="' + esc(playbackUrl(thumb, 'image')) + '" alt="" loading="lazy" onerror="this.remove()">' : '';
      return '<button class="content-card' + (selected.has(index) ? ' is-selected' : '') + '" type="button" ' +
        'data-index="' + index + '" aria-pressed="' + (selected.has(index) ? 'true' : 'false') + '">' +
        '<span class="content-preview">' + image +
        '<span class="content-preview-fallback">' + icon(kindIcon(kind)) + '</span>' +
        '<span class="content-select-mark">' + icon('check') + '</span></span>' +
        '<span class="content-meta"><span class="content-card-kind">' + label + ' ' + (Number(item.index) || index + 1) + '</span>' +
        '<span class="content-card-title">' + esc(item.title || '未命名内容') + '</span></span></button>';
    }

    function syncIndicator() {
      var active = tabButtons.filter(function (button) { return button.classList.contains('is-active'); })[0];
      if (!active || !active.offsetWidth) return;
      var width = 28;
      indicator.style.left = (active.offsetLeft + (active.offsetWidth - width) / 2) + 'px';
      indicator.style.width = width + 'px';
    }

    function syncActions() {
      saveMain.disabled = selected.size === 0;
      saveMain.innerHTML = icon('download') + '<span>保存选中</span><span class="content-save-count">' + selected.size + '</span>';
      var copyDirect = $('#contentCopyDirect', fabMenu);
      if (copyDirect) copyDirect.hidden = !(selected.size === 1 && state.data.settings.copyLink);
      var setBackground = $('#contentSetBackground', fabMenu);
      if (setBackground) setBackground.hidden = !backgroundCandidate(visibleIndices());
    }

    function backgroundCandidate(shown) {
      if (selected.size !== 1) return null;
      var index = Array.from(selected)[0];
      if (shown.indexOf(index) < 0) return null;
      var item = items[index];
      return item && item.kind === 'image' ? { item: item, index: index } : null;
    }

    function renderGrid() {
      var shown = visibleIndices();
      var gridHtml = shown.length ? shown.map(function (index) {
        return cardHtml(items[index], index);
      }).join('') : '<div class="content-empty">当前分类暂无内容</div>';
      grid.innerHTML = gridHtml;
      $$('.content-card', grid).forEach(function (card) {
        var pressTimer = 0;
        var longPressed = false;
        var startX = 0;
        var startY = 0;
        card.addEventListener('pointerdown', function (event) {
          if (event.pointerType === 'mouse' && event.button !== 0) return;
          longPressed = false;
          startX = event.clientX;
          startY = event.clientY;
          pressTimer = setTimeout(function () {
            longPressed = true;
            if (navigator.vibrate) navigator.vibrate(12);
            openMediaViewer(items[Number(card.dataset.index)]);
          }, 520);
        });
        card.addEventListener('pointermove', function (event) {
          if (Math.abs(event.clientX - startX) > 10 || Math.abs(event.clientY - startY) > 10) {
            clearTimeout(pressTimer);
          }
        });
        ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (name) {
          card.addEventListener(name, function () {
            clearTimeout(pressTimer);
          });
        });
        card.addEventListener('click', function (event) {
          if (longPressed) {
            longPressed = false;
            event.preventDefault();
            return;
          }
          var index = Number(card.dataset.index);
          if (selected.has(index)) selected.delete(index);
          else selected.add(index);
          renderGrid();
        });
      });

      syncActions();
      requestAnimationFrame(syncIndicator);
    }

    function setMenu(open) {
      fabMenu.hidden = !open;
      fabToggle.classList.toggle('is-open', open);
      fabToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    tabButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        activeFilter = button.dataset.filter;
        tabButtons.forEach(function (item) {
          var active = item === button;
          item.classList.toggle('is-active', active);
          item.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        renderGrid();
        syncIndicator();
      });
    });

    fabToggle.addEventListener('click', function (event) {
      event.stopPropagation();
      setMenu(fabMenu.hidden);
    });

    fabMenu.addEventListener('click', async function (event) {
      var button = event.target.closest('[data-batch]');
      if (!button) return;
      var action = button.dataset.batch;
      var shown = visibleIndices();
      if (action === 'background') {
        setMenu(false);
        var candidate = backgroundCandidate(shown);
        if (!candidate) { toast('请先选择一张图片'); return; }
        var ok = await setResultBackground(candidate.item);
        if (ok) {
          if (dom.sheetRoot.__close) dom.sheetRoot.__close();
          switchTab('home', false);
        }
        return;
      }
      if (action === 'all') {
        shown.forEach(function (index) { selected.add(index); });
      } else if (action === 'none') {
        selected.clear();
      } else if (action === 'invert') {
        shown.forEach(function (index) {
          if (selected.has(index)) selected.delete(index);
          else selected.add(index);
        });
      } else if (action === 'copy') {
        var only = Array.from(selected).map(function (index) { return items[index]; })[0];
        setMenu(false);
        if (!only) { toast('请先选择内容'); return; }
        await copyText(only.url || only.cover || '');
        return;
      } else if (action === 'share') {
        setMenu(false);
        var chosen = Array.from(selected).map(function (index) { return items[index]; });
        if (!chosen.length) { toast('请先选择内容'); return; }
        if (sharing) return;
        sharing = true;
        try {
          await shareSelectedMaterials(chosen, state.currentResult && state.currentResult.title);
        } catch (error) {
          toast('生成分享链接失败，请稍后重试');
        } finally {
          sharing = false;
        }
        return;
      }
      setMenu(false);
      renderGrid();
    });

    body.addEventListener('click', function (event) {
      if (!event.target.closest('.content-fab')) setMenu(false);
    });

    saveMain.addEventListener('click', async function () {
      if (!selected.size) return;
      saveMain.disabled = true;
      var chosen = Array.from(selected).map(function (index) { return items[index]; });
      var saved = 0;
      for (var i = 0; i < chosen.length; i += 1) {
        saveMain.innerHTML = icon('refresh', 'spin') + '<span>保存中 ' + (i + 1) + '/' + chosen.length + '</span>';
        try {
          await saveItem(chosen[i], null, true);
          saved += 1;
        } catch (error) {
          toast(error.message || '保存失败');
          break;
        }
      }
      if (saved) {
        toast('已保存 ' + saved + ' 项');
        var sheet = dom.sheetRoot;
        if (sheet && sheet.__close) sheet.__close();
      } else {
        syncActions();
      }
    });

    renderGrid();
    openSheet({
      title: '全部内容',
      body: body,
      overlay: fab,
      className: 'content-sheet',
      full: true
    });
    requestAnimationFrame(function () {
      syncIndicator();
      requestAnimationFrame(syncIndicator);
    });
    setTimeout(syncIndicator, 320);
  }

  // ---------------- save media ----------------

  function probeVideoDuration(url) {
    return new Promise(function (resolve) {
      if (!url) return resolve(0);
      var video = document.createElement('video');
      var settled = false;
      var timer = setTimeout(function () { finish(0); }, 7000);
      function finish(value) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        video.removeAttribute('src');
        video.load();
        resolve(Number.isFinite(value) && value > 0 ? value : 0);
      }
      video.preload = 'metadata';
      video.muted = true;
      video.playsInline = true;
      video.addEventListener('loadedmetadata', function () { finish(video.duration); }, { once: true });
      video.addEventListener('error', function () { finish(0); }, { once: true });
      video.src = playbackUrl(url, 'video');
    });
  }

  function dialogLiveSaveChoice() {
    return new Promise(function (resolve) {
      var settled = false;
      function finish(value) {
        if (settled) return;
        settled = true;
        resolve(value);
        modal.close();
      }
      var footer = document.createElement('div');
      footer.style.cssText = 'display:flex;gap:12px;width:100%';
      var liveButton = document.createElement('button');
      liveButton.type = 'button';
      liveButton.className = 'button';
      liveButton.style.flex = '1';
      liveButton.textContent = '保存实况';
      var videoButton = document.createElement('button');
      videoButton.type = 'button';
      videoButton.className = 'button primary';
      videoButton.style.flex = '1';
      videoButton.textContent = '保存视频';
      footer.appendChild(liveButton);
      footer.appendChild(videoButton);
      var modal = createModal({
        title: '实况时长提示',
        body: '<p class="modal-text">该实况大于4秒，保存可能导致无法播放，是否需要保存视频文件</p>',
        footer: footer,
        onClose: function () {
          if (!settled) {
            settled = true;
            resolve(null);
          }
        }
      });
      liveButton.addEventListener('click', function () { finish('live'); });
      videoButton.addEventListener('click', function () { finish('video'); });
    });
  }

  async function saveItem(item, button, silent) {
    if (!item) throw new Error('内容不存在');
    var originalButton = button ? button.innerHTML : '';
    function restoreSaveButton() {
      if (!button) return;
      button.disabled = false;
      button.innerHTML = originalButton;
    }
    if (button) {
      button.disabled = true;
      button.innerHTML = icon('refresh', 'spin') + '<span>读取时长</span>';
    }
    var kind = item.kind;
    var imageUrl = kind === 'live' ? (item.cover || '') : '';
    var explicitLive = false;
    if (kind === 'live') {
      var duration = Number(item.duration) || 0;
      if (!duration) {
        try {
          duration = await probeVideoDuration(item.url);
        } catch (error) {
          duration = 0;
        }
        item.duration = duration;
      }
      if (duration > 4) {
        var choice = await dialogLiveSaveChoice();
        if (!choice) {
          restoreSaveButton();
          return null;
        }
        if (choice === 'video') {
          kind = 'video';
          imageUrl = '';
        } else {
          explicitLive = true;
        }
      }
    }
    if (kind === 'live' && !state.data.settings.liveSave && !explicitLive) {
      kind = 'video';
      imageUrl = '';
    }
    if (kind === 'cover') kind = 'image';
    var spec = {
      url: item.url,
      imageUrl: imageUrl,
      title: item.title || '星拾',
      kind: kind,
      index: Number(item.index) || 1,
      liveProtocol: state.data.settings.liveProtocol || 'auto'
    };
    if (kind === 'music') {
      spec.saveTitle = item.saveTitle || item.title || '未命名作品';
      if (state.data.settings.musicTranscode) {
        spec.audioFormat = state.data.settings.musicFormat || 'mp3';
        spec.audioSampleRate = Number(state.data.settings.musicSampleRate) || 0;
        spec.audioBitDepth = Number(state.data.settings.musicBitDepth) || 16;
        spec.audioBitrate = Number(state.data.settings.musicBitrate) || 320;
        spec.audioKeepParams = !!state.data.settings.musicKeepParams;
      } else if (item.fromVideo) {
        // 接口没有返回音乐时，从视频音轨直接转出 MP3 保存。
        spec.audioFormat = 'mp3';
        spec.audioSampleRate = 0;
        spec.audioBitDepth = 16;
        spec.audioBitrate = 192;
        spec.audioKeepParams = false;
      }
    }
    if (button) {
      button.innerHTML = icon('refresh', 'spin') + '<span>保存中</span>';
    }
    var saveJob = startSaveJob(spec.saveTitle || item.title || '未命名内容', kind);
    try {
      var result = await nativeAsync('downloadMedia', [JSON.stringify(spec)], function (percent) {
        updateSaveJob(saveJob, { percent: percent });
        if (button) button.innerHTML = icon('refresh', 'spin') + '<span>' + percent + '%</span>';
      }, 0, function (detail) {
        updateSaveJob(saveJob, detail);
      });
      if (!result || !result.ok) {
        if (result && result.needStorage) {
          await requestStorageForSave();
        }
        throw new Error((result && result.error) || '保存失败');
      }
      var saved = {
        id: uid(),
        kind: kind,
        title: item.title || '星拾',
        path: result.path || '',
        name: result.name || '',
        uri: result.uri || '',
        thumb: result.thumb || '',
        savedAt: Number(result.savedAt) || now(),
        secondaryUri: result.secondaryUri || '',
        secondaryPath: result.secondaryPath || '',
        secondaryName: result.secondaryName || '',
        motion: !!result.motion,
        protocol: result.protocol || ''
      };
      state.data.saves.unshift(saved);
      if (state.data.saves.length > MAX_SAVES) state.data.saves.length = MAX_SAVES;
      persist();
      renderSaves();
      finishSaveJob(saveJob, null);
      if (!silent) toast('保存成功');
      return saved;
    } catch (error) {
      finishSaveJob(saveJob, error);
      throw error;
    } finally {
      restoreSaveButton();
    }
  }

  async function requestStorageForSave() {
    var go = await dialogConfirm({
      title: '存储权限',
      message: '保存作品需要访问设备存储。请在系统设置中允许星拾访问所有文件后重试。',
      confirmText: '去授权',
      cancelText: '稍后'
    });
    if (go) {
      state.pendingStorage = true;
      Native.requestStorageAccess();
      toast('授权后返回应用重试');
    }
    return go;
  }

  // ---------------- auth ----------------

  var CHECK_MAP = {
    A: '3', B: '1', C: '0', D: '9', E: '2', F: '7', G: '5', H: '0', I: '6', J: '4',
    K: '8', L: '1', M: '3', N: '7', O: '2', P: '5', Q: '9', R: '4', S: '6', T: '0',
    U: '8', V: '3', W: '7', X: '1', Y: '5', Z: '2'
  };

  var COUNT_MAP = {
    A: '5', B: '7', C: '4', D: '3', E: '0', F: '1', G: '0', H: '4', I: '7', J: '8',
    K: '9', L: '3', M: '2', N: '8', O: '0', P: '8', Q: '5', R: '3', S: '4', T: '2',
    U: '9', V: '6', W: '7', X: '1', Y: '8', Z: '1'
  };

  var DIGIT_LETTERS = 'CBEAJGIFKD';

  function randomInt(max) {
    var seed = new Uint8Array(1);
    if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(seed);
    return (seed[0] || Math.floor(Math.random() * 256)) % max;
  }

  function encodeDigits(text) {
    return String(text).split('').map(function (char) {
      return DIGIT_LETTERS.charAt(Number(char));
    }).join('');
  }

  function makeCheckPair() {
    var first = 21 + randomInt(78);
    var second = 13 + randomInt(64);
    while (second === first) second = 13 + randomInt(64);
    return { first: first, second: second };
  }

  function createChecksum() {
    var letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    var random = '';
    var seed = new Uint8Array(6);
    if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(seed);
    for (var i = 0; i < 6; i += 1) {
      var value = seed[i] || Math.floor(Math.random() * 256);
      random += letters.charAt(value % letters.length);
    }
    var stamp = String(Math.floor(now() / 1000)).slice(-10);
    var count = clamp(Number(state.data.auth.verifyCount) || 0, 0, 9);
    return 'XS' + random + encodeDigits(stamp + String(count));
  }

  function ensureChecksum() {
    var current = state.data.checksum;
    var stamp = now();
    if (current && current.code && Number(current.expiresAt) > stamp && current.first && current.second) {
      return current;
    }
    var code = createChecksum();
    var pair = makeCheckPair();
    state.data.checksum = {
      code: code,
      first: pair.first,
      second: pair.second,
      createdAt: stamp,
      expiresAt: stamp + DAY
    };
    persist();
    return state.data.checksum;
  }

  function mappedChecksum(checksum, map) {
    var table = map || CHECK_MAP;
    return String(checksum || '').split('').map(function (char) {
      if (/[0-9]/.test(char)) return char;
      return table[char] || '0';
    }).join('');
  }

  function qualificationFrom(checksum, map, baseYear) {
    try {
      var mapped = mappedChecksum(checksum, map);
      var divided = (BigInt(mapped) / 3n).toString();
      var first = divided.slice(0, 5).padStart(5, '0');
      var value = (Number(first) + (baseYear || 2026)) % 100000;
      return String(value).padStart(5, '0') + mapped.slice(-1);
    } catch (error) {
      return '';
    }
  }

  async function startAdReward() {
    if (adRewardStacks() >= AD_REWARD_MAX_STACKS) {
      toast('广告奖励已达 ' + AD_REWARD_MAX_STACKS + ' 次叠加上限');
      return;
    }
    if (homeNoticeLoading) {
      try { await homeNoticeLoading; } catch (error) { }
    }
    if (!homeNotices.length) {
      try { await loadHomeNotices(); } catch (error) { }
    }
    var links = homeNotices.filter(function (item) {
      return /^https?:\/\//i.test(String(item && item.link || '').trim());
    });
    if (!links.length) {
      toast('暂时没有可浏览的公告');
      return;
    }
    var link = String(links[Math.floor(Math.random() * links.length)].link).trim();
    try {
      if (Native && typeof Native.openAdBrowser === 'function' && Native.openAdBrowser(link)) return;
    } catch (error) { }
    toast('当前环境不支持浏览广告');
  }

  async function openAuthDialog(startStep) {
    if (state.authModal) return state.authModal;
    var synced = await syncTime(!state.clock.synced);
    if (!synced && !state.clock.synced) {
      await dialogAlert('网络时间', '无法获取网络时间，请连接网络后重试。授权有效期以网络时间为准。');
      return null;
    }
    var checksumRecord = ensureChecksum();
    state.checksum = checksumRecord.code;
    state.checkPair = { first: checksumRecord.first, second: checksumRecord.second };
    state.otp = '';
    state.otpBusy = false;
    var expectedTime = qualificationFrom(state.checksum, CHECK_MAP, 2026);
    var expectedCount = qualificationFrom(state.checksum, COUNT_MAP, 2027);
    var step = startStep || 1;

    var body = document.createElement('div');
    body.innerHTML =
      '<div class="auth-step-body" data-step="1">' +
      '<p class="auth-guide">关注微信公众号「无忧易连」发送「取图」或' +
      '<button class="inline-link" type="button" id="authFollow">点击此处进入官方群聊</button></p>' +
      '<p class="auth-guide">也可以阅览1次广告获取3次解析机会（可叠加5次，次数永不过期）' +
      '<button class="inline-link" type="button" id="authAdReward">立即获取</button></p>' +
      '<p class="auth-guide">关注后可免费获取资格码，软件永久免费、无广告。</p>' +
      '<div class="auth-actions"><button class="button primary" type="button" id="authNext1">下一步</button></div>' +
      '</div>' +
      '<div class="auth-step-body" data-step="2">' +
      '<p class="auth-guide">进入微信群后，将复制的校验码发到群内并艾特群主，我们将免费为您提供资格码。</p>' +
      '<p class="auth-quota-hint">可提供7天授权或35次次数授权，均为免费提供，默认激活均为7天授权，如需次数授权请主动向管理员说明。</p>' +
      '<div class="checksum-field">' +
      '<label class="checksum-label" for="authChecksum">校验码</label>' +
      '<input class="checksum-input" id="authChecksum" type="text" readonly inputmode="none" value="' + esc(state.checksum) + '" placeholder="校验码" aria-label="校验码" aria-readonly="true">' +
      '<div class="check-code">核对码：<b>' + state.checkPair.first + '</b> <b>' + state.checkPair.second + '</b></div>' +
      '</div>' +
      '<div class="auth-actions"><button class="button" type="button" id="authCopy">复制校验码</button></div>' +
      '<div class="auth-actions"><button class="button" type="button" id="authPrev2">上一步</button>' +
      '<button class="button primary" type="button" id="authNext2">下一步</button></div>' +
      '</div>' +
      '<div class="auth-step-body" data-step="3">' +
      '<p class="auth-guide">请输入资格码开启服务</p>' +
      '<div class="otp-row" id="otpRow">' + '<span class="otp-box"></span>'.repeat(6) + '</div>' +
      '<div class="keypad" id="authKeypad">' +
      [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return '<button class="key" type="button" data-key="' + n + '">' + n + '</button>'; }).join('') +
      '<button class="key util" type="button" data-key="paste">粘贴</button>' +
      '<button class="key" type="button" data-key="0">0</button>' +
      '<button class="key util" type="button" data-key="del">删除</button>' +
      '</div>' +
      '<div class="auth-actions"><button class="button" type="button" id="authPrev3">上一步</button>' +
      '<button class="button primary" type="button" id="authActivate" disabled>激活权益</button></div>' +
      '</div>' +
      '<div class="auth-steps">' +
      '<div class="auth-step active" data-step-label="1"><span class="auth-step-line"></span><span class="auth-step-label">关注公众号</span></div>' +
      '<div class="auth-step" data-step-label="2"><span class="auth-step-line"></span><span class="auth-step-label">复制校验码</span></div>' +
      '<div class="auth-step" data-step-label="3"><span class="auth-step-line"></span><span class="auth-step-label">输入资格码</span></div>' +
      '</div>';

    var modal = createModal({
      title: '激活权益',
      className: 'auth-modal',
      dismissible: true,
      body: body,
      onClose: function () {
        state.authModal = null;
        state.data.auth.lastShownAt = now();
        persistSoon();
      }
    });
    state.authModal = modal;

    function showStep(next) {
      step = clamp(next, 1, 3);
      $$('.auth-step-body', body).forEach(function (element) {
        element.classList.toggle('active', Number(element.dataset.step) === step);
      });
      $$('.auth-step', body).forEach(function (element) {
        var index = Number(element.dataset.stepLabel);
        element.classList.toggle('active', index === step);
        element.classList.toggle('done', index < step);
      });
      if (step === 3) renderOtp();
    }

    function renderOtp() {
      var boxes = $$('.otp-box', body);
      boxes.forEach(function (box, index) {
        box.textContent = state.otp.charAt(index) || '';
        box.classList.toggle('filled', index < state.otp.length);
        box.classList.toggle('active', index === state.otp.length && state.otp.length < 6);
      });
      var activate = $('#authActivate', body);
      if (activate) activate.disabled = state.otp.length !== 6;
    }

    function pressKey(key) {
      if (key === 'del') {
        state.otp = state.otp.slice(0, -1);
        renderOtp();
        return;
      }
      if (key === 'paste') {
        var text = String(Native.getClipboard() || '');
        var match = text.match(/\d{6}/);
        if (!match) {
          toast('剪切板中没有 6 位资格码');
          return;
        }
        state.otp = match[0];
        renderOtp();
        if (state.otp.length === 6) verify();
        return;
      }
      if (!/^\d$/.test(key) || state.otp.length >= 6) return;
      state.otp += key;
      renderOtp();
      if (state.otp.length === 6) setTimeout(verify, 120);
    }

    async function verify() {
      if (state.otpBusy || state.otp.length !== 6) return;
      if (!state.data.checksum || Number(state.data.checksum.expiresAt) <= now()) {
        toast('校验码已过期，请重新打开激活页面');
        modal.close();
        return;
      }
      state.otpBusy = true;
      var activate = $('#authActivate', body);
      if (activate) activate.disabled = true;
      var grant = state.otp === expectedCount ? 'count' : (state.otp === expectedTime ? 'time' : '');
      if (!grant) {
        var row = $('#otpRow', body);
        row.classList.add('shake');
        setTimeout(function () { row.classList.remove('shake'); }, 320);
        toast('资格码不正确，请核对后重试');
        state.otp = '';
        state.otpBusy = false;
        renderOtp();
        return;
      }
      var ok = await syncTime(true);
      if (!ok) {
        toast('网络时间获取失败，请稍后重试');
        state.otpBusy = false;
        renderOtp();
        return;
      }
      var stamp = now();
      state.data.auth.mode = grant;
      if (grant === 'count') {
        state.data.auth.remaining = 35;
        state.data.auth.expiresAt = 0;
      } else {
        state.data.auth.remaining = 0;
        state.data.auth.expiresAt = stamp + WEEK;
      }
      state.data.auth.activatedAt = stamp;
      state.data.auth.lastVerifiedAt = stamp;
      state.data.auth.networkTime = stamp;
      state.data.auth.verifyCount = (Number(state.data.auth.verifyCount) + 1) % 10;
      resetFreeQuota();
      addLog('authCount');
      persist();
      renderInfo();
      modal.close();
      toast(grant === 'count' ? '激活成功，剩余 35 次' : '激活成功，有效期 7 天');
    }

    $('#authFollow', body).addEventListener('click', openGroupChatDialog);
    $('#authAdReward', body).addEventListener('click', startAdReward);
    $('#authNext1', body).addEventListener('click', function () { showStep(2); });
    $('#authPrev2', body).addEventListener('click', function () { showStep(1); });
    $('#authNext2', body).addEventListener('click', function () { showStep(3); });
    $('#authPrev3', body).addEventListener('click', function () { showStep(2); });
    $('#authCopy', body).addEventListener('click', function () {
      copyText(state.checksum);
    });
    $$('.key', body).forEach(function (button) {
      button.addEventListener('click', function () { pressKey(button.dataset.key); });
    });
    $('#authActivate', body).addEventListener('click', verify);
    showStep(step);
    return modal;
  }

  // ---------------- dialogs ----------------

  function openLiveGuide() {
    if (Native.openBrowser) {
      if (Native.openBrowser(LIVE_GUIDE_URL)) return;
    }
    if (!Native.openUrl(LIVE_GUIDE_URL)) toast('无法打开转动图方案');
  }

  function openUsageGuide() {
    if (Native.openBrowser) {
      if (Native.openBrowser(USAGE_GUIDE_URL)) return;
    }
    if (Native.openUrl && Native.openUrl(USAGE_GUIDE_URL)) return;
    toast('无法打开帮助指南');
  }

  function openWechatDialog() {
    var body = document.createElement('div');
    body.innerHTML = '<div class="qr-wrap"><img class="qr-image" src="icons/wechat-qr.jpg" alt="微信公众号二维码"></div>' +
      '<p class="qr-hint">截图微信扫码立即关注「无忧易连」</p>';
    var footer = document.createElement('div');
    footer.style.display = 'flex';
    footer.style.gap = '8px';
    footer.style.width = '100%';
    var later = document.createElement('button');
    later.type = 'button';
    later.className = 'button';
    later.textContent = '稍后';
    var follow = document.createElement('button');
    follow.type = 'button';
    follow.className = 'button primary';
    follow.textContent = '立即关注';
    footer.appendChild(later);
    footer.appendChild(follow);
    var modal = createModal({
      title: '微信公众号',
      body: body,
      footer: footer
    });
    later.addEventListener('click', function () { modal.close(); });
    follow.addEventListener('click', function () {
      Native.openUrl(WECHAT_ARTICLE);
      modal.close();
    });
  }

  function openGroupChatDialog() {
    var body = document.createElement('div');
    body.innerHTML = '<div class="qr-wrap"><img class="qr-image" src="icons/wechat-group-qr.png" alt="官方群聊二维码"></div>' +
      '<p class="qr-hint">截图保存使用微信扫一扫，马上进入群聊</p>';
    var footer = document.createElement('div');
    footer.style.display = 'flex';
    footer.style.gap = '8px';
    footer.style.width = '100%';
    var later = document.createElement('button');
    later.type = 'button';
    later.className = 'button';
    later.textContent = '稍后';
    var jump = document.createElement('button');
    jump.type = 'button';
    jump.className = 'button primary';
    jump.textContent = '跳转微信';
    footer.appendChild(later);
    footer.appendChild(jump);
    var modal = createModal({
      title: '官方群聊',
      body: body,
      footer: footer
    });
    later.addEventListener('click', function () { modal.close(); });
    jump.addEventListener('click', function () {
      var ok = false;
      if (Native && typeof Native.openWechat === 'function') {
        try { ok = !!Native.openWechat(); } catch (error) { ok = false; }
      }
      if (!ok && Native && typeof Native.openUrl === 'function') {
        try { ok = !!Native.openUrl('weixin://'); } catch (error) { ok = false; }
      }
      if (!ok) toast('未安装微信或无法打开');
      modal.close();
    });
  }

  if (typeof window !== 'undefined') window.__openWechatDialog = openWechatDialog;

  function openShareDialog() {
    var body = '<div class="share-box">' + esc(SHARE_TEXT) + '</div>';
    var footer = document.createElement('div');
    footer.style.display = 'flex';
    footer.style.gap = '8px';
    footer.style.width = '100%';
    var later = document.createElement('button');
    later.type = 'button';
    later.className = 'button';
    later.textContent = '稍后';
    var copy = document.createElement('button');
    copy.type = 'button';
    copy.className = 'button';
    copy.textContent = '复制';
    var share = document.createElement('button');
    share.type = 'button';
    share.className = 'button primary';
    share.textContent = '分享';
    footer.appendChild(later);
    footer.appendChild(copy);
    footer.appendChild(share);
    var modal = createModal({ title: '分享应用', body: body, footer: footer });
    later.addEventListener('click', function () { modal.close(); });
    copy.addEventListener('click', async function () {
      await copyText(SHARE_TEXT);
      modal.close();
    });
    share.addEventListener('click', function () {
      if (!Native.shareText(SHARE_TEXT)) toast('没有可用的分享应用');
    });
  }

  async function copyText(text) {
    var value = String(text == null ? '' : text);
    if (!value) {
      toast('没有可复制的内容');
      return;
    }
    var ok = false;
    if (Native && typeof Native.copyTextAsync === 'function') {
      try {
        var result = await nativeAsync('copyTextAsync', [value]);
        ok = !!(result && result.ok);
      } catch (error) { ok = false; }
    }
    if (!ok && Native && typeof Native.copyText === 'function') {
      try { ok = !!Native.copyText(value); } catch (error) { ok = false; }
    }
    if (!ok && navigator.clipboard && navigator.clipboard.writeText) {
      try { await navigator.clipboard.writeText(value); ok = true; } catch (error) { ok = false; }
    }
    if (!ok) {
      try {
        var field = document.createElement('textarea');
        field.value = value;
        field.setAttribute('readonly', 'readonly');
        field.style.position = 'fixed';
        field.style.left = '-9999px';
        field.style.top = '0';
        document.body.appendChild(field);
        field.select();
        field.setSelectionRange(0, value.length);
        ok = document.execCommand('copy');
        field.remove();
      } catch (error) { ok = false; }
    }
    toast(ok ? '复制成功' : '复制失败');
    if (ok) haptic();
  }

  // ---------------- remote ----------------

  async function fetchRemoteJson(file) {
    var url = REMOTE_BASE + '/' + file + '?t=' + Date.now();
    var response = await httpRequest('GET', url);
    if (Number(response.status) === 404) return null;
    var text = responseText(response).trim();
    if (!text) return null;
    var json = safeJson(text, null);
    if (!json || typeof json !== 'object') throw new Error('远程数据格式错误');
    return json;
  }

  // ---------------- 首页轮播公告栏（每条固定 3 秒后快速切换） ----------------
  var homeNotices = [];
  var homeNoticeLoading = null;
  var homeNoticeCycleTimer = 0;
  var homeNoticeSnapTimer = 0;
  var homeNoticeIndex = 0;
  var homeNoticePaused = false;
  var HOME_NOTICE_INTERVAL = 3000;
  var HOME_NOTICE_SLIDE_MS = 260;

  function parseAdminNotices(text) {
    var source = String(text || '').trim();
    if (!source) return [];
    var records = [];
    var whole = safeJson(source, null);
    if (Array.isArray(whole)) records = whole;
    else if (whole && typeof whole === 'object') records = [whole];
    if (!records.length) {
      // 远端 adm.json 是多个 JSON 对象逐行排列，这里按顶层括号切分并逐个解析。
      var depth = 0;
      var inString = false;
      var escaping = false;
      var start = -1;
      for (var i = 0; i < source.length; i += 1) {
        var ch = source.charAt(i);
        if (inString) {
          if (escaping) escaping = false;
          else if (ch === '\\') escaping = true;
          else if (ch === '"') inString = false;
          continue;
        }
        if (ch === '"') { inString = true; continue; }
        if (ch === '{' || ch === '[') {
          if (depth === 0) start = i;
          depth += 1;
        } else if (ch === '}' || ch === ']') {
          depth -= 1;
          if (depth === 0 && start >= 0) {
            var item = safeJson(source.slice(start, i + 1), null);
            if (Array.isArray(item)) records = records.concat(item);
            else if (item && typeof item === 'object') records.push(item);
            start = -1;
          }
        }
      }
    }
    var list = [];
    records.forEach(function (item, index) {
      if (!item || typeof item !== 'object') return;
      var title = String(item['标题'] == null ? (item.title == null ? '' : item.title) : item['标题']).trim();
      if (!title) return;
      var orderValue = item['顺序'] == null ? item.order : item['顺序'];
      var order = Number(orderValue);
      if (orderValue == null || orderValue === '' || !isFinite(order)) order = index + 1;
      var adValue = item['广告'] == null ? item.ad : item['广告'];
      var ad = String(adValue == null ? '' : adValue).trim() === '是' || adValue === true;
      var link = String(item['链接'] == null ? (item.link == null ? '' : item.link) : item['链接']).trim();
      list.push({ order: order, index: index, title: title, ad: ad, link: link });
    });
    list.sort(function (a, b) {
      if (a.order !== b.order) return a.order - b.order;
      return a.index - b.index;
    });
    return list;
  }

  function openNoticeLink(url) {
    var target = String(url || '').trim();
    if (!/^https?:\/\//i.test(target)) return;
    try {
      if (Native && typeof Native.openBrowser === 'function' && Native.openBrowser(target)) return;
    } catch (error) { }
    try {
      if (Native && typeof Native.openUrl === 'function' && Native.openUrl(target)) return;
    } catch (error) { }
    window.open(target, '_blank', 'noopener');
  }

  function noticeItemButton(item, index) {
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'notice-item';
    button.setAttribute('data-notice-index', String(index));
    if (item.ad) {
      var badge = document.createElement('span');
      badge.className = 'notice-ad';
      badge.textContent = '[AD]';
      button.appendChild(badge);
    }
    var label = document.createElement('span');
    label.className = 'notice-title';
    label.textContent = item.title;
    button.appendChild(label);
    return button;
  }

  function noticeStepHeight() {
    var first = dom.noticeTrack && dom.noticeTrack.children[0];
    var height = 0;
    try { height = first ? first.getBoundingClientRect().height : 0; } catch (error) { height = 0; }
    return height > 0 ? height : 36;
  }

  function scheduleHomeNoticeCycle() {
    clearTimeout(homeNoticeCycleTimer);
    homeNoticeCycleTimer = 0;
    if (homeNoticePaused || homeNotices.length <= 1) return;
    homeNoticeCycleTimer = setTimeout(advanceHomeNotice, HOME_NOTICE_INTERVAL);
  }

  function advanceHomeNotice() {
    if (!dom.noticeTrack || homeNotices.length <= 1) return;
    var count = homeNotices.length;
    var height = noticeStepHeight();
    homeNoticeIndex += 1;
    dom.noticeTrack.classList.remove('is-instant');
    dom.noticeTrack.style.transform = 'translateY(' + (-homeNoticeIndex * height) + 'px)';
    if (homeNoticeIndex >= count) {
      // 已滑到末尾补的首条副本，切换结束后无动画跳回第一条再继续计时
      homeNoticeSnapTimer = setTimeout(function () {
        if (!dom.noticeTrack) return;
        dom.noticeTrack.classList.add('is-instant');
        dom.noticeTrack.style.transform = 'translateY(0)';
        homeNoticeIndex = 0;
        void dom.noticeTrack.offsetWidth;
        dom.noticeTrack.classList.remove('is-instant');
        scheduleHomeNoticeCycle();
      }, HOME_NOTICE_SLIDE_MS);
    } else {
      scheduleHomeNoticeCycle();
    }
  }

  function renderHomeNotices() {
    if (!dom.homeNotice || !dom.noticeTrack) return;
    clearTimeout(homeNoticeCycleTimer);
    clearTimeout(homeNoticeSnapTimer);
    homeNoticeCycleTimer = 0;
    homeNoticeSnapTimer = 0;
    homeNoticePaused = false;
    homeNoticeIndex = 0;
    dom.noticeTrack.innerHTML = '';
    dom.noticeTrack.classList.add('is-instant');
    dom.noticeTrack.style.transform = 'translateY(0)';
    if (!homeNotices.length) {
      dom.homeNotice.hidden = true;
      return;
    }
    homeNotices.forEach(function (item, index) {
      dom.noticeTrack.appendChild(noticeItemButton(item, index));
    });
    if (homeNotices.length > 1) {
      var clone = noticeItemButton(homeNotices[0], 0);
      clone.setAttribute('aria-hidden', 'true');
      clone.tabIndex = -1;
      dom.noticeTrack.appendChild(clone);
    }
    dom.homeNotice.hidden = false;
    void dom.noticeTrack.offsetWidth;
    dom.noticeTrack.classList.remove('is-instant');
    scheduleHomeNoticeCycle();
  }

  function loadHomeNotices() {
    if (homeNoticeLoading) return homeNoticeLoading;
    homeNoticeLoading = (async function () {
      try {
        var url = REMOTE_BASE + '/adm.json?t=' + Date.now();
        var response = await httpRequest('GET', url, '', '', {}, 12000);
        if (!response || response.ok === false) return;
        if (Number(response.status) === 404) return;
        homeNotices = parseAdminNotices(responseText(response));
        renderHomeNotices();
      } catch (error) {
        // 公告获取失败时保持现状，下次启动会再取。
      } finally {
        homeNoticeLoading = null;
      }
    })();
    return homeNoticeLoading;
  }

  function bindHomeNotice() {
    if (!dom.homeNotice) return;
    dom.homeNotice.addEventListener('pointerdown', function () {
      homeNoticePaused = true;
      clearTimeout(homeNoticeCycleTimer);
      homeNoticeCycleTimer = 0;
    });
    function releaseNotice() {
      if (!homeNoticePaused) return;
      homeNoticePaused = false;
      if (homeNoticeIndex < homeNotices.length) scheduleHomeNoticeCycle();
    }
    dom.homeNotice.addEventListener('pointerup', releaseNotice);
    dom.homeNotice.addEventListener('pointercancel', releaseNotice);
    dom.homeNotice.addEventListener('pointerleave', releaseNotice);
    dom.homeNotice.addEventListener('click', function (event) {
      var button = event.target.closest('[data-notice-index]');
      if (!button) return;
      var index = Number(button.getAttribute('data-notice-index'));
      var item = homeNotices[index];
      if (item) openNoticeLink(item.link);
    });
  }

  function versionValue(latest) {
    var code = Number(latest.versionCode || latest.version_code || latest.code || 0);
    if (code) return code;
    var parts = String(latest.version || latest.versionName || '0').replace(/^v/i, '').split('.').map(function (part) {
      return Number(part) || 0;
    });
    return parts[0] * 10000 + (parts[1] || 0) * 100 + (parts[2] || 0);
  }

  function isForced(latest) {
    return String(latest.force == null ? latest.is_force : latest.force) === '1' || latest.force === true;
  }

  async function checkUpdate(manual) {
    try {
      var latest = await fetchRemoteJson('latest.json');
      if (!latest) {
        if (manual) toast('仓库暂无更新信息');
        return { force: false, shown: false };
      }
      var latestCode = versionValue(latest);
      var currentCode = Math.max(APP_VERSION_CODE, Number(state.env.versionCode) || 0);
      state.data.meta.lastUpdateCheck = now();
      state.data.meta.latestVersion = String(latest.version || latest.versionName || '');
      state.data.meta.changelog = String(latest.content || latest.changelog || latest.update_content || '');
      persistSoon();
      if (latestCode <= currentCode) {
        if (manual) toast('当前已是最新版本');
        return { force: false, shown: false };
      }
      var force = isForced(latest);
      await showUpdateDialog(latest, force);
      return { force: force, shown: true };
    } catch (error) {
      if (manual) toast('检查更新失败，请检查网络');
      return { force: false, shown: false, error: error };
    }
  }

  async function manualCheckUpdate() {
    var check = createModal({
      title: '检查更新',
      body: '<div class="update-check"><span class="spin">' + icon('refresh') + '</span><p>正在连接软件仓库，请稍候。</p></div>',
      dismissible: false
    });
    var latest = null;
    var failed = false;
    try {
      latest = await fetchRemoteJson('latest.json');
    } catch (error) {
      failed = true;
    }
    check.close(true);
    if (failed) {
      return dialogAlert('检查更新', '网络连接失败，暂时无法获取版本信息，请检查网络后重试。');
    }
    if (!latest) {
      return dialogAlert('检查更新', '软件仓库暂未发布更新信息。\n\n当前版本：' + APP_VERSION);
    }
    var latestCode = versionValue(latest);
    var currentCode = Math.max(APP_VERSION_CODE, Number(state.env.versionCode) || 0);
    state.data.meta.lastUpdateCheck = now();
    state.data.meta.latestVersion = String(latest.version || latest.versionName || '');
    state.data.meta.changelog = String(latest.content || latest.changelog || latest.update_content || '');
    persistSoon();
    if (latestCode <= currentCode) {
      return dialogAlert('已是最新版本', '当前版本：' + APP_VERSION +
        '\n\n软件仓库版本：' + String(latest.version || latest.versionName || '') +
        '\n\n无需更新，可直接继续使用。');
    }
    var force = isForced(latest);
    await showUpdateDialog(latest, force);
  }

  function updateNotesHtml(content) {
    var raw = String(content || '').split(/[；\n]+/).map(function (s) { return s.trim(); }).filter(Boolean);
    var sections = [];
    var cur = null;
    raw.forEach(function (seg) {
      var m = seg.match(/^【(.+?)】$/);
      if (m) { cur = { title: m[1], items: [] }; sections.push(cur); return; }
      if (!cur) { cur = { title: '', items: [] }; sections.push(cur); }
      cur.items.push(seg);
    });
    if (!sections.length) return '<p class="ad-body">' + esc(content) + '</p>';
    var html = '<div class="update-notes">';
    sections.forEach(function (sec) {
      if (sec.title) html += '<p class="update-notes-title">【' + esc(sec.title) + '】</p>';
      html += '<ul class="update-notes-list">';
      sec.items.forEach(function (item) { html += '<li>' + esc(item) + '</li>'; });
      html += '</ul>';
    });
    return html + '</div>';
  }

  function showUpdateDialog(latest, force) {
    var version = String(latest.version || latest.versionName || '');
    var content = String(latest.content || latest.changelog || latest.update_content || '本次更新包含问题修复与体验优化。');
    var body = document.createElement('div');
    body.innerHTML = '<p class="panel-desc" style="margin:0 0 8px">新版本 ' + esc(version) + ' 已发布</p>' +
      updateNotesHtml(content) +
      '<div class="progress" id="updateProgress" style="display:none"><div class="progress-bar" id="updateBar"></div></div>' +
      '<div class="progress-label" id="updateLabel" style="display:none"><span>正在下载安装包</span><span id="updatePercent">0%</span></div>' +
      '<p class="panel-desc" id="updateError" style="margin-top:8px;color:var(--red)"></p>';
    var footer = document.createElement('div');
    footer.style.display = 'flex';
    footer.style.gap = '8px';
    footer.style.width = '100%';
    var later = document.createElement('button');
    later.type = 'button';
    later.className = 'button';
    later.textContent = force ? '退出应用' : '稍后';
    var update = document.createElement('button');
    update.type = 'button';
    update.className = 'button primary';
    update.textContent = '立即更新';
    footer.appendChild(later);
    footer.appendChild(update);
    var modal = createModal({
      title: force ? '需要更新' : '发现新版本',
      subtitle: force ? '当前版本过旧，更新后才能继续使用' : '',
      body: body,
      footer: footer,
      dismissible: !force
    });
    later.addEventListener('click', function () {
      if (force) Native.finishApp();
      else modal.close();
    });
    update.addEventListener('click', async function () {
      var url = String(latest.url || latest.download || latest.apk || '');
      if (!/^https:\/\//i.test(url)) {
        $('#updateError', body).textContent = '未配置有效的下载地址';
        return;
      }
      update.disabled = true;
      update.innerHTML = icon('refresh', 'spin') + '<span>下载中</span>';
      var progress = $('#updateProgress', body);
      var label = $('#updateLabel', body);
      var bar = $('#updateBar', body);
      var percentText = $('#updatePercent', body);
      progress.style.display = '';
      label.style.display = 'flex';
      $('#updateError', body).textContent = '';
      try {
        var result = await nativeAsync('downloadUpdate', [url, versionValue(latest)], function (percent) {
          bar.style.width = percent + '%';
          percentText.textContent = percent + '%';
        });
        if (!result || !result.ok) throw new Error((result && result.error) || '下载失败');
        bar.style.width = '100%';
        percentText.textContent = '100%';
        var installed = nativeParse(Native.installUpdate());
        if (installed && installed.ok) {
          modal.close();
          return;
        }
        if (installed && installed.needInstall) {
          state.pendingInstall = true;
          await dialogAlert('安装权限', '请在系统设置中允许星拾安装应用，返回后会自动继续安装。');
          Native.requestInstallPermission();
          return;
        }
        throw new Error((installed && installed.error) || '安装失败');
      } catch (error) {
        $('#updateError', body).textContent = error.message || '更新失败，请稍后重试';
        update.disabled = false;
        update.textContent = '重新更新';
      }
    });
    return modal.closed;
  }

  function installReadyUpdate() {
    try {
      var result = nativeParse(Native.installUpdate());
      if (result && result.needInstall) {
        Native.requestInstallPermission();
      }
    } catch (error) { }
  }

  function adHtmlSource(picture) {
    var clean = String(picture || '').split(/[?#]/)[0];
    if (!/^https:\/\/gitee\.com\/dingyiyun\/Star-Pick\/blob\/master\//i.test(clean)) return null;
    if (!/\.html$/i.test(clean)) return null;
    var decoded = clean;
    try { decoded = decodeURIComponent(clean); } catch (error) { }
    var prefix = 'https://gitee.com/dingyiyun/Star-Pick/blob/master/热文件/';
    if (decoded.indexOf(prefix) !== 0) return null;
    return { raw: clean.replace('/blob/', '/raw/') };
  }

  function rememberAdCode(url, html) {
    var source = String(url || '');
    if (!source || !html) return;
    var list = (Array.isArray(state.data.adCodeCache) ? state.data.adCodeCache : []).filter(function (item) {
      return item && item.url !== source;
    });
    list.unshift({ url: source, html: String(html).slice(0, 524288), at: now() });
    state.data.adCodeCache = list.slice(0, 10);
    persistSoon();
  }

  async function loadAdHtml(rawUrl) {
    var response = await httpRequest('GET', rawUrl);
    if (!response || !response.ok || Number(response.status) >= 400) throw new Error('公告网页加载失败');
    var html = responseText(response).trim();
    if (!html) throw new Error('公告网页为空');
    if (!/<base\s/i.test(html)) {
      var base = rawUrl.slice(0, rawUrl.lastIndexOf('/') + 1);
      if (/<head[^>]*>/i.test(html)) {
        html = html.replace(/<head([^>]*)>/i, '<head$1><base href="' + esc(base) + '">');
      } else {
        html = '<base href="' + esc(base) + '">' + html;
      }
    }
    rememberAdCode(rawUrl, html);
    return html;
  }

  function adFingerprint(title, content, picture, link) {    var text = [title, content, picture, link].join('\n');
    var hash = 2166136261;
    for (var i = 0; i < text.length; i += 1) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0).toString(16);
  }

  function recordAdHistory(record) {
    var history = state.data.adState.history;
    for (var i = 0; i < history.length; i += 1) {
      if (history[i].hash === record.hash) return;
    }
    history.unshift(record);
    if (history.length > 50) history.length = 50;
    persist();
  }

  async function maybeShowAd(force) {
    try {
      var ad = await fetchRemoteJson('ad.json');
      if (!ad) return;
      var switchValue = ad.Switch == null ? ad.switch : ad.Switch;
      if (!(switchValue === 1 || switchValue === true || String(switchValue) === '1')) return;
      var picture = String((ad.Picture == null ? ad.picture : ad.Picture) || '').trim();
      if (picture === '1') picture = '';
      var title = String(ad.Title || ad.title || '公告');
      var notes = ad.notes == null ? ad.Notes : ad.notes;
      var content = Array.isArray(notes) ? notes.join('\n') : String(notes == null ? '' : notes);
      if (!content) content = String(ad.Content || ad.content || ad.Text || ad.text || '');
      var link = String(ad.Link || ad.link || ad.Url || ad.url || '');
      if (!content && !picture) return;
      var hash = adFingerprint(title, content, picture, link);
      if (!force && state.data.adState.dismissedHash === hash) return;
      recordAdHistory({
        hash: hash,
        title: title,
        content: content,
        picture: picture,
        link: link,
        receivedAt: now()
      });
      var body = document.createElement('div');
      var htmlSource = adHtmlSource(picture);
      var pictureIsImage = /^data:image\//i.test(picture) ||
        (/^https:\/\//i.test(picture) && /\.(png|jpe?g|webp|gif|bmp|avif)(\?|#|$)/i.test(picture));
      if (picture && (/^https:\/\//i.test(picture) || /^data:image\//i.test(picture)) && pictureIsImage) {
        var image = document.createElement('img');
        image.className = 'ad-image';
        image.src = picture;
        image.alt = '公告图片';
        image.addEventListener('error', function () { image.remove(); });
        body.appendChild(image);
      } else if (htmlSource) {
        var htmlEmbed = document.createElement('div');
        htmlEmbed.className = 'ad-embed is-html';
        var htmlFrame = document.createElement('iframe');
        htmlFrame.title = '公告内容';
        htmlFrame.referrerPolicy = 'no-referrer';
        htmlFrame.setAttribute('allowfullscreen', '');
        htmlFrame.setAttribute('allow', 'autoplay; fullscreen; encrypted-media');
        htmlFrame.setAttribute('sandbox', 'allow-scripts allow-forms allow-popups');
        try {
          htmlFrame.srcdoc = await loadAdHtml(htmlSource.raw);
        } catch (error) {
          htmlFrame.src = htmlSource.raw;
        }
        htmlEmbed.appendChild(htmlFrame);
        body.appendChild(htmlEmbed);
      } else if (picture && /^https:\/\//i.test(picture)) {
        var embed = document.createElement('div');
        embed.className = 'ad-embed';
        var frame = document.createElement('iframe');
        frame.src = picture;
        frame.title = '公告内容';
        frame.loading = 'lazy';
        frame.referrerPolicy = 'no-referrer';
        frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups');
        embed.appendChild(frame);
        body.appendChild(embed);
      }
      if (content) {
        var text = document.createElement('p');
        text.className = 'ad-body';
        text.textContent = content;
        body.appendChild(text);
      }
      var muteRow = document.createElement('div');
      muteRow.className = 'ad-mute-row';
      var mute = document.createElement('button');
      mute.type = 'button';
      mute.className = 'ad-mute';
      mute.textContent = '本次公告不再提醒';
      mute.addEventListener('click', function () {
        state.data.adState.dismissedHash = hash;
        persist();
        modal.close();
        toast('已设置本次公告不再提醒');
      });
      muteRow.appendChild(mute);
      body.appendChild(muteRow);
      var footer = document.createElement('div');
      footer.style.width = '100%';
      footer.style.display = 'flex';
      footer.style.gap = '8px';
      var fullscreenButton = null;
      if (htmlSource) {
        fullscreenButton = document.createElement('button');
        fullscreenButton.type = 'button';
        fullscreenButton.className = 'button';
        fullscreenButton.textContent = '全屏播放';
        footer.appendChild(fullscreenButton);
      }
      var close = document.createElement('button');
      close.type = 'button';
      close.className = 'button primary';
      close.textContent = '知道了';
      footer.appendChild(close);
      if (/^https:\/\//i.test(link)) {
        var view = document.createElement('button');
        view.type = 'button';
        view.className = 'button';
        view.textContent = '查看详情';
        view.addEventListener('click', function () { Native.openUrl(link); });
        footer.insertBefore(view, close);
      }
      var modal = createModal({ title: title, body: body, footer: footer, className: htmlSource ? 'ad-html' : '' });
      if (fullscreenButton) {
        fullscreenButton.addEventListener('click', function () {
          var full = modal.box.classList.toggle('ad-fullscreen');
          modal.layer.classList.toggle('is-fullscreen', full);
          fullscreenButton.textContent = full ? '退出全屏' : '全屏播放';
        });
      }
      close.addEventListener('click', function () { modal.close(); });
      await modal.closed;
    } catch (error) {
      // Remote announcement is optional.
    }
  }

  async function showAdFromHistory(item) {
    var picture = String(item.picture || '');
    var body = document.createElement('div');
    var htmlSource = adHtmlSource(picture);
    var isImage = /^data:image\//i.test(picture) ||
      (/^https:\/\//i.test(picture) && /\.(png|jpe?g|webp|gif|bmp|avif)(\?|#|$)/i.test(picture));
    if (picture && isImage) {
      var image = document.createElement('img');
      image.className = 'ad-image';
      image.src = picture;
      image.alt = '公告图片';
      image.addEventListener('error', function () { image.remove(); });
      body.appendChild(image);
    } else if (htmlSource) {
      var embed = document.createElement('div');
      embed.className = 'ad-embed is-html';
      var frame = document.createElement('iframe');
      frame.title = '公告内容';
      frame.referrerPolicy = 'no-referrer';
      frame.setAttribute('allowfullscreen', '');
      frame.setAttribute('allow', 'autoplay; fullscreen; encrypted-media');
      frame.setAttribute('sandbox', 'allow-scripts allow-forms allow-popups');
      try {
        frame.srcdoc = await loadAdHtml(htmlSource.raw);
      } catch (error) {
        frame.src = htmlSource.raw;
      }
      embed.appendChild(frame);
      body.appendChild(embed);
    } else if (picture && /^https:\/\//i.test(picture)) {
      var web = document.createElement('div');
      web.className = 'ad-embed';
      var webFrame = document.createElement('iframe');
      webFrame.src = picture;
      webFrame.title = '公告内容';
      webFrame.loading = 'lazy';
      webFrame.referrerPolicy = 'no-referrer';
      webFrame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups');
      web.appendChild(webFrame);
      body.appendChild(web);
    }
    if (item.content) {
      var text = document.createElement('p');
      text.className = 'ad-body';
      text.textContent = item.content;
      body.appendChild(text);
    }
    var footer = document.createElement('div');
    footer.style.width = '100%';
    footer.style.display = 'flex';
    footer.style.gap = '8px';
    var fullButton = null;
    if (htmlSource) {
      fullButton = document.createElement('button');
      fullButton.type = 'button';
      fullButton.className = 'button';
      fullButton.textContent = '全屏播放';
      footer.appendChild(fullButton);
    }
    var close = document.createElement('button');
    close.type = 'button';
    close.className = 'button primary';
    close.textContent = '知道了';
    footer.appendChild(close);
    var modal = createModal({
      title: item.title || '公告',
      body: body,
      footer: footer,
      className: htmlSource ? 'ad-html' : ''
    });
    if (fullButton) {
      fullButton.addEventListener('click', function () {
        var full = modal.box.classList.toggle('ad-fullscreen');
        modal.layer.classList.toggle('is-fullscreen', full);
        fullButton.textContent = full ? '退出全屏' : '全屏播放';
      });
    }
    close.addEventListener('click', function () { modal.close(); });
  }

  function openAdHistory() {
    var wrap = document.createElement('div');
    wrap.className = 'ad-history-list';
    function render() {
      var history = state.data.adState.history;
      if (!history.length) {
        wrap.innerHTML = '<div class="ad-history-empty">' + icon('info', 'icon-24') +
          '<p>本机还没有接收到公告</p></div>';
        return;
      }
      wrap.innerHTML = history.map(function (item) {
        var image = '';
        if (item.picture && (/^data:image\//i.test(item.picture) ||
          (/^https:\/\//i.test(item.picture) && /\.(png|jpe?g|webp|gif|bmp|avif)(\?|#|$)/i.test(item.picture)))) {
          image = '<img class="ad-history-image" src="' + esc(item.picture) + '" alt="公告图片" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">';
        }
        return '<section class="ad-history-item" data-ad-open="' + esc(item.hash) + '" role="button" tabindex="0">' +
          '<div class="ad-history-head"><h3>' + esc(item.title) + '</h3>' +
          '<span class="ad-history-date">' + esc(fmtDate(item.receivedAt)) + '</span></div>' +
          image +
          (item.content ? '<p class="ad-history-content">' + esc(item.content) + '</p>' : '') +
          '<div class="ad-history-actions"><button class="ad-history-delete" type="button" data-ad-delete="' +
          esc(item.hash) + '">删除</button></div></section>';
      }).join('');
    }
    render();
    var entry = openPage({ title: '历史公告', body: wrap, onReady: function (pageEntry) {
      pageEntry.body.addEventListener('click', async function (event) {
        var itemNode = event.target.closest('[data-ad-open]');
        var button = event.target.closest('[data-ad-delete]');
        if (!itemNode) return;
        var hash = itemNode.getAttribute('data-ad-open');
        if (button) {
          var confirmed = await dialogConfirm({
            title: '删除历史公告',
            message: '删除后本机将不再保留这条公告记录。',
            confirmText: '删除',
            cancelText: '取消'
          });
          if (!confirmed) return;
          var historyToDelete = state.data.adState.history;
          for (var i = historyToDelete.length - 1; i >= 0; i -= 1) {
            if (historyToDelete[i].hash === hash) historyToDelete.splice(i, 1);
          }
          if (state.data.adState.dismissedHash === hash) state.data.adState.dismissedHash = '';
          persist();
          render();
          toast('已删除历史公告');
          return;
        }
        var record = state.data.adState.history.find(function (item) { return item.hash === hash; });
        if (record) showAdFromHistory(record);
      });
    } });
    return entry;
  }

  async function maybeShowAuth() {
    if (!needsActivation()) return;
    if (state.authModal) return;
    var last = Number(state.data.auth.lastShownAt) || 0;
    if (last && now() - last < 6 * HOUR) return;
    await openAuthDialog(1);
  }

  // ---------------- parse ----------------

  async function ensureAccess() {
    if (authActive()) return { ok: true, free: false, ad: false };
    if (freeAvailable()) return { ok: true, free: true, ad: false };
    if (adRewardChances() > 0) return { ok: true, free: false, ad: true };
    await openAuthDialog(1);
    return { ok: false, free: false, ad: false };
  }

  var SUBTITLE_API = AppSecrets.subtitleApi || '';
  var SUBTITLE_ERRORS = {
    100: '还没填写 API Key',
    101: 'API Key 无效，或没有绑定这个接口',
    102: '当前 IP 不在白名单里',
    103: '需要先完成实名认证',
    104: '需要先完成企业认证',
    105: '接口暂不可用',
    106: '余额不足，请先充值',
    107: '订阅已到期',
    108: '套餐次数已用完，请先充值',
    109: '账号已被禁用',
    110: '当前 IP 已被禁止',
    111: '需要开通会员',
    112: '重复请求，请稍后再试',
    113: '需要先绑定邮箱',
    114: '今日额度已用完，明天再试',
    115: '积分不足，请先充值',
    130: '缺少 APP_ID',
    131: '缺少 APP_SECRET',
    132: 'APP_ID 无效或已禁用',
    133: 'APP_SECRET 错误',
    400: '缺少 url 参数',
    10005: '请求过于频繁，请稍后再试',
    10006: '今日免费次数已用完',
    20001: '上游请求失败',
    20002: '上游请求超时',
    20003: '上游返回异常',
    20004: '上游已返回但扣费失败'
  };
  var PARSE_MODES = [
    { key: 'default', label: '默认模式' },
    { key: 'subtitle', label: '字幕解析' }
  ];

  function parseModeKey() {
    var key = state.data && state.data.settings ? state.data.settings.parseMode : '';
    return key === 'subtitle' ? 'subtitle' : 'default';
  }

  function parseModeLabel(key) {
    for (var i = 0; i < PARSE_MODES.length; i += 1) {
      if (PARSE_MODES[i].key === key) return PARSE_MODES[i].label;
    }
    return PARSE_MODES[0].label;
  }

  function subtitleKey() {
    var key = state.data && state.data.settings ? state.data.settings.subtitleKey : '';
    return String(key || '').trim();
  }

  function refreshParseModeLabel() {
    if (dom.parseBtn) dom.parseBtn.disabled = false;
    var subtitle = parseModeKey() === 'subtitle';
    var label = document.getElementById('parseModeLabel');
    if (label) label.textContent = parseModeLabel(parseModeKey());
    var btnLabel = subtitle ? '提取字幕' : '开始解析';
    if (dom.parseBtn && !dom.parseBtn.disabled) {
      dom.parseBtn.innerHTML = icon('arrow') + '<span id="parseBtnText">' + btnLabel + '</span>';
    }
    var keyRow = document.getElementById('subKeyRow');
    if (keyRow) keyRow.hidden = !subtitle;
    var note = document.getElementById('subNote');
    if (note) note.hidden = !subtitle;
    var keyInput = document.getElementById('subKeyInput');
    if (keyInput && subtitle && document.activeElement !== keyInput) keyInput.value = subtitleKey();
  }

  function openParseModeSheet() {
    var html = '<div class="ms-opt-list">' + PARSE_MODES.map(function (item) {
      return '<button class="ms-opt-row' + (parseModeKey() === item.key ? ' is-on' : '') + '" type="button" data-parse-mode="' + item.key + '"><span>' + esc(item.label) + '</span></button>';
    }).join('') + '</div>';
    var sheet = openSheet({ title: '解析模式', body: html });
    sheet.body.addEventListener('click', function (event) {
      var row = event.target.closest('[data-parse-mode]');
      if (!row) return;
      state.data.settings.parseMode = row.getAttribute('data-parse-mode');
      persist();
      refreshParseModeLabel();
      sheet.close();
    });
  }

  function subtitleSegments(raw) {
    var text = String(raw || '').trim();
    if (!text) return [];
    var parts = text.match(/[^。！？!?；;\n]+[。！？!?；;]?/g) || [text];
    var merged = [];
    var buffer = '';
    parts.forEach(function (part) {
      var piece = String(part).trim();
      if (!piece) return;
      buffer += piece;
      if (buffer.length >= 90) {
        merged.push(buffer);
        buffer = '';
      }
    });
    if (buffer) merged.push(buffer);
    return merged;
  }

  function subtitleTextOf(node) {
    if (!node) return '';
    if (typeof node === 'string') return node;
    if (Array.isArray(node)) {
      var joined = node.map(function (item) { return subtitleTextOf(item); }).filter(Boolean).join('');
      return joined;
    }
    if (typeof node === 'object') {
      var keys = ['text', 'content', 'transcript', 'subtitle', 'subtitles', 'caption', 'full_text', 'result', 'output', 'md', 'summary'];
      for (var i = 0; i < keys.length; i += 1) {
        var value = node[keys[i]];
        if (typeof value === 'string' && value.trim()) return value.trim();
      }
    }
    return '';
  }

  function subtitleSegmentList(data) {
    var out = [];
    var keys = ['segments', 'subtitles', 'lines', 'captions', 'sentences', 'items', 'list', 'paragraphs'];
    for (var i = 0; i < keys.length; i += 1) {
      var list = data && data[keys[i]];
      if (!Array.isArray(list) || !list.length) continue;
      list.forEach(function (item) {
        if (typeof item === 'string') {
          var text = item.trim();
          if (text) out.push(text);
          return;
        }
        if (!item || typeof item !== 'object') return;
        var value = String(item.text || item.content || item.subtitle || item.line || '').trim();
        if (value) out.push(value);
      });
      if (out.length) return out;
    }
    return out;
  }

  function subtitlePayload(json) {
    var root = json && typeof json === 'object' ? json : {};
    var data = root.data;
    if (!data || typeof data !== 'object') data = root.result && typeof root.result === 'object' ? root.result : root;
    var title = String(data.title || data.name || data.video_title || data.desc || root.title || '').trim();
    var segments = subtitleSegmentList(data);
    var raw = subtitleTextOf(data);
    if (!segments.length && raw) segments = subtitleSegments(raw);
    if (!raw && segments.length) raw = segments.join('\n');
    return { title: title, raw: raw, segments: segments };
  }

  function subtitleErrorText(json, responseText) {
    var root = json && typeof json === 'object' ? json : null;
    if (root) {
      var code = Number(root.code || root.status_code || 0);
      var msg = String(root.msg || root.message || '').trim();
      if (SUBTITLE_ERRORS[code]) return SUBTITLE_ERRORS[code] + (msg ? '（' + msg + '）' : '');
      if (msg) return msg;
    }
    var plain = String(responseText || '').trim();
    if (plain && plain.length < 160) return plain;
    return '字幕提取失败';
  }

  function openSubtitleSegmentSheet(segments) {
    var rows = '<button class="ms-opt-row" type="button" data-sub-all="1"><span>复制全部分段</span><small>' + segments.length + ' 段</small></button>';
    segments.forEach(function (item, index) {
      var preview = item.length > 34 ? item.slice(0, 34) + '…' : item;
      rows += '<button class="ms-opt-row sub-seg" type="button" data-sub-seg="' + index + '"><span>' + esc(preview) + '</span></button>';
    });
    var sheet = openSheet({ title: '分段复制', body: '<div class="ms-opt-list">' + rows + '</div>' });
    sheet.body.addEventListener('click', function (event) {
      var all = event.target.closest('[data-sub-all]');
      if (all) {
        copyText(segments.join('\n'));
        sheet.close();
        return;
      }
      var row = event.target.closest('[data-sub-seg]');
      if (!row) return;
      var index = Number(row.getAttribute('data-sub-seg'));
      if (Number.isFinite(index) && segments[index]) {
        copyText(segments[index]);
        sheet.close();
      }
    });
  }

  function renderSubtitleResult(payload, segments) {
    var chars = 0;
    segments.forEach(function (item) { chars += item.length; });
    var paras = segments.map(function (item) {
      return '<p class="sub-para">' + esc(item) + '</p>';
    }).join('');
    dom.resultArea.innerHTML = '<div class="result-card">' +
      '<div class="result-head">' + icon('lyrics') + '字幕文案</div>' +
      '<h3 class="result-title">' + esc(String(payload.title || '未命名文案')) + '</h3>' +
      '<p class="result-meta">共 ' + segments.length + ' 段 · ' + chars + ' 字</p>' +
      '<div class="sub-body">' + paras + '</div>' +
      '<div class="action-row sub-actions">' +
      '<button class="button primary" type="button" data-sub-copy="all">' + icon('copy') + '一键复制</button>' +
      '<button class="button small" type="button" data-sub-copy="part">' + icon('order') + '分段复制</button>' +
      '</div>' +
      '<p class="legal">' + icon('info') + '文案由原作者发布，请先自行确认授权与版权，勿直接商用。</p>' +
      '</div>';
    dom.resultArea.classList.add('visible');
    hideResultSkeleton();
    var card = dom.resultArea.querySelector('.result-card');
    if (!card) return;
    card.addEventListener('click', function (event) {
      var button = event.target.closest('[data-sub-copy]');
      if (!button) return;
      if (button.getAttribute('data-sub-copy') === 'all') {
        copyText(segments.join('\n'));
        return;
      }
      openSubtitleSegmentSheet(segments);
    });
  }

  async function runSubtitleParse(url, input) {
    var key = subtitleKey();
    if (!SUBTITLE_API) {
      toast('字幕接口暂不可用');
      return;
    }
    if (!key) {
      toast('请先填写字幕接口的 API Key');
      var keyInput = document.getElementById('subKeyInput');
      if (keyInput) keyInput.focus();
      return;
    }
    state.busy = true;
    setButtonBusy(dom.parseBtn, true, '提取中');
    showParsingOverlay('正在提取字幕');
    try {
      var endpoint = SUBTITLE_API + '?url=' + encodeURIComponent(url) + '&apikey=' + encodeURIComponent(key);
      var response = await httpRequest('GET', endpoint, '', '', { 'Accept': 'application/json' }, 120000);
      var raw = responseText(response);
      var json = safeJson(raw, null);
      if (json && Number(json.code) && Number(json.code) !== 200) {
        throw new Error(subtitleErrorText(json, raw));
      }
      var payload = subtitlePayload(json);
      if (!payload.segments.length) throw new Error('接口没有返回字幕文案');
      renderSubtitleResult(payload, payload.segments);
      addLog('success');
      addRecord({ input: input, url: url, success: true, title: String(payload.title || '字幕解析') });
      persist();
      toast('字幕已提取');
    } catch (error) {
      addLog('fail');
      addRecord({ input: input, url: url, success: false, title: String((error && error.message) || '字幕提取失败') });
      showParseError(String((error && error.message) || '字幕提取失败'), url);
    } finally {
      hideParsingOverlay();
      setButtonBusy(dom.parseBtn, false);
      refreshParseModeLabel();
      state.busy = false;
    }
  }

  async function parseCurrent(options) {
    if (state.busy) return;
    if (state.parsePending) {
      var pendingAge = Date.now() - (state.parsePendingAt || 0);
      if (pendingAge < 10000) return;
    }
    state.parsePending = true;
    state.parsePendingAt = Date.now();
    try {
    var input = dom.linkInput.value.trim();
    var canHomeSearch = state.tab === 'home' && !state.materialView &&
      !dom.app.hidden && !materialMergeEnabled();
    if (canHomeSearch && !(options && options.skipHomeSearch)) {
      var materialQuery = null;
      try {
        materialQuery = await Promise.race([
          tryHomeMaterialSearch(input),
          new Promise(function (resolve) { setTimeout(function () { resolve(null); }, 4000); })
        ]);
      } catch (error) {
        materialQuery = null;
      }
      if (materialQuery !== null) {
        openMaterialPage({ query: materialQuery });
        return;
      }
    }
    if (parseModeKey() === 'subtitle') {
      if (!/^https?:\/\/\S+$/i.test(input)) {
        toast('请先粘贴短视频链接');
        dom.linkInput.focus();
        return;
      }
      addLog('parseClicks');
      await runSubtitleParse(input, input);
      return;
    }
    addLog('parseClicks');
    var url = extractUrl(input);
    if (!url) {
      addLog('fail');
      addRecord({ input: input, url: '', success: false, title: '未识别到链接' });
      toast('未识别到有效链接');
      dom.linkInput.focus();
      return;
    }
    showResultSkeleton(state.lastResultCount || 4);
    showParsingOverlay('正在加载素材');
    var access = await ensureAccess();
    if (!access.ok) {
      hideParsingOverlay();
      hideResultSkeleton();
      addLog('fail');
      addRecord({ input: input, url: url, success: false, title: '未激活权益' });
      return;
    }
    var cached = (options && options.skipCache) ? null : cachedParse(url);
    if (cached) {
      hideParsingOverlay();
      hideResultSkeleton();
      var cachedResult = buildParsedResult(cached.data, url, cached.at);
      state.lastResultCount = cachedResult.items.length;
      renderResult(cachedResult);
      addRecord({ input: input, url: url, success: true, title: cachedResult.title, cached: true });
      persist();
      toast('解析成功');
      return;
    }
    state.busy = true;
    setButtonBusy(dom.parseBtn, true, '解析中');
    try {
      var account = await ensureApi();
      if (!account || !account.uid) throw new Error('解析接口未就绪');
      if (Number(account.points) <= 1) throw new Error('接口点数不足，请稍后重试');
      var data = await parseWithApi(url);
      var result = buildParsedResult(data, url);
      state.lastResultCount = result.items.length;
      showResultSkeleton(result.items.length);
      await preloadResultMedia(result.allItems);
      if (authIsCount()) {
        state.data.auth.remaining = Math.max(0, countRemaining() - 1);
      }
      var counts = { image: 0, video: 0, live: 0 };
      result.allItems.forEach(function (item) {
        if (item.kind === 'image' || item.kind === 'cover') counts.image += 1;
        else if (item.kind === 'video') counts.video += 1;
        else if (item.kind === 'live') counts.live += 1;
      });
      addLog('success');
      addLog('image', counts.image);
      addLog('video', counts.video);
      addLog('live', counts.live);
      renderInfo();
      addRecord({ input: input, url: url, success: true, title: result.title });
      rememberParse(url, data);
      persist();
      hideParsingOverlay();
      hideResultSkeleton();
      renderResult(result);
      if (access.free) markFreeUsed();
      if (access.ad) consumeAdRewardChance();
      if (state.data.settings.floatingAutosave && state.data.settings.overlay) {
        saveItem(result.items[0], null, true).catch(function () { });
      }
      toast('解析成功');
    } catch (error) {
      hideParsingOverlay();
      hideResultSkeleton();
      addLog('fail');
      addRecord({ input: input, url: url, success: false, title: String(error.message || '解析失败') });
      showParseError(error.message || '解析失败', url);
      toast('解析失败');
      if (state.data.api) state.data.api.lastError = String(error.message || error);
      renderService();
    } finally {
      state.busy = false;
      setButtonBusy(dom.parseBtn, false);
    }
    } finally {
      state.parsePending = false;
    }
  }

  function setFieldValue(value) {
    dom.linkInput.value = value;
    dom.linkField.classList.toggle('filled', !!value);
    dom.linkField.classList.remove('focused');
  }

  async function pasteClipboard(autoParse) {
    addLog('pasteClicks');
    setFieldValue('');
    var text = '';
    try { text = String(Native.getClipboard() || '').trim(); } catch (error) { text = ''; }
    refreshAccount(false).catch(function () { });
    if (!text) {
      toast('剪切板为空');
      return;
    }
    setFieldValue(text);
    toast('粘贴成功');
    dom.linkInput.focus();
    if (autoParse) setTimeout(function () { parseCurrent(); }, 160);
  }

  function clearInput() {
    addLog('clearClicks');
    setFieldValue('');
    refreshAccount(false).catch(function () { });
    toast('已清空');
    dom.linkInput.focus();
  }

  function oneTapParse() {
    if (dom.linkInput.value.trim()) {
      parseCurrent();
      return;
    }
    addLog('pasteClicks');
    setFieldValue('');
    var text = '';
    try { text = String(Native.getClipboard() || '').trim(); } catch (error) { text = ''; }
    if (!text) {
      toast('剪切板为空');
      return;
    }
    setFieldValue(text);
    setTimeout(function () { parseCurrent(); }, 160);
  }

  // ---------------- typewriter ----------------

  function startLoopTypewriter(target, lines) {
    if (!target) return function () { };
    var phrases = Array.isArray(lines) ? lines.filter(function (line) { return !!line; }) : [String(lines || '')];
    if (!phrases.length) return function () { };
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      target.textContent = phrases[0];
      return function () { };
    }
    var phraseIndex = 0;
    var full = phrases[0];
    var index = 0;
    var timer = null;
    var stopped = false;
    function type() {
      if (stopped) return;
      if (index < full.length) {
        index += 1;
        target.textContent = full.slice(0, index);
        timer = setTimeout(type, 58 + Math.random() * 54);
      } else {
        timer = setTimeout(erase, 5000);
      }
    }
    function erase() {
      if (stopped) return;
      if (index > 0) {
        index -= 1;
        target.textContent = full.slice(0, index);
        timer = setTimeout(erase, 28);
      } else {
        phraseIndex = (phraseIndex + 1) % phrases.length;
        full = phrases[phraseIndex];
        index = 0;
        timer = setTimeout(type, 600);
      }
    }
    timer = setTimeout(type, 420);
    return function () {
      stopped = true;
      if (timer) clearTimeout(timer);
    };
  }

  // ---------------- interactions ----------------

  function bindParseButtonMotion() {
    var button = dom.parseBtn;
    if (!button) return;
    var releaseTimer = 0;
    function release() {
      if (!button.classList.contains('is-pressed')) return;
      button.classList.remove('is-pressed', 'is-releasing');
      void button.offsetWidth;
      button.classList.add('is-releasing');
      clearTimeout(releaseTimer);
      releaseTimer = setTimeout(function () {
        button.classList.remove('is-releasing');
      }, 400);
    }
    button.addEventListener('pointerdown', function (event) {
      if (button.disabled || (event.button != null && event.button !== 0)) return;
      clearTimeout(releaseTimer);
      button.classList.remove('is-releasing');
      button.classList.add('is-pressed');
      try { button.setPointerCapture(event.pointerId); } catch (error) { }
    });
    button.addEventListener('pointerup', release);
    button.addEventListener('pointercancel', release);
    button.addEventListener('pointerleave', release);
  }

  var PULL_TRIGGER = 64;
  var PULL_MAX = 96;
  var pullState = { active: false, startY: 0, pull: 0, refreshing: false };

  function pullElements() {
    return {
      indicator: document.getElementById('pullRefresh'),
      icon: document.querySelector('#pullRefresh .pull-refresh-icon')
    };
  }

  function canStartPull(target) {
    if (state.tab !== 'home' || state.blocked || pullState.refreshing) return false;
    if (window.scrollY > 0) return false;
    if (!state.data || !state.data.profile) return false;
    if (!target || !target.closest) return true;
    return !target.closest('input,textarea,button,a,.tabbar,.sheet-root,.modal-root');
  }

  function setPullVisual(value) {
    var els = pullElements();
    var pull = Math.max(0, Math.min(PULL_MAX, value));
    pullState.pull = pull;
    if (!els.indicator || !els.icon) return;
    els.indicator.classList.toggle('is-visible', pull > 2);
    els.indicator.classList.toggle('is-ready', pull >= PULL_TRIGGER && !pullState.refreshing);
    els.indicator.style.transform = 'translate(-50%, ' + (pull - 56) + 'px)';
    if (!pullState.refreshing) {
      els.icon.style.transform = 'rotate(' + Math.round((pull / PULL_MAX) * 270) + 'deg)';
    }
    document.body.style.setProperty('--pull-shift', (pull * 0.5) + 'px');
  }

  function startPull(event) {
    if (event.touches.length !== 1 || !canStartPull(event.target)) return;
    if (!state.data || !state.data.profile || state.data.profile.bgRefreshSwitch === false) return;
    pullState.active = true;
    pullState.startY = event.touches[0].clientY;
    document.body.classList.remove('is-settling');
    document.body.classList.add('is-pulling');
    setPullVisual(0);
  }

  function movePull(event) {
    if (!pullState.active) return;
    if (window.scrollY > 0) {
      cancelPull();
      return;
    }
    var dy = event.touches[0].clientY - pullState.startY;
    if (dy <= 0) {
      setPullVisual(0);
      return;
    }
    event.preventDefault();
    setPullVisual(PULL_MAX * (1 - Math.exp(-dy / 135)));
  }

  function cancelPull() {
    if (!pullState.active) return;
    pullState.active = false;
    settlePull();
  }

  function settlePull() {
    var els = pullElements();
    document.body.classList.remove('is-pulling');
    document.body.classList.add('is-settling');
    document.body.style.setProperty('--pull-shift', '0px');
    if (els.indicator) {
      els.indicator.classList.remove('is-ready', 'is-refreshing');
      els.indicator.style.transform = 'translate(-50%, -56px)';
    }
    if (els.icon) {
      els.icon.style.transform = '';
    }
    setTimeout(function () {
      if (els.indicator) els.indicator.classList.remove('is-visible');
      document.body.classList.remove('is-settling');
      pullState.pull = 0;
    }, 520);
  }


  async function cacheDailyWallpaperData() {
    var profile = state.data && state.data.profile;
    if (!profile || profile.bgMode !== 'daily' || !profile.bgDailySrc || profile.bgDailyData) return;
    if (profile.bgDailyClearedDate === profileDateKey()) return;
    if (state.dailyCacheBusy) return;
    if (state.dailyCacheFailedSrc === profile.bgDailySrc
      && Date.now() - (Number(state.dailyCacheFailedAt) || 0) < 60000) return;
    var source = profile.bgDailySrc;
    state.dailyCacheBusy = true;
    try {
      // uhd 给 2 秒，超时就退回非随机的备用接口，保证一定显示得出来
      var dataUrl = await fetchWallpaperData(source, 2000);
      var used = source;
      if (!dataUrl) {
        used = FALLBACK_WALLPAPER_API + '?t=' + Date.now();
        dataUrl = await fetchWallpaperData(used, 15000);
      }
      var stored = dataUrl ? await shrinkWallpaperData(dataUrl) : '';
      if (!stored && dataUrl && String(dataUrl).length < 1600000) stored = dataUrl;
      if (stored && profile.bgMode === 'daily') {
        profile.bgDailyData = stored;
        profile.bgDailySrc = used;
        state.dailyCacheFailedSrc = '';
        persist();
        renderProfile();
      } else {
        state.dailyCacheFailedSrc = source;
        state.dailyCacheFailedAt = Date.now();
      }
    } catch (error) {
      state.dailyCacheFailedSrc = source;
      state.dailyCacheFailedAt = Date.now();
    } finally {
      state.dailyCacheBusy = false;
    }
  }

  async function refreshDailyWallpaper() {
    if (!state.data || !state.data.profile || state.data.profile.bgMode !== 'daily') return false;
    var profile = state.data.profile;
    // 下拉刷新走随机接口；随机接口 2 秒没图就退回备用接口，不写半成品
    var source = randomWallpaperUrl();
    var dataUrl = await fetchWallpaperData(source, 2000);
    if (!dataUrl) {
      source = FALLBACK_WALLPAPER_API + '?t=' + Date.now();
      dataUrl = await fetchWallpaperData(source, 15000);
    }
    var stored = dataUrl ? await shrinkWallpaperData(dataUrl) : '';
    if (!stored && dataUrl && String(dataUrl).length < 1600000) stored = dataUrl;
    if (!stored) return false;
    profile.bgDailyDate = profileDateKey();
    profile.bgDailySrc = source;
    profile.bgDailyData = stored;
    profile.bgDailyClearedDate = '';
    state.dailyCacheFailedSrc = '';
    persist();
    renderProfile();
    return true;
  }

  async function finishPull() {
    if (!pullState.active) return;
    pullState.active = false;
    document.body.classList.remove('is-pulling');
    var shouldRefresh = pullState.pull >= PULL_TRIGGER;
    if (!shouldRefresh || !state.data || !state.data.profile || state.data.profile.bgMode !== 'daily' || state.data.profile.bgRefreshSwitch === false) {
      settlePull();
      return;
    }
    pullState.refreshing = true;
    var els = pullElements();
    if (els.indicator) {
      els.indicator.classList.add('is-visible', 'is-refreshing');
      els.indicator.style.transform = 'translate(-50%, ' + (PULL_TRIGGER - 56) + 'px)';
    }
    try {
      var refreshed = await refreshDailyWallpaper();
      if (!refreshed) toast('壁纸刷新失败');
    } catch (error) {
      toast('壁纸刷新失败');
    } finally {
      pullState.refreshing = false;
      settlePull();
    }
  }

  function bindDailyWallpaperRecover() {
    if (!dom.appBg) return;
    dom.appBg.addEventListener('error', function () {
      var profile = state.data && state.data.profile;
      if (!profile || profile.bgMode !== 'daily') return;
      if (Date.now() < Number(state.dailyRecoverAt || 0)) return;
      state.dailyRecoverAt = Date.now() + 60000;
      state.dailyCacheFailedSrc = '';
      state.dailyCacheBusy = false;
      profile.bgDailyData = '';
      profile.bgDailyDate = '';
      profile.bgDailySrc = dailyWallpaperUrl();
      persistSoon();
      renderProfile();
    });
  }

  function bindPullRefresh() {
    document.addEventListener('touchstart', startPull, { passive: true });
    document.addEventListener('touchmove', movePull, { passive: false });
    document.addEventListener('touchend', finishPull, { passive: true });
    document.addEventListener('touchcancel', cancelPull, { passive: true });
  }
  function bindBaseEvents() {
    bindParseButtonMotion();
    bindPullRefresh();
    bindDailyWallpaperRecover();
    // 切到后台/回桌面时播放页不再可见，桌面歌词交回原生决定；回来时按当前页面重新同步
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) {
        syncDesktopLyricPage();
        try { musicPulseResume(); } catch (error) { }
        return;
      }
      try { if (Native && typeof Native.musicLyricPage === 'function') Native.musicLyricPage(false); } catch (error) { }
    });
    dom.alertStack.addEventListener('click', function (event) {
      var close = event.target.closest('[data-alert-close]');
      if (!close) return;
      state.dismissedAlerts[close.getAttribute('data-alert-close')] = true;
      renderAlerts();
    });
    dom.linkInput.addEventListener('input', function () {
      dom.linkField.classList.toggle('filled', !!dom.linkInput.value);
    });
    dom.linkInput.addEventListener('focus', function () {
      dom.linkField.classList.add('focused');
    });
    dom.linkInput.addEventListener('blur', function () {
      dom.linkField.classList.remove('focused');
    });
    dom.parseBtn.addEventListener('click', function () {
      if (dom.parseBtn && dom.parseBtn.disabled) dom.parseBtn.disabled = false;
      state.busy = false;
      state.parsePending = false;
      if (state.data.settings.directParse) oneTapParse();
      else parseCurrent();
    });
    dom.pasteBtn.addEventListener('click', function () { pasteClipboard(false); });
    dom.clearBtn.addEventListener('click', clearInput);
    dom.themeToggle.addEventListener('click', toggleTheme);
    if (dom.settingsEntry) dom.settingsEntry.addEventListener('click', openSettingsPage);
    if (dom.materialEntry) dom.materialEntry.addEventListener('click', openMaterialPage);
    if (dom.tabbar) {
      dom.tabbar.addEventListener('click', function (event) {
        var tab = event.target.closest('[data-tab]');
        if (tab) {
          var tabKey = tab.getAttribute('data-tab');
          if (state.tab === 'music' && tabKey === 'saves') { openPlaylistPage(); return; }
          if (state.tab === 'music' && tabKey === 'material') {
            if (!onlineEnabled()) { toast('请先开启互联网搜索服务'); return; }
            openMusicSearchPage();
            return;
          }
          if (tabKey === 'music') { musicShowPlayer(); return; }
          switchTab(tabKey);
        }
      });

      // 兜底：播放页等上层透明层、或残留的拖拽态会吞掉底栏点击，按坐标再命中一次
      document.addEventListener('pointerdown', function (event) {
        if (!dom.tabbar || dom.tabbar.hidden) return;
        if (event.target && event.target.closest && event.target.closest('.tab')) return;
        var r = dom.tabbar.getBoundingClientRect();
        var x = event.clientX, y = event.clientY;
        if (!r.width || x < r.left || x > r.right || y < r.top || y > r.bottom) return;
        document.body.classList.remove('mini-dragging');
        var stuck = document.querySelector('.mini-glass.is-dragging');
        if (stuck) stuck.classList.remove('is-dragging');
        var buttons = $('.tab', dom.tabbar);
        for (var i = 0; i < buttons.length; i++) {
          var b = buttons[i].getBoundingClientRect();
          if (x >= b.left - 4 && x <= b.right + 4) {
            switchTab(buttons[i].getAttribute('data-tab'));
            event.preventDefault();
            event.stopPropagation();
            return;
          }
        }
      }, true);
      window.addEventListener('resize', function () {
        setTabActive(state.tab, false);
        refreshAppBackdrop();
      });
    }
    dom.profileAuthBadge.addEventListener('click', handleAuthManage);
    dom.profileAvatar.addEventListener('error', function () {
      if (dom.profileAvatar.getAttribute('src') !== 'icons/app-icon-512.png') {
        dom.profileAvatar.src = 'icons/app-icon-512.png';
      }
    });
    dom.appBg.addEventListener('error', function () {
      dom.appBg.removeAttribute('src');
      dom.appBackdrop.hidden = true;
      document.body.classList.remove('has-app-bg');
    });

    if (dom.countCard) dom.countCard.addEventListener('click', openLogsSheet);
    if (dom.recordCard) dom.recordCard.addEventListener('click', openRecordsSheet);
    if (dom.allSavesBtn) dom.allSavesBtn.addEventListener('click', openAllSaves);
    if (dom.saveList) dom.saveList.addEventListener('click', function (event) {
      var del = event.target.closest('[data-del]');
      if (del) {
        deleteSave(del.dataset.del);
        return;
      }
      var saveImport = event.target.closest('[data-import]');
      if (saveImport) {
        var saveImportItem = state.data.saves.find(function (save) { return save.id === saveImport.dataset.import; });
        if (saveImportItem) importSaveToMusic(saveImportItem);
        return;
      }
      var open = event.target.closest('[data-open]');
      if (open) {
        var item = state.data.saves.find(function (save) { return save.id === open.dataset.open; });
        if (item) openSaved(item);
        return;
      }
      var dir = event.target.closest('[data-dir]');
      if (dir) {
        if (!Native.openDirectory()) toast('未找到保存目录');
      }
    });
    window.addEventListener('online', recheckNetworkGate);
    window.addEventListener('offline', recheckNetworkGate);
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState !== 'visible') return;
      recheckNetworkGate();
      if (!state.blocked && state.data) {
        refreshAccount(false).catch(function () { });
      }
    });
    setInterval(function () {
      if (document.visibilityState !== 'visible') return;
      if (state.blocked) {
        recheckNetworkGate();
        return;
      }
      if (!state.data) return;
      var gate = networkGateReason(readEnv());
      if (gate) {
        recheckNetworkGate();
        if (state.blocked) return;
      }
      renderInfo();
      if (state.authModal && !authActive() && state.checksum) {
        // Keep the auth modal's checksum stable for the current attempt.
      }
    }, 30000);
  }

  // ---------------- network gate ----------------

  function networkGateReason(env) {
    if (!env) return 'no_network';
    if (env.blockReason === 'no_network' || env.network !== true) return 'no_network';
    if (env.blockReason === 'vpn' || env.vpn === true) return 'vpn';
    if (env.blockReason === 'proxy' || env.proxy === true) return 'proxy';
    return '';
  }

  function showOfflinePage(reason) {
    state.blocked = true;
    var copy = {
      no_network: {
        reason: '当前设备没有可用网络。',
        help: '请打开 Wi-Fi 或移动数据，确认可以正常访问网页后再重新检测。'
      },
      vpn: {
        reason: '检测到 VPN 连接。',
        help: '请关闭 VPN 后重新检测，网络环境恢复正常后才会进入主页面。'
      },
      proxy: {
        reason: '检测到代理或抓包工具。',
        help: '请关闭网络代理、抓包工具后重新检测，网络环境恢复正常后才会进入主页面。'
      }
    }[reason] || {
      reason: '当前网络环境不可用。',
      help: '请检查网络连接，并关闭 VPN、代理或抓包工具后重新检测。'
    };
    if (state.tour) endTour(true);
    if (dom.app) dom.app.hidden = true;
    if (dom.tabbar) dom.tabbar.hidden = true;
    if (dom.modalRoot) dom.modalRoot.innerHTML = '';
    if (dom.sheetRoot) dom.sheetRoot.innerHTML = '';
    if (dom.pageRoot) dom.pageRoot.innerHTML = '';
    state.pages = [];
    state.materialView = null;
    var view = document.getElementById('offlineView');
    if (!view) return;
    var reasonEl = document.getElementById('offlineReason');
    var helpEl = document.getElementById('offlineHelp');
    if (reasonEl) reasonEl.textContent = copy.reason;
    if (helpEl) helpEl.textContent = copy.help;
    view.hidden = false;
    document.body.classList.add('offline-mode');
    bindOfflineEvents();
    window.scrollTo(0, 0);
  }

  function bindOfflineEvents() {
    var retry = document.getElementById('offlineRetry');
    var exit = document.getElementById('offlineExit');
    if (retry && !retry.dataset.bound) {
      retry.dataset.bound = '1';
      retry.addEventListener('click', async function () {
        retry.disabled = true;
        var original = retry.textContent;
        retry.textContent = '检测中';
        state.env = readEnv();
        var reason = networkGateReason(state.env);
        if (!reason) {
          location.reload();
          return;
        }
        showOfflinePage(reason);
        retry.disabled = false;
        retry.textContent = original;
      });
    }
    if (exit && !exit.dataset.bound) {
      exit.dataset.bound = '1';
      exit.addEventListener('click', function () {
        try { Native.finishApp(); } catch (error) { }
      });
    }
  }

  function recheckNetworkGate() {
    if (!Native) return;
    var env = readEnv();
    state.env = env;
    var reason = networkGateReason(env);
    if (reason) {
      if (reason === 'no_network' && musicEnabled()) {
        if (state.blocked) {
          state.blocked = false;
          location.reload();
          return;
        }
        if (!state.offlineOnly) {
          state.offlineOnly = true;
          updateTabbarVisibility();
          toast('当前无网络，仅保留音乐');
        }
        return;
      }
      if (!state.blocked) showOfflinePage(reason);
      return;
    }
    if (state.offlineOnly) {
      state.offlineOnly = false;
      updateTabbarVisibility();
      toast('网络已连接');
    }
    if (state.blocked) location.reload();
  }

  // ---------------- first-use tour ----------------

  var TOUR_STEPS = [
    {
      target: '#profileCard',
      title: '个人资料与授权',
      text: '展示用户信息和授权状态，设置页可以修改数据。',
      placement: 'bottom'
    },
    {
      target: '#linkField',
      title: '粘贴短视频链接',
      text: '把分享链接粘贴到输入框，点击“开始解析”获取无水印内容。',
      placement: 'bottom'
    },
    {
      target: '#parseBtn',
      title: '开始解析',
      text: '解析完成后，视频、图片和实况都可以保存到本地。',
      placement: 'top'
    },
    {
      target: '[data-tab="saves"]',
      title: '保存',
      text: '保存过的作品都在这里，点底部“保存”标签就能查看。',
      placement: 'top'
    },
    {
      target: '[data-tab="material"]',
      title: '素材库',
      text: '在素材页可以按分类浏览热门素材，也可以直接粘贴链接解析。',
      placement: 'top'
    },
    {
      target: '[data-tab="music"]',
      title: '音乐',
      text: '音乐页可以播放本地音频与在线歌曲。在线搜索要先在「功能设置」开启互联网搜索服务；登录音乐账号后可听会员曲库，网易云/芸芸支持手机号或扫码登录。',
      placement: 'top',
      ask: '需要我进一步帮你了解音乐功能吗？'
    },
    {
      target: '[data-tab="music"]',
      title: '迷你播放条',
      text: '播放页「更多」里打开迷你播放条后，去别的页面也能继续控制播放：拖动换位置，点封面回到播放页，双击回右下角。'
    }
  ];

  function startTour() {
    if (state.tour) return;
    state.data.meta.tourSeen = true;
    persist();
    var layer = document.createElement('div');
    layer.className = 'tour-layer';
    layer.id = 'tourLayer';
    layer.innerHTML = '<div class="tour-hole" id="tourHole"></div>' +
      '<div class="tour-tip" id="tourTip" role="dialog" aria-modal="true" aria-labelledby="tourTitle"></div>' +
      '<div class="tour-demo" id="tourDemo" hidden aria-hidden="true">' +
      '<div class="tour-demo-stage">' +
      '<div class="tour-demo-sheet">' +
      '<span class="tour-demo-handle"></span>' +
      '<span class="tour-demo-sheet-title">解析记录</span>' +
      '<span class="tour-demo-line"></span>' +
      '<span class="tour-demo-line short"></span>' +
      '</div>' +
      '<span class="tour-demo-arrow"></span>' +
      '</div>' +
      '<div class="tour-demo-caption"><span>半屏</span><span class="tour-demo-caption-hint">按住横条继续上拉</span><span>全屏</span></div>' +
      '</div>';
    document.body.appendChild(layer);
    state.tour = {
      index: 0,
      layer: layer,
      hole: document.getElementById('tourHole'),
      tip: document.getElementById('tourTip'),
      demo: document.getElementById('tourDemo'),
      previousOverflow: document.documentElement.style.overflow,
      onResize: null
    };
    document.documentElement.style.overflow = 'hidden';
    state.tour.onResize = function () {
      if (!state.tour) return;
      var step = TOUR_STEPS[state.tour.index];
      var target = step ? document.querySelector(step.target) : null;
      if (target) positionTour(target, step, state.tour.index);
    };
    window.addEventListener('resize', state.tour.onResize);
    showTourStep(0);
  }

  function showTourStep(index) {
    if (!state.tour) return;
    var step = TOUR_STEPS[index];
    var target = step ? document.querySelector(step.target) : null;
    while (step && !target) {
      index += 1;
      step = TOUR_STEPS[index];
      target = step ? document.querySelector(step.target) : null;
    }
    if (!step || !target) {
      endTour();
      return;
    }
    state.tour.index = index;
    try { target.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (error) { target.scrollIntoView(); }
    setTimeout(function () {
      if (state.tour && state.tour.index === index) positionTour(target, step, index);
    }, 320);
  }

  function positionTour(target, step, index) {
    if (!state.tour) return;
    var isLast = index === TOUR_STEPS.length - 1;
    if (state.tour.demo) state.tour.demo.hidden = true;
    var rect = target.getBoundingClientRect();
    var pad = 6;
    var hole = state.tour.hole;
    hole.style.left = Math.max(4, rect.left - pad) + 'px';
    hole.style.top = Math.max(4, rect.top - pad) + 'px';
    hole.style.width = Math.max(24, rect.width + pad * 2) + 'px';
    hole.style.height = Math.max(24, rect.height + pad * 2) + 'px';

    var dots = '';
    for (var i = 0; i < TOUR_STEPS.length; i += 1) {
      dots += '<span class="tour-dot' + (i === index ? ' is-active' : '') + '" aria-hidden="true"></span>';
    }
    var tip = state.tour.tip;
    var askHtml = step.ask ? '<p class="tour-ask">' + step.ask + '</p>' : '';
    var nextHtml = step.ask
      ? '<div class="tour-ask-actions">' +
        '<button class="button secondary tour-ask-btn" id="tourNeed" type="button">需要</button>' +
        '<button class="button primary tour-ask-btn" id="tourNeedNo" type="button">不需要</button>' +
        '</div>'
      : '<button class="button primary tour-next" id="tourNext" type="button">' +
        (index === TOUR_STEPS.length - 1 ? '完成' : '下一步') + '</button>';
    tip.innerHTML = '<p class="tour-step">第 ' + (index + 1) + ' / ' + TOUR_STEPS.length + ' 步</p>' +
      '<h3 class="tour-title" id="tourTitle">' + step.title + '</h3>' +
      '<p class="tour-text">' + step.text + '</p>' +
      askHtml +
      '<div class="tour-actions">' +
      '<button class="tour-skip" id="tourSkip" type="button">跳过</button>' +
      '<div class="tour-dots">' + dots + '</div>' +
      nextHtml +
      '</div>';
    tip.style.visibility = 'hidden';
    tip.style.left = '0px';
    tip.style.top = '0px';
    var tipWidth = tip.offsetWidth;
    var tipHeight = tip.offsetHeight;
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var left = Math.min(Math.max(rect.left + rect.width / 2 - tipWidth / 2, 16), vw - tipWidth - 16);
    var below = rect.bottom + 12;
    var above = rect.top - tipHeight - 12;
    var nav = document.getElementById('tabbar');
    var maxBottom = nav ? nav.getBoundingClientRect().top - 12 : vh - 16;
    var top = step.placement === 'top' ? above : below;
    if (top < 16 || top + tipHeight > maxBottom) {
      if (above >= 16 && above + tipHeight <= maxBottom) top = above;
      else top = Math.max(16, Math.min(below, maxBottom - tipHeight));
    }
    tip.style.left = left + 'px';
    tip.style.top = top + 'px';
    tip.style.visibility = 'visible';

    document.getElementById('tourSkip').onclick = function () { endTour(); };
    function goNext() {
      if (!state.tour) return;
      if (state.tour.index >= TOUR_STEPS.length - 1) endTour();
      else showTourStep(state.tour.index + 1);
    }
    if (step.ask) {
      document.getElementById('tourNeed').onclick = function () {
        endTour();
        openMusicHelp();
      };
      document.getElementById('tourNeedNo').onclick = goNext;
    } else {
      document.getElementById('tourNext').onclick = goNext;
    }
  }

  function endTour() {
    if (!state.tour) return;
    if (state.tour.onResize) window.removeEventListener('resize', state.tour.onResize);
    if (state.tour.layer && state.tour.layer.parentNode) state.tour.layer.parentNode.removeChild(state.tour.layer);
    document.documentElement.style.overflow = state.tour.previousOverflow || '';
    state.tour = null;
    var done = state.tourDone;
    state.tourDone = null;
    if (done) done();
  }

  // ---------------- time ----------------

  async function syncTime(force) {
    if (!force && state.clock.synced && Date.now() - state.clock.wall < 10 * MINUTE) return true;
    try {
      var result = await nativeAsync('getNetworkTime', []);
      if (result && result.ok && Number(result.time) > 0) {
        state.clock.synced = true;
        state.clock.base = Number(result.time);
        state.clock.perf = performance.now();
        state.clock.wall = Date.now();
        return true;
      }
    } catch (error) { }
    if (!state.clock.synced) state.clock.synced = false;
    return false;
  }

  // ---------------- startup ----------------

  function readEnv() {
    try {
      return nativeParse(Native.getEnv()) || {};
    } catch (error) {
      return {};
    }
  }

  async function showNetworkNotice() {
    var online = !!state.env.network;
    if (online) {
      await dialogAlert('需要网络连接', '星拾需要联网获取解析服务、公告与更新信息，请允许应用使用网络。', '我知道了');
    } else {
      var go = await dialogConfirm({
        title: '网络不可用',
        message: '当前未检测到可用网络。星拾需要联网才能解析链接，请连接网络后使用。',
        confirmText: '重试',
        cancelText: '继续使用'
      });
      if (go) {
        await delay(400);
        state.env = readEnv();
        if (state.env.network) toast('网络已连接');
        else toast('仍未检测到网络');
      }
    }
  }

  function showConsentGate() {
    return new Promise(function (resolve) {
      var body = document.createElement('div');
      body.className = 'consent-body';
      body.innerHTML = '<p>请阅读用户协议全文（可上下滑动），阅读完成后选择是否同意：</p>';
      var doc = buildLegalBody(AGREEMENT_INTRO, agreementSections());
      doc.classList.add('consent-doc');
      body.appendChild(doc);
      body.insertAdjacentHTML('beforeend',
        '<p class="consent-note">要点：软件免费，不含广告与付费项目；解析记录、歌单与资料只保存在本机，可在“清理软件缓存”里随时删除；申请的权限只用于保存文件、悬浮窗、播放通知和安装更新。</p>' +
        '<p class="consent-note">选择“同意并继续”即表示你已阅读并接受本协议。</p>');
      var footer = document.createElement('div');
      footer.className = 'consent-actions';
      var disagree = document.createElement('button');
      disagree.type = 'button';
      disagree.className = 'button secondary';
      disagree.textContent = '不同意';
      var agree = document.createElement('button');
      agree.type = 'button';
      agree.className = 'button primary';
      agree.textContent = '同意并继续（3s）';
      agree.disabled = true;
      footer.appendChild(disagree);
      footer.appendChild(agree);
      var modal = createModal({
        title: '用户协议',
        body: body,
        footer: footer,
        dismissible: false,
        className: 'consent-modal'
      });
      var readStartedAt = Date.now();
      var agreeReady = false;
      var readTimer = setInterval(function () {
        var left = Math.max(0, 3 - Math.floor((Date.now() - readStartedAt) / 1000));
        if (left > 0) {
          agree.textContent = '同意并继续（' + left + 's）';
          return;
        }
        clearInterval(readTimer);
        agreeReady = true;
        agree.disabled = false;
        agree.textContent = '同意并继续';
      }, 200);
      disagree.addEventListener('click', function () {
        clearInterval(readTimer);
        modal.close();
        resolve(false);
      });
      agree.addEventListener('click', function () {
        if (!agreeReady) return;
        clearInterval(readTimer);
        modal.close();
        resolve(true);
      });
    });
  }

  async function ensureConsent() {
    if (state.data.agreement.accepted === true) return true;
    state.blocked = true;
    document.body.classList.add('consent-pending');
    updateTabbarVisibility();
    var accepted = await showConsentGate();
    document.body.classList.remove('consent-pending');
    if (!accepted) {
      try { Native.finishApp(); } catch (error) { }
      return false;
    }
    state.data.agreement = {
      accepted: true,
      version: APP_VERSION,
      acceptedAt: Date.now()
    };
    persist();
    state.blocked = false;
    updateTabbarVisibility();
    return true;
  }

  async function startup() {
    await delay(250);
    if (!(await ensureConsent())) return;
    state.env = readEnv();
    var gate = networkGateReason(state.env);
    if (gate && !offlineMusicOnly(state.env)) {
      showOfflinePage(gate);
      return;
    }
    state.offlineOnly = !!gate;
    if (state.offlineOnly) updateTabbarVisibility();
    state.data.logs.opens = (Number(state.data.logs.opens) || 0) + 1;
    persistSoon();
    renderInfo();
    var action = '';
    try { action = String(Native.takeLaunchAction() || ''); } catch (error) { action = ''; }

    if (action !== 'uninstall' && !state.data.meta.networkNoticeShown && !state.offlineOnly) {
      state.data.meta.networkNoticeShown = true;
      persist();
      await showNetworkNotice();
    }
    await syncTime(false);
    renderInfo();
    refreshAccount(false).catch(function () { });
    loadHomeNotices().catch(function () { });

    if (!action && !state.data.meta.tourSeen && !state.offlineOnly) {
      await new Promise(function (resolve) {
        state.tourDone = resolve;
        startTour();
      });
    }
    if (state.blocked) return;

    if (action) {
      setTimeout(function () {
        if (action === 'paste') pasteClipboard(false);
        else if (action === 'paste_parse') pasteClipboard(true);
        else if (action === 'open_auth') openAuthDialog(1);
        else if (action === 'uninstall') openUninstallPage();
      }, 300);
      return;
    }

    if (state.offlineOnly) {
      if (state.tab !== 'music') switchTab('music', false);
      return;
    }

    var update = await checkUpdate(false);
    if (update.force) return;
    await maybeShowAd();
    await maybeShowAuth();
    if (materialMergeEnabled()) enterMergeMaterial();
    restoreLastTab();
  }

  // 进程被系统回收后重开，WebView 会重新加载并回到首页。之前停在音乐页的用户，
  // 应该回到音乐页继续看到上次那首，而不是被丢回首页。
  function restoreLastTab() {
    if (state.blocked || state.tour || state.pages.length || state.tab !== 'home') return;
    var meta = state.data && state.data.meta;
    if (!meta || meta.lastTab !== 'music') return;
    if (!featureTabEnabled('music')) return;
    switchTab('music', false);
  }

  function bindScrollJump() {
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'scroll-jump';
    button.hidden = true;
    button.setAttribute('aria-label', '跳转');
    button.innerHTML = icon('arrow');
    document.body.appendChild(button);
    var lastY = window.scrollY || 0;
    var direction = 1;
    var hideTimer = 0;
    window.addEventListener('scroll', function () {
      var y = window.scrollY || 0;
      if (Math.abs(y - lastY) < 4) return;
      direction = y > lastY ? 1 : -1;
      lastY = y;
      if (y < 240) {
        button.hidden = true;
        return;
      }
      button.hidden = false;
      button.classList.toggle('is-down', direction > 0);
      clearTimeout(hideTimer);
      hideTimer = setTimeout(function () { button.hidden = true; }, 1000);
    }, { passive: true });
    button.addEventListener('click', function () {
      window.scrollTo({ top: direction > 0 ? document.documentElement.scrollHeight : 0, behavior: 'smooth' });
      button.hidden = true;
    });
  }

  function bindLongPressCopy() {
    document.addEventListener('contextmenu', function (event) {
      var tag = event.target && event.target.tagName;
      if (tag !== 'INPUT' && tag !== 'TEXTAREA') event.preventDefault();
    });
    var timer = 0;
    var startX = 0;
    var startY = 0;
    function clear() { clearTimeout(timer); timer = 0; }
    document.addEventListener('pointerdown', function (event) {
      var title = event.target.closest('.result-title, .material-card-title');
      if (!title) return;
      startX = event.clientX;
      startY = event.clientY;
      clear();
      timer = setTimeout(function () {
        copyText(title.textContent.trim());
        toast('已复制标题');
      }, 550);
    }, { passive: true });
    document.addEventListener('pointermove', function (event) {
      if (!timer) return;
      if (Math.abs(event.clientX - startX) > 10 || Math.abs(event.clientY - startY) > 10) clear();
    }, { passive: true });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (name) {
      document.addEventListener(name, clear, { passive: true });
    });
  }

  function init() {
    if (state.initStarted) return;
    state.initStarted = true;
    dom.app = $('#app');
    dom.profileCard = $('#profileCard');
    dom.profileAvatar = $('#profileAvatar');
    dom.profileName = $('#profileName');
    dom.profileSignature = $('#profileSignature');
    dom.profileAuthBadge = $('#profileAuthBadge');
    dom.appBg = $('#appBg');
    dom.appBackdrop = $('#appBackdrop');
    dom.countCard = $('#countCard');
    dom.countValue = $('#countValue');
    dom.recordCard = $('#recordCard');
    dom.recordValue = $('#recordValue');
    dom.serviceDot = $('#serviceDot');
    dom.linkField = $('#linkField');
    dom.linkInput = $('#linkInput');
    dom.linkLabel = $('#linkLabel');
    dom.parseBtn = $('#parseBtn');
    dom.parseBtnText = $('#parseBtnText');
    dom.parseModeBtn = $('#parseModeBtn');
    if (dom.parseModeBtn) dom.parseModeBtn.addEventListener('click', openParseModeSheet);
    var subKeyInput = $('#subKeyInput');
    if (subKeyInput) {
      subKeyInput.addEventListener('input', function () {
        state.data.settings.subtitleKey = String(subKeyInput.value || '').trim();
        persistSoon();
      });
      subKeyInput.addEventListener('change', function () {
        state.data.settings.subtitleKey = String(subKeyInput.value || '').trim();
        persist();
      });
    }
    var subGroupBtn = $('#subGroupBtn');
    if (subGroupBtn) subGroupBtn.addEventListener('click', openGroupChatDialog);
    refreshParseModeLabel();
    dom.pasteBtn = $('#pasteBtn');
    dom.clearBtn = $('#clearBtn');
    dom.resultArea = $('#resultArea');
    dom.alertStack = $('#alertStack');
    dom.homeNotice = $('#homeNotice');
    dom.noticeTrack = $('#noticeTrack');
    bindHomeNotice();
    dom.tabbar = $('#tabbar');
    dom.tabLiquid = $('#tabLiquid');
    dom.themeToggle = $('#themeToggle');
    dom.modalRoot = $('#modalRoot');
    dom.sheetRoot = $('#sheetRoot');
    dom.toast = $('#toast');
    dom.snackbar = $('#snackbar');
    dom.snackText = $('#snackText');
    dom.snackUndo = $('#snackUndo');
    dom.homeView = $('#homeView');
    dom.pageRoot = document.createElement('div');
    dom.pageRoot.className = 'page-root';
    document.body.appendChild(dom.pageRoot);

    document.addEventListener('click', function (event) {
      var guide = event.target.closest('[data-live-guide]');
      if (!guide) return;
      event.preventDefault();
      openLiveGuide();
    });

    try {
      var schemeQuery = window.matchMedia('(prefers-color-scheme: dark)');
      var onSchemeChange = function (event) {
        syncSystemTheme(event.matches);
      };
      if (schemeQuery.addEventListener) schemeQuery.addEventListener('change', onSchemeChange);
      else if (schemeQuery.addListener) schemeQuery.addListener(onSchemeChange);
      document.addEventListener('visibilitychange', function () {
        if (!document.hidden) syncSystemTheme(systemPrefersDark());
      });
    } catch (error) { }

    if (!Native) {
      dom.app.innerHTML = '<section class="panel" style="margin-top:24px"><h2>运行环境不支持</h2>' +
        '<p class="panel-desc">请在星拾 Android 应用中打开此页面。</p></section>';
      return;
    }

    try {
      state.env = readEnv();
    } catch (error) {
      state.env = {};
    }
    var stored = {};
    try { stored = nativeParse(Native.getData()) || {}; } catch (error) { stored = {}; }
    state.data = normalizeData(stored);
    musicApplyCacheLimits();
    if (Native.isFloatingEnabled) {
      try { state.data.settings.overlay = !!Native.isFloatingEnabled(); } catch (error) { }
    }
    if (Native.getFloatingConfig) {
      try {
        var config = nativeParse(Native.getFloatingConfig()) || {};
        if (typeof config.directParse === 'boolean') state.data.settings.floatingDirect = config.directParse;
        if (typeof config.autoSave === 'boolean') state.data.settings.floatingAutosave = config.autoSave;
        if (typeof config.showTitle === 'boolean') state.data.settings.floatingTitle = config.showTitle;
        if (typeof config.showLink === 'boolean') state.data.settings.floatingLink = config.showLink;
        if (typeof config.tapClose === 'boolean') state.data.settings.floatingTapClose = config.tapClose;
      } catch (error) { }
    }
    applyManufacturerDefaults();
    var bootMode = state.data.settings.themeMode || 'system';
    applyTheme(resolvedThemeMode(bootMode), false);
    applyThemeAccent(state.data.settings.themeColor || DEFAULT_ACCENT, false);
    applyHomeLogo();
    var gateReason = networkGateReason(state.env);
    if (gateReason && !offlineMusicOnly(state.env)) {
      showOfflinePage(gateReason);
      bindOfflineEvents();
      try { Native.nativeReady(); } catch (error) { }
      return;
    }
    state.offlineOnly = !!gateReason;
    refreshParseModeLabel();
    setTimeout(refreshParseModeLabel, 1200);
    setTimeout(refreshParseModeLabel, 3600);
    bindBaseEvents();
    bindScrollJump();
    bindLongPressCopy();
    renderInfo();
    renderSaves();
    renderService();
    refreshParseModeLabel();
    updateTabbarVisibility();
    setTabActive('home', false);
    state.busy = false;
    try { Native.nativeReady(); } catch (error) { }
    refreshRoot().then(function () {
      renderInfo();
      musicAdoptNative();
    }).catch(function () { });
    if (materialMergeEnabled()) {
      dom.app.hidden = true;
      enterMergeMaterial();
    }
    startup().catch(function () { });
  }

  // 属性测试探针：只在 ?proptest=1 时挂到 window，正式包不受影响。
  if (/[?&]proptest=1/.test(location.search)) {
    window.__xsProbe = {
      extractUrl: extractUrl,
      musicLyricParse: musicLyricParse,
      musicLyricLines: musicLyricLines,
      onlineSongKey: onlineSongKey,
      onlineSameSong: onlineSameSong,
      musicDupKey: musicDupKey,
      saveCategoryOf: saveCategoryOf,
      updateNotesHtml: updateNotesHtml,
      normalizeData: function (raw) { return normalizeData(raw); },
      pageState: function () {
        var top = state.pages.length ? state.pages[state.pages.length - 1] : null;
        return {
          tab: state.tab,
          depth: state.pages.length,
          roots: document.querySelectorAll('.page.is-root').length,
          activeTabs: document.querySelectorAll('.tab.is-active').length,
          topTab: top ? String(top.tab || '') : '',
          topClass: top ? String(top.page.className || '') : '',
          topInDom: top ? document.body.contains(top.page) : false,
          visiblePages: Array.prototype.filter.call(document.querySelectorAll('.page'), function (p) {
            return !p.hidden && p.style.display !== 'none';
          }).length
        };
      },
      switchTab: function (tab) { switchTab(tab); return true; },
      openSettings: function () { openSettingsPage({ root: true }); return true; },
      closePage: function () { closePage(); return true; }
    };
  }

  // ---------------- 宝贝回家（公益寻亲信息） ----------------
  // 接口：随机返回一条走失 / 寻亲信息，需要 apikey。
  // 不写入任何本地存储，每次进解析页都重新取；有解析结果时整块让位。
  var BBHJ_URL = AppSecrets.bbhjUrl || '';
  var BBHJ_KEY = AppSecrets.bbhjKey || '';
  var bbhjSeq = 0;
  var bbhjSource = '';

  function bbhjPanel() { return $('#bbhjPanel'); }

  function bbhjHasResult() {
    var box = dom.resultArea;
    if (!box || !box.classList.contains('visible')) return false;
    var card = box.querySelector('.result-card');
    if (!card || card.classList.contains('result-skeleton')) return false;
    if (card.querySelector('#retryParseBtn')) return false;
    return true;
  }

  function bbhjHeadHtml() {
    return '<div class="bbhj-head"><h2 class="bbhj-title">宝贝回家</h2>' +
      '<button class="bbhj-refresh" type="button" data-bbhj-refresh aria-label="换一条">' +
      '<svg class="icon icon-16"><use href="#i-refresh"></use></svg></button></div>';
  }

  function bbhjYear(value) {
    var match = /(\d{4})/.exec(String(value || ''));
    return match ? match[1] : '';
  }

  function bbhjRender(item) {
    var panel = bbhjPanel();
    if (!panel) return;
    var name = String(item.name || '').trim() || '未署名';
    var sex = String(item.sex || '').trim();
    var born = bbhjYear(item.birth_date);
    var lostTime = String(item.lost_time || '').trim();
    var place = String(item.lost_location || '').replace(/\s*\/\s*/g, ' · ').replace(/,+/g, ' ').replace(/\s+/g, ' ').trim();
    var feature = String(item.feature || '').trim();
    if (/^(无|無|未知|暂无)$/u.test(feature)) feature = '';
    var code = String(item.record_no || '').trim();
    var category = String(item.category_name || '').trim();
    var source = String(item.source_url || '').trim();
    bbhjSource = source;
    var photo = String(item.photo_url || item.list_image_url || '').trim();

    var tags = [];
    if (sex) tags.push(sex);
    if (born) tags.push(born + ' 年生');

    var meta = [];
    if (lostTime) meta.push(lostTime + ' 失踪');
    if (place) meta.push(place);

    var footLeft = [];
    if (code) footLeft.push('编号 ' + code);
    if (category) footLeft.push(category);

    var cardOpen = source ? ' data-bbhj-open role="button" tabindex="0" aria-label="用内置浏览器查看原始寻亲信息"' : '';
    panel.innerHTML = bbhjHeadHtml() +
      '<div class="bbhj-card"' + cardOpen + '>' +
      '<div class="bbhj-body">' +
      (photo ? '<img class="bbhj-photo" src="' + esc(photo) + '" alt="" loading="lazy" referrerpolicy="no-referrer">' : '') +
      '<div class="bbhj-main">' +
      '<span class="bbhj-name">' + esc(name) + (tags.length ? '　' + esc(tags.join(' · ')) : '') + '</span>' +
      (meta.length ? '<span class="bbhj-meta">' + esc(meta.join(' · ')) + '</span>' : '') +
      (feature ? '<p class="bbhj-feature">' + esc(feature) + '</p>' : '') +
      '</div></div>' +
      '<div class="bbhj-foot"><span class="bbhj-code">' + esc(footLeft.join(' · ')) + '</span>' +
      (source ? '<span class="bbhj-link">查看原始信息' +
        '<svg class="icon icon-14"><use href="#i-arrow"></use></svg></span>' : '') +
      '</div></div>';
    panel.hidden = false;
  }

  function bbhjError(message) {
    var panel = bbhjPanel();
    if (!panel) return;
    panel.innerHTML = bbhjHeadHtml() + '<p class="bbhj-empty">' + esc(message) + '</p>';
    panel.hidden = false;
  }

  function bbhjSync() {
    var panel = bbhjPanel();
    if (!panel) return;
    if (bbhjHasResult() || !BBHJ_KEY) {
      bbhjSeq += 1;
      panel.hidden = true;
      return;
    }
    if (panel.innerHTML) panel.hidden = false;
  }

  async function bbhjLoad() {
    var panel = bbhjPanel();
    if (!panel || !BBHJ_URL || !BBHJ_KEY || bbhjHasResult()) { bbhjSync(); return; }
    var seq = ++bbhjSeq;
    if (!panel.querySelector('.bbhj-body')) {
      panel.innerHTML = bbhjHeadHtml() + '<p class="bbhj-empty">正在获取寻亲信息…</p>';
      panel.hidden = false;
    }
    try {
      var url = BBHJ_URL + '?apikey=' + encodeURIComponent(BBHJ_KEY);
      var response = await httpFetch('GET', url, '', '', { 'Accept': 'application/json' }, 15000);
      if (seq !== bbhjSeq) return;
      var text = responseText(response);
      var json = safeJson(text, null);
      var item = json && (json.data || json);
      if (!item || (!item.name && !item.record_no)) {
        bbhjError('暂时没能获取寻亲信息');
        return;
      }
      bbhjRender(item);
    } catch (error) {
      if (seq !== bbhjSeq) return;
      bbhjError('暂时没能获取寻亲信息');
    }
  }

  function bindBbhjPanel() {
    var panel = bbhjPanel();
    if (!panel || panel.__bbhjBound) return;
    panel.__bbhjBound = true;
    panel.addEventListener('click', function (event) {
      var refresh = event.target.closest('[data-bbhj-refresh]');
      if (refresh) { bbhjLoad(); return; }
      if (event.target.closest('[data-bbhj-open]')) { openBbhjSource(bbhjSource); return; }
      if (event.target.closest('.bbhj-empty')) bbhjLoad();
    });
    panel.addEventListener('keydown', function (event) {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      if (!event.target.closest('[data-bbhj-open]')) return;
      event.preventDefault();
      openBbhjSource(bbhjSource);
    });
    if (window.MutationObserver && dom.resultArea) {
      var observer = new MutationObserver(function () { bbhjSync(); });
      observer.observe(dom.resultArea, { childList: true, subtree: true });
      panel.__bbhjObserver = observer;
    }
  }

  function openBbhjSource(url) {
    if (!url) return;
    try {
      if (Native && typeof Native.openBrowser === 'function' && Native.openBrowser(url)) return;
    } catch (error) { }
    try {
      if (Native && typeof Native.openUrl === 'function' && Native.openUrl(url)) return;
    } catch (error) { }
    window.open(url, '_blank', 'noopener');
  }

  function bbhjEnter() {
    bindBbhjPanel();
    bbhjSync();
    bbhjLoad();
  }
  // ---------------- 网易云乐评：播放页顶部堆叠翻牌（每 10 秒一张） ----------------
  var NF_KEY = AppSecrets.nfKey || '';
  var NF_URL = AppSecrets.nfUrl || '';
  var NF_MIN_GAP = 3000;
  var NF_MAX_GAP = 12000;
  var NF_MAX_CARDS = 3;
  var NF_MUTE_MS = 60000;
  var nfHeart = 0;
  var nfBusy = false;
  var nfStack = null;
  var nfCards = [];
  var nfNextAt = 0;
  var nfShown = false;
  var nfMuteUntil = 0;

  function nfReady() {
    return !!(state && state.data && state.data.settings);
  }

  function nfOn() {
    if (!nfReady()) return false;
    return state.data.settings.nfComment !== false;
  }

  function nfPlayerVisible() {
    if (state.tab !== 'music') return false;
    if (document.body.classList.contains('is-lyric-view')) return false;
    if (!document.body.classList.contains('music-mode')) return false;
    if (state.musicPane && state.musicPane !== 'player') return false;
    var view = musicView;
    if (!view || !view.page) return false;
    var root = view.page.page || view.page;
    if (!root || !root.classList || typeof root.classList.contains !== 'function') return false;
    if (!root.classList.contains('mp-page')) return false;
    if (root.hidden) return false;
    var rect = typeof root.getBoundingClientRect === 'function' ? root.getBoundingClientRect() : null;
    if (!rect || rect.width < 40 || rect.height < 40) return false;
    return true;
  }

  function nfRunning() {
    if (!nfOn()) return false;
    if (!nfPlayerVisible()) return false;
    if (!(musicState.prepared && musicState.playing)) return false;
    if (document.querySelector('.sheet.show')) return false;
    return true;
  }

  function nfEnsureStack() {
    if (nfStack && nfStack.parentNode) return nfStack;
    nfStack = document.createElement('div');
    nfStack.id = 'nfStack';
    nfStack.setAttribute('role', 'status');
    nfStack.setAttribute('aria-live', 'polite');
    document.body.appendChild(nfStack);
    nfCards = [];
    return nfStack;
  }

  function nfLayout() {
    for (var i = 0; i < nfCards.length; i++) {
      var node = nfCards[i];
      node.style.zIndex = String(30 - i);
      node.style.scale = i === 0 ? '1' : String(Math.max(0.9, 1 - i * 0.05));
      node.style.opacity = i === 0 ? '1' : String(Math.max(0.24, 0.55 - i * 0.16));
    }
  }

  function nfClearStack() {
    var stack = nfStack;
    if (!stack) { nfCards = []; return; }
    stack.classList.remove('is-show');
    nfShown = false;
    var dead = nfCards;
    nfCards = [];
    setTimeout(function () {
      for (var i = 0; i < dead.length; i++) {
        if (dead[i].parentNode) dead[i].parentNode.removeChild(dead[i]);
      }
    }, 280);
  }

  function nfDismiss() {
    nfMuteUntil = Date.now() + NF_MUTE_MS;
    nfClearStack();
    nfNextAt = 0;
  }

  function nfCardHtml(item) {
    var avatar = String(item.comment_avatar_url || '').trim();
    var avatarHtml = avatar
      ? '<img src="' + esc(avatar) + '" alt="" loading="lazy">'
      : '<img class="nf-avatar-brand" src="assets/logo.png" alt="">';
    return '<span class="nf-avatar' + (avatar ? '' : ' has-brand') + '">' + avatarHtml + '</span>' +
      '<span class="nf-body">' +
      '<span class="nf-text"></span>' +
      '<span class="nf-meta"></span>' +
      '</span>';
  }

  function nfPush(item) {
    if (!item) return;
    var stack = nfEnsureStack();
    var node = document.createElement('div');
    node.className = 'nf-card nf-flip-in';
    node.innerHTML = nfCardHtml(item);
    var textEl = node.querySelector('.nf-text');
    var metaEl = node.querySelector('.nf-meta');
    if (textEl) textEl.textContent = String(item.comment_content || '').trim();
    if (metaEl) metaEl.textContent = nfMetaText(item);
    node.addEventListener('click', nfDismiss);
    stack.insertBefore(node, stack.firstChild);
    nfCards.unshift(node);
    while (nfCards.length > NF_MAX_CARDS) {
      var old = nfCards.pop();
      if (old && old.parentNode) old.parentNode.removeChild(old);
    }
    nfLayout();
    if (!stack.classList.contains('is-show')) {
      stack.classList.add('is-show');
      nfShown = true;
    }
    try {
      if (typeof langApplyTree === 'function') langApplyTree(node);
    } catch (error) { }
  }

  function nfMetaText(item) {
    var parts = [];
    var nickname = String(item.comment_nickname || '').trim();
    var title = String(item.title || item.album || '').trim();
    var liked = Number(item.comment_liked_count);
    if (nickname) parts.push(nickname);
    if (title) parts.push('「' + title + '」');
    if (liked > 0) parts.push(liked >= 10000 ? (Math.round(liked / 1000) / 10) + ' 万赞' : liked + ' 赞');
    return parts.join(' · ');
  }

  function nfFetchComment() {
    if (!NF_URL || !NF_KEY) return Promise.resolve(null);
    var url = NF_URL + '?apikey=' + encodeURIComponent(NF_KEY);
    return httpFetch('GET', url, '', '', { 'Accept': 'application/json' }, 15000).then(function (response) {
      var body = response && response.body;
      if (!body) return null;
      var parsed;
      try {
        parsed = JSON.parse(body);
      } catch (error) {
        return null;
      }
      var data = parsed && parsed.data;
      if (!data || !String(data.comment_content || '').trim()) return null;
      return data;
    });
  }

  function nfSpin() {
    if (nfBusy) return;
    nfBusy = true;
    nfFetchComment().then(function (item) {
      nfBusy = false;
      if (!item) return;
      if (!nfRunning()) return;
      if (Date.now() < nfMuteUntil) return;
      nfPush(item);
    }).catch(function () {
      nfBusy = false;
    });
  }

  function nfNextGap() {
    return NF_MIN_GAP + Math.round(Math.random() * (NF_MAX_GAP - NF_MIN_GAP));
  }

  function nfHeartbeat() {
    if (!nfReady()) return;
    var now = Date.now();
    if (!nfRunning() || now < nfMuteUntil) {
      if (nfShown) nfClearStack();
      nfNextAt = 0;
      return;
    }
    if (!nfNextAt) {
      nfNextAt = now + nfNextGap();
      nfSpin();
      return;
    }
    if (now >= nfNextAt) {
      nfNextAt = now + nfNextGap();
      nfSpin();
    }
  }

  function nfToggle() {
    var next = !nfOn();
    state.data.settings.nfComment = next;
    persist();
    if (next) {
      nfMuteUntil = 0;
      nfNextAt = 0;
      toast('网易云乐评已开启');
    } else {
      nfClearStack();
      nfNextAt = 0;
      toast('网易云乐评已关闭');
    }
  }

  function nfBootstrap() {
    clearInterval(nfHeart);
    nfHeart = setInterval(nfHeartbeat, 1000);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        nfClearStack();
        nfNextAt = 0;
      }
    });
  }

  function nfBootOnce() {
    nfBootstrap();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', nfBootOnce);
  else nfBootOnce();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { init(); langBootstrap(); bbhjEnter(); });
  } else {
    init();
    langBootstrap();
    bbhjEnter();
  }
})();








