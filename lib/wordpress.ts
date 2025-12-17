import { WordPressPost, WordPressPage } from '@/types/wordpress';

const WORDPRESS_API_URL = process.env.NEXT_PUBLIC_WORDPRESS_API_URL || '';

export async function fetchWordPressPosts(limit: number = 10): Promise<WordPressPost[]> {
  if (!WORDPRESS_API_URL) {
    console.warn('WordPress API URL is not configured');
    return [];
  }

  try {
    const response = await fetch(`${WORDPRESS_API_URL}/posts?per_page=${limit}&_embed`, {
      next: { revalidate: 60 }, // Revalidate every 60 seconds
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch posts: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching WordPress posts:', error);
    return [];
  }
}

export async function fetchWordPressPages(): Promise<WordPressPage[]> {
  if (!WORDPRESS_API_URL) {
    console.warn('WordPress API URL is not configured');
    return [];
  }

  try {
    const response = await fetch(`${WORDPRESS_API_URL}/pages?_embed`, {
      next: { revalidate: 60 }, // Revalidate every 60 seconds
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch pages: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching WordPress pages:', error);
    return [];
  }
}

export async function fetchWordPressPage(slug: string): Promise<WordPressPage | null> {
  if (!WORDPRESS_API_URL) {
    console.warn('WordPress API URL is not configured');
    return null;
  }

  try {
    const response = await fetch(`${WORDPRESS_API_URL}/pages?slug=${slug}&_embed`, {
      next: { revalidate: 60 },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch page: ${response.statusText}`);
    }

    const pages = await response.json();
    return pages.length > 0 ? pages[0] : null;
  } catch (error) {
    console.error('Error fetching WordPress page:', error);
    return null;
  }
}
