import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { loginUser } from "@/lib/api";

const BACKEND_TO_FRONTEND_ROLE = {
  client: "client",
  super_manager: "professional",
  manager: "professional",
  admin: "admin",
};

const WRONG_ROLE_MESSAGE = {
  client: "Ce compte est professionnel. Utilisez l'onglet Professionnel.",
  professional: "Ce compte est client. Utilisez l'onglet Client.",
};

const handler = NextAuth({
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        role: { label: "Role", type: "text" },
      },
      async authorize(credentials) {
        try {
          const { token, user } = await loginUser(credentials.email, credentials.password);

          const backendRoleName = user.role?.name;
          const frontendRole = BACKEND_TO_FRONTEND_ROLE[backendRoleName];
          const selectedRole = credentials.role || "client";

          if (frontendRole !== selectedRole) {
            throw new Error(WRONG_ROLE_MESSAGE[selectedRole] ?? "Rôle incorrect.");
          }

          return {
            id: String(user.id),
            token,
            email: user.email,
            name: `${user.first_name ?? ""} ${user.last_name ?? ""}`.trim() || user.email,
            role: frontendRole,
            proAccountId: user.role?.pro_account_id ?? null,
          };
        } catch (error) {
          throw new Error(error.message || "Login failed");
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.accessToken = user.token;
        token.role = user.role;
        token.name = user.name;
        token.email = user.email;
        token.proAccountId = user.proAccountId;
      }
      if (trigger === "update" && session?.proAccountId !== undefined) {
        token.proAccountId = session.proAccountId;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id;
        session.user.accessToken = token.accessToken;
        session.user.role = token.role;
        session.user.name = token.name;
        session.user.email = token.email;
        session.user.proAccountId = token.proAccountId;
      }
      return session;
    },
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },
  pages: {
    signIn: "/auth/login",
  },
  secret: process.env.NEXTAUTH_SECRET,
});

export { handler as GET, handler as POST };
