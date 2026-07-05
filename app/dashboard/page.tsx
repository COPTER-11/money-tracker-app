import { createClient } from "@/utils/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { Plus, LogOut, Wallet, ArrowDownCircle, ArrowUpCircle, Trash2, Calendar, FileText } from "lucide-react"
import type { Transaction, TransactionType } from "@/types"

export default async function DashboardPage() {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect("/login")
  }

  // ดึงข้อมูลและทำ Explicit Mapping
  const { data: rawData, error } = await supabase
    .from("transactions")
    .select("*")
    .order("transaction_date", { ascending: false })
    .order("created_at", { ascending: false })

  let transactions: Transaction[] = []
  
  if (rawData) {
    // RULE: Explicit Data Mapping 
    // ป้องกัน Type รั่วไหลจาก Database สู่ฝั่ง Frontend
    transactions = rawData.map((item) => ({
      id: String(item.id),
      user_id: String(item.user_id),
      type: item.type as TransactionType,
      category: String(item.category),
      amount: Number(item.amount),
      slip_image_url: item.slip_image_url ? String(item.slip_image_url) : null,
      notes: item.notes ? String(item.notes) : null,
      transaction_date: String(item.transaction_date),
      created_at: String(item.created_at)
    }))
  }

  // คำนวณสรุปยอด
  const totalIncome = transactions
    .filter(t => t.type === 'INCOME')
    .reduce((sum, t) => sum + t.amount, 0)
    
  const totalExpense = transactions
    .filter(t => t.type === 'EXPENSE')
    .reduce((sum, t) => sum + t.amount, 0)
    
  const balance = totalIncome - totalExpense

  // Server Action ลบข้อมูลและเคลียร์ Storage ทิ้ง
  async function deleteTransaction(formData: FormData) {
    "use server"
    const id = formData.get("id") as string
    const slipUrl = formData.get("slipUrl") as string
    const supabaseClient = await createClient()

    if (slipUrl) {
      try {
        const urlParts = slipUrl.split("/storage/v1/object/public/transaction-slips/")
        if (urlParts.length === 2) {
          const fileName = urlParts[1]
          await supabaseClient.storage.from("transaction-slips").remove([fileName])
        }
      } catch (err: unknown) {
        console.error("Failed to delete slip image", err)
      }
    }

    await supabaseClient.from("transactions").delete().eq("id", id)
    redirect("/dashboard")
  }

  return (
    <div className="min-h-screen bg-slate-950 pb-12">
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-xl text-theme-gradient">
            <Wallet size={24} className="text-purple-500" />
            <span>Money Tracker</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-400 hidden sm:block">
              {user.email}
            </span>
            <form action="/api/auth/signout" method="POST">
              <button
                type="submit"
                className="p-2 text-slate-400 hover:text-pink-500 bg-slate-800 rounded-lg transition-colors cursor-pointer"
                title="ออกจากระบบ"
              >
                <LogOut size={18} />
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 pt-8 space-y-8">
        {/* Error Alert */}
        {error && (
          <div className="p-4 bg-pink-500/10 border border-pink-500/20 text-pink-400 rounded-xl">
            ไม่สามารถโหลดข้อมูลได้: {error.message}
          </div>
        )}

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col gap-2 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Wallet size={64} className="text-blue-500" />
            </div>
            <span className="text-sm font-medium text-slate-400">ยอดคงเหลือรวม</span>
            <span className={`text-3xl font-bold ${balance >= 0 ? 'text-white' : 'text-pink-500'}`}>
              ฿{balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
          
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col gap-2">
            <div className="flex items-center gap-2 text-emerald-400">
              <ArrowDownCircle size={18} />
              <span className="text-sm font-medium">รายรับรวม</span>
            </div>
            <span className="text-2xl font-bold text-white">
              ฿{totalIncome.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col gap-2">
            <div className="flex items-center gap-2 text-pink-500">
              <ArrowUpCircle size={18} />
              <span className="text-sm font-medium">รายจ่ายรวม</span>
            </div>
            <span className="text-2xl font-bold text-white">
              ฿{totalExpense.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
        </div>

        {/* Actions & List Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mt-8">
          <h2 className="text-xl font-bold text-white">ประวัติรายการ</h2>
          <Link
            href="/dashboard/transactions/new"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-theme-gradient text-white font-medium rounded-xl hover:opacity-90 transition-opacity shadow-lg shadow-purple-500/20"
          >
            <Plus size={18} />
            เพิ่มรายการใหม่
          </Link>
        </div>

        {/* Transactions List */}
        {transactions.length === 0 ? (
          <div className="text-center py-16 bg-slate-900 border border-slate-800 border-dashed rounded-3xl space-y-3">
            <div className="inline-block p-4 bg-slate-800 rounded-full mb-2">
              <FileText size={32} className="text-slate-500" />
            </div>
            <p className="text-slate-300 font-medium">ยังไม่มีรายการบันทึก</p>
            <p className="text-sm text-slate-500">คลิกปุ่มด้านบนเพื่อเริ่มบันทึกรายรับรายจ่ายของคุณ</p>
          </div>
        ) : (
          <div className="space-y-3">
            {transactions.map((tx) => (
              <div key={tx.id} className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between group hover:border-slate-700 transition-colors">
                
                <div className="flex items-center gap-4 flex-grow min-w-0">
                  <div className={`p-3 rounded-full shrink-0 ${tx.type === 'INCOME' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-pink-500/10 text-pink-500'}`}>
                    {tx.type === 'INCOME' ? <ArrowDownCircle size={24} /> : <ArrowUpCircle size={24} />}
                  </div>
                  
                  <div className="space-y-1 min-w-0 flex-grow">
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-slate-100 truncate">{tx.category}</h3>
                      {tx.type === 'EXPENSE' && tx.slip_image_url && (
                         <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 bg-purple-500/20 text-purple-400 rounded">มีสลิป</span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-slate-500">
                      <span className="flex items-center gap-1"><Calendar size={12} /> {new Date(tx.transaction_date).toLocaleDateString("th-TH")}</span>
                      {tx.notes && <span className="truncate max-w-[150px] sm:max-w-xs block">" {tx.notes} "</span>}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between w-full sm:w-auto gap-4 mt-2 sm:mt-0 pl-14 sm:pl-0">
                  <div className={`text-lg font-bold whitespace-nowrap ${tx.type === 'INCOME' ? 'text-emerald-400' : 'text-white'}`}>
                    {tx.type === 'INCOME' ? '+' : '-'}฿{tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {/* RULE: Font/Image Optimization - ใช้ next/image จัดการขนาดรูป */}
                    {tx.slip_image_url && (
                      <a href={tx.slip_image_url} target="_blank" rel="noreferrer" className="relative h-10 w-10 rounded overflow-hidden border border-slate-700 hover:border-purple-400 transition-colors shrink-0">
                         <Image src={tx.slip_image_url} alt="Slip" fill className="object-cover" sizes="40px" />
                      </a>
                    )}
                    <Link href={`/dashboard/transactions/${tx.id}`} className="px-3 py-1.5 text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors">
                      แก้ไข
                    </Link>
                    <form action={deleteTransaction}>
                      <input type="hidden" name="id" value={tx.id} />
                      <input type="hidden" name="slipUrl" value={tx.slip_image_url || ""} />
                      <button type="submit" className="p-1.5 text-slate-500 hover:text-pink-500 hover:bg-pink-500/10 rounded-lg transition-colors" title="ลบรายการ">
                        <Trash2 size={16} />
                      </button>
                    </form>
                  </div>
                </div>

              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}