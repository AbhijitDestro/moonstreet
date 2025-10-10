"use client";

import React, { useState, useEffect } from 'react';
import { getUserWatchlistsWithCounts, renameWatchlist, deleteWatchlist, removeStockFromWatchlist } from '@/lib/actions/watchlist.actions';
import { getCurrentUser } from '@/lib/actions/user.actions';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { toast } from "sonner";
import { Pencil, Trash2, Plus } from 'lucide-react';
import CreateWatchlistModal from '../../components/CreateWatchlistModal';

const WatchlistPage = () => {
  const [watchlists, setWatchlists] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [editingWatchlistId, setEditingWatchlistId] = useState<string | null>(null);
  const [editName, setEditName] = useState<string>('');
  const [userId, setUserId] = useState<string>('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);

  useEffect(() => {
    const fetchWatchlists = async () => {
      try {
        const user = await getCurrentUser();
        if (user?.id) {
          setUserId(user.id);
          const userWatchlists = await getUserWatchlistsWithCounts(user.id);
          setWatchlists(userWatchlists);
        }
      } catch (error) {
        console.error('Error fetching watchlists:', error);
        toast.error('Failed to load watchlists');
      } finally {
        setLoading(false);
      }
    };

    fetchWatchlists();
  }, []);

  const handleRenameWatchlist = async (watchlistId: string, newName: string) => {
    if (!newName.trim()) {
      toast.error('Watchlist name cannot be empty');
      return;
    }

    try {
      const result = await renameWatchlist(watchlistId, newName.trim());
      
      if (result) {
        toast.success('Watchlist renamed successfully');
        setWatchlists(prev => 
          prev.map(wl => 
            wl._id === watchlistId ? { ...wl, name: newName.trim() } : wl
          )
        );
        setEditingWatchlistId(null);
        setEditName('');
      } else {
        toast.error('Failed to rename watchlist');
      }
    } catch (error) {
      toast.error('Failed to rename watchlist');
    }
  };

  const handleDeleteWatchlist = async (watchlistId: string) => {
    try {
      const result = await deleteWatchlist(watchlistId);
      
      if (result) {
        toast.success('Watchlist deleted successfully');
        setWatchlists(prev => prev.filter(wl => wl._id !== watchlistId));
      } else {
        toast.error('Failed to delete watchlist');
      }
    } catch (error) {
      toast.error('Failed to delete watchlist');
    }
  };

  const handleRemoveStock = async (watchlistId: string, symbol: string) => {
    try {
      const result = await removeStockFromWatchlist(watchlistId, symbol);
      
      if (result) {
        toast.success('Stock removed from watchlist');
        // Refresh the watchlists
        const updatedWatchlists = await getUserWatchlistsWithCounts(userId);
        setWatchlists(updatedWatchlists);
      } else {
        toast.error('Failed to remove stock from watchlist');
      }
    } catch (error) {
      toast.error('Failed to remove stock from watchlist');
    }
  };

  const handleWatchlistCreated = async () => {
    // Refresh the watchlists
    if (userId) {
      const updatedWatchlists = await getUserWatchlistsWithCounts(userId);
      setWatchlists(updatedWatchlists);
    }
  };

  const startEditing = (watchlistId: string, currentName: string) => {
    setEditingWatchlistId(watchlistId);
    setEditName(currentName);
  };

  const cancelEditing = () => {
    setEditingWatchlistId(null);
    setEditName('');
  };

  if (loading) {
    return (
      <div className="min-h-screen p-8">
        <h1 className="text-3xl font-bold mb-8">My Watchlists</h1>
        <div className="bg-gray-800 rounded-lg p-6">
          <p className="text-gray-400">Loading your watchlists...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">My Watchlists</h1>
        <Button className="yellow-btn" onClick={() => setIsCreateModalOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          New Watchlist
        </Button>
      </div>
      
      {watchlists.length === 0 ? (
        <div className="bg-gray-800 rounded-lg p-6 text-center">
          <p className="text-gray-400">You don't have any watchlists yet.</p>
          <p className="text-gray-500 mt-2">Create your first watchlist to start tracking stocks.</p>
          <Button className="yellow-btn mt-4" onClick={() => setIsCreateModalOpen(true)}>
            Create Watchlist
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {watchlists.map((watchlist) => (
            <div key={watchlist._id} className="bg-gray-800 rounded-lg p-6">
              <div className="flex justify-between items-start mb-4">
                {editingWatchlistId === watchlist._id ? (
                  <div className="flex-1 mr-2">
                    <Input
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          handleRenameWatchlist(watchlist._id, editName);
                        } else if (e.key === 'Escape') {
                          cancelEditing();
                        }
                      }}
                      className="text-lg font-bold"
                      autoFocus
                    />
                  </div>
                ) : (
                  <h2 className="text-xl font-bold flex-1">{watchlist.name}</h2>
                )}
                
                <div className="flex gap-2">
                  {editingWatchlistId === watchlist._id ? (
                    <>
                      <Button 
                        size="sm" 
                        onClick={() => handleRenameWatchlist(watchlist._id, editName)}
                        className="yellow-btn"
                      >
                        Save
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={cancelEditing}
                      >
                        Cancel
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button 
                        size="sm" 
                        variant="ghost"
                        onClick={() => startEditing(watchlist._id, watchlist.name)}
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button 
                        size="sm" 
                        variant="ghost"
                        onClick={() => handleDeleteWatchlist(watchlist._id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </>
                  )}
                </div>
              </div>
              
              <div className="text-sm text-gray-400 mb-4">
                {watchlist.stockCount} stocks • Updated {new Date(watchlist.updatedAt).toLocaleDateString()}
              </div>
              
              {watchlist.stockCount > 0 ? (
                <div className="space-y-3 max-h-60 overflow-y-auto">
                  {watchlist.stocks.map((stock: any) => (
                    <div key={stock.symbol} className="flex justify-between items-center p-2 hover:bg-gray-700 rounded">
                      <div>
                        <div className="font-medium">{stock.symbol}</div>
                        <div className="text-sm text-gray-400">{stock.company}</div>
                      </div>
                      <Button 
                        size="sm" 
                        variant="ghost"
                        onClick={() => handleRemoveStock(watchlist._id, stock.symbol)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-4">No stocks in this watchlist</p>
              )}
            </div>
          ))}
        </div>
      )}
      
      <CreateWatchlistModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onWatchlistCreated={handleWatchlistCreated}
      />
    </div>
  );
};

export default WatchlistPage;