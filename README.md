# Zynkly – On-Demand Home Services App

Zynkly is a mobile application designed to simplify the process of discovering and booking home services. It connects customers with nearby service professionals, helping users find and manage household services through a single platform.

Built with **React Native and Expo**, Zynkly combines mobile application development, authentication, location-based functionality, booking workflows, and payment integration to deliver a convenient service-booking experience.

---

## Features

- **User Authentication** – Secure authentication and session management using Supabase.
- **Service Discovery** – Explore available home services through a mobile interface.
- **Location-Based Services** – Utilize device location and maps for nearby service discovery.
- **Service Booking** – Create and manage service booking requests.
- **Payment Integration** – Integrated Razorpay payment functionality.
- **Push Notifications** – Support for mobile notifications and service updates.
- **Reusable UI Components** – Modular and reusable components for a consistent user experience.
- **Persistent Sessions** – Maintain user authentication sessions across app launches.

---

## Tech Stack

| Category | Technology |
|---|---|
| Mobile Framework | React Native |
| Development Platform | Expo |
| Navigation | Expo Router |
| Language | JavaScript |
| State Management | Zustand |
| Backend & Authentication | Supabase |
| Session Storage | AsyncStorage |
| Maps | React Native Maps |
| Location | Expo Location |
| Payments | Razorpay |
| Notifications | Expo Notifications |
| Image Handling | Expo Image Picker, Expo Image Manipulator |
| Vector Graphics | React Native SVG |

---

## Application Architecture

Zynkly follows a modular mobile application structure that separates screens, reusable components, services, state management, and utility functions.

```text
Zynk_v1/
│
├── app/                # Application screens and routes
├── components/         # Reusable UI components
├── services/            # Backend and external service integrations
├── store/               # Global application state
├── constants/            # Application constants
├── utils/                # Utility functions
│
├── app.json             # Expo application configuration
├── package.json         # Dependencies and scripts
└── README.md             # Project documentation
```

### Architecture Overview

```text
             Mobile Application
                     |
          React Native UI Layer
                     |
          Expo Router Navigation
                     |
          Zustand State Management
                     |
              Service Layer
                     |
        +------------+------------+
        |            |            |
     Supabase     Location     Payments
        |            |            |
   Authentication   Maps        Razorpay
```

---

## Getting Started

Follow these steps to run the project locally.

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- Git
- Android Studio or an Android device
- Expo development tools

### 1. Clone the Repository

```bash
git clone https://github.com/deepakgitproject/Zynk_v1.git
```

### 2. Navigate to the Project

```bash
cd Zynk_v1
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the project root and configure the required environment variables.

```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Replace the placeholder values with your Supabase project credentials.

Do not commit private API keys, service-role keys, or other sensitive credentials to GitHub.

### 5. Start the Development Server

```bash
npx expo start
```

You can then run the application using:

- Android emulator
- Expo development environment
- A compatible Android device

---

## Backend

Zynkly uses Supabase for backend connectivity and authentication.

The application initializes a Supabase client with persistent session storage and automatic token refresh.

Backend functionality may include:

- User authentication
- User session management
- Service and booking data
- Customer and service-provider information

The backend configuration and database schema must be set up in your own Supabase project before running the application.

---

## Screenshots

Add screenshots of your application here to showcase its user interface.

| Home Screen | Service Discovery |
|---|---|
| Add screenshot | Add screenshot |

| Booking Flow | Profile |
|---|---|
| Add screenshot | Add screenshot |

You can upload screenshots to a folder such as `assets/screenshots/` and reference them like this:

```markdown
![Zynkly Home Screen](assets/screenshots/home.png)
```

---

## Project Goals

The primary goal of Zynkly is to make home service discovery and booking more convenient by bringing customers and service professionals together through a mobile-first platform.

The project focuses on:

- Improving the customer service-booking experience
- Simplifying service discovery
- Integrating essential mobile application features
- Building a scalable and maintainable application structure

---

## Learning Outcomes

Working on Zynkly provided practical experience in:

- React Native application development
- Expo-based mobile development
- Authentication and session management
- State management with Zustand
- Integrating third-party APIs and SDKs
- Location-based mobile functionality
- Payment integration
- Modular application architecture

---

## Future Improvements

Potential improvements for the platform include:

- Real-time service-provider tracking
- Advanced service-provider matching
- Booking history and management
- In-app chat between customers and professionals
- Ratings and reviews
- Improved analytics and service recommendations

---

## Author

**Deepak Yadav**

- GitHub: [deepakgitproject](https://github.com/deepakgitproject)

---

## License

This project is currently developed as a personal project.

A license can be added to the repository if the project is intended for public distribution or open-source collaboration.
