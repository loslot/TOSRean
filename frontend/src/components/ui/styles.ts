/** Shared class names. The colors are defined in app/globals.css for light and dark mode. */
export const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

const button = `inline-flex min-h-10 items-center justify-center gap-2 rounded-md px-4 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${focus}`;

export const primaryButton = `${button} bg-brand text-on-brand enabled:hover:bg-brand-strong [a]:hover:bg-brand-strong`;
export const secondaryButton = `${button} border border-line bg-surface enabled:hover:bg-brand-soft [a]:hover:bg-brand-soft`;
export const dangerButton = `${button} border border-danger text-danger enabled:hover:bg-danger-soft`;
export const input = `w-full rounded-md border border-line bg-surface px-3 py-2 text-base placeholder:text-muted disabled:opacity-60 aria-invalid:border-danger ${focus}`;
/** Fades and slides in when it appears. Off for people who asked their device for less motion. */
export const enter = "transition duration-500 ease-out starting:translate-y-4 starting:opacity-0 motion-reduce:transition-none";
export const card = "rounded-lg border border-line bg-surface p-5";
export const muted = "text-sm text-muted";
export const errorText = "text-sm text-danger";
export const link = `inline-block rounded-sm text-brand underline-offset-4 hover:underline ${focus}`;
export const dialog =
  "m-auto w-[calc(100%-2rem)] rounded-lg border border-line bg-surface p-6 text-foreground shadow-xl backdrop:bg-black/50";
export const code = "max-h-80 overflow-auto rounded-md border border-line bg-background p-3 font-mono text-sm";
export const page = "mx-auto w-full max-w-6xl space-y-6 px-4 py-8";
/** Inside the instructor and admin areas, which have a sidebar. */
export const areaPage = "w-full max-w-5xl space-y-6 px-4 py-8 md:px-8";
export const title = "text-2xl font-bold text-balance";
export const badge = "inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium";
export const tones = {
  neutral: "bg-background text-muted ring-1 ring-inset ring-line",
  brand: "bg-brand-soft text-brand",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
};
