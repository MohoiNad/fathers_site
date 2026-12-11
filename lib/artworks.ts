import data from './artworks.json';
import { assetPath } from './paths';
export const artworks = data.map(art => ({ ...art, images: art.images.map(assetPath) }));
export type Artwork = typeof artworks[number];
export const getArtwork = (slug: string) => artworks.find(a => a.slug === slug);
export const featured = ['reaction','hello','night-lanterns'].map(s=>getArtwork(s)!);
