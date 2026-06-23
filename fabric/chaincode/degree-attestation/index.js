'use strict';

const DegreeContract = require('./lib/degreeContract');

// Fabric loads `contracts` to register every Contract class in the chaincode package.
// Additional contracts (e.g. an AuditContract) can be appended to this array.
module.exports.DegreeContract = DegreeContract;
module.exports.contracts = [DegreeContract];
