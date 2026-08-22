import { MetadataRoute } from 'next'

export const dynamic = 'force-static'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'CineSage AI - Movie Discovery',
    short_name: 'CineSage',
    description: 'AI-powered cinematic recommendations tailored to your mood.',
    start_url: '/',
    display: 'standalone',
    background_color: '#0d0b14',
    theme_color: '#8b5cf6',
    orientation: 'portrait',
    scope: '/',
    icons: [
      {
        src: 'https://picsum.photos/seed/cine-icon-192/192/192',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: 'https://picsum.photos/seed/cine-icon-512/512/512',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
    ],
    categories: ['entertainment', 'movies', 'ai'],
  }
}
