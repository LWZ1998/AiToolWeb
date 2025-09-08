/*
  summary.js（汇总页）
  - 渲染本地已保存条目
  - 删除单条/清空
  - 导出为单个 HTML（内嵌图片）或 JSON 文件
*/

(function() {
  /** @type {HTMLUListElement} */
  const summaryList = document.getElementById('summary-list');
  /** @type {HTMLButtonElement} */
  const exportHtmlBtn = document.getElementById('export-html');
  /** @type {HTMLButtonElement} */
  const exportJsonBtn = document.getElementById('export-json');
  /** @type {HTMLButtonElement} */
  const clearBtn = document.getElementById('clear-storage');

  function render() {
    const entries = window.StorageAPI.loadEntries();
    summaryList.innerHTML = '';
    if (entries.length === 0) {
      const empty = document.createElement('li');
      empty.className = 'entry';
      empty.textContent = '暂无数据。请先在收集页添加并保存。';
      summaryList.appendChild(empty);
      return;
    }
    entries
      .slice()
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .forEach(entry => {
        const li = document.createElement('li');
        li.className = 'entry';
        const header = document.createElement('div');
        header.className = 'entry-header';
        const date = document.createElement('div');
        date.className = 'entry-date';
        date.textContent = new Date(entry.createdAt).toLocaleString();
        const actions = document.createElement('div');
        const del = document.createElement('button');
        del.className = 'btn danger';
        del.textContent = '删除';
        del.addEventListener('click', () => {
          if (confirm('确定删除该条目？')) {
            window.StorageAPI.removeEntry(entry.id);
            render();
          }
        });
        actions.appendChild(del);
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
        summaryList.appendChild(li);
      });
  }

  clearBtn.addEventListener('click', () => {
    if (confirm('清空所有数据？此操作不可撤销。')) {
      window.StorageAPI.clearAll();
      render();
    }
  });

  exportHtmlBtn.addEventListener('click', () => {
    const entries = window.StorageAPI.loadEntries();
    const doc = buildStandaloneHtml(entries);
    downloadText(doc, `收集汇总_${formatDateFileName(new Date())}.html`, 'text/html');
  });

  exportJsonBtn.addEventListener('click', () => {
    const entries = window.StorageAPI.loadEntries();
    const json = JSON.stringify(entries, null, 2);
    downloadText(json, `收集汇总_${formatDateFileName(new Date())}.json`, 'application/json');
  });

  function buildStandaloneHtml(entries) {
    // 生成一个可离线查看的 HTML，内嵌样式与数据
    const safe = Array.isArray(entries) ? entries : [];
    const style = `
      body{font:16px/1.6 -apple-system,system-ui,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,'PingFang SC','Hiragino Sans GB','Microsoft YaHei',sans-serif;margin:0;background:#f6f7f9;color:#0b0f14}
      .wrap{max-width:960px;margin:0 auto;padding:20px}
      h1{font-size:22px}
      .entry{background:#fff;border:1px solid #e8ecf1;border-radius:12px;padding:12px;margin:12px 0}
      .date{color:#5f6b7a;font-size:13px}
      .thumbs{display:grid;grid-template-columns:repeat(auto-fill,minmax(100px,1fr));gap:8px;margin-top:8px}
      .thumbs img{width:100%;height:90px;object-fit:cover;border-radius:8px;border:1px solid #e8ecf1}
    `;
    const items = safe.map(e => `
      <div class="entry">
        <div class="date">${new Date(e.createdAt).toLocaleString()}</div>
        <div>${escapeHtml(e.text || '(无文字)')}</div>
        <div class="thumbs">
          ${(e.images||[]).map(src => `<img src="${src}" />`).join('')}
        </div>
      </div>
    `).join('');
    return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>收集汇总导出</title><style>${style}</style></head><body><div class="wrap"><h1>收集汇总导出</h1>${items}</div></body></html>`;
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"]+/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[s]));
  }

  function downloadText(text, fileName, mime) {
    const blob = new Blob([text], { type: mime + ';charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function pad(n) { return n.toString().padStart(2, '0'); }
  function formatDateFileName(d) {
    return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}_${pad(d.getHours())}-${pad(d.getMinutes())}-${pad(d.getSeconds())}`;
  }

  render();
})();


