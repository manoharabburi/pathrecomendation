function Achievements({ items = [] }) {
  return (
    <div className="bg-white border rounded-lg shadow-sm p-4">
      <h3 className="text-sm font-medium text-gray-800 mb-3">Achievements</h3>
      <ul className="space-y-3">
        {items.map((a, idx) => (
          <li key={idx} className="flex items-start gap-3">
            <span className="mt-0.5">🏅</span>
            <div>
              <div className="text-sm font-medium text-gray-900">{a.title}</div>
              <div className="text-sm text-gray-600">{a.desc}</div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default Achievements


