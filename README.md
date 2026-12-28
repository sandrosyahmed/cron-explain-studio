# Cron Explain Studio

A zero-dependency **Cron Expression Debugger & Next-Run Simulator** that translates 5-field cron expressions into plain English, catches syntax/range mistakes before deployment, and previews the next 10 exact execution times in both Local Time and UTC.

**Live App:** [sandrosyahmed.github.io/cron-explain-studio](https://sandrosyahmed.github.io/cron-explain-studio/)

## Problem It Solves

Misconfigured cron schedules (`0 9 * * 1-5` vs `*/15 8-18 * * *`) routinely break production backups, billing runs, and CI jobs. Cron Explain Studio validates each field (`minute`, `hour`, `day-of-month`, `month`, `day-of-week`) and simulates upcoming triggers instantly in the browser.

## Run Tests

```bash
npm test
```

## License

MIT
