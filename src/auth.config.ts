import type { NextAuthConfig } from 'next-auth'

export const authConfig: NextAuthConfig = {
  trustHost: true,
  pages: { signIn: '/login' },
  providers: [],
  callbacks: {
    jwt({ token, user }) {
      if (user) token.role = (user as { role: string }).role
      return token
    },
    session({ session, token }) {
      if (session.user) session.user.role = token.role as string
      return session
    },
    authorized({ auth, request }) {
      const isAdmin = auth?.user?.role === 'ADMIN'
      if (request.nextUrl.pathname.startsWith('/admin')) {
        return isAdmin
      }
      return true
    },
  },
}
