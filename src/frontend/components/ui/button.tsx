import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "group/btn inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold cursor-pointer transition-all duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:transition-transform [&_svg]:duration-300 hover:[&_svg]:translate-x-0.5",
  {
    variants: {
      variant: {
        default:
          "btn-shine bg-primary text-primary-foreground shadow-[0_10px_30px_-12px] shadow-brand-purple/70 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-14px] hover:shadow-brand-purple/80",
        corporate:
          "btn-shine bg-gradient-to-br from-brand-ember via-brand-red to-[oklch(0.45_0.2_22)] text-white shadow-[0_12px_32px_-12px] shadow-brand-red/70 hover:-translate-y-0.5 hover:shadow-[0_20px_44px_-14px] hover:shadow-brand-red/80",
        hero: "btn-shine glass text-white hover:-translate-y-0.5 hover:bg-white/15",
        ink: "btn-shine bg-ink text-white shadow-[0_12px_30px_-14px] shadow-ink/60 hover:-translate-y-0.5 hover:bg-ink-2",
        destructive: "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90",
        outline:
          "border border-foreground/15 bg-background/60 text-foreground backdrop-blur hover:-translate-y-0.5 hover:border-foreground/40 hover:bg-background",
        secondary: "bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "rounded-none px-0 text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-11 px-6",
        sm: "h-9 px-4 text-xs",
        lg: "h-13 px-8 text-[15px]",
        icon: "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
