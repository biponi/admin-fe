import { useMemo } from "react";
import { cn } from "../../lib/utils";
import { mulberry32 } from "../../lib/weather-scene";

const STAR_COUNT = 14;
const GHOST_COUNT = 3;

interface Star {
  left: string;
  top: string;
  size: string;
  duration: string;
  delay: string;
}

interface Ghost {
  top: string;
  duration: string;
  delay: string;
  scale: string;
}

/**
 * Dark-mode-only sidebar backdrop: a calm night scene (moon, stars, drifting
 * fog, floating ghosts) that replaces the weather image/animation so the
 * sidebar reads as fully dark instead of showing a bright daytime scene.
 * Fixed seeds keep layout stable across re-renders; independent of
 * `.weather-scene` so it never mixes with the light-mode weather art.
 */
export function SpookySidebarScene({ className }: { className?: string }) {
  const stars = useMemo<Star[]>(() => {
    const rand = mulberry32(31031990);
    return Array.from({ length: STAR_COUNT }, () => ({
      left: `${(rand() * 100).toFixed(1)}%`,
      top: `${(rand() * 60).toFixed(1)}%`,
      size: `${(1 + rand() * 2).toFixed(1)}px`,
      duration: `${(2.5 + rand() * 2).toFixed(2)}s`,
      delay: `-${(rand() * 4).toFixed(2)}s`,
    }));
  }, []);

  const ghosts = useMemo<Ghost[]>(() => {
    const rand = mulberry32(13131313);
    return Array.from({ length: GHOST_COUNT }, () => ({
      top: `${(12 + rand() * 48).toFixed(1)}%`,
      duration: `${(14 + rand() * 8).toFixed(2)}s`,
      delay: `-${(rand() * 18).toFixed(2)}s`,
      scale: `${(0.7 + rand() * 0.5).toFixed(2)}`,
    }));
  }, []);

  return (
    <div
      aria-hidden='true'
      data-light-text='true'
      className={cn("weather-scene spooky-scene", className)}>
      <div className='spk-sky' />
      <div className='spk-vignette' />

      <div className='spk-stars'>
        {stars.map((s, i) => (
          <i
            key={i}
            className='animate-weather-scene-twinkle'
            style={{
              left: s.left,
              top: s.top,
              width: s.size,
              height: s.size,
              animationDuration: s.duration,
              animationDelay: s.delay,
            }}
          />
        ))}
      </div>

      <span className='spk-moon animate-weather-pulse-soft' />

      <div className='spk-fog spk-fog-1 animate-weather-scene-mist' style={{ animationDuration: "22s" }} />
      <div
        className='spk-fog spk-fog-2 animate-weather-scene-mist'
        style={{ animationDuration: "30s", animationDirection: "reverse" }}
      />

      <div className='spk-ghosts'>
        {ghosts.map((g, i) => (
          <span
            key={i}
            className='spk-ghost animate-spooky-ghost-drift'
            style={
              {
                top: g.top,
                animationDuration: g.duration,
                animationDelay: g.delay,
                "--spk-ghost-scale": g.scale,
              } as React.CSSProperties
            }>
            👻
          </span>
        ))}
      </div>

      <div className='spk-scrim' />
    </div>
  );
}
