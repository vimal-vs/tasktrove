# TaskTrove Documentation

Welcome to the TaskTrove project! This documentation provides an overview of the project structure, its purpose, and how to get started.

## Project Overview

TaskTrove is a task management application designed to help users organize their tasks efficiently. It includes features such as task creation, reminders, and user authentication.

## Directory Structure

Below is an overview of the project's directory structure:

```
.env.sample
.eslintrc.json
.gitignore
components.json
do-not.txt
next.config.js
package-lock.json
package.json
postcss.config.js
README.md
tailwind.config.ts
tsconfig.json
vercel.json
prisma/
  ├── schema.prisma
  ├── migrations/
      ├── migration_lock.toml
      ├── 20240209190045_psql_from_sqlite/
          ├── migration.sql
      ├── 20240210155217_next_auth/
          ├── migration.sql
      ├── 20240211091150_sign_up_email_added/
          ├── migration.sql
public/
  ├── logo.png
schema/
  ├── createCollection.ts
  ├── createTask.ts
src/
  ├── actions/
      ├── collection.ts
      ├── remainder.ts
      ├── revalidate.ts
      ├── sendEmail.ts
      ├── sendVerificationEmail.ts
      ├── task.ts
  ├── app/
      ├── Error.tsx
      ├── favicon.ico
      ├── globals.css
      ├── layout.tsx
      ├── not-found.tsx
      ├── (dashboard)/
          ├── layout.tsx
          ├── page.tsx
      ├── api/
          ├── auth/
              ├── [...nextauth]/
          ├── cron/
              ├── remainder/
                  ├── route.ts
      ├── auth/
          ├── sign-in/
              ├── page.tsx
          ├── sign-up/
              ├── page.tsx
  ├── assets/
      ├── its_free.svg
      ├── logo.png
  ├── components/
      ├── CollectionCard.tsx
      ├── CollectionSideBar.tsx
      ├── CreateButton.tsx
      ├── CreateTaskModal.tsx
      ├── GetStartedButton.tsx
      ├── LandingPage.tsx
      ├── NavBar.tsx
      ├── TaskCard.tsx
      ├── ThemeSwitcher.tsx
      ├── ui/
          ├── accordion.tsx
          ├── alert-dialog.tsx
          ├── alert.tsx
          ├── aspect-ratio.tsx
          ├── avatar.tsx
          ├── badge.tsx
          ├── button.tsx
          ├── calendar.tsx
          ├── card.tsx
          ├── carousel.tsx
          ├── checkbox.tsx
          ├── collapsible.tsx
          ├── command.tsx
          ├── context-menu.tsx
          ├── dialog.tsx
          ├── drawer.tsx
          ├── dropdown-menu.tsx
          ├── form.tsx
          ├── hover-card.tsx
          ├── input.tsx
          ├── label.tsx
          ├── menubar.tsx
          ├── navigation-menu.tsx
          ├── pagination.tsx
          ├── popover.tsx
          ├── progress.tsx
          ├── radio-group.tsx
          ├── resizable.tsx
          ├── scroll-area.tsx
          ├── select.tsx
          ├── separator.tsx
          ├── sheet.tsx
          ├── skeleton.tsx
          ├── slider.tsx
          ├── sonner.tsx
          ├── switch.tsx
          ├── table.tsx
          ├── tabs.tsx
          ├── textarea.tsx
          ├── toast.tsx
          ├── toaster.tsx
          ├── toggle-group.tsx
          ├── toggle.tsx
          ├── tooltip.tsx
          ├── use-toast.ts
  ├── emails/
      ├── LoginEmail.tsx
      ├── RemainderEmailCard.tsx
      ├── SignUpEmailCard.tsx
  ├── lib/
      ├── auth.ts
      ├── constants.ts
      ├── prisma.ts
      ├── utils.ts
  ├── providers/
      ├── SessionProvider.tsx
      ├── ThemeProvider.tsx
```

## Getting Started

1. Clone the repository:
   ```
   git clone https://github.com/vimal-vs/tasktrove.git
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Set up environment variables:
   - Copy `.env.sample` to `.env` and fill in the required values.

4. Run the development server:
   ```
   npm run dev
   ```

5. Open your browser and navigate to `http://localhost:3000`.

## Features

- User authentication with NextAuth.js
- Task creation and management
- Email notifications for reminders
- Responsive design with Tailwind CSS

## Contributing

1. Fork the repository.
2. Create a new branch for your feature or bug fix:
   ```
   git checkout -b feature-name
   ```
3. Commit your changes:
   ```
   git commit -m "Add feature-name"
   ```
4. Push to your branch:
   ```
   git push origin feature-name
   ```
5. Create a pull request.

## License

This project is licensed under the MIT License.

---

For more details, refer to the specific documentation files in this folder.
