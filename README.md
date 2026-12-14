# S3 Physics revision site

Built 2026-12-14 on the same engine as the Applications of Maths revision sites. It replaces the Kwantum "Learn" link on the
S3 page of the physics course hub (`Resources/Physics/Course guide site/build.py`, `S3_SITE`). Static site; progress is kept
in the pupil's browser. Live at https://mc-dermott.github.io/s3-physics-revision/ (repo `MC-Dermott/s3-physics-revision`,
branch `gh-pages`).

## Rebuild after changes

    ~/Documents/Projects/Physics/N5physics/.venv/bin/python export_bank.py
    node tests/test_site.js

Then commit to `main` and run `./deploy.sh`.

## Where things live
- `export_bank.py` writes `site/data/bank.js`, `site/img/` and `site/widgets/`. Motion, Forces, Waves and Echoes questions come from
  the app's S3 topics (`APP_TOPICS`); the app is only read, never changed.
- `content/`: questions for Sound and Light, Electricity, Gases and Heat, Space and Skills (not in the app), and all lessons (`lessons.py`).
- `site/sims.js`: canvas simulations. The acceleration, free body, friction, Newton, reflection and heating tools are copies of
  `S3/Simulations/` and app widgets.
- `site/gaps.js`: Gap Buster areas. `site/app.js`, `check.js`, `search.js`: the site itself.

## Worth knowing
- Questions and lessons in `content/` are new writing: check wording and fit with how the course is taught.
- Gases and Heat uses P = F/A, kelvin and E = cmΔT, which are not on the S3 relationships sheet.
- Explain questions are two-part: (a) choose the key principle, (b) write and self-mark. Each needs a rule in `content/principles.py`
  (the export stops if one is missing).
- Skills: scatter graph and gradient questions and `chart()` are in `content/graph_skills.py`; the tap-to-plot grid is `site/plot.js` (same geometry).
- `explain.html` is the Explain Question Trainer built from `Higher/Explain trainer/src` with the S3 questions in `content/explain_s3.py` (no open-ended).
- `content/rays.py` makes the "continue the ray" questions; `site/ray.js` draws and marks them.
- Skills Gym (`#/gym`): matching games in `tap.html` (built from the QuantityTap repo by `content/tap_game.py`) and quick runs of the Skills questions.
