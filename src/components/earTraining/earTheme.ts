import { EarSkillId } from '../../engine/earTrainingCatalog';

export interface SkillVisualStyle {
  accentHex: string;
  softBg: string;
  activeBorder: string;
  textAccent: string;
  buttonBg: string;
  barBg: string;
  ringStroke: string;
}

/**
 * Harmonizes each ear-training skill inside the app's light & obsidian-purple dark aesthetic.
 * Subtle organic halos instead of loud solid blocks.
 */
export const SKILL_STYLES: Record<EarSkillId, SkillVisualStyle> = {
  pitch: {
    accentHex: '#f59e0b',
    softBg: 'bg-amber-500/10 dark:bg-amber-400/12',
    activeBorder: 'border-amber-500/60 dark:border-amber-400/50',
    textAccent: 'text-amber-700 dark:text-amber-300',
    buttonBg: 'bg-amber-600 hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-400 text-white dark:text-slate-950',
    barBg: 'bg-amber-500',
    ringStroke: '#f59e0b',
  },
  interval: {
    accentHex: '#38bdf8',
    softBg: 'bg-sky-500/10 dark:bg-sky-400/12',
    activeBorder: 'border-sky-500/60 dark:border-sky-400/50',
    textAccent: 'text-sky-700 dark:text-sky-300',
    buttonBg: 'bg-sky-600 hover:bg-sky-700 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950',
    barBg: 'bg-sky-500',
    ringStroke: '#38bdf8',
  },
  chord: {
    accentHex: '#a78bfa',
    softBg: 'bg-violet-500/10 dark:bg-violet-400/15',
    activeBorder: 'border-violet-500/65 dark:border-violet-400/55',
    textAccent: 'text-violet-700 dark:text-violet-300',
    buttonBg: 'bg-violet-600 hover:bg-violet-700 dark:bg-violet-500 dark:hover:bg-violet-400 text-white',
    barBg: 'bg-violet-500',
    ringStroke: '#8b5cf6',
  },
  scale: {
    accentHex: '#eab308',
    softBg: 'bg-yellow-500/12 dark:bg-yellow-400/12',
    activeBorder: 'border-yellow-500/60 dark:border-yellow-400/50',
    textAccent: 'text-yellow-800 dark:text-yellow-300',
    buttonBg: 'bg-yellow-600 hover:bg-yellow-700 dark:bg-yellow-500 dark:hover:bg-yellow-400 text-white dark:text-slate-950',
    barBg: 'bg-yellow-500',
    ringStroke: '#eab308',
  },
  progression: {
    accentHex: '#10b981',
    softBg: 'bg-emerald-500/10 dark:bg-emerald-400/12',
    activeBorder: 'border-emerald-500/60 dark:border-emerald-400/50',
    textAccent: 'text-emerald-700 dark:text-emerald-300',
    buttonBg: 'bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950',
    barBg: 'bg-emerald-500',
    ringStroke: '#10b981',
  },
};
