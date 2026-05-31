# Overthinking — Textual Wireframes by Screen

## 1. Purpose

This document describes textual wireframes for the main Overthinking screens.

The goal is to define the visual hierarchy, sections, components, user actions, empty states, offline/sync states, and mobile behavior before creating high-fidelity UI designs or Angular components.

The wireframes are intentionally textual and structural. They should guide implementation without locking the final visual style.

---

## 2. Global UI Structure

## 2.1. Desktop App Shell

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ TOPBAR                                                                       │
│ ┌────────────────────┐  ┌─────────────────────────────┐  ┌───────────────┐ │
│ │ Overthinking       │  │ Global search / quick find   │  │ Sync | Theme  │ │
│ └────────────────────┘  └─────────────────────────────┘  └───────────────┘ │
├───────────────────┬──────────────────────────────────────────────────────────┤
│ SIDEBAR           │ MAIN CONTENT                                             │
│                   │                                                          │
│ Dashboard         │ Page header                                               │
│ Inbox             │ Page actions                                              │
│ Kanban            │ Page content                                              │
│ Projects          │                                                          │
│ Canvas            │                                                          │
│ Sync Center       │                                                          │
│ Settings          │                                                          │
│                   │                                                          │
│ Bottom: user menu │                                                          │
└───────────────────┴──────────────────────────────────────────────────────────┘
```

### Persistent elements

- App name/logo;
- Sidebar navigation;
- Topbar search placeholder;
- Sync status badge;
- Theme quick switch;
- User menu;
- Main page container.

---

## 2.2. Mobile App Shell

```text
┌─────────────────────────────────────┐
│ TOPBAR                              │
│ Page title                 Sync ⋮   │
├─────────────────────────────────────┤
│ MAIN CONTENT                        │
│                                     │
│                                     │
│                                     │
├─────────────────────────────────────┤
│ BOTTOM NAV                          │
│ Home | Inbox | Kanban | Canvas | ☰  │
└─────────────────────────────────────┘

Floating action button:
┌────┐
│ +  │
└────┘

FAB menu:
- New note
- Record audio
- New task
- New canvas
```

---

## 2.3. Global Sync Status Patterns

### Synced

```text
[✓ Synced]
```

### Offline with local changes

```text
[Offline · 5 saved locally]
```

### Syncing

```text
[Syncing 3 items...]
```

### Conflict

```text
[⚠ 2 conflicts]
```

### Failed

```text
[Sync failed · Retry]
```

---

# 3. Public Screens

---

# 3.1. Landing Page

## Purpose

Introduce Overthinking and guide the user to login or registration.

## Desktop Wireframe

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ Header                                                                       │
│ Overthinking                                         Login | Create account   │
├──────────────────────────────────────────────────────────────────────────────┤
│ Hero                                                                         │
│                                                                              │
│     Overthinking                                                             │
│     Your external brain for thoughts, tasks, projects, and visual ideas.     │
│                                                                              │
│     Capture first. Organize later.                                           │
│                                                                              │
│     [Create account] [Login]                                                 │
│                                                                              │
├──────────────────────────────────────────────────────────────────────────────┤
│ Feature preview                                                              │
│                                                                              │
│ ┌────────────────────┐ ┌────────────────────┐ ┌────────────────────┐       │
│ │ Quick capture      │ │ Global Kanban      │ │ Visual canvas      │       │
│ │ Text and audio     │ │ Tasks anywhere     │ │ Draw your ideas    │       │
│ └────────────────────┘ └────────────────────┘ └────────────────────┘       │
│                                                                              │
├──────────────────────────────────────────────────────────────────────────────┤
│ Offline-first section                                                        │
│                                                                              │
│ Use it even without internet. Your thoughts are saved locally and synced     │
│ when possible.                                                               │
│                                                                              │
├──────────────────────────────────────────────────────────────────────────────┤
│ Footer                                                                       │
└──────────────────────────────────────────────────────────────────────────────┘
```

## Main actions

- Create account;
- Login.

## Empty/error states

Not applicable.

## Mobile behavior

- Stack hero content vertically;
- Hide large previews or convert them into cards;
- Keep CTA buttons visible above fold.

---

# 3.2. Login Screen

## Purpose

Authenticate the user.

## Wireframe

```text
┌──────────────────────────────────────┐
│ Overthinking                         │
│                                      │
│ Welcome back                         │
│                                      │
│ Email                                │
│ ┌──────────────────────────────────┐ │
│ │                                  │ │
│ └──────────────────────────────────┘ │
│                                      │
│ Password                             │
│ ┌──────────────────────────────────┐ │
│ │                                  │ │
│ └──────────────────────────────────┘ │
│                                      │
│ [Login]                              │
│                                      │
│ Forgot password?                     │
│ Create account                       │
└──────────────────────────────────────┘
```

## States

### Loading

```text
[Logging in...]
```

### Invalid credentials

```text
Email or password is incorrect.
```

### Offline before first login

```text
You need internet connection to login for the first time.
```

## Acceptance behavior

- On successful login, redirect to Dashboard;
- Store session securely;
- Load local preferences and cached data.

---

# 3.3. Register Screen

## Purpose

Create a user account.

## Wireframe

```text
┌──────────────────────────────────────┐
│ Overthinking                         │
│                                      │
│ Create your account                  │
│                                      │
│ Name                                 │
│ ┌──────────────────────────────────┐ │
│ │                                  │ │
│ └──────────────────────────────────┘ │
│                                      │
│ Email                                │
│ ┌──────────────────────────────────┐ │
│ │                                  │ │
│ └──────────────────────────────────┘ │
│                                      │
│ Password                             │
│ ┌──────────────────────────────────┐ │
│ │                                  │ │
│ └──────────────────────────────────┘ │
│                                      │
│ Confirm password                     │
│ ┌──────────────────────────────────┐ │
│ │                                  │ │
│ └──────────────────────────────────┘ │
│                                      │
│ [Create account]                     │
│                                      │
│ Already have an account? Login       │
└──────────────────────────────────────┘
```

## States

- Loading;
- Email already exists;
- Password validation error;
- Network error.

---

# 4. Authenticated Screens

---

# 4.1. Dashboard

## Purpose

The main command center. It shows what is loose, pending, active, or recently used.

## Desktop Wireframe

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ Dashboard                                                                    │
│ Good morning, Felipe                                      [✓ Synced]         │
├──────────────────────────────────────────────────────────────────────────────┤
│ QUICK CAPTURE                                                                │
│ ┌──────────────────────────────────────────────────────────────┐ ┌────────┐ │
│ │ Capture a thought...                                         │ │ Save   │ │
│ └──────────────────────────────────────────────────────────────┘ └────────┘ │
│ [Record audio] [New task] [New canvas]                                       │
├──────────────────────────────────────────────────────────────────────────────┤
│ TODAY                                                                        │
│ ┌────────────────────┐ ┌────────────────────┐ ┌────────────────────┐       │
│ │ 3                  │ │ 7                  │ │ 1                  │       │
│ │ Tasks in progress  │ │ Loose thoughts     │ │ Pending audio      │       │
│ │ [Open Kanban]      │ │ [Review]           │ │ [Open]             │       │
│ └────────────────────┘ └────────────────────┘ └────────────────────┘       │
├──────────────────────────────────────────────────────────────────────────────┤
│ MAIN GRID                                                                    │
│ ┌──────────────────────────────────────┐ ┌────────────────────────────────┐ │
│ │ Loose Thoughts                       │ │ Ongoing Tasks                  │ │
│ │                                      │ │                                │ │
│ │ • Research IndexedDB sync            │ │ • Build sync engine            │ │
│ │ • Record idea about canvas           │ │ • Create Kanban screen         │ │
│ │ • Review audio transcription         │ │ • Define theme tokens          │ │
│ │                                      │ │                                │ │
│ │ [Review all]                         │ │ [Open Kanban]                 │ │
│ └──────────────────────────────────────┘ └────────────────────────────────┘ │
│                                                                              │
│ ┌──────────────────────────────────────┐ ┌────────────────────────────────┐ │
│ │ Recent Projects                      │ │ Recent Canvas Sessions         │ │
│ │                                      │ │                                │ │
│ │ • Overthinking                       │ │ • App architecture             │ │
│ │ • English study                      │ │ • Sync flow                    │ │
│ │ • Product ideas                      │ │ • MVP mind map                 │ │
│ │                                      │ │                                │ │
│ │ [View projects]                      │ │ [View canvas]                 │ │
│ └──────────────────────────────────────┘ └────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────────────────────┘
```

## Mobile Wireframe

```text
┌─────────────────────────────────────┐
│ Dashboard                    ✓      │
├─────────────────────────────────────┤
│ Good morning, Felipe                │
│                                     │
│ ┌─────────────────────────────────┐ │
│ │ Capture a thought...            │ │
│ └─────────────────────────────────┘ │
│ [Audio] [Task] [Canvas]             │
├─────────────────────────────────────┤
│ Today                               │
│ ┌─────────────────────────────────┐ │
│ │ 7 Loose thoughts                │ │
│ │ [Review]                        │ │
│ └─────────────────────────────────┘ │
│ ┌─────────────────────────────────┐ │
│ │ 3 Tasks in progress             │ │
│ │ [Open Kanban]                   │ │
│ └─────────────────────────────────┘ │
│ ┌─────────────────────────────────┐ │
│ │ 1 Pending audio                 │ │
│ │ [Open]                          │ │
│ └─────────────────────────────────┘ │
├─────────────────────────────────────┤
│ Recent projects                     │
│ ...                                 │
├─────────────────────────────────────┤
│ Recent canvas                       │
│ ...                                 │
└─────────────────────────────────────┘
```

## Empty State

```text
Your mind is clear for now.
Capture your first thought to start.

[Capture a thought]
```

## Offline State

```text
Offline mode
Your changes will be saved on this device and synced later.
```

## Main actions

- Create quick note;
- Record audio;
- Create task;
- Create canvas;
- Review loose thoughts;
- Open Kanban;
- Open recent project;
- Open recent canvas.

---

# 4.2. Inbox / Loose Thoughts

## Purpose

Review and organize unclassified or pending items.

## Desktop Wireframe

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ Inbox                                                                        │
│ Thoughts, tasks, audio, and canvas sessions that still need attention.       │
│                                                        [New note] [Audio]    │
├──────────────────────────────────────────────────────────────────────────────┤
│ FILTER BAR                                                                   │
│ [All] [Notes] [Tasks] [Audio] [Canvas] [Conflicts]                           │
│ Sort: [Needs attention ▼]                         Search: [____________]    │
├──────────────────────────────────────────────────────────────────────────────┤
│ BULK ACTIONS, when selected                                                  │
│ [Add to project] [Mark resolved] [Archive]                                   │
├──────────────────────────────────────────────────────────────────────────────┤
│ LIST                                                                         │
│ ┌──────────────────────────────────────────────────────────────────────────┐ │
│ │ ○ Note · Loose · Saved locally                                           │ │
│ │ Research how to store canvas as JSON vector data.                        │ │
│ │ Projects: none                                                           │ │
│ │ [Classify] [Convert to task] [Resolve] [Archive]                         │ │
│ └──────────────────────────────────────────────────────────────────────────┘ │
│ ┌──────────────────────────────────────────────────────────────────────────┐ │
│ │ ○ Audio · Waiting for transcription · Pending sync                       │ │
│ │ Audio recorded 2 minutes ago                                             │ │
│ │ [Open] [Retry sync] [Archive]                                             │ │
│ └──────────────────────────────────────────────────────────────────────────┘ │
│ ┌──────────────────────────────────────────────────────────────────────────┐ │
│ │ ○ Task · No project · Synced                                             │ │
│ │ Test IndexedDB local repository                                           │ │
│ │ [Add to project] [Open task] [Archive]                                    │ │
│ └──────────────────────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────────────────────┘
```

## Mobile Wireframe

```text
┌─────────────────────────────────────┐
│ Inbox                         +     │
├─────────────────────────────────────┤
│ [All] [Notes] [Tasks] [Audio]       │
│ Sort: Needs attention               │
├─────────────────────────────────────┤
│ ┌─────────────────────────────────┐ │
│ │ Note · Loose                    │ │
│ │ Research JSON vector canvas...  │ │
│ │ Saved locally                   │ │
│ │ [Classify] [More]               │ │
│ └─────────────────────────────────┘ │
│ ┌─────────────────────────────────┐ │
│ │ Audio · Waiting transcription   │ │
│ │ Recorded 2 minutes ago          │ │
│ │ [Open] [More]                   │ │
│ └─────────────────────────────────┘ │
└─────────────────────────────────────┘
```

## Empty State

```text
No loose thoughts right now.
Everything is organized.

[Capture a new thought]
```

## Main actions

- Filter items;
- Search items;
- Classify;
- Convert note to task;
- Resolve;
- Archive;
- Add to project;
- Open conflict.

---

# 4.3. Note Detail

## Purpose

Read, edit, classify, resolve, archive, or convert a note into a task.

## Desktop Wireframe

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ Note                                                                         │
│ Status: Loose                  Sync: Saved locally              [More ⋮]     │
├──────────────────────────────────────────────────────────────────────────────┤
│ TITLE                                                                        │
│ ┌──────────────────────────────────────────────────────────────────────────┐ │
│ │ Optional note title                                                      │ │
│ └──────────────────────────────────────────────────────────────────────────┘ │
│                                                                              │
│ CONTENT                                                                      │
│ ┌──────────────────────────────────────────────────────────────────────────┐ │
│ │ Write or edit note content here...                                       │ │
│ │                                                                          │ │
│ │                                                                          │ │
│ └──────────────────────────────────────────────────────────────────────────┘ │
│                                                                              │
│ METADATA                                                                     │
│ Source: Text                                                                 │
│ Type: [Note ▼]                                                               │
│ Status: [Loose ▼]                                                            │
│ Projects: [Overthinking x] [Studies x] [+ Add project]                       │
│ Tags: [canvas x] [sync x] [+ Add tag]                                        │
│ Reminder: [None ▼]                                                           │
│                                                                              │
│ ACTIONS                                                                      │
│ [Convert to task] [Mark resolved] [Archive] [Delete]                         │
└──────────────────────────────────────────────────────────────────────────────┘
```

## Audio Note Detail Variant

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ Note · Audio                                                                 │
│ Status: Classified              Transcription: Completed        [More ⋮]     │
├──────────────────────────────────────────────────────────────────────────────┤
│ AUDIO                                                                        │
│ ┌──────────────────────────────────────────────────────────────────────────┐ │
│ │ ▶ 00:00 ━━━━━━━━━━━━━━━ 02:34                                            │ │
│ │ Original audio: Kept                                                     │ │
│ │ [Delete original audio]                                                  │ │
│ └──────────────────────────────────────────────────────────────────────────┘ │
│                                                                              │
│ TRANSCRIPTION                                                                │
│ ┌──────────────────────────────────────────────────────────────────────────┐ │
│ │ Editable transcription text...                                           │ │
│ └──────────────────────────────────────────────────────────────────────────┘ │
│                                                                              │
│ METADATA                                                                     │
│ Projects: [+ Add project]                                                    │
│ Tags: [+ Add tag]                                                            │
│                                                                              │
│ ACTIONS                                                                      │
│ [Convert to task] [Mark resolved] [Archive]                                  │
└──────────────────────────────────────────────────────────────────────────────┘
```

## Empty State

Not applicable for detail screen.

## Main actions

- Edit title;
- Edit content;
- Edit transcription;
- Add/remove projects;
- Add/remove tags;
- Convert to task;
- Resolve;
- Archive;
- Delete original audio.

---

# 4.4. Convert Note to Task Dialog

## Purpose

Create a task from a note while preserving the original note.

## Wireframe

```text
┌──────────────────────────────────────────────┐
│ Convert note to task                         │
├──────────────────────────────────────────────┤
│ Task title                                   │
│ ┌──────────────────────────────────────────┐ │
│ │ Test IndexedDB local repository          │ │
│ └──────────────────────────────────────────┘ │
│                                              │
│ Description                                  │
│ ┌──────────────────────────────────────────┐ │
│ │ Created from note: ...                   │ │
│ └──────────────────────────────────────────┘ │
│                                              │
│ Status: [Backlog ▼]                         │
│ Priority: [Medium ▼]                        │
│ Projects: [Overthinking x] [+ Add]          │
│                                              │
│ After creating the task:                     │
│ ( ) Keep note as is                          │
│ ( ) Mark note as resolved                    │
│                                              │
│ [Cancel] [Create task]                       │
└──────────────────────────────────────────────┘
```

## Acceptance behavior

- Task is created;
- Task references source note;
- Note remains stored;
- User choice determines note status.

---

# 4.5. Kanban

## Purpose

Manage tasks globally and by project.

## Desktop Wireframe

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ Kanban                                                                       │
│ View: [Global ▼]     Project: [All projects ▼]       [New task]             │
├──────────────────────────────────────────────────────────────────────────────┤
│ FILTERS                                                                      │
│ Priority: [All ▼]  Due: [Any ▼]  Sync: [Any ▼] Search: [____________]        │
├──────────────────────────────────────────────────────────────────────────────┤
│ BOARD                                                                        │
│ ┌──────────────┬──────────────┬──────────────┬──────────────┬─────────────┐ │
│ │ Backlog      │ To Do        │ Doing        │ Review       │ Done        │ │
│ │ 4            │ 6            │ 3            │ 1            │ 8           │ │
│ ├──────────────┼──────────────┼──────────────┼──────────────┼─────────────┤ │
│ │ ┌──────────┐ │ ┌──────────┐ │ ┌──────────┐ │ ┌──────────┐ │ ┌─────────┐ │ │
│ │ │Task card │ │ │Task card │ │ │Task card │ │ │Task card │ │ │Task     │ │ │
│ │ │Priority  │ │ │Project   │ │ │Due date  │ │ │Review    │ │ │Done     │ │ │
│ │ │Sync      │ │ │Sync      │ │ │Sync      │ │ │Sync      │ │ │Synced   │ │ │
│ │ └──────────┘ │ └──────────┘ │ └──────────┘ │ └──────────┘ │ └─────────┘ │ │
│ └──────────────┴──────────────┴──────────────┴──────────────┴─────────────┘ │
└──────────────────────────────────────────────────────────────────────────────┘
```

## Mobile Wireframe — List Mode

```text
┌─────────────────────────────────────┐
│ Kanban                        +     │
├─────────────────────────────────────┤
│ View: Global                        │
│ [Backlog] [To Do] [Doing] [Review]  │
├─────────────────────────────────────┤
│ Doing                               │
│ ┌─────────────────────────────────┐ │
│ │ Build sync engine               │ │
│ │ High · Overthinking             │ │
│ │ Pending sync                    │ │
│ └─────────────────────────────────┘ │
│ ┌─────────────────────────────────┐ │
│ │ Create Kanban screen            │ │
│ │ Medium                          │ │
│ └─────────────────────────────────┘ │
└─────────────────────────────────────┘
```

## Empty State

```text
No tasks here yet.
Create a task or convert a note into one.

[New task]
```

## Main actions

- Create task;
- Drag/drop task;
- Filter by project;
- Filter by priority;
- Open task detail;
- Change task status.

---

# 4.6. Task Detail Drawer

## Purpose

Edit a task without losing Kanban context.

## Desktop Drawer Wireframe

```text
┌──────────────────────────────────────────────┐
│ Task detail                              X   │
├──────────────────────────────────────────────┤
│ Title                                        │
│ ┌──────────────────────────────────────────┐ │
│ │ Build sync engine                        │ │
│ └──────────────────────────────────────────┘ │
│                                              │
│ Description                                  │
│ ┌──────────────────────────────────────────┐ │
│ │ Implement local-first sync queue...      │ │
│ └──────────────────────────────────────────┘ │
│                                              │
│ Status: [Doing ▼]                            │
│ Priority: [High ▼]                           │
│ Due date: [Select date]                      │
│ Reminder: [None ▼]                           │
│ Projects: [Overthinking x] [+ Add]           │
│ Source note: [Open source note]              │
│ Sync: Pending sync                           │
│                                              │
│ [Save] [Archive] [Delete]                    │
└──────────────────────────────────────────────┘
```

## Mobile behavior

- Full-screen modal;
- Save button fixed at bottom.

---

# 4.7. Projects List

## Purpose

Create and access projects.

## Desktop Wireframe

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ Projects                                                       [New project] │
├──────────────────────────────────────────────────────────────────────────────┤
│ Filters: [Active] [Paused] [Completed] [Archived]                            │
│ Search: [____________________________________________________]               │
├──────────────────────────────────────────────────────────────────────────────┤
│ PROJECT GRID                                                                 │
│ ┌──────────────────────────┐ ┌──────────────────────────┐ ┌───────────────┐ │
│ │ Overthinking             │ │ English Study            │ │ Product Ideas │ │
│ │ Active                   │ │ Active                   │ │ Paused        │ │
│ │ 12 notes · 8 tasks       │ │ 5 notes · 2 tasks        │ │ 9 notes       │ │
│ │ 3 canvas sessions        │ │ 1 canvas session         │ │ 0 canvas      │ │
│ │ Last updated today       │ │ Last updated yesterday   │ │ Last week     │ │
│ └──────────────────────────┘ └──────────────────────────┘ └───────────────┘ │
└──────────────────────────────────────────────────────────────────────────────┘
```

## Mobile Wireframe

```text
┌─────────────────────────────────────┐
│ Projects                      +     │
├─────────────────────────────────────┤
│ [Active] [Paused] [Archived]        │
├─────────────────────────────────────┤
│ ┌─────────────────────────────────┐ │
│ │ Overthinking                    │ │
│ │ 12 notes · 8 tasks · 3 canvas   │ │
│ │ Active · Updated today          │ │
│ └─────────────────────────────────┘ │
└─────────────────────────────────────┘
```

## Empty State

```text
No projects yet.
You can create one now or keep capturing loose thoughts.

[New project]
```

---

# 4.8. Project Detail

## Purpose

Show all notes, tasks, Kanban, and canvas sessions linked to one project.

## Desktop Wireframe

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ Project: Overthinking                                                        │
│ Active · Last updated today                         [Edit] [Archive] [More] │
├──────────────────────────────────────────────────────────────────────────────┤
│ Description                                                                  │
│ Personal offline-first external brain app.                                   │
├──────────────────────────────────────────────────────────────────────────────┤
│ Tabs                                                                         │
│ [Overview] [Notes] [Tasks] [Kanban] [Canvas]                                 │
├──────────────────────────────────────────────────────────────────────────────┤
│ OVERVIEW TAB                                                                 │
│ ┌──────────────────────────────┐ ┌─────────────────────────────────────────┐ │
│ │ Summary                      │ │ Quick actions                           │ │
│ │ 12 notes                     │ │ [New note] [New task] [New canvas]      │ │
│ │ 8 tasks                      │ │                                         │ │
│ │ 3 canvas sessions            │ │                                         │ │
│ └──────────────────────────────┘ └─────────────────────────────────────────┘ │
│                                                                              │
│ ┌──────────────────────────────┐ ┌─────────────────────────────────────────┐ │
│ │ Recent notes                 │ │ Active tasks                            │ │
│ │ • Sync strategy              │ │ • Build dashboard                       │ │
│ │ • Theme system               │ │ • Create canvas editor                  │ │
│ └──────────────────────────────┘ └─────────────────────────────────────────┘ │
│                                                                              │
│ ┌──────────────────────────────────────────────────────────────────────────┐ │
│ │ Recent canvas sessions                                                   │ │
│ │ [Architecture thumbnail] [Sync flow thumbnail]                           │ │
│ └──────────────────────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────────────────────┘
```

## Tab behavior

### Notes tab

- List notes linked to project;
- Add existing note;
- Create new note linked to project.

### Tasks tab

- List tasks linked to project;
- Add existing task;
- Create new task linked to project.

### Kanban tab

- Same global Kanban, filtered by project.

### Canvas tab

- List canvas sessions linked to project;
- Add existing canvas;
- Create new canvas linked to project.

---

# 4.9. New/Edit Project Dialog

## Purpose

Create or edit a project.

## Wireframe

```text
┌──────────────────────────────────────────────┐
│ New project                                  │
├──────────────────────────────────────────────┤
│ Name                                         │
│ ┌──────────────────────────────────────────┐ │
│ │                                          │ │
│ └──────────────────────────────────────────┘ │
│                                              │
│ Description                                  │
│ ┌──────────────────────────────────────────┐ │
│ │                                          │ │
│ └──────────────────────────────────────────┘ │
│                                              │
│ Status: [Active ▼]                           │
│ Color:  [● ● ● ● ●]                          │
│ Icon:   [Select icon]                        │
│                                              │
│ [Cancel] [Save project]                      │
└──────────────────────────────────────────────┘
```

---

# 4.10. Canvas Sessions List

## Purpose

View and open saved canvas sessions.

## Desktop Wireframe

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ Canvas                                                        [New canvas]   │
├──────────────────────────────────────────────────────────────────────────────┤
│ Filters: [All] [Unlinked] [Recent] [Unsynced]                                │
│ Search: [____________________________________________________]               │
├──────────────────────────────────────────────────────────────────────────────┤
│ CANVAS GRID                                                                  │
│ ┌──────────────────────────────┐ ┌──────────────────────────────┐           │
│ │ ┌──────────────────────────┐ │ │ ┌──────────────────────────┐ │           │
│ │ │ Thumbnail preview         │ │ │ │ Thumbnail preview         │ │           │
│ │ └──────────────────────────┘ │ │ └──────────────────────────┘ │           │
│ │ App architecture             │ │ Sync flow                    │           │
│ │ Overthinking                 │ │ No project                   │           │
│ │ Synced                       │ │ Saved locally                │           │
│ │ [Open] [Export PNG] [More]   │ │ [Open] [Export PNG] [More]   │           │
│ └──────────────────────────────┘ └──────────────────────────────┘           │
└──────────────────────────────────────────────────────────────────────────────┘
```

## Mobile Wireframe

```text
┌─────────────────────────────────────┐
│ Canvas                        +     │
├─────────────────────────────────────┤
│ [All] [Recent] [Unsynced]           │
├─────────────────────────────────────┤
│ ┌─────────────────────────────────┐ │
│ │ Thumbnail                       │ │
│ │ App architecture                │ │
│ │ Synced · Overthinking           │ │
│ │ [Open] [More]                   │ │
│ └─────────────────────────────────┘ │
└─────────────────────────────────────┘
```

## Empty State

```text
No canvas sessions yet.
Create a lousa to draw what is on your mind.

[New canvas]
```

---

# 4.11. Canvas Editor

## Purpose

Draw and save visual thoughts.

## Desktop Wireframe

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ CANVAS TOPBAR                                                                │
│ App architecture                       Saved locally       [Export] [More ⋮] │
├──────────────────────────────────────────────────────────────────────────────┤
│ TOOLBAR                                                                      │
│ [Pen] [Color ●] [Stroke 4px ▼] [Undo] [Redo] [Projects]                     │
├──────────────────────────────────────────────────────────────────────────────┤
│ CANVAS AREA                                                                  │
│                                                                              │
│   ┌──────────────────────────────────────────────────────────────────────┐   │
│   │                                                                      │   │
│   │                                                                      │   │
│   │                         Drawing surface                              │   │
│   │                                                                      │   │
│   │                                                                      │   │
│   └──────────────────────────────────────────────────────────────────────┘   │
│                                                                              │
└──────────────────────────────────────────────────────────────────────────────┘
```

## Mobile Wireframe

```text
┌─────────────────────────────────────┐
│ App architecture        Saved local │
├─────────────────────────────────────┤
│ [Pen] [Color] [4px] [Undo] [Redo]   │
├─────────────────────────────────────┤
│                                     │
│                                     │
│          Drawing surface            │
│                                     │
│                                     │
├─────────────────────────────────────┤
│ [Export] [Projects] [More]          │
└─────────────────────────────────────┘
```

## Tool states

### Pen selected

```text
[Pen active]
Color and stroke controls visible.
```

### Saving

```text
Saving locally...
```

### Saved locally

```text
Saved on this device
```

### Sync conflict

```text
This canvas has a sync conflict.
[Review conflict]
```

## Main actions

- Draw;
- Change color;
- Change stroke width;
- Undo;
- Redo;
- Link to project;
- Export PNG;
- Rename session.

---

# 4.12. New Canvas Dialog

## Purpose

Create a canvas session.

## Wireframe

```text
┌──────────────────────────────────────────────┐
│ New canvas                                   │
├──────────────────────────────────────────────┤
│ Name                                         │
│ ┌──────────────────────────────────────────┐ │
│ │ Untitled canvas                          │ │
│ └──────────────────────────────────────────┘ │
│                                              │
│ Projects optional                           │
│ [+ Add project]                              │
│                                              │
│ Canvas background                            │
│ [White] [Paper] [Dark board]                 │
│                                              │
│ [Cancel] [Create canvas]                     │
└──────────────────────────────────────────────┘
```

---

# 4.13. Audio Recording Modal

## Purpose

Record an audio note from anywhere.

## Recording State

```text
┌──────────────────────────────────────────────┐
│ Record audio note                            │
├──────────────────────────────────────────────┤
│                                              │
│                    00:32                     │
│                                              │
│          ~ ~ ~ waveform placeholder ~ ~ ~    │
│                                              │
│ Saved locally while recording                │
│                                              │
│ [Cancel]                         [Stop]      │
└──────────────────────────────────────────────┘
```

## After Recording State

```text
┌──────────────────────────────────────────────┐
│ Audio saved                                  │
├──────────────────────────────────────────────┤
│ ▶ 00:00 ━━━━━━━━━━━━━━━ 00:47               │
│                                              │
│ This audio will be transcribed when online.  │
│                                              │
│ Optional title                               │
│ ┌──────────────────────────────────────────┐ │
│ │                                          │ │
│ └──────────────────────────────────────────┘ │
│                                              │
│ Projects optional                           │
│ [+ Add project]                              │
│                                              │
│ [Record again] [Cancel] [Save as note]       │
└──────────────────────────────────────────────┘
```

## Transcription Completed Prompt

```text
┌──────────────────────────────────────────────┐
│ Transcription completed                      │
├──────────────────────────────────────────────┤
│ Your audio was transcribed successfully.     │
│                                              │
│ What should happen to the original audio?    │
│                                              │
│ [Keep audio] [Delete audio] [Ask me later]   │
└──────────────────────────────────────────────┘
```

## Error State

```text
Transcription failed.
You can retry later or keep the audio note as is.

[Retry] [Keep as audio] [Delete]
```

---

# 4.14. Sync Center

## Purpose

Give the user transparency and control over synchronization.

## Desktop Wireframe

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ Sync Center                                                                  │
│ Current status: Online · Synced                                               │
├──────────────────────────────────────────────────────────────────────────────┤
│ SUMMARY CARDS                                                                │
│ ┌────────────────────┐ ┌────────────────────┐ ┌────────────────────┐       │
│ │ 0                  │ │ 0                  │ │ 12                 │       │
│ │ Pending changes    │ │ Conflicts          │ │ Synced today       │       │
│ └────────────────────┘ └────────────────────┘ └────────────────────┘       │
├──────────────────────────────────────────────────────────────────────────────┤
│ Tabs                                                                         │
│ [Pending] [Conflicts] [Failed] [History]                                      │
├──────────────────────────────────────────────────────────────────────────────┤
│ LIST                                                                         │
│ Empty state or operation list                                                │
└──────────────────────────────────────────────────────────────────────────────┘
```

## Pending Tab Item

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ Note update · Pending                                                        │
│ Updated 3 minutes ago                                                        │
│ [Sync now]                                                                   │
└──────────────────────────────────────────────────────────────────────────────┘
```

## Conflict Tab Item

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ Note conflict                                                                │
│ Changed locally and on server                                                │
│ [Review conflict]                                                            │
└──────────────────────────────────────────────────────────────────────────────┘
```

## Empty State

```text
Everything is synced.
No pending changes or conflicts.
```

---

# 4.15. Conflict Resolution Screen

## Purpose

Let the user decide what happens when local and server versions differ.

## Desktop Wireframe

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ Conflict found                                                               │
│ This item was changed in two places. Choose what should happen.              │
├──────────────────────────────────────────────────────────────────────────────┤
│ ENTITY SUMMARY                                                               │
│ Type: Note                                                                   │
│ Name: Research sync strategy                                                 │
│ Local updated: Today 10:32                                                    │
│ Server updated: Today 10:28                                                   │
├──────────────────────────────────────────────────────────────────────────────┤
│ COMPARISON                                                                   │
│ ┌──────────────────────────────────────┐ ┌────────────────────────────────┐ │
│ │ Local version                        │ │ Server version                 │ │
│ │ Saved on this device                 │ │ Saved in cloud                 │ │
│ │                                      │ │                                │ │
│ │ Content from local version...        │ │ Content from server version... │ │
│ └──────────────────────────────────────┘ └────────────────────────────────┘ │
├──────────────────────────────────────────────────────────────────────────────┤
│ ACTIONS                                                                      │
│ [Keep local] [Keep server] [Save both]                                       │
└──────────────────────────────────────────────────────────────────────────────┘
```

## Mobile Wireframe

```text
┌─────────────────────────────────────┐
│ Conflict found                      │
├─────────────────────────────────────┤
│ Type: Note                          │
│ Changed in two places               │
├─────────────────────────────────────┤
│ [Local version] [Server version]    │
│                                     │
│ Content preview...                  │
├─────────────────────────────────────┤
│ [Keep local]                        │
│ [Keep server]                       │
│ [Save both]                         │
└─────────────────────────────────────┘
```

## Success State

```text
Conflict resolved.
Your choice was saved and versions were preserved.
```

---

# 4.16. Settings

## Purpose

Configure user preferences, appearance, audio, sync, privacy, and data settings.

## Desktop Wireframe

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ Settings                                                                     │
├───────────────────┬──────────────────────────────────────────────────────────┤
│ Settings nav      │ Content                                                  │
│                   │                                                          │
│ Profile           │ Selected section                                         │
│ Appearance        │                                                          │
│ Audio             │                                                          │
│ Offline & Sync    │                                                          │
│ Privacy           │                                                          │
│ Data Management   │                                                          │
│ About             │                                                          │
└───────────────────┴──────────────────────────────────────────────────────────┘
```

## Mobile Wireframe

```text
┌─────────────────────────────────────┐
│ Settings                            │
├─────────────────────────────────────┤
│ Profile              >              │
│ Appearance           >              │
│ Audio                >              │
│ Offline & Sync       >              │
│ Privacy              >              │
│ Data Management      >              │
│ About                >              │
└─────────────────────────────────────┘
```

---

# 4.17. Settings — Appearance and Themes

## Purpose

Allow the user to apply themes and personalize the app.

## Desktop Wireframe

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ Appearance                                                                   │
│ Customize how Overthinking looks on this device.                             │
├──────────────────────────────────────────────────────────────────────────────┤
│ MODE                                                                         │
│ ( ) Light     ( ) Dark     (●) System                                        │
├──────────────────────────────────────────────────────────────────────────────┤
│ THEME PRESETS                                                                │
│ ┌────────────────────┐ ┌────────────────────┐ ┌────────────────────┐       │
│ │ Calm Mind          │ │ Deep Focus         │ │ Paper Desk         │       │
│ │ mini preview       │ │ mini preview       │ │ mini preview       │       │
│ │ [Selected]         │ │ [Apply]            │ │ [Apply]            │       │
│ └────────────────────┘ └────────────────────┘ └────────────────────┘       │
│ ┌────────────────────┐ ┌────────────────────┐                              │
│ │ Midnight Board     │ │ Amazon Breeze      │                              │
│ │ mini preview       │ │ mini preview       │                              │
│ │ [Apply]            │ │ [Apply]            │                              │
│ └────────────────────┘ └────────────────────┘                              │
├──────────────────────────────────────────────────────────────────────────────┤
│ ACCENT COLOR                                                                 │
│ [●] [●] [●] [●] [●] [Custom color]                                           │
├──────────────────────────────────────────────────────────────────────────────┤
│ DENSITY                                                                      │
│ (●) Comfortable     ( ) Compact                                              │
├──────────────────────────────────────────────────────────────────────────────┤
│ LIVE PREVIEW                                                                 │
│ ┌──────────────────────────────────────────────────────────────────────────┐ │
│ │ Mini dashboard preview with card, button, Kanban column, and canvas bg   │ │
│ └──────────────────────────────────────────────────────────────────────────┘ │
│                                                                              │
│ [Save preferences]                                                           │
└──────────────────────────────────────────────────────────────────────────────┘
```

## Mobile Wireframe

```text
┌─────────────────────────────────────┐
│ Appearance                          │
├─────────────────────────────────────┤
│ Mode                                │
│ [Light] [Dark] [System]             │
├─────────────────────────────────────┤
│ Theme presets                       │
│ ┌─────────────────────────────────┐ │
│ │ Calm Mind                       │ │
│ │ mini preview                    │ │
│ │ Selected                        │ │
│ └─────────────────────────────────┘ │
│ ┌─────────────────────────────────┐ │
│ │ Deep Focus                      │ │
│ │ Apply                           │ │
│ └─────────────────────────────────┘ │
├─────────────────────────────────────┤
│ Accent color                        │
│ [●] [●] [●] [●] [Custom]            │
├─────────────────────────────────────┤
│ Density                             │
│ [Comfortable] [Compact]             │
├─────────────────────────────────────┤
│ [Save preferences]                  │
└─────────────────────────────────────┘
```

## Theme Preview Card Wireframe

```text
┌──────────────────────┐
│ Theme name           │
│ ┌──────────────────┐ │
│ │ Header           │ │
│ │ ┌──────┐ ┌─────┐ │ │
│ │ │Card  │ │Btn  │ │ │
│ │ └──────┘ └─────┘ │ │
│ │ Kanban column     │ │
│ └──────────────────┘ │
│ [Apply]              │
└──────────────────────┘
```

## Acceptance behavior

- Theme applies instantly;
- Preference is saved locally;
- Preference syncs when online;
- No page reload required;
- UI remains readable.

---

# 4.18. Settings — Audio

## Purpose

Configure audio recording and retention behavior.

## Wireframe

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ Audio Settings                                                               │
├──────────────────────────────────────────────────────────────────────────────┤
│ Original audio handling                                                      │
│ ( ) Keep original audio after transcription                                  │
│ ( ) Delete original audio after transcription                                │
│ (●) Ask every time                                                           │
│                                                                              │
│ Recording limit                                                              │
│ [5 minutes ▼]                                                                │
│                                                                              │
│ Compression                                                                  │
│ (●) Standard                                                                 │
│ ( ) Higher compression                                                       │
│ ( ) Better quality                                                           │
│                                                                              │
│ [Save settings]                                                              │
└──────────────────────────────────────────────────────────────────────────────┘
```

---

# 4.19. Settings — Offline and Sync

## Purpose

Configure sync behavior and visibility.

## Wireframe

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ Offline & Sync                                                               │
├──────────────────────────────────────────────────────────────────────────────┤
│ Auto-sync                                                                    │
│ [Toggle ON] Sync automatically when online                                   │
│                                                                              │
│ Conflict behavior                                                            │
│ (●) Ask me what to do                                                        │
│                                                                              │
│ Sync details                                                                 │
│ [Toggle ON] Show advanced sync status                                        │
│                                                                              │
│ Local storage                                                                │
│ Notes: 120                                                                   │
│ Tasks: 48                                                                    │
│ Canvas sessions: 9                                                           │
│ Audio files: 3                                                               │
│                                                                              │
│ [Open Sync Center] [Clear local cache]                                       │
└──────────────────────────────────────────────────────────────────────────────┘
```

---

# 5. Reusable Components Wireframes

---

# 5.1. Quick Capture Bar

```text
┌──────────────────────────────────────────────────────────────┐
│ Capture a thought...                                         │
└──────────────────────────────────────────────────────────────┘ [Save]
[Record audio] [New task] [New canvas]
```

## Compact version

```text
[+ Capture]
```

---

# 5.2. Note Card

```text
┌──────────────────────────────────────────────────────────────┐
│ Note · Loose · Saved locally                                 │
│ Research IndexedDB sync strategy...                          │
│ Projects: none                                               │
│ Tags: sync, offline                                          │
│ [Classify] [Convert] [Resolve] [More]                        │
└──────────────────────────────────────────────────────────────┘
```

---

# 5.3. Task Card

```text
┌────────────────────────────┐
│ Build sync engine          │
│ High · Due tomorrow        │
│ Project: Overthinking      │
│ Pending sync               │
└────────────────────────────┘
```

---

# 5.4. Project Card

```text
┌────────────────────────────┐
│ Overthinking               │
│ Active                     │
│ 12 notes · 8 tasks         │
│ 3 canvas sessions          │
│ Updated today              │
└────────────────────────────┘
```

---

# 5.5. Canvas Card

```text
┌────────────────────────────┐
│ ┌────────────────────────┐ │
│ │ Thumbnail              │ │
│ └────────────────────────┘ │
│ App architecture           │
│ Project: Overthinking      │
│ Synced                     │
│ [Open] [Export] [More]     │
└────────────────────────────┘
```

---

# 5.6. Alert Card

```text
┌──────────────────────────────────────┐
│ 7 loose thoughts                     │
│ Some thoughts are waiting for review │
│ [Review now]                         │
└──────────────────────────────────────┘
```

---

# 5.7. Empty State

```text
┌──────────────────────────────────────┐
│ No items yet                         │
│ Start by capturing your first thought│
│ [Capture thought]                    │
└──────────────────────────────────────┘
```

---

# 6. Theme Preset Preview Wireframes

## 6.1. Calm Mind

```text
┌────────────────────┐
│ Calm Mind          │
│ Soft light surface │
│ Blue/teal accent   │
│ [Apply]            │
└────────────────────┘
```

## 6.2. Deep Focus

```text
┌────────────────────┐
│ Deep Focus         │
│ Dark surface       │
│ Blue/purple accent │
│ [Apply]            │
└────────────────────┘
```

## 6.3. Paper Desk

```text
┌────────────────────┐
│ Paper Desk         │
│ Warm paper tone    │
│ Brown/orange accent│
│ [Apply]            │
└────────────────────┘
```

## 6.4. Midnight Board

```text
┌────────────────────┐
│ Midnight Board     │
│ Dark canvas feel   │
│ Bright line accent │
│ [Apply]            │
└────────────────────┘
```

## 6.5. Amazon Breeze

```text
┌────────────────────┐
│ Amazon Breeze      │
│ Fresh natural tones│
│ Green/teal accent  │
│ [Apply]            │
└────────────────────┘
```

---

# 7. Recommended Screen Build Order

```text
1. Login
2. Register
3. App Shell
4. Dashboard skeleton
5. Quick Capture Bar
6. Inbox / Loose Thoughts
7. Note Detail
8. Convert Note to Task Dialog
9. Projects List
10. New/Edit Project Dialog
11. Project Detail
12. Kanban
13. Task Detail Drawer
14. Canvas Sessions List
15. New Canvas Dialog
16. Canvas Editor
17. Audio Recording Modal
18. Sync Center
19. Conflict Resolution Screen
20. Settings
21. Appearance and Themes
22. Audio Settings
23. Offline and Sync Settings
24. Dashboard final polish
```

---

# 8. MVP Wireframe Completion Criteria

The wireframe set is complete when the following user journeys are fully represented:

- User can register and login;
- User can open the authenticated app shell;
- User can capture a quick note;
- User can review loose thoughts;
- User can open and edit a note;
- User can convert a note into a task;
- User can create a project;
- User can link notes/tasks/canvas to projects;
- User can manage tasks in global Kanban;
- User can create and edit canvas sessions;
- User can record an audio note;
- User can view sync state;
- User can resolve conflicts;
- User can apply a theme;
- User can configure audio and sync settings.

---

# 9. Final UX Direction

The textual wireframes reinforce the main product idea:

> Overthinking should feel like a calm external brain where the user can capture anything immediately, organize later, and trust that nothing will be lost.

The most important screens for the MVP experience are:

1. Dashboard;
2. Quick Capture;
3. Inbox / Loose Thoughts;
4. Global Kanban;
5. Canvas Editor;
6. Sync Center;
7. Theme Settings.

These screens must be designed with special care because they define the emotional experience of the product.

