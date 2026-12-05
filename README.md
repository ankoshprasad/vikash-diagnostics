# Getting Started with Create React App

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Patient portal backend (XAMPP)

The patient portal calls PHP APIs in `C:\xampp\htdocs\authentication` and `C:\xampp\htdocs\treatment`.
Start Apache and MySQL from the XAMPP Control Panel, then apply the schema migrations once from the repository root:

```powershell
& 'C:\xampp\mysql\bin\mysql.exe' -u root -e (Get-Content .\database\patient-portal.sql -Raw)
& 'C:\xampp\mysql\bin\mysql.exe' -u root -e (Get-Content .\database\admin-dashboard.sql -Raw)
& 'C:\xampp\mysql\bin\mysql.exe' -u root -e (Get-Content .\database\sms-report-delivery.sql -Raw)
```

The migration creates patient accounts, hashed-token sessions, and appointment records. It also widens the legacy admin password column; the admin password is upgraded to a hash on the next successful admin login.

Run the React app with `npm start` at `http://localhost:3000`. The API supports:

- `POST /authentication/items/register`
- `POST /authentication/items/login`
- `GET /authentication/items/me` (Bearer token)
- `POST /authentication/items/logout` (Bearer token)
- `POST /treatment/items/appointments` (Bearer token)
- `POST /authentication/items/admin-login`, `GET /authentication/items/admin-me`, and `POST /authentication/items/admin-logout`
- `GET /treatment/items/admin-dashboard` (admin Bearer token)
- `POST /treatment/items/admin-report-upload` and `GET /treatment/items/admin-report?id=<appointmentId>` (admin Bearer token)
- `POST /authentication/items/sms-consent` (patient Bearer token; records opt-in or withdrawal)
- `POST /treatment/items/admin-sms-retry` (admin Bearer token)
- `GET /treatment/items/patient-report?token=<temporaryToken>` (private PDF link; expires after 24 hours)

The old `/authentication/items/read` credential-listing endpoint is disabled. API database settings can be overridden using `VIKASH_DB_HOST`, `VIKASH_DB_USER`, and `VIKASH_DB_PASSWORD`. The default origin allowlist is for local React development; update it in `authentication/config/PatientApi.php` when changing the frontend origin.
Uploaded reports are restricted to PDF files up to 10 MB and stored outside `htdocs` in `C:\xampp\private\vikash-reports` by default. Override the location with `VIKASH_REPORTS_DIR`.
On the admin dashboard, select an appointment to enter readings, units, reference ranges, interpretations, report date, and optional remarks for that patient's booked tests. The browser generates the PDF and uploads it through the protected admin report endpoint; there is no manual file-picker upload.

### SMS report links

The system sends an SMS through MSG91 only after the patient explicitly opts in. Existing patients are opted out by default; patients can change or withdraw consent in the appointment portal. The SMS contains a random, expiring link to the private PDF, not the report itself. A new upload or consent withdrawal revokes previous links. Configure these environment variables for the Apache process (never commit or share the API key):

- `VIKASH_MSG91_AUTH_KEY`: MSG91 API key
- `VIKASH_MSG91_TEMPLATE_ID`: approved MSG91 Flow/DLT template ID with a variable for the report link
- `VIKASH_PUBLIC_API_URL`: public HTTPS base URL for this PHP API (for example `https://api.example.com`); **do not use localhost**
- `VIKASH_MSG91_LINK_VARIABLE`: optional template variable key (defaults to `VAR1`)
- `VIKASH_SMS_COUNTRY_CODE`: optional dialing code (defaults to `91` for the validated Indian patient numbers)

The selected website URL `http://localhost:3000/` is only reachable on the development computer. Before sending SMS, deploy the API to a public HTTPS domain and set `VIKASH_PUBLIC_API_URL` to that API's base address. Register and approve the SMS template with the required Indian DLT details in MSG91, and configure its link placeholder as `VAR1` (or set `VIKASH_MSG91_LINK_VARIABLE` to match). New PDF uploads are texted automatically; admins can retry or resend from appointment details. Live delivery is disabled until MSG91 credentials, an approved template ID, and a public HTTPS API URL are configured.

For production, use HTTPS, a dedicated least-privilege MySQL account, and a production-specific CORS allowlist before exposing these endpoints publicly.

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you're on your own.

You don't have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn't feel obligated to use this feature. However we understand that this tool wouldn't be useful if you couldn't customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)
