import { Link } from "react-router-dom";

export default function Sidebar() {
  return (
    <div className="w-64 bg-gray-900 text-white flex flex-col p-5">
      <h1 className="text-2xl font-bold mb-8">ArthNiti</h1>

      <nav className="flex flex-col gap-4 text-gray-300">
        <Link to="/dashboard" className="hover:text-white">
          Dashboard
        </Link>
        <Link to="/accounts" className="hover:text-white">
          Accounts
        </Link>
        <Link to="/transactions" className="hover:text-white">
          Transactions
        </Link>
        <Link to="/budgets" className="hover:text-white">
          Budgets
        </Link>
      </nav>
    </div>
  );
}
