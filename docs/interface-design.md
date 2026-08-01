# FreshTrack Interface Design

This document records the final Iteration 3 interface design and the evidence used to validate it.

## Users and Design Goals

FreshTrack is designed for students in shared accommodation, working adults, home cooks, and budget-conscious shoppers. The interface supports quick pantry updates at home or while shopping.

The final interface follows five design goals:

- Make expiry risk visible without requiring users to interpret dates.
- Keep frequent actions, such as adding food and shopping items, short and predictable.
- Separate each user's private records through authenticated navigation and API requests.
- Present operational information in compact layouts that are easy to scan.
- Remain usable on desktop and narrow mobile screens.

## Page Responsibilities

| Page | Primary purpose | Related stories |
|---|---|---|
| `index.html` and `register.html` | Separate login and registration workflows | US01-US02 |
| `pantry.html` | Pantry records, use-soon view, shopping list, recipes, smart suggestions, and food outcomes | US03-US11, US13 |
| `dashboard.html` | Pantry totals, near-expiry records, and food-outcome summary | US12 |
| `admin.html` | Protected testing support and database record inspection | US15 |

## Prototype Tool Evidence

Early interface planning is recorded in an editable black-and-white Figma prototype. It covers authentication, pantry management, dashboard review, and the mobile pantry flow before final colours, imagery, and visual polish were applied. The frames provide traceability from the initial interaction design to the implemented pages shown later in this document.

![FreshTrack Figma low-fidelity prototype](ui-design/freshtrack-figma-prototype.png)

- Editable online prototype: [FreshTrack Initial Low-Fidelity Prototype in Figma](https://www.figma.com/design/KHkOIwmnNxlfgPvChsrr67)
- Repository preview: [`freshtrack-figma-prototype.png`](ui-design/freshtrack-figma-prototype.png)
- Core frames: account access, desktop pantry, desktop dashboard, and mobile pantry.
- Prototype interactions: login and registration continue to the pantry, while pantry and dashboard navigation link the main desktop workflow.
- Story coverage: US01-US04 authentication and pantry entry, US12 dashboard review, and US14 responsive mobile behaviour.
- Supplementary editable archive: [`freshtrack-interface-prototype.drawio`](ui-design/freshtrack-interface-prototype.drawio) with [`SVG preview`](ui-design/freshtrack-interface-prototype.svg).

## Visual System

- Deep green identifies FreshTrack navigation and primary actions.
- White work surfaces keep forms and tables legible against the pale neutral background.
- Amber, red, green, and grey labels communicate Medium, High, Low, and Expired risk. Text labels accompany every colour so meaning does not depend on colour alone.
- Cards use restrained borders and an 8 px maximum radius. Tables and forms retain stable spacing so dynamic data does not shift the layout unexpectedly.
- Headings are sized for their context: the authentication brand is prominent, while workspace headings remain compact.

## Responsive Behaviour

At desktop width, the application uses a persistent navigation rail and multi-column forms. At the 390 x 844 mobile test viewport:

- navigation becomes a compact header;
- form controls stack into one column;
- dates keep visible picker buttons;
- pantry table rows become labelled records rather than requiring horizontal scrolling;
- command buttons remain large enough for touch input.

Browser validation confirmed that the mobile page width remains within the viewport with no horizontal overflow.

## Accessibility and Feedback

- Form inputs have programmatic labels and required-field validation.
- Navigation regions, search controls, grouped view buttons, tables, and status messages use semantic HTML and ARIA labels where needed.
- Keyboard focus styles remain visible.
- Success and error feedback is announced through page status regions.
- Risk, completion, and role information is communicated with text as well as colour.

## Final Interface Evidence

The screenshots below were captured from the running Flask application using representative test data. The admin overview is cropped before user-record rows so that no local account email addresses are published.

### Authentication

![FreshTrack desktop login](ui-design/login-desktop.png)

The authentication screen separates login and registration while keeping the product identity and primary task visible.

### Pantry Workspace

![FreshTrack desktop pantry](ui-design/pantry-desktop.png)

The pantry workspace combines food entry, risk guidance, search, use-soon filtering, and record actions in one operational view.

### Dashboard

![FreshTrack dashboard](ui-design/dashboard-desktop.png)

The dashboard summarises pantry totals, near-expiry items, and recorded food outcomes without exposing another user's data.

### Admin Support Overview

![FreshTrack admin overview](ui-design/admin-desktop.png)

The protected admin view provides aggregate database counts and read-only support information. Password hashes are never returned to the browser.

### Mobile Pantry

![FreshTrack mobile pantry](ui-design/pantry-mobile.png)

The mobile capture demonstrates the responsive header and stacked food-entry workflow at 390 x 844 pixels.

## Design Evolution

The Week 3 prototype used separate static pages and browser storage. The final Iteration 3 design retains the same clear page responsibilities while replacing browser storage with authenticated Flask API requests and MySQL persistence. The visual design evolved from a basic prototype into a responsive application shell without changing the core user-story workflow.
