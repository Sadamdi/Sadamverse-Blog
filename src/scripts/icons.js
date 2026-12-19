// The skill logos, in a chunk of their own so they stay out of the first script (see scripts/check-size.mjs).
export default import.meta.glob('../assets/icons/*.{svg,webp}', { eager: true, query: '?url', import: 'default' });
