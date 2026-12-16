# Governance

This is how OpenAggregate makes decisions today, and how that is meant to change as more people take part. It is a starting point. Changes to this file follow the process for rule changes below.

## Roles

**Contributors** are anyone who files an issue, comments, reviews or opens a pull request.

**Data reviewers** check data pull requests against their cited sources and approve them. Anyone with a record of careful reviews can be invited. We especially want people with field or lab standing: materials engineers, quarry QC technicians, DOT materials staff and LTAP or extension staff. A reviewer who works for a producer or seller says so in their profile or first review.

**Maintainers** merge pull requests, triage issues, manage releases and keep the rules. Hello Gravel is the maintainer today. The current maintainers are listed in [`.github/CODEOWNERS`](.github/CODEOWNERS).

## How decisions are made

- **Data, artwork, docs.** One approving review from someone who is not the author, and green CI. For data, the reviewer must have opened each cited source.
- **Disagreements about a value.** The published spec wins. If two public sources disagree, the record keeps both values with their sources rather than picking one. If the question is how to read a spec, the reviewer and author write down both readings in the pull request and a maintainer decides, citing the reason.
- **Schema, rules and licenses.** A maintainer opens a pull request that adds a numbered note to [`docs/project/decisions/`](docs/project/decisions/). It stays open at least seven days for comment. A maintainer merges it if no unresolved objection remains, or records why the objection was not taken.
- **Conduct.** Maintainers enforce the [Code of Conduct](CODE_OF_CONDUCT.md).

## Keeping the reference neutral

Hello Gravel sells aggregate. To keep the reference useful to everyone, including other suppliers:

- Records hold no prices, supplier names, product links or availability. Trade names are recorded as market usage, never as one company's product.
- The default artwork carries no company colors, vehicles or logo. Hello Gravel appears only in the credit line, the About page and this repository.
- A maintainer does not approve their own data changes, and does not approve a change that favors their employer's products.
- Any "supported by" or "where to buy" section on the website is decided as a numbered decision, open to comment, and stays out of the data and the downloads.

## Moving to an independent home

The repository starts under the hellogravel GitHub organization. The `openaggregate` names on GitHub and npm are reserved for the project. We intend to move the repository to the `openaggregate` organization, with GitHub redirecting the old address, once any of these is true:

- at least three people outside Hello Gravel have each had five or more pull requests merged, or
- at least one outside data reviewer is active, or
- a public agency, extension service or trade group asks to take part formally.

At that point a small steering group (maintainers plus active outside reviewers) takes over rule and schema decisions, with Hello Gravel holding one seat. The details of that group will be a numbered decision when the time comes.

## Changing this document

Same as a rule change: a pull request with a numbered decision, open at least seven days.
