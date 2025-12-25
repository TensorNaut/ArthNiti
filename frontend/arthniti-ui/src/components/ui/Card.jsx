import React from "react";
import { cn } from "../../lib/utils";

const Card = React.forwardRef(({ className, glass = false, ...props }, ref) => {
    return (
        <div
            ref={ref}
            className={cn(
                "rounded-2xl transition-all duration-300",
                glass
                    ? "glass dark:bg-slate-800/70 dark:border-slate-700/50"
                    : "bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 shadow-xl shadow-slate-200/50 dark:shadow-slate-900/50 hover:shadow-2xl",
                className
            )}
            {...props}
        />
    );
});

Card.displayName = "Card";

export default Card;
