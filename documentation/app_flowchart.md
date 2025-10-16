flowchart TD
    Start[Start]
    Start --> AuthCheck{User authenticated}
    AuthCheck -- No --> Login[Login Page]
    AuthCheck -- Yes --> Dashboard[Dashboard]
    Login -- Submit credentials --> AuthProcess[Authenticate user]
    Login -- Go to sign up --> Signup[Sign Up Page]
    Signup -- Submit registration --> AuthProcess
    AuthProcess --> AuthCheck
    Dashboard -- Play game --> Play[Play Game]
    Dashboard -- View leaderboard --> Leaderboard[Leaderboard]
    Dashboard -- Settings --> Settings[Settings]
    Play --> GameBoard[Game Board]
    GameBoard -- Game over --> SubmitScore[Submit Score]
    SubmitScore --> API[Scores API]
    API --> Database[Database]
    Database --> Dashboard
    Leaderboard -- Fetch data --> API
    API --> LeaderboardDisplay[Display leaderboard]
    LeaderboardDisplay --> Dashboard
    Settings -- Change theme --> ThemeSwitch[Switch Theme]
    ThemeSwitch --> Dashboard