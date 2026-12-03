import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';

const book = {
  id: '31941e66-2db5-451c-9cea-fa7abd84106c', titulo: 'Relatos', autor: 'Autora', cultura_id: 'c1', cultura: 'Wixárika',
  isbn: '968-29-8518-8', codigo: '968-29-8518-8', stock: 2, disponible: true, recomendado: true, anio: 1996,
  editorial: 'Ed', seccion: 'Sala', sinopsis: ''
};
const updateBookInInventory = vi.fn();

vi.mock('../services/inventoryService', () => ({
  getInventoryBooks: vi.fn(async () => [book]),
  addBookToInventory: vi.fn(),
  updateBookInInventory: (...a) => updateBookInInventory(...a),
  removeBookFromInventory: vi.fn(),
  adjustStock: vi.fn(),
  toggleRecommendation: vi.fn(),
  subscribeInventory: () => () => {}
}));
vi.mock('../services/culturalService', () => ({
  getCultures: vi.fn(async () => [{ id: 'c1', nombre: 'Wixárika' }]),
  subscribeCultures: () => () => {}
}));

import { BooksManagementView } from './BooksManagementView.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let container;
let root;
const flush = () => act(async () => { await new Promise((r) => setTimeout(r, 0)); });

beforeEach(async () => {
  updateBookInInventory.mockReset();
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  await act(async () => root.render(<BooksManagementView />));
  await flush();
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

const openEditAndSave = async () => {
  act(() => container.querySelector('[title="Editar información del libro"]').click());
  const form = container.querySelector('form');
  await act(async () => form.requestSubmit());
  await flush();
};

describe('Guardar cambios de un libro', () => {
  it('si falla, el error se ve dentro del modal y el modal sigue abierto', async () => {
    updateBookInInventory.mockRejectedValue(Object.assign(new Error('rls'), { code: '42501' }));
    await openEditAndSave();
    const alert = container.querySelector('form [role="alert"]');
    expect(alert).not.toBeNull();
    expect(alert.textContent).toMatch(/permiso/);
    expect(container.querySelector('form')).not.toBeNull();
  });

  it('si funciona, cierra el modal y confirma', async () => {
    updateBookInInventory.mockResolvedValue({ ...book });
    await openEditAndSave();
    expect(updateBookInInventory).toHaveBeenCalledWith(book.id, expect.objectContaining({ titulo: 'Relatos' }));
    expect(container.querySelector('form')).toBeNull();
    expect(container.textContent).toMatch(/actualizado exitosamente/);
  });
});
