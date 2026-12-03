/* 掉落特效模块（可复用）：粒子 + 全局开关 + 分组选择设置
 *
 * 用法：引用顺序不能乱，本文件必须放在前面两行之后
 *   <script src="js/floating-widgets.js"></script>    （提供悬浮工具组，本文件把按钮插进去）
 *   <script src="js/pokemon-sprites.js"></script>     （提供 15 组宝可梦池数据，首组为默认的初代151）
 *   <script src="js/pokemon-fall.js"></script>        （本文件：掉落特效 + 开关 + 设置面板）
 *
 * 行为：
 *   - 开关按钮插在工具组「返回主页」之后，设置按钮紧跟开关；
 *   - 设置按钮只在特效点亮时出现，关闭特效时自动收起面板；
 *   - 分组勾选存 localStorage（pokemon_fall_groups），开关状态存 pokemon_fall_enabled，全站共用。
 */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    const FW = window.FloatingWidgets; // 通用悬浮工具组（可选，缺失时自行兜底）

    const PAGE_PATH = (window.location.pathname || "").replace(/\\/g, "/");
    const IN_SUB_DIR = /\/html\//i.test(PAGE_PATH);
    const BASE_PATH = FW && FW.basePath ? FW.basePath : (IN_SUB_DIR ? "../" : "");

    /* ------------------------------------------------------------------
       掉落容器：全屏 fixed 层，粒子在其中自上而下飘落
       ------------------------------------------------------------------ */
    const container = document.createElement("div");
    container.className = "pokemon-fall-container";
    document.body.appendChild(container);

    // 把按钮放进工具组：有 FloatingWidgets 就插到「回顶」之前，否则自己建一个容器
    function addToWidgetGroup(btn) {
      if (FW && typeof FW.addButton === "function") {
        FW.addButton(btn);
        return btn;
      }
      let group = document.querySelector(".floating-widget-group");
      if (!group) {
        group = document.createElement("div");
        group.className = "floating-widget-group";
        document.body.appendChild(group);
      }
      group.appendChild(btn);
      return btn;
    }

    /* ------------------------------------------------------------------
       4.0 宝可梦池与分组筛选
       分组数据来自 js/pokemon-sprites.js，
       勾选结果存 localStorage（pokemon_fall_groups），全站共用同一份设置
       ------------------------------------------------------------------ */
    const SPRITE_GROUPS = Array.isArray(window.POKEMON_SPRITE_GROUPS) ? window.POKEMON_SPRITE_GROUPS : [];
    const ALL_GROUP_IDS = SPRITE_GROUPS.map(function (group) { return group.id; });
    const GROUPS_STORAGE_KEY = "pokemon_fall_groups";
    const DEFAULT_GROUP_ID = "gen1-151"; // 未选任何分组时的默认宝可梦池（初代 151 只）

    // 数据文件没加载成功时的兜底（保留原默认的伊布家族 9 只，使用本地图片）
    // 路径均相对于 img/ 目录
    const FALLBACK_SPRITES = [
      "pokemon/eevee-family/133.png",
      "pokemon/eevee-family/134.png",
      "pokemon/eevee-family/135.png",
      "pokemon/eevee-family/136.png",
      "pokemon/eevee-family/196.png",
      "pokemon/eevee-family/197.png",
      "pokemon/eevee-family/470.png",
      "pokemon/eevee-family/471.png",
      "pokemon/eevee-family/700.png"
    ];

    function readSelectedGroups() {
      try {
        const saved = JSON.parse(localStorage.getItem(GROUPS_STORAGE_KEY) || "null");
        if (Array.isArray(saved)) {
          const valid = saved.filter(function (id) { return ALL_GROUP_IDS.indexOf(id) !== -1; });
          if (valid.length) return valid;
          if (saved.length === 0) return []; // 用户曾主动清空 → 保持空选择，宝可梦池回落默认分组（初代151）
        }
      } catch (err) {
        // 本地数据损坏时忽略，回落到默认
      }
      return ALL_GROUP_IDS.slice(); // 默认：全部选中
    }

    let selectedGroupIds = readSelectedGroups();
    let spritePool = [];

    function rebuildSpritePool() {
      const pool = [];
      SPRITE_GROUPS.forEach(function (group) {
        if (selectedGroupIds.indexOf(group.id) !== -1) {
          group.sprites.forEach(function (sprite) { pool.push(sprite.file); });
        }
      });

      if (!SPRITE_GROUPS.length) {
        // 数据文件没加载成功：用内置兜底（伊布家族 9 只）
        spritePool = FALLBACK_SPRITES;
      } else if (!pool.length) {
        // 一个分组都没勾选：默认回落到初代151，避免特效「看起来坏了」
        const defaultGroup = SPRITE_GROUPS.filter(function (group) { return group.id === DEFAULT_GROUP_ID; })[0];
        spritePool = defaultGroup ? defaultGroup.sprites.map(function (sprite) { return sprite.file; }) : FALLBACK_SPRITES;
      } else {
        spritePool = pool;
      }
    }

    function saveSelectedGroups() {
      try {
        localStorage.setItem(GROUPS_STORAGE_KEY, JSON.stringify(selectedGroupIds));
      } catch (err) {
        // 存储不可用时只影响记忆，不影响本次使用
      }
    }

    rebuildSpritePool();

    /* ------------------------------------------------------------------
       4.1 掉落特效开关按钮（工具组中「返回主页」之后）
       ------------------------------------------------------------------ */
    const toggleBtn = document.createElement("button");
    toggleBtn.className = "floating-action-btn pokemon-toggle-btn";
    toggleBtn.type = "button";
    toggleBtn.title = "开启掉落";
    toggleBtn.innerHTML = `<img src="${BASE_PATH}img/ui/pikachu-outline.png" alt="掉落" class="widget-icon-img">`;
    addToWidgetGroup(toggleBtn);

    /* ------------------------------------------------------------------
       4.2 宝可梦选择设置按钮（紧跟开关，仅在特效点亮后显示）
       ------------------------------------------------------------------ */
    const settingsBtn = document.createElement("button");
    settingsBtn.className = "floating-action-btn pokemon-settings-btn";
    settingsBtn.type = "button";
    settingsBtn.title = "掉落设置";
    settingsBtn.setAttribute("aria-expanded", "false");
    settingsBtn.innerHTML = `
      <svg class="widget-icon-svg" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="3"></circle>
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
      </svg>
    `;
    addToWidgetGroup(settingsBtn);

    /* ------------------------------------------------------------------
       4.3 宝可梦选择设置面板
       结构：分组多选 + 全选/清空 + 已选汇总
       规则：勾选即生效（掉落粒子实时换成新池），结果写入 localStorage 全站共用
       ------------------------------------------------------------------ */
    const settingsPanel = document.createElement("div");
    settingsPanel.className = "pokemon-settings-panel";
    settingsPanel.hidden = true;
    settingsPanel.innerHTML = `
      <div class="settings-panel-head">
        <span class="settings-panel-title">宝可梦选择</span>
        <button type="button" class="settings-panel-close" title="关闭">×</button>
      </div>
      <div class="settings-panel-groups"></div>
      <div class="settings-panel-tools">
        <button type="button" class="settings-mini-btn" data-action="all">全选</button>
        <button type="button" class="settings-mini-btn" data-action="none">清空</button>
        <span class="settings-panel-summary"></span>
      </div>
      <p class="settings-panel-tip">勾选参与掉落的宝可梦分组；<br>未勾选任何分组时默认使用初代151；<br>设置全站生效。</p>
    `;
    document.body.appendChild(settingsPanel);

    const groupsBox = settingsPanel.querySelector(".settings-panel-groups");
    const summaryEl = settingsPanel.querySelector(".settings-panel-summary");

    function updateSummary() {
      if (!SPRITE_GROUPS.length) {
        summaryEl.textContent = "未读取到宝可梦数据";
        return;
      }
      if (!selectedGroupIds.length) {
        summaryEl.textContent = "未选分组 · 默认初代151";
        return;
      }
      summaryEl.textContent = `已选 ${selectedGroupIds.length}/${SPRITE_GROUPS.length} 组`;
    }

    function renderGroupChips() {
      groupsBox.innerHTML = "";

      if (!SPRITE_GROUPS.length) {
        groupsBox.innerHTML = `<p class="settings-panel-empty">未读取到宝可梦数据，请检查 js/pokemon-sprites.js 是否正确加载。</p>`;
        return;
      }

      SPRITE_GROUPS.forEach(function (group) {
        const selected = selectedGroupIds.indexOf(group.id) !== -1;
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "sprite-group-chip" + (selected ? " selected" : "") + (group.wide ? " chip-wide" : "");
        chip.setAttribute("aria-pressed", String(selected));
        chip.setAttribute("aria-label", group.name);
        chip.innerHTML = `<span class="chip-name">${group.name}</span>`;
        chip.addEventListener("click", function (e) {
          e.stopPropagation();
          const index = selectedGroupIds.indexOf(group.id);
          if (index === -1) {
            selectedGroupIds.push(group.id);
          } else {
            selectedGroupIds.splice(index, 1);
          }
          applyGroupSelection();
        });
        groupsBox.appendChild(chip);
      });
    }

    // 勾选变化后：存盘 → 重算宝可梦池 → 刷新面板与汇总
    function applyGroupSelection() {
      saveSelectedGroups();
      rebuildSpritePool();
      renderGroupChips();
      updateSummary();
    }

    function openSettings() {
      settingsPanel.hidden = false;
      settingsBtn.classList.add("active");
      settingsBtn.setAttribute("aria-expanded", "true");
    }

    function closeSettings() {
      settingsPanel.hidden = true;
      settingsBtn.classList.remove("active");
      settingsBtn.setAttribute("aria-expanded", "false");
    }

    settingsBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      if (settingsPanel.hidden) {
        openSettings();
      } else {
        closeSettings();
      }
    });

    settingsPanel.addEventListener("click", function (e) {
      e.stopPropagation();
    });

    settingsPanel.querySelector(".settings-panel-close").addEventListener("click", closeSettings);

    settingsPanel.querySelector('[data-action="all"]').addEventListener("click", function () {
      selectedGroupIds = ALL_GROUP_IDS.slice();
      applyGroupSelection();
    });

    settingsPanel.querySelector('[data-action="none"]').addEventListener("click", function () {
      selectedGroupIds = [];
      applyGroupSelection();
    });

    // 点面板外部或按 Esc 收起
    document.addEventListener("click", function () {
      if (!settingsPanel.hidden) closeSettings();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !settingsPanel.hidden) closeSettings();
    });

    renderGroupChips();
    updateSummary();

    /* ------------------------------------------------------------------
       4.4 粒子生成与开关状态
       ------------------------------------------------------------------ */
    let timer = null;
    let isEnabled = localStorage.getItem("pokemon_fall_enabled") !== "false";

    function createPokemon(initialDelay = false) {
      if (!isEnabled || !spritePool.length) return;
      const img = document.createElement("img");
      img.className = "falling-pokemon";

      const randomImg = spritePool[Math.floor(Math.random() * spritePool.length)];
      // 本地图片：路径相对于 img/ 目录（pokemon-sprites.js 里只存相对路径）
      img.src = `${BASE_PATH}img/${randomImg}`;
      // 图片缺失时不留下破图图标
      img.onerror = function () {
        img.remove();
      };

      const startLeft = Math.random() * 92 + 2;
      const duration = Math.random() * 4 + 5;
      // 尺寸范围：桌面 30~50px，窄屏（<=768px）收紧到 20~40px
      const minSize = window.innerWidth <= 768 ? 20 : 30;
      const maxSize = window.innerWidth <= 768 ? 40 : 50;
      const size = Math.round(Math.random() * (maxSize - minSize) + minSize);

      img.style.left = `${startLeft}vw`;
      img.style.width = `${size}px`;
      img.style.height = `${size}px`;
      img.style.animationDuration = `${duration}s`;

      // 跨页面跳转后的初次加载赋随机负延迟，让宝可梦一开始就错落分布在屏幕中
      if (initialDelay) {
        const randomDelay = Math.random() * -duration;
        img.style.animationDelay = `${randomDelay}s`;
      }

      container.appendChild(img);

      setTimeout(function () {
        img.remove();
      }, duration * 1000);
    }

    function updateState(active, isInitialLoad = false) {
      isEnabled = active;
      localStorage.setItem("pokemon_fall_enabled", active);

      const iconImg = toggleBtn.querySelector(".widget-icon-img");

      // 悬停提示随状态变化：开启时提示「关闭掉落」，关闭时提示「开启掉落」
      toggleBtn.title = active ? "关闭掉落" : "开启掉落";

      // 设置按钮只在特效点亮时出现（紧跟开关按钮之后）
      settingsBtn.classList.toggle("visible", active);
      if (!active) {
        closeSettings();
      }

      if (active) {
        toggleBtn.classList.add("active");
        if (iconImg) iconImg.src = `${BASE_PATH}img/ui/pikachu-filled.png`;

        if (!timer) {
          if (isInitialLoad) {
            // 初次加载时瞬间散落不同进度的宝可梦，实现无缝衔接
            for (let i = 0; i < 20; i++) {
              createPokemon(true);
            }
          }
          timer = setInterval(function () { createPokemon(false); }, 300);
        }
      } else {
        toggleBtn.classList.remove("active");
        if (iconImg) iconImg.src = `${BASE_PATH}img/ui/pikachu-outline.png`;
        if (timer) {
          clearInterval(timer);
          timer = null;
        }
        container.innerHTML = "";
      }
    }

    toggleBtn.addEventListener("click", function () {
      updateState(!isEnabled, false);
    });

    // 页面加载完成时以初次加载模式启动，完美衔接跳转前的掉落状态
    updateState(isEnabled, true);
  });
})();
