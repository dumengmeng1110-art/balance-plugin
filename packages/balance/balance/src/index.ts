/**
 * DeepSeek account balance readout: a Typert Remote service that resolves the
 * configured `DEEPSEEK_API_KEY` credential and reads the balance endpoint.
 * @module @deepseek-ai/dsh-balance
 */

import { Context } from '@deepseek-ai/cordis'
import { credentialRef } from '@deepseek-ai/dsh-credentials'
import { Remote, TypertRemoteService } from '@deepseek-ai/dsh-typert-protocol'
import type { BalanceValue } from './types.ts'

export type * from './types.ts'

/** DeepSeek account balance endpoint. */
const BALANCE_URL = 'https://api.deepseek.com/user/balance'

/** Balance endpoint response envelope. */
interface BalanceResponse {
  balance_infos?: Array<{
    currency?: string
    total_balance?: string
    granted_balance?: string
    topped_up_balance?: string
  }>
}

declare module '@deepseek-ai/cordis' {
  interface Context {
    balance: BalanceService
  }
}

/** Build an unavailable readout carrying one stable reason. */
function unavailable(error: string): BalanceValue {
  return {
    available: false,
    currency: '',
    totalBalance: '',
    grantedBalance: '',
    toppedUpBalance: '',
    error,
  }
}

/**
 * Host-side balance service. Exposes one Remote method, `get`, that reads the
 * current balance for the configured `DEEPSEEK_API_KEY` credential.
 */
export class BalanceService extends TypertRemoteService {
  static inject = ['credentials']

  constructor(ctx: Context) {
    super(ctx, 'balance')
  }

  /** Read the DeepSeek account balance for the configured API key. */
  @Remote('get')
  async get(): Promise<BalanceValue> {
    const credential = await this.ctx.credentials.resolve(credentialRef('DEEPSEEK_API_KEY'))
    if (credential === undefined) return unavailable('no-api-key')
    try {
      const response = await fetch(BALANCE_URL, {
        headers: { Authorization: `Bearer ${credential.value}` },
      })
      if (!response.ok) return unavailable(`http-${response.status}`)
      const body = await response.json() as BalanceResponse
      const info = body.balance_infos?.[0]
      if (info === undefined) return unavailable('malformed')
      return {
        available: true,
        currency: info.currency ?? '',
        totalBalance: info.total_balance ?? '',
        grantedBalance: info.granted_balance ?? '',
        toppedUpBalance: info.topped_up_balance ?? '',
      }
    } catch {
      // Network, DNS, and JSON-parse failures collapse to one unavailable readout.
      return unavailable('fetch-error')
    }
  }
}

export default BalanceService
