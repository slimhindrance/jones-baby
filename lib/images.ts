import { createClient } from "@/lib/supabase/server"

export interface CoupleImage {
  id: string
  couple_id: string
  image_url: string
  caption: string | null
  display_order: number
  is_active: boolean
  created_at: string
}

export async function getCoupleImages(coupleId: string): Promise<CoupleImage[]> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from("couple_images")
    .select("*")
    .eq("couple_id", coupleId)
    .eq("is_active", true)
    .order("display_order", { ascending: true })

  if (error) {
    console.error("Error fetching couple images:", error)
    return []
  }

  return data || []
}

export async function createCoupleImage(coupleId: string, imageUrl: string, caption?: string, displayOrder?: number) {
  const supabase = createClient()

  // Get the next display order if not provided
  if (displayOrder === undefined) {
    const { data: lastImage } = await supabase
      .from("couple_images")
      .select("display_order")
      .eq("couple_id", coupleId)
      .order("display_order", { ascending: false })
      .limit(1)
      .single()

    displayOrder = (lastImage?.display_order || 0) + 1
  }

  const { data, error } = await supabase
    .from("couple_images")
    .insert({
      couple_id: coupleId,
      image_url: imageUrl,
      caption,
      display_order: displayOrder,
      is_active: true,
    })
    .select()
    .single()

  if (error) {
    console.error("Error creating couple image:", error)
    throw new Error(error.message)
  }

  return data
}

export async function updateImageOrder(imageId: string, newOrder: number) {
  const supabase = createClient()

  const { data, error } = await supabase
    .from("couple_images")
    .update({ display_order: newOrder })
    .eq("id", imageId)
    .select()
    .single()

  if (error) {
    console.error("Error updating image order:", error)
    throw new Error(error.message)
  }

  return data
}

export async function deleteImage(imageId: string) {
  const supabase = createClient()

  const { data, error } = await supabase
    .from("couple_images")
    .update({ is_active: false })
    .eq("id", imageId)
    .select()
    .single()

  if (error) {
    console.error("Error deleting image:", error)
    throw new Error(error.message)
  }

  return data
}

export async function updateImageCaption(imageId: string, caption: string) {
  const supabase = createClient()

  const { data, error } = await supabase.from("couple_images").update({ caption }).eq("id", imageId).select().single()

  if (error) {
    console.error("Error updating image caption:", error)
    throw new Error(error.message)
  }

  return data
}
