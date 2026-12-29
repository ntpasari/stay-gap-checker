# Stay Gap Checker

A free, offline tool for checking a multi-hotel itinerary. Find missing nights and double bookings before you share a trip plan. It runs in a browser with no dependencies or build step.

## Try it

Download the source ZIP, extract the entire folder and open **index.html** in a modern browser. Select **Load example** to try a fictional seven-night trip.

| Stay | Check-in | Checkout |
| --- | --- | --- |
| Lisbon | 10 April | 13 April |
| Coimbra | 14 April | 16 April |
| Porto | 15 April | 17 April |

The bookings add up to seven nights, yet the night of 13 April is missing and the night of 15 April is booked twice. Change Coimbra to 13–15 April to cover every night once.

## Check your own dates

1. Set the first night needing accommodation and the final checkout date.
2. Add one row per booking, in any order. City names are optional.
3. Review the breakdown. Use **Print / PDF** to save a copy.

The checker compares local calendar dates for one traveller or group staying together. It excludes checkout day and counts each affected night once, even where three bookings overlap. It flags stays outside the trip so that you can check the dates.

Check separate groups independently. Overnight flights, date line crossings and rooms reserved for early check-in may explain flagged nights. The app cannot confirm reservations or infer travel times.

## Privacy

The app uses no analytics, network services or application storage. Use short labels and omit personal information. Printed reports include labels. Use **Clear all** before leaving a shared device.

## Development

The date calculation lives in stays.js. To run the tests with Node.js 20 or newer, use `node --test stays.test.js`. No package installation is needed.

Contributions are welcome. Please use fictional dates and labels in issues, describe the expected and actual results, and add a regression test for calculation changes. Never include real booking confirmations.

This initial version was developed with AI assistance.

## License

MIT. See [LICENSE](LICENSE).
