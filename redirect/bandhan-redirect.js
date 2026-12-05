// CloudFront Function (cloudfront-js-2.0, viewer request) for the bandhan.app distribution.
// Sends every bandhan.app address to the same page on theweddinglabs.com with a permanent (301) redirect:
//   /                      → /biodata/
//   /<slug>/  (SEO, lang)  → /biodata/<slug>/
//   /blog/...              → /blog/...            (the blog serves the whole site)
//   /sitemap.xml, /robots.txt, /llms.txt → same file at the new root
// The query string is kept, so ChatGPT's utm_source=chatgpt.com still reaches GA4.
// Two exceptions:
//   /assets/*      served as before, so a tab opened before the move can still load its code (PDF export)
//   bandhan_draft  a browser holding a saved draft gets /migrate.html, which carries the draft across
var NEW = 'https://theweddinglabs.com';
var ROOT_FILES = { '/sitemap.xml': 1, '/robots.txt': 1, '/llms.txt': 1 };

function query(qs) {
  var parts = [];
  for (var k in qs) {
    var v = qs[k];
    if (v.multiValue) v.multiValue.forEach(function (m) { parts.push(k + '=' + m.value); });
    else parts.push(v.value === '' ? k : k + '=' + v.value);
  }
  return parts.length ? '?' + parts.join('&') : '';
}

function handler(event) {
  var req = event.request;
  var uri = req.uri;

  if (uri.indexOf('/assets/') === 0 || uri === '/migrate.html') return req;

  var isPage = !/\.[A-Za-z0-9]+$/.test(uri);
  var draft = req.cookies.bandhan_draft;
  if (isPage && draft && draft.value === '1') {
    req.uri = '/migrate.html';
    return req;
  }

  var path = (uri.indexOf('/blog') === 0 || ROOT_FILES[uri]) ? uri : '/biodata' + uri;
  return {
    statusCode: 301,
    statusDescription: 'Moved Permanently',
    headers: {
      location: { value: NEW + path + query(req.querystring) },
      'cache-control': { value: 'public, max-age=86400' },
    },
  };
}
