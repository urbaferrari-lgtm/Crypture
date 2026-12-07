import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import AssetDetailModal from '../components/AssetDetailModal'
import Sidebar from './Sidebar'
import TopBar from './TopBar'

export default function MainLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="flex min-h-screen w-full bg-[#090e1c] text-slate-100">
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <div className="flex min-w-0 flex-1 flex-col border-l border-slate-800/40">
        <TopBar onOpenMobileMenu={() => setMobileOpen(true)} />

        <main className="w-full flex-1 px-5 py-5 lg:px-6">
          <Outlet />
        </main>
      </div>

      <AssetDetailModal />
    </div>
  )
}
