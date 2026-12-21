#!/usr/bin/env python3
"""Generate the static pages in public/ from one shared layout.

Run: python3 tools/build.py
Edit page copy below; shared header and colophon live in LAYOUT.
"""
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "public"

ROOMS = [
    ("practice", "01", "Practice"),
    ("well-then", "02", "Well, Then."),
    ("notes", "03", "Field notes"),
    ("about", "04", "About"),
    ("contact", "05", "Contact"),
]

LAYOUT = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="preload" href="/fonts/inter-tight-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/instrument-serif-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/styles.css">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<script defer src="/main.js"></script>
</head>
<body data-room="{room}">
<a class="skip" href="#content">Skip to content</a>
<header class="bar">
  <a class="bar__name" href="/"{home_current}>General Inquiry</a>
  <nav class="bar__nav" aria-label="Rooms">
{nav}
  </nav>
  <p class="bar__status mono"><i aria-hidden="true"></i><span class="hide-s">Seattle <time class="js-clock">—</time> · </span>Accepting inquiries</p>
</header>
<main id="content">
{body}
</main>
<footer class="colophon mono">
  <p>Colophon</p>
  <p>Set in Instrument Serif, Inter Tight and IBM Plex Mono. Every figure is drawn on your device; the site ships no photographs, cookies or trackers. This page weighs <span class="js-weight">very little</span>.</p>
  <p>© <span class="js-year">2026</span> General Inquiry · Seattle</p>
</footer>
</body>
</html>
"""


def nav(current):
    rows = []
    for slug, n, label in ROOMS:
        cur = ' aria-current="page"' if slug == current else ""
        rows.append(f'    <a href="/{slug}"{cur}><span class="mono">{n}</span>{label}</a>')
    return "\n".join(rows)


PAGES = {}

PAGES["index"] = dict(
    title="General Inquiry",
    desc="General Inquiry is an independent research and advisory practice in Seattle, for owners facing consequential decisions.",
    fig="Fig. 0 — Two certainties approaching each other. Move to adjust the light.",
    body="""  <section class="cover" aria-labelledby="cover-title">
    <canvas class="cover__field js-grain" data-fig="hourglass" data-follow aria-hidden="true"></canvas>
    <div class="cover__top">
      <p class="serif cover__line">An independent research and advisory practice. <em>We help owners decide</em> before they sign, hire or invest.</p>
    </div>
    <h1 id="cover-title" class="cover__name">General<br>Inquiry</h1>
    <ol class="cover__index" aria-label="Rooms">
      <li><a href="/practice"><span class="mono">01</span>Practice<span class="cover__hint mono">How a decision gets made</span></a></li>
      <li><a href="/well-then"><span class="mono">02</span>Well, Then.<span class="cover__hint mono">What happens after</span></a></li>
      <li><a href="/notes"><span class="mono">03</span>Field notes<span class="cover__hint mono">Small discrepancies</span></a></li>
      <li><a href="/about"><span class="mono">04</span>About<span class="cover__hint mono">Who asks the questions</span></a></li>
      <li><a href="/contact"><span class="mono">05</span>Contact<span class="cover__hint mono">Bring one decision</span></a></li>
    </ol>
  </section>""",
)

PAGES["practice"] = dict(
    title="Practice — General Inquiry",
    desc="Bring one consequential decision. We investigate it and give you a written recommendation.",
    fig="Fig. 1 — The anatomy of a decision, from the inside out. Select a ring.",
    body="""  <article class="room">
    <header class="room__head">
      <p class="mono room__n">01 / Practice</p>
      <h1 class="serif room__title">We draw the plans <em>before</em> anything gets built.</h1>
    </header>
    <div class="room__grid">
      <div class="room__text">
        <p class="lead">Bring one consequential decision and the date you need to make it.</p>
        <p>An agency to hire, a market to enter, a contract to sign, a name to change. We agree on the question and the alternatives, including doing nothing. Then we test the assumptions that could tip it: reading terms, speaking with customers, checking claims.</p>
        <p>In a few weeks, depending on scope, you get a written recommendation, the tradeoffs and what would change the answer. Sometimes the answer is to walk away.</p>
        <dl class="facts mono">
          <div><dt>Typical length</dt><dd>A few weeks</dd></div>
          <div><dt>Deliverable</dt><dd>A written recommendation</dd></div>
          <div><dt>Most asked about</dt><dd>Agencies, positioning, new markets, channels</dd></div>
          <div><dt>Fees</dt><dd>Discussed directly</dd></div>
        </dl>
      </div>
      <figure class="fig rings js-rings">
        <canvas class="js-grain" data-fig="rings" aria-hidden="true"></canvas>
        <p class="mono fig__cap">Fig. 1 — The anatomy of a decision, from the inside out. Select a layer.</p>
        <ol class="rings__keys" role="list">
          <li><button type="button" data-i="0" aria-pressed="true"><span class="mono">1</span>The question</button></li>
          <li><button type="button" data-i="1" aria-pressed="false"><span class="mono">2</span>The alternatives</button></li>
          <li><button type="button" data-i="2" aria-pressed="false"><span class="mono">3</span>The assumptions</button></li>
          <li><button type="button" data-i="3" aria-pressed="false"><span class="mono">4</span>The evidence</button></li>
          <li><button type="button" data-i="4" aria-pressed="false"><span class="mono">5</span>The recommendation</button></li>
          <li><button type="button" data-i="5" aria-pressed="false"><span class="mono">6</span>What would change it</button></li>
        </ol>
        <figcaption class="rings__say" aria-live="polite">One decision, stated plainly, with a date attached.</figcaption>
      </figure>
    </div>
    <nav class="next" aria-label="Next room"><a href="/well-then"><span class="mono">Next room, 02</span><span class="serif">Well, Then.</span></a></nav>
  </article>""",
)

PAGES["well-then"] = dict(
    title="Well, Then. — General Inquiry",
    desc="Well, Then. is the optional, separately scoped way to put a General Inquiry recommendation into practice.",
    fig="Fig. 2 — The bench, so far. The card turns over.",
    body="""  <article class="room">
    <header class="room__head">
      <p class="mono room__n">02 / Well, Then.</p>
      <h1 class="serif room__title">General Inquiry draws the plans. <em>Well, Then.</em> builds them.</h1>
    </header>
    <div class="room__grid">
      <div class="room__text">
        <p class="lead">A recommendation is only useful if someone carries it out.</p>
        <p>When you want help acting on the answer, Well, Then. brings in operators who have done it before: installing the system, running the deal, hiring the team. It is optional, and scoped separately from the inquiry.</p>
        <p>Think of General Inquiry as the architect and Well, Then. as the general contractor. Same drawings, different trades.</p>
        <ul class="bench js-bench" aria-label="The bench">
        <li class="card"><button type="button" aria-pressed="false">
          <span class="card__face"><span class="mono">Operating partner</span><span class="serif card__name">Brenden Dougherty</span><span class="mono card__turn">Turn over</span></span>
          <span class="card__back"><span class="mono">Specialty</span><span>Operating systems, sales and the deals that use them.</span></span>
        </button></li>
      </ul>
      </div>
      <figure class="fig">
        <canvas class="js-grain" data-fig="pair" aria-hidden="true"></canvas>
        <figcaption class="mono">Fig. 2 — The same circle, drawn and then built.</figcaption>
      </figure>
    </div>
    <nav class="next" aria-label="Next room"><a href="/notes"><span class="mono">Next room, 03</span><span class="serif">Field notes</span></a></nav>
  </article>""",
)

PAGES["notes"] = dict(
    title="Field notes — General Inquiry",
    desc="Small discrepancies that change big decisions. Illustrative examples from General Inquiry.",
    fig="Fig. 3 — Documents, folded. Unfold to compare.",
    body="""  <article class="room">
    <header class="room__head">
      <p class="mono room__n">03 / Field notes</p>
      <h1 class="serif room__title">Small discrepancies <em>change</em> big decisions.</h1>
    </header>
    <div class="room__grid">
      <div class="notes">
      <section class="fnote" aria-labelledby="n1">
        <p class="mono">Note 001 · Agency selection · Illustrative</p>
        <h2 id="n1" class="serif">Who will actually do the work?</h2>
        <p>You liked the agency’s pitch. Before you sign, compare the names in the room with the names in the agreement. A missing creative director can matter more than a difference in fees.</p>
        <div class="paper js-fold" data-open="false">
          <button type="button" class="paper__toggle mono" aria-expanded="false" aria-controls="cmp1">Unfold the contract</button>
          <div class="paper__sheet" id="cmp1">
            <table>
              <thead><tr><th class="mono">Role</th><th class="mono">In the pitch</th><th class="mono">In the contract</th></tr></thead>
              <tbody>
                <tr><td>Creative direction</td><td>A. Park</td><td><s>A. Park</s> <em>To be assigned</em></td></tr>
                <tr><td>Strategy</td><td>S. Lee</td><td>S. Lee</td></tr>
                <tr><td>Design</td><td>J. Ellis</td><td><em>Junior team</em></td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
      <section class="fnote" aria-labelledby="n2">
        <p class="mono">Note 002 · Channels · Illustrative</p>
        <h2 id="n2" class="serif">Whose customer is it?</h2>
        <p>A customer walks into your shop on Saturday. On Monday she orders through a marketplace. On Friday the marketplace sends her a discount to shop across the street. You made the sale. Who got the chance to make the next one?</p>
        <div class="paper js-fold" data-open="false">
          <button type="button" class="paper__toggle mono" aria-expanded="false" aria-controls="cmp2">Unfold the recommendation</button>
          <div class="paper__sheet" id="cmp2">
            <p class="serif paper__rec">Test the marketplace. Drop the exclusivity clause.</p>
            <p>Offer a 90-day nonexclusive trial and keep your own checkout open. If the platform insists on exclusivity, walk away. Reconsider only if it guarantees enough new profit to cover the repeat orders you would lose, in writing.</p>
          </div>
        </div>
      </section>
      <p class="mono fine">Names and details are invented. The questions are real.</p>
      </div>
      <figure class="fig">
        <canvas class="js-grain" data-fig="slip" aria-hidden="true"></canvas>
        <figcaption class="mono">Fig. 3 — A small discrepancy.</figcaption>
      </figure>
    </div>
    <nav class="next" aria-label="Next room"><a href="/about"><span class="mono">Next room, 04</span><span class="serif">About</span></a></nav>
  </article>""",
)

PAGES["about"] = dict(
    title="About — General Inquiry",
    desc="General Inquiry is led by Nico Nezhat in Seattle.",
    fig="Fig. 4 — A sentence that will not sit still.",
    body="""  <article class="room">
    <header class="room__head">
      <p class="mono room__n">04 / About</p>
      <h1 class="serif room__title">Who asks <em>the questions.</em></h1>
    </header>
    <div class="room__grid">
      <div class="room__text">
        <p class="lead">General Inquiry is an independent research and advisory practice led by Nico Nezhat in Seattle.</p>
        <p>Nico co-founded Olla, which helped retailers take online orders under their own brand and keep the relationship with their customers. He also served as interim CEO of Verblio.</p>
        <p>That experience shapes the questions he asks. If you enter a new market on Monday, which of your existing customers gets less attention on Tuesday?</p>
        <p><a class="link" href="/contact">Write to Nico</a></p>
      </div>
      <figure class="fig">
        <canvas class="js-grain" data-fig="orb" aria-hidden="true"></canvas>
        <figcaption class="mono">Fig. 4 — Subject under examination.</figcaption>
      </figure>
    </div>
    <nav class="next" aria-label="Next room"><a href="/contact"><span class="mono">Next room, 05</span><span class="serif">Contact</span></a></nav>
  </article>""",
)

PAGES["contact"] = dict(
    title="Contact — General Inquiry",
    desc="Write to Nico Nezhat at General Inquiry.",
    fig="Fig. 5 — An open line.",
    body="""  <article class="room room--contact">
    <header class="room__head">
      <p class="mono room__n">05 / Contact</p>
      <h1 class="serif room__title">What are you deciding, and <em>when do you need to know?</em></h1>
    </header>
    <div class="room__grid">
      <div class="room__text">
        <p class="lead">A few lines are enough. Nico replies personally to discuss fit, timing and fees.</p>
        <p class="contact">
          <a class="contact__mail js-mail" href="mailto:nico@rouxadvisory.com">nico@rouxadvisory.com</a>
          <button class="mono contact__copy js-copy" type="button">Copy address</button>
          <span class="mono js-copy-status" role="status" aria-live="polite"></span>
        </p>
      </div>
      <figure class="fig">
        <canvas class="js-grain" data-fig="point" aria-hidden="true"></canvas>
        <figcaption class="mono">Fig. 5 — An open line.</figcaption>
      </figure>
    </div>
  </article>""",
)


def main():
    for slug, page in PAGES.items():
        html = LAYOUT.format(
            title=page["title"],
            desc=page["desc"],
            room="cover" if slug == "index" else slug,
            nav=nav(slug),
            home_current=' aria-current="page"' if slug == "index" else "",
            body=page["body"],
            fig=page["fig"],
        )
        (OUT / f"{slug}.html").write_text(html)
        print("wrote", slug)


if __name__ == "__main__":
    main()
