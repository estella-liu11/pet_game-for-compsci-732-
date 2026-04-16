import { useEffect, useState } from 'react'
import './App.css'

const API_BASE = import.meta.env.VITE_API_BASE_URL

const actions = [
  { label: 'Sing', value: 'singing' },
  { label: 'Dance', value: 'dancing' },
  { label: 'Cry', value: 'crying' },
  { label: 'Play', value: 'cute-dog' },
  { label: 'Greet', value: 'greeting' },
]

function App() {
  const [state, setState] = useState('standing')
  const [position, setPosition] = useState({ x: '50%', y: '70%' })
  const [menu, setMenu] = useState({ visible: false, x: 0, y: 0 })
  const [showAuthPanel, setShowAuthPanel] = useState(false)
  const [showRenamePanel, setShowRenamePanel] = useState(false)
  const [mode, setMode] = useState('register')
  const [form, setForm] = useState({ username: '', password: '' })
  const [petNameInput, setPetNameInput] = useState('')
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const currentUsername = profile?.username || localStorage.getItem('pet_demo_username') || ''

  useEffect(() => {
    if (!currentUsername) {
      return
    }

    fetch(`${API_BASE}/users/${encodeURIComponent(currentUsername)}`)
      .then(async (res) => {
        const data = await res.json()
        if (!res.ok) {
          throw new Error(data.detail || 'Failed to load profile.')
        }
        return data
      })
      .then((data) => {
        setProfile(data)
        setState(data.state || 'standing')
        setPetNameInput(data.pet_name || '')
      })
      .catch(() => {
        localStorage.removeItem('pet_demo_username')
      })
  }, [currentUsername])

  const handleFormChange = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }))
  }

  const handleAuth = async () => {
    setLoading(true)
    setError('')
    setMessage('')

    try {
      const res = await fetch(`${API_BASE}/auth/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.detail || 'Authentication failed.')
      }

      localStorage.setItem('pet_demo_username', data.username)
      setProfile(data)
      setState(data.state || 'standing')
      setPetNameInput(data.pet_name || '')
      setForm({ username: '', password: '' })
      setShowAuthPanel(false)
      setShowRenamePanel(false)
      setMessage(mode === 'register' ? 'Account created. You can start playing now.' : 'Login successful.')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  const submitPetAction = async (nextState) => {
    if (!profile?.username) {
      setError('Please register or login first.')
      return
    }

    const effectivePetName = petNameInput.trim() || profile.pet_name?.trim() || ''
    if (!effectivePetName) {
      setError('Please rename your pet first.')
      return
    }

    if (/^\d+$/.test(effectivePetName)) {
      setError('Pet name must not be only numbers.')
      return
    }

    setError('')
    setMessage('')

    try {
      const res = await fetch(`${API_BASE}/pet/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: profile.username,
          pet_name: effectivePetName,
          state: nextState,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.detail?.[0]?.msg || data.detail || 'Pet update failed.')
      }

      setProfile(data)
      setState(data.state)
      setPetNameInput(data.pet_name)
      setMessage(nextState === 'standing' ? 'Pet name saved.' : 'Play successful. Balance +$1.')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const handleSavePetName = (event) => {
    event.stopPropagation()
    submitPetAction(state)
  }

  const handleAction = (action) => {
    submitPetAction(action)
    setMenu((current) => ({ ...current, visible: false }))
  }

  const moveTo = (x, y) => {
    setState('moving')
    setPosition({ x: `${x}px`, y: `${y}px` })

    window.setTimeout(() => {
      setState(profile?.state || 'standing')
    }, 900)
  }

  const logout = () => {
    localStorage.removeItem('pet_demo_username')
    setProfile(null)
    setState('standing')
    setShowAuthPanel(false)
    setShowRenamePanel(false)
    setPetNameInput('')
    setForm({ username: '', password: '' })
    setMessage('')
    setError('')
  }

  const panelOpen = showAuthPanel || showRenamePanel

  return (
    <div
      className={panelOpen ? 'app-shell app-shell-softened' : 'app-shell'}
      onClick={(event) => moveTo(event.clientX, event.clientY)}
    >
      <div className="overlay" />

      <header className="top-bar" onClick={(event) => event.stopPropagation()}>
        <div className="brand">
          <p className="eyebrow">PET COMPANION DEMO</p>
          <h1>Pet Companion Playground</h1>
          <p className="subtitle">Login, rename, balance growth, and pet interactions in one small demo.</p>
        </div>

        <div className="account-card">
          {profile ? (
            <>
              <p className="account-name">{profile.username}</p>
              <p>Balance: ${profile.balance}</p>
              <p>Pet name: {profile.pet_name || 'Not named yet'}</p>
              <button
                className="ghost-button compact-button"
                onClick={() => {
                  setShowRenamePanel((current) => !current)
                  setShowAuthPanel(false)
                }}
              >
                {showRenamePanel ? 'Close rename' : 'Rename'}
              </button>
              <button className="ghost-button" onClick={logout}>Logout</button>
            </>
          ) : (
            <>
              <p className="account-name">Guest</p>
              <p>Please register or login.</p>
              <button
                className="ghost-button"
                onClick={() => {
                  setShowAuthPanel((current) => !current)
                  setShowRenamePanel(false)
                }}
              >
                {showAuthPanel ? 'Close' : 'Login'}
              </button>
            </>
          )}
        </div>
      </header>

      <section className="control-panel" onClick={(event) => event.stopPropagation()}>
        {showAuthPanel && !profile && (
          <div className="panel auth-panel">
            <div className="tabs">
              <button
                className={mode === 'register' ? 'tab active' : 'tab'}
                onClick={() => setMode('register')}
              >
                Register
              </button>
              <button
                className={mode === 'login' ? 'tab active' : 'tab'}
                onClick={() => setMode('login')}
              >
                Login
              </button>
            </div>

            <label>
              Username
              <input
                value={form.username}
                onChange={(event) => handleFormChange('username', event.target.value)}
                placeholder="Enter your username"
              />
            </label>

            <label>
              Password
              <input
                type="password"
                value={form.password}
                onChange={(event) => handleFormChange('password', event.target.value)}
                placeholder="At least 4 characters"
              />
            </label>

            <button className="primary-button" onClick={handleAuth} disabled={loading}>
              {loading ? 'Submitting...' : mode === 'register' ? 'Create account' : 'Login'}
            </button>
          </div>
        )}

        {showRenamePanel && profile && (
          <div className="panel pet-panel pet-panel-wide">
            <p className="panel-title pet-panel-title">Pet name</p>
            <label>
              <span className="field-label"></span>
              <input
                type="text"
                value={petNameInput}
                onChange={(event) => setPetNameInput(event.target.value)}
                placeholder="Must be text, not only numbers"
              />
            </label>
            <button className="primary-button" onClick={handleSavePetName}>
              Save name
            </button>
          </div>
        )}
      </section>

      {(message || error) && (
        <div
          className={error ? 'status-banner error' : 'status-banner success'}
          onClick={(event) => event.stopPropagation()}
        >
          {error || message}
        </div>
      )}

      <img
        className="pet"
        src={`/${state}.gif`}
        alt={state}
        style={{ left: position.x, top: position.y }}
        onContextMenu={(event) => {
          event.preventDefault()
          setMenu({ visible: true, x: event.clientX, y: event.clientY })
        }}
      />

      {menu.visible && (
        <div
          className="context-menu"
          style={{ top: menu.y, left: menu.x }}
          onClick={(event) => event.stopPropagation()}
        >
          {actions.map((item) => (
            <button
              key={item.value}
              className="menu-item"
              onClick={() => handleAction(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default App
