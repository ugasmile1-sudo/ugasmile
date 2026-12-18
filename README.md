# UGA SMILE website

A static website for UGA SMILE, a student wellness and service club in development at the University of Georgia. It uses [Kringle’s ribbon and typography](https://www.framer.com/marketplace/templates/kringle/) as a design reference. On the opening screen, illustrated tiles unfold into a gently floating smile. The animation respects the system’s reduced-motion preference.

## Local preview

From this folder, run the preview server and open [UGA SMILE](http://127.0.0.1:4173/).

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Reload the page after editing. The site uses plain HTML, CSS, and JavaScript. The font and artwork are bundled with the site, so the preview can run offline.

## Make changes

- Edit `club-config.js` for public copy, the club name, palette, membership terms, check-in rules, events, leadership, and links. `index.html` contains the layout and illustrations, `styles.css` contains the design and reveal keyframes, `site.js` renders the club content and controls, and `ribbon.js` handles the opening and drag behavior.
- Add an approved logo path in `club.logo` when available. Colors in `colors` update the site and ribbon. The stand-alone journal and service illustrations have their own colors in `assets/`.
- For signup and the weekly check-in, add the approved HTTPS links in `urls` and set `involvement.signupStatus` or `checkIn.status` to `open`. The draft displays coming-soon information until both values are present. The same pattern applies to membership payment and donations using `membership.paymentStatus` and `involvement.supportStatus`.
- Publish an event date and venue by changing the event to `confirmed`. To open registration, also supply its capacity and approved signup URL, then use `open`. Use `closed` to keep the date and venue visible after registration closes.
- Enter dates as ISO timestamps with a UTC designator or explicit offset. The site displays event times and configured pilot deadlines in `America/New_York`. Set the pilot’s actual week numbers, opening times, and normal deadlines in `checkIn.periods` once approved. The site explains the grace rule and links out to the form. The approved form or private workflow must enforce eligibility, grace, duplicate credits, and reward tracking.
- Add named officers, guests, and partners only after they are approved for public display. Store approved public information only in `club-config.js`. Keep individual records, reflections, and internal planning in private systems.

## Before public launch

- Confirm university registration, the public name and artwork, and the club’s contact and social information.
- Confirm the six leadership appointments, event dates and venues, guest permissions, and Little SMILES host arrangements.
- Confirm dues, trial meetings, confidential waivers, journal availability, and any approved payment or donation destinations.
- Supply the interest form, the private check-in form, the pilot dates, and the funded reward. Test the approved links and form access before opening them.

The check-in illustration is sample progress. The site contains no member data collection or account system. Deployment is a separate step after owner review.
