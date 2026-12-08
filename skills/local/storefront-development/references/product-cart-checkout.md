# Product, Cart, and Checkout

## Storefront baseline

Build a usable document before enhancement: links navigate, forms submit,
labels identify controls, and content stays understandable without JavaScript
where the platform permits. Do not copy another storefront's palette, spacing,
classes, or JavaScript architecture.

- **Store shell.** Keep header, search, account, locale/market, and cart entry
  predictable between routes. Navigation disclosure uses a button with state, a
  bounded panel, Escape, outside-dismiss where appropriate, focus return, and no
  hover-only path. Mobile is a designed transformation, not desktop navigation
  behind an unlabeled hamburger.
- **Collection and search.** Render a useful result list in server HTML where
  possible. Keep result count, sort, active filters, clear-all, and
  loading/error/zero-result states in the list's ownership boundary. Product
  cards stay comparable at realistic title, price, badge, rating, and
  availability lengths; reserve image and price geometry. A promotional tile
  stays identifiable as merchandising and cannot alter counts, filtering,
  keyboard order, or pagination. A filter sidebar may become a sheet on narrow
  screens; preserve the active-filter count and clear-all.
- **Product detail.** Keep title, current price and basis, selected options,
  availability, fulfilment, and purchase action in one data boundary so a
  variant response cannot update only part of the decision. Variant controls use
  real input/button/select semantics with readable labels; swatches need text
  equivalents; long option sets may use a select. Gallery thumbnails,
  pagination, zoom, video, and model controls are explicit and
  keyboard-operable; swipe, drag, and hover are enhancements. Sticky purchase
  controls keep enough product, variant, and price context and never cover
  errors or material terms.
- **Cart drawer.** Optional. If used, it is a dialog with an accessible name,
  focus containment and return, Escape, and a full cart route fallback. Keep
  recommendations below unresolved cart state and the checkout action.
- **Resilient enhancement.** Predictive search keeps an ordinary search route;
  quick add defers to the PDP when material options are unresolved; filters
  preserve URL/query semantics; gallery controls keep buttons and labels; cart
  mutations reconcile from backend results; animations use transform/opacity,
  respect reduced motion, and never delay a purchase decision. Each enhancement
  owns its loading, empty, unavailable, error, pending, conflict, success,
  keyboard, focus, announcement, and cleanup behavior.
- **Baseline acceptance.** JavaScript failure leaves an understandable product
  and a safe route forward; price, availability, selected configuration, and
  action cannot drift apart; narrow layouts keep the decision sequence without
  clipping or covered controls; secondary reviews, recommendations, tracking,
  chat, and rich media never block product identity, price, availability, and
  the primary action.

## Product selection

Represent selected options separately from resolved merchandise. Resolve to a
variant/merchandise ID only when the combination exists. Derive action state:

- purchasable: valid ID and currently available
- sold out: valid combination, no purchasable inventory
- unavailable: option combination does not exist
- pending/unknown: inventory or price cannot yet be confirmed

Do not silently switch the buyer to another variant. Preserve the attempted
selection and explain what must change.

## Add to cart transaction

1. Validate merchandise, quantity rules, selling plan, and required properties.
2. Mark the initiating control pending and prevent accidental repeat submission.
3. Submit through the stack's authoritative cart mutation.
4. Handle transport errors and structured business/user errors separately.
5. Reconcile cart lines, count, discounts, and estimated cost from the response.
6. Announce success or error; retain focus unless opening a deliberate dialog.
7. If opening a cart drawer, focus its meaningful heading/close or first action
   and restore focus to the initiator on close.

Optimistic feedback may show pending intent, but never fabricate confirmed
inventory, discount, or totals. Keep a non-JavaScript product form path on
hosted themes and wherever the architecture supports progressive enhancement.

## Quantity and line identity

Use the platform's line key/ID when properties, selling plans, bundles, or price
differences can split the same variant into multiple lines. Enforce displayed
minimum, maximum, and increment rules, but still handle server rejection because
inventory and rules can change concurrently.

## Cart persistence

Keep one cart ID/session owner and define creation, restoration, expiry, buyer
identity changes, locale/market changes, completion, logout, and invalid-cart
recovery. Never expose cart secrets in shareable URLs, analytics, logs, or public
markup.

## Checkout handoff

Checkout is a backend boundary, not a client-side success state. Before
navigating, resolve the current checkout target, surface blocking cart errors,
and preserve buyer/market context as the platform requires. Treat displayed cart
costs as estimated when checkout can recalculate tax, shipping, discounts,
currency, or inventory.

Accelerated checkout/Buy now may bypass cart review and apply platform-specific
wallet or buyer context. Place it as a distinct optional path and preserve the
ordinary Add to cart path. Do not recolor branded payment buttons or reproduce
them with fake controls.
