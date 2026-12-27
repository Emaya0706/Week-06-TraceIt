# TraceIt | The Lost & Found Network

Week 06 React JavaScript project. A complete fictional community where people can report, search for and claim missing belongings.

The application follows the class sample's file structure, naming conventions, React Router, Context, reducer, and reusable fetch hook. The visual identity, component styling and feature completion were created for this version. Source code is ordinary JavaScript/JSX and CSS, separated into small components and pages.

## Run on your Mac

1. Extract the ZIP and open the **TraceIt** folder in VS Code.
2. Open the integrated terminal (Terminal > New Terminal). Use a recent Node.js version compatible with Vite; Node 24 was used for verification.
3. Run:

```bash
npm ci
npm run dev -- --port 5175 --strictPort
```

Open the Local URL printed by Vite, http://localhost:5175. This separate port avoids opening another Vite project such as the Week 05 portfolio. If you previously ran TraceIt on a different port, browser-stored reports and accounts from that port will not automatically carry over. Keep the terminal running. To stop it, press Control+C.

To test and build:

```bash
npm test
npm run lint
npm run build
npm run preview
```

The preview command serves the production build. When deploying to a static host, configure SPA fallback to index.html for React Router URLs.

## Demo accounts

| Username | Password |
| --- | --- |
| priya | traceit |
| arjun | traceit |

The login page has demo buttons to fill the fields. Press Log in after selecting an account. You can also register another demo account. Use fictional details only.

The reports and demo people are fictional; locations use familiar place names. Some product titles are fetched from the public DummyJSON REST API. The images are original generated illustrations for this demonstration. This app uses mock authentication and localStorage; it does not offer secure server-side authentication or multi-device sharing.

## Demo the complete workflow

1. On Discover, search for **Black leather wallet**. Use the Found Items tab and Wallets category.
2. Log in as Arjun. Open the wallet. Enter an identifying detail such as “There is a blue bus ticket in the inner pocket.” Submit the claim.
3. Check the Pending claim and In review report. Reload and check again.
4. Log out and sign in as Priya. Open My reports. Find the wallet, read Arjun’s message and click Accept claim. The report becomes Claimed. Priya cannot claim her own wallet.
5. Switch back to Arjun. Open My reports > My claims. The claim reads Accepted.
6. To check rejection, use Priya to claim Arjun’s **Set of house keys**. Log in as Arjun and reject it. With no other pending claims, the item returns to Open.
7. Try creating a found report, including a photo. Check all required fields by attempting an empty submission. Another demo account should be able to claim it.
8. Edit your profile and confirm the updated name on the details of your own report.
9. Mark one of your lost reports as recovered. Its status becomes Claimed (resolved) without an ownership request.
10. Try the light/dark theme and resize the browser. Theme, reports and local accounts persist after refreshing.

Stay on the same browser, hostname and port to keep the same local data. Use a new private browser session to repeat the story with fresh data.

## How the code works

| File or folder | What it does |
| --- | --- |
| src/main.jsx | Starts React and wraps the application with Router and providers |
| src/App.jsx | Defines page addresses and protected routes |
| src/components/Navbar.jsx | Navigation, pending claims counter and theme switch |
| src/components/ItemCard.jsx | Reusable report card, image and status |
| src/components/AccountForm.jsx | Shared login/register form |
| src/pages/Home.jsx | Discover list, search, filters, sorting, counts |
| src/pages/ReportItem.jsx | Validated report form, optional photo resizing |
| src/pages/ItemDetails.jsx | Route parameter, selected item, claim form |
| src/pages/MyReports.jsx | Owner's reports, incoming and outgoing claims, decisions |
| src/pages/Profile.jsx | Edit the signed-in person's account |
| src/context/AuthContext.jsx | Mock register, login, logout and profile actions |
| src/context/ReportContext.jsx | Shared report state, API samples and user actions |
| src/context/reportReducer.js | Pure function for changing the report and claim arrays |
| src/hooks/useFetch.js | Public API loading, error and retry logic |
| src/hooks/useStorage.js | Read and persist state in browser storage |
| src/data.js | Fictional starter reports, categories and date helpers |
| src/validation.js | Reusable form rules |
| src/index.css | Imports the individual style files |
| src/styles/ | Styles separated into base, navigation, Discover, forms, account screens, report pages, motion and responsive rules |
| src/components/MatchStory.jsx | Animated example on the login and register pages |
| src/components/ClaimProgress.jsx | Three-step claim timeline using the real claim status |
| src/hooks/useReveal.js | Starts animations when sections come into view |
| src/utils/readPhoto.js | Resizes an uploaded image before saving |
| public/images/ | Local WebP pictures for the hero and item cards |
| tests/reportReducer.test.js | Ten automated tests of report and claim rules |

### Components, JSX and props

A React component is a JavaScript function returning JSX. For example, ItemCard receives an item object through props. Home maps the filtered array into ItemCard elements. The stable key helps React identify each item between renders.

### State, Context and localStorage

useState keeps values such as the theme, form feedback and sorting order. Search filters use URL search parameters so they can survive navigation back from details. The AuthProvider shares the signed-in user. The ReportProvider shares the reports and sends actions to useReducer. useStorage saves their changes when React state changes. Account IDs remain stable even if a person edits their name.

### Routing and forms

BrowserRouter reads the address. Routes select the appropriate page component. The parameter in /items/:id is read by useParams. ProtectedRoute redirects a signed-out visitor to Login and remembers the original requested page. React Hook Form registers fields and runs validation before submitting.

### Claim reducer

Each report has a status and an array of claims. Each individual claim has its own status.

| Action | Result |
| --- | --- |
| ADD_REPORT | Creates a new Open report with no claims |
| ADD_SAMPLES | Adds only new API examples |
| ADD_CLAIM | Adds a Pending claim and moves the report to In review |
| DECIDE_CLAIM / Accepted | Marks the report Claimed, accepts one request, rejects others still pending |
| DECIDE_CLAIM / Rejected | Returns the report to Open when all pending claims are rejected |
| MARK_RETURNED | The reporter can resolve an open Lost report |

Claiming is restricted to Found reports by a different signed-in user. Each person can submit one claim per report, and only the original reporter can decide it. These are demo frontend rules, so they do not replace real server authorization.

### API and graceful error handling

The useFetch hook requests two sample product titles from DummyJSON. The provider converts them into fictional reports. Eight local examples always remain available. If the network fails, the Discover page displays an error and a Retry action. API samples are cached with reports, so a retry or page refresh does not overwrite existing claims.

### Design decisions

TraceIt has a forest-green accent, calm neutral backgrounds and a full light/dark theme. Outfit is used for headings and Manrope for text. The hero uses a custom generated Chennai-inspired reunion photograph. All imagery is included locally as optimized WebP files. Native CSS handles responsive layouts, hover feedback, staggered entry animations and transitions. The reduced-motion preference is respected.

### Animation update

- MatchStory displays two sample report cards. CSS keyframes bring the cards in, draw the connecting line and reveal a check. The Replay button increments a React state value used as a key, so React recreates the animated elements and the CSS animations start again. The sample is illustrative; no claims are automatically approved.
- The account form uses CSS delays on individual fields. The same AccountForm component handles login and registration, which avoids copying validation and password visibility code.
- useReveal uses IntersectionObserver to trigger the example and the Discover instructions once they enter the viewport. The content remains visible even when the browser does not support the observer.
- ClaimProgress receives the real claim status as a prop, not a separate animation timer. A claim stays Pending until an owner accepts or rejects it. Status text is always visible.
- motion.css contains common animations and feedback for fields, badges, tabs, cards and confirmation messages. auth.css contains only account page styling and the example animation. No animation framework or extra package was added.

This revision was developed with AI assistance. Read the components, try the workflow, and make your own changes before submission.

## Verification

- Production build compiled successfully.
- All ten automated reducer tests passed.
- The original version used a live public API and tested failure/retry. The updated version uses a controlled API response during browser regression checks.
- Browser checks passed for login validation, password visibility, Replay, protected-route signup, filters, claim submission/acceptance/rejection, claim tracking, photo upload, profile updates, persistence and dark mode.
- Account pages checked for horizontal overflow at 320, 390, 600, 768, 800, 1024 and 1440 pixels. Reduced-motion mode shows the finished matching example without waiting for the animation.
- The class linter has four advisory warnings in the existing Context and storage/fetch hooks; there are no lint errors.

Study the project and run through the demo before submitting. In particular, be ready to explain why the reducer returns a new array, why the same state is shared by Discover, Item Details and My Reports, and how the new Replay button uses React state.
