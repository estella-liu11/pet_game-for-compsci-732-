const crypto = require("crypto")
const express = require("express")
const cors = require("cors")

const app = express()
const PORT = process.env.PORT || 3000

const usersStore = {}
const allowedStates = new Set([
  "standing",
  "moving",
  "singing",
  "dancing",
  "crying",
  "cute-dog",
  "greeting",
])

app.use(cors())
app.use(express.json())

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

function getUser(username) {
  return usersStore[username] || null
}

function validateAuthPayload(req, res, next) {
  const username = typeof req.body.username === "string" ? req.body.username.trim() : ""
  const password = typeof req.body.password === "string" ? req.body.password : ""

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

function validatePetActionPayload(req, res, next) {
  const username = typeof req.body.username === "string" ? req.body.username.trim() : ""
  const petName = typeof req.body.pet_name === "string" ? req.body.pet_name.trim() : ""
  const state = req.body.state

  if (!username || username.length < 2 || username.length > 20) {
    return res.status(422).json(createError("Username must be 2 to 20 characters."))
  }

  if (!petName || petName.length > 24) {
    return res.status(422).json(createError("Pet name must be 1 to 24 characters."))
  }

  if (/^\d+$/.test(petName)) {
    return res.status(422).json(createError("Pet name must be a string, not only numbers."))
  }

  if (!allowedStates.has(state)) {
    return res.status(422).json(createError("Invalid pet state."))
  }

  req.body.username = username
  req.body.pet_name = petName
  next()
}

app.get("/", (_req, res) => {
  res.json({
    message: "Express backend is running.",
    storage: "in-memory demo store",
    highlights: [
      "Manual route setup",
      "Manual validation",
      "Same auth and reward feature set as FastAPI",
    ],
  })
})

app.post("/auth/register", validateAuthPayload, (req, res) => {
  const { username, password } = req.body

  if (getUser(username)) {
    return res.status(409).json(createError("Username already exists."))
  }

  const user = {
    username,
    password_hash: hashPassword(password),
    balance: 0,
    pet_name: "",
    state: "standing",
  }

  usersStore[username] = user
  res.json(serializeUser(user))
})

app.post("/auth/login", validateAuthPayload, (req, res) => {
  const { username, password } = req.body
  const user = getUser(username)

  if (!user) {
    return res.status(404).json(createError("User not found. Please register first."))
  }

  if (user.password_hash !== hashPassword(password)) {
    return res.status(401).json(createError("Incorrect password."))
  }

  res.json(serializeUser(user))
})

app.get("/users/:username", (req, res) => {
  const username = typeof req.params.username === "string" ? req.params.username.trim() : ""
  const user = getUser(username)

  if (!user) {
    return res.status(404).json(createError("User not found. Please register first."))
  }

  res.json(serializeUser(user))
})

app.get("/pet", (req, res) => {
  const username = typeof req.query.username === "string" ? req.query.username.trim() : ""
  const user = getUser(username)

  if (!user) {
    return res.status(404).json(createError("User not found. Please register first."))
  }

  res.json({
    state: user.state ?? "standing",
    pet_name: user.pet_name ?? "",
  })
})

app.post("/pet/action", validatePetActionPayload, (req, res) => {
  const { username, pet_name: petName, state } = req.body
  const user = getUser(username)

  if (!user) {
    return res.status(404).json(createError("User not found. Please register first."))
  }

  user.pet_name = petName
  user.state = state
  user.balance = (user.balance ?? 0) + 1

  res.json(serializeUser(user))
})

app.listen(PORT, () => {
  console.log(`Express running on http://127.0.0.1:${PORT}`)
})
