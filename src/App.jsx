import { useState, useEffect } from 'react'
import Navbar from './components/Navbar'

function App() {
  const [count, setCount] = useState(0)

  const [website, setWebsite] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showSavedPasswords, setShowSavedPasswords] = useState(() => {
    try {
      const raw = localStorage.getItem('showSavedPasswords')
      return raw ? JSON.parse(raw) : false
    } catch {
      return false
    }
  })
  const [saved, setSaved] = useState(() => {
    try {
      const raw = localStorage.getItem('savedPasswords')
      return raw ? JSON.parse(raw) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem('savedPasswords', JSON.stringify(saved))
    } catch (e) {
      console.error('Failed to save passwords to localStorage', e)
    }
  }, [saved])

  useEffect(() => {
    try {
      localStorage.setItem('showSavedPasswords', JSON.stringify(showSavedPasswords))
    } catch (e) {
      console.error('Failed to save showSavedPasswords to localStorage', e)
    }
  }, [showSavedPasswords])

  const toggleShowPassword = () => setShowPassword(p => !p)
  const toggleShowSaved = () => setShowSavedPasswords(s => !s)

  const [copied, setCopied] = useState({ idx: null, field: null })

  const copyToClipboard = async (text, idx, field) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text)
      } else {
        const ta = document.createElement('textarea')
        ta.value = text
        ta.style.position = 'fixed'
        ta.style.left = '-9999px'
        document.body.appendChild(ta)
        ta.focus()
        ta.select()
        document.execCommand('copy')
        document.body.removeChild(ta)
      }
      setCopied({ idx, field })
      setTimeout(() => setCopied({ idx: null, field: null }), 2000)
    } catch (err) {
      console.error('Copy failed', err)
    }
  }

  const [editingIdx, setEditingIdx] = useState(null)
  const [editWebsite, setEditWebsite] = useState('')
  const [editUsername, setEditUsername] = useState('')
  const [editPassword, setEditPassword] = useState('')

  const generatepassword = () => {
    const chars = "0123456789abcdefghijklmnopqrstuvwxyz!@#$%^&*()ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    let passwordLength = 12;
    let password = "";
    for (let i = 0; i <= passwordLength; i++) {
      let randomNumber = Math.floor(Math.random() * chars.length);
      password += chars.substring(randomNumber, randomNumber +1);
    }
    setPassword(password);
  }

  const startEdit = idx => {
    const item = saved[idx]
    if (!item) return
    setEditingIdx(idx)
    setEditWebsite(item.website)
    setEditUsername(item.username)
    setEditPassword(item.password)
  }

  const saveEdit = () => {
    if (editingIdx === null) return
    setSaved(s =>
      s.map((it, i) =>
        i === editingIdx ? { website: editWebsite, username: editUsername, password: editPassword } : it
      )
    )
    setEditingIdx(null)
    setEditWebsite('')
    setEditUsername('')
    setEditPassword('')
  }

  const cancelEdit = () => {
    setEditingIdx(null)
    setEditWebsite('')
    setEditUsername('')
    setEditPassword('')
  }

  const deleteEntry = idx => {
    const item = saved[idx]
    if (!item) return
    const confirmed = window.confirm(`Delete entry for ${item.website}? This cannot be undone.`)
    if (!confirmed) return

    setSaved(s => {
      const newS = s.filter((_, i) => i !== idx)
      return newS
    })

    // adjust editing state if needed
    if (editingIdx === idx) {
      cancelEdit()
    } else if (editingIdx !== null && editingIdx > idx) {
      setEditingIdx(e => e - 1)
    }
  }

  return (
    <>
      <Navbar />
      <div className="flex justify-center items-start pt-5 min-h-screen">
        <div className="w-full max-w-5xl mx-auto text-center px-4">
          <h1 className="text-5xl font-bold">Pas<span className="text-green-500">Key</span></h1>
          <h2 className="pt-1 font-thin">Guarded by precision</h2>

          <form
            onSubmit={e => e.preventDefault()}
            className="mt-6 space-y-4 flex flex-col items-center"
            aria-labelledby="password-form"
          >
            <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                value={website}
                onChange={e => setWebsite(e.target.value)}
                type="text"
                placeholder="Enter website name"
                className="w-full rounded-xl p-2 bg-white border border-green-300 focus:outline-none focus:ring-2 focus:ring-green-500"
                aria-label="Website"
              />
              <input
                value={username}
                onChange={e => setUsername(e.target.value)}
                type="text"
                placeholder="Enter username"
                className="w-full rounded-xl p-2 bg-white border border-green-300 focus:outline-none focus:ring-2 focus:ring-green-500"
                aria-label="Username"
              />
            </div>

            <div className="w-full md:w-96 flex items-center gap-2">
              <input
                value={password}
                onChange={e => setPassword(e.target.value)}
                type={showPassword ? "text" : "password"}
                placeholder="Enter password"
                className="flex-1 rounded-xl p-2 bg-white border border-green-300 focus:outline-none focus:ring-2 focus:ring-green-500"
                aria-label="Password"
              />
              <button
                type="button"
                onClick={toggleShowPassword}
                className="px-3 py-2 bg-green-500 text-white rounded-full hover:bg-green-600 transition duration-200"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>

            <div className="flex gap-4">
              <button
                type="button"
                onClick={generatepassword}
                className="mt-1 bg-green-500 px-5 py-2 rounded-full text-white font-bold hover:bg-green-600 transition duration-300"
              >
                Generate Password
              </button>
              <button
                type="button"
                className="mt-1 bg-green-500 px-5 py-2 rounded-full text-white font-bold hover:bg-green-600 transition duration-300"
                onClick={() => {
                  if (!website || !username || !password) return
                  setSaved(s => [{ website, username, password }, ...s])
                  setWebsite('')
                  setUsername('')
                  setPassword('')
                }}
              >
                Save Password
              </button>
            </div>
          </form>

          <div className="mt-8 flex items-center justify-between px-2 md:px-0">
            <h1 className="text-2xl font-bold">Your Passwords</h1>
            <button
              onClick={toggleShowSaved}
              className="bg-green-600 text-white px-3 py-1 rounded-full font-medium"
            >
              {showSavedPasswords ? 'Hide' : 'Show'}
            </button>
          </div>

          <div className="bg-green-300 pt-5 mt-4 rounded-xl border-4 border-green-500">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-green-500 text-left">
                <thead className="bg-green-700 text-white">
                  <tr>
                    <th className="px-6 py-3 text-sm font-medium">Site Name</th>
                    <th className="px-6 py-3 text-sm font-medium">Username</th>
                    <th className="px-6 py-3 text-sm font-medium">Password / Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-green-300 divide-y divide-green-500">
                  {saved.map((item, idx) => {
                    if (editingIdx === idx) {
                      return (
                        <tr key={idx} className="odd:bg-green-200">
                          <td className="px-6 py-4 align-middle">
                            <input
                              value={editWebsite}
                              onChange={e => setEditWebsite(e.target.value)}
                              className="w-full rounded-xl p-2 bg-white border border-green-300 focus:outline-none focus:ring-2 focus:ring-green-500"
                              aria-label={`Edit website for row ${idx}`}
                            />
                          </td>
                          <td className="px-6 py-4 align-middle">
                            <input
                              value={editUsername}
                              onChange={e => setEditUsername(e.target.value)}
                              className="w-full rounded-xl p-2 bg-white border border-green-300 focus:outline-none focus:ring-2 focus:ring-green-500"
                              aria-label={`Edit username for row ${idx}`}
                            />
                          </td>
                          <td className="px-6 py-4 align-middle">
                            <div className="flex items-center gap-3">
                              <input
                                value={editPassword}
                                onChange={e => setEditPassword(e.target.value)}
                                className="flex-1 rounded-xl p-2 bg-white border border-green-300 focus:outline-none focus:ring-2 focus:ring-green-500"
                                aria-label={`Edit password for row ${idx}`}
                              />
                              <button
                                type="button"
                                onClick={saveEdit}
                                className="px-3 py-1 bg-green-600 text-white rounded-full text-sm hover:bg-green-700 transition"
                                aria-label={`Save edits for ${item.website}`}
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={cancelEdit}
                                className="px-3 py-1 bg-gray-200 text-gray-800 rounded-full text-sm hover:bg-gray-300 transition"
                                aria-label="Cancel edit"
                              >
                                Cancel
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    }

                    return (
                      <tr key={idx} className="odd:bg-green-200">
                        <td className="px-6 py-4 align-middle">
                          <div className="font-bold text-lg">{item.website}</div>
                        </td>
                        <td className="px-6 py-4 align-middle">
                          <div className="flex items-center gap-3">
                            <div className="text-lg">{item.username}</div>
                            <button
                              type="button"
                              onClick={() => copyToClipboard(item.username, idx, 'username')}
                              className="px-2 py-1 bg-green-500 text-white rounded-full text-sm hover:bg-green-600 transition duration-150"
                              aria-label={`Copy username for ${item.website}`}
                            >
                              {copied.idx === idx && copied.field === 'username' ? 'Copied!' : 'Copy'}
                            </button>
                            <button
                              type="button"
                              onClick={() => startEdit(idx)}
                              className="px-2 py-1 bg-yellow-400 text-white rounded-full text-sm hover:bg-yellow-500 transition duration-150"
                              aria-label={`Edit entry for ${item.website}`}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteEntry(idx)}
                              className="px-2 py-1 bg-red-500 text-white rounded-full text-sm hover:bg-red-600 transition duration-150"
                              aria-label={`Delete entry for ${item.website}`}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                        <td className="px-6 py-4 align-middle">
                          <div className="flex items-center gap-3">
                            <div className="text-lg">{showSavedPasswords ? item.password : '*********'}</div>
                            <button
                              type="button"
                              onClick={() => copyToClipboard(item.password, idx, 'password')}
                              className="px-2 py-1 bg-green-500 text-white rounded-full text-sm hover:bg-green-600 transition duration-150"
                              aria-label={`Copy password for ${item.website}`}
                            >
                              {copied.idx === idx && copied.field === 'password' ? 'Copied!' : 'Copy'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                  {saved.length === 0 && (
                    <tr>
                      <td colSpan="3" className="px-6 py-8 text-center text-gray-700">
                        No saved passwords yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default App
