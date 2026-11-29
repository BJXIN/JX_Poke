/* 通用悬浮工具组（可复用）：返回主页 + 回到顶部
 *
 * 用法：在想拥有这套悬浮按钮的页面里引用本文件即可
 *   <script src="js/floating-widgets.js"></script>          （根目录页面）
 *   <script src="../js/floating-widgets.js"></script>       （html/ 子目录页面）
 *
 * 行为：
 *   - 首页（index.html）不显示这两个按钮，只创建工具组容器，仍然可用；
 *   - 内页自动显示「返回主页」（最上方，自动判断 ../ 前缀）与「回到顶部」（最下方，滚动 300px 后出现）；
 *   - 其他功能模块（如掉落特效）可用 FloatingWidgets.addButton(btn) 把按钮插到工具组中间：
 *     顺序即「返回主页 → 各模块按钮 → 回到顶部」。
 */
(function () {
  "use strict";

  // 统一解析当前页面位置，供工具组与其他模块共用
  const PAGE_PATH = (window.location.pathname || "").replace(/\\/g, "/");
  const PAGE_FILE = (PAGE_PATH.split("/").pop() || "index.html").toLowerCase();
  const IS_HOME_PAGE = PAGE_FILE === "" || PAGE_FILE === "index.html";
  const IN_SUB_DIR = /\/html\//i.test(PAGE_PATH);
  const PATH_PREFIX = IN_SUB_DIR ? "../" : "";

  const FloatingWidgets = {
    basePath: PATH_PREFIX, // 资源前缀：子目录页面为 "../"，根目录页面为 ""
    isHomePage: IS_HOME_PAGE,
    group: null, // 工具组容器 div
    backToTopBtn: null, // 回到顶部按钮（无则为 null）
    mount: mount,
    addButton: addButton
  };

  // 创建工具组（幂等：重复调用只会返回同一个容器）
  function mount() {
    if (FloatingWidgets.group) return FloatingWidgets.group;

    const group = document.createElement("div");
    group.className = "floating-widget-group";
    document.body.appendChild(group);
    FloatingWidgets.group = group;

    // 首页内容短，不需要返回主页和回到顶部
    if (IS_HOME_PAGE) return group;

    // 返回主页（最上方）
    const homeBtn = document.createElement("a");
    homeBtn.className = "floating-action-btn home-icon-btn";
    homeBtn.href = IN_SUB_DIR ? "../index.html" : "index.html";
    homeBtn.title = "返回主页";
    homeBtn.innerHTML = `
      <svg class="widget-icon-svg" viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
        <polyline points="9 22 9 12 15 12 15 22"></polyline>
      </svg>
    `;
    group.appendChild(homeBtn);

    // 回到顶部（最下方，滚动后展开）
    const backToTopBtn = document.createElement("button");
    backToTopBtn.className = "floating-action-btn back-to-top-btn";
    backToTopBtn.type = "button";
    backToTopBtn.title = "点击回到顶部";
    backToTopBtn.innerHTML = `<img src="${PATH_PREFIX}img/ui/scroll-top.png" alt="回到顶部" class="widget-icon-img">`;
    backToTopBtn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    group.appendChild(backToTopBtn);
    FloatingWidgets.backToTopBtn = backToTopBtn;

    window.addEventListener("scroll", function () {
      if (window.scrollY > 300) {
        backToTopBtn.classList.add("visible");
      } else {
        backToTopBtn.classList.remove("visible");
      }
    });

    return group;
  }

  // 把按钮插入工具组：落在「返回主页」之后、「回到顶部」之前
  function addButton(btn) {
    const group = mount();
    group.insertBefore(btn, FloatingWidgets.backToTopBtn || null);
    return btn;
  }

  window.FloatingWidgets = FloatingWidgets;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else {
    mount();
  }
})();
