# Animation patterns: what to animate on SaaS pages

Animate the product's own workflow as small live UIs, not decoration. Each pattern below says when to use it, how to build it light (HTML/CSS/SVG and a little JS, no video), and an example. Use real product steps and real numbers only; label illustrative data "Illustrative example". Every pattern needs a reduced-motion state (final state shown) and must keep its text in the HTML.

References: MailCheap (mailcheap.ai), MiroMiro (miromiro.app), WinAds (winads.app), ClipStyles (clipstyles.com), BugOtter (bugotter.com). Look, don't copy.

Optional, for React projects only: [React Bits](https://github.com/DavidHDev/react-bits) has 220+ animated components to study or adapt (MIT + Commons Clause: use them in a site, do not resell them).

## 1. Rotating phrase in the headline
- **When:** the product serves several audiences, competitors or outcomes, and one headline can't list them.
- **How:** stack the phrases in one inline-block slot; cycle with CSS keyframes (translateY + opacity) or a tiny JS timer; reserve the width of the longest phrase to avoid CLS; keep all phrases in the HTML (visually hidden list) for SEO; stop on reduced motion.
- **Example:** MailCheap's h1 rotates "83% cheaper than beehiiv / 75% cheaper than Mailchimp / 75% cheaper than Ghost".

## 2. Agent chat with tool-call chips
- **When:** the product works with AI agents (MCP, plugin, CLI, API).
- **How:** a chat window in HTML; user bubble, then tool-call rows (monospace chip with the tool name, a check mark, a short result with real numbers) that appear one by one with staggered CSS animation delays or an IntersectionObserver; final state visible without JS.
- **Example:** ClipStyles' "Ask for the edit. Watch Claude make it." lists checked steps such as start_project, cut, render with real numbers; MailCheap shows agent chips like create_campaign and schedule_campaign; BugOtter's MCP flow.

## 3. Live product mock that runs on the page
- **When:** the product has a queue, schedule or status that changes over time.
- **How:** a small UI card whose rows cycle states (queued, ready, posted) with CSS class toggles on a timer; pause when offscreen (IntersectionObserver) and when the tab is hidden.
- **Example:** WinAds' "Posting for you at 9:00" queue of posts marked "ready to post".

## 4. Draft landing in its destination
- **When:** the product produces something the customer sees elsewhere (an email in an inbox, a page in Google, a post in a feed).
- **How:** two HTML mockups; animate the produced item sliding or fading into the destination list with transform; optional desktop/mobile toggle using real buttons.
- **Example:** MailCheap's editor draft landing in a phone's Gmail inbox, with a Desktop/Mobile toggle.

## 5. Before/after toggle or table
- **When:** the value is clearest as a contrast (without vs with the product).
- **How:** two real buttons with aria-pressed switching a class on a container; crossfade with opacity; or a side-by-side table with real values. Both states' text stays in the HTML.
- **Example:** MiroMiro's "Rebuilt from a screenshot" vs "Copied with MiroMiro" table (font, button color, hover, mobile size); ClipStyles' before/after reels.

## 6. List or ranking that reorders
- **When:** the product changes a position: search rankings, leaderboards, inbox priority, task order.
- **How:** absolutely position rows or use FLIP: measure row height, translate rows with transform as scroll progress or a toggle changes; highlight the protagonist row.
- **Example:** Serpkin light demo: the founder's result climbs a SERP from #11 to #4 as the mission ships (illustrative).

## 7. Chart that draws on scroll
- **When:** the product's result is a trend (clicks, revenue, views).
- **How:** SVG path with stroke-dasharray/stroke-dashoffset animated by scroll progress (CSS scroll-driven animation or JS); pins or labels fade in at milestones; include a data table or text summary for accessibility.
- **Example:** Serpkin's illustrative clicks chart with pins where missions shipped; MailCheap's stats.

## 8. Stats counting up
- **When:** a few real key numbers deserve emphasis.
- **How:** JS counter with requestAnimationFrame and ease-out, triggered once by IntersectionObserver; render the final number in HTML so no-JS and reduced motion show it.
- **Example:** MailCheap's delivery rate, emails delivered and subscriber counts.
- **Optional:** [NumberFlow](https://github.com/barvian/number-flow) (MIT) rolls single digits when a value changes after a click, such as a price: for React, Vue, Svelte or plain JS.

## 9. Progress bar or import counter
- **When:** the product processes a batch (import, scan, crawl, render).
- **How:** a CSS width/scaleX transition on a bar plus a counter; show the real totals at the end ("15,688 rows, 15,541 imported").
- **Example:** MailCheap's CSV import progress; Serpkin's scan ("pages checked, 3 fixes worth making").

## 10. Step meter
- **When:** the product works in stages (warmup, onboarding, verification).
- **How:** segmented bar; fill segments in sequence with CSS transitions; label the current step ("Step 2 of 3").
- **Example:** MailCheap's deliverability "New contacts in steps... Step 2 of 3".

## 11. Live log or terminal
- **When:** developer products, APIs, agents.
- **How:** monospace lines revealed one by one (CSS steps or staggered delays); status codes colored; keep lines as HTML text.
- **Example:** MailCheap's "POST /api/v1/contacts 201" log adding contacts; Serpkin's illustrative Claude Code session (/serpkin:next, /serpkin:check).

## 12. Path or flow that draws itself
- **When:** a workflow with steps, branches or automations.
- **How:** SVG path with stroke-dashoffset tied to scroll; nodes light up as the line reaches them.
- **Example:** MailCheap's automation path; a "follow one item through" flow like ClipStyles' clip journey.

## 13. Heat chart
- **When:** the product finds a best time, place or segment in a grid.
- **How:** CSS grid of cells; animate background-color or opacity in a wave; highlight the best cell with a label.
- **Example:** MailCheap's best-time-to-send heat chart ("Sunday around 9 AM").

## 14. Pricing slider
- **When:** usage-based pricing.
- **How:** a native range input driving the displayed tier and price; show real prices only.
- **Example:** MailCheap's "Emails a month" slider.

## 15. Small live widgets per feature
- **When:** a feature grid where each feature can be shown instead of described.
- **How:** one tiny working widget per card (swatch, tooltip, easing preview), CSS/SVG only.
- **Example:** MiroMiro's token swatch, inspector tooltip and animation-easing preview; the page itself is a live demo with "drag from the design to its code".

## 16. Copyable one-line install or connect prompt
- **When:** setup is one command or prompt.
- **How:** code block plus a Copy button (navigator.clipboard with fallback); show "Copied" feedback.
- **Example:** WinAds' one-line connect prompt; ClipStyles' install message; Serpkin's "claude mcp add --transport http serpkin https://serpkin.com/api/mcp".

## 17. Kinetic type and scroll reveals
- **When:** scene headlines in story pages.
- **How:** split headings into lines or words (keep the full text in the DOM), reveal with transform/opacity via CSS view() timelines (see [motion-rules.md](motion-rules.md)); never delay the hero headline.

## 18. Product film tied to the scroll
- **When:** L4 and L5 only, when one object or place changes shape or view and that change is the signature move.
- **How:** WebP or AVIF frames on a canvas, loaded coarse to fine, neighbours blended, with a separate 9:16 film for phones. Trial-encode 5 frames and check the total before you make the rest. Budget, code and the still version: [frame-sequence-scrub.md](frame-sequence-scrub.md).
- **Example:** AirPods Pro 3's product page.

## Choosing
Pick 3-6 patterns that map to real steps of the product's workflow, and make one of them the screenshot moment. More patterns make the page busier, not more immersive.
