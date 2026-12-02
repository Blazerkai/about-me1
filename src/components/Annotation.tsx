import { sceneFor, type SectionId } from '../lib/world';
import './Annotation.css';

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * A technical slate for a section head: scene number, a hairline, and a few
 * facts computed from the content (counts, years, place). On scroll the rule
 * draws and the text decodes in (data-kinetic="annot", see lib/kinetic).
 * Decorative: everything it says is also in the section itself.
 */
export default function Annotation({ scene, parts }: { scene: SectionId; parts: string[] }) {
  const sc = sceneFor(scene);
  return (
    <p className="annot mono" data-kinetic="annot" aria-hidden="true">
      <span className="annot-part annot-index">{sc ? pad(sc.index) : '--'}</span>
      <span className="annot-rule" />
      {parts.map((p, i) => (
        <span key={p} className="annot-part">
          {i > 0 && <span className="annot-sep">/</span>}
          <span className="annot-text">{p}</span>
        </span>
      ))}
    </p>
  );
}
