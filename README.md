# Adaptive AI-Driven Personalized Learning Path Recommender

## Project Overview

This project is a full-stack application designed to provide personalized learning paths for users based on their career goals and skill levels. It includes features such as progress tracking, gamification, analytics, and a conversational chatbot powered by the Gemini API.

---

## Features

- **User Authentication**: Secure registration and login functionality.
- **Personalized Learning Paths**: Dynamically generated learning paths tailored to user goals.
- **Progress Tracking**: Track overall progress, quiz scores, and module completion.
- **Gamification**: XP points, streaks, badges, and leaderboards to enhance engagement.
- **Analytics Dashboard**: Visualize progress, mastery percentages, and weak areas.
- **Conversational Chatbot**: AI-powered chatbot for skill-gap analysis and guidance.

---

## Tech Stack

### Frontend

- React
- Tailwind CSS
- Recharts (for analytics visualization)

### Backend

- Node.js + Express
- MongoDB (database)
- Gemini API (chatbot integration)

---

## Setup Instructions

### Prerequisites

- Node.js (v16+)
- MongoDB Atlas account

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd path-recommendation
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables:
   - Create a `.env` file in the root directory.
   - Add the following variables:
     ```env
     MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/<dbname>?retryWrites=true&w=majority
     SECRET_KEY=your_secret_key
     ```
4. Start the development server:
   ```bash
   npm run dev
   ```

---

## API Endpoints

### Authentication

- **POST /api/register**: Register a new user.
- **POST /api/login**: Authenticate a user and return a JWT.

### Learning Path

- **GET /api/learning-path**: Fetch the user's personalized learning path.
- **POST /api/progress**: Update user progress.

### Gamification

- **POST /api/xp**: Update XP points.
- **GET /api/leaderboard**: Fetch the leaderboard.
- **POST /api/streak**: Update streak days.

### Chatbot

- **POST /api/chat**: Communicate with the chatbot (via Gemini API).

---

## Database Schema

### User

```json
{
  "email": "string",
  "password": "string",
  "xpPoints": "number",
  "streakDays": "number"
}
```

### Learning Path

```json
{
  "userId": "ObjectId",
  "modules": [
    {
      "title": "string",
      "description": "string",
      "completed": "boolean"
    }
  ]
}
```

### Progress

```json
{
  "userId": "ObjectId",
  "overallProgress": "number",
  "quizScores": [
    {
      "module": "string",
      "score": "number"
    }
  ]
}
```

### Chatbot Interaction

```json
{
  "userId": "ObjectId",
  "careerGoal": "string",
  "skillGaps": ["string"],
  "recommendedPath": "string"
}
```

---

## Future Enhancements

- Mobile app support.
- Offline mode for learning materials.
- Integration with external learning platforms (e.g., Coursera, edX).
- Voice assistant and multilingual support.

---

## Contributors

- **Your Name**: Developer

---

## License

This project is licensed under the MIT License.
