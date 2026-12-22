## GK~~ Premium Gaming Website

## शामिल सुविधाएँ
- Firebase Email/Password Sign In और Create Account
- Firebase Auth session persistence और Logout
- Firestore `users/{uid}` में profile document
- Snake, Tic-Tac-Toe, Memory Match और GK Quiz
- मौजूदा Identity और Music Player सेक्शन सुरक्षित रखे गए हैं

## 1. Firebase सेटअप
1. Firebase Console में प्रोजेक्ट `databas-733d0` खोलें।
2. Authentication → Sign-in method में Email/Password सक्षम करें।
3. Project settings → General → Your apps में Web App बनाएँ/खोलें।
4. वहाँ से पूरा Firebase Web config कॉपी करें।
5. `firebase.js` में `apiKey`, `messagingSenderId` और `appId` के placeholder को असली मानों से बदलें। Project ID और Auth Domain पहले से भरे हैं।
6. Firestore Database (default) में `asia-south1` लोकेशन के साथ database मौजूद होना चाहिए।
7. Firestore Rules में `firestore.rules` की सामग्री Publish करें।

## 2. Hosting
यह ES Module आधारित वेबसाइट है; इसे `file://` से खोलने के बजाय HTTPS hosting या local web server पर चलाएँ।
उदाहरण: VS Code Live Server, Firebase Hosting, GitHub Pages या Netlify।
Firebase Authentication में अपनी hosting domain को Authentication → Settings → Authorized domains में जोड़ें।

## 3. Profile सुरक्षा
- पासवर्ड केवल Firebase Authentication संभालता है; Firestore में नहीं लिखा जाता।
- यूज़र केवल `users/{अपना UID}` पढ़ सकता है।
- Create के बाद profile में सीमित fields रखे जाते हैं; update में केवल `displayName` और `updatedAt` बदल सकते हैं।
- Rules में user को दूसरे UID की profile पढ़ने/बदलने की अनुमति नहीं है।

## 4. Music
मौजूदा player `song.mp3` फ़ाइल की अपेक्षा करता है। अपनी वैध audio file को `index.html` के साथ रखें या source path बदलें।

## 5. जाँच सूची
- [ ] Firebase Web config के तीन placeholder बदले
- [ ] Email/Password provider सक्षम
- [ ] Firestore rules publish
- [ ] Hosting domain authorized
- [ ] Sign up, logout, login और page refresh के बाद session जाँचा

## नोट
Firebase config के बिना वास्तविक Authentication शुरू नहीं होगा। इस ZIP में कोई demo login नहीं है; config भरने तक login को काम करता हुआ नहीं माना जाना चाहिए।
