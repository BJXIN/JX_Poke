/* ==========================================================================
   属性弱点&抗性页交互逻辑 (Weakness & Resistance Page Script)
   从 html/weakness-resistance.html 内联脚本抽离而来，页面只保留
       <script src="../js/weakness-resistance.js"></script>
   --------------------------------------------------------------------------
   职责：环形属性选择器的选中态、信息面板内容生成、点空白取消选中
   数据：typeData（属性名称与图标）、typeRelations（弱点 / 抗性关系）
   注意：图片路径相对「页面」解析，属性图标统一放在 img/types/，子目录页面用 ../img/types/
   ========================================================================== */
(function () {
  'use strict';

  document.addEventListener("DOMContentLoaded", function () {
    const selectorItems = document.querySelectorAll(".energy-img-item");
    const propertyWheel = document.getElementById("propertyWheel");
    const infoPanel = document.getElementById("infoPanel");
    const infoTitle = document.getElementById("infoTitle");
    const infoContent = document.getElementById("infoContent");

    if (!propertyWheel || !infoPanel || !infoTitle || !infoContent) return;

    let selectedType = null;

    const typeData = {
      'c': { name: '草属性', img: '../img/types/type-grass.png' },
      'h': { name: '火属性', img: '../img/types/type-fire.png' },
      's': { name: '水属性', img: '../img/types/type-water.png' },
      'l': { name: '雷属性', img: '../img/types/type-lightning.png' },
      'ch': { name: '超能力属性', img: '../img/types/type-psychic.png' },
      'd': { name: '格斗属性', img: '../img/types/type-fighting.png' },
      'e': { name: '恶属性', img: '../img/types/type-darkness.png' },
      'g': { name: '钢属性', img: '../img/types/type-metal.png' },
      'lo': { name: '龙属性', img: '../img/types/type-dragon.png' },
      'w': { name: '无色属性', img: '../img/types/type-colorless.png' },
      'empty': { name: '无', img: '' }
    };

    const typeRelations = {
      'c': { weak: ['h', 'l'], resist: ['d', 'empty'] },
      'h': { weak: ['s', 'l'], resist: ['d', 'empty'] },
      's': { weak: ['l', 'g'], resist: ['d', 'empty'] },
      'l': { weak: ['d', 'l'], resist: ['d', 'empty'] },
      'ch': { weak: ['e', 'g', 'l'], resist: ['d', 'empty'] },
      'd': { weak: ['ch', 'c'], resist: ['empty'] },
      'e': { weak: ['c', 'd', 'l'], resist: ['d', 'empty'] },
      'g': { weak: ['h', 'l'], resist: ['c', 'd'] },
      'lo': { weak: ['empty'], resist: ['empty'] },
      'w': { weak: ['d', 'l'], resist: ['d', 'empty'] }
    };

    function handleSelectType(type) {
      if (selectedType === type) {
        selectedType = null;
      } else {
        selectedType = type;
      }
      updateSelector();
      updateInfoPanel();
    }

    selectorItems.forEach(item => {
      item.addEventListener("click", function (e) {
        e.stopPropagation();
        handleSelectType(this.getAttribute("data-type"));
      });
    });

    // 点击页面空白处取消选中；点页脚区域时不重置，避免打开页脚链接同时把选中态清掉
    document.addEventListener("click", function (e) {
      if (e.target.closest(".page-footer")) return;
      if (selectedType !== null) {
        selectedType = null;
        updateSelector();
        updateInfoPanel();
      }
    });

    infoPanel.addEventListener("click", function (e) {
      e.stopPropagation();
    });

    propertyWheel.addEventListener("click", function (e) {
      e.stopPropagation();
    });

    function updateSelector() {
      selectorItems.forEach(item => {
        if (item.getAttribute("data-type") === selectedType) {
          item.classList.add("active");
        } else {
          item.classList.remove("active");
        }
      });
    }

    function updateInfoPanel() {
      if (!selectedType) {
        infoTitle.innerHTML = `📌 属性的弱点&抗性说明`;
        infoContent.innerHTML = `<span class="empty-status">请点击下方环形栏中的属性图标查看详情</span>`;
        return;
      }

      const currentObj = typeData[selectedType];
      const relations = typeRelations[selectedType] || { weak: [], resist: [] };

      const weakTypes = relations.weak.map(t => typeData[t]);
      const resistTypes = relations.resist.map(t => typeData[t]);

      infoTitle.innerHTML = `📌 ${currentObj.name} 的弱点与抗性`;

      let html = '';

      html += `
        <div class="flow-side left-side">
          <div class="flow-group">
            <span class="flow-label weak-title">弱点</span>
            <div class="flow-icons-list">
      `;
      weakTypes.forEach((item, idx) => {
        if (idx > 0) html += `<span class="flow-or-text">或</span>`;
        if (item.name === '无') {
          html += `<div class="flow-icon-card empty-card" title="无"></div>`;
        } else {
          html += `<div class="flow-icon-card weak-card" title="${item.name}"><img src="${item.img}" alt="${item.name}"></div>`;
        }
      });
      html += `
            </div>
          </div>
          <div class="flow-arrow">⬅</div>
        </div>
      `;

      html += `
        <div class="flow-center">
          <span class="flow-label">当前属性</span>
          <div class="flow-icon-card current-card" title="${currentObj.name}"><img src="${currentObj.img}" alt="${currentObj.name}"></div>
        </div>
      `;

      html += `
        <div class="flow-side right-side">
          <div class="flow-arrow">➡</div>
          <div class="flow-group">
            <span class="flow-label resist-title">抗性</span>
            <div class="flow-icons-list">
      `;
      resistTypes.forEach((item, idx) => {
        if (idx > 0) html += `<span class="flow-or-text">或</span>`;
        if (item.name === '无') {
          html += `<div class="flow-icon-card empty-card" title="无"></div>`;
        } else {
          html += `<div class="flow-icon-card resist-card" title="${item.name}"><img src="${item.img}" alt="${item.name}"></div>`;
        }
      });
      html += `
            </div>
          </div>
        </div>
      `;

      infoContent.innerHTML = html;
    }
  });
})();
