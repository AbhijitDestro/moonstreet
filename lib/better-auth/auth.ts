import { betterAuth } from "better-auth";
import { mongodbAdapter} from "better-auth/adapters/mongodb";
import { connectToDatabase} from "../../database/mongoose";
import { nextCookies} from "better-auth/next-js";
import { sendPasswordResetEmail, sendVerificationEmail } from "../nodemailer";

// Remove caching to ensure fresh instance
export const getAuth = async () => {
    const mongoose = await connectToDatabase();
    const db = mongoose.connection.db;

    if(!db) throw new Error('MongoDB connection not found');

    const authInstance = betterAuth({
        database: mongodbAdapter(db as any),
        secret: process.env.BETTER_AUTH_SECRET,
        baseURL: process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000",
        emailAndPassword: {
            enabled: true,
            disableSignUp: false,
            requireEmailVerification: false,
            minPasswordLength: 8,
            maxPasswordLength: 128,
            autoSignIn: true,
            sendResetPassword: async ({ user, url, token }: { user: any; url: string; token: string }) => {
                // Send password reset email
                await sendPasswordResetEmail(user.email, user.name || user.email, url);
            },
            onPasswordReset: async ({ user }: { user: any }) => {
                console.log(`Password for user ${user.email} has been reset.`);
            },
        },
        plugins: [nextCookies()],
    });

    return authInstance;
}

export const auth = await getAuth();