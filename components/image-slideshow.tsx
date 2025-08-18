"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight, Heart, Camera } from "lucide-react"
import Image from "next/image"
import type { CoupleImage } from "@/lib/images"

interface ImageSlideshowProps {
  images: CoupleImage[]
  coupleName?: string
  autoPlay?: boolean
  autoPlayInterval?: number
}

export default function ImageSlideshow({
  images,
  coupleName,
  autoPlay = true,
  autoPlayInterval = 5000,
}: ImageSlideshowProps) {
  const [currentIndex, setCurrentIndex] = useState(0)

  useEffect(() => {
    if (!autoPlay || images.length <= 1) return

    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex === images.length - 1 ? 0 : prevIndex + 1))
    }, autoPlayInterval)

    return () => clearInterval(interval)
  }, [autoPlay, autoPlayInterval, images.length])

  const goToPrevious = () => {
    setCurrentIndex(currentIndex === 0 ? images.length - 1 : currentIndex - 1)
  }

  const goToNext = () => {
    setCurrentIndex(currentIndex === images.length - 1 ? 0 : currentIndex + 1)
  }

  const goToSlide = (index: number) => {
    setCurrentIndex(index)
  }

  if (images.length === 0) {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardContent className="flex flex-col items-center justify-center py-16">
          <div className="bg-muted/50 p-6 rounded-full mb-4">
            <Camera className="h-12 w-12 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-serif font-semibold mb-2">No Photos Yet</h3>
          <p className="text-muted-foreground text-center">
            {coupleName ? `Photos of ${coupleName} will appear here` : "Photos will appear here when uploaded"}
          </p>
        </CardContent>
      </Card>
    )
  }

  const currentImage = images[currentIndex]

  return (
    <Card className="w-full max-w-2xl mx-auto overflow-hidden">
      <CardContent className="p-0">
        <div className="relative">
          {/* Main Image */}
          <div className="relative aspect-[4/3] bg-muted">
            <Image
              src={currentImage.image_url || "/placeholder.svg"}
              alt={currentImage.caption || `Photo ${currentIndex + 1}`}
              fill
              className="object-cover"
              priority={currentIndex === 0}
            />

            {/* Navigation Arrows */}
            {images.length > 1 && (
              <>
                <Button
                  variant="secondary"
                  size="icon"
                  className="absolute left-4 top-1/2 -translate-y-1/2 bg-background/80 hover:bg-background/90"
                  onClick={goToPrevious}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="secondary"
                  size="icon"
                  className="absolute right-4 top-1/2 -translate-y-1/2 bg-background/80 hover:bg-background/90"
                  onClick={goToNext}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </>
            )}

            {/* Image Counter */}
            {images.length > 1 && (
              <div className="absolute top-4 right-4 bg-background/80 px-3 py-1 rounded-full text-sm">
                {currentIndex + 1} / {images.length}
              </div>
            )}
          </div>

          {/* Caption */}
          {currentImage.caption && (
            <div className="p-4 bg-card">
              <p className="text-center text-muted-foreground italic">{currentImage.caption}</p>
            </div>
          )}

          {/* Couple Name Header */}
          {coupleName && (
            <div className="absolute top-4 left-4 bg-background/80 px-4 py-2 rounded-full">
              <div className="flex items-center gap-2">
                <Heart className="h-4 w-4 text-primary" />
                <span className="font-serif font-medium">{coupleName}</span>
              </div>
            </div>
          )}
        </div>

        {/* Dot Indicators */}
        {images.length > 1 && (
          <div className="flex justify-center gap-2 p-4 bg-card">
            {images.map((_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                className={`w-2 h-2 rounded-full transition-colors ${
                  index === currentIndex ? "bg-primary" : "bg-muted-foreground/30 hover:bg-muted-foreground/50"
                }`}
              />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
