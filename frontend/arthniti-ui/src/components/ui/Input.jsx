import React from "react";
import { cn } from "../../lib/utils";

const Input = React.forwardRef(({ className, icon, ...props }, ref) => {
    return (
        <div className="relative">
            {icon && (
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500">
                    {icon}
                </div>
            )}
            <input
                ref={ref}
                className={cn(
                    "flex w-full rounded-xl border-2 border-slate-100 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 px-4 py-2.5 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-primary-500 focus:bg-white dark:focus:bg-slate-600 focus:outline-none focus:ring-4 focus:ring-primary-500/10 transition-all duration-200",
                    icon && "pl-10",
                    className
                )}
                {...props}
            />
        </div>
    );
});

Input.displayName = "Input";

export default Input;
