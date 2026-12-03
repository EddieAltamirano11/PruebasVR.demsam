import { describe, it, expect, vi, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ signIn: vi.fn(), resetPassword: vi.fn(), user: null, profile: null })
}));

import { LoginView } from './LoginView.jsx';
import { ExperienceLandingView, INSTITUTION_LOGOS } from './ExperienceLandingView.jsx';
import { canCreateAccounts, createAccount, resolveRole, resolveDisplayName } from '../services/accountService.js';
import { toDatabaseRow, isDatabaseId } from '../services/inventoryService.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let container;
let root;
const render = (el) => {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => root.render(el));
  return container;
};
afterEach(() => {
  act(() => root?.unmount());
  container?.remove();
});

describe('Pantalla de inicio', () => {
  it('logos en el header, en orden CECAN, Solón Argüello, TecNM e ITT', () => {
    expect(INSTITUTION_LOGOS.map((l) => l.src)).toEqual([
      './texturas/logo_cecan_horizontal.png',
      './texturas/logo_solon_arguello_bienvenida.png',
      './texturas/logo_tecnm.png',
      './texturas/logo_itt_bienvenida.png'
    ]);
    render(<ExperienceLandingView onSelectExperience={() => {}} onLogin={() => {}} vrSupport="webxr" />);
    const header = container.querySelector('header');
    expect(header.querySelectorAll('img')).toHaveLength(4);
    expect(container.querySelectorAll('main img')).toHaveLength(0);
  });

  it('las tarjetas ya no dicen "Entrar al museo"', () => {
    render(<ExperienceLandingView onSelectExperience={() => {}} onLogin={() => {}} vrSupport="webxr" />);
    expect(container.textContent).not.toMatch(/Entrar al museo/i);
  });
});

describe('Cuentas: solo el administrador las crea', () => {
  it('el inicio de sesión no ofrece crear cuenta', () => {
    render(<LoginView onBackToMuseum={() => {}} />);
    expect(container.textContent).not.toMatch(/Crear cuenta|Regístrate/i);
    expect(container.textContent).toMatch(/Ingresar al Sistema/);
  });

  it('solo el rol admin puede crear cuentas', () => {
    expect(canCreateAccounts('admin')).toBe(true);
    expect(canCreateAccounts('bibliotecario')).toBe(false);
    expect(canCreateAccounts('lector')).toBe(false);
  });

  it('lee el rol y el nombre de las columnas reales de profiles (role y full_name)', () => {
    expect(resolveRole({ role: 'lector' }, null)).toBe('lector');
    expect(resolveRole({ role: 'admin' }, null)).toBe('admin');
    expect(resolveDisplayName({ full_name: 'Ana López' }, null)).toBe('Ana López');
  });

  it('sin servicio disponible (pruebas) no intenta crear la cuenta', async () => {
    await expect(createAccount({ fullName: 'A', email: 'a@b.mx', password: '123456' })).rejects.toThrow();
  });
});

describe('Inventario -> base de datos', () => {
  it('no manda id (lo genera Supabase) y sí manda recomendado y sinopsis', () => {
    const row = toDatabaseRow({ id: 'lib-1', titulo: 'T', autor: 'A', stock: 2, disponible: true, anio: '2020', recomendado: false, sinopsis: 'S', cultura_id: 'x' });
    expect(row.id).toBeUndefined();
    expect(row.cultura_id).toBeNull(); // un id local no es UUID válido
    expect(row).toMatchObject({ titulo: 'T', anio_publicacion: 2020, recomendado: false, sinopsis: 'S' });
  });

  it('distingue ids de la base de datos de ids locales', () => {
    expect(isDatabaseId('31941e66-2db5-451c-9cea-fa7abd84106c')).toBe(true);
    expect(isDatabaseId('lib-wix-relatos-huicholes')).toBe(false);
  });
});
