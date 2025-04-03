import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import User from "@/models/user";
import connect from "@/utils/db";

const secret = process.env.NEXTAUTH_SECRET;

export const authOptions = {
  secret: secret,
  baseUrl: "https://topartiforum.eu/api/auth",
  providers: [
    CredentialsProvider({
      id: "credentials",
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        await connect(); // Connect to DB
        try {
          // Check if user exists by email
          const user = await User.findOne({ email: credentials?.email });
          if (user) {
            // Compare password
            const isPasswordCorrect = await bcrypt.compare(
              credentials?.password,
              user.password
            );
            if (isPasswordCorrect) {
              // Return user data, including id, name, image, and role
              return {
                id: user._id.toString(),
                name: user.name,
                email: user.email,
                image: user.image,
                banner: user.banner,
                role: user.role, // Hozzáadjuk a role mezőt
              };
            }
          }
          return null; // Ha nincs megfelelő felhasználó, visszatérünk null-lal
        } catch (err) {
          throw new Error(
            err.message || "An error occurred during authentication."
          );
        }
      },
    }),
  ],
  callbacks: {
    // Token callback: Hozzáadjuk a role mezőt a tokenhez
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.name = user.name;
        token.image = user.image;
        token.banner = user.banner;
        token.role = user.role; // Hozzáadjuk a role-t a tokenhez
      }
      return token;
    },
    // Session callback: Frissítjük a session-t a token adataival
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id;
        session.user.name = token.name;
        session.user.image = token.image;
        session.user.banner = token.banner;
        session.user.role = token.role; // Hozzáadjuk a role-t a session-höz
      }
      return session;
    },
    // SignIn callback
    async signIn({ user, account }) {
      if (account?.provider === "credentials") {
        return true; // Successful sign-in
      }
      return false;
    },
  },
};

export const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
