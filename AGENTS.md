# Git workflow

After completing and verifying changes requested by the user in this repository, commit the changes made for that task and push the current branch to its configured upstream. Leave unrelated changes out of the commit. Skip the commit and push when the task produced no changes or the user asks to skip them. Report the commit and push result in the final response.

# Slide typography

When the user says “màu xanh” without specifying a shade, use the slide title color (var(--teal), #087f81).

Use these fonts across all slide decks:

- Slide titles, subheadings, and body text use Latin Modern Sans. Use bold only for slide titles. Keep subheadings and all other slide text at regular weight.
- Mathematical formulas outside pseudocode use Latin Modern Math.
- Pseudocode uses SF Mono for text and KaTeX Main and KaTeX Math for formulas.

Load `presentation-typography.css` for slide decks. Mark pseudocode containers with `.pseudocode` and use `data-tex` for formulas. Enable MathML output with `data-math-output="mathml"` on the deck body so that `math.js` uses Latin Modern Math outside pseudocode and KaTeX HTML inside it.

# Code indentation

Use exactly two spaces per indentation level for all code and pseudocode displayed in slides and simulations, including generated examples. Use spaces instead of tabs. Apply the same indentation in every language.

# Slide illustrations

When a slide or its source material contains an image file, redraw the image using HTML, CSS and JavaScript. Inline SVG generated in the page is suitable for diagrams. Preserve the original content, labels and relationships, and translate labels in bilingual decks. Keep the drawing editable in code and avoid embedding image files or encoded copies of them.

# DSA and LTC slide titles

In every DSA and LTC deck, use bold teal (`var(--teal)`, weight 700) only for the main title of each slide, including cover and section titles. Keep subheadings, table headers, captions and other slide text at regular weight. Use the standard dark text color for body copy. Preserve colors that convey meaning in diagrams, code and interactive simulations.

# DSA and LTC slides outside simulations

Apply these rules to both languages of every DSA and LTC deck. Simulation slides and their frames keep the simulation rules below. Use the shared styles imported by `css/shared/course.css` and the content helpers in `js/shared/layout.js`. Reserve deck-specific styles for subject-specific drawings and layouts.

- Work on a 1280 × 720 white canvas with 52px top, 66px side and 44px bottom margins. Keep the same title origin and 24px below it. Allow 40px between columns, 20px between paragraphs and 12px between list items. Vertically center sparse content within its area. Place a single 16px page number 24px from the right and 14px from the bottom, except on the cover. Count every slide, including simulations.
- Use a centered cover (72px title and 36px author email), centered section divider, single-column content, two columns (50/50, 40/60 or 60/40), large centered illustration, table or pseudocode layout. Allow long cover titles to wrap above the author. Do not shrink prose to fit. Reflow or split dense material in both languages.
- Use a 40px slide title, 32px subheadings, 30px body at 1.35 line height, 28px secondary text, 26px table text, 24px labels and node values, 22px captions and 18px indices. Use the fonts and weights above. Set teal to #087f81, ink to #17242e, muted text to #526472 and rules to #d9dfdf. Only titles are bold.
- Collapse table borders to 1px. Use rows at least 52px tall, light green #e6f3ed headers with dark regular text, left-aligned prose and centered numbers, indices and formulas. Highlight rows with background color. Avoid shadows and decorative rounding. Arrays and embedded diagrams keep their data geometry.
- Share diagram conventions with simulations. Use editable drawings with 2px strokes for nodes, connectors and arrows, and 4px radii for rounded boxes. Use #2563eb for active items, #d97706 for writes and pivots, #7c3aed for swaps, #166534 for success and #b91c1c for errors. Preserve semantic distinctions, arrow directions and proportions. Scale dense diagram labels together with their drawing.
- Center standalone formulas. Use English pseudocode with two-space indentation, 20px SF Mono, Linked Lists syntax colors and a 22px column of centered 15px line numbers with a 3px gap. Keep KaTeX Main and Math for embedded formulas.
- Reveal meaningful groups in teaching order, with reversible steps. Reserve their positions to avoid shifting visible content. Use 200ms reveals and 150ms eased color changes, respecting reduced motion. Preserve the slide and step when switching languages. Synchronize order, examples, layout, drawings, formulas and steps.

# DSA and LTC simulation slides

When creating or editing a DSA or LTC simulation slide, use Linked Lists for pseudocode and layout, and Sort for playback and input controls. Apply these rules in both languages. Dimensions below are CSS pixels on the 1280 × 720 slide before scaling.

## Pseudocode (Linked Lists)

Follow `css/linked-simulation.css`, `css/shared/simulations.css` and `css/shared/typography.css`.

- Use English, SF Mono 20px, 26.2px line height, 2px padding above and below each line, and a default gap of 9px between lines. Consecutive single-line rows normally start 39.2px apart. Indent by two spaces per level.
- Center 15px line numbers in a 22px column with a 3px gap before the code. Use `#086460` for numbers. Highlight the executing row in `#e6f3ed` and its number in white on `#08706b`.
- Use the Linked Lists syntax colors for keywords, variables, numbers, literals, operators and functions. As an exception to the regular-weight rule, bold only the algorithm name in the declaration (700). Keep parameters and calls regular. Preserve the existing regular declaration and default 8px line gaps on Linked Lists slide 42 (`double-delete-after`).

## Layout (Linked Lists)

Use `fitSimulationPanel` in `js/shared/simulation-controls.js`, the shared grid in `css/shared/simulations.css` and the slide bounds in `js/shared/layout.js` for every simulation.

- Align the title with the left edge of the visualization. Place the visualization above the controls on the left. Place the pseudocode on the right spanning both rows. Use 8px inner margins and 8px gaps. Measure the longest line including indentation, add 57px for the line number, padding, border and scrollbar, and clamp the width between 340px and 60% of the grid. Give the visualization the remaining width. When code is hidden, reclaim its space.
- Use a 1px `#d9dfdf` border, 4px corner radius and code panel padding of 12px top and bottom, 3px left and 5px right.
- Keep the panel bottom aligned with the bottom of the controls and its top aligned with the top of the visualization. For long listings, raise only the top by the measured overflow, up to the 8px slide top inset. Allow the panel to overlap the title. If the listing still overflows, reduce the gaps uniformly just enough to show every line. Preserve font size, line height and row padding. Recalculate on language, viewport, content or visibility changes. Do not hardcode a slide-specific offset. Keep the diagram and controls in place. Only allow internal scrolling if zero gaps still cannot fit the content. Keep the active line visible and avoid clipping or overlapping the controls or slide footer.

## Playback and input controls (Sort)

Follow the main Sort simulation in `assets/dsa-sort/selection-simulation/index.html` and `css/sorting-simulation.css`.

- Below the visualization, place playback on the left and data entry on the right with an 8px gap. Use Reset, Previous, Play/Pause/Replay, Next, then speed, in that order. Use accessible icon buttons with localized labels.
- Use 40px-high buttons with 6px gaps. Keep Reset 40px wide. After reserving space for Reset, speed and gaps, divide the remaining width equally among Previous, Play/Pause/Replay and Next. Keep all three widths equal in every state, in both languages and with pseudocode shown or hidden. Use 20px icons for Reset, Previous and Next and a 24px icon for Play/Pause/Replay.
- Show the current speed multiplier with a slider from 0.25× to 3× in 0.25× steps, initially 1×. Place the 4px progress track along the bottom of the visualization with a 14px interaction area.
- Use 43px-high input controls. For array simulations, order them as values, Apply, item count and Random. Use 43px square buttons and count field. Adapt the fields to the algorithm while retaining the control layout.

## Simulation behavior and diagrams

- Share controls, SVG icons, timing, progress, inline errors and pseudocode measurement through `js/shared/simulation-controls.js` and `css/shared/simulations.css`. Measure code with the rendered font, including indentation. Keep the existing Linked Lists slide 42 exception.
- At 1× advance every 650 ms. Apply speed changes immediately by rescheduling the next step. Space toggles playback, Up and Down step backward and forward, C toggles code, and minus and equals adjust speed. Forward slide navigation to the deck. Preserve native keyboard handling in form fields and Space on focused buttons.
- Pause when leaving a slide or hiding the document. Return paused at the same step. Reset returns to step zero. Replay starts from zero with the same input and speed. Show the current step / last step at bottom right above the progress track. Show localized validation errors in the visualization near the controls and clear them on correction.
- Use regular Latin Modern Sans at 24px for primary data values in slide or SVG coordinates. Scale for dense arrays and diagrams. Use 2px outlines for nodes, connectors and arrows. Preserve diagram geometry and pointer direction.
- Use blue (#2563eb) for active items, amber (#d97706) for pivots or writes, purple (#7c3aed) for swaps and green (#166534) for processed items, successful matches and completion. Preserve algorithm-specific distinctions such as forward and backward links. Use 150 ms eased color transitions on persistent elements and respect reduced motion.

# Bilingual slide decks

Keep the English and Vietnamese versions of each bilingual slide deck in sync. Apply changes to both versions in the same update and verify that slide order, content, formulas, figures, and animations match across languages.

Always display pseudocode in English across LTC, DSA, and Research, whether the selected language is English or Vietnamese.

# Browser testing

Run Safari and Google Chrome tests in the background. Keep test tabs and windows out of view, preserve the user's active tab and keyboard focus, and close only the tabs and windows created for testing. If a check cannot run without interrupting the user, report it as untested unless the user explicitly allows visible testing.

Before committing slide changes, run the affected slides in both Safari and Google Chrome. For bilingual decks, test both English and Vietnamese in each browser.

- Check layout, fonts, clipping, and overflow.
- Verify that mathematical formulas and pseudocode render correctly.
- Run transitions and animations, and test navigation and interactive controls.

Fix any issues introduced by the changes and repeat the affected checks in both browsers before committing. Report which browsers and languages were tested and disclose any checks that could not be completed.


# Shared LTC and DSA lessons

- Use `LTC-<topic>.html` and `DSA-<topic>.html` with lowercase English topics. Preserve previous links, query parameters and slide hashes. Catalog cards show the course prefix and English title, Vietnamese title, then the page count.
- Share course typography, layout, diagrams, table styles and code under `css/shared/`. Use the presentation helpers under `js/shared/` for both subjects. Keep subject-specific diagrams, examples and execution models in the course directories.
- Preserve the wording of supplied PowerPoint material. Correct factual errors and broken code. Keep both languages aligned.
- Display every code and pseudocode listing as a simulation, including short examples. The simulation layout takes priority over static code layouts. Show accompanying explanations and drawings before the simulation as reversible steps on the same slide. Preserve separate implementations of the same example.
- Distinguish C, C++ and English pseudocode. Compile complete programs and verify output. Use SF Mono without line numbers for console input and output. Keep two spaces per indentation level.
- LTC shows variable values, memory, addresses, call stacks and program output. DSA shows the data structure, algorithm state and relevant complexity. Use the shared playback and panel rules above.
- Use numbered exercise titles or the name of the problem. Show the original 30px prompt first, then sample input and output side by side when applicable. Reveal each example, hint and solution separately. Keep answers hidden until their step.
