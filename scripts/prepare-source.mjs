import {fetchSource} from '../web/core.js';
const [pmid,doi]=process.argv.slice(2);if(!pmid||!doi)throw Error('Usage: node scripts/prepare-source.mjs PMID DOI');
const {record,commitment}=await fetchSource(pmid,doi.toLowerCase());console.log(JSON.stringify({record,commitment},null,2));
