/**
 * The balance readout component: one compact line under the composer card.
 */
import { useEffect, useState } from 'react'
import type { BalanceValue } from '@deepseek-ai/dsh-balance/types'
import type { RemoteResult } from '@deepseek-ai/dsh-typert-protocol'

/** Injected business face: the one verb the readout needs. */
export interface BalanceActions {
  /** Fetch the current account balance. */
  loadBalance: () => Promise<RemoteResult<BalanceValue>>
}

/** Readout state: loading, unavailable, or a live value. */
type BalanceState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; value: BalanceValue }

/** The balance dock entry: fetches once on mount and renders one compact line. */
export function BalanceLine({ loadBalance }: BalanceActions) {
  const [state, setState] = useState<BalanceState>({ status: 'loading' })

  useEffect(() => {
    let cancelled = false
    loadBalance().then((result) => {
      if (cancelled) return
      if (result.ok && result.value.available) {
        setState({ status: 'ready', value: result.value })
      } else {
        setState({ status: 'error' })
      }
    }, () => {
      if (!cancelled) setState({ status: 'error' })
    })
    return () => { cancelled = true }
  }, [loadBalance])

  if (state.status === 'loading') return <span>余额加载中…</span>
  if (state.status === 'error') return <span>余额不可用</span>
  const { currency, totalBalance, grantedBalance, toppedUpBalance } = state.value
  const symbol = currency === 'CNY' ? '¥' : `${currency} `
  return (
    <span title={`granted ${grantedBalance} · topped up ${toppedUpBalance}`}>
      余额 {symbol}{totalBalance}
    </span>
  )
}
