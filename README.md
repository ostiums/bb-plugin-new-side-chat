# New Side Chat

In **Settings → Keyboard**, move **Cycle reasoning effort forward** to a free shortcut such as **Control+Option+T**. BB leaves conflicting plugin defaults unassigned.

Press **Option+T** with a thread open to start a fresh side chat. The command is also available as **New Side Chat** in the BB command palette. Change the shortcut in **Settings → Keyboard**.

The plugin uses BB's bundled Side chat plugin to create the chat and opens it in the current thread's side panel.

## Local development

Run `npm ci`, `npm run typecheck`, and `bb plugin build`. Install from this directory with `bb plugin install .`.
