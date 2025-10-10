import React from 'react';
import TradingViewWidget from '../../components/TradingViewWidget';
import {
  MARKET_OVERVIEW_WIDGET_CONFIG,
  CRYPTO_MARKET_OVERVIEW_WIDGET_CONFIG,
  MARKET_DATA_WIDGET_CONFIG,
  CRYPTO_MARKET_DATA_WIDGET_CONFIG
} from '@/lib/constants';

const MarketsPage = () => {
  const scriptUrl = `https://s3.tradingview.com/external-embedding/embed-widget-`;

  return (
    <div className="flex min-h-screen flex-col p-4 md:p-6 lg:p-8">
      
      {/* Stocks Section */}
      <section className="mb-12">
        <h2 className="text-2xl font-bold mb-6 text-yellow-500">Stocks</h2>
        
        <div className="grid grid-cols-1 gap-8 mb-8">
          <div className="h-full">
            <TradingViewWidget
              title="Stock Market Overview"
              scriptUrl={`${scriptUrl}market-overview.js`}
              config={MARKET_OVERVIEW_WIDGET_CONFIG}
              className="custom-chart"
              height={600}
            />
          </div>
        </div>
        
        <div className="h-full">
          <TradingViewWidget
            title="Top Stocks"
            scriptUrl={`${scriptUrl}market-quotes.js`}
            config={MARKET_DATA_WIDGET_CONFIG}
            height={600}
          />
        </div>
      </section>
      
      {/* Crypto Section */}
      <section>
        <h2 className="text-2xl font-bold mb-6 text-yellow-500">Cryptocurrencies</h2>
        
        <div className="grid grid-cols-1 gap-8 mb-8">
          <div className="h-full">
            <TradingViewWidget
              title="Crypto Market Overview"
              scriptUrl={`${scriptUrl}market-overview.js`}
              config={CRYPTO_MARKET_OVERVIEW_WIDGET_CONFIG}
              className="custom-chart"
              height={600}
            />
          </div>
        </div>
        
        <div className="h-full">
          <TradingViewWidget
            title="Top Cryptocurrencies"
            scriptUrl={`${scriptUrl}market-quotes.js`}
            config={CRYPTO_MARKET_DATA_WIDGET_CONFIG}
            height={600}
          />
        </div>
      </section>
    </div>
  );
};

export default MarketsPage;