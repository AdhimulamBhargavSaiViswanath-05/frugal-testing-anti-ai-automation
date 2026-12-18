# Assessment Evidence

This directory contains a separate, organized evidence package for the three assessment questions.
Generated reports and traces are included as genuine outputs from actual Playwright executions.

## Contents

- [Q1 - UI Race Conditions & Visual Regression](./Q1%20-%20UI%20Race%20Conditions%20&%20Visual%20Regression/README.md)
- [Q2 - Cryptographic API Chaining & Idempotency](./Q2%20-%20Cryptographic%20API%20Chaining%20&%20Idempotency/README.md)
- [Q3 - Shadow DOM & Accessibility Prompting](./Q3%20-%20Shadow%20DOM%20&%20Accessibility%20Prompting/README.md)

## Shared validation

The complete validation was run under Node.js 24.24.0:

```text
npm run typecheck
npm run lint
npm run test:q1
npm run test:q2
npm run test:q3
```

Actual logs are in `validation/`.

## Prompt history

The original provided Word document is included without rewriting:

- `original-prompt-history-extracted.txt`
- Each question's `04 - GenAI History/` folder contains the original DOCX copy.

The prompt-history document was compared with the actual source. The audit identified and corrected:

- Q3 positional Shadow DOM traversal, replaced with semantic host traversal.
- Q3 direct closed-host lookup, replaced with nested semantic lookup.
- Q2 unsafe replay evidence, expanded to include exact request/result data.
- Q2 and Q3 test coverage, preserved and revalidated.

## Scope

This evidence is for local controlled fixtures. It does not claim that the repository tested the
real production Frugal Testing application.
