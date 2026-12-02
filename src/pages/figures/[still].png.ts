import type { APIRoute, GetStaticPaths } from 'astro';
import { encodePng } from '../../lib/png';
import { opticsPalettes, restingPolarizer, sampleField, shadeField } from '../../lib/optics';

// Static frames of the homepage Science figure, rendered from the same model at build time.
// They show without JavaScript and are drawn at low resolution because the texture is smooth.
const width = 160;
const height = 120;

export const getStaticPaths = (() => [
  { params: { still: 'optics-plate' }, props: { theme: 'light' as const } },
  { params: { still: 'optics-crossed' }, props: { theme: 'dark' as const } },
]) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) => {
  const pixels = new Uint8Array(width * height * 3);
  shadeField(sampleField(width, height), restingPolarizer, opticsPalettes[props.theme as 'light' | 'dark'], 1, pixels, 3);
  return new Response(encodePng(width, height, pixels), { headers: { 'Content-Type': 'image/png' } });
};
