"use client";

import React, { useState, useEffect } from 'react';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/app/components/ui/avatar';
import { getCurrentUser } from '@/lib/actions/user.actions';
import { updateUserProfile, updateUserProfilePicture } from '@/lib/actions/profile.actions';
import { toast } from "sonner";
import { Camera, Save, User } from 'lucide-react';

// Function to compress image
const compressImage = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const img = new Image();
      img.src = reader.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Could not get canvas context'));
          return;
        }

        // Set maximum dimensions
        const maxWidth = 500;
        const maxHeight = 500;
        let width = img.width;
        let height = img.height;

        // Calculate new dimensions while maintaining aspect ratio
        if (width > height) {
          if (width > maxWidth) {
            height = (height * maxWidth) / width;
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = (width * maxHeight) / height;
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;
        ctx.drawImage(img, 0, 0, width, height);

        // Get compressed image data
        const compressedData = canvas.toDataURL('image/jpeg', 0.7);
        resolve(compressedData);
      };
      img.onerror = reject;
    };
    reader.onerror = reject;
  });
};

const ProfilePage = () => {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
  });
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [newImageFile, setNewImageFile] = useState<File | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const currentUser = await getCurrentUser();
        if (currentUser) {
          setUser(currentUser);
          setFormData({
            name: currentUser.name || '',
            email: currentUser.email || '',
          });
          if (currentUser.image) {
            setPreviewImage(currentUser.image);
          }
        }
      } catch (error) {
        console.error('Failed to fetch user:', error);
        toast.error('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setNewImageFile(file);
      // Show preview of original image
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    
    try {
      // Update user profile details
      const profileResult = await updateUserProfile({
        name: formData.name
      });
      
      // Update profile picture if a new one was selected
      if (newImageFile && previewImage) {
        // Compress the image before sending to server
        const compressedImage = await compressImage(newImageFile);
        const pictureResult = await updateUserProfilePicture(compressedImage);
        
        if (!pictureResult.success) {
          toast.error(pictureResult.error || 'Failed to update profile picture');
          return;
        }
      }
      
      if (profileResult.success) {
        toast.success('Profile updated successfully');
        // Refresh user data to show updated profile picture
        const updatedUser = await getCurrentUser();
        if (updatedUser) {
          setUser(updatedUser);
          setPreviewImage(updatedUser.image || null);
          // Dispatch a custom event to notify other components of the update
          window.dispatchEvent(new CustomEvent('userProfileUpdated', { detail: updatedUser }));
        }
      } else {
        toast.error(profileResult.error || 'Failed to update profile');
      }
    } catch (error) {
      console.error('Failed to update profile:', error);
      toast.error('Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen p-8">
        <h1 className="text-3xl font-bold mb-8">User Profile</h1>
        <div className="bg-gray-800 rounded-lg p-6">
          <p className="text-gray-400">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 md:p-8">
      <h1 className="text-3xl font-bold mb-8">User Profile</h1>
      
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Picture Section */}
        <div className="lg:col-span-1">
          <div className="bg-gray-800 rounded-lg p-6 h-full">
            <h2 className="text-xl font-bold mb-6">Profile Picture</h2>
            
            <div className="flex flex-col items-center">
              <div className="relative">
                <Avatar className="h-32 w-32">
                  {previewImage ? (
                    <AvatarImage src={previewImage} alt={formData.name} />
                  ) : (
                    <AvatarFallback className="bg-yellow-500 text-yellow-900 text-2xl font-bold">
                      {formData.name.charAt(0)}
                    </AvatarFallback>
                  )}
                </Avatar>
                
                <label className="absolute bottom-0 right-0 bg-yellow-500 rounded-full p-2 cursor-pointer hover:bg-yellow-600 transition-colors">
                  <Camera className="h-5 w-5 text-yellow-900" />
                  <input 
                    type="file" 
                    className="hidden" 
                    accept="image/*"
                    onChange={handleImageChange}
                  />
                </label>
              </div>
              
              <p className="text-gray-400 text-sm mt-4 text-center">
                JPG, GIF or PNG. Max size of 5MB
              </p>
            </div>
          </div>
        </div>
        
        {/* Profile Details Section */}
        <div className="lg:col-span-2">
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-bold mb-6">Profile Details</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <Label htmlFor="name" className="text-gray-300">Full Name</Label>
                <Input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="mt-1"
                />
              </div>
              
              <div className="md:col-span-2">
                <Label htmlFor="email" className="text-gray-300">Email Address</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="mt-1"
                  disabled
                />
                <p className="text-gray-500 text-sm mt-1">Email cannot be changed</p>
              </div>
            </div>
            
            <div className="flex justify-end mt-8">
              <Button type="submit" className="yellow-btn" disabled={isSaving}>
                {isSaving ? (
                  <>
                    <span className="animate-spin mr-2">⏳</span>
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Save Changes
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default ProfilePage;