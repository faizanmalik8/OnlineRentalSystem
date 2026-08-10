import { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
  // Pull the domain from environment variables, or fallback to a placeholder
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.yourdomain.com'

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1,
    }
  ]
}
