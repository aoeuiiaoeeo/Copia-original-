import React from 'react';
import {
  ClefType,
  KeySignatureSpec,
  StaffColumnSpec,
  buildStaffBeamGroups,
} from '../engine/staffNotation';

export interface StaffOverlayMeta {
  idx: number;
  chord?: string;
}

export interface StaffScoreSVGProps {
  slice: StaffOverlayMeta[];
  staffSlice: StaffColumnSpec[];
  keySig: KeySignatureSpec;
  clef: ClefType;
  timeNum: string;
  timeDen: string;
  showTimeSig: boolean;
  showMeasureNumbers?: boolean;
  isLast: boolean;
  startMeasure: number;
  internalBars: { colInSlice: number; measureNum: number }[];
  groupSize: number;
  barStartX: number;
  startX: number;
  stepX: number;
  width: number;
  activeColIdx: number | null;
  onColumnClick: (colIdx: number) => void;
  darkMode: boolean;
  ariaLabel: string;
}

/**
 * Compute left gutter & first-note X coordinate matching workbookEngine.js
 * (`renderExerciseStaffSVG`: barStartX = 40, startX = 86 when no key sig).
 */
export function computeAlignedSystemStartX(
  barStartX: number,
  keySigFifths: number,
  showTimeSig: boolean
): { keySigStartX: number; timeSigX: number; startX: number } {
  const accCount = Math.abs(keySigFifths);
  const keySigStartX = barStartX + 32;
  const keySigWidth = accCount > 0 ? accCount * 9 + 6 : 0;
  const timeSigX = keySigStartX + keySigWidth + 10;
  const startX = showTimeSig
    ? Math.max(86, timeSigX + 24)
    : Math.max(86, keySigStartX + keySigWidth + 14);
  return { keySigStartX, timeSigX, startX };
}

export const StaffScoreSVG: React.FC<StaffScoreSVGProps> = ({
  slice,
  staffSlice,
  keySig,
  clef,
  timeNum,
  timeDen,
  showTimeSig,
  showMeasureNumbers = false,
  isLast,
  startMeasure,
  internalBars,
  groupSize,
  barStartX,
  startX,
  stepX,
  width,
  activeColIdx,
  onColumnClick,
  darkMode,
  ariaLabel,
}) => {
  const sansFont = "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif";
  const uiFont = "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
  const serifFont = "'Crimson Pro', Georgia, serif";

  // Unified obsidian-purple & lavender-alabaster palette matching workbookEngine.js getSvgTheme()
  const staffBg = darkMode ? '#120d22' : '#ffffff';
  const staffLineCol = darkMode ? '#4b3f72' : '#7b7198';
  const inkCol = darkMode ? '#f5f2ff' : '#181329';
  const mutedCol = darkMode ? '#a89ec9' : '#574f72';
  const rootCol = darkMode ? '#f472b6' : '#e11d74';
  const chordCol = darkMode ? '#f5b963' : '#6d28d9';
  const activeCol = '#8b5cf6';

  const staffGap = 9;
  const bottomStep = clef === 'bass' ? 18 : 30; // G2 (bass) or E4 (treble)
  const topStep = bottomStep + 8; // A3 (bass) or F5 (treble)
  const midStep = bottomStep + 4; // D3 (bass) or B4 (treble)
  const ledgerLow = bottomStep - 2;
  const ledgerHigh = topStep + 2;

  const hasChords = slice.some((c) => !!c.chord);

  let sliceMinStep = bottomStep;
  let sliceMaxStep = topStep;
  staffSlice.forEach((sc) => {
    if (!sc.isRest && sc.notes.length > 0) {
      if (sc.minStep < sliceMinStep) sliceMinStep = sc.minStep;
      if (sc.maxStep > sliceMaxStep) sliceMaxStep = sc.maxStep;
    }
  });

  const extraAbove = Math.max(0, sliceMaxStep - topStep);
  const extraBelow = Math.max(0, bottomStep - sliceMinStep);

  // Exact vertical geometry matching workbookEngine.js renderExerciseStaffSVG (yTop=36, height=112)
  const yTop = Math.round(36 + (hasChords ? 10 : 0) + Math.max(0, extraAbove - 2) * 4.5);
  const yBottom = yTop + 4 * staffGap;
  const bottomPad = Math.round(40 + Math.max(0, extraBelow - 2) * 4.5);
  const height = yBottom + bottomPad;

  const stepToY = (step: number) => yBottom - (step - bottomStep) * (staffGap / 2);

  const barBreakSet = new Set(internalBars.map((b) => b.colInSlice));
  const beamGroups = buildStaffBeamGroups(staffSlice, barBreakSet, groupSize);

  const colToBeamGroup = new Map<
    number,
    { start: number; end: number; beamCount: 1 | 2; tupletNum: '' | '3' | '6' }
  >();
  beamGroups.forEach((grp) => {
    for (let k = grp.start; k <= grp.end; k++) {
      colToBeamGroup.set(k, grp);
    }
  });

  // Detect quarter-note triplet runs (3 consecutive quarter-triplet columns without bar break)
  const qtrTripletSpans: { start: number; end: number }[] = [];
  for (let i = 0; i < staffSlice.length; ) {
    if (staffSlice[i].kind === 'quarter-triplet') {
      let j = i;
      while (
        j + 1 < staffSlice.length &&
        j - i < 2 &&
        !barBreakSet.has(j + 1) &&
        staffSlice[j + 1].kind === 'quarter-triplet'
      ) {
        j++;
      }
      if (j - i === 2) {
        qtrTripletSpans.push({ start: i, end: j });
      }
      i = j + 1;
    } else {
      i++;
    }
  }

  const { keySigStartX, timeSigX } = computeAlignedSystemStartX(
    barStartX,
    keySig.fifths,
    showTimeSig
  );

  // Precompute stem geometry for beamed groups (matching renderExerciseStaffSVG beam offset = 24)
  const beamGroupMeta = beamGroups.map((grp) => {
    const members = [];
    for (let k = grp.start; k <= grp.end; k++) {
      members.push({ k, sc: staffSlice[k], cx: startX + k * stepX });
    }
    const avgStep =
      members.reduce((sum, m) => sum + (m.sc.minStep + m.sc.maxStep) / 2, 0) /
      Math.max(1, members.length);
    const stemsUp = avgStep < midStep;

    let beamY: number;
    if (stemsUp) {
      const highestY = Math.min(...members.map((m) => stepToY(m.sc.maxStep)));
      beamY = Math.max(12, highestY - 24);
    } else {
      const lowestY = Math.max(...members.map((m) => stepToY(m.sc.minStep)));
      beamY = Math.min(height - 14, lowestY + 24);
    }
    return { grp, members, stemsUp, beamY };
  });

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={ariaLabel}
      className="block w-full h-auto select-none"
    >
      {/* 5 horizontal staff lines */}
      {[0, 1, 2, 3, 4].map((lineIdx) => {
        const y = yTop + lineIdx * staffGap;
        return (
          <line
            key={`sl-${lineIdx}`}
            x1={barStartX}
            y1={y}
            x2={width - 16}
            y2={y}
            stroke={staffLineCol}
            strokeWidth="1"
          />
        );
      })}

      {/* Opening & closing barlines (exact renderExerciseStaffSVG weights) */}
      <line
        x1={barStartX}
        y1={yTop}
        x2={barStartX}
        y2={yBottom}
        stroke={inkCol}
        strokeWidth="1.6"
      />
      {isLast ? (
        <>
          <line
            x1={width - 20}
            y1={yTop}
            x2={width - 20}
            y2={yBottom}
            stroke={inkCol}
            strokeWidth="1.1"
          />
          <line
            x1={width - 16}
            y1={yTop}
            x2={width - 16}
            y2={yBottom}
            stroke={inkCol}
            strokeWidth="2.6"
          />
        </>
      ) : (
        <line
          x1={width - 16}
          y1={yTop}
          x2={width - 16}
          y2={yBottom}
          stroke={staffLineCol}
          strokeWidth="1.2"
        />
      )}

      {/* Treble or Bass Clef (exact drawTrebleClef / drawBassClef from workbookEngine.js) */}
      {clef === 'bass' ? (
        <text
          x={barStartX + 3}
          y={yTop + staffGap * 3.15}
          fontFamily={serifFont}
          fontSize={staffGap * 4.35}
          fill={inkCol}
        >
          &#119074;
        </text>
      ) : (
        <text
          x={barStartX + 3}
          y={yTop + staffGap * 3.35}
          fontFamily={serifFont}
          fontSize={staffGap * 5.2}
          fill={inkCol}
        >
          &#119070;
        </text>
      )}

      {/* Key Signature Accidentals */}
      {keySig.positions.map((step, idx) => {
        const ax = keySigStartX + idx * 9;
        const ay = stepToY(step) + 4;
        return (
          <text
            key={`ks-${idx}`}
            x={ax}
            y={ay}
            fontFamily={sansFont}
            fontSize="12.5"
            fontWeight="700"
            fill={inkCol}
          >
            {keySig.fifths > 0 ? '♯' : '♭'}
          </text>
        );
      })}

      {/* Time Signature (only rendered when requested — e.g. non-4/4 or Solo Partitura) */}
      {showTimeSig && (
        <g>
          <text
            x={timeSigX}
            y={yTop + staffGap * 1.65}
            textAnchor="middle"
            fontFamily={serifFont}
            fontSize="17"
            fontWeight="700"
            fill={inkCol}
          >
            {timeNum}
          </text>
          <text
            x={timeSigX}
            y={yTop + staffGap * 3.65}
            textAnchor="middle"
            fontFamily={serifFont}
            fontSize="17"
            fontWeight="700"
            fill={inkCol}
          >
            {timeDen}
          </text>
        </g>
      )}

      {/* Optional opening measure number (only in Solo Partitura mode) */}
      {showMeasureNumbers && (
        <text
          x={barStartX + 2}
          y={yTop - 10}
          fontFamily={uiFont}
          fontSize="10.5"
          fontWeight="700"
          fill={mutedCol}
        >
          {startMeasure}
        </text>
      )}

      {/* Internal barlines */}
      {internalBars.map((bar) => {
        const barX =
          (startX + (bar.colInSlice - 1) * stepX + startX + bar.colInSlice * stepX) / 2;
        return (
          <g key={`sbar-${bar.colInSlice}`}>
            <line
              x1={barX}
              y1={yTop}
              x2={barX}
              y2={yBottom}
              stroke={staffLineCol}
              strokeWidth="1.2"
            />
            {showMeasureNumbers && (
              <text
                x={barX + 4}
                y={yTop - 10}
                fontFamily={uiFont}
                fontSize="10.5"
                fontWeight="700"
                fill={mutedCol}
              >
                {bar.measureNum}
              </text>
            )}
          </g>
        );
      })}

      {/* Beamed stems, primary/secondary beams, flags & tuplet numbers */}
      {beamGroupMeta.map(({ grp, members, stemsUp, beamY }, gIdx) => {
        const stemDir = stemsUp ? -1 : 1;
        const isSingle = grp.start === grp.end;

        return (
          <g key={`sgrp-${gIdx}`}>
            {members.map(({ k, sc, cx }) => {
              const sx = stemsUp ? cx + 4.8 : cx - 4.8;
              const startY = stemsUp ? stepToY(sc.minStep) : stepToY(sc.maxStep);
              const endY = isSingle
                ? stemsUp
                  ? Math.max(12, stepToY(sc.maxStep) - 24)
                  : Math.min(height - 14, stepToY(sc.minStep) + 24)
                : beamY;
              const isAct = activeColIdx === sc.colIdx;
              return (
                <g key={`sstem-${k}`}>
                  <line
                    x1={sx}
                    y1={startY}
                    x2={sx}
                    y2={endY}
                    stroke={isAct ? activeCol : inkCol}
                    strokeWidth={isAct ? 1.8 : 1.25}
                  />
                  {isSingle && (
                    <>
                      <path
                        d={
                          stemsUp
                            ? `M ${sx} ${endY} C ${sx + 8} ${endY + 4}, ${sx + 9} ${endY + 11}, ${sx + 5} ${endY + 16}`
                            : `M ${sx} ${endY} C ${sx + 8} ${endY - 4}, ${sx + 9} ${endY - 11}, ${sx + 5} ${endY - 16}`
                        }
                        fill="none"
                        stroke={isAct ? activeCol : inkCol}
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                      {sc.beamCount === 2 && (
                        <path
                          d={
                            stemsUp
                              ? `M ${sx} ${endY + 6} C ${sx + 8} ${endY + 10}, ${sx + 9} ${endY + 16}, ${sx + 5} ${endY + 20}`
                              : `M ${sx} ${endY - 6} C ${sx + 8} ${endY - 10}, ${sx + 9} ${endY - 16}, ${sx + 5} ${endY - 20}`
                          }
                          fill="none"
                          stroke={isAct ? activeCol : inkCol}
                          strokeWidth="1.65"
                          strokeLinecap="round"
                        />
                      )}
                    </>
                  )}
                </g>
              );
            })}

            {!isSingle && (
              <>
                {(() => {
                  const x1 = stemsUp
                    ? members[0].cx + 4.8
                    : members[0].cx - 4.8;
                  const x2 = stemsUp
                    ? members[members.length - 1].cx + 4.8
                    : members[members.length - 1].cx - 4.8;
                  const secondBeamY = beamY - stemDir * 5.2;

                  return (
                    <>
                      <line
                        x1={x1 - 0.6}
                        y1={beamY}
                        x2={x2 + 0.6}
                        y2={beamY}
                        stroke={inkCol}
                        strokeWidth="3.2"
                        strokeLinecap="square"
                      />

                      {grp.beamCount === 2 ? (
                        <line
                          x1={x1 - 0.6}
                          y1={secondBeamY}
                          x2={x2 + 0.6}
                          y2={secondBeamY}
                          stroke={inkCol}
                          strokeWidth="2.3"
                          strokeLinecap="square"
                        />
                      ) : (
                        members.map((m, mIdx) => {
                          if (m.sc.beamCount !== 2) return null;
                          const sx = stemsUp ? m.cx + 4.8 : m.cx - 4.8;
                          const nextIs16 =
                            mIdx + 1 < members.length && members[mIdx + 1].sc.beamCount === 2;
                          const prevIs16 =
                            mIdx > 0 && members[mIdx - 1].sc.beamCount === 2;
                          if (nextIs16) {
                            const nx = stemsUp
                              ? members[mIdx + 1].cx + 4.8
                              : members[mIdx + 1].cx - 4.8;
                            return (
                              <line
                                key={`stub-${m.k}`}
                                x1={sx - 0.5}
                                y1={secondBeamY}
                                x2={nx + 0.5}
                                y2={secondBeamY}
                                stroke={inkCol}
                                strokeWidth="2.3"
                                strokeLinecap="square"
                              />
                            );
                          }
                          if (!prevIs16) {
                            const stubDir = mIdx === members.length - 1 ? -1 : 1;
                            return (
                              <line
                                key={`stub-${m.k}`}
                                x1={sx}
                                y1={secondBeamY}
                                x2={sx + stubDir * 12}
                                y2={secondBeamY}
                                stroke={inkCol}
                                strokeWidth="2.3"
                                strokeLinecap="square"
                              />
                            );
                          }
                          return null;
                        })
                      )}

                      {grp.tupletNum && members.length >= 3 && (
                        <text
                          x={(x1 + x2) / 2}
                          y={stemsUp ? beamY - 5 : beamY + 12}
                          textAnchor="middle"
                          fontFamily={uiFont}
                          fontSize="10.5"
                          fontWeight="800"
                          fill={mutedCol}
                        >
                          {grp.tupletNum}
                        </text>
                      )}
                    </>
                  );
                })()}
              </>
            )}
          </g>
        );
      })}

      {/* Quarter-note triplet brackets (3:2) */}
      {qtrTripletSpans.map((sp, spIdx) => {
        const x1 = startX + sp.start * stepX - 6;
        const x2 = startX + sp.end * stepX + 6;
        const midX = (x1 + x2) / 2;
        const brY = yTop - 16;
        return (
          <g key={`qtrip-${spIdx}`}>
            <polyline
              points={`${x1},${brY + 5} ${x1},${brY} ${midX - 8},${brY}`}
              fill="none"
              stroke={mutedCol}
              strokeWidth="1.15"
            />
            <polyline
              points={`${midX + 8},${brY} ${x2},${brY} ${x2},${brY + 5}`}
              fill="none"
              stroke={mutedCol}
              strokeWidth="1.15"
            />
            <text
              x={midX}
              y={brY + 3.5}
              textAnchor="middle"
              fontFamily={uiFont}
              fontSize="10.5"
              fontWeight="800"
              fill={mutedCol}
            >
              3
            </text>
          </g>
        );
      })}

      {/* Individual note columns */}
      {staffSlice.map((sc, i) => {
        const cx = startX + i * stepX;
        const overlay = slice[i];
        const isAct = activeColIdx === sc.colIdx;
        const isBeamed = colToBeamGroup.has(i);

        const avgStep = (sc.minStep + sc.maxStep) / 2;
        const stemsUp = avgStep < midStep;
        const sx = stemsUp ? cx + 4.8 : cx - 4.8;
        const stemStartY = stemsUp ? stepToY(sc.minStep) : stepToY(sc.maxStep);
        const stemEndY = stemsUp
          ? Math.max(12, stepToY(sc.maxStep) - 24)
          : Math.min(height - 14, stepToY(sc.minStep) + 24);

        return (
          <g
            key={`scol-${sc.colIdx}`}
            onClick={() => onColumnClick(sc.colIdx)}
            className={`tab-col cursor-pointer ${isAct ? 'tab-col-active' : ''}`}
          >
            {/* Synchronized vertical violet playhead */}
            <line
              className="tab-playhead"
              x1={cx}
              y1={yTop - 10}
              x2={cx}
              y2={yBottom + 10}
              stroke="#8b5cf6"
              strokeWidth="2.4"
              strokeLinecap="round"
            />

            {/* Click hitbox */}
            <rect
              x={cx - stepX * 0.48}
              y={4}
              width={stepX * 0.96}
              height={height - 8}
              fill="transparent"
            />

            {/* Chord symbol above staff */}
            {overlay?.chord && (
              <text
                x={cx}
                y={16}
                textAnchor="middle"
                fontFamily={sansFont}
                fontSize="11.5"
                fontWeight="800"
                fill={chordCol}
              >
                {overlay.chord}
              </text>
            )}

            {sc.isRest ? (
              <g>
                {sc.kind === 'whole' ? (
                  <rect
                    x={cx - 6}
                    y={yTop + staffGap}
                    width={12}
                    height={4.5}
                    fill={inkCol}
                  />
                ) : sc.kind === 'half' || sc.kind === 'dotted-half' ? (
                  <rect
                    x={cx - 6}
                    y={yTop + 2 * staffGap - 4.5}
                    width={12}
                    height={4.5}
                    fill={inkCol}
                  />
                ) : sc.beamCount === 0 ? (
                  <path
                    d={`M ${cx - 2} ${yTop + 7} L ${cx + 3} ${yTop + 13} L ${cx - 2.5} ${yTop + 19} L ${cx + 3} ${yTop + 25} C ${cx - 1} ${yTop + 24}, ${cx - 3} ${yTop + 28}, ${cx + 1} ${yTop + 31}`}
                    fill="none"
                    stroke={inkCol}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ) : (
                  <g>
                    <circle cx={cx - 2.5} cy={yTop + 13} r={2.3} fill={inkCol} />
                    <path
                      d={`M ${cx - 2} ${yTop + 14.5} Q ${cx + 2} ${yTop + 15.5} ${cx + 4} ${yTop + 11.5} L ${cx - 1.5} ${yTop + 28}`}
                      fill="none"
                      stroke={inkCol}
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                    {sc.beamCount === 2 && (
                      <>
                        <circle cx={cx - 4.2} cy={yTop + 20} r={2.1} fill={inkCol} />
                        <path
                          d={`M ${cx - 3.5} ${yTop + 21.5} Q ${cx + 0.5} ${yTop + 22.5} ${cx + 2.2} ${yTop + 18.5}`}
                          fill="none"
                          stroke={inkCol}
                          strokeWidth="1.5"
                          strokeLinecap="round"
                        />
                      </>
                    )}
                  </g>
                )}
              </g>
            ) : (
              <g>
                {/* Unbeamed stem for half / quarter notes */}
                {sc.hasStem && !isBeamed && (
                  <line
                    x1={sx}
                    y1={stemStartY}
                    x2={sx}
                    y2={stemEndY}
                    stroke={isAct ? activeCol : inkCol}
                    strokeWidth={isAct ? 1.8 : 1.25}
                  />
                )}

                {/* Ledger lines below staff */}
                {sc.minStep <= ledgerLow &&
                  Array.from({
                    length: Math.floor((ledgerLow - sc.minStep) / 2) + 1,
                  }).map((_, li) => {
                    const ls = ledgerLow - li * 2;
                    const ly = stepToY(ls);
                    return (
                      <line
                        key={`ll-${ls}`}
                        x1={cx - 9}
                        y1={ly}
                        x2={cx + 9}
                        y2={ly}
                        stroke={staffLineCol}
                        strokeWidth="1"
                      />
                    );
                  })}

                {/* Ledger lines above staff */}
                {sc.maxStep >= ledgerHigh &&
                  Array.from({
                    length: Math.floor((sc.maxStep - ledgerHigh) / 2) + 1,
                  }).map((_, li) => {
                    const ls = ledgerHigh + li * 2;
                    const ly = stepToY(ls);
                    return (
                      <line
                        key={`lh-${ls}`}
                        x1={cx - 9}
                        y1={ly}
                        x2={cx + 9}
                        y2={ly}
                        stroke={staffLineCol}
                        strokeWidth="1"
                      />
                    );
                  })}

                {/* Noteheads, accidentals & augmentation dots (exact renderExerciseStaffSVG proportions) */}
                {sc.notes.map((nt, ni) => {
                  const nx = cx + nt.xOffset;
                  const ny = stepToY(nt.step);
                  const noteCol = isAct ? activeCol : nt.isRoot ? rootCol : inkCol;
                  const isWhole = sc.kind === 'whole';
                  const dotOnLine = (nt.step - bottomStep) % 2 === 0;
                  const dotY = dotOnLine ? ny - 2.6 : ny;

                  return (
                    <g key={`sn-${sc.colIdx}-${ni}`}>
                      {isAct && (
                        <circle
                          cx={nx}
                          cy={ny}
                          r={8.5}
                          fill="rgba(139, 92, 246, 0.25)"
                        />
                      )}

                      {nt.displayAcc && (
                        <text
                          x={cx - 12}
                          y={ny + 4}
                          fontFamily={sansFont}
                          fontSize="12.5"
                          fontWeight="700"
                          fill={noteCol}
                        >
                          {nt.displayAcc}
                        </text>
                      )}

                      {sc.isHollow ? (
                        <ellipse
                          cx={nx}
                          cy={ny}
                          rx={isWhole ? 6.2 : 5.5}
                          ry={isWhole ? 4.4 : 4.0}
                          transform={isWhole ? undefined : `rotate(-14 ${nx} ${ny})`}
                          fill={staffBg}
                          stroke={noteCol}
                          strokeWidth={isWhole ? 1.9 : 1.8}
                        />
                      ) : (
                        <ellipse
                          cx={nx}
                          cy={ny}
                          rx={5.3}
                          ry={3.9}
                          transform={`rotate(-14 ${nx} ${ny})`}
                          fill={noteCol}
                        />
                      )}

                      {sc.isDotted && (
                        <circle cx={nx + 8.5} cy={dotY} r={1.8} fill={noteCol} />
                      )}
                    </g>
                  );
                })}
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
};
