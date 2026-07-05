"use client"

import React, { useState, useEffect } from "react"
import { createClient } from "@/utils/supabase/client"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Save, Upload, AlertTriangle, Loader2, ArrowUpCircle, ArrowDownCircle } from "lucide-react"
import type { TransactionType } from "@/types"

export default function NewTransactionPage() {
  const router = useRouter()
  const supabase = createClient()

  // State Management with Strict Types
  const [type, setType] = useState<TransactionType>("EXPENSE")
  const [category, setCategory] = useState<string>("")
  const [amount, setAmount] = useState<string>("")
  const [transactionDate, setTransactionDate] = useState<string>(new Date().toISOString().split("T")[0])
  const [notes, setNotes] = useState<string>("")
  const [imageFile, setImageFile] = useState<File | null>(null)

  const [loading, setLoading] = useState<boolean>(false)
  const [verifyingSession, setVerifyingSession] = useState<boolean>(true)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [userId, setUserId] = useState<string | null>(null)

  // RULE: Client Auth Handshake
  useEffect(() => {
    async function verifySession() {
      try {
        const { data: { session }, error } = await supabase.auth.getSession()
        if (error) throw error
        
        if (!session) {
          router.replace("/login")
        } else {
          setUserId(session.user.id)
          setVerifyingSession(false)
        }
      } catch (err: unknown) {
        if (err instanceof Error) console.error(err.message)
        router.replace("/login")
      }
    }
    verifySession()
  }, [router, supabase.auth])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setImageFile(e.target.files[0])
    }
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setErrorMsg(null)

    try {
      if (!userId) throw new Error("ไม่พบข้อมูลผู้ใช้งาน กรุณาเข้าสู่ระบบใหม่")

      const numAmount = parseFloat(amount)
      if (isNaN(numAmount) || numAmount <= 0) {
        throw new Error("จำนวนเงินต้องมากกว่า 0")
      }

      let uploadedSlipUrl: string | null = null

      if (imageFile) {
        const fileExt = imageFile.name.split(".").pop()
        const fileName = `${userId}-${Date.now()}.${fileExt}`

        const { error: uploadError } = await supabase.storage
          .from("transaction-slips")
          .upload(fileName, imageFile, { cacheControl: "3600", upsert: false })

        if (uploadError) throw uploadError

        const { data: { publicUrl } } = supabase.storage
          .from("transaction-slips")
          .getPublicUrl(fileName)

        uploadedSlipUrl = publicUrl
      }

      const { error: insertError } = await supabase.from("transactions").insert({
        user_id: userId,
        type,
        category,
        amount: numAmount,
        transaction_date: transactionDate,
        notes: notes.trim() === "" ? null : notes,
        slip_image_url: uploadedSlipUrl,
      })

      if (insertError) throw insertError

      router.push("/dashboard")
      router.refresh()
    } catch (err: unknown) {
      // RULE: Strict Unknown Catch
      if (err instanceof Error) {
        setErrorMsg(err.message)
      } else {
        setErrorMsg("เกิดข้อผิดพลาดในการบันทึกข้อมูล")
      }
      setLoading(false)
    }
  }

  if (verifyingSession) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <Loader2 className="animate-spin text-purple-500" size={40} />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-8 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors group">
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          กลับหน้าหลัก
        </Link>

        <div className="p-6 sm:p-8 bg-slate-900 border border-slate-800 rounded-3xl shadow-xl space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-white">บันทึกรายการใหม่</h1>
            <p className="text-slate-400 text-sm">เพิ่มรายรับหรือรายจ่ายพร้อมแนบสลิป</p>
          </div>

          {errorMsg && (
            <div className="p-4 bg-pink-500/10 border border-pink-500/20 text-pink-400 rounded-xl flex items-start gap-3 text-sm">
              <AlertTriangle size={18} className="shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Type Selector */}
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setType("EXPENSE")}
                className={`py-3 px-4 rounded-xl flex items-center justify-center gap-2 font-semibold transition-all border ${
                  type === "EXPENSE" ? "bg-pink-500/10 border-pink-500 text-pink-500" : "bg-slate-950 border-slate-800 text-slate-400 hover:bg-slate-800"
                }`}
              >
                <ArrowUpCircle size={18} /> รายจ่าย
              </button>
              <button
                type="button"
                onClick={() => setType("INCOME")}
                className={`py-3 px-4 rounded-xl flex items-center justify-center gap-2 font-semibold transition-all border ${
                  type === "INCOME" ? "bg-emerald-500/10 border-emerald-500 text-emerald-400" : "bg-slate-950 border-slate-800 text-slate-400 hover:bg-slate-800"
                }`}
              >
                <ArrowDownCircle size={18} /> รายรับ
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">หมวดหมู่</label>
                <input
                  type="text"
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-purple-500 transition-colors"
                  placeholder={type === "EXPENSE" ? "เช่น อาหาร, เดินทาง, ช้อปปิ้ง" : "เช่น เงินเดือน, โบนัส, ค้าขาย"}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">จำนวนเงิน (บาท)</label>
                <input
                  type="number"
                  required
                  step="0.01"
                  min="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-purple-500 transition-colors"
                  placeholder="0.00"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">วันที่ทำรายการ</label>
              <input
                type="date"
                required
                value={transactionDate}
                onChange={(e) => setTransactionDate(e.target.value)}
                className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-purple-500 transition-colors"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">แนบสลิป (ไม่บังคับ)</label>
              <div className="border border-slate-800 bg-slate-950 rounded-xl p-4 flex flex-col items-center justify-center text-center gap-2 border-dashed">
                <Upload size={24} className="text-slate-500" />
                <span className="text-sm text-slate-400">เลือกไฟล์รูปภาพหลักฐานการโอนเงิน</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-slate-800 file:text-slate-300 hover:file:bg-slate-700 cursor-pointer"
                />
                {imageFile && <span className="text-sm text-purple-400 mt-2">เตรียมอัปโหลด: {imageFile.name}</span>}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">บันทึกช่วยจำ (ไม่บังคับ)</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-purple-500 transition-colors resize-none"
                placeholder="รายละเอียดเพิ่มเติม..."
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-theme-gradient hover:opacity-90 disabled:opacity-50 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-purple-500/20"
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
              {loading ? "กำลังบันทึก..." : "บันทึกรายการ"}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}