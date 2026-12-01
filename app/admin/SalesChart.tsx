"use client";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

export default function SalesChart({ data }: { data: any[] }) {
  if (data.length === 0) {
    return <div className="flex items-center justify-center h-full text-choco/40 text-sm">Pas assez de données pour afficher un graphique.</div>;
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data}>
        <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#3B2A1E' }} tickLine={false} axisLine={false} />
        <YAxis hide />
        <Tooltip 
          cursor={{ fill: 'rgba(59, 42, 30, 0.05)' }}
          contentStyle={{ backgroundColor: '#FBF8F1', border: '1px solid rgba(59, 42, 30, 0.1)', fontSize: '12px' }}
          formatter={(value: number) => [`${value} FCFA`, 'Ventes']}
        />
        <Bar dataKey="total" fill="#3B2A1E" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}