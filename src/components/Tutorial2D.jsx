import React, { useEffect, useRef } from 'react';

const hasFinePointer = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(pointer: fine)').matches;

/**
 * Tutorial 2D mínimo: frases cortas, sin descripciones extra ni íconos que parezcan botones,
 * para que el visitante entre a la experiencia sin tener que leer mucho.
 */
export const TUTORIAL_2D_MOUSE_STEPS = [
  'Haz clic en el fondo para empezar a mirar.',
  'Mueve el mouse para mirar.',
  'Haz clic en una imagen para ver su información.',
  'Pulsa cualquier tecla para soltar el mouse.'
];

/**
 * Videos cortos de demostración (bucle y silencio) para cada paso de TUTORIAL_2D_MOUSE_STEPS.
 */
export const TUTORIAL_2D_MOUSE_VIDEOS = [
  { src: './videos/tutorial/2d-mouse-1-clic-fondo.mp4', poster: './videos/tutorial/2d-mouse-1-clic-fondo_poster.jpg' },
  { src: './videos/tutorial/2d-mouse-2-mover-mouse.mp4', poster: './videos/tutorial/2d-mouse-2-mover-mouse_poster.jpg' },
  { src: './videos/tutorial/2d-mouse-3-clic-imagen.mp4', poster: './videos/tutorial/2d-mouse-3-clic-imagen_poster.jpg' },
  { src: './videos/tutorial/2d-mouse-4-soltar-mouse.mp4', poster: './videos/tutorial/2d-mouse-4-soltar-mouse_poster.jpg' }
];

/** Versión para pantallas táctiles (tableta o celular sin visor). */
export const TUTORIAL_2D_TOUCH_STEPS = [
  'Desliza el dedo para mirar.',
  'Toca una imagen para ver su información.'
];

/**
 * Videos cortos de demostración (bucle y silencio) para cada paso de TUTORIAL_2D_TOUCH_STEPS.
 */
export const TUTORIAL_2D_TOUCH_VIDEOS = [
  { src: './videos/tutorial/2d-touch-1-deslizar.mp4', poster: './videos/tutorial/2d-touch-1-deslizar_poster.jpg' },
  { src: './videos/tutorial/2d-touch-2-tocar-imagen.mp4', poster: './videos/tutorial/2d-touch-2-tocar-imagen_poster.jpg' }
];

function TutorialVideoClip({ src, poster }) {
  const videoRef = useRef(null);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    // Asegurar silencio e inline en React 18 / iOS Safari para autoplay en bucle
    el.muted = true;
    el.defaultMuted = true;
    el.setAttribute('muted', '');
    el.setAttribute('playsinline', '');
    el.setAttribute('webkit-playsinline', '');
    Promise.resolve(el.play?.()).catch(() => {});
  }, [src]);

  return (
    <div className="aspect-video w-full overflow-hidden bg-[#070b16]">
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        aria-hidden="true"
        className="h-full w-full object-cover"
      />
    </div>
  );
}

/**
 * Tutorial inicial de la Experiencia 2D. "Comenzar" solo lo cierra; el control con el mouse
 * se activa cuando el visitante hace clic en la escena.
 */
export function Tutorial2D({ onClose }) {
  const isMouse = hasFinePointer();
  const steps = isMouse ? TUTORIAL_2D_MOUSE_STEPS : TUTORIAL_2D_TOUCH_STEPS;
  const videos = isMouse ? TUTORIAL_2D_MOUSE_VIDEOS : TUTORIAL_2D_TOUCH_VIDEOS;
  const startRef = useRef(null);

  useEffect(() => {
    startRef.current?.focus();
  }, []);

  // Solo cierra el tutorial: la vista empieza a seguir al mouse hasta que el visitante
  // hace clic en la escena (no se captura el cursor desde este botón).
  const handleStart = () => {
    onClose?.();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tutorial-2d-title"
      className="fixed inset-0 z-[1100] flex items-center justify-center bg-[#0B1A30]/70 p-4 font-sans backdrop-blur-sm"
    >
      <div className="max-h-[94vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#E5A00D]/70 bg-[#0B1A30] p-4 text-white shadow-2xl sm:p-5">
        <h2 id="tutorial-2d-title" className="text-xl font-extrabold tracking-wide sm:text-2xl">
          Cómo explorar
        </h2>

        <ul className="mt-3.5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {steps.map((step, index) => {
            const media = videos[index];
            return (
              <li
                key={step}
                className="flex flex-col overflow-hidden rounded-xl border border-[#E5A00D]/40 bg-[#071224]"
              >
                {media && <TutorialVideoClip src={media.src} poster={media.poster} />}
                <div className="flex items-start gap-2.5 p-3">
                  <span
                    aria-hidden="true"
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#E5A00D] text-sm font-extrabold text-[#0B1A30]"
                  >
                    {index + 1}
                  </span>
                  <span className="text-base font-semibold leading-snug text-white">
                    {step}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>

        <button
          ref={startRef}
          type="button"
          onClick={handleStart}
          className="mt-4 w-full rounded-full border border-[#fcd34d] bg-gradient-to-br from-[#f5b82e] to-[#E5A00D] px-6 py-2.5 text-lg font-extrabold uppercase tracking-wide text-[#0B1A30] shadow-lg transition hover:brightness-105 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#E5A00D]/50"
        >
          Comenzar
        </button>
      </div>
    </div>
  );
}

export default Tutorial2D;
