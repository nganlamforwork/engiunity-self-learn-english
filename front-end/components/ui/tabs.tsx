"use client"

import { cn } from "@/lib/utils"
import * as TabsPrimitive from "@radix-ui/react-tabs"
import { cva, type VariantProps } from "class-variance-authority"
import * as React from "react"

const TabsContext = React.createContext<{ size?: "xs" | "sm" | "md" | "lg" | "xl" }>({
  size: "sm",
})

const Tabs = TabsPrimitive.Root

const tabsListVariants = cva(
  "inline-flex items-center justify-center rounded-xl bg-muted p-1 text-muted-foreground transition-all",
  {
    variants: {
      size: {
        xs: "h-8 rounded-lg",
        sm: "h-10 rounded-xl",
        md: "h-12 rounded-2xl",
        lg: "h-14 rounded-3xl",
        xl: "h-16 rounded-[2rem]", // Using semi-standard relative value for extreme sizes
      },
    },
    defaultVariants: {
      size: "sm",
    },
  }
)

const TabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List> & VariantProps<typeof tabsListVariants>
>(({ className, size = "sm", children, ...props }, ref) => (
  <TabsContext.Provider value={{ size: size as any }}>
    <TabsPrimitive.List
      ref={ref}
      className={cn(tabsListVariants({ size, className }))}
      {...props}
    >
      {children}
    </TabsPrimitive.List>
  </TabsContext.Provider>
))
TabsList.displayName = TabsPrimitive.List.displayName

const tabsTriggerVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-bold ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm",
  {
    variants: {
      size: { 
        xs: "px-2 py-1 text-xs rounded-md",
        sm: "px-3 py-1.5 text-sm rounded-lg",
        md: "px-4 py-2 text-base rounded-xl",
        lg: "px-6 py-2.5 text-base rounded-2xl",
        xl: "px-8 py-3 text-lg rounded-3xl",
      },
    },
    defaultVariants: {
      size: "sm",
    },
  }
)

const TabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger> & 
  VariantProps<typeof tabsTriggerVariants> & {
    startIcon?: React.ReactNode
    endIcon?: React.ReactNode
  }
>(({ className, size: propSize, startIcon, endIcon, children, ...props }, ref) => {
  const { size: contextSize } = React.useContext(TabsContext)
  const size = propSize || contextSize

  return (
    <TabsPrimitive.Trigger
      ref={ref}
      className={cn(tabsTriggerVariants({ size, className }), "gap-2")}
      {...props}
    >
      {startIcon}
      {children}
      {endIcon}
    </TabsPrimitive.Trigger>
  )
})
TabsTrigger.displayName = TabsPrimitive.Trigger.displayName

const TabsContent = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    className={cn(
      "mt-4 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 animate-in fade-in-0 zoom-in-95 duration-200",
      className
    )}
    {...props}
  />
))
TabsContent.displayName = TabsPrimitive.Content.displayName

export { Tabs, TabsContent, TabsList, TabsTrigger }

