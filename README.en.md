[日本語](README.md) · English

# Disc Detainer Explorer - Explore how keys and rotating discs operate a disc-detainer lock

![GitHub Repo stars](https://img.shields.io/github/stars/ipusiron/disc-detainer-explorer?style=social)
![GitHub forks](https://img.shields.io/github/forks/ipusiron/disc-detainer-explorer?style=social)
![GitHub last commit](https://img.shields.io/github/last-commit/ipusiron/disc-detainer-explorer)
![GitHub license](https://img.shields.io/github/license/ipusiron/disc-detainer-explorer)
[![GitHub Pages](https://img.shields.io/badge/demo-GitHub%20Pages-blue?logo=github)](https://ipusiron.github.io/disc-detainer-explorer/?lang=en)

**Day134 - Generative AI Security Tools 200**

Insert and turn a key to see how it pushes the discs' central openings and aligns their peripheral gates.
Dragging and animation show how aligned gates allow the sidebar to move inward so the plug can turn.
The same disc shape appears throughout the five tabs, connecting matching and non-matching keys with the action of a separate tool.

## 🌐 Live demo

👉 **[https://ipusiron.github.io/disc-detainer-explorer/?lang=en](https://ipusiron.github.io/disc-detainer-explorer/?lang=en)**

Use the tool directly in your browser.
For local use, open [index.html](index.html) in a browser and select EN.

## 📸 Screenshots

![Side and front views of the matching key](assets/screenshot-key-en.png)

*Insert a key: connect each cut position with one of five discs and observe gate alignment.*

![Tool motion and its contact with a disc](assets/screenshot-tool-en.png)

*Insert a tool: the blue outer assembly applies tension; the orange inner assembly moves a disc.*

## ✨ Features

| Tab | What to do and learn |
|---|---|
| Introduction | Distinguish the central opening, gate and outer projection. Rotate a 3D key to examine its cuts |
| Insert a key | Insert and turn keys A, B and C. Explore when all five gates align and the sidebar can move inward |
| Disc mechanism | Examine position 3 of matching key B. Compare free play with the interval in which the key contacts and pushes the disc |
| Insert a tool | Slide and rotate the inner assembly. Observe its tip pushing the same disc, then connect the parts, section views and role of tension |
| Learn | Read about the mechanism, key combinations, benefits and limitations, other lock types and references |

- Horizontal key dragging, rotation in the front view, and tool sliding and rotation
- Play, pause, resume, sliders and keyboard operation
- A 3D key viewer with front, side and tip views and zoom
- Part highlighting by focusing or selecting a legend item
- Japanese and English, light and dark themes, and reduced-motion support
- Indicators for observed motions and expandable answers for checking explanations

## 📖 How to use

### Explore the conditions for opening

1. In Insert a key, keep matching key B selected.
2. Press Play, or drag the key to the right in the side view.
3. After full insertion, drag around the front view or adjust the Turning action slider.
4. Observe all five gates lining up with the green sidebar at the right.
5. Continue the turning action to see the sidebar retract, followed by plug rotation.

Playback pauses when the gates align.
The same button changes to Turn the plug; press it to continue with sidebar retraction and plug rotation.
During manual operation, insertion alone does not turn the key, and alignment alone does not automatically rotate the plug.
The physical mechanism for returning the sidebar outward is omitted; Reset restores the teaching model.

### Compare a key that differs at one position

Keys A, B and C differ only at cut position 3.
Selecting another key restarts the key scene.
Repeat the motion to see all five gates align with B, while position 3 remains displaced with A or C.

Disc mechanism is a separate scene using matching key B.
Move the section at position 3 to compare the moments before and after the cut face reaches the central opening's edge.
The peripheral gate is distinct from the surface pushed by the key.

### See the tool's two jobs

The blue handles and short sleeve form the outer tensioning assembly.
The orange knob, shaft and T-shaped tip form the inner pick assembly.
Drag vertically on the whole-tool view to slide the inner assembly, or horizontally to rotate it.
You can also rotate the tip in the front view.

The disc turns when the tip reaches and pushes the central opening's edge.
Reverse the motion to see an interval in which the disc stays still until the tip reaches the opposite edge.
This scene shows the action on one disc; it does not reproduce a procedure for manipulating all five discs to open a physical lock.

### Display and keyboard controls

Use EN/JA at the top right to change language and the moon or sun icon to change theme.
Tab moves focus between controls; use the arrow keys on sliders and diagrams as described by their instructions.
The tab list also supports Left, Right, Home and End.
Close Help with its top-right × or Esc.
Input on a diagram or slider, changing tabs, language or theme, and opening Help pause playback.

## 🎯 Use cases

Ways of using this tool in particular

- Explain a mechanism requiring every condition: compare key B with A in a lesson and distinguish 5/5 aligned gates from 4/5. This illustrates AND conditions or interlocks, but does not quantify a lock's resistance to attack.
- Identify free play before contact: learners studying mechanisms or animation can distinguish the first 36° at position 3 of key B from the subsequent disc rotation. It demonstrates that input motion need not immediately become output motion; it does not calculate real tolerances or wear.
- Reconstruct a solid from sections: learners studying drawing or making can compare the round disc with the tool tab's side section. Explain why two gold regions belong to one disc and two blue regions are the walls of one sleeve. The diagrams are not dimensioned manufacturing drawings.
- Explore multiplication of choices: puzzle and lesson designers can select the nine combinations in the three-type, two-disc table. Explain why seven discs give 2,187 combinations, or 729 with one position fixed. These are ideal counts, not the usable key combinations of a product.

The diagrams also support workshops, explanations of household keys and reading the reference books.
Compare with [Pin Tumbler Explorer](https://ipusiron.github.io/pin-tumbler-explorer/?lang=en) to distinguish aligning pin interfaces at the shear line from retracting a sidebar into aligned gates.

## 🔬 Teaching model and limitations

The operating scenes use a fictional set of five code discs.
The semicircular opening and rounded gate draw on one ABLOY Classic-style design, with dimensions, proportions, angles and disc counts chosen for explanation.
The model is not a manufacturing drawing, a set of key-cutting values or a performance rating for a product.

### Reference cases for contact and alignment

The following cases start with full insertion and turn the key 90° in the opening direction.
Gate angles are measured relative to the sidebar position at 0°.

| Key | Key rotation before contact at position 3 | Gate at position 3 after a 90° turn | Aligned gates |
|---|---:|---:|---:|
| A | 18° | +18° | 4/5 |
| B | 36° | 0° | 5/5 |
| C | 54° | −18° | 4/5 |

The model calculates free play before the key reaches an opening edge, followed by contact-driven disc motion.
Sidebar retraction and plug rotation after alignment illustrate a sequence.
Turning action controls that sequence; its value after sidebar movement begins is not a physical key angle.
The shear line is the boundary between plug and housing and exists before the gates align.

### Scope of the tool and tension model

Tension is torque that tries to turn the plug.
The tool scene holds the blue outer assembly fixed and animates the orange inner assembly.
A staged force diagram explains inward force on the sidebar, without calculating force strength, friction or binding order.

The T-shaped tip is a teaching shape for explaining contact with the semicircular opening.
The whole-tool view shows sliding; the front view enlarges the tip's working part to show contact.
Passage through a disc stack, compatibility between commercial tools and particular locks, and the complete physical return mechanism are not reproduced.

## 📚 Reference books and differences in disc appearance

Chapter 10 of IPUSIRON's *ハッカーの学校 鍵開けの教科書* simplifies disc types and component arrangements to explain the mechanism.
The rectangular central openings in its diagrams belong to that simplified model.

This tool draws on patents and disassembly records to show a semicircular central opening and a rounded peripheral gate for a round sidebar.
**Both explain the same principle: the key turns the discs; aligned gates allow the sidebar to retract so the plug can turn.**
The visual difference does not mean that the book's diagram is incorrect.

Real designs also include openings with an additional smaller semicircular clearance and discs with angular gates.
This shape does not represent every disc-detainer lock.

- IPUSIRON, [『ハッカーの学校 鍵開けの教科書』](https://akademeia.info/?page_id=299), Data House: Chapter 10 is the main reference for structure and terminology
- IPUSIRON, [『サイバー忍者入門 忍者・スパイ・軍隊・ハッカーに学ぶ フルスタック・ハッキング』](https://www.shoeisha.co.jp/book/detail/9784798187983), Shoeisha: related reading on locks and physical security, distinct from the direct sources for disc geometry

Both books are in Japanese; their original titles are retained above.

## 🔗 References for geometry and motion

- [US3942346A — Disc cylinder lock](https://patents.google.com/patent/US3942346A/en): ordinary and modified semicircular openings in Figures 3 and 2, with forward and return contact edges
- [US1514318A](https://patents.google.com/patent/US1514318A/en): semicircular shaft and angular key cuts
- [Han Fey, Discs make the difference (2004)](https://toool.nl/images/5/58/Abloy.pdf): operation, disc photographs, angular choices and gate/sidebar variants, pp.3–6
- [Matt Smith, Picking Abloy Classic – Theory and Practise (2016)](https://www.naswek.com/lockfiles/Books%20and%20Manuals/Advanced%20Guides/Abloy/AbloyBreakdown1.2FINAL.pdf): disc tabs and rotation limits, p.6
- [EP0528513A1](https://patents.google.com/patent/EP0528513A1/fr): reference for turning force and the force acting on the sidebar
- [ABLOY mechanism descriptions](https://www.abloy.com/gb/en/product-solutions/mechanisms): the manufacturer's description of rotating-disc mechanism features

Patents are primary design sources, but their drawings also omit details.
Disassembly articles describe the individual locks or designs examined by their authors.
The diagrams and software were created for this tool; they do not reproduce source illustrations or code.
The references do not imply validation of this model by their authors or manufacturers.

## 🔒 Data handling

Interaction and calculation stay in the browser, with no input-submission API, analytics or external runtime libraries.
Opening the page downloads static files from the hosting service; reference links open only when selected.
Language, theme, operating position and observed-motion indicators live in page memory, with no localStorage or cookies.
Reloading restores the initial state.

A meta CSP restricts scripts and styles to the same origin and prohibits connection requests.
The referrer policy is no-referrer.
External links opening in new tabs specify noopener and noreferrer.

## 🧪 Tests

Use Node.js 22 or later, with no package installation:

```sh
npm test
```

Tests cover tip containment and contact, insertion conditions, matching and non-matching reference keys, sidebar retraction conditions, numerical examples in both READMEs, and publication files.
GitHub Actions runs the same tests.
Unit tests do not validate real physical forces or educational outcomes.

To inspect the page over HTTP, run from the project directory:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/` in your browser.
UI checks should cover all five tabs, both languages and themes, dragging, keyboard operation, Help and narrow screens.

## 📁 Directory structure

```text
disc-detainer-explorer/     # Project root
├── index.html              # Entry point, publication metadata and CSP
├── app.js                  # Bilingual pages, tabs, explanations and Help
├── style.css               # Shared layout and theme styles
├── disc-geometry.js        # Disc opening and outer shape
├── motion-model.js         # Key contact, gate alignment and opening sequence
├── learning-motion.js      # Key/disc direct manipulation and playback
├── learning-motion.css     # Key/disc scene styles
├── key-viewer.js           # 3D key drawing and viewing controls
├── key-viewer.css          # 3D viewer styles
├── tool-motion.js          # Tool contact, motion and force diagrams
├── tool-motion.css         # Tool scene styles
├── pattern-motion.js       # Key-combination selection and playback
├── sidebar-diagrams.js     # Sidebar and shear-line diagrams
├── sidebar-legend.js       # Part highlighting from the legend
├── favicon.svg             # Browser icon
├── package.json            # Dependency-free test commands
├── README.md               # Japanese documentation
├── README.en.md            # English documentation
├── LICENSE                 # MIT license
├── CLAUDE.md               # Development specifications and checks
├── .gitignore              # Generated-file exclusions
├── .gitattributes          # Line ending and image settings
├── .nojekyll               # GitHub Pages static serving
├── .github/                # GitHub configuration
│   └── workflows/          # Automated checks
│       └── test.yml        # Node.js tests
├── tests/                  # Node.js built-in tests
│   ├── tool-motion.test.cjs # Tip geometry and contact tests
│   ├── motion.test.cjs      # Key motion and README example tests
│   └── publication.test.cjs # Publication assets and metadata checks
└── assets/                 # Twenty teaching SVGs and screenshots
    ├── *.svg               # Disc, assembly, key and tool illustrations
    ├── screenshot-key-ja.png  # Japanese key scene
    ├── screenshot-tool-ja.png # Japanese tool scene
    ├── screenshot-key-en.png  # English key scene
    └── screenshot-tool-en.png # English tool scene
```

## 💻 Requirements

- A browser supporting JavaScript, SVG, Canvas, Pointer Events and dialog
- Mouse, touch or keyboard input
- Plain HTML, CSS and JavaScript, with no build step; normal use needs neither Node.js nor Python
- Node.js 22 or later for tests

With reduced motion enabled, automatic 3D rotation is disabled and mechanism playback shows its endpoint.
Manual controls remain available.

## 📄 License

Released under the MIT license; see [LICENSE](LICENSE).
The application uses no external runtime libraries.
Source code is available in the [GitHub repository](https://github.com/ipusiron/disc-detainer-explorer).

## 🛠️ About this tool

This tool is part of the Generative AI Security Tools 200 project.
The project creates and publishes security-related tools over 100 days with assistance from generative AI.

Read about the project and its other tools:

🔗 [https://akademeia.info/?page_id=44607](https://akademeia.info/?page_id=44607)

You can mark your progress with this tool on [its card at Hacking Lab Online](https://hackinglab.online/?lang=en#day134).
