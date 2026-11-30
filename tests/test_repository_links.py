"""What the website, the README files and the freeze record point to must exist in the tree (ADR-022, 30 Nov 2026)."""
import glob, hashlib, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REPO = "github.com/BokMartin/cbdc-dataset-v11"
# Living pages that a reader starts from. Audit reports and frozen documents are records: they name files as they were
# on their date, and those paths resolve in the history (archive/README.md), so they are not checked here.
LIVING = ["README.md", "PROJECT_BRIEF.md", "HANDOFF.md", "AGENTS.md", "CLAUDE.md", "archive/README.md", "archive/INDEX.md",
          "data/README.md", "docs/README.md", "scripts/README.md", "pipeline/README.md", "DECISIONS.md", "docs/audits/README.md",
          "docs/provenance/README.md"]


def read(p):
    return open(os.path.join(ROOT, p), encoding="utf-8").read()


def site_sources():
    return [f for f in glob.glob(os.path.join(ROOT, "site", "*.html")) + glob.glob(os.path.join(ROOT, "site", "assets", "*.js"))]


def test_every_website_link_into_the_repository_resolves():
    missing = []
    for f in site_sources():
        for kind, path in re.findall(re.escape(REPO) + r"/(blob|tree)/main/([A-Za-z0-9_./-]+)", open(f, encoding="utf-8").read()):
            if not os.path.exists(os.path.join(ROOT, path.rstrip("/."))):
                missing.append(f"{os.path.relpath(f, ROOT)} -> {path}")
    assert not missing, missing


def test_every_path_named_on_the_replicate_page_exists():
    text = re.sub(r"<[^>]+>", " ", read("site/replicate.html"))
    named = set(re.findall(r"\b((?:scripts|data|docs|pipeline|schema)/[A-Za-z0-9_./-]+\.(?:py|csv|md|json|tsv))\b", text))
    missing = sorted(p for p in named if not os.path.exists(os.path.join(ROOT, p)))
    assert named and not missing, missing


def test_relative_links_of_the_living_pages_resolve():
    missing = []
    for page in LIVING:
        if not os.path.exists(os.path.join(ROOT, page)):
            missing.append(f"{page} is missing"); continue
        base = os.path.dirname(os.path.join(ROOT, page))
        for target in re.findall(r"\]\(([^)#\s]+)(?:#[^)]*)?\)", read(page)):
            if re.match(r"[a-z]+:", target):
                continue
            if not os.path.exists(os.path.normpath(os.path.join(base, target))):
                missing.append(f"{page} -> {target}")
    assert not missing, missing


def test_production_prompts_match_the_freeze_record():
    freeze = read("docs/FREEZE_2026-11-23.md")
    for name in ("talk_L1_relevance", "talk_L2_facets", "extraction_v12.2"):
        path = f"pipeline/prompts/{name}.system.md"
        recorded = re.search(r"`" + re.escape(path) + r"` \| `([0-9a-f]{64})`", freeze).group(1)
        assert hashlib.sha256(open(os.path.join(ROOT, path), "rb").read()).hexdigest() == recorded, path


def test_decision_log_links_every_original_record_at_one_commit():
    """DECISIONS.md replaced the single records on 30 Nov 2026 (ADR-022, amendment). Its last table must link all 22
    originals at one full commit, and archive/README.md must name the same commit."""
    log = read("DECISIONS.md")
    links = re.findall(re.escape(REPO) + r"/blob/([0-9a-f]{40})/DECISIONS/(ADR-(\d{3})[^)\s]*\.md)", log)
    assert sorted(n for _, _, n in links) == [f"{i:03d}" for i in range(1, 23)], sorted(n for _, _, n in links)
    commits = {c for c, _, _ in links}
    assert len(commits) == 1 and commits.pop() in read("archive/README.md")
