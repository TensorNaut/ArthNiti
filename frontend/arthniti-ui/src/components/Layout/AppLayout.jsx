import React from "react";
import Sidebar from "./Sidebar";

const AppLayout = ({ children }) => {
    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors">
            <Sidebar />
            <div className="p-4 sm:ml-64">
                <main className="mx-auto max-w-7xl p-4 md:p-6 lg:p-8">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default AppLayout;
