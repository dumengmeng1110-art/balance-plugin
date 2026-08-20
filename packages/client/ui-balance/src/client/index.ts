/**
 * Balance surface plugin, browser half: a compact readout under the composer
 * card, on the conversation.composer.dock strip. The balance value arrives
 * through the generated Balance Remote API; this plugin owns no store.
 */
import type { ClientContext } from '@deepseek-ai/dsh-client-runtime/client'
// Type-only: pulls the generated Remote API and ctx.remote merge through the Client assembly boundary.
import type {} from '@deepseek-ai/dsh-api-remotes/client'
// Type-only: pulls the ui-conversation SlotMap merge (the composer.dock entry).
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client'
import { BalanceLine } from './BalanceLine.tsx'
import type { BalanceActions } from './BalanceLine.tsx'

export { BalanceLine } from './BalanceLine.tsx'
export type { BalanceActions } from './BalanceLine.tsx'

/** Required services for the balance dock entry. */
export const inject = ['slots', 'remote', 'remote.balance']

/**
 * Client plugin body: the balance dock entry under the composer.
 * @param ctx - client root context.
 */
export function apply(ctx: ClientContext): void {
  ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
    name: 'conversation.composer.dock',
    id: 'balance',
    order: 1,
    inject: (): BalanceActions => ({
      loadBalance: () => ctx.remote.balance.get(),
    }),
  }, BalanceLine))
}
