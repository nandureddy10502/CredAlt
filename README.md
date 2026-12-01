# CredAlt — Alternative Credit Scorer for the Unbanked

**Live Deployment:** [https://credalt-eta.vercel.app/](https://credalt-eta.vercel.app/)  
**Repository:** [https://github.com/nandureddy10502/CredAlt](https://github.com/nandureddy10502/CredAlt)

CredAlt is a full-stack credit underwriting application designed for unbanked and informal-economy borrowers (gig drivers, street market merchants, independent artisans, and daily-wage workers) who do not have traditional credit bureau histories.

Instead of FICO/CIBIL records, applicants are evaluated using **six alternative behavioral features**, scored with an **XGBoost classifier**, explained per-applicant using **SHAP (`TreeExplainer`)**, and summarized into plain-English underwriting memos via the **Google Gemini API** (with an instant deterministic rule fallback).

---

## Architecture & Workflow

CredAlt uses a decoupled 3-service architecture. In cloud deployment, **Vercel Services** (`vercel.json`) hosts the React frontend and Express backend under a single domain (`/api/*` rewritten to `backend`, `/*` rewritten to `frontend`), while the Python ML microservice is decoupled with a `Procfile` for container hosting (such as Render) to stay well under Vercel's 500 MB serverless function bundle limit.

```text
┌────────────────────────────────────────────────────────────────────┐
│                     Frontend (React 18 + Vite)                     │
│  Tailwind CSS • IBM Plex Sans & Mono • Recharts • React Router v7  │
│  - Split Login / Registration with Role Selection                  │
│  - Loan Officer Underwriting Queue (KPIs, Tier Mix, Search/Filter) │
│  - Applicant Credit Portal (Own Applications, Score & SHAP View)   │
│  - 3-Step Intake Wizard with Persona Presets & Telemetry Sliders   │
│  - Dossier Detail View (Calibrated Gauge, SHAP Chart, Credit Memo) │
└─────────────────────────────────┬──────────────────────────────────┘
                                  │ HTTPS / REST (/api/*)
                                  ▼
┌────────────────────────────────────────────────────────────────────┐
│                  Primary Backend (Node.js + Express)               │
│  - Auth & RBAC: JWT (7d) + bcryptjs (10 rounds), loan_officer vs   │
│    applicant route guards                                          │
│  - Persistence: MongoDB Atlas via Mongoose with global serverless  │
│    connection caching and strict HTTP 503 when DB is unreachable   │
│  - ML Bridge: Axios client (30s timeout) with domain heuristic     │
│    fallback if ML_SERVICE_URL is offline or cold-starting          │
└─────────────────────────────────┬──────────────────────────────────┘
                                  │ HTTP POST /predict (JSON)
                                  ▼
┌────────────────────────────────────────────────────────────────────┐
│               AI / ML Microservice (Python + FastAPI)              │
│  - Pydantic input validation (ApplicantInput schema)               │
│  - XGBoost Classifier (default probability -> 0–100 Trust Score)   │
│  - SHAP TreeExplainer (per-feature positive/negative attribution)  │
│  - Google Gemini API via google-genai (2.8s async timeout cap)     │
│    with instant deterministic rule-based memo fallback             │
└────────────────────────────────────────────────────────────────────┘
```

### End-to-End Application Flow
1. **Authentication:** Users register or sign in via `/api/auth/register` or `/api/auth/login` as either an `applicant` or a `loan_officer`, receiving a 7-day JWT stored client-side.
2. **Intake & Scoring:** An authenticated user submits borrower details and behavioral metrics through the 3-step form (`POST /api/applications`).
3. **ML Inference & Memo Generation:** Express forwards the metrics to FastAPI (`POST /predict`), which runs XGBoost inference, computes local SHAP point contributions, and generates a 3–4 sentence underwriting memo with Google Gemini (falling back immediately to a deterministic template if the API key is missing or the 2.8s timeout is exceeded).
4. **Resilient Fallback (Decoupled Cloud Mode):** If `ML_SERVICE_URL` is unreachable from Express (and `STRICT_AI_SERVICE` is not `"true"`), `backend/services/aiService.js` computes a calibrated heuristic score and attribution breakdown so submissions remain functional even if the Python container is sleeping.
5. **Persistence & Triage:** Express derives an initial triage status (`APPROVED` for score ≥ 80, `REJECTED` for < 45, `MANUAL_REVIEW` otherwise) and saves both the `Applicant` and `ApplicationRecord` documents to MongoDB.
6. **Supervisory Review:** Loan officers inspect the full dossier (`/applications/:id`), review the SHAP chart and memo, add audit notes, and update the final decision (`PATCH /api/applications/:id/status`), which stamps `reviewedBy` and `reviewedAt`.

---

## Key Features & Technical Details

### 1. Alternative Behavioral Features
The scoring pipeline (`ml_service/generate_and_train.py`) uses six quantitative features:
- `wallet_transaction_frequency` — Monthly digital wallet transactions (payments received and vendor transfers).
- `avg_utility_days_late` — Average days past due on electricity, water, or gas bills.
- `prepaid_recharge_regularity` — Consistency percentage (0–100%) in recurring mobile top-ups.
- `gig_platform_rating` — Weighted customer rating (1.0–5.0) on delivery, rideshare, or freelance platforms.
- `monthly_income_estimate` — Estimated monthly digital cash inflow (USD).
- `microloan_repayment_ratio` — On-time repayment ratio (0.0–1.0) on prior micro-advances.

### 2. Machine Learning & Explainability (`ml_service/`)
- **Synthetic Dataset:** `generate_and_train.py` uses `Faker` and `NumPy` to generate 2,000 synthetic borrower records (`ml_service/data/synthetic_applicants.csv`) where `loan_default` (0/1) is derived from a logistic latent-risk formula with Gaussian noise.
- **Model:** `XGBClassifier` (`n_estimators=120`, `max_depth=4`, `learning_rate=0.07`, `subsample=0.85`, `colsample_bytree=0.85`, `eval_metric="logloss"`), evaluated on a 20% stratified holdout split (**0.9656 ROC-AUC**, **97.5% accuracy** on the synthetic test partition) and exported with its `shap.TreeExplainer` into `ml_service/models/credit_model.pkl`.
- **Trust Score Mapping:** Default probability `p` is converted to `trustScore = round((1 - p) * 100)` across four tiers:
  - `80–100`: `EXCELLENT` (Prime)
  - `65–79`: `GOOD` (Good)
  - `50–64`: `FAIR` (Fair)
  - `0–49`: `HIGH_RISK` (High risk)
- **SHAP Attribution:** Signs are inverted (`-raw_shap * 15.0`) so positive values represent features that increase the borrower's Trust Score and negative values represent features that increase default risk.

### 3. Direct Google Gemini Memo Synthesis
- `ml_service/main.py` calls the Google Gemini API directly via the `google-genai` SDK (`GEMINI_API_KEY` loaded via `python-dotenv`), wrapped in an `asyncio.wait_for(..., timeout=2.8)` cap to keep `/predict` fast.
- If `GEMINI_API_KEY` is missing, invalid, or exceeds the timeout, it falls back immediately without retries to `CredAlt Rule Synthesizer (Instant Fallback)`.

### 4. Security, RBAC & Serverless MongoDB Persistence (`backend/`)
- **Authentication:** `bcryptjs` password hashing (10 salt rounds in `User` pre-save hook) and `jsonwebtoken` Bearer auth (`verifyToken` + `requireRole` middleware).
- **Strict Persistence:** No silent in-memory fallback. `backend/config/db.js` caches the Mongoose connection/promise on `global.mongoose` for Vercel serverless cold starts, and `requireDb` awaits connection resolution or returns an explicit HTTP `503` if MongoDB is offline.

### 5. Frontend Design System (`frontend/`)
- Built with **React 18**, **Vite 5**, **Tailwind CSS 3**, **React Router v7**, **Recharts**, and **Lucide React** (custom Tailwind components; no external component kit).
- Ledger-inspired light neutral palette (`#f7f7f5` background, `#ffffff` cards, `#14532d` forest-green primary accent) paired with **IBM Plex Sans** and **IBM Plex Mono** with tabular figures.
- Includes calibrated `0–100` score gauges and inline threshold scales (`LedgerPrimitives.jsx`), diverging SHAP bar charts (`ShapChart.jsx`), role-aware navigation, and mobile menu support.

---

## Project Structure

```text
├── vercel.json                          # Vercel Services config (frontend + backend rewrites)
├── README.md
├── backend/
│   ├── config/
│   │   └── db.js                        # Serverless global-cached Mongoose connection
│   ├── middleware/
│   │   └── auth.js                      # verifyToken, requireRole, async requireDb
│   ├── models/
│   │   ├── User.js                      # Auth user schema (bcrypt pre-save hook, RBAC role)
│   │   ├── Applicant.js                 # Borrower demographics schema
│   │   └── ApplicationRecord.js         # Scored dossier, SHAP array, memo & review status
│   ├── routes/
│   │   ├── auth.js                      # /api/auth/register, /login, /me
│   │   └── applications.js              # /api/applications CRUD, /my, /:id/status, /seed
│   ├── services/
│   │   └── aiService.js                 # FastAPI client (30s timeout) + heuristic fallback
│   ├── seed.js                          # Seeds demo loan officer, applicant & sample dossier
│   ├── server.js                        # Express app entry point (exports app for Vercel)
│   ├── .env.example
│   └── package.json
├── ml_service/
│   ├── data/
│   │   └── synthetic_applicants.csv     # 2,000 synthetic borrower records
│   ├── models/
│   │   └── credit_model.pkl             # Trained XGBoost model + SHAP TreeExplainer
│   ├── generate_and_train.py            # Synthetic data generator & XGBoost training script
│   ├── main.py                          # FastAPI service (/health, /predict, Gemini synthesis)
│   ├── test_predict.py                  # Direct inference unit check
│   ├── verify_cloud_llm.py              # End-to-end TestClient check (Gemini + fallback)
│   ├── Procfile                         # Container start command (Render / Railway)
│   ├── requirements.txt
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── LedgerPrimitives.jsx     # BrandMark, StatusIndicator, ScoreScaleBar, formatters
    │   │   ├── Navbar.jsx               # Role-aware top bar & mobile navigation
    │   │   ├── Dashboard.jsx            # Loan officer queue, portfolio KPIs & tier mix bar
    │   │   ├── ApplicationDetail.jsx    # Underwriting dossier view & officer decision actions
    │   │   ├── ApplicationForm.jsx      # 3-step intake wizard with sample presets
    │   │   ├── ScoreGauge.jsx           # Circular SVG trust score dial + linear scale
    │   │   ├── ShapChart.jsx            # Recharts horizontal diverging SHAP bar chart
    │   │   └── ModelSpec.jsx            # Pipeline & feature engineering specification page
    │   ├── config/
    │   │   └── api.js                   # Dynamic VITE_API_URL / relative /api URL helper
    │   ├── context/
    │   │   └── AuthContext.jsx          # JWT session state, login, register & logout
    │   ├── pages/
    │   │   ├── Login.jsx                # Asymmetric split sign-in/register + dossier preview
    │   │   └── ApplicantPortal.jsx      # Borrower self-service portal
    │   ├── App.jsx                      # React Router v7 routes & ProtectedRoute guards
    │   ├── main.jsx
    │   └── index.css
    ├── .env.example
    ├── tailwind.config.js
    ├── vite.config.js
    └── package.json
```

---

## Local Setup & Quick Start

### Prerequisites
- Node.js 18+
- Python 3.10+
- MongoDB (local instance or MongoDB Atlas cluster)

### 1. Configure Environment Variables
Copy the `.env.example` template in each service folder into `.env`:

- **`backend/.env`**: Set `MONGODB_URI`, `JWT_SECRET`, `ML_SERVICE_URL=http://127.0.0.1:8000`, and `CLIENT_URL=http://localhost:5173`.
- **`ml_service/.env`**: Set `GEMINI_API_KEY` (optional — if omitted, the service automatically uses the instant rule-based memo fallback).
- **`frontend/.env`**: Leave `VITE_API_URL` blank to use the Vite dev proxy (`/api` → `http://localhost:5000`), or set `VITE_API_URL=http://localhost:5000`.

### 2. Start the Python ML Microservice (Port 8000)

```bash
cd ml_service
pip install -r requirements.txt

# Optional: regenerate synthetic dataset and retrain XGBoost + SHAP artifact
python generate_and_train.py

# Start FastAPI
python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```

### 3. Seed Demo Accounts & Start the Express Backend (Port 5000)

```bash
cd backend
npm install

# Optional: seed demo loan officer, borrower account, and initial dossier
npm run seed

npm start
```

Demo accounts created by `npm run seed` (also available as 1-click demo buttons on `/login`):
- **Loan Officer:** `officer@credalt.io` / `Password123!`
- **Applicant:** `borrower@credalt.io` / `Password123!`

### 4. Start the React Frontend (Port 5173)

```bash
cd frontend
npm install
npm run dev
```

Open **`http://localhost:5173`** in your browser.

---

## API Reference

### Primary Backend (Express)
| Method | Endpoint | Description | Access |
|---|---|---|---|
| `POST` | `/api/auth/register` | Register a new account (`name`, `email`, `password`, `role`) | Public |
| `POST` | `/api/auth/login` | Authenticate user and return 7-day JWT + user profile | Public |
| `GET` | `/api/auth/me` | Return current authenticated user profile | Bearer Token |
| `GET` | `/api/health` | Return backend, MongoDB, and ML service connectivity status | Public |
| `GET` | `/api/applications` | List dossiers (supports `search`, `status`, `tier`, `sort`, `limit`) | `loan_officer` |
| `GET` | `/api/applications/my` | List dossiers belonging to the authenticated user | Authenticated |
| `POST` | `/api/applications` | Score applicant via ML service and persist dossier to MongoDB | Authenticated |
| `GET` | `/api/applications/:id` | Retrieve single dossier (metrics, SHAP values, memo, status) | Officer or Owner |
| `PATCH` | `/api/applications/:id/status` | Update status (`PENDING`, `APPROVED`, `REJECTED`, `MANUAL_REVIEW`) and notes | `loan_officer` |
| `POST` | `/api/applications/seed` | Score and insert 5 sample borrower personas into MongoDB | `loan_officer` |

### ML Microservice (FastAPI)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | Service metadata and model load status |
| `GET` | `/health` | Health check and loaded XGBoost feature names |
| `POST` | `/predict` | Validates `ApplicantInput`, runs XGBoost + SHAP + Gemini memo synthesis |

---

## Verification Scripts

Run the FastAPI verification suite to test XGBoost inference, SHAP attribution, direct Gemini synthesis (< 3s), and instant rule fallback:

```bash
cd ml_service
python verify_cloud_llm.py
```

Build check for the React frontend:

```bash
cd frontend
npm run build
```
