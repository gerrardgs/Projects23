# Getting out of trouble with Git

Finding lost work and undoing safely. Commands follow the [Git documentation](https://git-scm.com/docs), read on 2026-12-23, and sections 1 and 2 were tried in a throwaway repository.

**Before you repair anything**: stop, run `git status`, and make a safety copy with `git branch backup-before-fix`. Copy uncommitted files elsewhere. Committed work is hard to lose. Uncommitted work is easy to lose.

An agent must not run a command from the "destroys" rows without the owner's explicit approval ([09-clean-execution](../../../rules/09-clean-execution.md)).

## 1. I lost something

| Situation | Do this |
| :--- | :--- |
| Commit gone after a reset, rebase or amend | `git reflog`, find the entry, then `git branch rescued <hash>` |
| Deleted a branch | The same: its last commit is in the reflog of `HEAD` if you had it checked out |
| Dropped a stash, or no reflog | `git fsck --no-reflogs --lost-found` lists commits that nothing points to; look with `git show <hash>` |
| Deleted or broke a file that was committed | `git restore --source=<commit> -- <path>` |
| Staged once, then overwritten, never committed | `git fsck --lost-found` may still have the content as a blob |
| Never staged and never committed | Git cannot help. Try the editor's local history or a system backup |

The [reflog](https://git-scm.com/docs/git-reflog) is local. By default its entries last 90 days, or 30 days once they cannot be reached from the branch.

## 2. I want to undo

| Undo | Command | Effect |
| :--- | :--- | :--- |
| Last commit, keep the changes staged | `git reset --soft HEAD~1` | Rewrites local history |
| Staging of a file | `git restore --staged <path>` | Safe |
| A commit that others already have | `git revert <hash>` | Safe: adds an opposite commit |
| A merge that others already have | `git revert -m 1 <merge>` | Merging that branch again will **not** bring the changes back; revert the revert first |
| A merge or rebase in progress | `git merge --abort`, `git rebase --abort` | Returns to the start |
| Edits in a file | `git restore <path>` | **Destroys** uncommitted edits |
| Everything since the last commit | `git reset --hard` | **Destroys** uncommitted edits |
| Untracked files | `git clean -n` first, to list them; then `git clean -f` | **Destroys** files Git never had |

Shared history: revert. Private history: rewrite if you like. If you must push a rewritten branch of your own, use `git push --force-with-lease`, which refuses when the remote is not where you last saw it. It protects less if a tool fetches in the background.

## 3. Conflicts

1. See both sides and their reasons: `git log --merge -p -- <path>`.
2. Write the result that keeps **both intentions**. Taking one side whole usually drops someone's fix.
3. Search for leftover markers, run the tests, and only then continue.
4. If it keeps growing, abort, bring the branches closer in smaller steps, and try again.

## 4. Which commit broke it?

```sh
git bisect start <bad> <good>
git bisect run npm test      # exit 0 is good, 125 skips, other codes from 1 to 127 are bad
git bisect reset
```

## 5. I committed a secret

[Revoke or rotate it first](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository). Deleting it in a new commit leaves it in history, and rewriting history does not reach clones and forks. The full procedure is in [secret-scanning](../../secret-scanning/SKILL.md).
