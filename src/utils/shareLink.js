export function encodePlanToUrl(inputs, whatIf) {
  const payload = { inputs, whatIf }
  const json = JSON.stringify(payload)
  const bytes = new TextEncoder().encode(json)
  let binary = ''
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  const encoded = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
  const url = new URL(window.location.href)
  url.searchParams.set('plan', encoded)
  return url.toString()
}

export function decodePlanFromUrl() {
  try {
    const params = new URLSearchParams(window.location.search)
    const raw = params.get('plan')
    if (!raw) return null
    const base64 = raw.replace(/-/g, '+').replace(/_/g, '/')
    const binary = atob(base64)
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i)
    }
    const json = new TextDecoder().decode(bytes)
    const parsed = JSON.parse(json)
    if (parsed && parsed.inputs && parsed.whatIf) {
      return parsed
    }
  } catch {
    return null
  }
  return null
}
