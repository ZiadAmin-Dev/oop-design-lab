# Reliability and Async Quick Reference

| Concern | What it means | Design response | TypeScript hint |
|---|---|---|---|
| Idempotency | Repeating a request gives the same result | Use an operation key and remember processed keys | Store key with the result; check before acting |
| Retry | Try a failed operation again | Retry only transient failures, with backoff and a limit | Do not retry validation errors |
| Timeout | Stop waiting after a bound | Put a limit on every external call | `CancellationToken`, `CancellationTokenSource` |
| Circuit breaker | Stop calling a failing dependency for a while | Track failures; fail fast; allow a trial call later | Put it at the adapter boundary |
| Failure isolation | One failure does not corrupt other work | Boundaries and clear ownership of state | Keep domain state changes inside one use case |
| Race condition | Outcome depends on timing | Make shared state changes atomic | `lock`, immutable state, or concurrent collections |
| Concurrent updates | Two writers change the same state | Optimistic concurrency or explicit versioning | Version field checked before save |
| Async contract | Callers receive a `Task`, not a blocked thread | Use `async`/`Task` all the way through the boundary | Avoid sync-over-async wrappers |
| Events | Something happened and others may react | Publish after the state change is committed | Past-tense immutable records |

## Design order

1. Decide which failures are domain rules and which are infrastructure failures.
2. Define where a retry is safe — idempotency first, retry second.
3. Add timeouts and cancellation before adding concurrency.
4. Only then consider parallel work or distributed events.

## Common mistakes

- Retrying non-idempotent side effects such as payments.
- Hiding a timeout inside a domain object.
- Using a lock to protect an invariant that belongs inside the object.
- Returning `async void` outside event handlers.

## Related

- [Error handling](../../learning-path/10-backend-specific-design/01-error-handling/README.md)
- [Asynchronous design](../../learning-path/10-backend-specific-design/02-asynchronous-design/README.md)
- [Reliability and concurrency](../../learning-path/10-backend-specific-design/04-reliability-and-concurrency/README.md)
