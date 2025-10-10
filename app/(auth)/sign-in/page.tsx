'use client';

import { useForm } from 'react-hook-form';
import { Button } from '../../components/ui/button';
import InputField from '../../components/forms/InputField';
import FooterLink from '../../components/forms/FooterLink';
import {signInWithEmail, signUpWithEmail} from "@/lib/actions/auth.actions";
import {toast} from "sonner";
import {useRouter} from "next/navigation";
import { useState } from 'react';
import Link from 'next/link';

const SignIn = () => {
    const router = useRouter()
    const [authError, setAuthError] = useState<string | null>(null);
    const {
        register,
        handleSubmit,
        watch,
        formState: { errors, isSubmitting },
    } = useForm<SignInFormData>({
        defaultValues: {
            email: '',
            password: '',
        },
        mode: 'onBlur',
    });

    // Watch form values for debugging
    const formData = watch();
    console.log('Form data:', formData);

    const onSubmit = async (data: SignInFormData) => {
        try {
            setAuthError(null);
            console.log('Submitting sign in data:', data);
            const result = await signInWithEmail(data);
            console.log('Sign in result:', result);
            
            if(result.success) {
                router.push('/dashboard');
            } else {
                setAuthError(result.error || 'Sign in failed');
                toast.error('Sign in failed', {
                    description: result.error || 'Failed to sign in.'
                });
            }
        } catch (e: any) {
            console.error('Sign in error:', e);
            const errorMessage = e instanceof Error ? e.message : 'Failed to sign in.';
            setAuthError(errorMessage);
            toast.error('Sign in failed', {
                description: errorMessage
            });
        }
    }

    return (
        <>
            <h1 className="form-title">Welcome back</h1>
            
            {authError && (
                <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded mb-4">
                    {authError}
                </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <InputField
                    name="email"
                    label="Email"
                    placeholder="contact@jsmastery.com"
                    register={register}
                    error={errors.email}
                    validation={{ required: 'Email is required', pattern: /^\w+@\w+\.\w+$/ }}
                />

                <InputField
                    name="password"
                    label="Password"
                    placeholder="Enter your password"
                    type="password"
                    register={register}
                    error={errors.password}
                    validation={{ required: 'Password is required', minLength: 8 }}
                />

                <div className="text-right">
                    <Link href="/forgot-password" className="text-yellow-500 hover:text-yellow-400 text-sm">
                        Forgot password?
                    </Link>
                </div>

                <Button type="submit" disabled={isSubmitting} className="yellow-btn w-full mt-5">
                    {isSubmitting ? 'Signing In' : 'Sign In'}
                </Button>

                <FooterLink text="Don't have an account?" linkText="Create an account" href="/sign-up" />
            </form>
        </>
    );
};
export default SignIn;