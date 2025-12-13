# App Store Review - December 12, 2025

## Submission Details
- **Submission ID:** df8be243-f20c-427a-ab46-7e0332930906
- **App Name:** SimpleInvoice.at
- **Version:** 1.0 for iOS
- **Review Device:** iPad Air (5th generation)
- **Status:** ❌ Rejected

---

## Issue 1: Guideline 2.1 - Information Needed (Business Model)

### Apple's Questions

1. **Who are the users that will use the paid subscriptions in the app?**
   - Small business owners, freelancers, and self-employed professionals in Austria who need to create invoices, quotes, and orders.

2. **Where can users purchase the subscriptions that can be accessed in the app?**
   - Subscriptions are purchased directly on the SimpleInvoice.at website (https://simpleinvoice.at). The app is a companion app for existing subscribers.

3. **What specific types of previously purchased subscriptions can a user access in the app?**
   - Users with an active SimpleInvoice.at subscription can access:
     - Client management
     - Article/product management
     - Quote creation and management
     - Order creation and management
     - Invoice creation and management
     - PDF download and sharing

4. **What paid content, subscriptions, or features are unlocked within your app that do not use in-app purchase?**
   - All features are unlocked via the web-based subscription at SimpleInvoice.at. The app does not sell subscriptions or unlock features - it provides mobile access to an existing web service subscription.

5. **Are the enterprise services in your app sold to single users, consumers, or for family use?**
   - The service is sold to single users (individual business accounts). Each subscription is for one business/user account.

### Response Template for Apple

> SimpleInvoice.at is a **reader app** / **companion app** for our existing web-based invoicing service.
>
> **Business Model:**
> - Users subscribe to SimpleInvoice.at through our website (https://simpleinvoice.at)
> - The iOS app provides mobile access to their existing subscription
> - No purchases, subscriptions, or unlocking of features happens within the app
> - This is similar to how Netflix, Spotify, or enterprise apps work - content/service is purchased elsewhere and accessed via the app
>
> **Guideline Compliance:**
> - Per App Store Review Guideline 3.1.3(a) - "Reader" Apps, apps may allow users to access previously purchased content or subscriptions acquired elsewhere
> - We do not offer in-app purchases because users must have an existing account/subscription to use the app

---

## Issue 2: Guideline 5.1.1(v) - Account Deletion Required

### Problem
The app allows account creation/login but does not provide an option to delete the account.

### Solution Required
Add an "Delete Account" option in the app settings.

### Implementation Plan

#### Option A: In-App Deletion with API Call
```typescript
// Add to Settings screen
const deleteAccount = async () => {
  Alert.alert(
    'Delete Account',
    'Are you sure you want to permanently delete your account? This action cannot be undone.',
    [
      { text: 'Cancel', style: 'cancel' },
      { 
        text: 'Delete', 
        style: 'destructive',
        onPress: async () => {
          await api.delete('/account');
          await logout();
        }
      }
    ]
  );
};
```

#### Option B: Link to Website Deletion
If the API doesn't support account deletion, add a link to the website:
```typescript
// Add to Settings screen
<List.Item
  title="Delete Account"
  description="Permanently delete your account and data"
  left={(props) => <List.Icon {...props} icon="account-remove" />}
  onPress={() => Linking.openURL('https://simpleinvoice.at/account/delete')}
/>
```

### Files to Modify
- `app/(tabs)/settings/index.tsx` - Add delete account option
- `src/api/auth.ts` - Add delete account API call (if supported)

---

## Action Items

- [ ] **Reply to Apple** with business model explanation (Issue 1)
- [ ] **Implement account deletion** feature (Issue 2)
- [ ] **Test** account deletion flow
- [ ] **Resubmit** to App Store

---

## Notes

- Apple requires account deletion per App Store Guidelines 5.1.1(v)
- The business model explanation should clarify we are a "reader app" that accesses external subscriptions
- No in-app purchases are needed since subscriptions are managed on the website
