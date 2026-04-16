require("dotenv").config()

const crypto = require("crypto")
const express = require("express")
const cors = require("cors")
const mongoose = require("mongoose")

const app = express()

// ⭐ middleware (must be first)
app.use(cors())
app.use(express.json())

const PORT = process.env.PORT || 3000

// ⭐ Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.error("MongoDB error:", err))

// ⭐ Define schema
const userSchema = new mongoose.Schema({
  username: { type: String, unique: true },
  password_hash: String,
  balance: { type: Number, default: 0 },
  pet_name: { type: String, default: "" },
  state: { type: String, default: "standing" },
})

const User = mongoose.model("User", userSchema)

// ⭐ Utility functions
function hashPassword(password) {
  return crypto.createHash("sha256").update(password).digest("hex")
}

function createError(message) {
  return { detail: message }
}

function serializeUser(user) {
  return {
    username: user.username,
    balance: user.balance ?? 0,
    pet_name: user.pet_name ?? "",
    state: user.state ?? "standing",
  }
}

// ⭐ Validation
function validateAuthPayload(req, res, next) {
  const username = typeof req.body?.username === "string" ? req.body.username.trim() : ""
  const password = typeof req.body?.password === "string" ? req.body.password : ""

  if (!username || username.length < 2 || username.length > 20) {
    return res.status(422).json(createError("Username must be 2 to 20 characters."))
  }

  if (password.length < 4 || password.length > 32) {
    return res.status(422).json(createError("Password must be 4 to 32 characters."))
  }

  req.body.username = username
  req.body.password = password
  next()
}

const allowedStates = new Set([
  "standing",
  "moving",
  "singing",
  "dancing",
  "crying",
  "cute-dog",
  "greeting",
])

function validatePetActionPayload(req, res, next) {
  const username = typeof req.body?.username === "string" ? req.body.username.trim() : ""
  const petName = typeof req.body?.pet_name === "string" ? req.body.pet_name.trim() : ""
  const state = req.body?.state

  if (!username || username.length < 2 || username.length > 20) {
    return res.status(422).json(createError("Username must be 2 to 20 characters."))
  }

  if (!petName || petName.length > 24) {
    return res.status(422).json(createError("Pet name must be 1 to 24 characters."))
  }

  if (/^\d+$/.test(petName)) {
    return res.status(422).json(createError("Pet name must not be only numbers."))
  }

  if (!allowedStates.has(state)) {
    return res.status(422).json(createError("Invalid pet state."))
  }

  req.body.username = username
  req.body.pet_name = petName
  next()
}

// ⭐ Routes

app.get("/", (_req, res) => {
  res.json({ message: "Backend running with MongoDB" })
})

// Register
app.post("/auth/register", validateAuthPayload, async (req, res) => {
  const { username, password } = req.body

  const existing = await User.findOne({ username })
  if (existing) {
    return res.status(409).json(createError("Username already exists."))
  }

  const user = new User({
    username,
    password_hash: hashPassword(password),
  })

  await user.save()

  res.json(serializeUser(user))
})

// Login
app.post("/auth/login", validateAuthPayload, async (req, res) => {
  const { username, password } = req.body

  const user = await User.findOne({ username })

  if (!user) {
    return res.status(404).json(createError("User not found."))
  }

  if (user.password_hash !== hashPassword(password)) {
    return res.status(401).json(createError("Incorrect password."))
  }

  res.json(serializeUser(user))
})

// Get user
app.get("/users/:username", async (req, res) => {
  const username = req.params.username.trim()

  const user = await User.findOne({ username })

  if (!user) {
    return res.status(404).json(createError("User not found."))
  }

  res.json(serializeUser(user))
})

// Get pet
app.get("/pet", async (req, res) => {
  const username = req.query.username?.trim()

  const user = await User.findOne({ username })

  if (!user) {
    return res.status(404).json(createError("User not found."))
  }

  res.json({
    state: user.state,
    pet_name: user.pet_name,
  })
})

// Pet action
app.post("/pet/action", validatePetActionPayload, async (req, res) => {
  const { username, pet_name, state } = req.body

  const user = await User.findOne({ username })

  if (!user) {
    return res.status(404).json(createError("User not found."))
  }

  user.pet_name = pet_name
  user.state = state
  user.balance += 1

  await user.save()

  res.json(serializeUser(user))
})

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})