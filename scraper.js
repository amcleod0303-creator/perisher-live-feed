const fs = require('fs');

async function scrapePerisher() {
  const perisherDomain = 'https://perisher.com.au';
  const reportPath = '/reports-cams/reports';
  const mwDomain = 'https://mountainwatch.com';
  const mwPath = '/australia/perisher/snow-reports';

  const urls = {
    lifts: perisherDomain + reportPath + '/lift-report',
    trails: perisherDomain + reportPath + '/trail-status-grooming-report',
    snow: perisherDomain + reportPath + '/snow-report',
    roads: perisherDomain + reportPath + '/road-report',
    mountainwatch: mwDomain + mwPath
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
