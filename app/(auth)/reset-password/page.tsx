'use client';

import { useForm } from 'react-hook-form';
import { Button } from '../../components/ui/button';
import InputField from '../../components/forms/InputField';
import FooterLink from '../../components/forms/FooterLink';
import { toast } from "sonner";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect } from 'react';
import { resetPassword } from '@/lib/actions/password.actions';

type ResetPasswordFormData = {
    password: string;
    confirmPassword: string;
};

const ResetPassword = () => {
    const router = useRouter();
    const searchParams = useSearchParams();
    const token = searchParams.get('token');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [isValidToken, setIsValidToken] = useState<boolean | null>(null);
    
    const {
        register,
        handleSubmit,
        watch,
        formState: { errors },
    } = useForm<ResetPasswordFormData>({
        defaultValues: {
            password: '',
            confirmPassword: '',
        },
        mode: 'onBlur',
    });

    // Check if token is valid when component mounts
    useEffect(() => {
        if (!token) {
            setIsValidToken(false);
            return;
        }
        
        // In a real implementation, you might want to verify the token with the server
        // For now, we'll assume it's valid if it exists
        setIsValidToken(true);
    }, [token]);

    const onSubmit = async (data: ResetPasswordFormData) => {
        if (!token) {
            toast.error('Invalid reset link', {
                description: 'The password reset link is invalid or has expired.'
            });
            return;
        }

        if (data.password !== data.confirmPassword) {
            toast.error('Password mismatch', {
                description: 'Passwords do not match.'
            });
            return;
        }

        try {
            setIsSubmitting(true);
            // Call the server action to reset password
            const result = await resetPassword(token, data.password);

            if (result.success) {
                setIsSuccess(true);
                toast.success('Password reset successful', {
                    description: 'Your password has been updated. You can now sign in with your new password.'
                });
            } else {
                toast.error('Failed to reset password', {
                    description: result.error || 'Failed to reset password.'
                });
            }
        } catch (e: any) {
            console.error('Reset password failed', e);
            const errorMessage = e?.message || 'Failed to reset password.';
            toast.error('Failed to reset password', {
                description: errorMessage
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isValidToken === false) {
        return (
            <div className="text-center">
                <h1 className="form-title">Invalid Reset Link</h1>
                <p className="text-gray-300 mb-6">
                    The password reset link is invalid or has expired.
                </p>
                <FooterLink text="Return to" linkText="Sign In" href="/sign-in" />
            </div>
        );
    }

    if (isSuccess) {
        return (
            <div className="text-center">
                <h1 className="form-title">Password Reset Successful</h1>
                <p className="text-gray-300 mb-6">
                    Your password has been updated successfully.
                </p>
                <FooterLink text="Go to" linkText="Sign In" href="/sign-in" />
            </div>
        );
    }

    return (
        <>
            <h1 className="form-title">Reset Password</h1>
            <p className="text-gray-400 mb-6">
                Enter your new password below.
            </p>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <InputField
                    name="password"
                    label="New Password"
                    placeholder="Enter your new password"
                    type="password"
                    register={register}
                    error={errors.password}
                    validation={{ 
                        required: 'Password is required',
                        minLength: {
                            value: 8,
                            message: 'Password must be at least 8 characters long'
                        }
                    }}
                />

                <InputField
                    name="confirmPassword"
                    label="Confirm New Password"
                    placeholder="Confirm your new password"
                    type="password"
                    register={register}
                    error={errors.confirmPassword}
                    validation={{ 
                        required: 'Please confirm your password',
                        validate: (value: string) => 
                            value === watch('password') || 'Passwords do not match'
                    }}
                />

                <Button 
                    type="submit" 
                    disabled={isSubmitting} 
                    className="yellow-btn w-full mt-5"
                >
                    {isSubmitting ? 'Resetting Password...' : 'Reset Password'}
                </Button>

                <FooterLink text="Back to" linkText="Sign In" href="/sign-in" />
            </form>
        </>
    );
};

export default ResetPassword;