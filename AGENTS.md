# Git workflow

After completing and verifying changes requested by the user in this repository, commit the changes made for that task and push the current branch to its configured upstream. Leave unrelated changes out of the commit. Skip the commit and push when the task produced no changes or the user asks to skip them. Report the commit and push result in the final response.

# Slide typography

Use these fonts across all slide decks:

- Slide titles, subheadings, and body text use Latin Modern Sans. Use bold only for slide titles. Keep subheadings and all other slide text at regular weight.
- Mathematical formulas outside pseudocode use Latin Modern Math.
- Pseudocode uses SF Mono for text and KaTeX Main and KaTeX Math for formulas.

Load `presentation-typography.css` for slide decks. Mark pseudocode containers with `.pseudocode` and use `data-tex` for formulas. Enable MathML output with `data-math-output="mathml"` on the deck body so that `math.js` uses Latin Modern Math outside pseudocode and KaTeX HTML inside it.

# Code indentation

Use exactly two spaces per indentation level for all code and pseudocode displayed in slides and simulations, including generated examples. Use spaces instead of tabs. Apply the same indentation in every language.

# Slide illustrations

When a slide or its source material contains an image file, redraw the image using HTML, CSS and JavaScript. Inline SVG generated in the page is suitable for diagrams. Preserve the original content, labels and relationships, and translate labels in bilingual decks. Keep the drawing editable in code and avoid embedding image files or encoded copies of them.

# DSA slide titles

In every DSA deck, use bold teal (`var(--teal)`, weight 700) only for the main title of each slide, including cover and section titles. Keep subheadings, table headers, captions and other slide text at regular weight. Use the standard dark text color for body copy. Preserve colors that convey meaning in diagrams, code and interactive simulations.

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
