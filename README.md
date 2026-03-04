# Link Necromancer 🧟‍♂️

Auto-heal dead URLs in your Markdown files.

## What it does

Link Necromancer (`link-necro`) scans your Markdown files for URLs, pings them to see if they are alive (200 OK), and if they return a 404 or fail to resolve, it automatically queries the Internet Archive's Wayback Machine API. 

If a snapshot is found, it dynamically rewrites the URL in your markdown file to point to the historical snapshot. Your knowledge base stays alive forever.

## Installation

```bash
npm install -g link-necromancer
```

## Usage

```bash
link-necro ./your-file.md
```

## Example
Before running:
`[Cool Tutorial](http://dead-site.com/tutorial)`

After running:
`[Cool Tutorial](http://web.archive.org/web/20230101120000/http://dead-site.com/tutorial)`