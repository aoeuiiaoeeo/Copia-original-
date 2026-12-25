import React, { useEffect, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { EarSkillId } from '../../engine/earTrainingCatalog';
import { SKILL_STYLES } from './earTheme';

interface EarWaveformButtonProps {
  skill: EarSkillId;
  playing: boolean;
  onPlay: () => void;
  label?: string;
  sublabel?: string;
  compact?: boolean;
}

/**
 * Interactive multi-ribbon harmonic waveform trigger inspired by calm studio analyzers.
 * Animates via requestAnimationFrame only while audio is playing (gentle static sine at rest).
 */
export const EarWaveformButton: React.FC<EarWaveformButtonProps> = ({
  skill,
  playing,
  onPlay,
  label = 'Toca para escuchar de nuevo',
  sublabel,
  compact = false,
}) => {
  const style = SKILL_STYLES[skill];
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    if (!playing) {
      setPhase(0);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const loop = (now: number) => {
      setPhase((now - start) / 170);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const width = 460;
  const height = compact ? 76 : 112;
  const midY = height / 2;

  const buildRibbon = (amp: number, freq: number, offset: number, mult: number) => {
    const pts: string[] = [];
    const steps = 48;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = t * width;
      // Soft window envelope so edges taper gracefully
      const env = Math.sin(t * Math.PI);
      const wave =
        Math.sin(t * Math.PI * 2 * freq + phase * mult + offset) *
        amp *
        env *
        (playing ? 1.0 : 0.32);
      const y = midY + wave;
      pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  };

  return (
    <button
      type="button"
      onClick={onPlay}
      aria-label={label}
      className={`group relative w-full rounded-2xl border transition cursor-pointer overflow-hidden px-4 ${
        compact ? 'py-3' : 'py-5'
      } ${
        playing
          ? `${style.activeBorder} ${style.softBg}`
          : 'border-[var(--border-hairline)] bg-[var(--surface-subtle)] hover:border-violet-400/60 dark:hover:border-violet-400/45'
      }`}
    >
      <div className="flex flex-col items-center gap-2">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className={`w-full max-w-[460px] ${compact ? 'h-16' : 'h-24'} overflow-visible`}
          aria-hidden="true"
        >
          <path
            d={buildRibbon(30, 2.2, 1.3, 1.2)}
            fill="none"
            stroke={style.accentHex}
            strokeOpacity={playing ? 0.25 : 0.16}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d={buildRibbon(24, 3.0, 2.5, -1.6)}
            fill="none"
            stroke={style.accentHex}
            strokeOpacity={playing ? 0.38 : 0.22}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d={buildRibbon(18, 1.8, 0.7, 2.1)}
            fill="none"
            stroke={style.accentHex}
            strokeOpacity={playing ? 0.55 : 0.3}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d={buildRibbon(28, 2.0, 0, 1.5)}
            fill="none"
            stroke={style.accentHex}
            strokeOpacity={playing ? 1 : 0.78}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        </svg>

        <div className="flex items-center gap-2 text-xs font-semibold">
          <Volume2 className={`w-4 h-4 ${style.textAccent}`} />
          <span className="text-[var(--ink-primary)]">
            {playing ? 'Reproduciendo...' : label}
          </span>
          {sublabel && !playing && (
            <span className="text-[var(--ink-secondary)] opacity-75 font-normal">
              · {sublabel}
            </span>
          )}
        </div>
      </div>
    </button>
  );
};
