"use client";

import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';
import { Label } from './ui/label';
import { toast } from "sonner";
import { createWatchlist } from '@/lib/actions/watchlist.actions';
import { getCurrentUser } from '@/lib/actions/user.actions';

interface CreateWatchlistModalProps {
  isOpen: boolean;
  onClose: () => void;
  onWatchlistCreated: () => void;
}

const CreateWatchlistModal = ({ 
  isOpen, 
  onClose,
  onWatchlistCreated
}: CreateWatchlistModalProps) => {
  const [name, setName] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleCreate = async () => {
    if (!name.trim()) {
      toast.error("Please enter a name for the watchlist");
      return;
    }

    setIsLoading(true);
    try {
      const user = await getCurrentUser();
      if (!user?.id) {
        toast.error("User not found");
        return;
      }

      const result = await createWatchlist(user.id, name.trim());
      
      if (result) {
        toast.success("Watchlist created successfully");
        setName('');
        onClose();
        onWatchlistCreated();
      } else {
        toast.error("Failed to create watchlist. A watchlist with this name may already exist.");
      }
    } catch (error) {
      toast.error("Failed to create watchlist");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Create New Watchlist</DialogTitle>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">
              Name
            </Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="col-span-3"
              placeholder="e.g., Tech Stocks, Dividend Picks"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleCreate();
                }
              }}
            />
          </div>
        </div>
        
        <DialogFooter>
          <Button 
            onClick={handleCreate} 
            disabled={!name.trim() || isLoading}
          >
            {isLoading ? "Creating..." : "Create Watchlist"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CreateWatchlistModal;