// POST /api/requests/UA-XXXX   body {action:'take'|'done'|'release', by:'Name'}
module.exports = require('../../lib/vercel')('action');
