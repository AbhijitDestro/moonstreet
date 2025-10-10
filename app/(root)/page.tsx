import Link from 'next/link';
import { Button } from '../components/ui/button';
import Image from 'next/image';
import { getCurrentUser } from '@/lib/actions/user.actions';
import { redirect } from 'next/navigation';

export default async function LandingPage() {
  // Check if user is authenticated on the server
  const user = await getCurrentUser();
  
  // If user is authenticated, redirect to dashboard
  if (user) {
    redirect('/dashboard');
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black text-white">
      {/* Navigation */}
      <nav className="container mx-auto px-4 py-6 flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <Image 
            src="/assets/icons/logo.svg" 
            alt="MoonStreet Logo" 
            width={150} 
            height={60} 
            className="h-12 w-auto"
          />
        </div>
        <div>
          <Link href="/sign-in">
            <Button className="px-6 py-2 bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-semibold rounded-lg transition-colors">
              Sign In
            </Button>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16 md:py-24 flex flex-col items-center text-center">
        <h1 className="text-4xl md:text-6xl font-bold mb-6">
          Track, Analyze, and Profit from Market Movements
        </h1>
        <p className="text-xl text-gray-300 mb-10 max-w-2xl">
          MoonStreet helps you stay ahead of the market with real-time alerts, personalized insights, 
          and powerful analytics for smarter investing decisions.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4">
          <Link href="/sign-in">
            <Button className="px-8 py-3 text-lg bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-semibold rounded-lg transition-colors">
              Sign In
            </Button>
          </Link>
          <Link href="/sign-up">
            <Button variant="outline" className="px-8 py-3 text-lg border-2 border-yellow-500 text-yellow-500 hover:bg-yellow-500 hover:text-gray-900 font-semibold rounded-lg transition-colors">
              Create Account
            </Button>
          </Link>
        </div>
      </div>

      {/* Features Section */}
      <div className="container mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">Powerful Features</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-gray-800 p-6 rounded-lg">
            <h3 className="text-xl font-semibold mb-3">Real-Time Alerts</h3>
            <p className="text-gray-300">
              Get instant notifications on price movements, volume spikes, and breaking news.
            </p>
          </div>
          <div className="bg-gray-800 p-6 rounded-lg">
            <h3 className="text-xl font-semibold mb-3">Personalized Insights</h3>
            <p className="text-gray-300">
              Tailored recommendations based on your portfolio and investment goals.
            </p>
          </div>
          <div className="bg-gray-800 p-6 rounded-lg">
            <h3 className="text-xl font-semibold mb-3">Advanced Analytics</h3>
            <p className="text-gray-300">
              Powerful tools to analyze market trends and make informed decisions.
            </p>
          </div>
        </div>
      </div>

      {/* Testimonial */}
      <div className="container mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">What Our Users Say</h2>
        <div className="max-w-3xl mx-auto text-center">
          <blockquote className="text-2xl italic mb-6">
            "MoonStreet turned my watchlist into a winning list. The alerts are spot-on, and I feel more confident making moves in the market."
          </blockquote>
          <cite className="text-lg font-semibold">- Ethan R., Retail Investor</cite>
        </div>
      </div>

      {/* Contact Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="bg-gray-800 rounded-lg p-8 max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-6">Get Started Today</h2>
          <p className="text-gray-300 text-center mb-8">
            Join thousands of investors who are already using MoonStreet to make smarter investment decisions.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/sign-up">
              <Button className="px-8 py-3 text-lg bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-semibold rounded-lg transition-colors">
                Create Free Account
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 border-t border-gray-800 py-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="mb-6 md:mb-0">
              <Image 
                src="/assets/icons/logo.svg" 
                alt="MoonStreet Logo" 
                width={150} 
                height={60} 
                className="h-8 w-auto"
              />
              <p className="mt-4 text-gray-400 max-w-xs">
                Empowering investors with real-time market insights and analytics.
              </p>
            </div>
            <div className="flex flex-col items-center md:items-end">
              <p className="text-gray-400">© 2023 MoonStreet. All rights reserved.</p>
              <div className="mt-4 flex space-x-6">
                <Link href="#" className="text-gray-400 hover:text-yellow-500 transition-colors">
                  Terms
                </Link>
                <Link href="#" className="text-gray-400 hover:text-yellow-500 transition-colors">
                  Privacy
                </Link>
                <Link href="#" className="text-gray-400 hover:text-yellow-500 transition-colors">
                  Contact
                </Link>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}