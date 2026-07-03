
import { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'CineSage AI - Movie Discovery',
    short_name: 'CineSage',
    description: 'AI-powered cinematic recommendations tailored to your mood.',
    start_url: '/',
    display: 'standalone',
    background_color: '#1a1625',
    theme_color: '#8b5cf6',
    icons: [
      {
        src: '/favicon.ico',
        sizes: 'any',
        type: 'image/x-icon',
      },
    ],
  }
}
