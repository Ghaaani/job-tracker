# Roadmap

Job Tracker is the first module of AI Career Assistant. One module is finished and accepted before the next one starts. **Built** means that the code is here and tested. **Planned** means that no code exists.

| Module | Status | Depends on |
| --- | --- | --- |
| 1. Job Tracker | Built and tested, not yet deployed and checked | |
| 2. Job description analyzer | Planned | 1 online, an AI service chosen |
| 3. ATS match analyzer | Planned | 2 and a stored Master CV from 10 |
| 4. CV optimizer | Planned | 3 |
| 5. Cover letter generator | Planned | 2 and a Master CV |
| 6. Company research | Planned | 1, a source for current facts |
| 7. Interview preparation | Planned | 2 and a Master CV |
| 8. Analytics dashboard | Started: totals and two charts | A history of stage changes |
| 9. n8n automation | Planned | 2, 4, 5 and 10 |
| 10. Document manager | Planned | Private file storage |

The first part of module 10, storing one Master CV privately, has to come before module 3.

## Version 1.1: online and safe to share

- Choose lasting storage for the database and deploy both services with the [deployment guide](DEPLOYMENT.md).
- Password reset and change, data export and account deletion.
- **Done when** the deployment checks pass online, data survives a redeploy, and a backup has been restored once.

## Version 2.0: job description analyzer

- Paste a job description into an application. Store required and preferred skills, technologies, responsibilities, keywords, seniority and languages.
- The user can correct every result. The original text is kept.
- **Done when** a set of saved sample descriptions gives checked results, broken or hostile text cannot change the instructions, each account has a usage limit, and a failed request never loses the text.
- Fetching a description from a web address stays out until it is clear that it is allowed and reliable.

## Version 2.1: Master CV and match

- Upload one CV, private to its owner, with size and type checks and real deletion.
- Compare it with an analysis. Every matched skill points to the line in the CV that proves it.
- **Done when** the score has a written definition and no suggestion claims a skill that the CV lacks.

## Version 3.0: documents

- CV optimizer and cover letter, edited by the user before a PDF is made. Versions are kept.
- **Done when** a check blocks employers, dates or skills that are not in the Master CV, and text can be copied out of the PDF.

## Version 3.1: preparation and insight

- Company research with sources and dates. Interview questions for junior roles and Ausbildung, based on the CV and the job.
- A history of stage changes, then response rate, interview rate and a timeline, each with a written definition.

## Version 4.0: automation

- n8n workflow: analyze, write documents, save them, update the tracker, set a reminder.
- **Done when** every step can be repeated without duplicates, failures are visible, and nothing is sent or paid for without the user's approval.
