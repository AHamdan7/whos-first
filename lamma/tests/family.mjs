// Makes a new family key: the link is private, the fingerprint goes in js/cloud-config.js. Changing it disconnects every phone until the new link is opened.
import { createHash, randomBytes } from 'node:crypto';
const key = randomBytes(16).toString('hex');
console.log(`Private family link: add  #family-${key}  to the end of the site's address\nFingerprint for js/cloud-config.js:  ${createHash('sha256').update(key).digest('hex')}`);
