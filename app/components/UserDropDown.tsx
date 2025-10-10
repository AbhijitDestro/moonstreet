"use client";
import { Button } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { useRouter } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { LogOut } from "lucide-react";
import NavItems from "./NavItems";
import { useEffect, useState } from "react";
import { getCurrentUser } from "@/lib/actions/user.actions";
import { signOut } from "@/lib/actions/auth.actions";

export function UserDropDown() {
  const router = useRouter();
  const [user, setUser] = useState<{ name: string; email: string; image?: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const currentUser = await getCurrentUser();
        if (currentUser) {
          setUser({
            name: currentUser.name || "User",
            email: currentUser.email || "",
            image: currentUser.image || ""
          });
        }
      } catch (error) {
        console.error("Failed to fetch user:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
    
    // Listen for profile updates
    const handleProfileUpdate = (event: CustomEvent) => {
      const updatedUser = event.detail;
      setUser({
        name: updatedUser.name || "User",
        email: updatedUser.email || "",
        image: updatedUser.image || ""
      });
    };

    window.addEventListener('userProfileUpdated', handleProfileUpdate as EventListener);
    
    // Set up an interval to periodically refresh user data
    // This helps ensure the profile picture updates after changes
    const interval = setInterval(fetchUser, 30000); // Refresh every 30 seconds
    
    return () => {
      window.removeEventListener('userProfileUpdated', handleProfileUpdate as EventListener);
      clearInterval(interval);
    };
  }, []);

  const handleSignOut = async () => {
    try {
      await signOut();
      router.push("/");
    } catch (error) {
      console.error("Sign out failed:", error);
      router.push("/");
    }
  };

  const handleProfileClick = () => {
    router.push("/profile");
  };

  // Show skeleton while loading to prevent hydration mismatch
  if (loading) {
    return (
      <div className="h-8 w-8 rounded-full bg-gray-700 animate-pulse"></div>
    );
  }

  // If no user, don't render anything
  if (!user) {
    return null;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="flex items-center gap-3 text-gray-400 hover:text-yellow-500"
        >
          <Avatar className="h-8 w-8">
            {user.image ? (
              <AvatarImage src={user.image} alt={user.name} />
            ) : (
              <AvatarFallback className="bg-yellow-500 text-yellow-900 text-sm font-bold">
                {user.name.charAt(0)}
              </AvatarFallback>
            )}
          </Avatar>
          <div className="hidden md:flex flex-col items-start">
            <span className="text-base font-medium text-gray-400">
                {user.name}
            </span>
          </div>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="text-gray-400" align="end">
        <DropdownMenuLabel onClick={handleProfileClick} className="cursor-pointer hover:bg-gray-700 rounded">
          <div className="flex relative items-center gap-3 py-2">
            <Avatar className="h-10 w-10">
              {user.image ? (
                <AvatarImage src={user.image} alt={user.name} />
              ) : (
                <AvatarFallback className="bg-yellow-500 text-yellow-900 text-sm font-bold">
                  {user.name.charAt(0)}
                </AvatarFallback>
              )}
            </Avatar>
            <div className="flex flex-col">
              <span className="text-base font-medium text-gray-400">
                {user.name}
              </span>
              <span className="text-sm text-gray-500">
                {user.email}
              </span>
            </div>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-gray-600"/>
        <nav className="sm:hidden">
          <NavItems />
        </nav>
        <DropdownMenuSeparator className="hidden sm:block bg-gray-600"/>
        <DropdownMenuItem onClick={handleSignOut} className="text-gray-100 text-md focus:bg-transparent focus:text-yellow-500 transition-colors cursor-pointer">
          <LogOut className="w-4 h-4 mr-2 hidden sm:block"/>
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}