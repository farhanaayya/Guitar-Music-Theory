import { useEffect, useRef } from 'react';
import {
  Accidental,
  Annotation,
  Articulation,
  BarlineType,
  Beam,
  Curve,
  Dot,
  Formatter,
  Renderer,
  Stave,
  StaveConnector,
  StaveHairpin,
  StaveNote,
  StaveTie,
  Voice,
} from 'vexflow';
import type { StaffConfig, StaffNoteSpec } from '../types';
import { TREBLE_PITCHES_ORDERED } from '../utils/musicTheory';

interface MusicStaffProps {
  config: StaffConfig;
  className?: string;
  /** Optional interactive mode: click on staff pitch line/space */
  interactive?: boolean;
  /** Currently placed/selected pitches in interactive mode */
  selectedPitches?: string[];
  /** Callback when a user clicks a pitch position on the staff */
  onStaffPitchClick?: (pitchKey: string) => void;
  /** Optional click callback on an existing note index */
  onNoteIndexClick?: (index: number) => void;
  /** Currently selected note index for editing */
  activeNoteIndex?: number | null;
}

function parseNoteSpec(spec: StaffNoteSpec): StaveNote {
  const isRest = spec.duration.endsWith('r');
  const cleanDuration = spec.duration.replace('d', '');
  const isDotted = spec.duration.includes('d');

  const staveNote = new StaveNote({
    clef: 'treble',
    keys: isRest ? ['b/4'] : spec.keys,
    duration: cleanDuration,
    autoStem: !isRest,
  });

  if (spec.color && !isRest) {
    staveNote.setStyle({ fillStyle: spec.color, strokeStyle: spec.color });
  }

  if (spec.accidentals && !isRest) {
    spec.accidentals.forEach((acc, idx) => {
      if (acc) {
        staveNote.addModifier(new Accidental(acc), idx);
      }
    });
  } else if (!isRest) {
    // Auto-add accidental if key contains # or b or n explicitly when no key signature handles it
    spec.keys.forEach((k, idx) => {
      const noteName = k.split('/')[0];
      if (noteName.length > 1) {
        const acc = noteName.slice(1);
        if (acc === '#' || acc === 'b' || acc === 'n') {
          staveNote.addModifier(new Accidental(acc), idx);
        }
      }
    });
  }

  if (isDotted) {
    Dot.buildAndAttach([staveNote], { all: true });
  }

  if (spec.articulation && !isRest) {
    if (spec.articulation === 'staccato') {
      staveNote.addModifier(new Articulation('a.').setPosition(4));
    } else if (spec.articulation === 'accent') {
      staveNote.addModifier(new Articulation('a>').setPosition(4));
    } else if (spec.articulation === 'mezzo-staccato') {
      staveNote.addModifier(new Articulation('a.').setPosition(4));
      staveNote.addModifier(new Articulation('a-').setPosition(4));
    }
  }

  if (spec.annotation) {
    const ann = new Annotation(spec.annotation)
      .setVerticalJustification(Annotation.VerticalJustify.BOTTOM)
      .setFont('Outfit', 12, '600');
    staveNote.addModifier(ann);
  }

  return staveNote;
}

function getBeatCountForDuration(dur: string): number {
  const base = dur.replace('r', '').replace('d', '');
  const dotted = dur.includes('d');
  let val = 1;
  if (base === 'w') val = 4;
  else if (base === 'h') val = 2;
  else if (base === 'q') val = 1;
  else if (base === '8') val = 0.5;
  return dotted ? val * 1.5 : val;
}

export function MusicStaff({
  config,
  className = '',
  interactive = false,
  selectedPitches = [],
  onStaffPitchClick,
  onNoteIndexClick,
  activeNoteIndex = null,
}: MusicStaffProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    el.innerHTML = '';

    const hasSecondMeasure = Boolean(config.notesMeasure2 && config.notesMeasure2.length > 0);
    const baseWidth = config.width ?? (hasSecondMeasure ? 620 : Math.max(440, 170 + config.notes.length * 54));
    const height = config.showBrace ? 240 : 168;

    const renderer = new Renderer(el, Renderer.Backends.SVG);
    renderer.resize(baseWidth, height);
    const context = renderer.getContext();

    const startX = config.showBrace ? 36 : 16;
    const staveY = 34;

    if (config.showBrace) {
      const mWidth = baseWidth - 52;
      const stave1 = new Stave(startX, 24, mWidth);
      const stave2 = new Stave(startX, 122, mWidth);
      stave1.addClef('treble');
      stave2.addClef('treble');
      if (config.timeSignature) {
        stave1.addTimeSignature(config.timeSignature);
        stave2.addTimeSignature(config.timeSignature);
      }
      stave1.setContext(context).draw();
      stave2.setContext(context).draw();

      const brace = new StaveConnector(stave1, stave2).setType('brace');
      const lineLeft = new StaveConnector(stave1, stave2).setType('singleLeft');
      const lineRight = new StaveConnector(stave1, stave2).setType('singleRight');
      brace.setContext(context).draw();
      lineLeft.setContext(context).draw();
      lineRight.setContext(context).draw();

      if (config.notes.length > 0) {
        const vfNotes1 = config.notes.map(parseNoteSpec);
        const totalBeats = config.notes.reduce((sum, n) => sum + getBeatCountForDuration(n.duration), 0) || 4;
        const voice = new Voice({ numBeats: totalBeats, beatValue: 4 }).setStrict(false);
        voice.addTickables(vfNotes1);
        new Formatter().joinVoices([voice]).format([voice], mWidth - 90);
        voice.draw(context, stave1);
      }
      return;
    }

    const stave1Width = hasSecondMeasure ? Math.floor((baseWidth - 32) * 0.54) : baseWidth - 32;
    const stave1 = new Stave(startX, staveY, stave1Width);

    if (config.showClef !== false) {
      stave1.addClef('treble');
    }
    if (config.keySignature && config.keySignature !== 'C' && config.keySignature !== 'Am') {
      stave1.addKeySignature(config.keySignature);
    }
    if (config.timeSignature) {
      stave1.addTimeSignature(config.timeSignature);
    }

    if (!hasSecondMeasure && config.endBarline) {
      if (config.endBarline === 'double') stave1.setEndBarType(BarlineType.DOUBLE);
      else if (config.endBarline === 'end') stave1.setEndBarType(BarlineType.END);
    }

    stave1.setContext(context).draw();

    const vfNotes1 = config.notes.map((spec, idx) => {
      const mergedSpec =
        activeNoteIndex === idx
          ? { ...spec, color: '#7C3AED' }
          : spec;
      return parseNoteSpec(mergedSpec);
    });

    const beams1: Beam[] = [];
    if (vfNotes1.length > 0) {
      const totalBeats1 = config.notes.reduce((sum, n) => sum + getBeatCountForDuration(n.duration), 0) || 4;
      const voice1 = new Voice({ numBeats: totalBeats1, beatValue: 4 }).setStrict(false);
      voice1.addTickables(vfNotes1);

      if (config.autoBeam) {
        // Group consecutive 8th notes (non-rests) into beams of 2
        let group: StaveNote[] = [];
        vfNotes1.forEach((vn, i) => {
          const rawDur = config.notes[i].duration;
          if (rawDur === '8') {
            group.push(vn);
            if (group.length === 2) {
              beams1.push(new Beam(group));
              group = [];
            }
          } else {
            if (group.length >= 2) beams1.push(new Beam(group));
            group = [];
          }
        });
        if (group.length >= 2) beams1.push(new Beam(group));
      }

      const formatWidth = Math.max(120, stave1.getNoteEndX() - stave1.getNoteStartX() - 18);
      new Formatter().joinVoices([voice1]).format([voice1], formatWidth);
      voice1.draw(context, stave1);
      beams1.forEach((b) => b.setContext(context).draw());
    }

    let vfNotes2: StaveNote[] = [];
    if (hasSecondMeasure && config.notesMeasure2) {
      const stave2X = stave1.getX() + stave1.getWidth();
      const stave2Width = baseWidth - 32 - stave1Width;
      const stave2 = new Stave(stave2X, staveY, stave2Width);
      if (config.endBarline === 'double') stave2.setEndBarType(BarlineType.DOUBLE);
      else if (config.endBarline === 'end') stave2.setEndBarType(BarlineType.END);
      stave2.setContext(context).draw();

      vfNotes2 = config.notesMeasure2.map(parseNoteSpec);
      if (vfNotes2.length > 0) {
        const totalBeats2 = config.notesMeasure2.reduce((sum, n) => sum + getBeatCountForDuration(n.duration), 0) || 4;
        const voice2 = new Voice({ numBeats: totalBeats2, beatValue: 4 }).setStrict(false);
        voice2.addTickables(vfNotes2);
        new Formatter().joinVoices([voice2]).format([voice2], Math.max(80, stave2Width - 36));
        voice2.draw(context, stave2);
      }
    }

    const allNotes = [...vfNotes1, ...vfNotes2];

    if (config.tieIndices) {
      const [i1, i2] = config.tieIndices;
      if (allNotes[i1] && allNotes[i2]) {
        const tie = new StaveTie({
          firstNote: allNotes[i1],
          lastNote: allNotes[i2],
          firstIndexes: [0],
          lastIndexes: [0],
        });
        tie.setContext(context).draw();
      }
    }

    if (config.slurIndices) {
      const [i1, i2] = config.slurIndices;
      if (allNotes[i1] && allNotes[i2]) {
        const curve = new Curve(allNotes[i1], allNotes[i2], {
          cps: [
            { x: 0, y: 18 },
            { x: 0, y: 18 },
          ],
          invert: false,
        });
        curve.setContext(context).draw();
      }
    }

    if (config.hairpin) {
      const { type, fromIndex, toIndex } = config.hairpin;
      if (allNotes[fromIndex] && allNotes[toIndex]) {
        const hp = new StaveHairpin(
          { firstNote: allNotes[fromIndex], lastNote: allNotes[toIndex] },
          type === 'cresc' ? StaveHairpin.type.CRESC : StaveHairpin.type.DECRESC
        );
        hp.setPosition(4);
        hp.setRenderOptions({ height: 12, yShift: 18, leftShiftPx: 0, rightShiftPx: 0 });
        hp.setContext(context).draw();
      }
    }

    // Add interactive click targets on rendered noteheads if requested
    if (onNoteIndexClick && vfNotes1.length > 0) {
      const svg = el.querySelector('svg');
      if (svg) {
        vfNotes1.forEach((vn, idx) => {
          const bbox = vn.getBoundingBox();
          if (bbox) {
            const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
            rect.setAttribute('x', String(Math.max(0, bbox.getX() - 8)));
            rect.setAttribute('y', String(18));
            rect.setAttribute('width', String(Math.max(28, bbox.getW() + 16)));
            rect.setAttribute('height', String(124));
            rect.setAttribute('fill', activeNoteIndex === idx ? 'rgba(124, 58, 237, 0.12)' : 'transparent');
            rect.setAttribute('rx', '6');
            rect.style.cursor = 'pointer';
            rect.addEventListener('click', () => onNoteIndexClick(idx));
            svg.appendChild(rect);
          }
        });
      }
    }

    // Add interactive pitch grid overlay when interactive=true
    if (interactive && onStaffPitchClick) {
      const svg = el.querySelector('svg');
      if (svg) {
        // VexFlow default treble stave top line (F5) is at stave1.getYForLine(0)
        // Line spacing is stave1.getSpacingBetweenLines() (usually 10px)
        const spacing = stave1.getSpacingBetweenLines();
        const f5Y = stave1.getYForLine(0);
        const startHitX = Math.max(stave1.getNoteStartX() - 10, 95);
        const hitWidth = baseWidth - startHitX - 24;

        // TREBLE_PITCHES_ORDERED goes from A3 (index 0) to A5 (index 14)
        // F5 is index 12. Each step down in pitch is +spacing/2 in Y.
        TREBLE_PITCHES_ORDERED.forEach((p, idx) => {
          const stepsFromF5 = 12 - idx; // F5 -> 0, G5 -> -1, A5 -> -2, E5 -> 1, ..., C4 -> 10, A3 -> 12
          const centerY = f5Y + stepsFromF5 * (spacing / 2);
          const isSelected = selectedPitches.includes(p.key);

          const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
          group.style.cursor = 'pointer';

          const hitRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
          hitRect.setAttribute('x', String(startHitX));
          hitRect.setAttribute('y', String(centerY - spacing / 4));
          hitRect.setAttribute('width', String(hitWidth));
          hitRect.setAttribute('height', String(spacing / 2));
          hitRect.setAttribute('fill', isSelected ? 'rgba(124, 58, 237, 0.14)' : 'transparent');
          hitRect.setAttribute('rx', '3');

          const guideLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
          guideLine.setAttribute('x1', String(startHitX));
          guideLine.setAttribute('x2', String(startHitX + hitWidth));
          guideLine.setAttribute('y1', String(centerY));
          guideLine.setAttribute('y2', String(centerY));
          guideLine.setAttribute('stroke', isSelected ? '#7C3AED' : 'transparent');
          guideLine.setAttribute('stroke-width', '1.5');
          guideLine.setAttribute('stroke-dasharray', '4 4');

          hitRect.addEventListener('mouseenter', () => {
            if (!isSelected) {
              hitRect.setAttribute('fill', 'rgba(37, 99, 235, 0.12)');
              guideLine.setAttribute('stroke', '#3B82F6');
            }
          });
          hitRect.addEventListener('mouseleave', () => {
            if (!isSelected) {
              hitRect.setAttribute('fill', 'transparent');
              guideLine.setAttribute('stroke', 'transparent');
            }
          });
          hitRect.addEventListener('click', () => onStaffPitchClick(p.key));

          group.appendChild(hitRect);
          group.appendChild(guideLine);
          svg.appendChild(group);
        });
      }
    }
  }, [config, interactive, selectedPitches, onStaffPitchClick, onNoteIndexClick, activeNoteIndex]);

  return (
    <div className={`w-full overflow-x-auto flex flex-col items-center ${className}`}>
      <div
        ref={containerRef}
        className="vexflow-container bg-white rounded-xl border border-slate-200 px-3 py-2 shadow-xs select-none"
      />
      {config.highlightLabel && (
        <p className="mt-2 text-xs font-medium text-slate-600 text-center">{config.highlightLabel}</p>
      )}
    </div>
  );
}
