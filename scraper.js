const fs = require('fs');

async function scrapePerisher() {
  const perisherBase = 'https://perisher.com.au';
  const urls = {
    lifts: `${perisherBase}/lift-report`,
    trails: `${perisherBase}/trail-status-grooming-report`,
    snow: `${perisherBase}/snow-report`,
    roads: `${perisherBase}/road-report`,
    mountainwatch: 'https://mountainwatch.com'
  };

  const results = {
    updatedAt: new Date().toLocaleString('en-AU', { timeZone: 'Australia/Sydney' }),
    lifts: [],
    trails: [],
    summary: { liftsOpen: 0, runsOpen: 0, parksOpen: 0 }
  };

  for (const [type, url] of Object.entries(urls)) {
    try {
      const res = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });
      const html = await res.text();
      const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
      results[`raw_${type}`] = text.slice(0, 15000);
    } catch (err) {
      results[`error_${type}`] = err.message;
    }
  }

  fs.writeFileSync('perisher-status.json', JSON.stringify(results, null, 2));
  console.log('Saved perisher-status.json at', results.updatedAt);
}

scrapePerisher();
