<#
  make_preview.ps1 - 生成浏览器预览页 web/__test.html（仅本地调试，构建脚本会排除）
  用法: powershell -File .\scripts\make_preview.ps1
#>
param([string]$Root = (Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)))

$index = Join-Path $Root "web\index.html"
$out   = Join-Path $Root "web\__test.html"
$html  = Get-Content -LiteralPath $index -Raw

$inject = @'
<script>
try {
  var __seed = JSON.parse(localStorage.getItem('__mock_data') || '{}');
  __seed.agreement = { accepted: true, version: '1.3.5', acceptedAt: Date.now() };
  try { Object.defineProperty(navigator, "onLine", { get: function () { return true; }, configurable: true }); } catch (e) { }
  __seed.meta = __seed.meta || {};
  __seed.meta.tourSeen = true;
  __seed.meta.networkNoticeShown = true;
  var __q = new URLSearchParams(location.search);
  var __theme = __q.get('theme');
  if (__theme) {
    __seed.settings = __seed.settings || {};
    __seed.settings.themeMode = __theme;
    __seed.settings.themeColor = __q.get('color') || __seed.settings.themeColor || 'blue';
  }
  localStorage.setItem('__mock_data', JSON.stringify(__seed));
  var __flag = __q.get('flag');
  if (__flag) localStorage.setItem('__mock_root', decodeURIComponent(__flag));
} catch (e) {}
</script>
<script src="js/mock-native.js"></script>
<script>
(function () {
  var params = new URLSearchParams(location.search);
  function step(fn, tries) {
    tries = tries == null ? 40 : tries;
    if (tries <= 0) return;
    try { if (fn() !== false) return; } catch (e) {}
    setTimeout(function () { step(fn, tries - 1); }, 100);
  }
  window.addEventListener('load', function () {
    step(function () {
      if (!window.__appReady && !document.querySelector('.tab')) return false;
      return true;
    });
    var tab = params.get('tab');
    var text = params.get('text');
    var sel = params.get('click');
    setTimeout(function () {
      if (tab) {
        var btn = document.querySelector('.tab[data-tab="' + tab + '"]');
        if (btn) { try { btn.click(); } catch (e) { console.log('tab click error', e); } }
      }
      var tries = 0;
      var fired = false;
      var fill = params.get('fill');
      if (fill) {
        var input = document.querySelector('#linkInput');
        if (input) {
          input.value = fill;
          input.dispatchEvent(new Event('input', { bubbles: true }));
          input.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }
      (function attempt() {
        if (fired) return;
        if (sel) {
          var el = document.querySelector(sel);
          if (el) { try { el.click(); } catch (e) { console.log('click error', e); } fired = true; }
        }
        if (!fired && text) {
          var nodes = document.querySelectorAll('button, .setting-row, .settings-entry, .material-entry, .material-card, [role="button"]');
          for (var i = 0; i < nodes.length; i++) {
            if ((nodes[i].textContent || '').indexOf(text) >= 0) { nodes[i].click(); fired = true; break; }
          }
        }
        if (fired || (!sel && !text)) return;
        if (++tries < 30) setTimeout(attempt, 200);
      })();
      var text2 = params.get('text2');
      if (text2) {
        setTimeout(function () {
          var nodes2 = document.querySelectorAll('button, .setting-row, .sheet-title, [role="button"], .material-card');
          for (var j = 0; j < nodes2.length; j++) {
            if ((nodes2[j].textContent || '').indexOf(text2) >= 0) { nodes2[j].click(); break; }
          }
        }, 1200);
      }
      var click2 = params.get('click2');
      if (click2) {
        setTimeout(function () {
          var el2 = document.querySelector(click2);
          if (el2) el2.click();
        }, 2600);
      }
      var click3 = params.get('click3');
      if (click3) {
        setTimeout(function () {
          var el3 = document.querySelector(click3);
          if (el3) el3.click();
        }, 3400);
      }
      var text3 = params.get('text3');
      if (text3) {
        setTimeout(function () {
          var nodes3 = document.querySelectorAll('button, .music-sheet-row, [role="button"]');
          for (var k = 0; k < nodes3.length; k++) {
            if ((nodes3[k].textContent || '').indexOf(text3) >= 0) { nodes3[k].click(); break; }
          }
        }, 4200);
      }
      var click5 = params.get('click5');
      if (click5) {
        setTimeout(function () {
          var el5 = document.querySelector(click5);
          if (el5) el5.click();
        }, 7000);
      }
      var longpress = params.get('longpress');
      if (longpress) {
        setTimeout(function () {
          var lp = document.querySelector(longpress);
          if (!lp) return;
          var r = lp.getBoundingClientRect();
          var opt = { bubbles: true, cancelable: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, pointerId: 1, pointerType: 'touch', isPrimary: true };
          try { lp.dispatchEvent(new PointerEvent('pointerdown', opt)); } catch (e) {}
          setTimeout(function () {
            try { lp.dispatchEvent(new PointerEvent('pointerup', opt)); } catch (e) {}
          }, 700);
        }, 500);
      }
      var click4 = params.get('click4');
      if (click4) {
        setTimeout(function () {
          var el4 = document.querySelector(click4);
          if (el4) el4.click();
        }, 5600);
      }
      var text4 = params.get('text4');
      if (text4) {
        setTimeout(function () {
          var nodes4 = document.querySelectorAll('button, .music-sheet-row, [role="button"]');
          for (var k4 = 0; k4 < nodes4.length; k4++) {
            if ((nodes4[k4].textContent || '').indexOf(text4) >= 0) { nodes4[k4].click(); break; }
          }
        }, 6200);
      }
      if (params.get('probe')) {
        setTimeout(function () {
          var list = params.get('probe').split(',');
          var out = [];
          list.forEach(function (sel) {
            var el = document.querySelector(sel);
            if (!el) { out.push(sel + ' => MISSING'); return; }
            var r = el.getBoundingClientRect();
            var cs = getComputedStyle(el);
            out.push(sel + ' => rect(' + Math.round(r.left) + ',' + Math.round(r.top) + ',' + Math.round(r.width) + 'x' + Math.round(r.height) + ') display=' + cs.display + ' pos=' + cs.position + ' z=' + cs.zIndex + ' bg=' + cs.backgroundColor + ' bgimg=' + (cs.backgroundImage === 'none' ? 'none' : 'IMG') + ' tf=' + cs.transform + ' op=' + cs.opacity + ' fg=' + cs.color + ' mix=' + cs.mixBlendMode + ' filter=' + cs.filter + ' scrollTop=' + (el.scrollTop || 0) + ' html=' + (el.innerHTML || '').replace(/\s+/g, ' ').slice(0, 110));
          });
          out.push('body.class=' + document.body.className + ' html.theme=' + document.documentElement.getAttribute('data-theme') + ' docH=' + document.documentElement.scrollHeight + ' winH=' + window.innerHeight + ' winW=' + window.innerWidth);
          var pre = document.createElement('pre');
          pre.id = '__probe';
          pre.textContent = out.join('\n');
          pre.style.cssText = 'position:fixed;inset:0;z-index:99999;margin:0;padding:8px;background:#fff;color:#000;font:11px/1.45 monospace;white-space:pre-wrap;word-break:break-all;overflow:auto';
          document.body.appendChild(pre);
          document.title = 'PROBE READY';
        }, 6000);
      }
    }, 500);
  });
})();
</script>
<script src="js/app.js"></script>
'@

$result = $html -replace '(?s)<script src="js/app\.js"></script>', $inject
if ($result -eq $html) { throw "make_preview: 未找到 app.js 引用，注入失败" }
Set-Content -LiteralPath $out -Value $result -Encoding UTF8
Write-Output "preview written: $out"

