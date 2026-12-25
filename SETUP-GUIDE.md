# BIRUNGI LEARNING HUB — setup guide

This is a ready-to-configure website project. It uses:
- Netlify for free static website hosting and a secure server function.
- Firebase Authentication for administrator sign-in.
- Cloud Firestore for the public learning-material catalogue (Spark/free tier).
- Cloudinary for file storage (free plan subject to its current quotas).

**Important:** No website can be published with your private account credentials already filled in. Complete the steps below. Do not put Cloudinary API secrets or Firebase service-account private keys in `app.js`, `index.html`, or any public file.

## 1. Firebase configuration
1. Open https://console.firebase.google.com and select your existing **Birungi Learning Hub** project.
2. Open Project settings (gear) → General → Your apps → your Web app. Copy the Firebase config.
3. Replace the four sample values in `firebase-config.js` (`apiKey`, `authDomain`, `projectId`, `appId`). Do not paste a service-account private key here.
4. In Firebase Console → Authentication → Get started → Sign-in method, enable **Email/Password**.
5. In Authentication → Users, add the administrator email and set a strong password. Sign in to the site with this account.
6. Copy the administrator's **UID** from the Users table.
7. In Firestore Database, create a database (choose production mode; choose a nearby location). Open Rules and publish the contents of `firestore.rules`, replacing `PASTE_ADMIN_UID_HERE` with the administrator UID.
8. Create the Firestore database before testing the site.

## 2. Cloudinary settings
1. Sign in at https://cloudinary.com/console.
2. From the dashboard copy Cloud name, API Key and API Secret.
3. Keep the API Secret private. You will enter it only as a Netlify environment variable.

## 3. Deploy to Netlify
1. Extract this ZIP on your phone or computer. Keep the folder structure, especially `netlify/functions/cloudinary-sign.js`.
2. Open https://app.netlify.com and sign in.
3. Deploy the extracted project folder using Netlify's manual deploy / drag-and-drop flow. For the function and dependency to install correctly, the most reliable method is to put the project in a GitHub repository and import that repository into Netlify. Netlify will install `firebase-admin` from `package.json`.
4. In Netlify → Site configuration → Environment variables, add:
   - `CLOUDINARY_CLOUD_NAME` = your Cloudinary cloud name
   - `CLOUDINARY_API_KEY` = your Cloudinary API key
   - `CLOUDINARY_API_SECRET` = your Cloudinary API secret
   - `ADMIN_UID` = the administrator UID from Firebase Authentication
   - `FIREBASE_PROJECT_ID` = Firebase project ID
   - `FIREBASE_CLIENT_EMAIL` = service account client email
   - `FIREBASE_PRIVATE_KEY` = service account private key (paste the full key; preserve the BEGIN/END lines)
5. To obtain the Firebase service account values: Firebase Console → Project settings → Service accounts → Generate new private key. Open the downloaded JSON privately and copy `project_id`, `client_email`, and `private_key` into the matching Netlify variables. Never upload the JSON file to the website or GitHub.
6. Trigger a new deploy after adding variables. Open your Netlify site URL and test administrator sign-in and upload.

## 4. Uploading resources
1. Sign in using the administrator email/password.
2. The administrator dashboard appears below the About section.
3. Fill in title, level, class, subject, type, description and select a file.
4. Press Upload resource. The file is sent to Cloudinary and its public URL and catalogue details are saved in Firestore.
5. Students can search and open resources without signing in.

## 5. Free-plan notes and safety
- Netlify, Firebase Spark and Cloudinary free plans have quotas and terms that can change. Staying within free quotas should avoid charges; do not activate a paid plan unless you choose to.
- Firebase Storage is not used by this project.
- The upload form currently limits each file to 10 MB. Keep only educational materials you have permission to distribute.
- Anyone can read the public catalogue and open published file URLs. Do not upload private student records or confidential documents.
- Deleting a catalogue entry does not delete the original Cloudinary file. Remove unwanted files from Cloudinary Media Library separately.
- Add materials gradually and monitor usage in Cloudinary and Netlify.
