import Database from "better-sqlite3"
import path from "path"

export interface Photo {
  id: number
  filename: string
  caption: string | null
  display_order: number
  is_active: boolean
  created_at: string
}

function getDatabase() {
  const dbPath = path.join(process.cwd(), "database", "baby-raffle.db")
  return new Database(dbPath)
}

export async function getPhotos(): Promise<Photo[]> {
  const db = getDatabase()

  try {
    const photos = db
      .prepare(`
      SELECT * FROM photos 
      WHERE is_active = 1 
      ORDER BY display_order ASC
    `)
      .all() as Photo[]

    return photos
  } catch (error) {
    console.error("Error fetching photos:", error)
    return []
  } finally {
    db.close()
  }
}

export async function createPhoto(filename: string, caption?: string): Promise<Photo> {
  const db = getDatabase()

  try {
    // Get the next display order
    const lastPhoto = db
      .prepare(`
      SELECT display_order FROM photos 
      ORDER BY display_order DESC 
      LIMIT 1
    `)
      .get() as { display_order: number } | undefined

    const displayOrder = (lastPhoto?.display_order || 0) + 1

    const result = db
      .prepare(`
      INSERT INTO photos (filename, caption, display_order, is_active, created_at)
      VALUES (?, ?, ?, 1, datetime('now'))
    `)
      .run(filename, caption || null, displayOrder)

    const photo = db
      .prepare(`
      SELECT * FROM photos WHERE id = ?
    `)
      .get(result.lastInsertRowid) as Photo

    return photo
  } catch (error) {
    console.error("Error creating photo:", error)
    throw new Error("Failed to create photo")
  } finally {
    db.close()
  }
}

export async function updatePhotoOrder(photoId: number, newOrder: number): Promise<Photo> {
  const db = getDatabase()

  try {
    db.prepare(`
      UPDATE photos 
      SET display_order = ? 
      WHERE id = ?
    `).run(newOrder, photoId)

    const photo = db
      .prepare(`
      SELECT * FROM photos WHERE id = ?
    `)
      .get(photoId) as Photo

    return photo
  } catch (error) {
    console.error("Error updating photo order:", error)
    throw new Error("Failed to update photo order")
  } finally {
    db.close()
  }
}

export async function updatePhotoCaption(photoId: number, caption: string): Promise<Photo> {
  const db = getDatabase()

  try {
    db.prepare(`
      UPDATE photos 
      SET caption = ? 
      WHERE id = ?
    `).run(caption, photoId)

    const photo = db
      .prepare(`
      SELECT * FROM photos WHERE id = ?
    `)
      .get(photoId) as Photo

    return photo
  } catch (error) {
    console.error("Error updating photo caption:", error)
    throw new Error("Failed to update photo caption")
  } finally {
    db.close()
  }
}

export async function deletePhoto(photoId: number): Promise<void> {
  const db = getDatabase()

  try {
    db.prepare(`
      UPDATE photos 
      SET is_active = 0 
      WHERE id = ?
    `).run(photoId)
  } catch (error) {
    console.error("Error deleting photo:", error)
    throw new Error("Failed to delete photo")
  } finally {
    db.close()
  }
}

export async function reorderPhotos(photoIds: number[]): Promise<void> {
  const db = getDatabase()

  try {
    const updateOrder = db.prepare(`
      UPDATE photos 
      SET display_order = ? 
      WHERE id = ?
    `)

    const transaction = db.transaction((ids: number[]) => {
      ids.forEach((id, index) => {
        updateOrder.run(index + 1, id)
      })
    })

    transaction(photoIds)
  } catch (error) {
    console.error("Error reordering photos:", error)
    throw new Error("Failed to reorder photos")
  } finally {
    db.close()
  }
}
