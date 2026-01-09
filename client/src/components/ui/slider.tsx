import * as React from "react"
import * as SliderPrimitive from "@radix-ui/react-slider"

import { cn } from "@/lib/utils"

interface SliderProps extends React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root> {
  colorVariant?: "red" | "yellow" | "lightgreen" | "green" | "grey" | "default";
}

const colorVariants = {
  default: {
    track: "bg-primary/20",
    range: "bg-primary",
    thumb: "border-primary/50"
  },
  grey: {
    track: "bg-slate-200",
    range: "bg-slate-400",
    thumb: "border-slate-400"
  },
  red: {
    track: "bg-red-100",
    range: "bg-red-500",
    thumb: "border-red-500"
  },
  yellow: {
    track: "bg-yellow-100",
    range: "bg-yellow-500",
    thumb: "border-yellow-500"
  },
  lightgreen: {
    track: "bg-emerald-100",
    range: "bg-emerald-400",
    thumb: "border-emerald-400"
  },
  green: {
    track: "bg-emerald-200",
    range: "bg-emerald-600",
    thumb: "border-emerald-600"
  }
};

const Slider = React.forwardRef<
  React.ElementRef<typeof SliderPrimitive.Root>,
  SliderProps
>(({ className, colorVariant = "default", ...props }, ref) => {
  const colors = colorVariants[colorVariant];
  
  return (
    <SliderPrimitive.Root
      ref={ref}
      className={cn(
        "relative flex w-full touch-none select-none items-center",
        className
      )}
      {...props}
    >
      <SliderPrimitive.Track className={cn("relative h-1.5 w-full grow overflow-hidden rounded-full", colors.track)}>
        <SliderPrimitive.Range className={cn("absolute h-full", colors.range)} />
      </SliderPrimitive.Track>
      <SliderPrimitive.Thumb className={cn("block h-4 w-4 rounded-full border bg-background shadow transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50", colors.thumb)} />
    </SliderPrimitive.Root>
  );
})
Slider.displayName = SliderPrimitive.Root.displayName

export { Slider }
