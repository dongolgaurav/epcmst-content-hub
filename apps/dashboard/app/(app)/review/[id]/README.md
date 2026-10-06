# Review draft

## Purpose
Lets Max read one draft and approve it, edit it then approve it, or reject it.

## Who uses it
Max.

## Inputs
- The draft ID from the web address.
- The draft's title, body, target keywords, social variants and perspective section.
- Max's optional one-line take, and an optional reason for rejecting.

## Outputs
- A review record: approved, changes requested, or rejected.
- After approval: the message "Approved. Your page is ready to publish."
- After approval and a publish: a publish record and the exported file.

## How it works
1. The page opens the draft and checks it can be shown.
2. The left side shows the editable draft. The right side shows social variants, target keywords and whether the perspective section is filled in.
3. Max can add a one-line take. The draft's perspective section is then rewritten. This step is optional.
4. Max chooses APPROVE, EDIT, or REJECT. REJECT can include a reason.
5. APPROVE records an approval. Publishing is a separate step, and only approved drafts can be published.

## Data touched
- content_item (read and update)
- review (write)
- social_variant (read)
- publish_record (write, on publish)

## States
- Empty: "This draft is not available. It may have been removed."
- Loading: "Opening draft…"
- Failed: "This draft could not be opened. Try again in a moment."

## Status
design done (step 4). Reads the draft, shows the perspective check and social posts. Approve, edit and reject are shown but disabled until the next step.
