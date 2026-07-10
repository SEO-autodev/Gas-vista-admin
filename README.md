[README.md](https://github.com/user-attachments/files/29906677/README.md)
# Gas Vista Frontend

Professional standalone survey frontend for the Gas Vista market demand and price acceptance survey.

## Files

- `index.html` - survey page structure
- `styles.css` - responsive professional styling
- `app.js` - progress, validation, draft saving, and response download
- `admin.html` - admin dashboard for viewing and downloading responses
- `admin.css` - admin dashboard styling
- `admin.js` - response metrics, feedback filters, search, and exports
- `assets/gas-vista-hero.png` - generated product-style hero image

## Preview

Open `index.html` directly in a browser, or run a local static server from this folder:

```bash
python -m http.server 8088 --bind 127.0.0.1
```

Then visit:

```text
http://127.0.0.1:8088/
```

Admin dashboard:

```text
http://127.0.0.1:8088/admin.html
```

## Notes

The current version is frontend-only. Submitted responses are kept in this browser's `localStorage`, and the admin dashboard can download them as CSV or JSON. To collect live public responses across many users, connect the submit handler in `app.js` to Google Sheets, Google Forms, Firebase, Supabase, or another backend.
