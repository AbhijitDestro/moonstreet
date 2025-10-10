'use server';

import {auth} from "@/lib/better-auth/auth";
import {inngest} from "@/lib/inngest/client";
import {headers} from "next/headers";
import { connectToDatabase } from "@/database/mongoose";

export const signUpWithEmail = async ({ email, password, fullName, country, investmentGoals, riskTolerance, preferredIndustry }: SignUpFormData) => {
    try {
        console.log('Attempting to sign up with email:', email);
        const response = await auth.api.signUpEmail({ body: { email, password, name: fullName } })
        console.log('Sign up response:', response);

        if(response) {
            // Check if the user was created with email verification status
            if (response.user) {
                console.log('User created with verification status:', {
                    emailVerified: response.user.emailVerified,
                    createdAt: response.user.createdAt
                });
            }
            
            await inngest.send({
                name: 'app/user.created',
                data: { email, name: fullName, country, investmentGoals, riskTolerance, preferredIndustry }
            })
        }

        return { success: true, data: response }
    } catch (e: any) {
        console.log('Sign up failed', e)
        let errorMessage = 'Sign up failed';
        
        // Handle specific error cases
        if (e?.code === 'USER_ALREADY_EXISTS') {
            errorMessage = 'An account with this email already exists';
        } else if (e?.message) {
            errorMessage = e.message;
        }
        
        return { success: false, error: errorMessage }
    }
}

export const signInWithEmail = async ({ email, password }: SignInFormData) => {
    try {
        console.log('Attempting to sign in with email:', email);
        console.log('Password length:', password?.length);
        
        // Test database connection
        try {
            const mongoose = await connectToDatabase();
            const db = mongoose.connection.db;
            console.log('Database connection successful');
            
            if (db) {
                // Try to find the user directly in the database
                const userCollection = db.collection('user');
                const userExists = await userCollection.findOne({ email });
                console.log('User exists in database:', !!userExists);
                if (userExists) {
                    console.log('User found:', {
                        id: userExists.id,
                        email: userExists.email,
                        name: userExists.name,
                        emailVerified: userExists.emailVerified,
                        createdAt: userExists.createdAt
                    });
                }
            }
        } catch (dbError) {
            console.log('Database test error:', dbError);
        }
        
        const response = await auth.api.signInEmail({ body: { email, password } })
        console.log('Sign in response:', response);

        return { success: true, data: response }
    } catch (e: any) {
        console.log('Sign in failed with error:', e)
        let errorMessage = 'Sign in failed';
        
        // Handle specific error cases
        if (e?.code === 'INVALID_CREDENTIALS') {
            errorMessage = 'Invalid email or password';
        } else if (e?.code === 'USER_NOT_FOUND') {
            errorMessage = 'No account found with this email';
        } else if (e?.code === 'EMAIL_NOT_VERIFIED') {
            errorMessage = 'Please verify your email address before signing in';
        } else if (e?.message) {
            errorMessage = e.message;
        } else {
            // Log the full error for debugging
            console.log('Full error object:', JSON.stringify(e, null, 2));
        }
        
        return { success: false, error: errorMessage }
    }
}

export const signOut = async () => {
    try {
        await auth.api.signOut({ headers: await headers() });
    } catch (e) {
        console.log('Sign out failed', e)
        return { success: false, error: 'Sign out failed' }
    }
}