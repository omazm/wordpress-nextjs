# WordPress Next.js Landing Page

A modern landing page that connects to WordPress via REST API and displays content dynamically. Built with Next.js 15, TypeScript, and Tailwind CSS.

## Features

- 🚀 **Next.js 15** with App Router and Server Components
- 📝 **WordPress Integration** via REST API
- 🎨 **Tailwind CSS** for styling
- 🔐 **Login Button** in the header (ready for authentication integration)
- ⚡ **TypeScript** for type safety
- 🌙 **Dark Mode** support

## Prerequisites

- Node.js 18+ 
- npm or yarn
- A WordPress site with REST API enabled (enabled by default on WordPress 4.7+)

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/omazm/wordpress-nextjs.git
cd wordpress-nextjs
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure WordPress API

Copy the example environment file:

```bash
cp .env.local.example .env.local
```

Edit `.env.local` and update the WordPress API URL:

```env
NEXT_PUBLIC_WORDPRESS_API_URL=https://your-wordpress-site.com/wp-json/wp/v2
```

Replace `https://your-wordpress-site.com` with your actual WordPress site URL.

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## WordPress Setup

Your WordPress site should have:

1. **REST API enabled** (default in WordPress 4.7+)
2. **Published posts** to display on the landing page
3. **CORS configured** (if your Next.js app is on a different domain)

### Enabling CORS in WordPress (if needed)

Add this to your WordPress theme's `functions.php`:

```php
add_action('rest_api_init', function() {
    remove_filter('rest_pre_serve_request', 'rest_send_cors_headers');
    add_filter('rest_pre_serve_request', function($value) {
        header('Access-Control-Allow-Origin: *');
        header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
        header('Access-Control-Allow-Credentials: true');
        return $value;
    });
}, 15);
```

## Project Structure

```
wordpress-nextjs/
├── app/
│   ├── layout.tsx          # Root layout with Header
│   ├── page.tsx            # Home page displaying WordPress posts
│   └── globals.css         # Global styles
├── components/
│   └── Header.tsx          # Header component with login button
├── lib/
│   └── wordpress.ts        # WordPress API client functions
├── types/
│   └── wordpress.ts        # TypeScript types for WordPress data
├── .env.local.example      # Example environment variables
└── package.json
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## Customization

### Header Component

The header includes a login button at the top. You can customize it in `components/Header.tsx` to integrate with your authentication system.

### Landing Page

The main landing page fetches and displays WordPress posts. Modify `app/page.tsx` to customize the layout and content.

### WordPress API Client

The `lib/wordpress.ts` file contains functions to fetch posts and pages from WordPress. You can extend it to fetch other content types like categories, tags, or custom post types.

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [WordPress REST API Handbook](https://developer.wordpress.org/rest-api/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme).

Remember to add your `NEXT_PUBLIC_WORDPRESS_API_URL` environment variable in the Vercel project settings.

## License

MIT

