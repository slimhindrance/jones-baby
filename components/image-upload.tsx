"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Upload, X, ImageIcon } from "lucide-react"
import { toast } from "@/hooks/use-toast"
import Image from "next/image"

interface ImageUploadProps {
  coupleId: string
  onImageUploaded: () => void
}

export default function ImageUpload({ coupleId, onImageUploaded }: ImageUploadProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [captions, setCaptions] = useState<string[]>([])
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || [])
    const imageFiles = files.filter((file) => file.type.startsWith("image/"))

    if (imageFiles.length !== files.length) {
      toast({
        title: "Invalid Files",
        description: "Please select only image files",
        variant: "destructive",
      })
    }

    setSelectedFiles(imageFiles)
    setCaptions(new Array(imageFiles.length).fill(""))
  }

  const removeFile = (index: number) => {
    setSelectedFiles((files) => files.filter((_, i) => i !== index))
    setCaptions((captions) => captions.filter((_, i) => i !== index))
  }

  const updateCaption = (index: number, caption: string) => {
    setCaptions((prev) => {
      const newCaptions = [...prev]
      newCaptions[index] = caption
      return newCaptions
    })
  }

  const handleUpload = async () => {
    if (selectedFiles.length === 0) return

    setIsUploading(true)
    try {
      // In a real implementation, you would upload to a service like Vercel Blob or AWS S3
      // For now, we'll simulate the upload and use placeholder URLs
      for (let i = 0; i < selectedFiles.length; i++) {
        const file = selectedFiles[i]
        const caption = captions[i]

        // Simulate upload delay
        await new Promise((resolve) => setTimeout(resolve, 1000))

        // Create a placeholder URL (in production, this would be the actual uploaded URL)
        const imageUrl = `/placeholder.svg?height=400&width=600&query=couple photo ${i + 1}`

        // Here you would call your API to save the image record
        // await createCoupleImage(coupleId, imageUrl, caption)

        console.log(`Uploaded ${file.name} with caption: ${caption}`)
      }

      toast({
        title: "Images Uploaded",
        description: `Successfully uploaded ${selectedFiles.length} image(s)`,
      })

      // Reset form
      setSelectedFiles([])
      setCaptions([])
      setIsOpen(false)
      onImageUploaded()
    } catch (error) {
      console.error("Upload error:", error)
      toast({
        title: "Upload Failed",
        description: "Failed to upload images. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button>
          <Upload className="h-4 w-4 mr-2" />
          Upload Images
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif">Upload Couple Images</DialogTitle>
          <DialogDescription>Add photos to the slideshow for visitors to see</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* File Selection */}
          <div className="space-y-2">
            <Label>Select Images</Label>
            <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />
              <ImageIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground mb-4">Click to select images or drag and drop</p>
              <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
                Choose Files
              </Button>
            </div>
          </div>

          {/* Selected Files Preview */}
          {selectedFiles.length > 0 && (
            <div className="space-y-4">
              <Label>Selected Images ({selectedFiles.length})</Label>
              <div className="space-y-4">
                {selectedFiles.map((file, index) => (
                  <Card key={index}>
                    <CardContent className="p-4">
                      <div className="flex gap-4">
                        {/* Image Preview */}
                        <div className="relative w-24 h-24 bg-muted rounded-lg overflow-hidden flex-shrink-0">
                          <Image
                            src={URL.createObjectURL(file) || "/placeholder.svg"}
                            alt={`Preview ${index + 1}`}
                            fill
                            className="object-cover"
                          />
                        </div>

                        {/* File Info and Caption */}
                        <div className="flex-1 space-y-2">
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="font-medium text-sm">{file.name}</p>
                              <p className="text-xs text-muted-foreground">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                            </div>
                            <Button variant="ghost" size="sm" onClick={() => removeFile(index)}>
                              <X className="h-4 w-4" />
                            </Button>
                          </div>

                          <div className="space-y-1">
                            <Label htmlFor={`caption-${index}`} className="text-xs">
                              Caption (optional)
                            </Label>
                            <Textarea
                              id={`caption-${index}`}
                              placeholder="Add a caption for this image..."
                              value={captions[index] || ""}
                              onChange={(e) => updateCaption(index, e.target.value)}
                              rows={2}
                              className="text-sm"
                            />
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Upload Button */}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpload} disabled={selectedFiles.length === 0 || isUploading}>
              {isUploading ? "Uploading..." : `Upload ${selectedFiles.length} Image(s)`}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
