# MetroFlow — Bug Fixes, Data Update & UI Enhancement

Act as a senior full-stack developer, UI/UX designer, and metro-routing algorithm engineer.

I have an existing project called **MetroFlow**, a Delhi Metro multi-route journey planner.

Your task is to inspect the entire existing codebase, identify the problems, and implement the improvements below. Do not just provide suggestions or documentation. Make the actual changes in the project.

## 1. Update Metro Network Data

**Problem:** The application currently uses outdated metro network data. Some lines, particularly the Pink Line, are incomplete.

Requirements:
- Update the network data to reflect the current operational Delhi Metro network.
- Ensure the Pink Line is fully connected, including its completed sections.
- Verify all stations, interchanges, line connections and extensions.
- Remove outdated or non-operational connections.
- Ensure route calculations use the updated network.

**IMPORTANT:**
I have uploaded the official DMRC metro map PDF. It is correct and must NOT be modified, replaced, redesigned, or unnecessarily regenerated.

Use this uploaded PDF as the official visual map asset.

Do not confuse the visual map with the application's internal routing database. Update the internal station and connection data separately.

## 2. Fix Ticket Fare Calculation

**Current problem:** Ticket fares remain the same even when selecting different routes.

Investigate the existing fare calculation implementation and fix it.

Requirements:

- Calculate fares using the applicable official DMRC fare rules.
- Do not calculate fares using station count alone.
- Use the actual fare-calculation basis, including journey distance and applicable fare slabs.
- Account for route-specific fare differences wherever the official rules require them.
- If two different routes legitimately fall within the same fare slab, showing the same fare is acceptable.
- Differentiate token/QR and Smart Card fares.
- Support Sunday and national-holiday special fares.
- Support applicable weekday peak/off-peak Smart Card discounts.
- Implement correct fare rounding and eligibility rules.
- Verify calculations against official DMRC sources.

Never invent fare values or discount percentages.

Create a centralized, configurable Fare Engine instead of scattering fare formulas throughout the frontend.

Display a clear fare breakdown when users expand a route.

## 3. Use the New MetroFlow Branding

Official product name: **MetroFlow**

Tagline:

**Every Route. Better Choices.**

Use the newly generated MetroFlow logo provided in the conversation.

Requirements:
- Integrate the logo into the navbar/sidebar.
- Create an appropriate favicon/app icon.
- Maintain consistent branding across the application.
- Preserve the original logo proportions and design.
- Use the logo's dark premium aesthetic as inspiration for the dark theme.

## 4. Fix the Interactive Metro Map

The interactive map must use the uploaded official DMRC PDF as its visual source.

Requirements:
- Preserve the original map.
- Make zoom-in and zoom-out work smoothly.
- Support mouse dragging and touch-based panning.
- Add reset zoom and fit-to-screen controls.
- Make station search functional.
- Support metro line filtering.
- Highlight selected source and destination.
- Highlight the selected route.
- Clearly mark interchange stations.
- Ensure route highlighting corresponds to the updated network data.
- Make the map responsive on mobile and desktop.

Do not use outdated map images or hardcoded coordinates that conflict with the official map.

If PDF interaction is technically unsuitable, use an appropriate rendering approach while preserving the original PDF content and appearance.

## 5. Improve UI Design

Redesign the existing interface into a premium, minimalist SaaS dashboard.

Design direction:
- Modern and clean.
- Premium black, white and grey surfaces.
- Subtle metro-line color accents.
- Rounded cards.
- Clean typography.
- Better spacing and visual hierarchy.
- Avoid unnecessary clutter.
- Consistent icons and component styling.

Make the UI feel like a polished commercial SaaS rather than a basic student project.

## 6. Animation and Interactions

Add smooth, polished animations throughout the application.

Include:
- Smooth page transitions.
- Route cards appearing with staggered animations.
- Subtle hover zoom.
- Soft hover blur/glow effects.
- Slight card elevation on hover.
- Subtle wobble effects on appropriate interactive elements.
- Smooth expand/collapse animations.
- Animated route selection.
- Smooth map zoom and pan.
- Loading skeleton animations.
- Button interaction feedback.

Important:
- Keep animations subtle and professional.
- Avoid excessive movement.
- Maintain smooth performance.
- Respect reduced-motion accessibility settings.
- Do not sacrifice responsiveness for visual effects.

## 7. Simplify the Journey Planner

Refer to the uploaded UI screenshot.

Make the following exact changes:

**REMOVE:**
- The departure-time section/field currently displaying "Depart: 10:00".
- The entire Popular Commutes section and its preset journey buttons.

**KEEP:**
- Departure station input.
- Destination station input.
- Swap station button.
- Fare/day selection.
- Find Multi-Routes button.

The planner should look cleaner, more compact and visually balanced.

Do not remove other useful journey-planning functionality.

## 8. Add Dark Mode

Implement a complete Dark Mode / Light Mode toggle.

Requirements:
- Add a visible theme toggle in the navbar or settings.
- Support Light, Dark and System preferences if practical.
- Persist the selected theme across page reloads.
- Ensure all components support both themes:
  - Backgrounds
  - Cards
  - Inputs
  - Buttons
  - Route results
  - Map controls
  - Modals
  - Dropdowns
  - Navigation
- Maintain readable contrast.
- Avoid hardcoded colors that break in dark mode.

Use smooth theme transitions.

## 9. Preserve and Improve Multi-Route Algorithm

Do not break the existing core routing concept.

The route engine must follow this exact priority:

1. Least number of stations.
2. Fewer interchanges.
3. Lower travel time.
4. Lower distance.

Algorithm:

- First calculate the minimum-station route (N).
- Generate meaningful alternative routes within N to N+10 stations.
- Preserve different valid interchange combinations.
- Remove loops, repeated stations, duplicate routes and unnecessary backtracking.
- Reject routes outside the +10 station window.
- Do not discard a valid route merely because it has more interchanges if it satisfies the eligibility rules.
- Sort all accepted routes using the priority above.

Display all meaningful valid routes rather than arbitrarily returning only one route.

For direct journeys, do not generate unnecessary alternatives.

## 10. Performance and Responsiveness

Requirements:
- Fast initial loading.
- Fast route calculations.
- Smooth animations.
- Responsive layouts for mobile, tablet and desktop.
- Optimize large map assets.
- Lazy-load heavy components where appropriate.
- Avoid unnecessary rerenders.
- Keep the routing engine independent of Gemini.

Gemini API is optional. The application must work completely without it.

## 11. Testing and Validation

After implementing everything, test:

- Updated Pink Line connectivity.
- All station-to-station connections.
- Multiple alternative routes.
- Interchange counting.
- +10 station eligibility.
- Route ranking.
- Route-specific fare calculation.
- Sunday fare.
- Smart Card fare.
- Peak/off-peak discount eligibility.
- Interactive map zoom and pan.
- Route highlighting.
- Dark/Light mode.
- Mobile responsiveness.
- All animations and interactions.

Use actual verified data. Never fake successful tests.

## 12. Important Development Instructions

Before making changes:

1. Inspect the complete existing codebase.
2. Understand the current routing engine and data structures.
3. Identify existing bugs and outdated implementations.
4. Reuse working components wherever appropriate.
5. Avoid unnecessary rewrites.

While implementing:

- Maintain clean and modular code.
- Avoid duplicate logic.
- Keep data separate from UI.
- Use reusable components.
- Preserve existing working functionality.
- Do not introduce mock metro stations, fares or timings.

After implementation:

1. Run the application.
2. Run available tests.
3. Fix all errors introduced by your changes.
4. Verify the main user journey end-to-end.
5. Provide a concise summary of modified files and completed features.
6. List anything that still requires verified external data.

**FINAL OBJECTIVE:**

Transform the existing MetroFlow project into a polished, accurate, fast and responsive Delhi Metro journey-planning SaaS with updated network data, correct fares, intelligent multi-route discovery, a fully interactive official metro map, beautiful animations and complete dark-mode support.

Do not stop after inspecting the project. Implement the changes and verify them.