# App Flow Document

## Onboarding and Sign-In/Sign-Up

When a new user lands on the Next.js Snake game application, they first arrive at the public landing page. This page offers a brief introduction to the game, invites the visitor to sign up or sign in, and displays a prominent button labeled “Get Started.” Clicking this button routes the visitor to the authentication area.

On the sign-up page, the user is asked to enter an email address and choose a secure password. After submitting this information, the application creates a new account by hashing the password with bcrypt, storing the credentials in the PostgreSQL database, and establishing a session for the user. A welcome notification appears, and the user is then redirected automatically to the protected dashboard area.

If the user already has an account, they click the “Sign In” link to reach the login form. Here they provide their registered email and password. Successful authentication sets a secure session cookie and brings them to the main dashboard. A “Forgot Password” link is available below the login fields. Clicking it sends the user to a password recovery page where they enter their email address. The server generates a temporary token and sends a reset link via email. By following that link, the user lands on a reset-password page where they can choose a new password. After resetting, they return to the login form to authenticate with their new credentials.

After signing in, the user sees a “Sign Out” button in the sidebar. Clicking this button ends the session, clears the authentication cookie, and returns the user to the landing page.

## Main Dashboard or Home Page

Once authenticated, the user arrives at the Player Dashboard. The layout features a left-hand sidebar and a top header. The sidebar contains links labeled “Dashboard,” “Play,” “Leaderboard,” and “Settings,” along with the “Sign Out” button at the bottom. The header displays the application logo, a theme toggle switch for light or dark mode, and the user’s avatar.

The default view of the Player Dashboard shows an overview of personal best scores, recent game history, and a quick-launch button for starting a new game. A responsive data table component lists the user’s most recent sessions with columns for date, score, and duration. Above the table, a button labeled “Start New Game” takes the user directly to the game screen.

Navigation is clear: clicking “Play” in the sidebar also brings up the game screen; clicking “Leaderboard” shows the global scoreboard; clicking “Settings” opens account management. The user can always return to the Dashboard by clicking its link in the sidebar.

## Detailed Feature Flows and Page Transitions

When the user clicks “Start New Game,” they transition to the Play page. This page embeds a GameBoard component that displays a grid of cells styled with Tailwind CSS. A “Start” button sits above the board. Clicking “Start” initializes the game loop, causing the snake to appear in the center cell and begin moving at a steady pace. Keyboard arrow keys control the snake’s direction. As the snake eats food items, the score counter in the header updates in real time. If the snake collides with a wall or itself, the game loop stops.

On game over, a modal dialog appears over the board. It shows the user’s final score and offers two buttons: “Play Again” and “Submit Score.” Choosing “Play Again” closes the modal, resets the game state, and restarts the game loop. Choosing “Submit Score” triggers a POST request to the `/api/scores` endpoint. The request includes the user’s session cookie and the score value. The backend API validates the session, records the score in the PostgreSQL `scores` table via Drizzle ORM, and returns a success response. The client then fetches updated user history and leaderboard data to reflect the new entry.

When the user clicks “Leaderboard” in the sidebar, they land on a Leaderboard page. This page issues a GET request to the `/api/leaderboard` endpoint, which retrieves the top 50 scores across all users. The data-table component displays ranks, user names, and scores in descending order. If the user is not signed in, the application redirects them to the sign-in page before accessing this content.

If the user wants to review their personal progress, they click “Dashboard” and see their own score history. Behind the scenes, the Dashboard issues a GET request to `/api/scores` with the user’s session, fetching all scores associated with that user. The same data-table component lists each record.

## Settings and Account Management

The Settings page allows the user to manage personal information and preferences. At the top, form fields display the user’s email and a masked password field. The user can update their password by entering a new one and clicking “Save Changes.” This action issues a request to `/api/auth/update-password`, which validates the session, hashes the new password, and updates the database. A confirmation message appears once the operation succeeds.

Below the password section, a theme selection toggle lets the user switch between light, dark, and system theme modes. Changing the toggle updates the theme immediately and persists the preference in local storage. Finally, the Settings page includes a section for notification preferences (for example, toggling email reminders for weekly high-score summaries). Changes there update the user’s profile via a PUT request to `/api/users/preferences`.

After saving any settings, the user can click “Back to Dashboard” to return to the main flow, or use the sidebar navigation to move to Play or Leaderboard.

## Error States and Alternate Paths

If the user enters invalid credentials on login, an inline error message appears stating “Invalid email or password.” The login form remains visible for correction. During sign-up, if the email is already in use, the form displays “Email already registered.”

During password reset, if the token is expired or invalid, the reset page shows a message, “Reset link is no longer valid,” and provides a link to request a new reset email. If the application loses internet connectivity while playing, the game loop pauses and a banner appears at the bottom saying “Connection lost. Trying to reconnect.” If reconnection fails after several attempts, a modal offers to restart the game when back online.

When submitting a score, if the API returns an error (for example, session expired), a dialog alerts the user that they must sign in again. Clicking “OK” on this dialog redirects to the login page.

Any unhandled route—for example, visiting `/api/unknown` or a nonexistent page—redirects the user to a friendly 404 page. From there they can click a link to go back to the Dashboard if signed in or to the landing page if not.

## Conclusion and Overall App Journey

In this Snake game application, a new player arrives at the landing page, signs up with email and password, and lands on a protected Dashboard. From there they navigate to the Play page and start their first game, controlling the snake with arrow keys. When the snake collides and the game ends, a modal allows them to restart or submit their score. Submitting records the score in the PostgreSQL database. The player then explores the Leaderboard to see global rankings and checks their personal history on the Dashboard. Finally, the user can customize account settings, update their password, and switch themes before signing out. Every step flows naturally, ensuring that from sign-up to high-score chasing, the journey remains clear, uninterrupted, and engaging.