# Reporting App

An organizational reporting and collaboration platform designed to help teams share reports, communicate, and manage information within their organizations.

The project began as a clinic reporting application and is evolving into a flexible, multi-organization platform that can support healthcare institutions, NGOs, schools, businesses, and other organizations.

## Project Vision

The goal is to provide organizations with a shared digital workspace where members can:

- Submit and manage reports.
- Share information and images.
- Discuss reports through comments.
- React to reports.
- Receive notifications and mentions.
- Manage organizational membership and access.
- Communicate within organization-specific spaces.

The long-term direction is to make organizations dynamic rather than hardcoded into the application.

## Technology Stack

The application currently uses:

- **Backend:** Node.js and Express.js
- **Database:** PostgreSQL
- **Frontend:** HTML, CSS and JavaScript
- **Image Storage:** Cloudinary
- **Deployment:** Render
- **Version Control:** Git and GitHub

## Branch Structure

The project uses separate development branches to preserve the existing implementation while introducing the new architecture.

### Dev13 — Existing Application

`Dev13` represents the existing Reporting App implementation and serves as the baseline for the architectural transformation.

Existing functionality includes:

- User registration and authentication.
- User profiles.
- Report submission with optional image uploads.
- Viewing reports from other users.
- All Posts and My Posts feeds.
- Comments and discussions.
- Likes and dislikes.
- User mentions.
- Notifications.
- Report filtering.

The application was initially designed around clinic reporting, with clinic information incorporated into the existing user and reporting workflows.

**Development principle:** Preserve existing working functionality and data while preparing the application for a more flexible architecture.

### Dev14 — Organization-Based Architecture

`Dev14` introduces the next stage of development.

The objective is to transform the application from a clinic-specific reporting system into a dynamic, multi-organization platform.

Planned capabilities include:

#### 1. Dynamic Organizations
- Users can create organizations.
- Organizations are stored and managed in PostgreSQL.
- No organization or clinic names should be hardcoded in application logic.
- Organizations can have names, descriptions, types and optional logos.

#### 2. Multiple Organization Memberships
- One user account can belong to multiple organizations.
- Users can switch between organizations.
- Users can join through invitations, join codes or membership requests.
- Organization membership is managed independently.

#### 3. Organization Roles and Permissions

The initial role structure will include:

| Role | Responsibilities |
|---|---|
| Owner | Controls organization settings and ownership |
| Admin | Manages members and organizational moderation |
| Member | Submits reports and participates in discussions |

#### 4. Organization-Specific Reporting

- Every report belongs to an organization.
- Members can access reports belonging to their organizations.
- Reports, comments, reactions and notifications respect organization boundaries.
- Existing reporting functionality should be retained.

#### 5. Member Controls and Moderation

Users will be able to:

- Mute individual posts.
- Mute members within an organization.
- Block members within an organization.

Blocking will be organization-specific. Blocking someone in one organization will not automatically affect interactions in another organization.

Organization administrators will have separate moderation permissions.

## Planned Database Architecture

The organization-based design will introduce or extend the following database tables:

| Table | Purpose |
|---|---|
| `users` | User accounts and authentication |
| `organizations` | Organization records |
| `organization_members` | Organization membership and roles |
| `reports` | Organization-specific reports |
| `comments` | Report discussions |
| `reactions` | Report reactions |
| `notifications` | User notifications |
| `muted_posts` | Individually muted reports |
| `muted_members` | Organization-specific member muting |
| `blocked_members` | Organization-specific member blocking |

The final schema will be determined after inspecting the existing database structure.

## Development Roadmap

The Dev14 transformation will follow a gradual migration approach.

1. Inspect the existing database schema and backend routes.
2. Design the organization and membership data model.
3. Create the organization-related database tables.
4. Migrate existing clinic information into organization records.
5. Associate existing users and reports with the appropriate organizations.
6. Implement organization membership and authorization.
7. Introduce organization creation, joining and switching.
8. Update reporting, comments, reactions and notifications.
9. Implement organization-specific muting and blocking.
10. Test existing functionality and verify data integrity.

## Data Preservation

The transition from Dev13 to Dev14 must not unnecessarily discard existing application data.

Existing users, reports, comments, reactions and other working features should be preserved wherever possible.

Database changes should be introduced through controlled migrations rather than destructive database reconstruction.

## Development Principles

The project follows these principles:

- Dynamic organization management instead of hardcoded clinics.
- Reusable architecture that supports different organization types.
- Secure organization-level access control.
- Separation of user accounts from organization memberships.
- Preservation of existing functionality.
- Incremental development and database migrations.
- Clear separation between personal user controls and administrative moderation.

## Project Status

The organization-based transformation is an ongoing development initiative.

Dev13 provides the existing application foundation. Dev14 is intended to establish the new multi-organization architecture.

Features described under Dev14 are planned capabilities and should not be considered implemented until they have been developed and tested.

---

**Repository:** `nextdev42/reporting-app`

**Development branches:** `Dev13` and `Dev14`

**Deployment:** Render

**Project direction:** From clinic reporting to a flexible, multi-organization collaboration platform.
