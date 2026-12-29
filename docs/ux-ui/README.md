# TOSRean UX/UI design

Made from the website on 29 December 2026. When a page changes, these files do not change by themselves.

## What is here

| File | Use |
|---|---|
| [prototype/desktop.html](prototype/desktop.html) | Clickable prototype, 35 screens, English, 1440 px |
| [prototype/mobile.html](prototype/mobile.html) | Clickable prototype, 20 screens, Khmer, 390 px |
| `screens/desktop/*.svg` | The desktop screens for Figma |
| `screens/mobile/*.svg` | The mobile screens for Figma |

Open a prototype file in a browser. It works without a server or internet. The bar at the bottom goes back, jumps to a screen, and switches between desktop and mobile. Forms accept anything: the prototype shows the steps, not real data.

## Figma

File: [TOSRean – UX/UI Design & Prototype](https://www.figma.com/design/dJTt0fok9ey8w5AvXETa3G)

The file has three empty pages and the color variables. The Figma account reached the tool limit of its Starter plan before the screens could be added. To add them by hand:

1. Open the page **Desktop prototype (English)** and drag all files from `screens/desktop` into it.
2. Open the page **Mobile prototype (Khmer)** and drag all files from `screens/mobile` into it.
3. To make it clickable, open the **Prototype** tab, select a button and drag its blue dot to the next screen. Use the flows below. Layers of buttons are named `Button: <text>`.

Text, shapes and drawings are editable layers. The krama pattern and the gold border are pictures. The screens do not have auto layout or components.

## Flows

```mermaid
flowchart LR
  subgraph Learn
    Home --> Tutorials --> Tutorial --> Courses
    Home --> Courses --> Detail[Course detail]
    Detail --> Preview[Lesson preview] --> Register[Create account]
    Detail -->|Free course| Player[Lesson player]
    Player --> Start[Quiz start] --> Questions[Quiz questions] --> Result[Quiz result]
    My[My courses] --> Player
    My --> Certificate
    Login[Log in] --> My
    Register --> My
  end
  subgraph Pay
    Plus[Plus course] --> Plans --> KHQR[Pay with KHQR] --> Plans
  end
  subgraph Teach
    List[Instructor courses] --> New[New course] --> Edit[Edit course]
    List --> Edit
    Edit --> Builder[Lesson builder] --> Form[Lesson form] --> Builder
    Edit --> Quiz[Quiz builder] --> Add[Add question] --> Quiz
  end
  subgraph Admin
    Approvals[Course approvals]
    Users --> Create[Create user] --> Users
    Payments --> Confirm[Confirm payment] --> Payments
  end
```

The mobile prototype has the student screens only. Admin, instructor, Plus course and lesson preview screens are in the desktop prototype.

## Design rules

- **Khmer first.** The website opens in Khmer. Khmer headings need more line height than English ones.
- **One main button** on each screen, in the brand blue.
- **Color is never the only sign.** States also have words, for example "Published" or "correct".
- **Khmer identity.** The krama pattern is on the header and course covers. Angkor, boat racing, lotus and kite scenes are at the edges of the page, not behind text that students must read for long.
- **Honest states.** A page without a finished server part shows the yellow "Sample data" notice.

### Colors

| Name | Light | Dark | Use |
|---|---|---|---|
| background | `#f5f7fa` | `#0e1420` | Page |
| surface | `#ffffff` | `#172030` | Cards, forms |
| foreground | `#172033` | `#e7ecf5` | Text |
| muted | `#55617a` | `#9eabc2` | Help text |
| line | `#d5dce7` | `#2d3a50` | Borders |
| brand | `#2446b8` | `#9db4ff` | Main buttons, links |
| success | `#17693f` | `#7fd8a6` | Passed, active |
| warning | `#855000` | `#f3c170` | Waiting, sample data |
| danger | `#b3261e` | `#ff9d95` | Errors, delete |
| krama | `#b5202e` | `#e4626c` | Krama pattern |

The source is `frontend/src/app/globals.css`.

### Fonts

The website uses Google Sans for text and Geist Mono for code. Figma does not have Google Sans, so the SVG files use Google Sans Flex for English and Kantumruy Pro for Khmer. Text can be a little wider or narrower than on the website.
