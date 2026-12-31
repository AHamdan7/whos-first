// The family's free Firebase project. These two values are public by design; firestore.rules is what protects the data.
// `family` is a fingerprint (SHA-256) of the family's secret key, so every phone can tell the real key from any other and nobody
// can start a second family by accident. The key itself is only in the private family link: never put it here. `npm run family` makes a new pair.
// Empty them and Lamma still works: logins are hidden and scores stay on each phone.
export const FIREBASE = { apiKey: 'AIzaSyAdMyAuNXVux2hJr083SjmawUqvHA4W8sQ', projectId: 'lamma-b1918', family: '65559566d45930a9420abd4f5278d386cca28a60d5948d8add5772edea64ecad' };
