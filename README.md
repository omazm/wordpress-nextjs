# Next.js Nafath Authentication Integration

This project demonstrates how to integrate Nafath ID (Saudi National Single Sign-On) with Next.js using **direct authentication** (not OAuth). Users authenticate by entering their National ID and approving on their Nafath mobile app.

## Features

- 🔐 Nafath Direct Authentication (Mobile App Approval)
- 📱 Real-time status polling
- 🎨 Modern UI with Tailwind CSS
- ⚡ Next.js 15 with App Router
- 🔒 Secure session management with Auth.js
- ⏱️ 60-second approval timeout
- 🎯 No external redirects - all authentication in your app

## Prerequisites

- Node.js 18+ installed
- Nafath Developer Account
- Nafath API Key
- Users must have Nafath mobile app installed

## Authentication Flow

1. **User enters National ID** (10 digits)
2. **Backend initiates Nafath** and receives random number
3. **Random number displayed** to user (valid for 60 seconds)
4. **User approves on Nafath app** by selecting the matching number
5. **App polls for status** every 3 seconds
6. **Session created** upon successful approval

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env.local` file:

```bash
cp .env.example .env.local
```

Update with your Nafath credentials:

```env
NAFATH_API_KEY=your_actual_api_key
NAFATH_API_URL=https://api.nafath.sa
AUTH_SECRET=generate_random_secret_here
NEXTAUTH_URL=http://localhost:3000
```

Generate `AUTH_SECRET`:

```bash
npx auth secret
```

### 3. Obtain Nafath API Credentials

1. Visit [Nafath Developer Portal](https://login.nafath.sa)
2. Register your application
3. Get your API Key
4. Configure allowed domains/IPs

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
├── app/
│   ├── api/
│   │   ├── auth/[...nextauth]/route.ts   # Auth.js handler
│   │   └── nafath/
│   │       ├── login/route.ts            # Initiate authentication
│   │       └── status/route.ts           # Check auth status
│   ├── layout.tsx                         # Root layout with SessionProvider
│   └── page.tsx                           # Main login page
├── components/
│   ├── auth-provider.tsx                  # Session provider wrapper
│   ├── nafath-login-form.tsx             # Login form with polling
│   └── sign-out-button.tsx               # Sign out button
├── lib/
│   └── nafath.service.ts                 # Nafath API service
├── types/
│   └── next-auth.d.ts                    # TypeScript definitions
├── auth.ts                                # Auth.js config (Credentials)
└── .env.example                           # Environment template
```

## How It Works

### 1. Login Initiation
- User enters National ID (10 digits)
- `POST /api/nafath/login` validates and initiates auth
- Returns transaction ID and random number

### 2. Approval Display
- Random number shown to user (60 seconds)
- User opens Nafath mobile app
- Selects matching number to approve

### 3. Status Polling
- Client polls `GET /api/nafath/status` every 3 seconds
- Checks if user approved/rejected
- Times out after 60 seconds

### 4. Session Creation
- On approval, Auth.js creates secure session
- User redirected to authenticated view

## API Endpoints

### POST `/api/nafath/login`
**Request:**
```json
{
  "nationalId": "1234567890"
}
```

**Response:**
```json
{
  "transId": "abc123...",
  "random": 42,
  "status": "pending"
}
```

### GET `/api/nafath/status?transId=abc123`
**Response:**
```json
{
  "status": "completed",
  "user": {
    "nationalId": "1234567890",
    "name": "User Name",
    "email": "user@example.com"
  }
}
```

## Customization

### Adjust Timeout Duration
In `components/nafath-login-form.tsx`:
```typescript
const [timer, setTimer] = useState(60); // Change duration
```

### Change Polling Interval
```typescript
pollInterval = setInterval(async () => {
  await checkAuthStatus();
}, 3000); // Change interval (ms)
```

### Update Nafath API URL
In `.env.local`:
```env
NAFATH_API_URL=https://your-custom-api-url
```

### Protected Routes

Use `auth()` in Server Components:

```typescript
import { auth } from "@/auth"
import { redirect } from "next/navigation"

export default async function ProtectedPage() {
  const session = await auth()
  
  if (!session) redirect("/")
  
  return <div>Protected content</div>
}
```

## Deployment

### Vercel

1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Update `NEXTAUTH_URL` to production domain
5. Configure Nafath API whitelist for your domain

## Tech Stack

- **Framework**: Next.js 15
- **Authentication**: Auth.js v5 (Credentials Provider)
- **Styling**: Tailwind CSS v4
- **Language**: TypeScript
- **Auth Method**: Nafath Direct Authentication

## Troubleshooting

### Authentication timeout
- Default is 60 seconds
- User must approve within this time
- Increase timeout in `nafath-login-form.tsx` if needed

### API connection errors
- Verify `NAFATH_API_KEY` is correct
- Check API URL is accessible
- Ensure your domain/IP is whitelisted

### Session not persisting
- Verify `AUTH_SECRET` is set
- Check cookies are enabled
- Ensure consistent secret across deployments

## Resources

- [Auth.js Documentation](https://authjs.dev)
- [Nafath Documentation](https://login.nafath.sa/docs)
- [Next.js Documentation](https://nextjs.org/docs)

## Learn More About Next.js

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!
