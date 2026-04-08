import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

function QuizPerformanceChart({ data = [] }) {
  return (
    <div className="bg-white border rounded-lg shadow-sm p-4">
      <h3 className="text-sm font-medium text-gray-800 mb-3">Quiz Performance</h3>
      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="module" tickLine={false} axisLine={false} />
            <YAxis domain={[0, 100]} tickLine={false} axisLine={false} />
            <Tooltip cursor={{ fill: 'rgba(99,102,241,0.08)' }} />
            <Bar dataKey="score" fill="#22c55e" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export default QuizPerformanceChart


