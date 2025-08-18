const Database = require("better-sqlite3")
const fs = require("fs")
const path = require("path")

// Create database directory if it doesn't exist
const dbDir = path.join(process.cwd(), "database")
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true })
}

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(process.cwd(), "public", "uploads")
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true })
}

const dbPath = path.join(dbDir, "baby-raffle.db")
const db = new Database(dbPath)

// Read and execute schema
const schemaPath = path.join(process.cwd(), "database", "schema.sql")
const schema = fs.readFileSync(schemaPath, "utf8")

// Split schema by semicolons and execute each statement
const statements = schema.split(";").filter((stmt) => stmt.trim().length > 0)

statements.forEach((statement) => {
  try {
    db.exec(statement)
  } catch (error) {
    console.error("Error executing statement:", statement)
    console.error(error)
  }
})

// Seed with environment variables if provided
const coupleNames = `${process.env.COUPLE_NAME_1 || "Partner 1"} & ${process.env.COUPLE_NAME_2 || "Partner 2"}`
const expectedDueDate = process.env.EXPECTED_DUE_DATE || null
const adminVenmo = process.env.ADMIN_VENMO || "@admin-venmo"

try {
  // Update app config with environment variables
  const updateConfig = db.prepare(`
    UPDATE app_config 
    SET couple_names = ?, 
        expected_due_date = ?, 
        admin_venmo_username = ?,
        admin_venmo_link = ?,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = 1
  `)

  updateConfig.run(coupleNames, expectedDueDate, adminVenmo, `https://venmo.com/${adminVenmo.replace("@", "")}`)

  console.log("Database seeded with environment variables:")
  console.log(`- Couple: ${coupleNames}`)
  console.log(`- Due Date: ${expectedDueDate}`)
  console.log(`- Venmo: ${adminVenmo}`)
} catch (error) {
  console.error("Error seeding database:", error)
}

console.log("Database initialized successfully!")
db.close()
