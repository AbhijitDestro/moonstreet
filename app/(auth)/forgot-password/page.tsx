'use client';

import { useForm } from 'react-hook-form';
import { Button } from '../../components/ui/button';
import InputField from '../../components/forms/InputField';
import FooterLink from '../../components/forms/FooterLink';
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useState } from 'react';
import { requestPasswordReset } from '@/lib/actions/password.actions';

const ForgotPassword = () => {
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<{ email: string }>({
        defaultValues: {
            email: '',
        },
        mode: 'onBlur',
    });

    const onSubmit = async (data: { email: string }) => {
        try {
            setIsSubmitting(true);
            // Call the server action to request password reset
            const result = await requestPasswordReset(data.email);

            if (result.success) {
                setIsSuccess(true);
                toast.success('Password reset email sent', {
                    description: 'Check your email for instructions to reset your password.'
                });
            } else {
                toast.error('Failed to send reset email', {
                    description: result.error || 'Failed to send password reset email.'
                });
            }
        } catch (e: any) {
            console.error('Forgot password failed', e);
            const errorMessage = e?.message || 'Failed to send password reset email.';
            toast.error('Failed to send reset email', {
                description: errorMessage
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isSuccess) {
        return (
            <div className="text-center">
                <h1 className="form-title">Check Your Email</h1>
                <p className="text-gray-300 mb-6">
                    We've sent password reset instructions to your email address.
                </p>
                <p className="text-gray-400 mb-8">
                    Didn't receive the email? Check your spam folder or{' '}
                    <button 
                        onClick={() => setIsSuccess(false)}
                        className="text-yellow-500 hover:text-yellow-400 underline"
                    >
                        try again
                    </button>
                </p>
                <FooterLink text="Back to" linkText="Sign In" href="/sign-in" />
            </div>
        );
    }

    return (
        <>
            <h1 className="form-title">Forgot Password</h1>
            <p className="text-gray-400 mb-6">
                Enter your email address and we'll send you a link to reset your password.
            </p>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <InputField
                    name="email"
                    label="Email"
                    placeholder="contact@jsmastery.com"
                    register={register}
                    error={errors.email}
                    validation={{ 
                        required: 'Email is required', 
                        pattern: {
                            value: /^\w+@\w+\.\w+$/,
                            message: 'Please enter a valid email address'
                        }
                    }}
                />

                <Button 
                    type="submit" 
                    disabled={isSubmitting} 
                    className="yellow-btn w-full mt-5"
                >
                    {isSubmitting ? 'Sending Reset Link...' : 'Send Reset Link'}
                </Button>

                <FooterLink text="Back to" linkText="Sign In" href="/sign-in" />
            </form>
        </>
    );
};

export default ForgotPassword;