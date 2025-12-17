import { fetchWordPressPosts } from '@/lib/wordpress';
import Image from 'next/image';

export default async function Home() {
  const posts = await fetchWordPressPosts(6);
  const hasValidApiUrl = process.env.NEXT_PUBLIC_WORDPRESS_API_URL && 
                         process.env.NEXT_PUBLIC_WORDPRESS_API_URL !== 'https://your-wordpress-site.com/wp-json/wp/v2';

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-5xl md:text-6xl">
            Welcome to WordPress Next.js
          </h1>
          <p className="mt-3 max-w-md mx-auto text-base text-gray-500 dark:text-gray-400 sm:text-lg md:mt-5 md:text-xl md:max-w-3xl">
            A modern landing page powered by WordPress CMS and Next.js
          </p>
        </div>

        {/* Configuration Notice */}
        {!hasValidApiUrl && (
          <div className="mb-12 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-6">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-yellow-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                  WordPress API Configuration Required
                </h3>
                <div className="mt-2 text-sm text-yellow-700 dark:text-yellow-300">
                  <p>
                    To connect to your WordPress site, update the <code className="bg-yellow-100 dark:bg-yellow-900/40 px-1 py-0.5 rounded">NEXT_PUBLIC_WORDPRESS_API_URL</code> in your <code className="bg-yellow-100 dark:bg-yellow-900/40 px-1 py-0.5 rounded">.env.local</code> file.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Posts Grid */}
        {posts.length > 0 ? (
          <div>
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
              Latest Posts
            </h2>
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <article
                  key={post.id}
                  className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow"
                >
                  <div className="p-6">
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                      {post.title.rendered}
                    </h3>
                    <div
                      className="text-gray-600 dark:text-gray-400 line-clamp-3"
                      dangerouslySetInnerHTML={{ __html: post.excerpt.rendered }}
                    />
                    <div className="mt-4 text-sm text-gray-500 dark:text-gray-500">
                      {new Date(post.date).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        ) : hasValidApiUrl ? (
          <div className="text-center py-12">
            <p className="text-gray-500 dark:text-gray-400">
              No posts found. Make sure your WordPress site has published posts.
            </p>
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-8 max-w-2xl mx-auto">
              <Image
                src="/next.svg"
                alt="Next.js Logo"
                width={180}
                height={37}
                priority
                className="dark:invert mx-auto mb-6"
              />
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Getting Started
              </h2>
              <div className="text-left text-gray-600 dark:text-gray-400 space-y-4">
                <p>
                  <strong>1.</strong> Set up your WordPress API URL in <code className="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">.env.local</code>
                </p>
                <p>
                  <strong>2.</strong> Your WordPress site should have the REST API enabled (enabled by default)
                </p>
                <p>
                  <strong>3.</strong> Create some posts in your WordPress admin panel
                </p>
                <p>
                  <strong>4.</strong> Restart the development server to see your content
                </p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
