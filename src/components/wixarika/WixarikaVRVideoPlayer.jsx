import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from './VRText.jsx';
import * as THREE from 'three';
import { WixarikaVRButton } from './WixarikaVRButton.jsx';
import { LucideVRIcon } from './LucideVRIcon.jsx';
import { SoundFX } from '../../services/audioService.js';
import {
  DEFAULT_VIDEO_POSTER,
  formatVideoTime,
  resolveVideoSource
} from '../../services/videoService.js';

// Aviso neutro (sin rojo ni mensaje técnico) cuando el video no se puede cargar, p. ej. sin internet
export const VIDEO_UNAVAILABLE_MSG = 'Video no disponible por ahora';

/**
 * WixarikaVRVideoPlayer - Reproductor audiovisual 3D en sala cultural.
 */
export function WixarikaVRVideoPlayer({
  video,
  quality = '720p',
  onQualityChange: _onQualityChange,
  cinemaMode = false,
  onToggleCinemaMode,
  // theater: pantalla grande fija (5.20 × 2.925 m) sin ficha ni botón Ampliar/Ver Ficha
  theater = false,
  // Video anterior / siguiente (botones solo con ícono junto a reproducir y audio)
  onPrev,
  onNext,
  onPlaybackChange,
  onRegister,
  onUnregister,
  registerMesh,
  unregisterMesh,
  hoveredId,
  fuseProgress = 0
}) {
  const videoElRef = useRef(null);
  const videoTextureRef = useRef(null);
  const lastTrackIdRef = useRef(null);
  const lastQualityRef = useRef(quality);
  const pendingMetaCleanupRef = useRef(null);
  const seekBarGroupRef = useRef(null);
  const videoScreenMeshRef = useRef(null);
  const overlayPlayMeshRef = useRef(null);

  const [videoTexture, setVideoTexture] = useState(null);
  const [posterTexture, setPosterTexture] = useState(null);
  const [hasFrame, setHasFrame] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [bufferedRatio, setBufferedRatio] = useState(0);
  const [statusNote, setStatusNote] = useState('');
  const [errorMsg, setErrorMsg] = useState(null);

  const sourceUrl = useMemo(() => {
    const raw = resolveVideoSource(video, quality);
    if (typeof raw === 'string' && raw.startsWith('./')) {
      return raw.replace(/^\.\//, '/');
    }
    return raw;
  }, [video, quality]);

  const posterUrl = useMemo(() => {
    const raw = video?.poster || DEFAULT_VIDEO_POSTER;
    if (typeof raw === 'string' && raw.startsWith('./')) {
      return raw.replace(/^\.\//, '/');
    }
    return raw;
  }, [video?.poster]);

  useEffect(() => {
    if (!posterUrl || typeof document === 'undefined') {
      setPosterTexture(null);
      return;
    }

    let isMounted = true;
    let loadedRef = null;
    const loader = new THREE.TextureLoader();
    if (posterUrl.startsWith('http://') || posterUrl.startsWith('https://')) {
      loader.setCrossOrigin('anonymous');
    }
    loader.load(
      posterUrl,
      (tex) => {
        if (!isMounted) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.generateMipmaps = false;
        loadedRef = tex;
        setPosterTexture(tex);
      },
      undefined,
      () => {
        if (isMounted) setPosterTexture(null);
      }
    );

    return () => {
      isMounted = false;
      if (loadedRef) loadedRef.dispose();
    };
  }, [posterUrl]);

  const startSafePlayback = useCallback(async () => {
    const el = videoElRef.current;
    if (!el) return;

    try {
      setErrorMsg(null);
      setStatusNote('');
      if (
        el.ended ||
        (Number.isFinite(el.duration) && el.duration > 0 && el.currentTime >= el.duration - 0.1)
      ) {
        el.currentTime = 0;
      }
      // Nunca suenan la música del Audio Cultural y un video al mismo tiempo
      SoundFX.pauseAmbient();
      await el.play();
    } catch (err) {
      console.warn('Playback attempt 1 (normal) failed:', err);
      // Fallback 1: Políticas de reproducción automática con audio -> reproducir en silencio
      try {
        el.muted = true;
        setIsMuted(true);
        setStatusNote('Audio en silencio · Pulsa Audio para activar sonido');
        await el.play();
      } catch (retryErr) {
        console.warn('Playback attempt 2 (muted) failed:', retryErr);
        // Fallback 3: Si aún no se reproduce, solicitar interacción explícita
        setErrorMsg('Pulsa Iniciar para reproducir');
      }
    }
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;

    const el = document.createElement('video');
    if (sourceUrl && (sourceUrl.startsWith('http://') || sourceUrl.startsWith('https://'))) {
      el.crossOrigin = 'anonymous';
    }
    el.playsInline = true;
    el.preload = 'auto';
    el.setAttribute('playsinline', '');
    el.setAttribute('webkit-playsinline', '');

    let vTex = null;
    try {
      vTex = new THREE.VideoTexture(el);
      vTex.colorSpace = THREE.SRGBColorSpace;
      vTex.minFilter = THREE.LinearFilter;
      vTex.magFilter = THREE.LinearFilter;
      vTex.generateMipmaps = false;
      videoTextureRef.current = vTex;
      setVideoTexture(vTex);
    } catch (_err) {
      videoTextureRef.current = null;
    }

    videoElRef.current = el;

    const syncBuffered = () => {
      try {
        if (el.buffered && el.buffered.length > 0 && Number.isFinite(el.duration) && el.duration > 0) {
          const end = el.buffered.end(el.buffered.length - 1);
          setBufferedRatio(Math.min(1, Math.max(0, end / el.duration)));
        }
      } catch (_err) {
        // Ignorar rangos inválidos durante cambio de fuente
      }
    };

    const onLoadedMetadata = () => {
      if (Number.isFinite(el.duration)) setDuration(el.duration);
      syncBuffered();
    };

    const onDurationChange = () => {
      if (Number.isFinite(el.duration)) setDuration(el.duration);
    };

    const onLoadedData = () => {
      if (el.readyState >= 2) setHasFrame(true);
      setIsBuffering(false);
      syncBuffered();
    };

    const onCanPlay = () => {
      if (el.readyState >= 2) setHasFrame(true);
      setIsBuffering(false);
    };

    const onPlaying = () => {
      SoundFX.pauseAmbient();
      setIsPlaying(true);
      setIsBuffering(false);
      if (el.readyState >= 2) setHasFrame(true);
      onPlaybackChange?.(true);
    };

    const onPause = () => {
      setIsPlaying(false);
      onPlaybackChange?.(false);
    };

    const onEnded = () => {
      setIsPlaying(false);
      setIsBuffering(false);
      onPlaybackChange?.(false);
    };

    const onWaiting = () => {
      setIsBuffering(true);
    };

    const onSeeked = () => {
      setIsBuffering(false);
      if (el.readyState >= 2) setHasFrame(true);
      syncBuffered();
    };

    const onTimeUpdate = () => {
      if (Number.isFinite(el.currentTime)) setCurrentTime(el.currentTime);
      syncBuffered();
    };

    const onProgress = () => {
      syncBuffered();
    };

    const onVolumeChange = () => {
      setIsMuted(Boolean(el.muted || el.volume === 0));
    };

    // Sin conexión (o archivo no disponible) no se muestra un error técnico: un aviso neutro, y el
    // video se vuelve a intentar cargar al regresar la conexión o al pulsarlo de nuevo.
    const onError = () => {
      setIsPlaying(false);
      setIsBuffering(false);
      setErrorMsg(VIDEO_UNAVAILABLE_MSG);
      onPlaybackChange?.(false);
    };
    const onOnline = () => {
      setErrorMsg((prev) => {
        if (prev === VIDEO_UNAVAILABLE_MSG) {
          try {
            el.load();
          } catch (_e) {
            // Se reintentará al pulsar el video
          }
          return null;
        }
        return prev;
      });
    };
    window.addEventListener('online', onOnline);
    // Al salir de la experiencia (VR o 2D) se detiene cualquier video
    const onStopMedia = () => {
      if (!el.paused) el.pause();
    };
    window.addEventListener('wixarika:stop-media', onStopMedia);

    el.addEventListener('loadedmetadata', onLoadedMetadata);
    el.addEventListener('durationchange', onDurationChange);
    el.addEventListener('loadeddata', onLoadedData);
    el.addEventListener('canplay', onCanPlay);
    el.addEventListener('playing', onPlaying);
    el.addEventListener('pause', onPause);
    el.addEventListener('ended', onEnded);
    el.addEventListener('waiting', onWaiting);
    el.addEventListener('seeked', onSeeked);
    el.addEventListener('timeupdate', onTimeUpdate);
    el.addEventListener('progress', onProgress);
    el.addEventListener('volumechange', onVolumeChange);
    el.addEventListener('error', onError);

    // Si el visitante activa el Audio Cultural mientras corre un video, el video se pausa
    const onAmbientStart = () => {
      if (!el.paused) el.pause();
    };
    window.addEventListener('wixarika:ambient-start', onAmbientStart);

    return () => {
      window.removeEventListener('wixarika:ambient-start', onAmbientStart);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('wixarika:stop-media', onStopMedia);
      if (pendingMetaCleanupRef.current) {
        pendingMetaCleanupRef.current();
        pendingMetaCleanupRef.current = null;
      }

      el.removeEventListener('loadedmetadata', onLoadedMetadata);
      el.removeEventListener('durationchange', onDurationChange);
      el.removeEventListener('loadeddata', onLoadedData);
      el.removeEventListener('canplay', onCanPlay);
      el.removeEventListener('playing', onPlaying);
      el.removeEventListener('pause', onPause);
      el.removeEventListener('ended', onEnded);
      el.removeEventListener('waiting', onWaiting);
      el.removeEventListener('seeked', onSeeked);
      el.removeEventListener('timeupdate', onTimeUpdate);
      el.removeEventListener('progress', onProgress);
      el.removeEventListener('volumechange', onVolumeChange);
      el.removeEventListener('error', onError);

      try {
        el.pause();
        el.removeAttribute('src');
        el.load();
      } catch (_cleanupErr) {
        // Ignorar al desmontar
      }

      if (vTex) {
        vTex.dispose();
      }
      videoElRef.current = null;
      videoTextureRef.current = null;
      onPlaybackChange?.(false);
    };
  }, [onPlaybackChange]);

  useEffect(() => {
    const el = videoElRef.current;
    if (!el || !sourceUrl) return;

    const trackId = video?.id || 'default';
    const isSameTrack = lastTrackIdRef.current === trackId;
    const isQualitySwitch = isSameTrack && lastQualityRef.current !== quality;

    lastTrackIdRef.current = trackId;
    lastQualityRef.current = quality;

    if (pendingMetaCleanupRef.current) {
      pendingMetaCleanupRef.current();
      pendingMetaCleanupRef.current = null;
    }

    if (isQualitySwitch) {
      const resumeTime = Number.isFinite(el.currentTime) ? el.currentTime : 0;
      const shouldResume = !el.paused && !el.ended;

      setIsBuffering(true);
      setErrorMsg(null);
      setStatusNote('');

      el.pause();
      el.src = sourceUrl;
      el.load();

      const onSwitchMeta = () => {
        el.removeEventListener('loadedmetadata', onSwitchMeta);
        pendingMetaCleanupRef.current = null;

        if (resumeTime > 0.2 && Number.isFinite(el.duration) && el.duration > 0) {
          el.currentTime = Math.min(resumeTime, Math.max(0, el.duration - 0.1));
        }
        if (shouldResume) {
          startSafePlayback();
        } else {
          setIsBuffering(false);
        }
      };

      el.addEventListener('loadedmetadata', onSwitchMeta);
      pendingMetaCleanupRef.current = () => {
        el.removeEventListener('loadedmetadata', onSwitchMeta);
      };
    } else {
      setIsPlaying(false);
      setIsBuffering(false);
      setHasFrame(false);
      setCurrentTime(0);
      setDuration(0);
      setBufferedRatio(0);
      setErrorMsg(null);
      setStatusNote('');

      // Si la URL ya está cargada en el elemento (los videos demo comparten archivo mp4), solo reiniciar posición
      if (el.src && el.src.includes(sourceUrl)) {
        try {
          el.pause();
          el.currentTime = 0;
        } catch (_seekErr) {
          // Ignorar error menor de seek
        }
      } else {
        el.pause();
        el.src = sourceUrl;
        el.load();
      }
    }
  }, [video?.id, sourceUrl, quality, startSafePlayback]);

  useFrame(() => {
    const el = videoElRef.current;
    const tex = videoTextureRef.current;
    if (el && tex && !el.paused && !el.ended) {
      tex.needsUpdate = true;
    }
  });

  const handleTogglePlay = useCallback((e) => {
    e?.stopPropagation?.();
    const el = videoElRef.current;
    if (!el) return;
    SoundFX.playClick();
    setStatusNote('');

    // Si antes no se pudo cargar (p. ej. sin internet), reintentar desde cero
    if (errorMsg === VIDEO_UNAVAILABLE_MSG) {
      setErrorMsg(null);
      try {
        el.load();
      } catch (_e) {
        // Si vuelve a fallar, el evento error muestra el aviso neutro otra vez
      }
    }

    if (el.paused || el.ended) {
      startSafePlayback();
    } else {
      el.pause();
    }
  }, [startSafePlayback, errorMsg]);

  // Registrar la pantalla de video y el botón central "Iniciar documental" en el raycaster VR
  // para que Gaze Fuse y el botón físico Homido Grab inicien/pausen directamente el video.
  useEffect(() => {
    const screenMesh = videoScreenMeshRef.current;
    if (screenMesh) {
      screenMesh.userData = {
        id: 'video-screen-play-toggle',
        onClick: handleTogglePlay,
        onSelect: handleTogglePlay
      };
      registerMesh?.(screenMesh);
      onRegister?.('video-screen-play-toggle', screenMesh, handleTogglePlay);
    }
    return () => {
      if (screenMesh) {
        unregisterMesh?.(screenMesh);
        onUnregister?.('video-screen-play-toggle');
      }
    };
  }, [handleTogglePlay, registerMesh, unregisterMesh, onRegister, onUnregister]);

  const activeTexture = hasFrame && videoTexture ? videoTexture : posterTexture;
  const showOverlay = Boolean(errorMsg || isBuffering || statusNote || (!isPlaying && !hasFrame));

  useEffect(() => {
    const overlayMesh = overlayPlayMeshRef.current;
    if (showOverlay && overlayMesh) {
      overlayMesh.userData = {
        id: 'video-overlay-play-toggle',
        onClick: handleTogglePlay,
        onSelect: handleTogglePlay
      };
      registerMesh?.(overlayMesh);
      onRegister?.('video-overlay-play-toggle', overlayMesh, handleTogglePlay);
    }
    return () => {
      if (overlayMesh) {
        unregisterMesh?.(overlayMesh);
        onUnregister?.('video-overlay-play-toggle');
      }
    };
  }, [showOverlay, handleTogglePlay, registerMesh, unregisterMesh, onRegister, onUnregister]);

  const handleToggleMute = useCallback(() => {
    const el = videoElRef.current;
    if (!el) return;
    SoundFX.playClick();
    const nextMuted = !el.muted;
    el.muted = nextMuted;
    setIsMuted(nextMuted);
    setStatusNote('');
    if (!nextMuted) {
      SoundFX.pauseAmbient();
    }
  }, []);

  const isWide = cinemaMode || theater;
  const screenWidth = theater ? 5.20 : cinemaMode ? 3.60 : 2.60;
  const screenHeight = screenWidth * (9 / 16); // Relación exacta 16:9
  const columnX = isWide ? 0 : -1.45;
  const screenY = theater ? 0 : cinemaMode ? 0.06 : 0.20;
  const seekBarY = theater ? -screenHeight / 2 - 0.10 : cinemaMode ? -1.04 : -0.63;
  const timeY = theater ? seekBarY - 0.27 : cinemaMode ? -1.12 : -0.71;

  const handleSeekBarClick = useCallback(
    (e) => {
      e.stopPropagation?.();
      const el = videoElRef.current;
      const group = seekBarGroupRef.current;
      if (!el || !group || !e?.point) return;

      const maxDur = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : duration;
      if (!maxDur || maxDur <= 0) return;

      const barW = screenWidth;
      const localPoint = e.point.clone();
      group.worldToLocal(localPoint);
      const ratio = Math.max(0, Math.min(1, (localPoint.x + barW / 2) / barW));
      const nextTime = ratio * maxDur;

      SoundFX.playClick();
      el.currentTime = nextTime;
      setCurrentTime(nextTime);
    },
    [screenWidth, duration]
  );

  const progressRatio = duration > 0 ? Math.max(0, Math.min(1, currentTime / duration)) : 0;
  const fillWidth = Math.max(0.001, screenWidth * progressRatio);
  const bufferedWidth = Math.max(0.001, screenWidth * bufferedRatio);

  const timeLabel = `${formatVideoTime(currentTime)} / ${
    duration > 0 ? formatVideoTime(duration) : video?.duration || '03:22'
  }`;

  return (
    <group>
      {/* 1. ÁREA DEL REPRODUCTOR */}
      <group position={[columnX, 0, 0]}>
        {/* Marco y Pantalla 16:9 */}
        <group position={[0, screenY, 0.01]}>
          <mesh position={[0, 0, -0.004]}>
            <planeGeometry args={[screenWidth + 0.036, screenHeight + 0.036]} />
            <meshBasicMaterial color="#5c381e" />
          </mesh>

          <mesh position={[0, 0, -0.002]}>
            <planeGeometry args={[screenWidth + 0.016, screenHeight + 0.016]} />
            <meshBasicMaterial color="#d4af37" />
          </mesh>

          <mesh
            ref={videoScreenMeshRef}
            position={[0, 0, 0]}
            onPointerDown={(e) => e.stopPropagation?.()}
            onClick={handleTogglePlay}
          >
            <planeGeometry args={[screenWidth, screenHeight]} />
            {activeTexture ? (
              <meshBasicMaterial map={activeTexture} toneMapped={false} />
            ) : (
              <meshBasicMaterial color="#2d1b0e" />
            )}
          </mesh>


          {showOverlay && (
            <group position={[0, 0, 0.004]}>
              <mesh position={[0, 0, -0.001]}>
                <planeGeometry args={[screenWidth, screenHeight]} />
                <meshBasicMaterial color="#070a14" transparent opacity={hasFrame ? 0.32 : 0.40} />
              </mesh>

              <mesh position={[0, 0, -0.0005]}>
                <planeGeometry args={[theater ? 2.40 : cinemaMode ? 1.84 : 1.54, theater ? 0.36 : 0.28]} />
                <meshBasicMaterial color="#c69214" />
              </mesh>
              <mesh
                ref={overlayPlayMeshRef}
                position={[0, 0, 0]}
                onPointerDown={(e) => e.stopPropagation?.()}
                onClick={handleTogglePlay}
              >
                <planeGeometry args={[theater ? 2.36 : cinemaMode ? 1.80 : 1.50, theater ? 0.33 : 0.25]} />
                <meshBasicMaterial color="#faf6eb" transparent opacity={0.96} />
              </mesh>

              {!errorMsg && !isBuffering && !statusNote && (
                <LucideVRIcon
                  name="play"
                  size={theater ? 0.16 : 0.12}
                  color="#b45309"
                  position={[-(theater ? 0.86 : cinemaMode ? 0.64 : 0.52), 0, 0.002]}
                />
              )}

              <Text
                position={[!errorMsg && !isBuffering && !statusNote ? 0.08 : 0, 0, 0.002]}
                fontSize={theater ? 0.130 : 0.098}
                color="#1c1917"
                anchorX="center"
                anchorY="middle"
                maxWidth={theater ? 1.90 : cinemaMode ? 1.40 : 1.15}
                textAlign="center"
              >
                {errorMsg ||
                  (isBuffering
                    ? 'Cargando video...'
                    : statusNote || 'Iniciar documental')}
              </Text>
            </group>
          )}
        </group>

        {/* Barra de Progreso */}
        <group ref={seekBarGroupRef} position={[0, seekBarY, 0.012]}>
          <mesh position={[0, 0, -0.001]}>
            <planeGeometry args={[screenWidth + 0.016, 0.060]} />
            <meshBasicMaterial color="#c69214" />
          </mesh>

          <mesh position={[0, 0, 0]} onClick={handleSeekBarClick}>
            <planeGeometry args={[screenWidth, 0.048]} />
            <meshBasicMaterial color="#e7dec8" />
          </mesh>

          {bufferedRatio > 0 && (
            <mesh position={[-screenWidth / 2 + bufferedWidth / 2, 0, 0.001]}>
              <planeGeometry args={[bufferedWidth, 0.048]} />
              <meshBasicMaterial color="#fde68a" />
            </mesh>
          )}

          {progressRatio > 0 && (
            <mesh position={[-screenWidth / 2 + fillWidth / 2, 0, 0.002]}>
              <planeGeometry args={[fillWidth, 0.048]} />
              <meshBasicMaterial color="#b45309" />
            </mesh>
          )}

          <mesh position={[-screenWidth / 2 + screenWidth * progressRatio, 0, 0.003]}>
            <planeGeometry args={[0.032, 0.076]} />
            <meshBasicMaterial color="#1c1917" />
          </mesh>
        </group>

        {/* Tiempo actual / Duración */}
        <Text
          position={[theater ? 1.90 : 0, timeY, 0.012]}
          fontSize={theater ? 0.130 : 0.088}
          color="#1c1917"
          anchorX="center"
          anchorY="middle"
        >
          {timeLabel}
        </Text>

        {/* Controles: Solo Iniciar/Pausar, Audio y Ampliar Pantalla */}
        {theater ? (
          <group position={[0, timeY, 0.014]}>
            <WixarikaVRButton
              id="btn-video-play"
              label={undefined}
              iconName={isPlaying ? 'pause' : 'play'}
              variant="cantera"
              active={isPlaying}
              width={0.50}
              height={0.38}
              position={[-1.66, 0, 0]}
              onClick={handleTogglePlay}
              onRegister={onRegister}
              onUnregister={onUnregister}
              registerMesh={registerMesh}
              unregisterMesh={unregisterMesh}
              hoveredId={hoveredId}
              fuseProgress={fuseProgress}
              showDiamonds={false}
            />
            <WixarikaVRButton
              id="btn-video-mute"
              label={undefined}
              iconName={isMuted ? 'volume-x' : 'volume-2'}
              variant="cantera"
              active={isMuted}
              width={0.50}
              height={0.38}
              position={[-0.38, 0, 0]}
              onClick={handleToggleMute}
              onRegister={onRegister}
              onUnregister={onUnregister}
              registerMesh={registerMesh}
              unregisterMesh={unregisterMesh}
              hoveredId={hoveredId}
              fuseProgress={fuseProgress}
              showDiamonds={false}
            />
            {onPrev && (
              <WixarikaVRButton
                id="btn-video-prev"
                iconName="chevron-left"
                variant="cantera"
                width={0.50}
                height={0.38}
                position={[-2.30, 0, 0]}
                onClick={onPrev}
                registerMesh={registerMesh}
                unregisterMesh={unregisterMesh}
                hoveredId={hoveredId}
                fuseProgress={fuseProgress}
                showDiamonds={false}
              />
            )}
            {onNext && (
              <WixarikaVRButton
                id="btn-video-next"
                iconName="chevron-right"
                variant="cantera"
                width={0.50}
                height={0.38}
                position={[-1.02, 0, 0]}
                onClick={onNext}
                registerMesh={registerMesh}
                unregisterMesh={unregisterMesh}
                hoveredId={hoveredId}
                fuseProgress={fuseProgress}
                showDiamonds={false}
              />
            )}
          </group>
        ) : cinemaMode ? (
          <group position={[0, -1.28, 0.014]}>
            <WixarikaVRButton
              id="btn-video-play"
              label={undefined}
              iconName={isPlaying ? 'pause' : 'play'}
              variant="cantera"
              active={isPlaying}
              width={0.32}
              height={0.24}
              position={[-0.70, 0, 0]}
              onClick={handleTogglePlay}
              onRegister={onRegister}
              onUnregister={onUnregister}
              registerMesh={registerMesh}
              unregisterMesh={unregisterMesh}
              hoveredId={hoveredId}
              fuseProgress={fuseProgress}
              showDiamonds={false}
            />
            <WixarikaVRButton
              id="btn-video-mute"
              label={undefined}
              iconName={isMuted ? 'volume-x' : 'volume-2'}
              variant="cantera"
              active={isMuted}
              width={0.32}
              height={0.24}
              position={[-0.30, 0, 0]}
              onClick={handleToggleMute}
              onRegister={onRegister}
              onUnregister={onUnregister}
              registerMesh={registerMesh}
              unregisterMesh={unregisterMesh}
              hoveredId={hoveredId}
              fuseProgress={fuseProgress}
              showDiamonds={false}
            />
            <WixarikaVRButton
              id="btn-video-cinema"
              label="Ver Ficha"
              iconName="minimize-2"
              variant="cantera"
              width={0.96}
              height={0.20}
              position={[1.05, 0, 0]}
              onClick={onToggleCinemaMode}
              onRegister={onRegister}
              onUnregister={onUnregister}
              registerMesh={registerMesh}
              unregisterMesh={unregisterMesh}
              hoveredId={hoveredId}
              fuseProgress={fuseProgress}
              showDiamonds={false}
            />
          </group>
        ) : (
          <group position={[0, -0.88, 0.014]}>
            <WixarikaVRButton
              id="btn-video-play"
              label={undefined}
              iconName={isPlaying ? 'pause' : 'play'}
              variant="cantera"
              active={isPlaying}
              width={0.32}
              height={0.24}
              position={[-0.70, 0, 0]}
              onClick={handleTogglePlay}
              onRegister={onRegister}
              onUnregister={onUnregister}
              registerMesh={registerMesh}
              unregisterMesh={unregisterMesh}
              hoveredId={hoveredId}
              fuseProgress={fuseProgress}
              showDiamonds={false}
            />
            <WixarikaVRButton
              id="btn-video-mute"
              label={undefined}
              iconName={isMuted ? 'volume-x' : 'volume-2'}
              variant="cantera"
              active={isMuted}
              width={0.32}
              height={0.24}
              position={[-0.30, 0, 0]}
              onClick={handleToggleMute}
              onRegister={onRegister}
              onUnregister={onUnregister}
              registerMesh={registerMesh}
              unregisterMesh={unregisterMesh}
              hoveredId={hoveredId}
              fuseProgress={fuseProgress}
              showDiamonds={false}
            />
            <WixarikaVRButton
              id="btn-video-cinema"
              label="Ampliar Pantalla"
              iconName="maximize-2"
              variant="cantera"
              width={0.80}
              height={0.20}
              position={[0.86, 0, 0]}
              onClick={onToggleCinemaMode}
              onRegister={onRegister}
              onUnregister={onUnregister}
              registerMesh={registerMesh}
              unregisterMesh={unregisterMesh}
              hoveredId={hoveredId}
              fuseProgress={fuseProgress}
              showDiamonds={false}
            />
          </group>
        )}
      </group>

      {/* 2. COLUMNA DERECHA: FICHA CULTURAL AMPLIA Y LEGIBLE (Solo Título, Sinopsis y Sello) */}
      {!isWide && video && (
        <group position={[1.45, -0.06, 0.01]}>
          <mesh position={[0, 0, -0.004]}>
            <planeGeometry args={[2.44, 1.89]} />
            <meshBasicMaterial color="#c69214" transparent opacity={0.9} />
          </mesh>

          <mesh position={[0, 0, -0.002]}>
            <planeGeometry args={[2.40, 1.85]} />
            <meshBasicMaterial color="#faf6eb" />
          </mesh>

          <mesh position={[0, 0.82, 0.001]}>
            <planeGeometry args={[2.24, 0.024]} />
            <meshBasicMaterial color="#b45309" />
          </mesh>

          {/* Título principal monumental */}
          <Text
            position={[0, 0.64, 0.003]}
            fontSize={0.150}
            color="#1c1917"
            anchorX="center"
            anchorY="top"
            maxWidth={2.20}
            textAlign="center"
            lineHeight={1.20}
          >
            {video.title}
          </Text>

          {/* Divisor */}
          <mesh position={[0, 0.36, 0.002]}>
            <planeGeometry args={[2.10, 0.005]} />
            <meshBasicMaterial color="#d4af37" transparent opacity={0.7} />
          </mesh>

          {/* Sinopsis con tipografía amplia */}
          <Text
            position={[0, 0.24, 0.003]}
            fontSize={0.122}
            color="#292524"
            anchorX="center"
            anchorY="top"
            maxWidth={2.15}
            textAlign="center"
            lineHeight={1.40}
          >
            {video.synopsis}
          </Text>

          {/* Sello cultural inferior limpio */}
          <group position={[0, -0.70, 0.003]}>
            <mesh position={[0, 0, -0.001]}>
              <planeGeometry args={[2.10, 0.16]} />
              <meshBasicMaterial color="#f3ebd6" />
            </mesh>
            <Text
              position={[0, 0, 0.001]}
              fontSize={0.092}
              color="#78350f"
              anchorX="center"
              anchorY="middle"
              maxWidth={2.00}
            >
              {video.badge || 'ACERVO CULTURAL'}
            </Text>
          </group>
        </group>
      )}
    </group>
  );
}

export default WixarikaVRVideoPlayer;
