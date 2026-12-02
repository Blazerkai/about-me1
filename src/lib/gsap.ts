import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);
gsap.defaults({ ease: 'power3.out' });
// The app refreshes explicitly once the page and fonts are in (see App). The
// default extra refresh on window "load" re-measured every pin a second time in
// the middle of the opening, and every image here has fixed dimensions, so
// nothing about the layout changes when they finish loading.
ScrollTrigger.config({ autoRefreshEvents: 'visibilitychange,DOMContentLoaded,resize' });

export { gsap, ScrollTrigger, SplitText };
