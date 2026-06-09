/* main.js — 투두 리스트 앱 */
const TODO_KEY = 'todo-list';

const getItems = () => JSON.parse(localStorage.getItem(TODO_KEY) || '[]');
const saveItems = (items) => localStorage.setItem(TODO_KEY, JSON.stringify(items));

let currentFilter = 'all';

const filterFns = {
  all: () => true,
  active: item => !item.done,
  done: item => item.done,
};

const render = () => {
  const items = getItems();
  const filtered = items.filter(filterFns[currentFilter]);
  const list = document.querySelector('[data-todo-list]');
  const count = document.querySelector('[data-todo-count]');
  const clearBtn = document.querySelector('[data-clear-done]');

  // 필터 버튼 활성화 상태
  document.querySelectorAll('[data-filter]').forEach(btn => {
    btn.classList.toggle('todo__filter-btn--active', btn.dataset.filter === currentFilter);
    btn.setAttribute('aria-selected', btn.dataset.filter === currentFilter);
  });

  // 목록 렌더링
  if (filtered.length === 0) {
    list.innerHTML = '<li class="todo__empty" role="status">항목이 없습니다.</li>';
  } else {
    list.innerHTML = filtered.map(item => `
      <li class="todo-item" data-id="${item.id}">
        <input type="checkbox" class="todo-item__check" id="check-${item.id}"
          ${item.done ? 'checked' : ''} aria-label="${escapeAttr(item.text)} 완료 체크"
          data-toggle="${item.id}">
        <label for="check-${item.id}" class="todo-item__text ${item.done ? 'todo-item__text--done' : ''}">
          ${escapeHtml(item.text)}
        </label>
        <button type="button" class="todo-item__delete-btn" aria-label="${escapeAttr(item.text)} 삭제"
          data-delete="${item.id}">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </button>
      </li>
    `).join('');
  }

  // 통계
  const doneCount = items.filter(i => i.done).length;
  count.textContent = `전체 ${items.length}개 · 완료 ${doneCount}개`;
  clearBtn.style.visibility = doneCount > 0 ? 'visible' : 'hidden';
};

const escapeHtml = (str) => str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const escapeAttr = (str) => str.replace(/"/g, '&quot;');

const addItem = () => {
  const input = document.querySelector('[data-todo-input]');
  const text = input.value.trim();
  if (!text) { input.focus(); return; }
  const items = getItems();
  items.push({ id: Date.now().toString(), text, done: false });
  saveItems(items);
  input.value = '';
  render();
};

document.addEventListener('DOMContentLoaded', () => {
  // 추가 버튼 / Enter 키
  document.querySelector('[data-add-btn]').addEventListener('click', addItem);
  document.querySelector('[data-todo-input]').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') addItem();
  });

  // 필터 탭
  document.querySelector('[data-filters]').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-filter]');
    if (!btn) return;
    currentFilter = btn.dataset.filter;
    render();
  });

  // 토글 / 삭제 — 이벤트 위임
  document.querySelector('[data-todo-list]').addEventListener('change', (e) => {
    const id = e.target.dataset.toggle;
    if (!id) return;
    const items = getItems();
    const item = items.find(i => i.id === id);
    if (item) { item.done = !item.done; saveItems(items); render(); }
  });

  document.querySelector('[data-todo-list]').addEventListener('click', (e) => {
    const id = e.target.closest('[data-delete]')?.dataset.delete;
    if (!id) return;
    const items = getItems().filter(i => i.id !== id);
    saveItems(items);
    render();
  });

  // 완료 항목 전체 삭제
  document.querySelector('[data-clear-done]').addEventListener('click', () => {
    saveItems(getItems().filter(i => !i.done));
    render();
  });

  render();
});
