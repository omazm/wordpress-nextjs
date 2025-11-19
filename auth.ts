import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import { NafathService } from "./lib/nafath.service"

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      id: "nafath",
      name: "Nafath",
      credentials: {
        nationalId: { label: "National ID", type: "text" },
        transId: { label: "Transaction ID", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials?.transId) {
          throw new Error("Transaction ID is required");
        }

        try {
          // Check final authentication status
          const status = await NafathService.checkStatus(credentials.transId as string);

          if (status.status === "completed" && status.user) {
            return {
              id: status.user.nationalId,
              name: status.user.name,
              email: status.user.email || null,
              nationalId: status.user.nationalId,
            };
          }

          if (status.status === "rejected" || status.rejected) {
            throw new Error("Authentication was rejected");
          }

          throw new Error("Authentication not completed");
        } catch (error) {
          console.error("Nafath auth error:", error);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, account }) {
      if (account && user) {
        token.accessToken = account.access_token as string
        token.nationalId = (user as any).nationalId
      }
      return token
    },
    async session({ session, token }) {
      if (token) {
        session.accessToken = token.accessToken as string
        session.user.nationalId = token.nationalId as string
      }
      return session
    },
  },
  pages: {
    signIn: "/auth/signin",
  },
})
