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
- A review record: approved or rejected.
- Saved edits to the title and body, when Max chooses Save changes.
- After approval: the message "Approved. Your page is ready to publish."
- After approval and a publish: a publish record and the exported file.

## How it works
1. The page opens the draft and checks it can be shown.
2. The left side shows the editable draft. The right side shows social variants, target keywords and whether the perspective section is filled in.
3. Max edits the title and body, and writes his own words under the "Our perspective" heading. A one-line take and a reason for rejecting are optional.
4. Max chooses APPROVE, SAVE CHANGES, or REJECT. All three run on the server. The buttons stay pinned to the bottom of the screen while the draft is read; on a phone they sit side by side and SAVE CHANGES reads SAVE.
5. APPROVE first checks the draft has a keyword, a perspective of at least 40 characters, and a source link. If not, it says what is missing and changes nothing. If it passes, the approval is recorded and Max returns to the Inbox. Publishing is a separate step, and only approved drafts can be published.

## Data touched
- content_item (read and update)
- review (write)
- activity (write)
- app_user (the signed-in person's own row, created if missing)
- social_variant (read)
- publish_record (write, on publish)

## States
- Empty: "This draft is not available. It may have been removed."
- Loading: "Opening draft…"
- Failed: "This draft could not be opened. Try again in a moment."
- Already decided: the buttons are hidden and a banner says approved, rejected or published.
- Approve refused: a plain message lists what to add. The draft is unchanged.

## Status
working. Approve, Save changes and Reject are live. Publishing is not built here.
