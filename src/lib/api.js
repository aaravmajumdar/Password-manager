import { encryptVaultPayload, decryptVaultPayload } from './crypto'

export async function createVaultItem(passphrase, { website, username, password }) {
  const enc = await encryptVaultPayload(passphrase, { username, password })
  const res = await fetch('/api/vault', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ site: website, enc })
  })
  if (!res.ok) throw new Error('Failed to create vault item')
  const doc = await res.json()
  return doc
}

export async function fetchVaultItems(passphrase) {
  const res = await fetch('/api/vault', { credentials: 'include' })
  if (!res.ok) throw new Error('Failed to load vault items')
  const docs = await res.json()
  const out = []
  for (const d of docs) {
    try {
      const secret = await decryptVaultPayload(passphrase, d.enc)
      out.push({ _id: d._id, website: d.site, username: secret.username, password: secret.password })
    } catch (e) {
      out.push({ _id: d._id, website: d.site, username: '••••', password: '••••' })
    }
  }
  return out
}

export async function deleteVaultItem(id) {
  const res = await fetch(`/api/vault/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    credentials: 'include'
  })
  if (!res.ok) throw new Error('Failed to delete vault item')
  return true
}

export async function updateVaultItem(passphrase, id, { website, username, password }) {
  const enc = await encryptVaultPayload(passphrase, { username, password })
  const res = await fetch(`/api/vault/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ site: website, enc })
  })
  if (!res.ok) throw new Error('Failed to update vault item')
  const doc = await res.json()
  return doc
}

