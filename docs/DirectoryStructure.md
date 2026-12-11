# Directory Structure

This document provides a detailed breakdown of the TaskTrove project's directory structure.

## Root Level Files

- **.env.sample**: Sample environment variables file.
- **.eslintrc.json**: ESLint configuration for code linting.
- **.gitignore**: Specifies files and directories to ignore in Git.
- **components.json**: Configuration for components.
- **do-not.txt**: Placeholder file (purpose unknown).
- **next.config.js**: Next.js configuration file.
- **package-lock.json**: Dependency lock file for npm.
- **package.json**: Project metadata and dependencies.
- **postcss.config.js**: PostCSS configuration for CSS processing.
- **README.md**: Project overview and instructions.
- **tailwind.config.ts**: Tailwind CSS configuration.
- **tsconfig.json**: TypeScript configuration.
- **vercel.json**: Vercel deployment configuration.

## Directories

### prisma/
- **schema.prisma**: Prisma schema for database modeling.
- **migrations/**: Contains migration files for database changes.

### public/
- **logo.png**: Publicly accessible logo file.

### schema/
- **createCollection.ts**: Schema for creating collections.
- **createTask.ts**: Schema for creating tasks.

### src/
#### actions/
- **collection.ts**: Actions related to collections.
- **remainder.ts**: Actions for reminders.
- **revalidate.ts**: Actions for revalidation.
- **sendEmail.ts**: Actions for sending emails.
- **sendVerificationEmail.ts**: Actions for sending verification emails.
- **task.ts**: Actions related to tasks.

#### app/
- **Error.tsx**: Error page component.
- **favicon.ico**: Favicon for the application.
- **globals.css**: Global CSS styles.
- **layout.tsx**: Main layout component.
- **not-found.tsx**: Not found page component.

##### (dashboard)/
- **layout.tsx**: Dashboard layout component.
- **page.tsx**: Dashboard page component.

##### api/
###### auth/
- **[...nextauth]/**: NextAuth.js authentication routes.

###### cron/
- **remainder/route.ts**: Cron job route for reminders.

##### auth/
###### sign-in/
- **page.tsx**: Sign-in page component.

###### sign-up/
- **page.tsx**: Sign-up page component.

#### assets/
- **its_free.svg**: SVG asset.
- **logo.png**: Logo asset.

#### components/
- **CollectionCard.tsx**: Collection card component.
- **CollectionSideBar.tsx**: Sidebar for collections.
- **CreateButton.tsx**: Button for creating items.
- **CreateTaskModal.tsx**: Modal for creating tasks.
- **GetStartedButton.tsx**: Button for getting started.
- **LandingPage.tsx**: Landing page component.
- **NavBar.tsx**: Navigation bar component.
- **TaskCard.tsx**: Task card component.
- **ThemeSwitcher.tsx**: Theme switcher component.

##### ui/
- **accordion.tsx**: Accordion component.
- **alert-dialog.tsx**: Alert dialog component.
- **alert.tsx**: Alert component.
- **aspect-ratio.tsx**: Aspect ratio utility.
- **avatar.tsx**: Avatar component.
- **badge.tsx**: Badge component.
- **button.tsx**: Button component.
- **calendar.tsx**: Calendar component.
- **card.tsx**: Card component.
- **carousel.tsx**: Carousel component.
- **checkbox.tsx**: Checkbox component.
- **collapsible.tsx**: Collapsible component.
- **command.tsx**: Command component.
- **context-menu.tsx**: Context menu component.
- **dialog.tsx**: Dialog component.
- **drawer.tsx**: Drawer component.
- **dropdown-menu.tsx**: Dropdown menu component.
- **form.tsx**: Form component.
- **hover-card.tsx**: Hover card component.
- **input.tsx**: Input component.
- **label.tsx**: Label component.
- **menubar.tsx**: Menubar component.
- **navigation-menu.tsx**: Navigation menu component.
- **pagination.tsx**: Pagination component.
- **popover.tsx**: Popover component.
- **progress.tsx**: Progress bar component.
- **radio-group.tsx**: Radio group component.
- **resizable.tsx**: Resizable component.
- **scroll-area.tsx**: Scroll area component.
- **select.tsx**: Select dropdown component.
- **separator.tsx**: Separator component.
- **sheet.tsx**: Sheet component.
- **skeleton.tsx**: Skeleton loader component.
- **slider.tsx**: Slider component.
- **sonner.tsx**: Notification component.
- **switch.tsx**: Switch component.
- **table.tsx**: Table component.
- **tabs.tsx**: Tabs component.
- **textarea.tsx**: Textarea component.
- **toast.tsx**: Toast notification component.
- **toaster.tsx**: Toaster component.
- **toggle-group.tsx**: Toggle group component.
- **toggle.tsx**: Toggle component.
- **tooltip.tsx**: Tooltip component.
- **use-toast.ts**: Toast hook.

#### emails/
- **LoginEmail.tsx**: Login email template.
- **RemainderEmailCard.tsx**: Reminder email card template.
- **SignUpEmailCard.tsx**: Sign-up email card template.

#### lib/
- **auth.ts**: Authentication utilities.
- **constants.ts**: Constants used across the app.
- **prisma.ts**: Prisma client setup.
- **utils.ts**: Utility functions.

#### providers/
- **SessionProvider.tsx**: Session provider for authentication.
- **ThemeProvider.tsx**: Theme provider for styling.

---

This directory structure provides a comprehensive overview of the TaskTrove project. For more details, refer to the specific files.
