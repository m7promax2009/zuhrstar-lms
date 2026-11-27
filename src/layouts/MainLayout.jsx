import React from 'react'
import Aside from '../components/Aside'
import { Outlet } from 'react-router-dom'

const MainLayout = () => {
  return (
    <div className='flex min-h-screen bg-[#f1f9ff]'>
      <Aside />
      <main className='flex-1 min-w-0 overflow-auto'>
        <Outlet />
      </main>
    </div>
  )
}

export default MainLayout