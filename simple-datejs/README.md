# Simple datejs

A light weight simple date management library

[Documentation](https://soliddatepicker.live/docs/helpers-utilities/)

## Installation

```bash
npm i @rnwonder/simple-datejs
```

```bash
yarn add @rnwonder/simple-datejs
```

```bash
pnpm add @rnwonder/simple-datejs
```

## Usage

```tsx
import { DateMath, utils } from "@rnwonder/simple-datejs";

const today = new Date();

const isToday = utils().checkIfItsTodayDate(today); // ✅ true

const date1 = DateMath.set("2018-03-13");
const date2 = DateMath.set("2017-02-13");

date1.diff(date2); // { "milliseconds": 33955200000 }
date1.diff(date2, ["days", "years"]); // { "days": 393, "years": 1.0833333333333333 }

const date = { month: 1, day: 14, year: 2023 };

DateMath.set(date).plus({ day: 2 }).toObject(); // { "day": 16, "month": 1, "year": 2023 }

// Dates are local, so the ISO string and the milliseconds depend on the time zone (these are for UTC+1)
DateMath.set(date).plus({ day: 2 }).toISO(); // 2023-02-15T23:00:00.000Z

DateMath.set(date).plus({ hour: 24, minute: 1440 }).toMillis(); // 1676502000000

DateMath.set(date).plus({ day: 2 }).toJSDate(); // Date

DateMath.set(date).plus({ day: 2 }).toString(); // Feb 16, 2023

DateMath.set(date)
  .plus({ second: 86400 })
  .toString({ format: "DDD, MMM dd yyyy" }); // Wednesday, February 15 2023

DateMath.set(date)
  .minus({
    year: 2,
    month: 2,
    day: 2,
    hour: 24,
    minute: 1440,
    second: 86400,
  })
  .toString({
    localeOptions: { dateStyle: "full" },
  }); // Wednesday, December 9, 2020
```

## How dates are handled

- Months are 0-based: January is `0`, December is `11`.
- A date object (`{ year, month, day }`) and a date-only string (`"2018-03-13"`) are that calendar day in the local time zone. Other strings and numbers go through `new Date()`.
- `plus` / `minus`: years, months and days move on the local calendar and keep the time of day. A day that doesn't exist in the target month is clamped (31 January + 1 month is the last day of February). Hours, minutes and seconds are exact amounts of time.
- `diff`: `milliseconds`, `seconds`, `minutes` and `hours` are exact time. `days` and `weeks` count local calendar days, so a day with a daylight saving change is still one day. `months`, `quarters` and `years` compare the calendar month of each date. Every unit is unsigned, so `a.diff(b)` equals `b.diff(a)`.

## Format strings

`toString({ format })`, `formatDate(date, { format })` and `labelFormat` accept these tokens:

| Token | Output |
| --- | --- |
| `yyyy` `yy` | Year: `2023`, `23` |
| `m` `mm` | Month number: `2`, `02` |
| `M` `MM` `MMM` | Month name: `F`, `Feb`, `February` |
| `d` `dd` | Day: `5`, `05` |
| `D` `DD` `DDD` | Weekday: `W`, `Wed`, `Wednesday` |
| `H` `HH` | Hour, 24-hour clock: `9`, `09` |
| `h` `hh` | Hour, 12-hour clock: `3`, `03` |
| `n` `nn` | Minutes: `7`, `07` |
| `s` `ss` | Seconds: `7`, `07` |
| `a` | AM / PM (in the locale's own wording) |

Names and digits follow the `locale`. Any other text is kept as is. To keep a token letter as text, put `~` in front of it: `"h:nn a ~at d MM"` gives `3:07 PM at 5 Feb`.

## Other imports

```ts
import DateMath from "@rnwonder/simple-datejs/dateMath";
import { checkIfItsTodayDate, formatDate } from "@rnwonder/simple-datejs/utils";
```

### Like the library? Give us a star on Github
