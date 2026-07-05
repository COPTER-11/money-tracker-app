import Link from "next/link"
import { Wallet, ChevronRight } from "lucide-react"

export default function LandingPage() {
  return (
    <main className="flex-grow flex flex-col items-center justify-center px-4 text-center">
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="inline-flex items-center justify-center p-4 bg-slate-900 rounded-2xl shadow-xl shadow-purple-500/10 border border-slate-800 mb-4">
          <Wallet className="text-blue-400" size={56} />
        </div>
        
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-theme-gradient pb-2">
          Money Tracker
        </h1>
        
        <p className="text-lg md:text-xl text-slate-400 max-w-xl mx-auto">
          เปลี่ยนเรื่องเงินให้เป็นเรื่องง่าย บันทึกรายรับ-รายจ่าย คุมงบประมาณ และแนบสลิปหลักฐานได้ในที่เดียว
        </p>
        
        <div className="pt-8 flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Link
            href="/login"
            className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 bg-theme-gradient text-white font-semibold rounded-xl transition-transform hover:scale-105 active:scale-95 shadow-lg shadow-purple-500/25"
          >
            เข้าสู่ระบบเลย
            <ChevronRight size={20} className="ml-1" />
          </Link>
          <Link
            href="/register"
            className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 bg-slate-900 hover:bg-slate-800 text-slate-300 font-medium rounded-xl border border-slate-700 transition-colors"
          >
            สร้างบัญชีใหม่
          </Link>
        </div>
      </div>
    </main>
  )
}