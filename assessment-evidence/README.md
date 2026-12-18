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

The original provided Word document is preserved as the master source:

- `original-frugaltesting-prompt-history.docx`
- `original-prompt-history-extracted.txt` is its complete text extraction.

Each question's `04 - GenAI History/` folder now contains a separate chronological transcript
made from relevant, verbatim excerpts of the complete extraction. The history-folder README
records the source line ranges. The combined Q2/Q3 implementation conversation is preserved once
in `q2-q3-joint-prompt-history.txt` and referenced from both question folders. The full DOCX and
complete transcript are not duplicated in the question folders.

The genuine continuation note for this audit is in `review-addendum.md`.

The prompt-history document was compared with the actual source. The audit identified and corrected:

- Q3 positional Shadow DOM traversal, replaced with semantic host traversal.
- Q3 direct closed-host lookup, replaced with nested semantic lookup.
- Q2 unsafe replay evidence, expanded to include exact request/result data.
- Q2 and Q3 test coverage, preserved and revalidated.
- Evidence source copies now mirror the repository's `config/`, `src/qN/`, and `tests/qN/`
  paths so the included question test command resolves correctly.

## Scope

This evidence is for local controlled fixtures. It does not claim that the repository tested the
real production Frugal Testing application.
