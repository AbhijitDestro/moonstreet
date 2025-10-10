'use server';

import { connectToDatabase } from '@/database/mongoose';
import { Watchlist } from '../../database/models/watchlist.model';
import { WatchlistCollectionModel } from '../../database/models/watchlistCollection.model';

// Get all watchlist collections for a user
export async function getUserWatchlists(userId: string) {
  if (!userId) return [];

  try {
    await connectToDatabase();
    const watchlists = await WatchlistCollectionModel.find({ userId }).sort({ createdAt: 1 }).lean();
    // Convert MongoDB objects to plain objects
    return watchlists.map(watchlist => ({
      ...watchlist,
      _id: watchlist._id.toString(),
      createdAt: watchlist.createdAt.toString(),
      updatedAt: watchlist.updatedAt.toString()
    }));
  } catch (err) {
    console.error('getUserWatchlists error:', err);
    return [];
  }
}

// Create a new watchlist collection
export async function createWatchlist(userId: string, name: string) {
  if (!userId || !name) return null;

  try {
    await connectToDatabase();
    const newWatchlist = await WatchlistCollectionModel.create({
      userId,
      name,
      stocks: []
    });
    // Convert to plain object
    const plainWatchlist: any = newWatchlist.toObject();
    return {
      ...plainWatchlist,
      _id: plainWatchlist._id.toString(),
      createdAt: plainWatchlist.createdAt.toString(),
      updatedAt: plainWatchlist.updatedAt.toString()
    };
  } catch (err) {
    console.error('createWatchlist error:', err);
    return null;
  }
}

// Rename a watchlist collection
export async function renameWatchlist(watchlistId: string, newName: string) {
  if (!watchlistId || !newName) return false;

  try {
    await connectToDatabase();
    const result = await WatchlistCollectionModel.findByIdAndUpdate(
      watchlistId,
      { name: newName, updatedAt: new Date() },
      { new: true }
    );
    return !!result;
  } catch (err) {
    console.error('renameWatchlist error:', err);
    return false;
  }
}

// Delete a watchlist collection
export async function deleteWatchlist(watchlistId: string) {
  if (!watchlistId) return false;

  try {
    await connectToDatabase();
    const result = await WatchlistCollectionModel.findByIdAndDelete(watchlistId);
    return !!result;
  } catch (err) {
    console.error('deleteWatchlist error:', err);
    return false;
  }
}

// Add a stock to a specific watchlist
export async function addStockToWatchlist(watchlistId: string, symbol: string, company: string) {
  if (!watchlistId || !symbol || !company) return false;

  try {
    await connectToDatabase();
    const watchlist = await WatchlistCollectionModel.findById(watchlistId);
    
    if (!watchlist) return false;
    
    // Check if stock already exists in this watchlist
    const stockExists = watchlist.stocks.some(stock => stock.symbol === symbol);
    if (stockExists) return true; // Already exists, no need to add
    
    // Check if watchlist has reached the limit of 10 stocks
    if (watchlist.stocks.length >= 10) return false;
    
    watchlist.stocks.push({
      symbol,
      company,
      addedAt: new Date()
    });
    
    watchlist.updatedAt = new Date();
    await watchlist.save();
    return true;
  } catch (err) {
    console.error('addStockToWatchlist error:', err);
    return false;
  }
}

// Remove a stock from a specific watchlist
export async function removeStockFromWatchlist(watchlistId: string, symbol: string) {
  if (!watchlistId || !symbol) return false;

  try {
    await connectToDatabase();
    const result = await WatchlistCollectionModel.findByIdAndUpdate(
      watchlistId,
      { 
        $pull: { stocks: { symbol } },
        updatedAt: new Date()
      },
      { new: true }
    );
    return !!result;
  } catch (err) {
    console.error('removeStockFromWatchlist error:', err);
    return false;
  }
}

// Get watchlist symbols by email (for backward compatibility)
export async function getWatchlistSymbolsByEmail(email: string): Promise<string[]> {
  if (!email) return [];

  try {
    const mongoose = await connectToDatabase();
    const db = mongoose.connection.db;
    if (!db) throw new Error('MongoDB connection not found');

    // Better Auth stores users in the "user" collection
    const user = await db.collection('user').findOne<{ _id?: unknown; id?: string; email?: string }>({ email });

    if (!user) return [];

    const userId = (user.id as string) || String(user._id || '');
    if (!userId) return [];

    const items = await Watchlist.find({ userId }, { symbol: 1 }).lean();
    return items.map((i) => String(i.symbol));
  } catch (err) {
    console.error('getWatchlistSymbolsByEmail error:', err);
    return [];
  }
}

// Get all watchlists for a user with stock counts
export async function getUserWatchlistsWithCounts(userId: string) {
  if (!userId) return [];

  try {
    await connectToDatabase();
    const watchlists = await WatchlistCollectionModel.find({ userId }).lean();
    
    return watchlists.map(watchlist => ({
      ...watchlist,
      _id: watchlist._id.toString(),
      createdAt: watchlist.createdAt.toString(),
      updatedAt: watchlist.updatedAt.toString(),
      stockCount: watchlist.stocks.length
    }));
  } catch (err) {
    console.error('getUserWatchlistsWithCounts error:', err);
    return [];
  }
}

// Check if a stock is in any of the user's watchlists
export async function isStockInAnyWatchlist(userId: string, symbol: string) {
  if (!userId || !symbol) return false;

  try {
    await connectToDatabase();
    const watchlist = await WatchlistCollectionModel.findOne(
      { userId, "stocks.symbol": symbol }
    );
    return !!watchlist;
  } catch (err) {
    console.error('isStockInAnyWatchlist error:', err);
    return false;
  }
}