import { useLayoutEffect, useRef } from 'react';
import { gsap, SplitText } from '../lib/gsap';
import { CURTAIN, EASE } from '../lib/motion';
import { registerCurtain } from '../lib/scroll';
import './Curtain.css';

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * The cut between distant scenes. Jumping from the top of the page to the
 * contact finale would otherwise fling the camera through every pinned
 * sequence in between; instead a panel wipes up, names the destination, the
 * page moves underneath it, and the panel carries on upward to reveal the new
 * scene. Short hops still scroll smoothly (see goTo in lib/scroll).
 */
export default function Curtain() {
  const root = useRef<HTMLDivElement>(null);
  const index = useRef<HTMLSpanElement>(null);
  const word = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    let tl: gsap.core.Timeline | null = null;
    let split: SplitText | null = null;

    const unregister = registerCurtain((scene, onCovered) => {
      tl?.progress(1);
      split?.revert();
      if (index.current) index.current.textContent = `Scene ${pad(scene.index)}`;
      if (word.current) word.current.textContent = scene.label;
      split = SplitText.create(word.current, { type: 'chars', mask: 'chars', aria: 'none' });

      gsap.set(el, { visibility: 'visible', clipPath: 'inset(100% 0% 0% 0%)' });
      tl = gsap.timeline({
        onComplete: () => {
          gsap.set(el, { visibility: 'hidden' });
          split?.revert();
          split = null;
        },
      });
      tl.to(el, { clipPath: 'inset(0% 0% 0% 0%)', duration: CURTAIN.cover, ease: EASE.inOut })
        .from(split.chars, { yPercent: 120, duration: 0.8, ease: EASE.out, stagger: 0.03 }, CURTAIN.cover * 0.45)
        .from(index.current, { opacity: 0, y: 10, duration: 0.5 }, CURTAIN.cover * 0.5)
        .call(onCovered, [], CURTAIN.cover)
        .to(split.chars, { yPercent: -120, duration: 0.5, ease: EASE.in, stagger: 0.02 }, CURTAIN.cover + CURTAIN.hold)
        .to(index.current, { opacity: 0, duration: 0.3 }, CURTAIN.cover + CURTAIN.hold)
        .to(el, { clipPath: 'inset(0% 0% 100% 0%)', duration: CURTAIN.reveal, ease: EASE.inOut }, CURTAIN.cover + CURTAIN.hold + 0.15)
        .set(index.current, { clearProps: 'all' });
    });

    return () => {
      unregister();
      tl?.kill();
      split?.revert();
    };
  }, []);

  return (
    <div ref={root} className="curtain" data-tone="slag" aria-hidden="true">
      <span ref={index} className="curtain-index mono" />
      <span ref={word} className="curtain-word" />
    </div>
  );
}
