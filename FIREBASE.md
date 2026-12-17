# 4Ever Yung sales and commissions

Use Firebase project **everyung**, database **(default)**. Build the website and the separate admin app against the same web registration using NEXT_PUBLIC_FIREBASE_PROJECT_ID, NEXT_PUBLIC_FIREBASE_API_KEY and NEXT_PUBLIC_FIREBASE_APP_ID. Never include service credentials. Leave NEXT_PUBLIC_USE_EMULATORS unset in production.

## Owner setup

1. In Firebase Authentication enable Email/Password. Add Percy privately and copy his UID. Add the deployed site and admin hostnames to authorized domains for authentication flows as needed.
2. In Firestore create collection admins, document named with the UID, field active of type Boolean set to true. Set it to false to revoke access. No browser can grant itself access.
3. In Firestore Rules merge firestore.rules with existing rules for unrelated collections. Remove any broad test permissions that would override restrictions. Publish on the default database. The rules also ship at /4ever-firestore.rules.txt.
4. Verify a real sign-in, set a listing to Both with a real price, check its public card and submit one clearly labelled test brief. Compare the receipt reference with the first eight characters of the document ID in the dashboard. Confirm the admin can retrieve the reference, then mark the test cancelled.

## Data and permissions

Museum membership, images and descriptions come from museum/src/collection.ts. Only the owner changes this file and the museum ID list in the rules. Keep the standalone admin app in sync when releasing new artwork. The artworks collection contains only public sales settings. Unconfigured works default to Quote. Museum allows Percy to manage pricing, availability and visibility of the price. Quotes and orders are customer requests, not reservations. Verify requested items and amounts before agreeing on a final amount. Update availability separately for unique pieces.

Orders includes quotes. Record the agreed amount and select Paid only after independently verifying payment. Paid orders have their own view. Customisations stay in their own queue. Notes and payment status are private. No card details are collected. No bank integration is enabled.

Submit buttons write customer details, a timestamp, delivery instructions and the corresponding order or brief. Custom reference files are stored as private Firestore byte chunks under customizations/{id}/references in the same atomic batch as the parent. The website accepts up to 20 files and 5 MB combined. Treat downloaded files as untrusted. When deleting a request in the console remove its reference subcollection too. WhatsApp, direct email and phone conversations are external. They are not saved automatically.

Public submissions are anonymous. Before promoting the service monitor Firestore usage, configure abuse protection and set a customer data retention policy. Customer-provided totals are not payment evidence.

## Emulator verification

Run Auth on 9098 and Firestore on 8182 with project demo-everyung and this rules file. Run node tests/commerce.mjs. The test connects only to loopback and creates temporary records there. For local UI tests build with NEXT_PUBLIC_USE_EMULATORS=true and NEXT_PUBLIC_FIREBASE_PROJECT_ID=demo-everyung, then serve on localhost. Rebuild without these overrides before publishing.
