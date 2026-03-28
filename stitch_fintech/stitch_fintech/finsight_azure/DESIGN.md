# Design System Specification: High-End Financial Intelligence

## 1. Overview & Creative North Star
### The North Star: "The Digital Curator"
This design system moves beyond the utility of a standard banking app and enters the realm of a premium financial consultancy. The "Digital Curator" philosophy treats data not as a commodity, but as a collection of high-value insights. 

To achieve this, the system rejects "template-itis"—the rigid, boxy layouts common in fintech. Instead, we utilize **Intentional Asymmetry** and **Editorial Breathing Room**. By leveraging the sophisticated geometry of Sora and the utilitarian precision of JetBrains Mono, we create a rhythmic layout that feels like a high-end financial journal. The interface should feel "airy" but authoritative, using white space as a structural element rather than a void.

---

## 2. Color Architecture & Surface Philosophy
The palette is rooted in a "Deep Navy" foundation with "Hyper-Teal" energy. However, the sophistication lies in how these colors are layered.

### The "No-Line" Rule
**Strict Mandate:** Traditional 1px solid borders for sectioning are prohibited. 
Boundaries must be defined solely through background shifts. A `surface-container-low` (#F4F7FB) section should sit against a `surface-container-lowest` (#FFFFFF) card to create a natural, organic edge. We define space through tonal transitions, not architectural ink.

### Surface Hierarchy & Nesting
Treat the UI as a series of physical layers—like stacked sheets of fine paper or frosted glass.
- **Base Layer:** `surface` (#F4F7FB) – The primary canvas.
- **Mid Layer:** `surface-container-low` (#EBF1FA) – Subtle grouping for secondary content.
- **Top Layer:** `surface-container-lowest` (#FFFFFF) – The primary card surface for high-priority data.

### The Glass & Gradient Rule
For floating elements (modals, dropdowns, or mobile navigation), use **Glassmorphism**. Apply a semi-transparent version of `#FFFFFF` with a `20px` backdrop-blur. This ensures the UI feels integrated with the "air" of the layout rather than "pasted on." 
*   **Signature Texture:** Use a subtle linear gradient (Top-Left: `#00BFA5` to Bottom-Right: `#009688`) for primary CTAs to provide a "jeweled" depth that flat colors lack.

---

## 3. Typography: The Editorial Scale
We use a three-font system to balance prestige, readability, and technical precision.

| Category | Font Family | Character | Intent |
| :--- | :--- | :--- | :--- |
| **Headings** | **Sora** | Geometric / Bold | Establishes an authoritative, modern tone. |
| **Body** | **Inter** | Humanist / Clear | Optimized for complex financial data legibility. |
| **Data/Scores** | **JetBrains Mono** | Tabular / Technical | Provides a "pro-tool" feel for currency and metrics. |

### Hierarchy Highlights
- **Display-LG (Sora, 3.5rem):** Reserved for hero balances or "Insight" headers.
- **Title-MD (Inter, 1.125rem):** Standard card headers, medium weight.
- **Label-SM (Inter, 0.6875rem):** All-caps with 0.05em tracking for metadata.
- **Metric-XL (JetBrains Mono):** For large financial figures to ensure tabular alignment (no "jumping" numbers).

---

## 4. Elevation & Depth: Tonal Layering
We do not use shadows to create "pop"; we use them to create "presence."

### The Layering Principle
Depth is achieved by stacking. A `#FFFFFF` card (`12px` radius) placed on a `#F4F7FB` background creates a soft, natural lift. If a featured element requires emphasis, apply the **4px Teal Left-Border** to the card, signaling importance through color rather than height.

### Ambient Shadows
When a floating effect is required (e.g., a "Quick Action" fab), use:
- **Shadow:** `0 2px 12px rgba(11, 28, 63, 0.08)`
- **The Philosophy:** The shadow is tinted with the "Deep Navy" (#0B1C3F) at a very low opacity. This mimics natural ambient light in a cool-toned room.

### The "Ghost Border" Fallback
If a border is absolutely required for accessibility (e.g., input fields), use the `outline-variant` (#D8E3F0) at **40% opacity**. 100% opaque borders are too "loud" for this system.

---

## 5. Signature Components

### Buttons (8px Radius)
- **Primary:** Gradient (`#00BFA5` to `#009688`), white text. No shadow on hover, only a subtle `brightness(1.1)` shift.
- **Secondary:** Surface-white with a Ghost Border.
- **Tertiary:** Text-only in Teal, with a 2px underline appearing only on hover.

### Cards & Data Lists
- **Forbid Divider Lines:** Use vertical white space (Token `Spacing-6` / `2rem`) to separate list items.
- **Featured Cards:** Must include the 4px Teal left-border and a subtle background shift to `#EBF1FA`.
- **Lucide Icons:** Used at `20px` for standard items, always in `Neutral-64748B` or `Accent-00BFA5`. Never use multi-color "blob" icons.

### Financial Input Fields
- **Container:** `#FFFFFF` background with a Ghost Border.
- **Focus State:** Border changes to `Primary-Teal`, and a `2px` outer glow in Teal at 10% opacity.
- **Numbers:** Always use JetBrains Mono for input values.

### Insights Chips (6px Radius)
- Small, pill-shaped badges for "AI Insights." 
- Use `surface-container-low` with Teal text for positive trends, and Amber text for warnings.

---

## 6. Do’s and Don’ts

### Do
- **DO** use asymmetry. Place a large Sora heading on the left and a small Inter paragraph offset to the right.
- **DO** use JetBrains Mono for all currency symbols and percentages.
- **DO** maximize "Air." If a layout feels crowded, increase the padding to the next scale in the system (e.g., move from `Spacing-6` to `Spacing-8`).

### Don't
- **DON'T** use dark backgrounds. This system is strictly "High-Light."
- **DON'T** use standard grey shadows. Always tint your shadows with the Deep Navy base.
- **DON'T** use 1px dividers to separate content. Use the background color shifts (Tonal Layering) instead.
- **DON'T** use Serif fonts. We are leaning into the "Precision-Modern" aesthetic.