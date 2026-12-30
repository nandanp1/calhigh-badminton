# Cal High Badminton

I made this website for California High School’s badminton team. We had a Google Site, a calendar, and a bunch of different spreadsheets for everything from match dates to who could chaperone. I wanted to make it easier to find all of that in one place, especially on a phone.

My favorite part is the home page. The gym and the team are actually two separate pictures. When you open the site, the whole team comes up first and then the Grizzlies Badminton text shows up. That was the one thing I really wanted to keep from the original Framer site.

## How it works

I used plain HTML, CSS, and JavaScript. The roster pulls from Google Sheets so I don’t have to edit the website every time someone updates the roster. The schedule uses the team’s Google Calendar.

The pictures are in `assets`. If you want to add an album, the photo list and Google Photos links are in `albums.js`.

## Running it locally

You’ll need Python 3 and Node.js 20 or newer. From the project folder, run

```sh
python3 tools/preview.py
```

Then open [localhost on port 8743](http://127.0.0.1:8743/).

The preview updates `events.json` every 15 minutes. If you’re hosting the site as static files, run `node tools/schedule.cjs` regularly and publish the updated file. If it’s more than a day old, the site points people to Google Calendar instead of showing an outdated schedule.
