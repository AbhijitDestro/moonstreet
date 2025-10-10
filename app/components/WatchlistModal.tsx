"use client";

import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { toast } from "sonner";
import { createWatchlist, addStockToWatchlist } from '@/lib/actions/watchlist.actions';

interface WatchlistModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  symbol: string;
  company: string;
  watchlists: any[];
  onWatchlistUpdate: () => void;
}

const WatchlistModal = ({ 
  isOpen, 
  onClose, 
  userId, 
  symbol, 
  company, 
  watchlists,
  onWatchlistUpdate
}: WatchlistModalProps) => {
  const [selectedWatchlist, setSelectedWatchlist] = useState<string>('');
  const [newWatchlistName, setNewWatchlistName] = useState<string>('');
  const [isCreatingNew, setIsCreatingNew] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    if (watchlists.length > 0 && !selectedWatchlist) {
      setSelectedWatchlist(watchlists[0]._id);
    }
  }, [watchlists, selectedWatchlist]);

  const handleAddToWatchlist = async () => {
    if (!selectedWatchlist) {
      toast.error("Please select a watchlist");
      return;
    }

    setIsLoading(true);
    try {
      const result = await addStockToWatchlist(selectedWatchlist, symbol, company);
      
      if (result) {
        toast.success(`Added ${symbol} to watchlist`);
        onWatchlistUpdate();
        onClose();
      } else {
        toast.error("Failed to add stock to watchlist. The watchlist may have reached the limit of 10 stocks.");
      }
    } catch (error) {
      toast.error("Failed to add stock to watchlist");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateWatchlist = async () => {
    if (!newWatchlistName.trim()) {
      toast.error("Please enter a name for the new watchlist");
      return;
    }

    setIsLoading(true);
    try {
      const newWatchlist: any = await createWatchlist(userId, newWatchlistName.trim());
      
      if (newWatchlist && newWatchlist._id) {
        // Add the stock to the newly created watchlist
        const result = await addStockToWatchlist(newWatchlist._id, symbol, company);
        
        if (result) {
          toast.success(`Created watchlist "${newWatchlistName.trim()}" and added ${symbol}`);
        } else {
          toast.success(`Created watchlist "${newWatchlistName.trim()}" but failed to add ${symbol}`);
        }
        
        setNewWatchlistName('');
        setIsCreatingNew(false);
        onWatchlistUpdate();
        onClose();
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
          <DialogTitle>Add to Watchlist</DialogTitle>
        </DialogHeader>
        
        {!isCreatingNew ? (
          <>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="watchlist" className="text-right">
                  Watchlist
                </Label>
                <Select value={selectedWatchlist} onValueChange={setSelectedWatchlist}>
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select a watchlist" />
                  </SelectTrigger>
                  <SelectContent>
                    {watchlists.map((watchlist) => (
                      <SelectItem 
                        key={watchlist._id} 
                        value={watchlist._id}
                        disabled={watchlist.stocks.length >= 10}
                      >
                        {watchlist.name} ({watchlist.stocks.length}/10)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              {watchlists.length === 0 && (
                <p className="text-sm text-gray-500 text-center">
                  You don't have any watchlists yet. Create one to get started.
                </p>
              )}
            </div>
            
            <DialogFooter className="flex flex-col gap-2">
              <Button 
                onClick={handleAddToWatchlist} 
                disabled={!selectedWatchlist || isLoading || watchlists.length === 0}
              >
                {isLoading ? "Adding..." : "Add to Watchlist"}
              </Button>
              
              <Button 
                variant="outline" 
                onClick={() => setIsCreatingNew(true)}
              >
                Create New Watchlist
              </Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">
                  Name
                </Label>
                <Input
                  id="name"
                  value={newWatchlistName}
                  onChange={(e) => setNewWatchlistName(e.target.value)}
                  className="col-span-3"
                  placeholder="e.g., Tech Stocks, Dividend Picks"
                />
              </div>
            </div>
            
            <DialogFooter className="flex flex-col gap-2">
              <Button 
                onClick={handleCreateWatchlist} 
                disabled={!newWatchlistName.trim() || isLoading}
              >
                {isLoading ? "Creating..." : "Create Watchlist"}
              </Button>
              
              <Button 
                variant="outline" 
                onClick={() => setIsCreatingNew(false)}
              >
                Back to Selection
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default WatchlistModal;