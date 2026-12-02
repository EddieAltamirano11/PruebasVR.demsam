/**
 * Abre un enlace externo (fuente de una referencia) fuera de BiblioVR.
 * Se llama después de que el visitante confirma que quiere salir de la experiencia.
 * - Libera el cursor capturado (Experiencia 2D) para que pueda usar la nueva pestaña.
 * - Intenta abrir una pestaña nueva. Si el navegador la bloquea (p. ej. al seleccionar con la
 *   mirada, sin un clic real), abre el enlace en la misma pestaña: el visitante ya aceptó salir.
 */
export function openExternalLink(url) {
  if (!url || typeof window === 'undefined') return false;
  try {
    document.exitPointerLock?.();
  } catch {
    // Sin cursor capturado
  }
  const win = window.open(url, '_blank');
  if (win) {
    try {
      win.opener = null; // la página externa no puede controlar BiblioVR
    } catch {
      // Navegador sin acceso a opener
    }
    return true;
  }
  window.location.assign(url);
  return true;
}

export default openExternalLink;
