// theweddinglabs.com distribution, viewer request: www → apex (301), everything else unchanged
function handler(event) {
  var req = event.request;
  var host = req.headers.host && req.headers.host.value;
  if (host === 'www.theweddinglabs.com') {
    var qs = [];
    for (var k in req.querystring) { var v = req.querystring[k]; qs.push(v.value === '' ? k : k + '=' + v.value); }
    return { statusCode: 301, statusDescription: 'Moved Permanently',
      headers: { location: { value: 'https://theweddinglabs.com' + req.uri + (qs.length ? '?' + qs.join('&') : '') } } };
  }
  return req;
}
