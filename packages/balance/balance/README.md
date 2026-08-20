# @deepseek-ai/dsh-balance

DeepSeek account balance readout for the DeepSeek Harness.

Host-side Typert Remote service exposing one method, `balance/get`, that resolves
the configured `DEEPSEEK_API_KEY` credential and reads `https://api.deepseek.com/user/balance`.
The browser surface lives in [`@deepseek-ai/dsh-client-ui-balance`](../../client/ui-balance).
