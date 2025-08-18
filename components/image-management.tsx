"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { ImageIcon, Trash2, Edit, MoveUp, MoveDown, Save, X } from "lucide-react"
import Image from "next/image"
import { toast } from "@/hooks/use-toast"
import type { CoupleImage } from "@/lib/images"
import ImageUpload from "@/components/image-upload"

interface ImageManagementProps {
  coupleId: string
  coupleName: string
}

export default function ImageManagement({ coupleId, coupleName }: ImageManagementProps) {
  const [images, setImages] = useState<CoupleImage[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [editingCaption, setEditingCaption] = useState<string | null>(null)
  const [editCaptionValue, setEditCaptionValue] = useState("")

  useEffect(() => {
    loadImages()
  }, [coupleId])

  const loadImages = async () => {
    try {
      // In a real implementation, this would fetch from your API
      // const imagesData = await getCoupleImages(coupleId)

      // For demo purposes, using sample data
      const sampleImages: CoupleImage[] = [
        {
          id: "1",
          couple_id: coupleId,
          image_url: "/expecting-couple-photo-1.png",
          caption: "Our first ultrasound appointment - so exciting!",
          display_order: 1,
          is_active: true,
          created_at: new Date().toISOString(),
        },
        {
          id: "2",
          couple_id: coupleId,
          image_url: "/expecting-couple-photo-2.png",
          caption: "Baby shower preparations",
          display_order: 2,
          is_active: true,
          created_at: new Date().toISOString(),
        },
      ]

      setImages(sampleImages)
    } catch (error) {
      console.error("Error loading images:", error)
      toast({
        title: "Error",
        description: "Failed to load images",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteImage = async (imageId: string) => {
    try {
      // await deleteImage(imageId)
      setImages((prev) => prev.filter((img) => img.id !== imageId))
      toast({
        title: "Image Deleted",
        description: "Image has been removed from the slideshow",
      })
    } catch (error) {
      console.error("Error deleting image:", error)
      toast({
        title: "Error",
        description: "Failed to delete image",
        variant: "destructive",
      })
    }
  }

  const handleMoveImage = async (imageId: string, direction: "up" | "down") => {
    const currentIndex = images.findIndex((img) => img.id === imageId)
    if (currentIndex === -1) return

    const newIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1
    if (newIndex < 0 || newIndex >= images.length) return

    try {
      // In a real implementation, you would update the display_order in the database
      const newImages = [...images]
      const temp = newImages[currentIndex]
      newImages[currentIndex] = newImages[newIndex]
      newImages[newIndex] = temp

      // Update display orders
      newImages[currentIndex].display_order = currentIndex + 1
      newImages[newIndex].display_order = newIndex + 1

      setImages(newImages)

      toast({
        title: "Order Updated",
        description: "Image order has been updated",
      })
    } catch (error) {
      console.error("Error moving image:", error)
      toast({
        title: "Error",
        description: "Failed to update image order",
        variant: "destructive",
      })
    }
  }

  const handleSaveCaption = async (imageId: string) => {
    try {
      // await updateImageCaption(imageId, editCaptionValue)
      setImages((prev) => prev.map((img) => (img.id === imageId ? { ...img, caption: editCaptionValue } : img)))

      setEditingCaption(null)
      setEditCaptionValue("")

      toast({
        title: "Caption Updated",
        description: "Image caption has been saved",
      })
    } catch (error) {
      console.error("Error updating caption:", error)
      toast({
        title: "Error",
        description: "Failed to update caption",
        variant: "destructive",
      })
    }
  }

  const startEditingCaption = (image: CoupleImage) => {
    setEditingCaption(image.id)
    setEditCaptionValue(image.caption || "")
  }

  const cancelEditingCaption = () => {
    setEditingCaption(null)
    setEditCaptionValue("")
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="font-serif">Image Management</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Loading images...</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="font-serif flex items-center gap-2">
              <ImageIcon className="h-5 w-5" />
              Image Management
            </CardTitle>
            <CardDescription>Manage slideshow images for {coupleName}</CardDescription>
          </div>
          <ImageUpload coupleId={coupleId} onImageUploaded={loadImages} />
        </div>
      </CardHeader>
      <CardContent>
        {images.length === 0 ? (
          <div className="text-center py-8">
            <ImageIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground mb-4">No images uploaded yet</p>
            <p className="text-sm text-muted-foreground">
              Upload some photos to create a beautiful slideshow for visitors
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {images.map((image, index) => (
              <Card key={image.id} className="border-l-4 border-l-primary/50">
                <CardContent className="p-4">
                  <div className="flex gap-4">
                    {/* Image Preview */}
                    <div className="relative w-24 h-24 bg-muted rounded-lg overflow-hidden flex-shrink-0">
                      <Image
                        src={image.image_url || "/placeholder.svg"}
                        alt={image.caption || `Image ${index + 1}`}
                        fill
                        className="object-cover"
                      />
                    </div>

                    {/* Image Details */}
                    <div className="flex-1 space-y-2">
                      <div className="flex items-start justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">#{image.display_order}</Badge>
                            <span className="text-sm text-muted-foreground">Position in slideshow</span>
                          </div>

                          {/* Caption Editing */}
                          {editingCaption === image.id ? (
                            <div className="space-y-2">
                              <Input
                                value={editCaptionValue}
                                onChange={(e) => setEditCaptionValue(e.target.value)}
                                placeholder="Enter caption..."
                                className="text-sm"
                              />
                              <div className="flex gap-2">
                                <Button size="sm" onClick={() => handleSaveCaption(image.id)}>
                                  <Save className="h-3 w-3 mr-1" />
                                  Save
                                </Button>
                                <Button size="sm" variant="outline" onClick={cancelEditingCaption}>
                                  <X className="h-3 w-3 mr-1" />
                                  Cancel
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-1">
                              <p className="text-sm">
                                {image.caption || <span className="text-muted-foreground italic">No caption</span>}
                              </p>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => startEditingCaption(image)}
                                className="h-auto p-1 text-xs"
                              >
                                <Edit className="h-3 w-3 mr-1" />
                                Edit Caption
                              </Button>
                            </div>
                          )}
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-col gap-1">
                          <div className="flex gap-1">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleMoveImage(image.id, "up")}
                              disabled={index === 0}
                            >
                              <MoveUp className="h-3 w-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleMoveImage(image.id, "down")}
                              disabled={index === images.length - 1}
                            >
                              <MoveDown className="h-3 w-3" />
                            </Button>
                          </div>
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button size="sm" variant="destructive">
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Delete Image</DialogTitle>
                                <DialogDescription>
                                  Are you sure you want to remove this image from the slideshow? This action cannot be
                                  undone.
                                </DialogDescription>
                              </DialogHeader>
                              <div className="flex justify-end gap-2">
                                <Button variant="outline">Cancel</Button>
                                <Button variant="destructive" onClick={() => handleDeleteImage(image.id)}>
                                  Delete Image
                                </Button>
                              </div>
                            </DialogContent>
                          </Dialog>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
