---
'@ankhorage/navigator': patch
---

Resolve the root entry through pathless navigator groups: when the root initial route is a pathless group whose nested initial route owns the public root `/`, generation materializes that route as the group's `index` module without a self-redirect, and validation and generation resolve the same entry. Nested public paths other than `/` redirect from the root index, and competing index routes are rejected.
