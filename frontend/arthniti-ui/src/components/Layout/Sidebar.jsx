import React from "react";
import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, Wallet, Receipt, BarChart2, LogOut, PieChart, Sun, Moon } from "lucide-react";
import { cn } from "../../lib/utils";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";

const Sidebar = () => {
    const location = useLocation();
    const { logout } = useAuth();
    const { theme, toggleTheme } = useTheme();

    const menuItems = [
        { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" },
        { icon: Receipt, label: "Transactions", path: "/transactions" },
        { icon: PieChart, label: "Budgets", path: "/budgets" },
        { icon: Wallet, label: "Accounts", path: "/accounts" },
    ];

    return (
        <aside className="fixed left-0 top-0 z-40 h-screen w-64 bg-white dark:bg-slate-800 border-r border-slate-100 dark:border-slate-700 transition-colors">
            <div className="flex h-full flex-col px-3 py-4">
                <div className="mb-10 flex items-center gap-3 px-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-600 text-white shadow-md">
                        <BarChart2 className="h-6 w-6" />
                    </div>
                    <span className="text-2xl font-bold text-slate-900 dark:text-white">ArthNiti</span>
                </div>

                <ul className="space-y-2 font-medium flex-1">
                    {menuItems.map((item) => {
                        const isActive = location.pathname === item.path;
                        const Icon = item.icon;
                        return (
                            <li key={item.path}>
                                <Link
                                    to={item.path}
                                    className={cn(
                                        "flex items-center rounded-xl px-4 py-3 group transition-all duration-200",
                                        isActive
                                            ? "bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400"
                                            : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white"
                                    )}
                                >
                                    <Icon
                                        className={cn(
                                            "mr-3 h-5 w-5 transition-colors",
                                            isActive ? "text-primary-600 dark:text-primary-400" : "text-slate-400 dark:text-slate-500 group-hover:text-slate-900 dark:group-hover:text-white"
                                        )}
                                    />
                                    {item.label}
                                    {isActive && (
                                        <div className="ml-auto h-2 w-2 rounded-full bg-primary-600 dark:bg-primary-400" />
                                    )}
                                </Link>
                            </li>
                        );
                    })}
                </ul>

                <div className="mt-auto border-t border-slate-100 dark:border-slate-700 pt-4 space-y-2">
                    {/* Theme Toggle */}
                    <button
                        onClick={toggleTheme}
                        className="flex w-full items-center rounded-xl px-4 py-3 text-slate-600 dark:text-slate-300 transition-all hover:bg-slate-50 dark:hover:bg-slate-700 group"
                    >
                        {theme === "dark" ? (
                            <Sun className="mr-3 h-5 w-5 text-amber-500 transition-colors" />
                        ) : (
                            <Moon className="mr-3 h-5 w-5 text-slate-400 group-hover:text-slate-900 transition-colors" />
                        )}
                        <span className="font-medium">{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>
                    </button>

                    {/* Logout */}
                    <button
                        onClick={logout}
                        className="flex w-full items-center rounded-xl px-4 py-3 text-slate-600 dark:text-slate-300 transition-all hover:bg-red-50 dark:hover:bg-red-900/30 hover:text-red-500 dark:hover:text-red-400 group"
                    >
                        <LogOut className="mr-3 h-5 w-5 text-slate-400 dark:text-slate-500 group-hover:text-red-500 dark:group-hover:text-red-400 transition-colors" />
                        <span className="font-medium">Logout</span>
                    </button>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
