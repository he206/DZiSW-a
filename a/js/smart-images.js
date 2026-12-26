(function () {
  const MAP = {
    apples: { id: 1, cn: ['苹果', '红富士'] },
    corn: { id: 2, cn: ['玉米', '甜糯玉米'] },
    eggs: { id: 3, cn: ['鸡蛋', '土鸡蛋'] },
    'recipe-beef': { id: 4, cn: ['芹菜炒牛肉', '牛肉'] },
    'hero-farm': { id: 5, cn: ['田间', '农田', '主图', '禾田', '蔬果'] },
    greens: { id: 6, cn: ['青菜', '生菜', '绿叶菜'] },
    cucumber: { id: 7, cn: ['黄瓜'] },
    rice: { id: 8, cn: ['大米', '香米', '米'] },
    'recipe-beans': { id: 9, cn: ['豆角', '清炒豆角'] },
    'recipe-ribs': { id: 10, cn: ['排骨', '红烧排骨'] },
    'recipe-lotus': { id: 11, cn: ['藕片', '酸辣藕片', '莲藕'] },
    tomato: { id: 12, cn: ['番茄', '西红柿'] }
  };

  const EXTS = ['.jpg', '.jpeg', '.png', '.webp', '.JPG', '.PNG', '.JPEG'];

  function detectKey(img) {
    const src = img.getAttribute('src') || '';
    const base = src.split('/').pop().replace(/\.[^.]+$/, '').toLowerCase();

    if (MAP[base]) return base;

    const alt = img.getAttribute('alt') || '';
    for (const key in MAP) {
      const item = MAP[key];
      if (item.cn.some(word => alt.includes(word))) {
        return key;
      }
    }
    return null;
  }

  function buildCandidates(key, originalBase) {
    const item = MAP[key];
    const paths = [];
    const prefixes = ['images/', '', './images/', './'];

    const bases = [originalBase, key, String(item.id), ...item.cn].filter(Boolean);

    // 优先尝试原英文名和序号 1~12
    const priorityBases = [originalBase, key, String(item.id)];
    priorityBases.forEach(name => {
      prefixes.forEach(prefix => {
        EXTS.forEach(ext => {
          paths.push(prefix + name + ext);
        });
      });
    });

    // 再尝试中文名
    item.cn.forEach(name => {
      prefixes.forEach(prefix => {
        ['.jpg', '.jpeg', '.png', '.webp'].forEach(ext => {
          paths.push(prefix + name + ext);
        });
      });
    });

    return [...new Set(paths)];
  }

  function fixImage(img) {
    if (img.dataset.smartFixed === '1') return;
    const key = detectKey(img);
    if (!key) return;

    const originalBase = (img.getAttribute('src') || '')
      .split('/')
      .pop()
      .replace(/\.[^.]+$/, '');

    const candidates = buildCandidates(key, originalBase);
    let index = 0;

    function tryNext() {
      if (index >= candidates.length) {
        img.style.background = '#f1f1f1';
        img.style.objectFit = 'contain';
        img.style.padding = '10px';
        img.dataset.smartFixed = '1';
        return;
      }

      const path = candidates[index++];
      const tester = new Image();

      tester.onload = function () {
        img.src = path;
        img.dataset.smartFixed = '1';
      };

      tester.onerror = tryNext;
      tester.src = path;
    }

    tryNext();
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('img').forEach(fixImage);
  });

  window.addEventListener('load', function () {
    document.querySelectorAll('img').forEach(img => {
      if (!img.complete || img.naturalWidth === 0) {
        fixImage(img);
      }
    });
  });
})();