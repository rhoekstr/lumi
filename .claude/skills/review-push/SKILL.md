---
name: review-push
description: Review by agents before a push, one for documents alone, five for anything else. Use before every git push in this project, however small the change.
---

# Review before pushing

1. **Commit everything.** The review covers a commit, so the working folder must be clean.
2. **Find the changes.** Use `git diff @{upstream}...HEAD`. If the branch has never been pushed, compare with `main`. For the first push of all, review the whole project.
3. **Start the reviewers at once,** each in its own agent, and give each one the range and one sentence on what the change is for.
   - Only `.md` files changed: `review-docs`.
   - Anything else: `review-errors`, `review-robustness`, `review-docs`, `review-concise`, `review-visual`.
4. **Check their findings yourself.** Fix every real one. If you decide not to fix something, write down why.
5. **Commit the fixes and review them.** Run every reviewer whose area the fixes touch. Always run `review-visual` again if anything on screen changed. Repeat until nothing real is left.
6. **Record it,** only when every reviewer from step 3 has finished on this commit or on an earlier one whose later changes were reviewed too:
   ```
   d="$(git rev-parse --git-common-dir)/reviewed" && mkdir -p "$d" && touch "$d/$(git rev-parse HEAD)"
   ```
7. **Push,** then tell Robert in a few lines what was found, what was fixed and what was left. Tell the awrylabs session too, as `CLAUDE.md` says.

If a reviewer could not do its job, for example because the pictures failed, the review is not finished. Say so and do not record it.
