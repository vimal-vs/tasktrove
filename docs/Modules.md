# Modules Documentation

This document provides detailed information about the key modules in the TaskTrove project.

---

## Actions

The `actions` module contains functions that handle various operations within the application.

- **collection.ts**: Handles operations related to collections.
- **remainder.ts**: Manages reminder-related actions.
- **revalidate.ts**: Handles revalidation tasks.
- **sendEmail.ts**: Sends emails to users.
- **sendVerificationEmail.ts**: Sends verification emails.
- **task.ts**: Manages task-related actions.

---

## App

The `app` module contains the main application components and pages.

- **Error.tsx**: Displays error pages.
- **favicon.ico**: Application favicon.
- **globals.css**: Global CSS styles.
- **layout.tsx**: Main layout component for the app.
- **not-found.tsx**: Displays a "not found" page.

### Dashboard

- **layout.tsx**: Layout for the dashboard.
- **page.tsx**: Main dashboard page.

### API

#### Auth

- **[...nextauth]/**: Contains NextAuth.js authentication routes.

#### Cron

- **remainder/route.ts**: API route for managing reminders.

### Auth Pages

- **sign-in/page.tsx**: Sign-in page component.
- **sign-up/page.tsx**: Sign-up page component.

---

## Components

The `components` module contains reusable UI components.

### General Components

- **CollectionCard.tsx**: Displays a card for a collection.
- **CollectionSideBar.tsx**: Sidebar for navigating collections.
- **CreateButton.tsx**: Button for creating new items.
- **CreateTaskModal.tsx**: Modal for creating tasks.
- **GetStartedButton.tsx**: Button for getting started.
- **LandingPage.tsx**: Landing page component.
- **NavBar.tsx**: Navigation bar for the app.
- **TaskCard.tsx**: Displays a card for a task.
- **ThemeSwitcher.tsx**: Allows users to switch themes.

### UI Components

The `ui` folder contains smaller, reusable components such as:

- **accordion.tsx**: Accordion component.
- **alert.tsx**: Alert component.
- **button.tsx**: Button component.
- **calendar.tsx**: Calendar component.
- **dialog.tsx**: Dialog component.
- **input.tsx**: Input field component.
- **toast.tsx**: Toast notification component.
- ...and many more.

---

## Emails

The `emails` module contains templates for email notifications.

- **LoginEmail.tsx**: Template for login emails.
- **RemainderEmailCard.tsx**: Template for reminder emails.
- **SignUpEmailCard.tsx**: Template for sign-up emails.

---

## Lib

The `lib` module contains utility functions and configurations.

- **auth.ts**: Authentication-related utilities.
- **constants.ts**: Application-wide constants.
- **prisma.ts**: Prisma client setup for database interactions.
- **utils.ts**: General utility functions.

---

## Providers

The `providers` module contains context providers for the application.

- **SessionProvider.tsx**: Provides session context for authentication.
- **ThemeProvider.tsx**: Provides theme context for styling.

---

This documentation provides an overview of the modules in the TaskTrove project. For more details, refer to the source code of each module.
