"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { toast } from "@/hooks/use-toast"
import Image from "next/image"
import type { Photo } from "@/lib/images"

export default function AdminPhotoManagement() {
  const [photos, setPhotos] = useState<Photo[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isUploading, setIsUploading] = useState(false)
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null)
  const [editingCaption, setEditingCaption] = useState<number | null>(null)
  const [captionText, setCaptionText] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    loadPhotos()
  }, [])

  const loadPhotos = async () => {
    try {
      setIsLoading(true)
      const response = await fetch("/api/admin/photos")
      const data = await response.json()
      setPhotos(data)
    } catch (error) {
      console.error("Error loading photos:", error)
      toast({
        title: "Error",
        description: "Failed to load photos",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (!files || files.length === 0) return

    setIsUploading(true)
    try {
      for (const file of Array.from(files)) {
        const formData = new FormData()
        formData.append("file", file)

        const response = await fetch("/api/admin/photos/upload", {
          method: "POST",
          body: formData,
        })

        if (!response.ok) {
          throw new Error(`Failed to upload ${file.name}`)
        }
      }

      toast({
        title: "Photos Uploaded",
        description: `Successfully uploaded ${files.length} photo(s)`,
      })

      loadPhotos()
    } catch (error) {
      toast({
        title: "Upload Error",
        description: error instanceof Error ? error.message : "Failed to upload photos",
        variant: "destructive",
      })
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
  }

  const handleDeletePhoto = async (photoId: number) => {
    if (!confirm("Are you sure you want to delete this photo?")) return

    try {
      const response = await fetch(`/api/admin/photos/${photoId}`, {
        method: "DELETE",
      })

      if (response.ok) {
        toast({
          title: "Photo Deleted",
          description: "Photo has been removed from the slideshow",
        })
        loadPhotos()
      } else {
        throw new Error("Failed to delete photo")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete photo",
        variant: "destructive",
      })
    }
  }

  const handleUpdateCaption = async (photoId: number, caption: string) => {
    try {
      const response = await fetch(`/api/admin/photos/${photoId}/caption`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ caption }),
      })

      if (response.ok) {
        toast({
          title: "Caption Updated",
          description: "Photo caption has been updated",
        })
        loadPhotos()
        setEditingCaption(null)
        setCaptionText("")
      } else {
        throw new Error("Failed to update caption")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update caption",
        variant: "destructive",
      })
    }
  }

  const handleDragStart = (index: number) => {
    setDraggedIndex(index)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = async (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault()
    if (draggedIndex === null || draggedIndex === dropIndex) return

    const newPhotos = [...photos]
    const draggedPhoto = newPhotos[draggedIndex]
    newPhotos.splice(draggedIndex, 1)
    newPhotos.splice(dropIndex, 0, draggedPhoto)

    setPhotos(newPhotos)
    setDraggedIndex(null)

    try {
      const photoIds = newPhotos.map((photo) => photo.id)
      const response = await fetch("/api/admin/photos/reorder", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photoIds }),
      })

      if (response.ok) {
        toast({
          title: "Photos Reordered",
          description: "Photo order has been updated",
        })
      } else {
        throw new Error("Failed to reorder photos")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to reorder photos",
        variant: "destructive",
      })
      loadPhotos() // Reload to get correct order
    }
  }

  const startEditingCaption = (photoId: number, currentCaption: string) => {
    setEditingCaption(photoId)
    setCaptionText(currentCaption || "")
  }

  const cancelEditingCaption = () => {
    setEditingCaption(null)
    setCaptionText("")
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Photo Management</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Loading photos...</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-serif">Photo Management</CardTitle>
        <CardDescription>Upload and manage photos for the slideshow. Drag and drop to reorder photos.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Upload Section */}
        <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6">
          <div className="text-center">
            <span className="text-4xl mb-4 block">📸</span>
            <h3 className="text-lg font-medium mb-2">Upload Photos</h3>
            <p className="text-muted-foreground mb-4">Select multiple photos to upload to the slideshow</p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileUpload}
              className="hidden"
            />
            <Button onClick={() => fileInputRef.current?.click()} disabled={isUploading} className="mb-2">
              {isUploading ? "Uploading..." : "Choose Photos"}
            </Button>
            <p className="text-xs text-muted-foreground">Supports JPG, PNG, GIF files</p>
          </div>
        </div>

        {/* Photos Grid */}
        {photos.length === 0 ? (
          <div className="text-center py-8">
            <span className="text-4xl mb-4 block">📷</span>
            <p className="text-muted-foreground">No photos uploaded yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium">Slideshow Photos ({photos.length})</h3>
              <Badge variant="outline">Drag to reorder</Badge>
            </div>
            <div className="grid gap-4">
              {photos.map((photo, index) => (
                <Card
                  key={photo.id}
                  className="cursor-move hover:shadow-md transition-shadow"
                  draggable
                  onDragStart={() => handleDragStart(index)}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, index)}
                >
                  <CardContent className="p-4">
                    <div className="flex gap-4">
                      <div className="relative w-24 h-24 flex-shrink-0">
                        <Image
                          src={`/uploads/${photo.filename}`}
                          alt={photo.caption || `Photo ${index + 1}`}
                          fill
                          className="object-cover rounded"
                        />
                      </div>
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">#{index + 1}</Badge>
                            <span className="text-sm text-muted-foreground">{photo.filename}</span>
                          </div>
                          <Button variant="destructive" size="sm" onClick={() => handleDeletePhoto(photo.id)}>
                            Delete
                          </Button>
                        </div>
                        <div>
                          {editingCaption === photo.id ? (
                            <div className="space-y-2">
                              <Textarea
                                value={captionText}
                                onChange={(e) => setCaptionText(e.target.value)}
                                placeholder="Enter photo caption..."
                                rows={2}
                              />
                              <div className="flex gap-2">
                                <Button size="sm" onClick={() => handleUpdateCaption(photo.id, captionText)}>
                                  Save
                                </Button>
                                <Button size="sm" variant="outline" onClick={cancelEditingCaption}>
                                  Cancel
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center justify-between">
                              <p className="text-sm text-muted-foreground italic">{photo.caption || "No caption"}</p>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => startEditingCaption(photo.id, photo.caption || "")}
                              >
                                Edit Caption
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
