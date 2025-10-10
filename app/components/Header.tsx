"use client"

import Link from 'next/link'
import Image from 'next/image'
import React from 'react'
import NavItems from './NavItems'
import { UserDropDown } from './UserDropDown'
import SearchCommand from './SearchCommand'
import { Button } from './ui/button'
import { Search } from 'lucide-react'

const Header = () => {
  const handleSearchClick = () => {
    // Dispatch custom event to open search dialog
    window.dispatchEvent(new CustomEvent('open-search'));
  };

  return (
    <header className='sticky top-0 header'>
        <div className='container header-wrapper'>
           {/* Logo on the left */}
           <Link href="/dashboard" className="flex-shrink-0">
              <Image 
                src="/assets/icons/logo.svg" 
                alt="logo" 
                width={150} 
                height={60} 
                className='h-12 w-auto cursor-pointer'
              />
           </Link>
           
           {/* Navigation items in the middle */}
           <nav className='hidden md:flex'>
              <NavItems />
           </nav>
           
           {/* Search button and user details on the right */}
           <div className="flex items-center gap-4">
              <SearchCommand initialStocks={[]} />
              <Button 
                variant="ghost" 
                size="icon"
                onClick={handleSearchClick}
                className="text-gray-400 hover:text-yellow-500"
              >
                <Search className="h-5 w-5" />
              </Button>
              <UserDropDown />
           </div>
        </div>
    </header>
  )
}

export default Header