'use server';

import { auth } from "@/lib/better-auth/auth";
import { headers } from "next/headers";

// Update user profile
export const updateUserProfile = async (formData: {
  name: string;
  // Add other fields as needed
}) => {
  try {
    // Get current session
    const session = await auth.api.getSession({ headers: await headers() });
    
    if (!session?.user) {
      return { success: false, error: 'User not authenticated' };
    }

    // Update user profile using better-auth
    const updatedUser = await auth.api.updateUser({
      body: {
        name: formData.name
      },
      headers: await headers()
    });

    return { success: true, message: 'Profile updated successfully' };
  } catch (error) {
    console.error('Failed to update user profile:', error);
    return { success: false, error: 'Failed to update profile' };
  }
};

// Update user profile picture
export const updateUserProfilePicture = async (imageData: string) => {
  try {
    // Get current session
    const session = await auth.api.getSession({ headers: await headers() });
    
    if (!session?.user) {
      return { success: false, error: 'User not authenticated' };
    }

    // Validate image data
    if (!imageData || imageData.length > 5 * 1024 * 1024) { // 5MB limit
      return { success: false, error: 'Invalid image data or image too large' };
    }

    // Update user profile picture using better-auth
    const updatedUser = await auth.api.updateUser({
      body: {
        image: imageData
      },
      headers: await headers()
    });

    // Refresh the session to reflect the updated user data
    await auth.api.getSession({ 
      headers: await headers(), 
      query: { disableRefresh: false } 
    });

    return { success: true, message: 'Profile picture updated successfully' };
  } catch (error) {
    console.error('Failed to update user profile picture:', error);
    return { success: false, error: 'Failed to update profile picture' };
  }
};