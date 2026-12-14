"""Builds site/tap.html, the matching games in the Skills Gym: Luke's Quantity Tap (prefixes, quantities and units,
circuit symbols), the S3 version of Prefix Tap. Copied from its own repo, so later changes are picked up on the next build."""
from pathlib import Path

SRC = Path(__file__).resolve().parents[2] / "QuantityTap/index.html"
SITE = Path(__file__).resolve().parent.parent / "site"

BACK = '<p style="max-width:900px;margin:0 auto;padding:10px 16px 0"><a href="index.html#/gym" style="color:inherit">← Skills Gym</a></p>'


def build():
    page = SRC.read_text()

    def swap(text, old, new):
        if old not in text:
            raise RuntimeError(f"Quantity Tap has changed: {old!r} not found")
        return text.replace(old, new)

    page = swap(page, "<body>", "<body>\n" + BACK)
    # the Skills Gym links straight to one game: tap.html?pack=prefixes
    page = swap(page, "let packId = store.get('pack', 'quantities');",
                "let packId = new URLSearchParams(location.search).get('pack') || store.get('pack', 'quantities');")
    # the N5 components are there to switch on, but not part of an S3 game by default
    page = swap(page, "{ id: 'n5', name: 'Diodes, capacitors, transistors', note: 'N5', on: true }",
                "{ id: 'n5', name: 'Diodes, capacitors, transistors', note: 'N5' }")
    page = swap(page, "The N5 electrical components", "Electrical components")
    # every revision site shares one web address, so keep the saved scores apart
    page = page.replace("'quantitytap:'", "'s3phys-tap:'")
    (SITE / "tap.html").write_text(page)
