/* ==========================================================================
   页面交互主脚本：抽屉、声明式跳转、左侧目录高亮与折叠
   --------------------------------------------------------------------------
   目录
     1  卡牌分类抽屉   默认展开、标题点击不折叠、子抽屉状态记忆
     2  跳转链接       data-href 声明式跳转（新窗口 / 当前窗口）+ 键盘可达
     3  左侧目录       平滑跳转、滚动高亮、点击标题缩放
   ========================================================================== */
document.addEventListener("DOMContentLoaded", function() {
  /* ==========================================================================
     1. 卡牌分类抽屉与折叠规则交互、状态记忆
     ========================================================================== */
  const categoryDrawers = document.querySelectorAll('details.category-drawer');
  categoryDrawers.forEach(drawer => {
    drawer.open = true;
    const summary = drawer.querySelector('summary.category-title');
    if (summary) {
      summary.addEventListener('click', function(e) {
        e.preventDefault();
      });
    }
  });

  const subDrawers = document.querySelectorAll('details.sub-drawer');
  subDrawers.forEach((drawer, index) => {
    const storageKey = 'sub_drawer_state_' + index;
    const savedState = localStorage.getItem(storageKey);
    if (savedState !== null) {
      drawer.open = savedState === 'true';
    }
    drawer.addEventListener('toggle', function() {
      localStorage.setItem(storageKey, drawer.open);
    });
  });

  /* ==========================================================================
     2. 跳转链接：data-href 声明目标地址，不使用 <a href>，因此鼠标悬停时
        浏览器不会在左下角弹出链接预览条
        - 默认：新窗口打开（页脚外链）
        - 加 data-self="true"：当前窗口跳转（首页导航卡片）
     ========================================================================== */
  document.addEventListener('click', function(e) {
    const target = e.target.closest('[data-href]');
    if (!target) return;
    const url = target.getAttribute('data-href');
    if (!url) return;
    if (target.getAttribute('data-self') === 'true') {
      window.location.href = url;
    } else {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  });

  // 键盘可达：不带 href 的元素不会被 Tab 聚焦，需 tabindex 放在元素上，这里补 Enter / 空格
  document.addEventListener('keydown', function(e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const target = e.target.closest('[data-href]');
    if (!target) return;
    e.preventDefault();
    target.click();
  });

  /* ==========================================================================
     3. 左侧大类目录平滑跳转、滚动高亮、点击标题缩放
        （回顶按钮的显隐已移到 js/floating-widgets.js，本文件不再处理）
     ========================================================================== */
  const navLinks = document.querySelectorAll('.side-nav-list a');
  const sections = Array.from(navLinks).map(link => {
    const href = link.getAttribute('href');
    if (!href || !href.startsWith('#')) return null;
    const id = href.replace('#', '');
    return document.getElementById(id);
  }).filter(Boolean);

  navLinks.forEach(link => {
    link.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      if (href && href.startsWith('#')) {
        e.preventDefault();
        const targetId = href.replace('#', '');
        const targetEl = document.getElementById(targetId);
        if (targetEl) {
          const targetTop = targetEl.getBoundingClientRect().top + window.pageYOffset - 20;
          window.scrollTo({
            top: targetTop,
            behavior: 'smooth'
          });
        }
      }
    });
  });

  window.addEventListener('scroll', function() {
    // 3.1 目录高亮
    let currentId = '';
    sections.forEach(sec => {
      const top = sec.getBoundingClientRect().top;
      if (top <= 120) {
        currentId = sec.id;
      }
    });

    navLinks.forEach(link => {
      const href = link.getAttribute('href');
      if (href === '#' + currentId) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  });

  /* 3.3 点击「目录」标题缩放：展开 ⇄ 收起成小胶囊（CSS 负责过渡，JS 只切类） */
  const sideNav = document.getElementById("sideNav");
  const sideNavTitle = document.getElementById("sideNavTitle");

  if (sideNav && sideNavTitle) {
    const setCollapsed = collapsed => {
      sideNav.classList.toggle("is-collapsed", collapsed);
      sideNavTitle.setAttribute("aria-expanded", String(!collapsed));
    };

    sideNavTitle.addEventListener("click", () => {
      setCollapsed(!sideNav.classList.contains("is-collapsed"));
    });

    // 键盘可达：Enter / 空格 等同点击
    sideNavTitle.addEventListener("keydown", e => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      sideNavTitle.click();
    });
  }
});
