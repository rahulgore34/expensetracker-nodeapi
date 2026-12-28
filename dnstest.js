const dns = require("dns");

dns.resolveSrv(
  "_mongodb._tcp.expensetrackercluster.t3exj2h.mongodb.net",
  (err, records) => {
    console.log(err);
    console.log(records);
  }
);