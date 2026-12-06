# Disc Detainer Explorer development notes

This is a dependency-free browser teaching model, not a product-specific lock simulator.
Keep the Japanese and English interface, README examples and model expectations consistent.

## Runtime structure

- `index.html` loads classic scripts so the application also works from `file://`.
- `motion-model.js` defines key contact and the five-disc opening sequence.
- `disc-geometry.js` supplies the shared semicircular opening and rounded gate.
- `learning-motion.js`, `tool-motion.js` and `key-viewer.js` implement direct manipulation and playback.
- `app.js` contains the bilingual page content and navigation.
- `sidebar-diagrams.js`, `sidebar-legend.js` and `pattern-motion.js` support explanatory diagrams.

## Model invariants

The five code-disc contact angles for matching key B are `[0,54,36,72,0]` degrees.
Only position 3 changes for A (18 degrees) or C (54 degrees).
After full insertion and a 90-degree opening turn, B aligns all five gates; A leaves position 3 at +18 degrees, C at -18 degrees.
The shear line exists independently of gate alignment.
Alignment permits sidebar retraction; it does not itself rotate the plug during manual input.
The post-alignment action value is a teaching sequence, not a physical key angle.
Reset is a model reset, not a simulated return mechanism.

The tool uses the same disc geometry.
The blue outer assembly represents tensioning; the orange shaft and T-shaped working tip move independently.
Do not claim calculated forces, friction, binding order, passage through the entire disc stack or commercial-tool compatibility.
The numerical key-combination examples are ideal counts, separate from usable product key combinations.

## Documentation and references

Keep the explanation of why the shapes differ from Chapter 10 of IPUSIRON's Japanese lockpicking textbook.
Distinguish source patents, observations of particular locks and teaching simplifications.
Do not copy manuscript text or private local paths into the repository.
Use the user-approved subtitle in the header, README metadata and document title.

## Verification

Run `npm test` with Node.js 22 or later; no dependency installation is required.
For local HTTP checks use `python -m http.server 8000 --bind 127.0.0.1`.
Check both HTTP and `file://`, Japanese and English, light and dark themes, narrow and desktop widths.
Exercise key selection, insertion, rotation, playback, dragging, sliders, keyboard controls, tab restoration and Help close/focus.
Check console errors, CSP violations, broken local assets and horizontal overflow.
Keep calculations and expected results unchanged when correcting display layout.

## Publication

The repository is `ipusiron/disc-detainer-explorer` and the demo uses GitHub Pages.
Keep script and style assets local and the CSP restrictive.
Do not add analytics, external requests, packages or storage without a task requiring them.
Keep screenshots, README examples, metadata and the actual published version aligned.
