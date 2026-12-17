# Yoco activation

Leave NEXT_PUBLIC_YOCO_ENABLED unset until the payment service is tested. The Sites export has no payment secrets or server functions.

1. Configure Firebase Auth and active admin access, publish the matching Firestore rules including the invoice lock, and enable Functions billing. Use a separate test project with YOCO_MODE=test in the Functions environment for sandbox orders. The default mode is live.
2. Use Firebase Functions Secret Manager for YOCO_SECRET_KEY and YOCO_WEBHOOK_SECRET. Register the HTTPS yocoWebhook function URL for payment events in the corresponding Yoco environment. Verify 4everyung.vercel.app with Yoco. The return and payment page domain lives in index.js.
3. Deploy invoice, openInvoice and yocoWebhook to the Firebase project used by both builds. Set NEXT_PUBLIC_YOCO_ENABLED=true for the admin and storefront builds in the test environment. Confirm the website used in index.js points at the same environment.
4. Confirm stock and reserve the artwork manually. Save the agreed total including any delivery fee in the dashboard and reopen the order. Create a link and share the shop/pay link privately. Generating a link locks payment fields and cancellation. Retry with the same order after network errors. For expired links or changes, reconcile and expire the old checkout in Yoco before a project owner clears the invoice lock. Never clear a lock while a payment could settle.
5. Check test success, cancellation, expiry and duplicate notifications. Verify the signed event contains metadata.invoiceId and metadata.checkoutId and that paid orders move in the dashboard. Only then repeat the setup in production with live secrets and rebuild both frontends. No automatic stock changes or refunds.

Run node functions/test.cjs with a local Firestore emulator on port 8182 for mocked provider checks.
