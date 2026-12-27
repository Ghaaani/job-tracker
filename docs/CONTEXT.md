# Working with the application board

A job search has two different review tasks. After sending a résumé you need to record the date and position quickly. Before a call you may need to compare notes from several companies. Both tasks use the same application record.

## Daily workflow

1. Press **Add application**. **Applied on** defaults to the computer's calendar day. For a past application, choose the date on which you submitted it. A link without `https://` gets it added.
2. Press a stage total at the top to focus on it. Press it again or use **Clear filters** to return to all applications. Search narrows company names and positions, and the count beside the heading describes the visible records.
3. Move an application by choosing a new stage on its card, in **Board** or **List**. On a computer you can also drag the card. With a keyboard, focus the card, press Space, use the arrow keys and press Space again. If a move can't be saved, the card goes back and a message says so.
4. **Edit** opens every field. Closing a changed form asks before it discards anything.
5. Expand **Application analytics** for the whole account. Stage totals include records hidden by search. **Newest first** and **Oldest first** use the time the record was created, so editing the application date does not change that order.

A phone opens on the list and a wider screen on the board. Both layouts are available on every screen.

## What persists

Laravel stores the record, its owner, application link and date. The browser keeps the current search, sort and layout until a refresh. Changes made on another device appear after a refresh. Moving a card sends only its new stage, so it never overwrites notes edited elsewhere.

If the applications can't be loaded, the page says so and offers **Try again**. An empty board means that the account has no applications.

## Design references and verification

[Jobify](https://github.com/Esg450/Jobify) and [Job Application Tracker](https://github.com/Rhed-Dev/job-application-tracker) informed the choice of a board, a compact alternative and a separate analytics view. The two views share one card, one form, one query result and one API. This keeps the application's existing stages and avoids duplicate records.

To check a change, create an entry dated yesterday, switch to List and edit its date and stage. Reload in a different time zone. Confirm that the date stays on the same day, the new stage total increases, and filtering to the old stage hides the entry. Delete the test record when finished.
