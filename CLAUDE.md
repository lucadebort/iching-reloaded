# I Ching Oracle — Project Rules

## Git Workflow (MANDATORY)

Every change follows this exact flow. No exceptions.

```bash
# 1. Branch from main
git checkout main
git checkout -b <type>/<short-name>

# 2. Work and commit (conventional commits)
git add <specific-files>
git commit -m "<type>: <description>"

# 3. Merge back to main
git checkout main
git merge <type>/<short-name>

# 4. Tag and push
git tag -a v1.0.0-beta.<N> -m "<summary>"
git push origin main --tags

# 5. Cleanup
git branch -d <type>/<short-name>
```

Branch types: `feat/`, `fix/`, `refactor/`, `chore/`
Commit types: `feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `perf`, `ci`

Rules:
- Branches are SHORT-LIVED (days, not weeks)
- Always merge to main, never accumulate on a feature branch
- Tag every merge that could become a build
- Delete branches after merge
- Main must always be buildable
