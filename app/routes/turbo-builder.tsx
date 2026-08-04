import { useState, useRef, useCallback } from "react";
import { AppSidebar } from "~/components/app-sidebar";
import { useTheme } from "~/lib/theme";

export function meta() {
  return [{ title: "Turbo Builder — NexaChat AI" }];
}

// ─── ELEMENT CATALOG ───────────────────────────────────────────────────────
const ELEMENT_CATEGORIES = [
  {
    name: "BASIC CONTENT",
    elements: [
      { id: "heading",    label: "Heading",     icon: "H1",  desc: "H1–H3 title" },
      { id: "subheading", label: "Subheading",  icon: "H2",  desc: "Section subheading" },
      { id: "paragraph",  label: "Paragraph",   icon: "¶",   desc: "Body text" },
      { id: "richtext",   label: "Rich Text",   icon: "Aa",  desc: "Formatted text" },
      { id: "label",      label: "Label",       icon: "Lb",  desc: "Small label" },
      { id: "quote",      label: "Quote",       icon: "❝",   desc: "Blockquote" },
      { id: "codeblock",  label: "Code Block",  icon: "</>", desc: "Code snippet" },
      { id: "list",       label: "List",        icon: "≡",   desc: "Bullet or numbered" },
    ],
  },
  {
    name: "BUTTONS & LINKS",
    elements: [
      { id: "button",    label: "Button",      icon: "▶",  desc: "CTA button" },
      { id: "outlinebtn",label: "Outline Btn", icon: "○",  desc: "Outlined button" },
      { id: "btngroup",  label: "Btn Group",   icon: "▶▶", desc: "Multiple buttons" },
      { id: "link",      label: "Link",        icon: "🔗", desc: "Hyperlink" },
      { id: "badge",     label: "Badge",       icon: "🏷", desc: "Status badge" },
      { id: "chip",      label: "Chip/Tag",    icon: "🔖", desc: "Tag chip" },
    ],
  },
  {
    name: "MEDIA",
    elements: [
      { id: "image",   label: "Image",   icon: "🖼", desc: "Image with caption" },
      { id: "video",   label: "Video",   icon: "▶", desc: "Video embed" },
      { id: "youtube", label: "YouTube", icon: "▶", desc: "YouTube embed" },
      { id: "icon",    label: "Icon",    icon: "⭐", desc: "Icon element" },
      { id: "avatar",  label: "Avatar",  icon: "👤", desc: "Avatar image" },
      { id: "logo",    label: "Logo",    icon: "◆", desc: "Logo area" },
    ],
  },
  {
    name: "LAYOUT",
    elements: [
      { id: "section",   label: "Section",    icon: "▭", desc: "Full-width section" },
      { id: "container", label: "Container",  icon: "▢", desc: "Centered container" },
      { id: "2cols",     label: "2 Columns",  icon: "⊞", desc: "Two-column layout" },
      { id: "3cols",     label: "3 Columns",  icon: "⊟", desc: "Three-column layout" },
      { id: "4cols",     label: "4 Columns",  icon: "⊠", desc: "Four-column layout" },
      { id: "flexrow",   label: "Flex Row",   icon: "→", desc: "Horizontal flex" },
      { id: "flexcol",   label: "Flex Col",   icon: "↓", desc: "Vertical flex" },
      { id: "cssgrid",   label: "CSS Grid",   icon: "⊞", desc: "CSS grid layout" },
      { id: "divider",   label: "Divider",    icon: "─", desc: "Horizontal rule" },
      { id: "spacer",    label: "Spacer",     icon: "↕", desc: "Empty vertical space" },
    ],
  },
  {
    name: "NAVIGATION",
    elements: [
      { id: "navbar",     label: "Navbar",      icon: "☰", desc: "Top navigation" },
      { id: "stickynav",  label: "Sticky Nav",  icon: "📌", desc: "Fixed navigation" },
      { id: "breadcrumb", label: "Breadcrumb",  icon: "›", desc: "Path breadcrumb" },
      { id: "pagination", label: "Pagination",  icon: "⋯", desc: "Page navigation" },
      { id: "footer",     label: "Footer",      icon: "▬", desc: "Page footer" },
      { id: "sidenav",    label: "Side Nav",    icon: "≡", desc: "Sidebar nav" },
    ],
  },
  {
    name: "PAGE SECTIONS",
    elements: [
      { id: "hero",      label: "Hero",         icon: "🌟", desc: "Hero section" },
      { id: "herosplit", label: "Hero Split",   icon: "◫", desc: "Split hero" },
      { id: "features",  label: "Features",     icon: "✨", desc: "Features grid" },
      { id: "pricing",   label: "Pricing",      icon: "💰", desc: "Pricing table" },
      { id: "ctabanner", label: "CTA Banner",   icon: "📣", desc: "Call-to-action" },
      { id: "team",      label: "Team",         icon: "👥", desc: "Team section" },
      { id: "faq",       label: "FAQ",          icon: "❓", desc: "FAQ accordion" },
      { id: "stats",     label: "Stats",        icon: "📊", desc: "Statistics row" },
    ],
  },
  {
    name: "INTERACTIVE",
    elements: [
      { id: "accordion", label: "Accordion",   icon: "⊕", desc: "Expandable section" },
      { id: "tabs",      label: "Tabs",        icon: "⊞", desc: "Tab interface" },
      { id: "modal",     label: "Modal",       icon: "□", desc: "Dialog modal" },
      { id: "tooltip",   label: "Tooltip",     icon: "💬", desc: "Hover tooltip" },
      { id: "dropdown",  label: "Dropdown",    icon: "⌄", desc: "Select dropdown" },
      { id: "toggle",    label: "Toggle",      icon: "◉", desc: "Toggle switch" },
      { id: "countdown", label: "Countdown",   icon: "⏱", desc: "Timer countdown" },
      { id: "searchbox", label: "Search Box",  icon: "🔍", desc: "Search input" },
    ],
  },
  {
    name: "CARDS",
    elements: [
      { id: "card",        label: "Card",          icon: "▭", desc: "Basic card" },
      { id: "imagecard",   label: "Image Card",    icon: "🖼", desc: "Card with image" },
      { id: "profilecard", label: "Profile Card",  icon: "👤", desc: "User profile card" },
      { id: "productcard", label: "Product Card",  icon: "🛍", desc: "Product display" },
      { id: "testimonial", label: "Testimonial",   icon: "💬", desc: "Review/quote card" },
      { id: "blogcard",    label: "Blog Card",     icon: "📰", desc: "Article preview" },
      { id: "iconcard",    label: "Icon Card",     icon: "⭐", desc: "Icon feature card" },
      { id: "statcard",    label: "Stat Card",     icon: "📈", desc: "Statistics card" },
    ],
  },
  {
    name: "DATA & PROGRESS",
    elements: [
      { id: "progressbar", label: "Progress Bar", icon: "▬", desc: "Progress indicator" },
      { id: "counter",     label: "Counter",      icon: "🔢", desc: "Number counter" },
      { id: "rating",      label: "Rating",       icon: "⭐", desc: "Star rating" },
      { id: "table",       label: "Table",        icon: "⊞", desc: "Data table" },
      { id: "timeline",    label: "Timeline",     icon: "⟶", desc: "Event timeline" },
      { id: "steps",       label: "Steps",        icon: "①", desc: "Step-by-step" },
    ],
  },
  {
    name: "SOCIAL & MEDIA",
    elements: [
      { id: "socialicons", label: "Social Icons",  icon: "🔗", desc: "Social links row" },
      { id: "gallery",     label: "Gallery",       icon: "🖼", desc: "Image gallery" },
      { id: "carousel",    label: "Carousel",      icon: "◁▷", desc: "Image slider" },
      { id: "embedmap",    label: "Embed Map",     icon: "🗺", desc: "Google Maps" },
      { id: "alertbox",    label: "Alert Box",     icon: "⚠", desc: "Alert message" },
      { id: "newsletter",  label: "Newsletter",    icon: "📧", desc: "Email signup" },
    ],
  },
  {
    name: "FORMS",
    elements: [
      { id: "contactform", label: "Contact Form", icon: "📬", desc: "Contact form" },
      { id: "loginform",   label: "Login Form",   icon: "🔑", desc: "Login form" },
      { id: "signupform",  label: "Signup Form",  icon: "📋", desc: "Registration form" },
      { id: "searchform",  label: "Search Form",  icon: "🔍", desc: "Search input" },
      { id: "inputfield",  label: "Input Field",  icon: "▭", desc: "Text input" },
      { id: "checkbox",    label: "Checkbox",     icon: "☑", desc: "Checkbox" },
      { id: "radiogroup",  label: "Radio Group",  icon: "◉", desc: "Radio buttons" },
      { id: "select",      label: "Select",       icon: "⌄", desc: "Dropdown select" },
    ],
  },
  {
    name: "UNIQUE ELEMENTS",
    elements: [
      { id: "typinghero",  label: "Typing Hero",    icon: "⌨", desc: "Animated typing" },
      { id: "imagehero",   label: "Image Hero",     icon: "🖼", desc: "Full-image hero" },

[688 more lines in file. Use offset=151 to continue.]