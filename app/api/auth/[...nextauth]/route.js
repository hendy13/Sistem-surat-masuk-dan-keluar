import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import { supabase } from '@/lib/supabase';

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        console.log('\n=== LOGIN ATTEMPT ===');
        console.log('Email:', credentials?.email);
        console.log('Password:', credentials?.password ? '***' : 'EMPTY');
        
        if (!credentials?.email || !credentials?.password) {
          console.log('❌ Email atau password kosong');
          throw new Error('Email dan password harus diisi');
        }

        try {
          // Query user dari Supabase
          console.log('🔍 Querying Supabase...');
          const { data: users, error } = await supabase
            .from('users')
            .select('*')
            .eq('email', credentials.email)
            .limit(1);

          console.log('Query error:', error);
          console.log('Users found:', users?.length || 0);
          
          if (error) {
            console.error('❌ Supabase query error:', error);
            throw new Error('Email atau password salah');
          }

          if (!users || users.length === 0) {
            console.log('❌ User tidak ditemukan di database');
            throw new Error('Email atau password salah');
          }

          const user = users[0];
          console.log('✅ User found:', { 
            id: user.id, 
            email: user.email,
            hasPassword: !!user.password,
            passwordLength: user.password?.length
          });

          // Verifikasi password
          console.log('🔐 Comparing passwords...');
          console.log('Input password length:', credentials.password.length);
          console.log('Hash from DB:', user.password.substring(0, 20) + '...');
          
          const isPasswordValid = await bcrypt.compare(
            credentials.password,
            user.password
          );

          console.log('Password valid?', isPasswordValid);

          if (!isPasswordValid) {
            console.log('❌ Password tidak cocok!');
            throw new Error('Email atau password salah');
          }

          console.log('✅ Login BERHASIL!');
          console.log('===================\n');
          
          return {
            id: user.id,
            email: user.email,
            name: user.name,
          };
        } catch (error) {
          console.error('💥 Auth error:', error.message);
          console.log('===================\n');
          throw new Error('Email atau password salah');
        }
      }
    })
  ],
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60,
  },
  pages: {
    signIn: '/login',
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
  debug: true, // Enable debug mode
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };