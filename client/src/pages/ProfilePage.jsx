import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../hooks/useStore.js'

const styleOptions = [
  'minimal',
  'classic',
  'casual',
  'streetwear',
  'bohemian',
  'workwear',
  'sporty',
  'summer',
  'occasion',
]

function ProfilePage() {
  const { openAuth, user } = useStore()

  if (!user) {
    return (
      <section className="view content-width inner-view" id="profile-view">
        <div className="page-heading">
          <p className="eyebrow">A little more you</p>
          <h1>
            Your <em>style profile.</em>
          </h1>
        </div>
        <div className="empty-panel">
          <h2>Sign in to see your style profile.</h2>
          <button className="button button-dark" type="button" onClick={() => openAuth('login')}>
            Sign in
          </button>
        </div>
      </section>
    )
  }

  return <ProfileContent key={user.email} user={user} />
}

function ProfileContent({ user }) {
  const { handleError, logout, savePreferences } = useStore()
  const [preferences, setPreferences] = useState(user.preferences || [])
  const navigate = useNavigate()

  async function submit(event) {
    event.preventDefault()
    try {
      await savePreferences(preferences)
    } catch (error) {
      handleError(error)
    }
  }

  async function signOut() {
    try {
      await logout()
      navigate('/')
    } catch (error) {
      handleError(error)
    }
  }

  function togglePreference(style) {
    setPreferences((current) =>
      current.includes(style) ? current.filter((item) => item !== style) : [...current, style],
    )
  }

  return (
    <section className="view content-width inner-view" id="profile-view">
      <div className="page-heading">
        <p className="eyebrow">A little more you</p>
        <h1>
          Your <em>style profile.</em>
        </h1>
      </div>
      <div className="profile-card">
        <div className="profile-person">
          <span className="profile-avatar">{user.name.slice(0, 1)}</span>
          <div>
            <h2>{user.name}</h2>
            <p>{user.email}</p>
          </div>
        </div>
        <section className="profile-section">
          <h3>What feels like you?</h3>
          <p>
            Pick a few styles. We’ll use them to shape your recommendations. You can change them
            whenever you like.
          </p>
          <form onSubmit={submit}>
            <div className="preference-options">
              {styleOptions.map((style) => (
                <label className="preference-chip" key={style}>
                  <input
                    type="checkbox"
                    checked={preferences.includes(style)}
                    onChange={() => togglePreference(style)}
                  />
                  <span>{style.charAt(0).toUpperCase() + style.slice(1)}</span>
                </label>
              ))}
            </div>
            <div className="profile-actions">
              <button className="button button-dark" type="submit">
                Save my styles
              </button>
              <button className="text-button" type="button" onClick={() => navigate('/orders')}>
                View order history
              </button>
            </div>
          </form>
        </section>
        <section className="profile-section">
          <h3>Your StyleSense account</h3>
          <p>Your profile and demo orders are saved on this device.</p>
          <button className="text-button" type="button" onClick={signOut}>
            Sign out
          </button>
        </section>
      </div>
    </section>
  )
}

export default ProfilePage
