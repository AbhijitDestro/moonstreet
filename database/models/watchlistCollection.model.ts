import { Schema, model, models, type Document, type Model } from 'mongoose';

export interface WatchlistCollection extends Document {
  userId: string;
  name: string;
  stocks: Array<{
    symbol: string;
    company: string;
    addedAt: Date;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const WatchlistCollectionSchema = new Schema<WatchlistCollection>(
  {
    userId: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true },
    stocks: [
      {
        symbol: { type: String, required: true, uppercase: true, trim: true },
        company: { type: String, required: true, trim: true },
        addedAt: { type: Date, default: Date.now },
      }
    ],
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Index for userId and name to ensure unique watchlist names per user
WatchlistCollectionSchema.index({ userId: 1, name: 1 }, { unique: true });

// Index for faster stock lookups
WatchlistCollectionSchema.index({ "stocks.symbol": 1 });

// Add validation to limit stocks to 10 per watchlist
WatchlistCollectionSchema.pre('save', function(next) {
  if (this.stocks.length > 10) {
    return next(new Error('Watchlist cannot contain more than 10 stocks'));
  }
  next();
});

export const WatchlistCollectionModel: Model<WatchlistCollection> =
  (models?.WatchlistCollection as Model<WatchlistCollection>) || 
  model<WatchlistCollection>('WatchlistCollection', WatchlistCollectionSchema);