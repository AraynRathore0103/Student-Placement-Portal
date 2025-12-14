"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { cn } from "@/lib/utils"
import { motion } from "framer-motion"

interface InfiniteScrollCardsProps {
  items: React.ReactNode[]
  direction?: "left" | "right"
  speed?: "slow" | "normal" | "fast"
  className?: string
  pauseOnHover?: boolean
}

export function InfiniteScrollCards({
  items,
  direction = "left",
  speed = "normal",
  className,
  pauseOnHover = true,
}: InfiniteScrollCardsProps) {
  const [duplicatedItems, setDuplicatedItems] = useState<React.ReactNode[]>([])
  const containerRef = useRef<HTMLDivElement>(null)
  const [isPaused, setIsPaused] = useState(false)
  const [containerWidth, setContainerWidth] = useState(0)

  useEffect(() => {
    // Duplicate items enough to ensure continuous scrolling
    setDuplicatedItems([...items, ...items, ...items])
  }, [items])

  useEffect(() => {
    if (containerRef.current) {
      setContainerWidth(containerRef.current.scrollWidth / 3)
    }

    const handleResize = () => {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.scrollWidth / 3)
      }
    }

    window.addEventListener("resize", handleResize)
    return () => {
      window.removeEventListener("resize", handleResize)
    }
  }, [duplicatedItems])

  const speedSettings = {
    slow: 40,
    normal: 25,
    fast: 15,
  }

  const duration = speedSettings[speed]

  return (
    <div
      className={cn("overflow-hidden w-full", className)}
      onMouseEnter={() => pauseOnHover && setIsPaused(true)}
      onMouseLeave={() => pauseOnHover && setIsPaused(false)}
      ref={containerRef}
    >
      <motion.div
        className="flex"
        initial={{ x: direction === "right" ? -containerWidth : 0 }}
        animate={{
          x: direction === "right" ? (isPaused ? "0%" : "0%") : isPaused ? "0%" : `-${containerWidth}px`,
        }}
        transition={{
          duration: duration,
          repeat: Number.POSITIVE_INFINITY,
          repeatType: "loop",
          ease: "linear",
          repeatDelay: 0,
        }}
        style={{
          paddingRight: `${16 * duplicatedItems.length}px`, // Add padding for gap
        }}
      >
        <div className="flex gap-4 items-stretch">
          {duplicatedItems.map((item, idx) => (
            <div key={idx} className="flex-shrink-0">
              {item}
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}

