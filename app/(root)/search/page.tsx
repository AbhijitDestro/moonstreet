'use client';

import { useState, useEffect } from 'react';
import SearchCommand from '@/app/components/SearchCommand';
import { searchStocks } from '@/lib/actions/finnhub.actions';

export default function SearchPage() {
  const [initialStocks, setInitialStocks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInitialStocks = async () => {
      try {
        const stocks = await searchStocks();
        setInitialStocks(stocks);
      } catch (error) {
        console.error('Failed to fetch initial stocks:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchInitialStocks();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[200px]">
        <div className="text-gray-400">Loading stocks...</div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-8">
      <h1 className="text-2xl font-bold mb-6">Search Stocks</h1>
      <div className="bg-gray-800 rounded-lg p-6">
        <SearchCommand 
          renderAs="text" 
          label="Search for stocks..." 
          initialStocks={initialStocks} 
        />
      </div>
      <div className="mt-8 text-gray-500 text-sm">
        <p>Press Ctrl+K (or Cmd+K on Mac) to open the search anywhere on the site</p>
      </div>
    </div>
  );
}