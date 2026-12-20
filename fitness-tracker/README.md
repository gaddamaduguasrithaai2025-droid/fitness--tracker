# Stride — Fitness Tracker

A free, responsive fitness tracker built with HTML, CSS, JavaScript, browser LocalStorage, and Chart.js. It runs locally in your browser and does not need an account, backend, or paid API.

## Features

- Dashboard with daily steps, calories, workout minutes, estimated distance, and goal progress.
- Add, edit, and delete walking, running, cycling, gym, and yoga activities.
- Activity history with date and exercise-type filters.
- Weekly, monthly, and yearly progress charts and summary cards.
- Custom daily step, calorie, and active-time goals.
- Your activities and goals persist in LocalStorage on this browser/device.
- Responsive layout for desktop and mobile, motivational quotes, and a confirmed reset option.

> Chart.js and the web fonts are loaded from public CDNs, so an internet connection is needed for those visual extras. The activity tracker itself works locally without a backend.

## Project files

```text
fitness-tracker/
├── index.html
├── style.css
├── script.js
└── README.md
```

## Run in Visual Studio Code

1. Install [Visual Studio Code](https://code.visualstudio.com/) if it is not already installed.
2. Create a folder named `fitness-tracker` wherever you keep your projects.
3. In VS Code, choose **File → Open Folder...** and open `fitness-tracker`.
4. Create four files in the Explorer: `index.html`, `style.css`, `script.js`, and `README.md`.
5. Paste the matching project code into each file and save with **Ctrl+S**.
6. Install the **Live Server** extension:
   - Click the Extensions icon on the left (or press **Ctrl+Shift+X**).
   - Search for **Live Server** by Ritwick Dey and click **Install**.
7. Right-click `index.html` in the Explorer and select **Open with Live Server**. Your browser will open the app. You can also use the **Go Live** button in the VS Code status bar.

## Test the features

1. Click **Add activity**. Enter a name, exercise type, duration, calories, steps, and date, then save.
2. Check the dashboard cards and daily goal progress. Add an activity dated today to see today's totals change.
3. Open **Activities** to see your history. Try both filters, then use the pencil button to edit an entry and the × button to delete it. Deletion asks for confirmation.
4. Open **My goals**, change the targets, and save. Return to the dashboard and check the updated progress.
5. Open **Progress** and switch between Week, Month, and Year. Summary cards and charts update for the selected period.
6. Refresh the browser or close and reopen it. Your saved activities and goals should remain.
7. Click **Reset my data** in the sidebar. Confirm only if you want to delete all saved activities and restore default goals.

All stored information stays in this browser's LocalStorage. Clearing browser site data, using a different browser/device, or opening the app in a private window may remove or separate the saved data.

## Upload to GitHub

### Create the repository

1. Sign in at [GitHub](https://github.com/).
2. Click the **+** button in the top-right and choose **New repository**.
3. Enter `CodeAlpha_FitnessTracker` as the repository name.
4. Choose **Public** if your internship submission needs to be viewable, and leave **Add a README file** unchecked (the project already has one).
5. Click **Create repository** and keep the page open to see the repository URL.

### Push the project from VS Code

1. In VS Code, open **Terminal → New Terminal**. Confirm that the terminal is in your `fitness-tracker` folder.
2. If Git has not been configured on your computer before, set your name and email (use the email connected to your GitHub account):

   ```bash
   git config --global user.name "Your Name"
   git config --global user.email "you@example.com"
   ```

3. Run these commands in the project terminal:

   ```bash
   git init
   git add index.html style.css script.js README.md
   git commit -m "Create fitness tracker app"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/CodeAlpha_FitnessTracker.git
   git push -u origin main
   ```

4. Replace `YOUR-USERNAME` with your GitHub username. When asked to sign in, complete GitHub's browser authentication flow. Do not put a password or access token in the command.
5. Refresh the repository page. The project files should appear.

If Git says a remote named `origin` already exists, check it with `git remote -v` and update it using:

```bash
git remote set-url origin https://github.com/YOUR-USERNAME/CodeAlpha_FitnessTracker.git
git push -u origin main
```

## Copy your submission link

Open the repository on GitHub and copy the URL from your browser's address bar. It will look like:

```text
https://github.com/YOUR-USERNAME/CodeAlpha_FitnessTracker
```

Submit that repository link to your internship portal. Make sure the repository is public if reviewers need to access it.
