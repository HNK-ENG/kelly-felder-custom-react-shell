# Kelly Felder — a custom React shell with micro frontends

## Running the application

### What you need

- **Node.js 24** and npm.
- **Docker** with Docker Compose, to run the backend.
- **The backend**, [HNK-ENG/FLY](https://github.com/HNK-ENG/FLY): a Django
  REST API that serves the categories, products, carts, favourites, accounts
  and orders.

### 1. Start the backend

Clone FLY and follow its README. In short:

```bash
git clone https://github.com/HNK-ENG/FLY.git ~/FLY
cd ~/FLY
cp .env.example .env
./scripts/fly_start.sh    # starts the API and database, runs migrations

# load the sample categories and products
docker compose exec backend python manage.py seed_categories
docker compose exec backend python manage.py seed_products
```

The API then runs at <http://localhost:8000/api/>. In FLY's `.env`, set
`FRONTEND_BASE_URL=http://localhost:5173` and add `http://localhost:5173` to
`CORS_ALLOWED_ORIGINS`. To use an MFE on its own, also add that MFE's origin,
for example `http://localhost:30722`.

### 2. Create the `.env` files

Each app reads its ports and URLs from a `.env` file in its folder. These
files are not committed, and Vite stops with an error such as
`SHELL_PORT is not set` if one is missing. Create them with these values:

```bash
# shell/.env
VITE_API_BASE_URL=http://localhost:8000
SHELL_PORT=5173
PRODUCT_MFE_URL=http://localhost:30722
CART_MFE_URL=http://localhost:30723
USER_MFE_URL=http://localhost:30724
```

```bash
# product-mfe/.env   (cart-mfe: MFE_PORT=30723, user-mfe: MFE_PORT=30724)
VITE_API_BASE_URL=http://localhost:8000
MFE_HOST=http://localhost
MFE_PORT=30722
```

Each `*_MFE_URL` in the shell must match `MFE_HOST:MFE_PORT` of that MFE.

### 3. Install and run in development

From the repository root:

```bash
npm run install:all   # install all four apps
npm run dev:all       # start all four dev servers
```

Then open <http://localhost:5173/>. The shell loads the three remotes from
their own servers, so all four must be running.

### Build and serve the production build

```bash
npm run build:all     # builds the three remotes, then the shell
npm run preview:all   # serves each app's build on the same ports
```

Each app's build goes to its own `dist/` folder. Each remote's
`dist/remoteEntry.js` is the file the shell loads.

### Code checks

```bash
npm run typecheck:all
npm run lint:all
npm run format:check:all
```

Each app also has its own `dev`, `build`, `preview`, `typecheck`, `lint` and
`format` scripts. CI runs the checks for every app on each push and pull
request.

## Running the tests

The end-to-end tests are in [`e2e/`](e2e/). They use
[Playwright](https://playwright.dev/) with Chromium and test the storefront as
a user sees it: the built shell with all three remotes, against a real
backend.

### What you need

- Node.js, Docker and a clone of [FLY](https://github.com/HNK-ENG/FLY), as
  above. 
  to be running.
- The four apps installed (`npm run install:all`).
- The test dependencies and the browser:

  ```bash
  cd e2e
  npm install
  npx playwright install chromium   
  ```

### Run them

```bash
cd e2e
npm test
```

`npm test` runs [`e2e/run.sh`](e2e/run.sh), which does the whole run:

1. starts FLY's test backend on port `8001`, with a fresh database and seeded
   test data
2. builds the four apps in e2e mode, using each app's committed `.env.e2e`,
   which points them at the test backend
3. serves the built apps on their usual ports
4. runs Playwright
5. always cleans up afterwards: stops the servers, deletes the `dist/` folders
   and removes the test containers

Before you start:

- **Stop your dev or preview servers.** The tests use the same ports, and
  `run.sh` stops if a port is in use.
- **Say where FLY is** if it is not in `~/FLY`:

  ```bash
  FLY_DIR=/path/to/FLY npm test
  ```

To run only some tests, pass arguments to Playwright after `--`:

```bash
npm test -- smoke.spec.ts               # one file
npm test -- -g "logging out"            # tests whose name matches
npm test -- --update-snapshots=all      # rewrite every screenshot
```

The tests run one at a time, because they share one test database.


## What the tests cover

Each test file in [`e2e/tests/`](e2e/tests/) covers one area of the
storefront. The test names are plain sentences, and each test walks through
the steps a user takes, so the files also describe how the storefront
behaves. **To understand a feature, or to check a change, read the matching
test file and follow its steps.**

| File | Covers |
| ---- | ------ |
| [`products.spec.ts`](e2e/tests/products.spec.ts) | The product MFE: the landing page with each category's top sellers, category and subcategory listings, pagination, search, sorting by price, the price filter and the product detail page. |
| [`cart.spec.ts`](e2e/tests/cart.spec.ts) | The full checkout, across the cart, user and product MFEs. An existing customer fills the bag as a guest, logs in at checkout and places the order. A new customer registers at checkout and places the order. |
| [`favorite.spec.ts`](e2e/tests/favorite.spec.ts) | Favourites: hearting a product updates the navbar badge and the Favourites page, favourites survive a reload and sync across tabs, and a guest's favourites move to the account at login. |
| [`user.spec.ts`](e2e/tests/user.spec.ts) | The user MFE: login with a login link, broken and unsafe login links, unknown and invalid emails, registration and its validation, the account page with orders, logging out and an invalid session. |
| [`mfe-errors.spec.ts`](e2e/tests/mfe-errors.spec.ts) | What happens when a remote fails: a remote that cannot load breaks only its own section, it loads with "Try again" or after navigating once its server is back, and a remote that crashes while rendering shows its own message. |

