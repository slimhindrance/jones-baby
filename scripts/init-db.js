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

console.log("Database initialized successfully!")
db.close()
