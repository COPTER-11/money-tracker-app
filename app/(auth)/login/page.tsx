"use client"

import React, { useState, useEffect } from "react"
import { createClient } from "@/utils/supabase/client"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Mail, Lock, AlertTriangle, Loader2 } from "lucide-react"
import type { Session } from "@supabase/supabase-js"

export default function LoginPage() {
  const router = useRouter()
  const supabase = createClient()
  
  const [email, setEmail] = useState<string>("")
  const [password, setPassword] = useState<string>("")
  const [loading, setLoading] = useState<boolean>(false)
  const [checkingSession, setCheckingSession] = useState<boolean>(true)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  // RULE: Client Auth Handshake via getSession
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

  const handleEmailLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setErrorMsg(null)

    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error
      
      router.push("/dashboard")
      router.refresh()
    } catch (err: unknown) {
      // RULE: Strict Unknown Catch
      if (err instanceof Error) {
        setErrorMsg(err.message)
      } else {
        setErrorMsg("เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุ")
      }
      setLoading(false)
    }
  }

  const handleGoogleLogin = async () => {
    setErrorMsg(null)
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${window.location.origin}/auth/callback` },
      })
      if (error) throw error
    } catch (err: unknown) {
      if (err instanceof Error) setErrorMsg(err.message)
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
          <h2 className="text-3xl font-bold text-white">กลับมาบันทึกต่อ</h2>
          <p className="text-slate-400">เข้าสู่ระบบเพื่อดูสถานะการเงินของคุณ</p>
        </div>

        {errorMsg && (
          <div className="p-4 bg-pink-500/10 border border-pink-500/20 text-pink-400 rounded-xl flex gap-3 text-sm items-start">
            <AlertTriangle size={18} className="shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleEmailLogin} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300">อีเมล</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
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
                className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-600/50 text-white font-medium rounded-xl transition-colors flex items-center justify-center"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : "เข้าสู่ระบบ"}
          </button>
        </form>

        <div className="relative flex py-2 items-center">
          <div className="flex-grow border-t border-slate-800"></div>
          <span className="flex-shrink mx-4 text-sm text-slate-500">หรือ</span>
          <div className="flex-grow border-t border-slate-800"></div>
        </div>

        <button
          onClick={handleGoogleLogin}
          type="button"
          className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white font-medium rounded-xl transition-colors flex items-center justify-center gap-2"
        >
          เข้าสู่ระบบด้วย Google
        </button>

        <p className="text-center text-sm text-slate-400">
          ยังไม่มีบัญชี? <Link href="/register" className="text-purple-400 hover:text-purple-300">สมัครสมาชิก</Link>
        </p>
      </div>
    </div>
  )
}