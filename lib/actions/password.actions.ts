'use server';

import { auth } from "@/lib/better-auth/auth";

export const requestPasswordReset = async (email: string) => {
    try {
        const response = await auth.api.requestPasswordReset({
            body: {
                email
                // Note: better-auth automatically constructs the reset URL
                // We don't need to pass redirectTo here
            }
        });

        return { success: true, data: response };
    } catch (e: any) {
        console.error('Forgot password failed', e);
        let errorMessage = 'Failed to send password reset email.';
        
        // Handle specific error cases
        if (e?.message) {
            errorMessage = e.message;
        }
        
        return { success: false, error: errorMessage };
    }
};

export const resetPassword = async (token: string, newPassword: string) => {
    try {
        const response = await auth.api.resetPassword({
            body: {
                token,
                newPassword
            }
        });

        return { success: true, data: response };
    } catch (e: any) {
        console.error('Reset password failed', e);
        let errorMessage = 'Failed to reset password.';
        
        // Handle specific error cases
        if (e?.message) {
            errorMessage = e.message;
        }
        
        return { success: false, error: errorMessage };
    }
};