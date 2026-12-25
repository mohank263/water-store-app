# Water Store

Android app (React Native, Expo) and web admin panel for water purifiers, dispensers, pumps, filters and spares.

## Structure
- `water-app/` - mobile app (customer and dealer logins)
- `admin/` - admin panel and Razorpay callback, deployed on Vercel
- `firestore.rules` - Firestore security rules

## Features
- 55 products with images, search, categories, zoom and dark mode
- Cart, map address picker (OpenStreetMap), Razorpay test payment, order history
- Dealer role with admin approval, wholesale prices and bulk orders
- Service booking and service desk
- Live order updates in the admin panel
- Order confirmation email (EmailJS)
- Daily Instagram post with AI image and caption (Make.com)

## Run
```
cd water-app
npm install
npx expo start
```

Admin panel: https://admin-ten-jet-56.vercel.app
