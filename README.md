# TechnicalAssignment

## Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/<your-username>/TechnicalAssignment.git
   cd TechnicalAssignment
   ```
2. **Install dependencies:**
   ```bash
   npm install
   ```
3. **Run tests:**
   - Standard run:
     ```bash
     npx codeceptjs run
     ```
   - With step-by-step output:
     ```bash
     npx codeceptjs run --steps
     ```
   - Run in parallel on multiple browsers:
     ```bash
     npx codeceptjs run-workers 3 profile1 -c codecept.conf.js --steps
     ```

## Scenarios

- **Creative filtering:**
  - Applies filters and checks that only the expected creatives are shown.
- **Creative sorting:**
  - Ensures the order of creatives matches the expected sorting (by date or size).
- **Creative data validation:**
  - Checks that a specific creative (Banner) is loaded, takes a screenshot, performs OCR to validate text, and compares the image to a reference for pixel-perfect accuracy.
- **Login:**
  - Automates login using credentials from the `.env` file.


## How would you execute the test in parallel on multiple browsers?

- **Multiple browsers:** I configured the `multiple` section in `codecept.conf.js` with a `profile1` containing **Chromium, Firefox, and WebKit**. This ensures the same tests run across all configured browsers.  

- **Parallel execution:** To run tests simultaneously, use the `-workers` flag to specify the number of parallel processes. For example:

```bash
npx codeceptjs run-workers 3 profile1 -c codecept.conf.js
```

## How would you ensure that Ads are pixel-perfect?

- I used the custom `compareImages` helper, which performs a **pixel-by-pixel comparison** between two images — a screenshot of the Ad and a stored reference image.  
- The function loads both images into separate canvases using the **`canvas`** library, extracts their RGBA pixel data, and then compares each corresponding pixel.  
- For each pixel, it calculates the **Euclidean distance** between their color values (R, G, B, and A).  
  - If the difference is larger than a small threshold (to ignore tiny noise variations), it counts that pixel as mismatched.  
  - It then calculates the **percentage of mismatched pixels** relative to the total number of pixels in the image.  
- Finally, it returns `true` if the mismatch percentage is less than or equal to the allowed `tolerance` value.  

#### Example usage

```js
await compareImages('actual.png', 'reference.png', 0);
```
## How would you handle flaky tests?

- I increased timeouts and used dynamic waits (e.g., `waitForElement`) instead of hardcoded delays.
- I handled **lazy loading** by waiting for all elements to appear and scrolling through containers until all creatives are fully loaded.  
  - In the `confirmCreatives` function, I scroll the container and wait for all creatives to load before validation.  
- I ensured the browser window size is large enough to avoid UI scaling issues.
- I run tests separately from one another to debug flakiness.


