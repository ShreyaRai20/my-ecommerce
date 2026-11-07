// lib/clerk-appearance.ts
export const clerkAppearance = {
  cssLayerName: "clerk", // lets Tailwind utilities override Clerk's styles
  layout: {
    unsafe_disableDevelopmentModeWarnings: true,
    socialButtonsVariant: "blockButton",
  },
  variables: {
    // Reads your shadcn tokens, so light/dark follow your .dark class
    colorPrimary: "var(--primary)",
    colorPrimaryForeground: "var(--primary-foreground)",
    colorBackground: "var(--card)",
    colorForeground: "var(--foreground)",
    colorMutedForeground: "var(--muted-foreground)",
    colorInput: "var(--background)",
    colorInputForeground: "var(--foreground)",
    colorNeutral: "var(--foreground)",
    colorDanger: "var(--destructive)",
    borderRadius: "0.75rem",
    fontFamily: "var(--font-sans)",
  },
  elements: {
    rootBox: "w-full",
    cardBox: "w-full max-w-md shadow-none border border-border rounded-2xl bg-card",
    card: "bg-transparent shadow-none",
    headerTitle: "font-heading text-2xl font-bold",
    headerSubtitle: "text-muted-foreground",
    socialButtonsBlockButton: "border-border bg-background hover:bg-accent",
    dividerLine: "bg-border",
    formFieldInput: "border-border bg-background focus:ring-primary",
    formButtonPrimary: "bg-primary text-primary-foreground hover:bg-primary/90 shadow-none",
    footerActionLink: "text-primary hover:text-primary/80",
  },
};