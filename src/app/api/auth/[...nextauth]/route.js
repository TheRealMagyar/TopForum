import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import User from "@/models/user";
import connect from "@/utils/db";
import { bindAuthUrl, ensureRuntimeConfig } from "@/utils/runtimeConfig";

ensureRuntimeConfig();

export const authOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  providers: [
    CredentialsProvider({
      id: "credentials",
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        await connect();
        try {
          const user = await User.findOne({ email: credentials?.email });
          if (user) {
            const isPasswordCorrect = await bcrypt.compare(
              credentials?.password,
              user.password
            );
            if (isPasswordCorrect) {
              return {
                id: user._id.toString(),
                name: user.name,
                email: user.email,
                image: user.image,
                banner: user.banner,
                role: user.role,
              };
            }
          }
          return null;
        } catch (err) {
          throw new Error(
            err.message || "An error occurred during authentication."
          );
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      // Ha új bejelentkezés történik, mentsük a user adatait a tokenbe
      if (user) {
        token.id = user.id;
        token.name = user.name;
        token.email = user.email;
        token.image = user.image;
        token.banner = user.banner;
        token.role = user.role;
      }

      // Ha az update trigger aktiválódik (pl. update({ role: 2 }) hívás)
      if (trigger === "update" && session) {
        // Frissítsük a token adatait a session-ból
        token.role = session.role || token.role;
      }

      return token;
    },
    async session({ session, token }) {
      // Mindig lekérjük a legfrissebb role-t az adatbázisból
      await connect();
      const user = await User.findById(token.id);
      if (user) {
        session.user.id = token.id;
        session.user.name = token.name;
        session.user.email = token.email;
        session.user.image = token.image;
        session.user.banner = token.banner;
        session.user.role = user.role; // Adatbázisból vesszük a role-t
      }
      return session;
    },
    async signIn({ user, account }) {
      if (account?.provider === "credentials") {
        return true;
      }
      return false;
    },
  },
  pages: {
    signIn: "/",
  },
};

const handler = NextAuth(authOptions);

export async function GET(request, context) {
  bindAuthUrl(request);
  return handler(request, context);
}

export async function POST(request, context) {
  bindAuthUrl(request);
  return handler(request, context);
}
