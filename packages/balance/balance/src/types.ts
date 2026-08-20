/**
 * Public balance value vocabulary for the DeepSeek account readout.
 * This module contains types only so generated Remote clients can consume it
 * without importing Host runtime code.
 * @module @deepseek-ai/dsh-balance/types
 */

/** One DeepSeek account balance readout. */
export interface BalanceValue {
  /** Whether the balance endpoint answered with a usable readout. */
  readonly available: boolean
  /** ISO currency code, e.g. `CNY`. */
  readonly currency: string
  /** Total balance as a decimal string. */
  readonly totalBalance: string
  /** Granted (free-tier) balance as a decimal string. */
  readonly grantedBalance: string
  /** Topped-up (paid) balance as a decimal string. */
  readonly toppedUpBalance: string
  /** Human-readable reason while `available` is false. */
  readonly error?: string
}
