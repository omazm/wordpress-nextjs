import { DefaultSession } from "next-auth"

declare module "next-auth" {
  interface Session {
    user: {
      nationalId?: string
    } & DefaultSession["user"]
    accessToken?: string
  }

  interface User {
    nationalId?: string
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    accessToken?: string
    nationalId?: string
  }
}
