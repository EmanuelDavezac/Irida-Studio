import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export const { handlers, signIn, signOut, auth } = NextAuth({
  trustHost: true,
  session: { strategy: 'jwt' },
  pages: { signIn: '/login' },
  providers: [
    Credentials({
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Contraseña', type: 'password' },
      },
      async authorize(credentials) {
        const email = (credentials?.email as string)?.toLowerCase().trim()
        const password = credentials?.password as string
        if (!email || !password) return null

        console.log('[AUTH] email recibido:', JSON.stringify(email))
        console.log('[AUTH] ADMIN_EMAIL env:', JSON.stringify(process.env.ADMIN_EMAIL?.toLowerCase().trim()))
        console.log('[AUTH] pass match:', password === process.env.ADMIN_PASSWORD)
        if (
          email === process.env.ADMIN_EMAIL?.toLowerCase().trim() &&
          password === process.env.ADMIN_PASSWORD
        ) {
          return { id: 'admin', email, role: 'ADMIN' }
        }

        const user = await prisma.user.findUnique({ where: { email } })
        if (!user) return null
        const valid = await bcrypt.compare(password, user.password)
        if (!valid) return null
        return { id: user.id, email: user.email, role: user.role }
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) token.role = (user as { role: string }).role
      return token
    },
    session({ session, token }) {
      if (session.user) session.user.role = token.role as string
      return session
    },
  },
})
