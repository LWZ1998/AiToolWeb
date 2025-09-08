/*
  storage.js
  - 提供对 localStorage 的统一读写与数据结构定义
  - 数据结构 Entry：{ id, text, images: [dataUrl], createdAt }
  - 所有图片以 Data URL 保存，便于离线导出
*/

(function() {
  const STORAGE_KEY = 'collector_entries_v1';

  function loadEntries() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const data = JSON.parse(raw);
      if (!Array.isArray(data)) return [];
      return data;
    } catch (err) {
      console.error('读取本地数据失败:', err);
      return [];
    }
  }

  function saveEntries(entries) {
    try {
      const safe = Array.isArray(entries) ? entries : [];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(safe));
    } catch (err) {
      console.error('写入本地数据失败:', err);
    }
  }

  function addEntries(newEntries) {
    const list = loadEntries();
    const merged = list.concat(newEntries);
    saveEntries(merged);
  }

  function removeEntry(id) {
    const list = loadEntries().filter(e => e.id !== id);
    saveEntries(list);
  }

  function clearAll() {
    saveEntries([]);
  }

  function createEntry(text, images) {
    return {
      id: 'e_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8),
      text: String(text || '').trim(),
      images: Array.isArray(images) ? images : [],
      createdAt: new Date().toISOString()
    };
  }

  // 暴露到全局（简单项目，不做模块打包）
  window.StorageAPI = {
    loadEntries,
    saveEntries,
    addEntries,
    removeEntry,
    clearAll,
    createEntry
  };
})();


