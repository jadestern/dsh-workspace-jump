# dsh-workspace-jump

Search recent DSH session folders or optional zoxide history from **Add workspace** in DSH Web. No build step or package dependencies. English, Korean and Simplified Chinese are included.

## Install

1. Optional: install zoxide on the **DSH host**. Check `zoxide query --list` as the account running DSH. Shell integration populates the history.
2. Extract the archive into a permanent directory. In **Plugins → Add plugin**, select the extracted `package` directory containing `package.json`. DSH links this directory, so keep it in place.
3. Refresh DSH Web. Disable the bundle in Plugins to return to the original picker. Do not disable the built-in directory provider.

## Use

When zoxide is unavailable or empty, Workspace Jump lists unique absolute folders from visible DSH sessions, most recently updated first. No extra history is stored. Disable the previous `@local/dsh-zoxide` bundle before using Workspace Jump.

Type space-separated terms, then use ↑/↓ and Enter or click a result. `/absolute/path` and `~/path` work without a history match. Browse opens subfolders; **Open current folder** selects the displayed folder. Escape or a backdrop click cancels. Folder navigation returns focus to search. When a matching main conversation opens, the picker requests composer focus unless you have already interacted elsewhere.

## Compatibility and privacy

- Tested at the host/API level on Linux with DSH Web 0.2.2-rc.5 and zoxide 0.9.9. macOS Homebrew discovery is unit-tested, not device-tested. Windows paths are not supported. UI slots and the Typert gateway may change with DSH releases.
- Host lookup: PATH, then `~/.local/bin`, then Homebrew on macOS. To override, set `DSH_ZOXIDE_PATH` to an absolute executable path in the DSH service environment before starting DSH.
- Only the host owner may request history. The complete list and home directory are sent to that authenticated browser on open. Search runs locally. No analytics, external network requests, shell interpolation or automatic `zoxide add`. Names containing newlines are unsupported. Directory browsing and creation depend on the active DSH backend.
- Local directory distribution only. The package is private to prevent accidental npm publication. No third-party source or personal history is bundled.

## Tests

`npm test` runs portable unit tests with Node 24. `npm run test:integration` additionally needs `DSH_INSTALL_DIR` pointing to a DSH installation containing the sidebar TypeScript source. Test the actual browser separately: browse a folder and type, click outside to dismiss, then reopen and select a workspace to check composer focus.
