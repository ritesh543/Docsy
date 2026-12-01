"""Optional local browser smoke test for the bundled workspace."""
import argparse
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import urlparse

from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[1]


def run(browser, asset: str, temp: Path):
    page = browser.new_page(accept_downloads=True, viewport={"width": 1300, "height": 880})
    errors = []
    network = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("request", lambda request: network.append(request.url) if urlparse(request.url).scheme in {"https", "http"} else None)
    page.goto(asset)
    page.get_by_role("heading", name="Workspace").wait_for()
    assert page.get_by_text("Everything documents.").is_visible()

    page.get_by_role("button", name="Open sample").click()
    page.locator('canvas[aria-label="PDF page 1"]').wait_for()
    page.get_by_role("button", name="Next page").click()
    page.locator('canvas[aria-label="PDF page 2"]').wait_for()
    page.get_by_role("button", name="Find text").click()
    page.get_by_role("textbox", name="Search PDF text").fill("Resize an image")
    page.get_by_role("button", name="Find", exact=True).click()
    page.get_by_text("1 of 1 matching pages").wait_for()
    page.get_by_role("button", name="Home", exact=True).click()
    page.get_by_role("heading", name="Continue reading").wait_for()

    for index in range(2):
        with Image.new("RGB", (640, 330), "#ffffff") as image:
            ImageDraw.Draw(image).text((50, 100), f"Document image {index + 1}", fill="#111111")
            image.save(temp / f"page{index + 1}.png")

    page.get_by_role("button", name="Image to PDF").first.click()
    with page.expect_file_chooser() as chooser:
        page.get_by_role("button", name="Choose files").click()
    chooser.value.set_files([str(temp / "page1.png"), str(temp / "page2.png")])
    page.get_by_label("Orientation", exact=True).select_option("landscape")
    page.get_by_label("Add page numbers").check()
    page.get_by_role("button", name="Create PDF", exact=True).click()
    page.get_by_text("Ready to save").wait_for()
    with page.expect_download() as downloaded:
        page.get_by_role("button", name="Save file").click()
    result = PdfReader(downloaded.value.path())
    assert len(result.pages) == 2
    assert result.pages[0].mediabox.width > result.pages[0].mediabox.height
    assert result.pages[1].extract_text() == "2"

    page.get_by_role("button", name="Keep in workspace").click()
    page.get_by_text("Saved to your workspace.").wait_for()
    page.reload()
    page.get_by_text("Scanned images.pdf", exact=True).wait_for()
    page.get_by_role("button", name="Settings and plans").click()
    page.get_by_label("Show local test campaign").check()
    page.get_by_role("button", name="Home", exact=True).click()
    page.get_by_label("Sponsored content").wait_for()
    page.get_by_role("button", name="Open a file").wait_for()
    assert not errors, errors
    assert not network, network

    mobile = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
    mobile.goto(asset)
    mobile.get_by_role("heading", name="Workspace").wait_for()
    assert mobile.evaluate("document.documentElement.scrollWidth") <= 390
    mobile.get_by_role("button", name="Files", exact=True).click()
    mobile.get_by_role("heading", name="Files", exact=True).wait_for()
    print("Browser smoke test passed on desktop and mobile layouts.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--browser", help="Absolute path to a locally installed Chrome or Chromium executable")
    args = parser.parse_args()
    with TemporaryDirectory() as folder, sync_playwright() as p:
        browser = p.chromium.launch(executable_path=args.browser, headless=True)
        try:
            run(browser, (ROOT / "web-build/Docsy.html").as_uri(), Path(folder))
        finally:
            browser.close()
