import { useEffect, useState, useCallback } from 'react';
import {
  getEquipment, getCategories, createEquipment,
  updateEquipment, deleteEquipment, getEquipmentById,
} from './api';
import './App.css';

const STATUSES = ['В наличии', 'Выдано сотруднику', 'На обслуживании', 'Списано'];

const EMPTY_FORM = {
  name: '', manufacturer: '', model: '',
  inventory_number: '', status: 'В наличии', category_id: '',
};

export default function App() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const [viewItem, setViewItem] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getEquipment(search);
      setItems(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    getCategories().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setShowForm(true);
  };

  const openEdit = (item) => {
    setForm({
      name: item.name,
      manufacturer: item.manufacturer,
      model: item.model,
      inventory_number: item.inventory_number,
      status: item.status,
      category_id: item.category_id || '',
    });
    setEditingId(item.id);
    setShowForm(true);
  };

  const submitForm = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        category_id: form.category_id ? Number(form.category_id) : null,
      };
      if (editingId) {
        await updateEquipment(editingId, payload);
      } else {
        await createEquipment(payload);
      }
      setShowForm(false);
      load();
    } catch (err) {
      alert(err.message);
    }
  };

  const remove = async (id) => {
    if (!confirm('Удалить оборудование?')) return;
    try {
      await deleteEquipment(id);
      load();
    } catch (err) {
      alert(err.message);
    }
  };

  const openDetails = async (id) => {
    try {
      const data = await getEquipmentById(id);
      setViewItem(data);
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="app">
      <header>
        <h1>eKaunt</h1>
        <p className="subtitle">Учёт техники и оборудования IT-компании</p>
      </header>

      <div className="toolbar">
        <input
          type="text"
          placeholder="Поиск по названию или инвентарному номеру..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="primary" onClick={openCreate}>+ Добавить</button>
      </div>

      {error && <div className="error">{error}</div>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Название</th>
              <th>Производитель</th>
              <th>Модель</th>
              <th>Категория</th>
              <th>Инв. №</th>
              <th>Статус</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan="7" className="empty">Загрузка...</td></tr>
            )}
            {!loading && items.length === 0 && (
              <tr><td colSpan="7" className="empty">Ничего не найдено</td></tr>
            )}
            {items.map((it) => (
              <tr key={it.id}>
                <td>{it.name}</td>
                <td>{it.manufacturer}</td>
                <td>{it.model}</td>
                <td>{it.category_name || '—'}</td>
                <td><code>{it.inventory_number}</code></td>
                <td><span className={`status status-${statusKey(it.status)}`}>{it.status}</span></td>
                <td className="actions">
                  <button onClick={() => openDetails(it.id)}>≡</button>
                  <button onClick={() => openEdit(it)}>⇱</button>
                  <button onClick={() => remove(it.id)}>✕</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="modal-backdrop" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>{editingId ? 'Редактирование' : 'Новое оборудование'}</h2>
            <form onSubmit={submitForm} className="form">
              <label>
                Название*
                <input required value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </label>
              <label>
                Производитель*
                <input required value={form.manufacturer}
                  onChange={(e) => setForm({ ...form, manufacturer: e.target.value })} />
              </label>
              <label>
                Модель*
                <input required value={form.model}
                  onChange={(e) => setForm({ ...form, model: e.target.value })} />
              </label>
              <label>
                Инвентарный номер*
                <input required value={form.inventory_number}
                  onChange={(e) => setForm({ ...form, inventory_number: e.target.value })} />
              </label>
              <label>
                Статус
                <select value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </label>
              <label>
                Категория
                <select value={form.category_id}
                  onChange={(e) => setForm({ ...form, category_id: e.target.value })}>
                  <option value="">— без категории —</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </label>
              <div className="form-actions">
                <button type="button" onClick={() => setShowForm(false)}>Отмена</button>
                <button type="submit" className="primary">
                  {editingId ? 'Сохранить' : 'Создать'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {viewItem && (
        <div className="modal-backdrop" onClick={() => setViewItem(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Подробная информация</h2>
            <dl className="details">
              <dt>Название</dt><dd>{viewItem.name}</dd>
              <dt>Производитель</dt><dd>{viewItem.manufacturer}</dd>
              <dt>Модель</dt><dd>{viewItem.model}</dd>
              <dt>Категория</dt><dd>{viewItem.category_name || '—'}</dd>
              <dt>Инвентарный номер</dt><dd><code>{viewItem.inventory_number}</code></dd>
              <dt>Статус</dt>
              <dd><span className={`status status-${statusKey(viewItem.status)}`}>{viewItem.status}</span></dd>
            </dl>
            <div className="form-actions">
              <button onClick={() => setViewItem(null)}>Закрыть</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function statusKey(s) {
  switch (s) {
    case 'В наличии': return 'ok';
    case 'Выдано сотруднику': return 'issued';
    case 'На обслуживании': return 'service';
    case 'Списано': return 'off';
    default: return 'ok';
  }
}