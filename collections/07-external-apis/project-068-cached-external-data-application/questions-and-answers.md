# Project 68 — Questions and answers

## 1. Why is a failed request not cached?

_concept · mc_

- A) So the next run tries again instead of repeating the failure for hours
- B) Errors are too large
- C) CacheService refuses errors
- D) To save quota

**Answer:** A) So the next run tries again instead of repeating the failure for hours

**Explanation:** Outages are temporary.

**Common misreading:** Caching everything is not always faster.

**Related concept:** What to cache · code section `h3`

## 2. Why must the code still work when a cache entry is missing?

_concept · mc_

- A) Apps Script can remove entries before their TTL
- B) Keys expire at midnight
- C) Only one user can read it
- D) Sheets clears it

**Answer:** A) Apps Script can remove entries before their TTL

**Explanation:** Best effort.

**Common misreading:** A cache is not storage.

**Related concept:** Cache semantics · code section `h2`

## 3. What is the longest time to live for a CacheService entry?

_method · mc_

- A) 21600 seconds (6 hours)
- B) 24 hours
- C) 7 days
- D) Forever

**Answer:** A) 21600 seconds (6 hours)

**Explanation:** Documented maximum.

**Common misreading:** Use a sheet or properties for longer.

**Related concept:** TTL · code section `h3`

## 4. What can a cache value be?

_method · mc_

- A) Text (use JSON.stringify for objects)
- B) Any object
- C) A Range
- D) A Blob

**Answer:** A) Text (use JSON.stringify for objects)

**Explanation:** Strings only.

**Common misreading:** Objects must be serialized.

**Related concept:** Values · code section `h4`

## 5. cacheKey("LISBON", "pt") returns what?

_prediction · predict_

**Answer:** geo:lisbon|PT

**Explanation:** Lower-case name, upper-case country.

**Common misreading:** Case would otherwise split the cache.

**Related concept:** Keys · code section `h1`

## 6. Ten rows, four unique places, two already cached. How many requests?

_prediction · predict_

**Answer:** 2

**Explanation:** Unique misses only.

**Common misreading:** Not one per row.

**Related concept:** Misses · code section `h2`

## 7. Two different places show the same coordinates. What do you check first?

_debugging · mc_

- A) Whether the cache key includes everything that makes them different
- B) The API's documentation
- C) The TTL
- D) The menu

**Answer:** A) Whether the cache key includes everything that makes them different

**Explanation:** Key collisions.

**Common misreading:** The API answered correctly; the key did not.

**Related concept:** Debugging · code section `h1`

## 8. When should you use the user cache instead of the script cache?

_architecture · mc_

- A) When the cached data is personal to the user
- B) Always
- C) When the TTL is short
- D) Never

**Answer:** A) When the cached data is personal to the user

**Explanation:** The script cache is shared.

**Common misreading:** Shared caches can leak data between users.

**Related concept:** Scope · code section `h2`

## 9. Complete the call that stores a value for ten minutes: cache.put(key, value, ____)

_modification · complete_

**Answer:** 600

**Explanation:** Seconds.

**Common misreading:** Not minutes.

**Related concept:** TTL · code section `h3`

## 10. Which repeated lookup in your work would a cache help, and what key and TTL would you choose?

_transfer · short_

**Answer:** For example product prices (key price:<sku>, 1 hour), user names from an API (user:<id>, 6 hours), exchange rates (rate:<date>|<pair>, 6 hours).

**Explanation:** Same pattern.

**Common misreading:** TTL follows how often the data changes.

**Related concept:** Transfer · code section `h1`

**Self-assessment rubric:**

- Names a lookup
- Designs a key
- Chooses and justifies a TTL

