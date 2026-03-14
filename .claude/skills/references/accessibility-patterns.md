# Accessibility Patterns

WCAG-compliant patterns organized by component type.

## Buttons

### Basic Button
```html
<button type="button">
  Label
</button>
```

### Icon-only Button
```html
<button type="button" aria-label="Close dialog">
  <svg aria-hidden="true">...</svg>
</button>
```

### Loading Button
```html
<button type="button" aria-disabled="true" aria-busy="true">
  <span class="spinner" aria-hidden="true"></span>
  <span class="sr-only">Loading...</span>
  <span aria-hidden="true">Submit</span>
</button>
```

### Toggle Button
```html
<button type="button" aria-pressed="false">
  Mute
</button>
```

## Form Inputs

### Text Input
```html
<div>
  <label for="email">Email address</label>
  <input 
    type="email" 
    id="email" 
    name="email"
    aria-describedby="email-hint"
    autocomplete="email"
  />
  <span id="email-hint">We'll never share your email</span>
</div>
```

### Input with Error
```html
<div>
  <label for="password">Password</label>
  <input 
    type="password" 
    id="password" 
    aria-invalid="true"
    aria-describedby="password-error"
  />
  <span id="password-error" role="alert">
    Password must be at least 8 characters
  </span>
</div>
```

### Checkbox
```html
<label>
  <input type="checkbox" name="terms" />
  <span>I agree to the terms</span>
</label>
```

### Checkbox Group
```html
<fieldset>
  <legend>Notification preferences</legend>
  <label><input type="checkbox" name="notify[]" value="email" /> Email</label>
  <label><input type="checkbox" name="notify[]" value="sms" /> SMS</label>
</fieldset>
```

### Radio Group
```html
<fieldset>
  <legend>Shipping method</legend>
  <label><input type="radio" name="shipping" value="standard" /> Standard</label>
  <label><input type="radio" name="shipping" value="express" /> Express</label>
</fieldset>
```

### Select
```html
<label for="country">Country</label>
<select id="country" name="country">
  <option value="">Select a country</option>
  <option value="us">United States</option>
  <option value="uk">United Kingdom</option>
</select>
```

## Navigation

### Main Navigation
```html
<nav aria-label="Main">
  <ul>
    <li><a href="/" aria-current="page">Home</a></li>
    <li><a href="/about">About</a></li>
    <li><a href="/contact">Contact</a></li>
  </ul>
</nav>
```

### Breadcrumb
```html
<nav aria-label="Breadcrumb">
  <ol>
    <li><a href="/">Home</a></li>
    <li><a href="/products">Products</a></li>
    <li><a href="/products/shoes" aria-current="page">Shoes</a></li>
  </ol>
</nav>
```

### Pagination
```html
<nav aria-label="Pagination">
  <ul>
    <li><a href="?page=1" aria-label="Go to previous page">Previous</a></li>
    <li><a href="?page=1">1</a></li>
    <li><a href="?page=2" aria-current="page">2</a></li>
    <li><a href="?page=3">3</a></li>
    <li><a href="?page=3" aria-label="Go to next page">Next</a></li>
  </ul>
</nav>
```

## Tabs

```html
<div>
  <div role="tablist" aria-label="Account settings">
    <button 
      role="tab" 
      id="tab-1" 
      aria-selected="true" 
      aria-controls="panel-1"
    >
      Profile
    </button>
    <button 
      role="tab" 
      id="tab-2" 
      aria-selected="false" 
      aria-controls="panel-2"
      tabindex="-1"
    >
      Security
    </button>
  </div>
  
  <div role="tabpanel" id="panel-1" aria-labelledby="tab-1">
    Profile content...
  </div>
  <div role="tabpanel" id="panel-2" aria-labelledby="tab-2" hidden>
    Security content...
  </div>
</div>
```

**Keyboard behavior:**
- Tab: Move focus to active tab
- Arrow Left/Right: Switch between tabs
- Home: First tab
- End: Last tab

## Modal Dialog

```html
<div 
  role="dialog" 
  aria-modal="true" 
  aria-labelledby="dialog-title"
  aria-describedby="dialog-desc"
>
  <h2 id="dialog-title">Confirm deletion</h2>
  <p id="dialog-desc">This action cannot be undone.</p>
  
  <button type="button">Cancel</button>
  <button type="button">Delete</button>
</div>
```

**Requirements:**
- Focus moves to dialog on open
- Focus trapped inside dialog
- Escape closes dialog
- Focus returns to trigger on close
- Background content has `aria-hidden="true"` or `inert`

## Alert & Toast

### Inline Alert
```html
<div role="alert">
  <strong>Error:</strong> Your session has expired.
</div>
```

### Toast Notification
```html
<div role="status" aria-live="polite" aria-atomic="true">
  Changes saved successfully.
</div>
```

### Critical Alert (interrupt)
```html
<div role="alert" aria-live="assertive">
  Connection lost. Attempting to reconnect...
</div>
```

## Accordion

```html
<div>
  <h3>
    <button 
      aria-expanded="true" 
      aria-controls="section-1"
      id="accordion-1"
    >
      Section 1
    </button>
  </h3>
  <div id="section-1" role="region" aria-labelledby="accordion-1">
    Section 1 content...
  </div>
  
  <h3>
    <button 
      aria-expanded="false" 
      aria-controls="section-2"
      id="accordion-2"
    >
      Section 2
    </button>
  </h3>
  <div id="section-2" role="region" aria-labelledby="accordion-2" hidden>
    Section 2 content...
  </div>
</div>
```

## Menu / Dropdown

```html
<div>
  <button 
    aria-haspopup="menu" 
    aria-expanded="false"
    aria-controls="menu-1"
  >
    Options
  </button>
  
  <ul role="menu" id="menu-1" hidden>
    <li role="menuitem"><button>Edit</button></li>
    <li role="menuitem"><button>Duplicate</button></li>
    <li role="separator"></li>
    <li role="menuitem"><button>Delete</button></li>
  </ul>
</div>
```

**Keyboard behavior:**
- Enter/Space: Open menu, activate item
- Arrow Down: Next item
- Arrow Up: Previous item
- Escape: Close menu
- Home: First item
- End: Last item

## Tooltip

```html
<button 
  aria-describedby="tooltip-1"
  data-tooltip
>
  <svg aria-hidden="true">...</svg>
  <span class="sr-only">Settings</span>
</button>

<div role="tooltip" id="tooltip-1">
  Open settings panel
</div>
```

**Note:** Tooltips should only contain supplementary text. Essential info must be in visible labels.

## Data Table

```html
<table>
  <caption>Monthly sales by region</caption>
  <thead>
    <tr>
      <th scope="col">Region</th>
      <th scope="col">January</th>
      <th scope="col">February</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">North</th>
      <td>$10,000</td>
      <td>$12,000</td>
    </tr>
    <tr>
      <th scope="row">South</th>
      <td>$8,000</td>
      <td>$9,500</td>
    </tr>
  </tbody>
</table>
```

### Sortable Table Header
```html
<th scope="col" aria-sort="ascending">
  <button>
    Name
    <span aria-hidden="true">↑</span>
  </button>
</th>
```

## Loading States

### Spinner
```html
<div role="status" aria-label="Loading">
  <svg class="spinner" aria-hidden="true">...</svg>
</div>
```

### Progress Bar
```html
<div 
  role="progressbar" 
  aria-valuenow="60" 
  aria-valuemin="0" 
  aria-valuemax="100"
  aria-label="Upload progress"
>
  <div style="width: 60%"></div>
</div>
```

### Skeleton Screen
```html
<div aria-busy="true" aria-label="Loading content">
  <div class="skeleton" aria-hidden="true"></div>
  <div class="skeleton" aria-hidden="true"></div>
</div>
```

## Focus Management

### Skip Link
```html
<a href="#main-content" class="skip-link">
  Skip to main content
</a>

<!-- ... header, nav ... -->

<main id="main-content" tabindex="-1">
  ...
</main>
```

### Focus Trap (JavaScript pseudocode)
```javascript
const focusableElements = dialog.querySelectorAll(
  'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
);
const firstElement = focusableElements[0];
const lastElement = focusableElements[focusableElements.length - 1];

dialog.addEventListener('keydown', (e) => {
  if (e.key === 'Tab') {
    if (e.shiftKey && document.activeElement === firstElement) {
      e.preventDefault();
      lastElement.focus();
    } else if (!e.shiftKey && document.activeElement === lastElement) {
      e.preventDefault();
      firstElement.focus();
    }
  }
});
```

## Color Contrast Requirements

| Element | Minimum Ratio | WCAG Level |
|---------|--------------|------------|
| Normal text | 4.5:1 | AA |
| Large text (18px+ or 14px+ bold) | 3:1 | AA |
| UI components & graphics | 3:1 | AA |
| Normal text | 7:1 | AAA |
| Large text | 4.5:1 | AAA |

## Motion

### Respect prefers-reduced-motion
```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```
