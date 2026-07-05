"use client"

import React, { useState, useEffect } from "react"
import { createClient } from "@/utils/supabase/client"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { UserPlus, Mail, Lock, AlertTriangle, CheckCircle, Loader2 } from "lucide-react"

export default function RegisterPage() {
  const router = useRouter()
  const supabase = createClient()
  
  const [fullName, setFullName] = useState<string>("")
  const [email, setEmail] = useState<string>("")
  const [password, setPassword] = useState<string>("")
  
  const [loading, setLoading] = useState<boolean>(false)
  const [checkingSession, setCheckingSession] = useState<boolean>(true)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [success, setSuccess] = useState<boolean>(false)

  // RULE: Client Auth Handshake
  useEffect(() => {
    async function verifySession() {
      try {
        const { data: { session }, error } = await supabase.auth.getSession()
        if (error) throw error
        
        if (session) {
          router.replace("/dashboard")
        } else {
          setCheckingSession(false)
        }
      } catch (err: unknown) {
        console.error("Session verification failed", err)
        setCheckingSession(false)
      }
    }
    verifySession()
  }, [router, supabase.auth])

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setErrorMsg(null)
    setSuccess(false)

    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
        },
      })

      if (error) throw error
      
      setSuccess(true)
      setEmail("")
      setPassword("")
      setFullName("")
    } catch (err: unknown) {
      // RULE: Strict Unknown Catch
      if (err instanceof Error) {
        setErrorMsg(err.message)
      } else {
        setErrorMsg("เกิดข้อผิดพลาดในการสมัครสมาชิก")
      }
    } finally {
      setLoading(false)
    }
  }

  if (checkingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin text-purple-500" size={40} />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md p-8 bg-slate-900/50 backdrop-blur border border-slate-800 rounded-3xl shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold text-white">เริ่มต้นใช้งาน</h2>
          <p className="text-slate-400">สร้างบัญชีเพื่อจัดการการเงินของคุณ</p>
        </div>

        {errorMsg && (
          <div className="p-4 bg-pink-500/10 border border-pink-500/20 text-pink-400 rounded-xl flex gap-3 text-sm items-start">
            <AlertTriangle size={18} className="shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {success && (
          <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl flex gap-3 text-sm items-start">
            <CheckCircle size={18} className="shrink-0 mt-0.5" />
            <span>สมัครสมาชิกสำเร็จ! โปรดยืนยันอีเมลของคุณก่อนเข้าสู่ระบบ</span>
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300">ชื่อ-นามสกุล</label>
            <div className="relative">
              <UserPlus className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-purple-500 transition-colors"
                placeholder="สมชาย ใจดี"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300">อีเมล</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-purple-500 transition-colors"
                placeholder="email@example.com"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300">รหัสผ่าน</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-purple-500 transition-colors"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-theme-gradient hover:opacity-90 disabled:opacity-50 text-white font-medium rounded-xl transition-all flex items-center justify-center"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : "ลงทะเบียน"}
          </button>
        </form>

        <p className="text-center text-sm text-slate-400">
          มีบัญชีอยู่แล้ว? <Link href="/login" className="text-blue-400 hover:text-blue-300">เข้าสู่ระบบ</Link>
        </p>
      </div>
    </div>
  )
}