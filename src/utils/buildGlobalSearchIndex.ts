import {
  CHORD_LIBRARY_CATALOG,
  CHORD_ORBITS_40,
  CHORD_PROGRESSIONS,
  COCHRANE_BOOK_GROUPS,
  CRESPO_FLAT_ITEMS,
  JORGE_FERNANDEZ_SCALES,
  LATARSKI_CHORDS,
  LATARSKI_SCALE_PATTERNS,
  getSidebarEntriesForPart,
} from '../engine/workbookEngine';
import {
  ALL_LEAVITT_CHORDS_FLAT,
  ALL_LINEAR_STANDARDS,
} from '../data/fretboardExtendedSources';
import { BOOK_MODULES, getBookModule } from '../data/bookCatalog';
import { ALL_STUMP_CHAPTERS } from '../components/MetalMasterclassPart10';
import { ALL_THEORY_UNITS } from '../components/EducationTheoryPart11';
import { ALL_LINEAR_HARMONY_MODULES } from '../components/LinearHarmonyPart12';
import { ALL_MODERN_METHOD_CHAPTERS } from '../components/ModernMethodPart13';
import { PITCH_TRAINER_PRESETS } from '../components/PitchTrainer';
import { HARMONIC_GEOMETRY_SECTIONS } from '../components/HarmonicGeometryPart15';
import { buildRoutePath } from './urlRouter';
import { SearchItem } from './globalSearch';

let cachedIndex: SearchItem[] | null = null;

export function getGlobalSearchIndex(): SearchItem[] {
  if (cachedIndex) return cachedIndex;

  const items: SearchItem[] = [];
  const seen = new Set<string>();
  const push = (it: SearchItem) => {
    if (seen.has(it.id)) return;
    seen.add(it.id);
    items.push(it);
  };

  // 1. All 14 Book Modules (highest priority top-level destinations)
  for (const mod of BOOK_MODULES) {
    push({
      id: `mod-${mod.part}`,
      part: mod.part,
      partRoman: mod.roman,
      partTitle: mod.shortTitle,
      category: mod.category,
      kind: 'module',
      title: mod.fullTitle,
      subtitle: `${mod.author} · ${mod.stats}`,
      keywords: `${mod.shortTitle} ${mod.summary} parte ${mod.part} ${mod.roman}`,
      sectionId: mod.defaultSectionId,
      routePath: buildRoutePath(mod.part, mod.defaultSectionId, undefined, mod.defaultSectionId),
    });
  }

  // 2. Engine / BookStage parts sidebar sections (Parts 1, 2, 3, 5, 6, 7, 8, 9)
  const engineParts = [1, 2, 3, 5, 6, 7, 8, 9];
  for (const part of engineParts) {
    const mod = getBookModule(part);
    const entries = getSidebarEntriesForPart(part, 0);
    for (const en of entries) {
      if (en.id.endsWith('-cover')) continue;
      const warmupRoutineId = en.id.startsWith('wu-rt-') ? en.id.replace('wu-rt-', '') : undefined;
      push({
        id: `sec-p${part}-${en.id}`,
        part,
        partRoman: mod.roman,
        partTitle: mod.shortTitle,
        category: mod.category,
        kind: 'section',
        title: en.label,
        subtitle: `Parte ${mod.roman} · ${mod.shortTitle}`,
        keywords: `${mod.author} ${mod.fullTitle} ${en.id}`,
        sectionId: warmupRoutineId ? 'sec-warmup-session' : en.id,
        routePath: buildRoutePath(part, en.id, en.label, mod.defaultSectionId),
        warmupRoutineId,
      });
    }
  }

  // 3. Part I: Individual Crespo scales/arpeggios/triads (deep searchable metadata)
  {
    const mod = getBookModule(1);
    CRESPO_FLAT_ITEMS.forEach((it, idx) => {
      const secId = `sec-lesson-${it.lessonNum}`;
      push({
        id: `p1-item-${idx}`,
        part: 1,
        partRoman: mod.roman,
        partTitle: mod.shortTitle,
        category: mod.category,
        kind: /arpeg|tr[ií]ad/i.test(it.name) ? 'chord' : 'scale',
        title: `${it.name} (${it.chord || 'Crespo'})`,
        subtitle: `Lección ${it.lessonNum} · Néstor Crespo · 5 Fórmulas`,
        keywords: `crespo leccion ${it.lessonNum} ${it.chord || ''} ${it.lessonTitle || ''}`,
        sectionId: secId,
        routePath: buildRoutePath(1, secId, `Lección ${it.lessonNum} · ${it.name}`, mod.defaultSectionId),
      });
    });
  }

  // 4. Part II: All 37 Latarski Arpeggios
  {
    const mod = getBookModule(2);
    LATARSKI_CHORDS.forEach((c, idx) => {
      const secId = `sec-latarski-${c.page}`;
      push({
        id: `p2-lat-${idx}`,
        part: 2,
        partRoman: mod.roman,
        partTitle: mod.shortTitle,
        category: mod.category,
        kind: 'chord',
        title: `${c.name} ${c.sym ? `(${c.sym})` : ''}`.trim(),
        subtitle: `Pág. ${c.page} · ${c.family} · Escala: ${c.scale}`,
        keywords: `latarski arpeggio arpegio ${c.sym} ${c.scale} ${c.family}`,
        sectionId: secId,
        routePath: buildRoutePath(2, secId, `p${c.page}-${c.name}`, mod.defaultSectionId),
      });
    });
  }

  // 5. Part III: All 67 Chord Species (highlights exact chord card!) + Progressions
  {
    const mod = getBookModule(3);
    CHORD_LIBRARY_CATALOG.forEach((c) => {
      push({
        id: `p3-chord-${c.id}`,
        part: 3,
        partRoman: mod.roman,
        partTitle: mod.shortTitle,
        category: mod.category,
        kind: 'chord',
        title: `${c.name}${c.sym ? ` (${c.sym})` : ''}`,
        subtitle: `${c.family} · Fórmula: ${c.formula}`,
        keywords: `acorde chord bible fachords ${c.sym} ${c.id} ${c.family} ${c.formula}`,
        sectionId: 'sec-chords-gallery',
        highlightDomId: `chord-bible-${c.id}`,
        routePath: buildRoutePath(3, `chord-${c.id}`, c.sym || c.name, mod.defaultSectionId),
      });
    });
    CHORD_PROGRESSIONS.forEach((p) => {
      push({
        id: `p4-prog-${p.id}`,
        part: 4,
        partRoman: 'IV',
        partTitle: 'Diapasón Completo',
        category: 'explorer',
        kind: 'chord',
        title: `Progresión: ${p.name}`,
        subtitle: 'Explorador Interactivo · Secuencia de Acordes',
        keywords: `progresion acordes ${p.id} ${p.name}`,
        sectionId: `fb-prog-${p.id}`,
        routePath: buildRoutePath(4, `prog-${p.id}`, `progresion-${p.name}`, 'sec-fretboard-explorer'),
        explorerTarget: { source: 'chords', mode: 'progression', itemId: p.id },
      });
    });
  }

  // 6. Part VII: Scale Patterns (Latarski + Jorge Fernández)
  {
    const mod = getBookModule(7);
    LATARSKI_SCALE_PATTERNS.forEach((s) => {
      const secId = `sec-${s.id}`;
      push({
        id: `p7-sp-${s.id}`,
        part: 7,
        partRoman: mod.roman,
        partTitle: mod.shortTitle,
        category: mod.category,
        kind: 'scale',
        title: s.name,
        subtitle: `${s.family} · Pág. ${s.page} · ${s.formula}`,
        keywords: `scale pattern latarski ${s.primaryChords || ''} ${s.secondaryChords || ''} ${s.formula}`,
        sectionId: secId,
        routePath: buildRoutePath(7, secId, s.name, mod.defaultSectionId),
      });
    });
    JORGE_FERNANDEZ_SCALES.forEach((s, idx) => {
      push({
        id: `p7-jf-${idx}`,
        part: 7,
        partRoman: mod.roman,
        partTitle: mod.shortTitle,
        category: mod.category,
        kind: 'scale',
        title: `${s.name} (J. Fernández)`,
        subtitle: 'Escalas Complementarias · Scale Patterns',
        keywords: `jorge fernandez eneafona complementaria ${s.name}`,
        sectionId: 'sec-scales-fernandez',
        routePath: buildRoutePath(7, 'sec-scales-fernandez', s.name, mod.defaultSectionId),
      });
    });
  }

  // 7. Part VIII: Cochrane 216 groups + modes
  {
    const mod = getBookModule(8);
    COCHRANE_BOOK_GROUPS.forEach((g) => {
      const secId = `sec-coch-${g.id}`;
      const modeNames = (g.modes || []).map((m) => `${m.name} ${m.degStr || ''} ${m.note || ''}`).join(' ');
      push({
        id: `p8-coch-${g.id}`,
        part: 8,
        partRoman: mod.roman,
        partTitle: mod.shortTitle,
        category: mod.category,
        kind: 'group',
        title: `${g.ch} · ${g.name}`,
        subtitle: `${(g.modes || []).length} modos · Rich Cochrane 2.ª Ed.`,
        keywords: `cochrane ${g.ch} ${g.note || ''} ${modeNames}`,
        sectionId: secId,
        routePath: buildRoutePath(8, secId, g.name, mod.defaultSectionId),
      });
    });
  }

  // 8. Part IX: 40 Chord Orbits
  {
    const mod = getBookModule(9);
    CHORD_ORBITS_40.forEach((o) => {
      const secId = `sec-orbit-${o.page}`;
      push({
        id: `p9-orb-${o.page}`,
        part: 9,
        partRoman: mod.roman,
        partTitle: mod.shortTitle,
        category: mod.category,
        kind: 'orbit',
        title: `Órbita ${o.sym || 'Maj'} · ${o.name}`,
        subtitle: `Pág. ${o.page} · ${o.family} · ${o.formula}`,
        keywords: `orbita orbit latarski ${o.sym} ${o.family} ${o.formula} ${o.comment || ''}`,
        sectionId: secId,
        routePath: buildRoutePath(9, secId, `orbita-${o.sym || o.name}`, mod.defaultSectionId),
      });
    });
  }

  // 9. Part X: Joe Stump (20 chapters + figure titles)
  {
    const mod = getBookModule(10);
    ALL_STUMP_CHAPTERS.forEach((ch) => {
      const figNames = ch.figures.map((f) => `${f.fig} ${f.title}`).join(' ');
      push({
        id: `p10-${ch.id}`,
        part: 10,
        partRoman: mod.roman,
        partTitle: mod.shortTitle,
        category: mod.category,
        kind: 'section',
        title: ch.shortLabel,
        subtitle: `${ch.title}${ch.pages ? ` · ${ch.pages}` : ''}`,
        keywords: `joe stump metal chop shop sweep picking ${ch.subtitle || ''} ${ch.intro || ''} ${figNames}`,
        sectionId: ch.id,
        routePath: buildRoutePath(10, ch.id, ch.shortLabel, mod.defaultSectionId),
      });
    });
  }

  // 10. Part XI: Teoría Musical Integral (12 units + quizzes + ear drills)
  {
    const mod = getBookModule(11);
    ALL_THEORY_UNITS.forEach((u) => {
      const quizzes = (u.quizzes || []).map((q) => q.title).join(' ');
      const drills = (u.earDrills || []).map((d) => d.title).join(' ');
      const concepts = (u.concepts || []).map((c) => c.title).join(' ');
      push({
        id: `p11-${u.id}`,
        part: 11,
        partRoman: mod.roman,
        partTitle: mod.shortTitle,
        category: mod.category,
        kind: 'section',
        title: u.shortLabel,
        subtitle: u.title,
        keywords: `teoria musical kolb latarski quiz ear drill ${u.subtitle || ''} ${u.topicsSummary || ''} ${concepts} ${quizzes} ${drills}`,
        sectionId: u.id,
        routePath: buildRoutePath(11, u.id, u.shortLabel, mod.defaultSectionId),
      });
    });
  }

  // 11. Part XII: Armonía Lineal (Bert Ligon) + Standards
  {
    const mod = getBookModule(12);
    ALL_LINEAR_HARMONY_MODULES.forEach((m) => {
      const figNames = (m.figures || []).map((f) => f.title).join(' ');
      push({
        id: `p12-${m.id}`,
        part: 12,
        partRoman: mod.roman,
        partTitle: mod.shortTitle,
        category: mod.category,
        kind: 'section',
        title: m.shortLabel,
        subtitle: m.title,
        keywords: `bert ligon armonia lineal linear harmony outline ${m.subtitle || ''} ${m.intro || ''} ${figNames}`,
        sectionId: m.id,
        routePath: buildRoutePath(12, m.id, m.shortLabel, mod.defaultSectionId),
      });
    });
    ALL_LINEAR_STANDARDS.forEach((std, idx) => {
      push({
        id: `p4-std-${idx}`,
        part: 4,
        partRoman: 'IV',
        partTitle: 'Diapasón Completo',
        category: 'explorer',
        kind: 'study',
        title: `Estándar: ${std.title}`,
        subtitle: 'Armonía Lineal · Explorador Interactivo',
        keywords: `ligon estandar standard progresion ${std.title}`,
        sectionId: `fb-lin-std-${idx}`,
        routePath: buildRoutePath(4, `std-${idx}`, std.title, 'sec-fretboard-explorer'),
        explorerTarget: { source: 'linear', mode: 'standards', idx },
      });
    });
  }

  // 12. Part XIII: William Leavitt (36 chapters + chord diagrams + figures)
  {
    const mod = getBookModule(13);
    ALL_MODERN_METHOD_CHAPTERS.forEach((ch) => {
      const figNames = ch.figures.map((f) => `${f.fig} ${f.title}`).join(' ');
      const noteNames = (ch.theoryNotes || []).map((n) => n.title).join(' ');
      const rhyNames = (ch.rhythmExercises || []).map((r) => r.title).join(' ');
      push({
        id: `p13-${ch.id}`,
        part: 13,
        partRoman: mod.roman,
        partTitle: mod.shortTitle,
        category: mod.category,
        kind: 'section',
        title: ch.shortLabel,
        subtitle: `Vol. ${ch.volume} · ${ch.title} · ${ch.pages}`,
        keywords: `leavitt modern method berklee vol ${ch.volume} volumen ${ch.volume} ${ch.subtitle || ''} ${figNames} ${noteNames} ${rhyNames}`,
        sectionId: ch.id,
        routePath: buildRoutePath(13, ch.id, ch.shortLabel, mod.defaultSectionId),
      });
    });
    ALL_LEAVITT_CHORDS_FLAT.forEach((c, idx) => {
      push({
        id: `p4-leav-ch-${idx}`,
        part: 4,
        partRoman: 'IV',
        partTitle: 'Diapasón Completo',
        category: 'explorer',
        kind: 'chord',
        title: `${c.diagram.name} (Leavitt Vol. ${c.volume})`,
        subtitle: 'Explorador Interactivo · Voicing Modern Method',
        keywords: `leavitt acorde voicing vol ${c.volume} ${c.diagram.note || ''}`,
        sectionId: `fb-leav-ch-${idx}`,
        routePath: buildRoutePath(4, `leavitt-${idx}`, c.diagram.name, 'sec-fretboard-explorer'),
        explorerTarget: { source: 'leavitt', mode: 'chords', idx },
      });
    });
  }

  // 13. Part XIV: Pitch Trainer presets
  {
    const mod = getBookModule(14);
    PITCH_TRAINER_PRESETS.forEach((p) => {
      push({
        id: `p14-${p.id}`,
        part: 14,
        partRoman: mod.roman,
        partTitle: mod.shortTitle,
        category: mod.category,
        kind: 'preset',
        title: p.shortLabel,
        subtitle: `Pitch Trainer · ${p.description || 'Entrenamiento auditivo y visual'}`,
        keywords: `pitch trainer entrenamiento auditivo ear training oido intervalos acordes escalas progresiones notas ${p.id}`,
        sectionId: `pt-preset-${p.id}`,
        routePath: buildRoutePath(14, p.id, p.shortLabel, mod.defaultSectionId),
        pitchPresetId: p.id,
      });
    });
  }

  // 14. Part XV: Círculo de Quintas, Tonnetz 2D/3D & Spiral Array 3D
  {
    const mod = getBookModule(15);
    const metaById: Record<string, { subtitle: string; keywords: string }> = {
      'sec-cof-wheel': {
        subtitle: 'Rueda mecánica giratoria · Ventana diatónica · Armaduras y relativas',
        keywords:
          'circulo de quintas circle of fifths rueda mecanica ventana diatonica armaduras relativas menores coma pitagorica dodecagrama',
      },
      'sec-tonnetz-lab': {
        subtitle: 'Tonnetz plano (12 particiones + Dual) y Torus 3D interactivo · PLR y Trace',
        keywords:
          'tonnetz torus 3d dona neo riemanniano plr paralelo relativo leittonwechsel ciclo hexatonico tension dual particiones trace pentagrama',
      },
      'sec-spiral-array': {
        subtitle: 'Modelo espiral 3D de Elaine Chew · Centro de Efecto (CE) y detección tonal',
        keywords:
          'spiral array model 3d elaine chew helice notas acordes tonalidades centro de efecto ceg enarmonico trace pentagrama',
      },
    };
    HARMONIC_GEOMETRY_SECTIONS.forEach((sec) => {
      const extra = metaById[sec.id] || { subtitle: mod.fullTitle, keywords: '' };
      push({
        id: `p15-${sec.id}`,
        part: 15,
        partRoman: mod.roman,
        partTitle: mod.shortTitle,
        category: mod.category,
        kind: 'section',
        title: sec.label,
        subtitle: extra.subtitle,
        keywords: `geometria armonica parte 15 xv ${extra.keywords}`,
        sectionId: sec.id,
        routePath: buildRoutePath(15, sec.id, sec.label, mod.defaultSectionId),
      });
    });
  }

  cachedIndex = items;
  return items;
}
