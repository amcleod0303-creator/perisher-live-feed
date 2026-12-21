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
    lifts_rows: [],
    trails_rows: [],
    raw_snow: '',
    raw_roads: '',
    raw_mountainwatch: ''
  };

  for (const [type, url] of Object.entries(urls)) {
    try {
      const res = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });
      const html = await res.text();

      // 1. Extract ONLY actual HTML table rows (<tr>) so website menus/headers are completely ignored
      if (type === 'lifts' || type === 'trails') {
        const rowMatches = html.match(/<tr[\s\S]*?<\/tr>/gi) || [];
        results[`${type}_rows`] = rowMatches
          .map(row => row.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim())
          .filter(text => text.length > 3);
      }

      // 2. Extract clean <main> article text for your Snow Report Auto-Draft button
      const mainMatch = html.match(/<main[\s\S]*?<\/main>/i) || [html];
      const cleanArticle = mainMatch[0]
        .replace(/<script[\s\S]*?<\/script>/gi, '')
        .replace(/<style[\s\S]*?<\/style>/gi, '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

      results[`raw_${type}`] = cleanArticle.slice(0, 12000);
    } catch (err) {
      results[`error_${type}`] = err.message;
    }
  }

  fs.writeFileSync('perisher-status.json', JSON.stringify(results, null, 2));
  console.log('Saved clean structured perisher-status.json at', results.updatedAt);
}

scrapePerisher();
