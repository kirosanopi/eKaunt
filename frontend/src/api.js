const API = '/api';

export async function getEquipment(search = '') {
  const url = search ? `${API}/equipment?search=${encodeURIComponent(search)}` : `${API}/equipment`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Ошибка загрузки');
  return res.json();
}

export async function getEquipmentById(id) {
  const res = await fetch(`${API}/equipment/${id}`);
  if (!res.ok) throw new Error('Ошибка загрузки');
  return res.json();
}

export async function createEquipment(data) {
  const res = await fetch(`${API}/equipment`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Ошибка создания');
  return json;
}

export async function updateEquipment(id, data) {
  const res = await fetch(`${API}/equipment/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Ошибка обновления');
  return json;
}

export async function deleteEquipment(id) {
  const res = await fetch(`${API}/equipment/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Ошибка удаления');
  return res.json();
}

export async function getCategories() {
  const res = await fetch(`${API}/categories`);
  if (!res.ok) throw new Error('Ошибка загрузки категорий');
  return res.json();
}