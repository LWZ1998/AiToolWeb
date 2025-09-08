/*
  index.js（收集页）
  - 处理表单：文本 + 多图上传
  - 预览图片，支持移除
  - 暂存到本页列表，再统一保存到 localStorage
*/

(function() {
  /** @type {HTMLTextAreaElement} */
  const textInput = document.getElementById('text-input');
  /** @type {HTMLInputElement} */
  const imageInput = document.getElementById('image-input');
  /** @type {HTMLDivElement} */
  const imagePreview = document.getElementById('image-preview');
  /** @type {HTMLFormElement} */
  const form = document.getElementById('entry-form');
  /** @type {HTMLButtonElement} */
  const clearFormBtn = document.getElementById('clear-form');
  /** @type {HTMLUListElement} */
  const tempList = document.getElementById('temp-list');
  /** @type {HTMLButtonElement} */
  const saveBtn = document.getElementById('save-to-storage');
  /** @type {HTMLButtonElement} */
  const resetTempBtn = document.getElementById('reset-temp');

  /** 本页暂存的 Entry 列表 */
  let tempEntries = [];
  /** 当前表单中已选图片（Data URL） */
  let selectedImages = [];

  function renderPreview() {
    imagePreview.innerHTML = '';
    selectedImages.forEach((src, index) => {
      const item = document.createElement('div');
      item.className = 'preview-item';
      const img = document.createElement('img');
      img.src = src;
      const remove = document.createElement('button');
      remove.className = 'remove';
      remove.title = '移除';
      remove.textContent = '×';
      remove.addEventListener('click', () => {
        selectedImages.splice(index, 1);
        renderPreview();
      });
      item.appendChild(img);
      item.appendChild(remove);
      imagePreview.appendChild(item);
    });
  }

  function renderTempList() {
    tempList.innerHTML = '';
    tempEntries.forEach(entry => {
      const li = document.createElement('li');
      li.className = 'entry';
      const header = document.createElement('div');
      header.className = 'entry-header';
      const date = document.createElement('div');
      date.className = 'entry-date';
      date.textContent = new Date(entry.createdAt).toLocaleString();
      const actions = document.createElement('div');
      const removeBtn = document.createElement('button');
      removeBtn.className = 'btn danger';
      removeBtn.textContent = '删除';
      removeBtn.addEventListener('click', () => {
        tempEntries = tempEntries.filter(e => e.id !== entry.id);
        renderTempList();
      });
      actions.appendChild(removeBtn);
      header.appendChild(date);
      header.appendChild(actions);
      const text = document.createElement('div');
      text.textContent = entry.text || '(无文字)';
      const thumbs = document.createElement('div');
      thumbs.className = 'thumbs';
      entry.images.forEach(src => {
        const img = document.createElement('img');
        img.src = src;
        thumbs.appendChild(img);
      });
      li.appendChild(header);
      li.appendChild(text);
      li.appendChild(thumbs);
      tempList.appendChild(li);
    });
  }

  function resetForm() {
    textInput.value = '';
    imageInput.value = '';
    selectedImages = [];
    renderPreview();
  }

  imageInput.addEventListener('change', async () => {
    const files = Array.from(imageInput.files || []);
    for (const file of files) {
      const dataUrl = await readFileAsDataURL(file);
      selectedImages.push(dataUrl);
    }
    renderPreview();
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = textInput.value.trim();
    if (!text && selectedImages.length === 0) {
      alert('请输入文字或选择至少一张图片');
      return;
    }
    const entry = window.StorageAPI.createEntry(text, selectedImages);
    tempEntries.unshift(entry);
    renderTempList();
    resetForm();
  });

  clearFormBtn.addEventListener('click', () => { resetForm(); });
  resetTempBtn.addEventListener('click', () => {
    if (tempEntries.length === 0) return;
    if (confirm('清空本页暂存？此操作不可撤销。')) {
      tempEntries = [];
      renderTempList();
    }
  });

  saveBtn.addEventListener('click', () => {
    if (tempEntries.length === 0) {
      alert('没有可保存的条目');
      return;
    }
    window.StorageAPI.addEntries(tempEntries);
    tempEntries = [];
    renderTempList();
    alert('已保存到浏览器，前往“查看汇总”页可导出');
  });

  function readFileAsDataURL(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }
})();


