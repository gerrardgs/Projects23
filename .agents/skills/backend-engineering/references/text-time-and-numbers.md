# Text, time and numbers

Three kinds of data that look simple and corrupt quietly. Sources read on 2026-12-23. The JavaScript lines were run on Node.js 24 with the results shown.

## 1. Text

- Use **UTF-8** everywhere: files, database, connection, HTTP headers. Garbled text such as `Ã©` for `é` means that bytes were decoded with the wrong encoding. Find that step; do not repair the output.
- "Length" has three meanings. Decide which one a limit is about.

```js
"👩‍🚀".length;                                   // 5  (UTF-16 units)
Buffer.byteLength("👩‍🚀");                        // 11 (bytes in UTF-8)
[...new Intl.Segmenter("en").segment("👩‍🚀")].length; // 1  (what a person sees)
```

- The same visible text can have different code points. [Normalise](https://www.unicode.org/reports/tr15/) to NFC before you compare or store identifiers. NFKC also removes formatting differences such as ligatures, so it suits search keys, not the text people wrote.

```js
"é" === "e\u0301";                              // false
"é" === "e\u0301".normalize("NFC");             // true
```

- Sort and change case with the user's locale. Truncate between visible characters, not in the middle of one.
- Reject invalid UTF-8 at the boundary: [decoding it anyway](https://www.rfc-editor.org/rfc/rfc3629) has security consequences. Lookalike letters can imitate another name, so take care with public usernames and domains.

## 2. Time

| You store | Store it as |
| :--- | :--- |
| Something that happened | A moment in UTC, `timestamptz` or [RFC 3339](https://www.rfc-editor.org/rfc/rfc3339) with offset |
| A future appointment | Local date and time **plus the zone name**, such as `Asia/Jakarta` |
| A birthday or a holiday | A date, without time or zone |
| How long something took | A duration from a monotonic clock, not the difference of two wall-clock times |

- A future moment in UTC is a guess: governments change the rules, and the meeting then moves by an hour. An offset such as `+07:00` is not a zone, because it does not know about daylight saving ([W3C: working with time zones](https://www.w3.org/TR/timezone/)).
- In zones with daylight saving, some local times happen twice and some not at all. "Every day at 02:30" needs a decision.
- A day is not always 24 hours. Add days with a calendar function, not with 86,400 seconds.
- Pass the clock into your code as a parameter, so that tests can set it. Test month end, 29 February, the change of year and a change of daylight saving time.

## 3. Numbers

```js
0.1 + 0.2;                                      // 0.30000000000000004
9007199254740993;                               // 9007199254740992
```

- Binary floating point [cannot hold most decimal fractions](https://docs.python.org/3/tutorial/floatingpoint.html). For **money** use integers in the smallest unit or a decimal type, together with the currency. Not every currency has two decimals.
- State the rounding rule and where it applies (per line or on the total). Splitting an amount must lose nothing: 100 over 3 is 34 + 33 + 33.
- JavaScript numbers are exact only up to [9,007,199,254,740,991](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_SAFE_INTEGER). Send larger identifiers as strings in JSON.
- Compare measured values with a tolerance. Put the unit in the name: `timeoutMs`, `weightKg`.
