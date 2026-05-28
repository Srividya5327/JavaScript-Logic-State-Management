// --- State ---
let todos = JSON.parse(localStorage.getItem('todos')) || [];
let filter = 'all';

// --- Persistence ---
const save = () => localStorage.setItem('todos', JSON.stringify(todos));

// --- CRUD ---
const addTodo = (text) => {
  todos.push({ id: Date.now(), text, completed: false });
  save();
};

const deleteTodo = (id) => {
  todos = todos.filter(t => t.id !== id);
  save();
};

const toggleTodo = (id) => {
  const todo = todos.find(t => t.id === id);
  if (todo) { todo.completed = !todo.completed; save(); }
};

const updateTodo = (id, text) => {
  const todo = todos.find(t => t.id === id);
  if (todo) { todo.text = text.trim() || todo.text; save(); }
};

const clearCompleted = () => {
  todos = todos.filter(t => !t.completed);
  save();
};

// --- Render ---
const getFiltered = () => ({
  all: todos,
  active: todos.filter(t => !t.completed),
  completed: todos.filter(t => t.completed),
})[filter];

const render = () => {
  const list = document.getElementById('todo-list');
  const filtered = getFiltered();

  list.innerHTML = filtered.length
    ? filtered.map(({ id, text, completed }) => `
        <li class="todo-item ${completed ? 'completed' : ''}" data-id="${id}">
          <input type="checkbox" ${completed ? 'checked' : ''} />
          <span class="todo-text">${escapeHtml(text)}</span>
          <button class="btn-edit">Edit</button>
          <button class="btn-delete">✕</button>
        </li>`).join('')
    : `<li style="text-align:center;color:#bbb;padding:16px">No tasks here</li>`;

  const active = todos.filter(t => !t.completed).length;
  document.getElementById('items-left').textContent =
    `${active} item${active !== 1 ? 's' : ''} left`;
};

const escapeHtml = (str) =>
  str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

// --- Event Delegation ---
document.getElementById('todo-list').addEventListener('click', (e) => {
  const item = e.target.closest('.todo-item');
  if (!item) return;
  const id = Number(item.dataset.id);

  if (e.target.matches('input[type="checkbox"]')) {
    toggleTodo(id);
    render();
  }

  if (e.target.matches('.btn-delete')) {
    deleteTodo(id);
    render();
  }

  if (e.target.matches('.btn-edit')) {
    const span = item.querySelector('.todo-text');
    const isEditing = span.contentEditable === 'true';

    if (isEditing) {
      updateTodo(id, span.textContent);
      span.contentEditable = 'false';
      e.target.textContent = 'Edit';
      render();
    } else {
      span.contentEditable = 'true';
      span.focus();
      // Place cursor at end
      const range = document.createRange();
      range.selectNodeContents(span);
      range.collapse(false);
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      e.target.textContent = 'Save';
    }
  }
});

// Save on Enter key while editing
document.getElementById('todo-list').addEventListener('keydown', (e) => {
  if (e.key !== 'Enter') return;
  const span = e.target.closest('.todo-text');
  if (span?.contentEditable === 'true') {
    e.preventDefault();
    const item = span.closest('.todo-item');
    updateTodo(Number(item.dataset.id), span.textContent);
    span.contentEditable = 'false';
    item.querySelector('.btn-edit').textContent = 'Edit';
    render();
  }
});

// --- Form Submit ---
document.getElementById('todo-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = document.getElementById('todo-input');
  const text = input.value.trim();
  if (!text) return;
  addTodo(text);
  input.value = '';
  render();
});

// --- Filters ---
document.querySelector('.filters').addEventListener('click', (e) => {
  if (!e.target.matches('.filter-btn')) return;
  filter = e.target.dataset.filter;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  e.target.classList.add('active');
  render();
});

// --- Clear Completed ---
document.getElementById('clear-completed').addEventListener('click', () => {
  clearCompleted();
  render();
});

// --- Init ---
render();
