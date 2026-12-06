import { motion } from 'framer-motion';
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useApi } from '../../hooks/useApi';
import { dateTime } from '../../utils/format';

const COLORS = ['#80634D', '#A5AA91', '#49382E', '#E9DED0', '#C4A484'];
const labels = { totalProducts: 'Total products', activeProducts: 'Active products', soldOutProducts: 'Sold out', lowStockProducts: 'Low stock', totalInquiries: 'Order inquiries', newInquiries: 'New inquiries', confirmedOrders: 'Confirmed orders' };
const Box = ({ title, children, empty }) => <div className="card p-5"><h2 className="mb-4 text-lg">{title}</h2>{empty ? <p className="py-10 text-center text-sm text-espresso/50">No data yet</p> : <div className="h-60">{children}</div>}</div>;

export default function Dashboard() {
  const { data, loading, error } = useApi('/admin/dashboard');
  if (loading) return <p className="text-sm">Loading…</p>;
  if (error) return <p className="text-red-700">{error}</p>;
  return (
    <div className="space-y-8"><h1 className="text-3xl">Dashboard</h1>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{Object.entries(data.cards).map(([k, v], i) => <motion.div key={k} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="card p-5"><p className="text-sm text-espresso/60">{labels[k]}</p><p className="mt-1 font-serif text-3xl">{v}</p></motion.div>)}</div>
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2"><Box title="Inquiries, last 30 days" empty={!data.inquiryTrend.length}><ResponsiveContainer><LineChart data={data.inquiryTrend}><CartesianGrid strokeDasharray="3 3" stroke="#E9DED0" /><XAxis dataKey="date" tick={{ fontSize: 11 }} /><YAxis allowDecimals={false} tick={{ fontSize: 11 }} /><Tooltip /><Line dataKey="inquiries" stroke="#80634D" strokeWidth={2} dot={false} /></LineChart></ResponsiveContainer></Box></div>
        <Box title="Products by category" empty={!data.categoryDistribution.length}><ResponsiveContainer><PieChart><Pie data={data.categoryDistribution} dataKey="value" nameKey="name" innerRadius={45} outerRadius={80}>{data.categoryDistribution.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></Box>
      </div>
      <Box title="Top products (confirmed orders)" empty={!data.productPerformance.length}><ResponsiveContainer><BarChart data={data.productPerformance} layout="vertical"><XAxis type="number" allowDecimals={false} /><YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 11 }} /><Tooltip /><Bar dataKey="sold" fill="#80634D" radius={4} /></BarChart></ResponsiveContainer></Box>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="card p-5"><h2 className="mb-3 text-lg">Recent inquiries</h2>{data.recentInquiries.length ? data.recentInquiries.map((r) => <p key={r._id} className="flex justify-between border-b border-espresso/5 py-2 text-sm"><span>{r.reference} · {r.customerName}</span><span className="capitalize text-espresso/60">{r.status}</span></p>) : <p className="text-sm text-espresso/50">None yet</p>}</div>
        <div className="card p-5"><h2 className="mb-3 text-lg">Recent stock activity</h2>{data.recentActivity.length ? data.recentActivity.map((a) => <p key={a._id} className="flex justify-between gap-3 border-b border-espresso/5 py-2 text-sm"><span className="truncate">{a.label}</span><span className="shrink-0 text-espresso/60">{a.change > 0 ? '+' : ''}{a.change} · {dateTime(a.createdAt)}</span></p>) : <p className="text-sm text-espresso/50">None yet</p>}</div>
      </div>
    </div>
  );
}
