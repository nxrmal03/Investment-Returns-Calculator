# Arise design spec: futuristic glass

Written with the `ui-ux-futuristic-designer` skill, then reviewed and built with
`frontend-design`. Calculation formulas (`src/lib/finance.ts`) and sign-in
(`src/proxy.ts`, Clerk) are out of scope and unchanged.

## Context

- **Primary action:** enter an amount, a rate and a period, and see what it could become.
- **Audience:** people in India planning a lump sum or a monthly SIP, on phone or desktop.
- **Personality:** futuristic and confident, still easy to read.

## The idea

Glass needs light behind it. On the homepage that light is the visitor's own
projection: the growth curve runs the full width of the page and the glass
controls float over it. On the Capital Planner the light is ten glass cells, one
per trade, that fill when a trade wins. Everything else stays quiet.

It is also a space trip. A small rocket rides the curve, planets mark the moments
the money doubles or triples, and the trade cells have faces.

## Colour: Peacock

Royal blue, teal and gold, chosen by the site owner over the first purple version.

| Token | Dark | Light | Use |
| --- | --- | --- | --- |
| `--void` | `#04111C` | `#E0F2EF` | Page |
| `--ink` | `#F6FFFD` | `#071D33` | Headings, figures, inputs |
| `--ink-soft` | `#AECBD1` | `#37566A` | Labels, supporting text |
| `--growth` | `#FCD34D` | `#8A4B04` | Growth figures |
| `--gain` | `#5EEAD4` | `#0B6652` | Net profit |
| `--loss` | `#FF9BB0` | `#AD1F46` | Net loss, input errors |

- Light source (curve, winning cells, slider): `#1E40AF → #0D9488 → #FBBF24`
- Main buttons: the darker `#1E3A8A → #0F766E → #92580A`, so white text passes 4.5:1
- Money put in: `#172554 → #134E6B`

Glass, lines and shadows are mixed from these in `src/app/globals.css`, so changing
the palette means changing only the values at the top of that file.
Gain and loss always carry a + or − sign as well as a colour.

## Type

One family, **Anek Latin**, which includes the ₹ sign and has a variable width.
Width does the work of a second typeface.

- Result figure: expanded (125%), weight 600, 44–104px, by screen and digit count
- Headings: expanded (125%), weight 600, 24–56px
- Body and labels: normal width, weight 400–500, 16–18px
- Figures use tabular numerals

## Glass

- Fill: teal at 14% (dark), white at 58% (light)
- Blur 20px, saturate 160%
- Edge: 1px, lighter along the top
- Shadow: `0 24px 48px` tinted dark, soft
- Radius: 28px panels, 14px inputs, full pills for actions
- Glass is never placed on glass

## Layout

```
Homepage, desktop                      Homepage, phone
┌───────────── Arise ─────────────┐    ┌─── Arise ───┐
│ ┌ glass ───┐   In 10 years...   │    │ In 10 years │
│ │ controls │   ₹3,10,585        │    │ ₹3,10,585   │
│ │          │   put in | growth  │    │ ~ curve ~   │
│ └──────────┘            ___/▓▓▓ │    │ ┌ glass ──┐ │
│ ______________-----▓▓▓▓▓▓▓▓▓▓▓▓ │    │ │controls │ │
│ curve, full ┌ dock ┐ width      │    │ └─────────┘ │
└─────────────┴──────┴────────────┘    └── ┌ dock ┐ ─┘
```

Capital Planner: controls and live result side by side, ten cells across the
full width, then the table of all eleven outcomes. On a phone the cells become
two rows of five and the table scrolls inside its own panel.

## Components and states

- **Button:** 48px tall. Hover brightens, press scales to 0.98.
- **Input:** 52px tall. Focus shows a 2px gold (dark) or teal (light) ring. An error shows rose text saying what to enter.
- **Curve:** hover or drag to fly the rocket to any year and read its value. "Launch again" replays the flight.
- **Planets:** mark 2×, 3×, 5× and beyond, showing the latest three. Each pops as the rocket passes.
- **Altitude badge:** goes from "On the launch pad" to "Deep space!" as the multiple rises.
- **Surprise me:** settles the ten slots one by one with an even chance each. Confetti only when the result is a profit.
- **Trade cell:** a toggle button. It fills and smiles for a win, drops and frowns for a loss, and always has a text label.
- **Logo:** the smiling rocket, climbing, with "Arise" to its right. It always appears as that pair, and the rocket alone on a blue and teal tile is the browser tab icon.
- **Sign-in and sign-up:** a gold sun rises over the sea behind Clerk's form. On phones a smaller sun rises from behind the form's top edge, so it isn't covered. Clerk's form, pop-ups and account menu take the palette and wording from `src/lib/clerkAppearance.ts`. The form is one flat panel that carries the page's only heading, and its button runs from blue to teal.
- **Footer:** a strip of example monthly investments slides past, worked out by the calculator's own formula at 12% a year. It pauses on hover or focus, and stands still and scrolls by hand with reduced motion. Below it, the logo, the two tool links and the disclaimer share the page's left and right edges, and are centered on phones.
- **Page not found and error pages:** the rocket circles a worried planet, above one sentence on what happened and one button that fixes it.
- **Dock:** the main navigation, fixed at the bottom on every screen size, chosen by the site owner over a top bar. Each item has an icon and a word, and lifts on hover. The current page is filled. It is more solid than other glass, because the page scrolls behind it.
- **Theme toggle:** sits in the dock. Follows the device first, then the visitor's choice.

## Motion

One moment on load: the rocket flies the curve and draws it, over 1.9s. Figures count up,
and trade cells fill one after another. Behind them stars twinkle, planets bob and a
shooting star passes about every seven seconds. When numbers change, the curve glides
to its new shape and the totals roll to their new values. All of it stops with reduced motion on.

## Accessibility

- Body text at least 4.5:1 in both themes
- Touch targets at least 44px
- Visible keyboard focus everywhere
- The curve has a text summary, and results are announced as they change
- Where blur isn't supported, panels turn nearly solid

## What changed in review

- The skill's default Inter became Anek Latin, so the page has its own voice.
- Its grid of metric cards became the full-width curve, because the projection is
  the reason to visit.
- Profit and loss are teal and rose, and never rely on colour alone.
- The first palette, purple, became Peacock.
