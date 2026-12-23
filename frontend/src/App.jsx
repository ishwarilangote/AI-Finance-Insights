import { useEffect, useMemo, useState } from "react";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Plus,
  Sparkles,
  Search,
  Trash2,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

const API_URL = "http://127.0.0.1:8000/api/transactions";

export default function App() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("expense");
  const [category, setCategory] = useState("Food");

  async function loadTransactions() {
    try {
      setError("");
      const res = await fetch(`${API_URL}/`);
      if (!res.ok) throw new Error("Failed to load transactions");
      const data = await res.json();
      setTransactions(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTransactions();
  }, []);

  const stats = useMemo(() => {
    const income = transactions
      .filter((t) => t.type === "income")
      .reduce((acc, t) => acc + t.amount, 0);
    const expenses = transactions
      .filter((t) => t.type === "expense")
      .reduce((acc, t) => acc + t.amount, 0);
    const balance = income - expenses;
    const savingsRate = income > 0 ? Math.max(0, Math.round((balance / income) * 100)) : 0;
    return { income, expenses, balance, savingsRate };
  }, [transactions]);

  const chartData = useMemo(() => {
    const map = new Map();
    for (const tx of transactions) {
      if (tx.type !== "expense") continue;
      map.set(tx.category, (map.get(tx.category) || 0) + tx.amount);
    }
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [transactions]);

  const filtered = transactions.filter(
    (t) =>
      t.title.toLowerCase().includes(query.toLowerCase()) ||
      t.category.toLowerCase().includes(query.toLowerCase())
  );

  async function handleAdd(e) {
    e.preventDefault();
    const numeric = parseFloat(amount);
    if (!title.trim() || Number.isNaN(numeric) || numeric <= 0) return;

    try {
      setError("");
      const res = await fetch(`${API_URL}/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          category: type === "income" ? "Income" : category,
          type,
          amount: numeric,
          date: new Date().toISOString().slice(0, 10),
        }),
      });
      if (!res.ok) throw new Error("Failed to save transaction");
      const created = await res.json();
      setTransactions((prev) => [created, ...prev]);
      setTitle("");
      setAmount("");
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    try {
      setError("");
      const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete transaction");
      setTransactions((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">AI Finance Insights</h1>
            <p className="text-sm text-slate-400">Connected to FastAPI + SQLite</p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-lg bg-indigo-500/15 border border-indigo-400/30 px-3 py-1.5 text-sm text-indigo-300">
            <Sparkles className="w-4 h-4" />
            Live API Sync
          </div>
        </header>

        {error && (
          <div className="rounded-lg bg-rose-500/15 border border-rose-500/40 px-4 py-2.5 text-sm text-rose-200">
            {error}
          </div>
        )}

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Net Balance" value={`$${stats.balance.toFixed(2)}`} icon={Wallet} />
          <StatCard label="Income" value={`$${stats.income.toFixed(2)}`} icon={TrendingUp} />
          <StatCard label="Expenses" value={`$${stats.expenses.toFixed(2)}`} icon={TrendingDown} />
          <StatCard label="Savings Rate" value={`${stats.savingsRate}%`} icon={PiggyBank} />
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={handleAdd}
            className="rounded-xl bg-slate-900 border border-slate-800 p-5 space-y-4"
          >
            <h2 className="font-semibold text-lg">Quick Entry</h2>
            <input
              className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-2 text-sm"
              placeholder="Description (e.g., Metro card)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                step="0.01"
                className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-2 text-sm"
                placeholder="Amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
              <select
                className="rounded-lg bg-slate-950 border border-slate-800 px-3 py-2 text-sm"
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </div>
            {type === "expense" && (
              <select
                className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-2 text-sm"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option>Food</option>
                <option>Dining</option>
                <option>Utilities</option>
                <option>Transport</option>
                <option>Shopping</option>
              </select>
            )}
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-sm font-medium"
            >
              <Plus className="w-4 h-4" />
              Add Transaction
            </button>
          </form>

          <div className="lg:col-span-2 rounded-xl bg-slate-900 border border-slate-800 p-5">
            <h2 className="font-semibold text-lg mb-4">Expenses by Category</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="name" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155" }} />
                  <Bar dataKey="value" fill="#6366f1" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        <section className="rounded-xl bg-slate-900 border border-slate-800 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-semibold text-lg">Recent Transactions</h2>
            <div className="relative w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                className="w-full rounded-lg bg-slate-950 border border-slate-800 pl-9 pr-3 py-1.5 text-sm"
                placeholder="Search title or category..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-2">Title</th>
                  <th className="py-2">Category</th>
                  <th className="py-2">Date</th>
                  <th className="py-2 text-right">Amount</th>
                  <th className="py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="py-4 text-center text-slate-400">
                      Loading transactions...
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-4 text-center text-slate-400">
                      No transactions yet. Add one on the left.
                    </td>
                  </tr>
                ) : (
                  filtered.map((tx) => (
                    <tr key={tx.id}>
                      <td className="py-2.5 font-medium">{tx.title}</td>
                      <td className="py-2.5 text-slate-300">{tx.category}</td>
                      <td className="py-2.5 text-slate-400">{tx.date}</td>
                      <td
                        className={`py-2.5 text-right font-semibold ${
                          tx.type === "income" ? "text-emerald-400" : "text-rose-400"
                        }`}
                      >
                        {tx.type === "income" ? "+" : "-"}${tx.amount.toFixed(2)}
                      </td>
                      <td className="py-2.5 text-right">
                        <button
                          onClick={() => handleDelete(tx.id)}
                          className="text-slate-400 hover:text-rose-400 p-1"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4 inline" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon: Icon }) {
  return (
    <div className="rounded-xl bg-slate-900 border border-slate-800 p-4 flex items-center justify-between">
      <div>
        <p className="text-xs uppercase tracking-wider text-slate-400">{label}</p>
        <p className="text-2xl font-bold mt-1">{value}</p>
      </div>
      <div className="rounded-lg bg-slate-800 p-2.5 text-indigo-400">
        <Icon className="w-5 h-5" />
      </div>
    </div>
  );
}


