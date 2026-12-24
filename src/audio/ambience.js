// Local selected track. Browsers require a user gesture before audible playback,
// so the Enter button starts the track within that gesture.
let player = null

function ensurePlayer() {
  if (player) return player
  player = new Audio('/audio/Purple%20Olivia.mp3')
  player.loop = true
  player.preload = 'auto'
  player.volume = 0.8
  player.addEventListener('error', () => console.warn('[music] Could not load /audio/Purple Olivia.mp3'))
  return player
}

export function setAmbience(on) {
  const audio = ensurePlayer()
  if (on) audio.play().catch((error) => console.warn('[music] Playback blocked:', error))
  else audio.pause()
}

export function startMuted() {
  ensurePlayer().load()
}
