# Firestore enquiries

Enable Cloud Firestore in the approved Firebase project. Review firestore.rules and merge the create permissions with any rules for existing collections before publishing them. The example permits anonymous submissions and denies public reads, edits and deletes. Apply abuse protection and monitor quotas before broad promotion.

Set NEXT_PUBLIC_FIREBASE_PROJECT_ID, NEXT_PUBLIC_FIREBASE_API_KEY and NEXT_PUBLIC_FIREBASE_APP_ID from the registered Firebase web app at build time, including in Vercel and the Sites build environment. Never place service account keys in public configuration. Rebuild both sites.

When configured, the explicit Submit request button stores a contact, brief or list of artwork IDs, file count and server timestamp in customizations or orders. WhatsApp links, email downloads, and device sharing are independent handoffs. They do not save submissions or upload attachments. Check a sample submission in the Firebase console before announcing availability.
