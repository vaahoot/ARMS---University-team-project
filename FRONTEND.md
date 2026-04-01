\# Frontend Documentation



\## 1. Frontend Overview

\- Purpose of the frontend

\- Technologies used

\- How it communicates with the backend



\## 2. Frontend Structure

\- HTML pages

\- CSS files

\- JavaScript files

\- Shared components such as header



\## 3. Main Pages

\### 3.1 Home / Landing Page

\- `index.html`

\- Purpose



\### 3.2 Menu Page

\- `menu.html`

\- Shows menu items

\- Filters

\- Details popup

\- Add-to-basket behaviour



\### 3.3 Checkout Page

\- `checkout.html`

\- Basket summary

\- Checkout flow



\### 3.4 Success / Cancel Pages

\- `success.html`

\- `cancel.html`



\### 3.5 Order Progress Page

\- `orderprogressc.html`

\- How order tracking is shown



\### 3.6 Staff Pages

\- `waiter.html`

\- `waiteroverview.html`

\- `waiteralert.html`

\- `manager.html`

\- `manager-dashboard.html`

\- `admin.html`



\## 4. JavaScript Functionality

\### 4.1 `menu.js`

\- Fetching menu items

\- Rendering menu items

\- Filtering

\- Details popup

\- Permissions handling



\### 4.2 `basket.js`

\- Local storage basket

\- Price calculations

\- Dropdown rendering

\- Edit item behaviour



\### 4.3 `checkout.js`

\- Checkout handling

\- Validation

\- Transition to payment/order flow



\### 4.4 `recommendations.js`

\- Suggestion popup logic

\- Missing category recommendations



\### 4.5 Other JS Files

\- `loadHeader.js`

\- `orderprogressc.js`

\- `waiter.js`

\- `manager.js`

\- etc.



\## 5. Styling

\- CSS file structure

\- Main layout decisions

\- Popup/overlay styling

\- Responsive or positioning behaviour



\## 6. Data Flow

\- How frontend requests data from backend

\- Example endpoints used

\- How responses are displayed in the UI



\## 7. State Management

\- Use of `localStorage`

\- Basket storage

\- Current user storage

\- UI updates based on role



\## 8. Permissions in the Frontend

\- How different roles see different UI elements

\- Limits of frontend-only checks



\## 9. Key Design Decisions

\- Why popups were used

\- Why localStorage was used

\- Why separate pages/scripts were used



\## 10. Known Frontend Issues / Limitations

\- Any bugs or weaknesses

\- Areas for improvement



\## 11. Future Frontend Improvements

\- Better responsiveness

\- Stronger validation

\- Better server-side integration

\- Cleaner component reuse

