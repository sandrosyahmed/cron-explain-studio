const FIELD_SPECS = [
  { name: "minute", min: 0, max: 59 },
  { name: "hour", min: 0, max: 23 },
  { name: "dayOfMonth", min: 1, max: 31 },
  { name: "month", min: 1, max: 12 },
  { name: "dayOfWeek", min: 0, max: 6 },
];

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH_NAMES = [
  "",
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function parseField(token, min, max, name) {
  const values = new Set();
  for (const part of token.split(",")) {
    const [rangePart, stepStr] = part.split("/");
    const step = stepStr !== undefined ? Number(stepStr) : 1;
    if (!Number.isInteger(step) || step <= 0) {
      throw new Error(`Invalid step "${stepStr}" in ${name} field.`);
    }

    let start = min;
    let end = max;
    if (rangePart === "*") {
      // full range
    } else if (rangePart.includes("-")) {
      const [s, e] = rangePart.split("-").map(Number);
      if (!Number.isInteger(s) || !Number.isInteger(e) || s < min || e > max || s > e) {
        throw new Error(`Invalid range "${rangePart}" in ${name} (${min}-${max}).`);
      }
      start = s;
      end = e;
    } else {
      const n = Number(rangePart);
      if (!Number.isInteger(n) || n < min || n > max) {
        throw new Error(`Value "${rangePart}" out of range in ${name} (${min}-${max}).`);
      }
      start = n;
      end = stepStr !== undefined ? max : n;
    }

    for (let v = start; v <= end; v += step) values.add(v);
  }
  return values;
}

export function parseCron(expression) {
  const parts = expression.trim().split(/\s+/);
  if (parts.length !== 5) {
    throw new Error(`Expected 5 cron fields (minute hour dom month dow), got ${parts.length}.`);
  }

  const parsed = {};
  FIELD_SPECS.forEach((spec, idx) => {
    parsed[spec.name] = parseField(parts[idx], spec.min, spec.max, spec.name);
  });
  return { raw: parts, fields: parsed };
}

export function explainCron(expression) {
  const { raw } = parseCron(expression);
  const [min, hour, dom, month, dow] = raw;

  const minText =
    min === "*" ? "Every minute" : min.startsWith("*/") ? `Every ${min.slice(2)} minutes` : `At minute ${min}`;
  const hourText =
    hour === "*" ? "every hour" : hour.startsWith("*/") ? `every ${hour.slice(2)} hours` : `past hour ${hour}`;
  const domText = dom === "*" ? "" : ` on day-of-month ${dom}`;
  const monthText =
    month === "*"
      ? ""
      : ` in month ${month.replace(/\b(\d+)\b/g, (m) => MONTH_NAMES[Number(m)] || m)}`;
  const dowText =
    dow === "*"
      ? ""
      : ` on ${dow.replace(/\b([0-6])\b/g, (d) => DAY_NAMES[Number(d)] || d)}`;

  return `${minText}, ${hourText}${domText}${monthText}${dowText}.`;
}

export function getNextRuns(expression, count = 10, fromDate = new Date()) {
  const { fields } = parseCron(expression);
  const runs = [];
  const cursor = new Date(fromDate.getTime());
  cursor.setUTCSeconds(0, 0);
  cursor.setUTCMinutes(cursor.getUTCMinutes() + 1);

  const maxIterations = 525600; // up to 1 year in minutes
  for (let i = 0; i < maxIterations && runs.length < count; i++) {
    const m = cursor.getUTCMinutes();
    const h = cursor.getUTCHours();
    const dom = cursor.getUTCDate();
    const mon = cursor.getUTCMonth() + 1;
    const dow = cursor.getUTCDay();

    if (
      fields.minute.has(m) &&
      fields.hour.has(h) &&
      fields.dayOfMonth.has(dom) &&
      fields.month.has(mon) &&
      fields.dayOfWeek.has(dow)
    ) {
      runs.push(new Date(cursor.getTime()));
    }
    cursor.setUTCMinutes(cursor.getUTCMinutes() + 1);
  }
  return runs;
}
