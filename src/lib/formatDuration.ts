const padded = (value: number) => String(value).padStart(2, '0')

/** Formats seconds as m:ss, widening to h:mm:ss for a game past an hour. */
export const formatDuration = (totalSeconds: number) => {
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = padded(totalSeconds % 60)
  return hours > 0
    ? `${hours}:${padded(minutes)}:${seconds}`
    : `${minutes}:${seconds}`
}
