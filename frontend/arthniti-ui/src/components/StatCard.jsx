export default function StatCard({ title, value, color }) {
  return (
    <div className={`p-5 rounded-lg shadow bg-white border-l-4 ${color}`}>
      <p className="text-gray-500 text-sm">{title}</p>
      <p className="text-2xl font-semibold mt-1">₹ {value}</p>
    </div>
  );
}
