PIPE QUIZ WEB APP V4

Data format: points|reference|question|answer

Scoring:
- Each question's maximum value comes directly from its points field.
- Correct awards the full points value.
- Incorrect creates buttons from 0 through points minus 1. A 3-point question shows 0, 1, and 2.
- Choosing Correct or a partial-credit button saves the score and advances without opening the score dialog.
- Answering the final question opens the final score.
- Start Again resets and restarts the same filtered quiz, reshuffling when randomization is enabled.
- Main Page / New Quiz returns to setup for a new file, URL, filter selection, or randomization choice.

Run locally:
Extract all files into one folder. Recommended: run "py -m http.server 8000" in the folder, then open http://localhost:8000. Directly opening index.html supports local file upload. URL loading requires CORS permission.
