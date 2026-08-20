# Firebase security and authentication guide

This project now includes a safer Firebase setup for authentication, authorization, form validation, and basic hardening against common web attacks.

## What is now covered

- Email/password authentication and Google sign-in are handled through Firebase Auth.
- Role-based access is enforced by checking the user role stored in the users collection.
- Admissions submissions are validated and sanitized before they are saved.
- Firestore and Storage rules are included for deployment in Firebase Console.
- HTML rendering is hardened to reduce stored XSS risk.

## Recommended Firebase setup

1. In Firebase Console, enable:
   - Email/password sign-in
   - Google sign-in
2. Create a users collection with documents keyed by Firebase Auth UID.
3. Each user document should include at least:
   - role: student, teacher, or director
   - full_name
   - email or parent_email
   - adm_number (for students if applicable)
4. Deploy the rules in the files below.

## Firestore rules

Use the provided firestore.rules file when deploying rules.

## Storage rules

Use the provided storage.rules file for uploads and media files.

## Suggested user document examples

### Student

```json
{
  "role": "student",
  "full_name": "Jane Doe",
  "parent_email": "parent@example.com",
  "adm_number": "ADM001"
}
```

### Teacher

```json
{
  "role": "teacher",
  "full_name": "John Smith",
  "email": "teacher@example.com"
}
```

### Director

```json
{
  "role": "director",
  "full_name": "Director Name",
  "email": "director@example.com"
}
```

## Security checklist

- Never trust values from the browser.
- Validate input on both the client and server.
- Restrict writes in Firestore rules.
- Avoid storing sensitive secrets in frontend files.
- Rotate Firebase API keys if they are ever exposed publicly.
- Keep the app behind HTTPS.

## Deployment command

```bash
firebase deploy --only firestore:rules,storage
```
