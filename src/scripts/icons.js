// The skill logos, in a chunk of their own so they stay out of the first script (see scripts/check-size.mjs).
// how big to draw each logo in its tile, so wide and full-square ones look alike (measured by scripts/vendor-icons.mjs)
export { default as SIZES } from '../assets/icons/sizes.json';
export default import.meta.glob('../assets/icons/*.{svg,webp}', { eager: true, query: '?url', import: 'default' });
