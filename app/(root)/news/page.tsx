import React from 'react';
import TradingViewWidget from '../../components/TradingViewWidget';
import { TOP_STORIES_WIDGET_CONFIG, CRYPTO_TOP_STORIES_WIDGET_CONFIG } from '@/lib/constants';

const NewsPage = () => {
  const scriptUrl = `https://s3.tradingview.com/external-embedding/embed-widget-`;

  return (
    <div className="flex min-h-screen flex-col p-4 md:p-6 lg:p-8">
      
      {/* Stock Market News */}
      <section className="mb-12">
        <h2 className="text-2xl font-bold mb-6 text-yellow-500">Stock Market News</h2>
        
        <div className="h-full">
          <TradingViewWidget
            scriptUrl={`${scriptUrl}timeline.js`}
            config={TOP_STORIES_WIDGET_CONFIG}
            height={600}
          />
        </div>
      </section>
      
      {/* Cryptocurrency News */}
      <section>
        <h2 className="text-2xl font-bold mb-6 text-yellow-500">Cryptocurrency News</h2>
        
        <div className="h-full">
          <TradingViewWidget
            scriptUrl={`${scriptUrl}timeline.js`}
            config={CRYPTO_TOP_STORIES_WIDGET_CONFIG}
            height={600}
          />
        </div>
      </section>
    </div>
  );
};

export default NewsPage;