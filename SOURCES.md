# Source policy

Checked December 2026. API availability and redistribution rights are separate. Retain attribution and review changes to upstream terms before launch. All fetches use direct public APIs or explicit approved listing URLs. No authenticated browser scraping is used.

| Source | Implementation and policy |
| --- | --- |
| [Jobicy](https://jobicy.com/jobs-rss-feed) | Default public feed, 25 listings plus status batches of up to 100. Credit and link to Jobicy. No paid direct-link wallet. Published shared ceiling of 30 requests/second per IP. |
| [Arbeitnow](https://www.arbeitnow.com/blog/job-board-api) | Default free job-board feed, first page, credited source links. No numerical limit confirmed. Uses conservative caching. Reconfirm permitted scale with operator before expansion. |
| [Greenhouse](https://developers.greenhouse.io/job-board.html), [Lever](https://github.com/lever/postings-api), [Ashby](https://developers.ashbyhq.com/docs/public-job-posting-api) | Public read endpoints. Employer authorization is required by this deployment before activation. No blanket redistribution grant or universal rate limit assumed. Admin enters exact board token. Registry locations are observed example job locations and industries are manually grouped. An active ID does not imply a current vacancy or partnership. |
| [USAJOBS](https://developer.usajobs.gov/guides/terms-of-service) | Optional credentialed Search API for federal technology occupations. Use the registered email and key. Attribution and official announcement links are shown. Veyra is independent of OPM. Review [rate guidance](https://developer.usajobs.gov/guides/rate-limiting). |
| [Adzuna](https://developer.adzuna.com/docs/terms_of_service) | Disabled until explicitly licensed and configured. Account-specific limits apply. US IT listings only. Adzuna links retained. Salary estimates excluded. |
| [Remotive](https://github.com/remotive-com/remote-jobs-api) | Excluded because public API terms restrict signup-gated listings. |
| Employer pages | JobPosting JSON-LD supported for allowlisted paths only. No arbitrary URL fetch. No direct LinkedIn requests. |

Remote Work links to official program information for DataAnnotation, Outlier, Handshake AI, Alignerr, Mindrift, Mercor, TELUS Digital and RWS. These links are not job listings. No earnings, availability or admission is promised.
