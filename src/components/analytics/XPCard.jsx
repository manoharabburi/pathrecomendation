function XPCard({ xp = 0, streak = 0 }) {
  return (
    <div className="bg-white border rounded-lg shadow-sm p-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm text-gray-600">XP Points</div>
          <div className="text-2xl font-semibold text-gray-900">{xp}</div>
        </div>
        <div className="text-3xl">⚡</div>
      </div>
      <div className="mt-3 text-sm text-gray-600">Streak: <span className="font-medium text-gray-900">{streak}</span> days</div>
    </div>
  )
}

export default XPCard


