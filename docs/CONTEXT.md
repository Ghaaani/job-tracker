# Working with the application board

A job search has two different review tasks. After sending a résumé you need to record the date and position quickly. Before a call you may need to compare notes from several companies. Both tasks use the same application record.

## Daily workflow

1. Add a company and position. **Applied on** defaults to the computer's calendar day. For a past application, choose the date on which you submitted it.
2. Click a stage total to focus on it. Select it again or use **Clear filters** to return to all applications. Search narrows company names and positions. The result count describes the visible records.
3. Use **Board** to move cards between stages. On a phone or with a keyboard, **List** and **Edit** let you change the same status without dragging. Save before opening another card. The **Open Application** link appears for web URLs.
4. Expand **Application analytics** for the whole account. Stage totals include records hidden by search. The table order in List follows the sort control, which uses record creation time for newest and oldest. Editing the application date does not change creation time.

## What persists

Laravel stores the record, its owner, application link and date. The browser keeps the current search, sort and layout until a refresh. A refresh also discards an unsaved edit. If an edited card disappears, clear the stage filter and check whether the new status now places it in a different column. If an update fails, reload before retrying.

## Design references and verification

[Jobify](https://github.com/Esg450/Jobify) and [Job Application Tracker](https://github.com/Rhed-Dev/job-application-tracker) informed the choice of a board, a compact alternative and a separate analytics view. The two views share one editor, one query result and one API. This keeps the application's existing stages and avoids duplicate records.

To check a change, create an entry dated yesterday, switch to List and edit its date and stage. Reload in a different time zone. Confirm that the date stays on the same day, the new stage total increases, and filtering to the old stage hides the entry. Delete the test record when finished.
