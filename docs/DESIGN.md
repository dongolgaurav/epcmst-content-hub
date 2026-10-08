# EPCMst Content Hub: design spec

Source of truth for the Dashboard (admin Desk) and the public News Hub. A working visual prototype is in `design-reference.html` (open it in a browser). Where this file and the prototype disagree, this file wins.

## Rules
- Layout, type, spacing and components come from this spec.
- Colours come from the project's brand tokens. Never hard-code a colour. The hex values below are fallbacks that show what each role looks like, and exist only so the roles are clear.
- Support light and dark through the tokens (`prefers-color-scheme`).
- Every screen works at 400px wide with no sideways scrolling. Side gutter is 16px at all widths.
- Numbers that line up in columns use tabular figures.
- Keyboard focus is always visible (2px accent outline, 2px offset).

## Colour roles (map each to a brand token)
| Role | Use | Fallback light | Fallback dark |
|---|---|---|---|
| bg | page background | #F3F4F2 | #121715 |
| surface | cards, panels | #FFFFFF | #1A211F |
| ink | text, strong borders | #16201D | #E8ECE9 |
| muted | secondary text, hints | #5E6B66 | #97A39D |
| line | hairlines, input borders | #D9DDD9 | #2D3733 |
| accent | primary buttons, links, gate highlight | #C9501C | #EE7A47 |
| accent-soft | gate stage tint, selected row | #F8E4DA | #3A241A |
| good / good-soft | published, approve | #1E7A4F / #DDF0E5 | #58C48C / #18342A |
| warn / warn-soft | in review, notices | #9A6A00 / #F6EACB | #E3B650 / #3A3016 |
| bad / bad-soft | errors, rejected | #B3261E / #F7DEDB | #F08A82 / #3F1F1C |

## Type
- Display: Barlow Condensed 500/600/700. Headings, big numbers, brand name.
- Body: IBM Plex Sans 400/500/600, 14px, line-height 1.5.
- Data: IBM Plex Mono 400/500. Labels, dates, scores, chips. 11 to 12px, uppercase labels get 0.04 to 0.08em letter spacing.
- Sizes: page title 34px, hub title 36px, article title 40px, panel heading (h2) 22px uppercase with 0.06em spacing, card title 26px, stage and KPI numbers 28 to 34px.
- Body text is never wider than 68 characters.

## Shape
- No rounded corners and no shadows. Structure comes from 1px hairlines in `line`.
- Page header: brand name left, section tabs and user right, with a 2px `ink` rule under it.
- Tabs: a 1px `ink` bordered group. Active tab is filled `ink` with `bg` text.
- Buttons: 1px `ink` border, transparent. Primary is filled `accent`. Approve is filled `good`. Small buttons are 12px with 4px 10px padding. Disabled is 40% opacity.
- Pills: mono 11px uppercase, 1px currentColor border, tinted soft background.

## Dashboard (replaces the current dashboard)
Top to bottom:
1. Header with tabs: "Desk" and "Public hub". Signed-in email and Sign out.
2. Flash line for success or error (3px left border, `good` or `warn` tint).
3. **Pipeline strip**: four equal cells in one bordered row. Each cell has a mono uppercase label, a 34px display number, and a one-line caption.
   - 1 Signals matched ("found by search")
   - 2 Drafted by AI ("articles written")
   - 3 Human gate ("waiting for approval"), cell tinted `accent-soft`, label in `accent`
   - 4 Public hub ("live articles")
   Below 860px it becomes two by two.
4. **Scorecards**: three cards in a row (stack on mobile): review time per article (target under 15 min), keyword coverage (target 80%), approval rate. Each has a label, a 28px number, a mono target line, and a 6px progress bar (`good`, or `warn` when under target).
5. **Two columns** (5fr / 6fr, stack below 860px):
   - Left panel "Signal queue": a "Scan now" small primary button in the heading row. Keyword chips (mono 12px, 1px border, an x button to remove). An add-keyword input with an Add button. Then the signal list: each row has a mono meta line (source, date, relevance score), a bold headline with a small "source" link, a muted two-line summary, matched-keyword chips, and Draft / Dismiss buttons (or "Open draft" once drafted). Selected row is tinted `accent-soft`. Last, an activity log in mono 12px muted.
   - Right panel "Review gate": a status pill ("awaiting approval"), the source link, an editable title field, an editable article textarea (min height 260px), a four-item checklist box, then buttons Approve and publish (enabled only when all four are ticked and also enforced on the server), Save edits, Redraft, Reject. The perspective section and target keyword checks appear in the checklist box as extra items. When nothing is selected show a dashed-border empty state: "Pick a signal and choose Draft. Nothing reaches the public hub until a person approves it."
6. Checklist items: every claim traces to the source; no figures or names the source does not contain; tone is professional and neutral; nothing confidential about a client or project.

## News Hub (replaces the current hub)
1. Same header. Tabs hidden for readers who are not admins.
2. A bordered block. Top part: mono accent eyebrow "EPCMst · Insights", a 36px display title, one muted line saying every article was approved by a named reviewer.
3. Optional topic filter: a row of chips under the title (All, then one chip per topic). Active chip is filled `ink`.
4. Article list inside the block, separated by hairlines. Each item: mono meta line (date, topics), 26px display title as a link, a two-line excerpt (max 68ch), a "Read article" link.
5. Empty state: dashed border, "Nothing published yet. Check back soon."
6. **Article page**: back link, mono eyebrow with date, 40px display title, body paragraphs (max 68ch), the "Our perspective" callout (`accent-soft` background, 3px `accent` left border, mono label), then two small notes under a hairline: the AI-assistance and human-review disclosure, and the source link. Related stories (up to three, same list-item style) and the call-to-action band come after.

## Components to build once and reuse
Header, Tabs, Button (primary / good / default / small), Pill, Chip, Panel (heading row + body), StageStrip, Scorecard, SignalRow, ReviewChecklist, PostListItem, PerspectiveCallout, EmptyState, Flash.

## Don't
- No gradients, shadows, rounded cards, emoji or icon decoration.
- No colours outside the token roles above.
- No hiding the human gate: nothing publishes without the approval checklist.
