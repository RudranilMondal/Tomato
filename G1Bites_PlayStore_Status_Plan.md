# G1 Bites — Google Play Store Status, Root Causes & Action Plan

**Date:** November 27, 2026  
**Organization / Brand:** Tikk Tikk Mart / G1 Bites  
**Primary App Submitted:** `G1 Bites` (`com.g1bites.customer`)  
**Current Play Store Status:** Not yet publicly live (Closed Testing submission rejected on `Play Console Requirements`; D-U-N-S application submitted)

---

## 1. Executive Summary

All four **G1 Bites** Android applications (**Customer**, **Partner**, **Rider**, and **Admin**) have been built as signed release `.apk` and `.aab` packages using the **G1 BITES** branding, and all required Google Play compliance web pages (Privacy Policy, Account & Data Deletion, Support/Contact, and Terms of Service) are live on HTTPS.

However, **G1 Bites is not yet visible on the public Google Play Store** due to three specific Google Play Console gates and review requirements explained below. We have a clear two-track plan to get the app live—both immediately via Closed Testing and permanently via an **Organization** account once the **Tikk Tikk Mart** D-U-N-S number is issued.

---

## 2. What Actually Happened (Why the App Is Not Visible Yet)

### A. Submitted to Closed Testing (`Alpha`), Not Public Production
- The `v1.0.0` release was submitted to the **Closed testing – Alpha** track rather than **Production**.
- Apps on a Closed Testing track are **never** searchable or visible to the general public on the Google Play Store—only invited Gmail testers using the opt-in link can download them.

### B. Personal Account Gate: 12 Testers for 14 Continuous Days
- On **Personal** Play Console accounts created after November 13, 2023, Google disables the **Apply for production** button until:
  1. A Closed Testing release is published,
  2. At least **12 testers** opt in and install the app, and
  3. Those **12+ testers remain opted-in for 14 continuous days** (with real app usage/engagement and tester feedback).
- This requirement applies **once per new app** on a Personal account (though future updates to an already-published Production app do not repeat it).

### C. Review Rejection: "Violation of Play Console Requirements"
- During the initial Closed Testing review, Google rejected the submission with:
  > *"Some types of apps can only be distributed by organizations. You have selected an app category or declared your app offers certain features that require you to submit your app using an organization account."*
- Specifically, since August 31, 2024, Google requires an **Organization** account if an app declares **Financial products/services** (wallets, money transfer, banking, loans, crypto), **Health**, **VpnService**, or **Government** features in **App content**.
- Because G1 Bites includes a food-ordering checkout and in-app wallet/rewards UI, declaring a **Financial feature** in **App content** triggered this restriction on a Personal account—even though standard e-commerce checkout for food delivery (via Razorpay/UPI/cards) does **not** count as a financial/fintech service.

---

## 3. What Has Already Been Completed

- **4 Signed Android Builds (`G1Bite Apps/`):**
  - `G1Bite-Customer.apk` & `G1Bite-Customer.aab` (`com.g1bites.customer`)
  - `G1Bite-Partner.apk` & `G1Bite-Partner.aab` (`com.g1bites.partner`)
  - `G1Bite-Rider.apk` & `G1Bite-Rider.aab` (`com.g1bites.rider`)
  - `G1Bite-Admin.apk` & `G1Bite-Admin.aab` (`com.g1bites.admin`)
- **Live Play Store Compliance Pages (HTTPS `200 OK`):**
  - Privacy Policy: `https://tomato-iota-lemon.vercel.app/privacy-policy`
  - Account & Data Deletion: `https://tomato-iota-lemon.vercel.app/delete-account`
  - Support & Contact: `https://tomato-iota-lemon.vercel.app/support`
  - Terms of Service: `https://tomato-iota-lemon.vercel.app/terms`
- **Play Console Configuration:**
  - Category (`Food & Drink`), Tags (`Food & drink`, `Food delivery`, `Loyalty program`), Trader Status (`Yes`), Short & Full Descriptions, and Store Listing assets completed.
- **D-U-N-S Number Applied:**
  - Submitted Dun & Bradstreet registration for **Tikk Tikk Mart** under the **Google Developer** reason.

---

## 4. What We Are Planning to Do Next

### Track A — Immediate Resolution on Current Account (Closed Testing → Production)
1. **Fix `App content` Declarations:**
   - Open **Play Console → Policy and programmes → App content**.
   - Set **Financial features** to **"My app doesn't provide any financial features"** (standard food-delivery checkout is e-commerce, not a standalone financial service).
   - Confirm **Health** is **"My app does not have any health features"** and **Government apps** is **"No"**.
2. **Resubmit Closed Testing (`Alpha`):**
   - Go to **Publishing overview** and send changes for review.
3. **Run 14-Day Closed Test with 15+ Testers:**
   - Once Alpha is approved, share the opt-in link with **15+ friends/testers** (buffer above 12).
   - Have each tester **opt in, install G1 Bites, open it 2–3 times over 14 days**, and send brief feedback.
   - Ship **1 small polish update** (`versionCode 2`) around Day 7–10 to demonstrate active iteration.
4. **Apply for Production:**
   - After Day 14, click **Apply for production**, complete Google's closed-testing questionnaire, and submit for public Production review.

### Track B — Organization Account Upgrade via D-U-N-S (Recommended Long-Term)
1. **Receive D-U-N-S Number for Tikk Tikk Mart** (standard D&B turnaround is up to 30 business days).
2. **Verify Organization Play Console Account:**
   - Set up or verify an **Organization** developer account using the **Tikk Tikk Mart** D-U-N-S number and business documents.
3. **Benefits for All 4 Apps:**
   - **No 12-tester / 14-day closed testing requirement** for `G1 Bites`, `G1 Bites Partner`, `G1 Bites Rider`, or `G1 Bites Admin`.
   - Full eligibility if we later enable regulated financial/wallet declarations.
   - Clean, verified business identity (**Tikk Tikk Mart**) shown on the Play Store.

---

## 5. Next Immediate Action Checklist

- [ ] Update **App content → Financial features** (and Health/Government) in Play Console.
- [ ] Resubmit changes in **Publishing overview**.
- [ ] Prepare list of **15+ Gmail tester addresses** ready for the Alpha opt-in link once approved.
- [ ] Monitor email from **Dun & Bradstreet** for **Tikk Tikk Mart** D-U-N-S verification calls/emails.
