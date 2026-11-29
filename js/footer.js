/* ==========================================================================
   公共页脚组件 (Shared Page Footer)
   --------------------------------------------------------------------------
   用法：在任意页面 </body> 之前加一行
       <script src="../js/footer.js"></script>   （根目录页面用 js/footer.js）

   规则：
   1. 版权说明固定显示：© BJ_Xin白敬新 · 版权所有
   2. 超链接按「链接组」整组引用，组内顺序即展示顺序，分隔符自动生成：
      <body data-footer-group="regulation">         → 赛制组（简中 / 繁中tw / 繁中hk / 日版）
      <body data-footer-group="custom">             → 自建组（当前为空，填内容后即生效）
      <body data-footer-group="regulation,custom">  → 多组依次拼接显示
      <body data-regulation>                        → 旧写法，等价于 regulation 组（保留兼容）
      <body>                                        → 只显示版权
   3. 组内没有任何链接时，该组不渲染任何内容（页面只剩版权），不会报错
   4. 新增/修改链接只改下面 LINK_GROUPS，全站同步生效
   5. 样式来自 css/common.css 的 .page-footer
   6. 若页面已有 .page-footer 则不重复插入；<body data-no-footer> 可关闭页脚
   7. 链接新窗口打开由 js/main.js 的 data-href 监听统一处理
   ========================================================================== */
(function () {
  'use strict';

  var SCRIPT_EL = document.currentScript;

  /* ---------- 页脚配置：改这里即可，全站生效 ---------- */
  var FOOTER_COPYRIGHT = '© BJ_Xin白敬新 · 版权所有';

  /* 链接组注册表：组名 → 链接数组
     - regulation：赛制组，四个官方规则链接整组统一引用
     - custom：预留空组，以后哪个页面要用别的链接，直接往数组里加一条即可
       示例：{ text: '显示文字', href: 'https://链接地址' }，删掉即改回空组 */
  var LINK_GROUPS = {
    regulation: [
      { text: '简中赛制', href: 'https://www.pokemon.cn/tcg-rules-regulation' },
      { text: '繁中(tw)赛制', href: 'https://asia.pokemon-card.com/tw/rules/regulation/' },
      { text: '繁中(hk)赛制', href: 'https://asia.pokemon-card.com/hk/rules/regulation/' },
      { text: '日版赛制', href: 'https://www.pokemon-card.com/rules/regulation/index.html' }
    ],
    custom: []
  };

  /* ---------- 读取页面声明的链接组 ---------- */
  function getGroupNames() {
    var raw = null;

    if (document.body) {
      raw = document.body.getAttribute('data-footer-group');
    }
    if (!raw && SCRIPT_EL) {
      raw = SCRIPT_EL.getAttribute('data-footer-group');
    }

    var names = [];
    if (raw) {
      String(raw).toLowerCase().replace(/，/g, ',').split(/[,\s]+/).forEach(function (name) {
        if (name) names.push(name);
      });
    }

    /* 兼容旧写法：<body data-regulation> 等价于引用 regulation 组 */
    var legacy = (document.body && document.body.hasAttribute('data-regulation')) ||
                 (SCRIPT_EL && SCRIPT_EL.hasAttribute('data-regulation'));
    if (legacy) names.push('regulation');

    /* 去重并保持声明顺序 */
    return names.filter(function (name, index) {
      return names.indexOf(name) === index;
    });
  }

  /* ---------- 汇总页面引用到的所有链接 ---------- */
  function collectLinks() {
    var links = [];

    getGroupNames().forEach(function (groupName) {
      var group = LINK_GROUPS[groupName];
      if (!group || !group.length) return;
      group.forEach(function (item) {
        if (!item || !item.text || !item.href) return;
        links.push(item);
      });
    });

    return links;
  }

  /* ---------- 构建页脚 DOM ---------- */
  function buildFooter() {
    var footer = document.createElement('footer');
    footer.className = 'page-footer';

    var container = document.createElement('div');
    container.className = 'footer-container';

    var links = collectLinks();

    if (links.length) {
      var nav = document.createElement('nav');
      nav.className = 'footer-links';

      links.forEach(function (item, index) {
        if (index > 0) {
          var divider = document.createElement('span');
          divider.className = 'footer-divider';
          divider.textContent = '|';
          nav.appendChild(divider);
        }
        var link = document.createElement('span');
        link.className = 'footer-link';
        link.setAttribute('data-href', item.href);
        link.textContent = item.text;
        nav.appendChild(link);
      });

      container.appendChild(nav);
    }

    var copyright = document.createElement('div');
    copyright.className = 'footer-copyright';
    copyright.textContent = FOOTER_COPYRIGHT;
    container.appendChild(copyright);

    footer.appendChild(container);
    return footer;
  }

  /* ---------- 挂载页脚 ---------- */
  function renderFooter() {
    if (!document.body) return;
    if (document.body.hasAttribute('data-no-footer')) return;
    if (document.querySelector('.page-footer')) return;

    var footer = buildFooter();
    var slot = document.getElementById('footer-slot');

    if (slot) {
      slot.appendChild(footer);
      slot.removeAttribute('id');
    } else {
      document.body.appendChild(footer);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderFooter);
  } else {
    renderFooter();
  }
})();
