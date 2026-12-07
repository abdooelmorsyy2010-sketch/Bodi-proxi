const express = require('express');
const Unblocker = require('unblocker');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// منع الوصول للشبكات الداخلية (حماية السيرفر)
const PRIVATE = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|0\.|\[?::1)/i;
function blockPrivate(data) {
  if (PRIVATE.test(data.url.hostname)) {
    data.clientResponse.status(403).send('Blocked');
  }
}

const unblocker = new Unblocker({
  prefix: '/proxy/',
  requestMiddleware: [blockPrivate],
});
app.use(unblocker);

// بحث أو رابط
app.get('/go', (req, res) => {
  const q = (req.query.q || '').trim();
  if (!q) return res.redirect('/');
  let url;
  if (/^https?:\/\//i.test(q)) url = q;
  else if (/^[\w-]+(\.[\w-]+)+(:\d+)?(\/.*)?$/.test(q)) url = 'https://' + q;
  else url = 'https://duckduckgo.com/html/?q=' + encodeURIComponent(q);
  res.redirect('/proxy/' + url);
});

app.use(express.static(path.join(__dirname, 'public')));

app.listen(PORT, '0.0.0.0', () => console.log('Running on port ' + PORT))
  .on('upgrade', unblocker.onUpgrade);
