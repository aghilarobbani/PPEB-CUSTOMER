import { useEffect, useState } from 'react'

/**
 * Jam yang mengikuti server (PRD 5.4 no. 5): selisih jam perangkat dihitung dari `server_now`
 * pada saat respons diterima (`receivedAt`, mis. dataUpdatedAt TanStack Query), lalu berdetak per `tickMs`.
 */
export function useServerClock(serverNow: string | undefined, receivedAt: number, tickMs = 30_000): number {
  const [deviceNow, setDeviceNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = window.setInterval(() => setDeviceNow(Date.now()), tickMs)
    return () => window.clearInterval(timer)
  }, [tickMs])

  const offset = serverNow ? Date.parse(serverNow) - receivedAt : 0
  return deviceNow + offset
}
