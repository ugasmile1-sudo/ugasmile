(() => {
  "use strict";

  const config = window.SMILE_CONFIG;
  const byId = (id) => document.getElementById(id);
  const svgNamespace = "http://www.w3.org/2000/svg";

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function icon(name) {
    const svg = document.createElementNS(svgNamespace, "svg");
    const use = document.createElementNS(svgNamespace, "use");
    svg.setAttribute("class", "icon");
    svg.setAttribute("aria-hidden", "true");
    use.setAttribute("href", `#icon-${name}`);
    svg.append(use);
    return svg;
  }

  function externalUrl(value) {
    if (!value) return null;
    try {
      const url = new URL(value);
      return url.protocol === "https:" ? url.href : null;
    } catch {
      return null;
    }
  }

  function link(label, href, className, arrow = false) {
    const anchor = element("a", className, label);
    anchor.href = href;
    if (arrow) anchor.append(icon("arrow-up"));
    return anchor;
  }

  const statusNote = (message) => element("p", "status-note", message);
  const dateFormat = new Intl.DateTimeFormat("en-US", {
    timeZone: config.club.timeZone,
    month: "short", day: "numeric", year: "numeric",
    hour: "numeric", minute: "2-digit", timeZoneName: "short",
  });

  function formatDate(value) {
    if (!value) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : dateFormat.format(date);
  }

  function applyBrandAndCopy() {
    document.title = `${config.club.name} | Student wellness & service`;
    Object.entries(config.colors).forEach(([name, value]) => {
      document.documentElement.style.setProperty(`--${name}`, value);
    });
    document.querySelector('meta[name="theme-color"]').content = config.colors.paper;
    document.querySelectorAll("[data-copy]").forEach((node) => {
      const value = node.dataset.copy.split(".").reduce((source, key) => source?.[key], config);
      if (typeof value === "string") node.textContent = value;
    });

    const wordmark = document.querySelector(".hero-wordmark");
    const nameScale = Math.min(1, 9 / config.club.name.length);
    wordmark.style.setProperty("--wordmark-size", `${14.2 * nameScale}cqw`);

    // Preserve the smile fallback if the configured logo cannot be loaded.
    if (config.club.logo) {
      document.querySelectorAll("[data-logo]").forEach((mark) => {
        const image = element("img");
        image.alt = "";
        image.addEventListener("load", () => mark.replaceChildren(image), { once: true });
        image.src = config.club.logo;
      });
    }
  }

  function renderPillars() {
    const grid = byId("pillar-cards");
    config.pillars.forEach((pillar) => {
      const card = element("details", "pillar-card");
      card.dataset.tone = pillar.tone;
      const summary = element("summary");
      const top = element("span", "pillar-top");
      const letter = element("span", "pillar-letter", pillar.letter);
      letter.setAttribute("aria-hidden", "true");
      top.append(letter, icon(pillar.icon));
      const info = element("span", "pillar-info");
      info.append(element("span", "pillar-title", pillar.title), element("span", "pillar-summary", pillar.summary));
      const toggle = element("span", "pillar-toggle");
      toggle.append(icon("plus"));
      summary.append(top, info, toggle);
      const body = element("div", "pillar-extra");
      body.append(element("p", "", pillar.activities), element("p", "", pillar.prompt));
      card.append(summary, body);
      grid.append(card);
    });
  }

  function renderMembership() {
    const { membership, urls } = config;
    const description = byId("membership-description");
    const journalAvailable = membership.journal.status === "confirmed";
    if (membership.status === "confirmed") {
      const cost = typeof membership.duesUsd === "number"
        ? new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(membership.duesUsd)
        : null;
      const sentences = [cost ? `Semester membership is ${cost.replace(/\.00$/, "")} and supports club activities and community service.` : "Membership supports club activities and community service."];
      if (journalAvailable) sentences.push("Membership includes a gratitude journal.");
      if (membership.freeMeetings > 0) sentences.push(`You can try ${membership.freeMeetings} meetings for free.`);
      if (membership.confidentialWaivers) sentences.push("Confidential dues waivers offer the same member benefits.");
      description.textContent = sentences.join(" ");
    } else {
      description.textContent = membership.proposedDescription;
    }
    if (journalAvailable) {
      document.querySelector('[data-copy="membership.journalDescription"]').textContent = membership.confirmedJournalDescription;
    }

    const paymentUrl = externalUrl(urls.duesPayment);
    if (membership.status === "confirmed" && membership.paymentStatus === "open" && paymentUrl) {
      document.querySelector("#membership .actions").append(link("Pay membership dues", paymentUrl, "button button-lime", true));
    }
  }

  function renderProgressExample(pilot) {
    const example = byId("check-in-example");
    const completed = new Set(pilot.exampleWeeks.filter((week) => week >= 1 && week <= pilot.totalWeeks));
    const heading = element("div", "progress-heading");
    heading.append(element("h3", "section-label", "Example progress"), element("p", "progress-count", `${completed.size} of ${pilot.totalWeeks}`));
    const weeks = element("ol", "weeks-grid");
    weeks.style.setProperty("--week-count", pilot.totalWeeks);
    for (let week = 1; week <= pilot.totalWeeks; week += 1) {
      const done = completed.has(week);
      const cell = element("li", done ? "week-cell week-done" : "week-cell");
      const mark = element("span", "week-mark");
      const number = element("span", "", `W${week}`);
      mark.setAttribute("aria-hidden", "true");
      number.setAttribute("aria-hidden", "true");
      if (done) mark.append(icon("check"));
      cell.append(mark, number, element("span", "visually-hidden", `Week ${week} ${done ? "completed" : "skipped"}`));
      weeks.append(cell);
    }
    const scoreKey = element("dl", "score-key");
    const daily = element("div");
    daily.append(element("dt", "", "Daily habit score"), element("dd", "", `0–${pilot.dailyScoreMax} across the five pillars`));
    const weekly = element("div");
    weekly.append(element("dt", "", "Weekly participation"), element("dd", "", `${pilot.pointsPerWeek} point per completed week`));
    scoreKey.append(daily, weekly);
    example.append(heading, weeks, scoreKey);
  }

  function disclosure(title, content) {
    const details = element("details", "disclosure");
    const summary = element("summary", "", title);
    summary.append(icon("plus"));
    const body = element("div", "disclosure-body");
    body.append(...content.map((item) => typeof item === "string" ? element("p", "", item) : item));
    details.append(summary, body);
    return details;
  }

  function renderCheckIn() {
    const pilot = config.checkIn;
    const action = byId("check-in-action");
    const form = externalUrl(config.urls.checkInForm);
    if (pilot.status === "open" && form) {
      action.append(link("Open the weekly check-in", form, "button button-dark", true));
      document.querySelector('[data-copy="checkIn.description"]').textContent = pilot.openDescription;
    } else {
      action.append(statusNote("Weekly check-in opens soon"));
    }
    action.append(link("See how to get involved", "#get-involved", "text-link", true));
    renderProgressExample(pilot);

    const percent = Math.round(pilot.lateJoinFraction * 100);
    const lateExampleWeeks = 4;
    const lateExampleTarget = Math.ceil(lateExampleWeeks * pilot.lateJoinFraction);
    const reward = pilot.reward.status === "confirmed" && pilot.reward.name
      ? `The participation thank-you is ${pilot.reward.name}.`
      : "The proposed thank-you is a small journal accessory or SMILE item. Reward details are being finalized.";
    const rules = byId("check-in-rules");
    rules.append(
      disclosure("What counts as a weekly point?", [
        `The optional daily SMILE score awards one habit point for each pillar, for a total of 0–${pilot.dailyScoreMax}. Use the adult habit prompts in a way that fits your needs.`,
        `One completed reflection earns ${pilot.pointsPerWeek} participation point per eligible pilot week. A score of 0/${pilot.dailyScoreMax}, a score of ${pilot.dailyScoreMax}/${pilot.dailyScoreMax}, and keeping your score in your journal all earn equal credit.`,
      ]),
      disclosure("How many weeks count toward a reward?", [
        `The proposed target is ${pilot.requiredWeeks} of ${pilot.totalWeeks} eligible weeks, in any order. You have ${pilot.graceDays} days after each normal deadline to submit. If you skip a week, you keep the points you’ve earned.`,
        `If you join late, the target is ${percent}% of your remaining eligible weeks, rounded up. For example, ${lateExampleWeeks} remaining weeks means a target of ${lateExampleTarget}. If no eligible weeks remain, you can take part in the next pilot.`,
        reward,
        "Membership benefits, journals, and service access are independent of your points.",
      ]),
      disclosure("What do I share, and who can see it?", [
        `The form asks for a member identifier, pilot week, a typical daily score from 0 to ${pilot.dailyScoreMax} or “I’m keeping my score in my journal,” and one brief sentence.`,
        `“${pilot.prompt}”`,
        `Example reflection: “${pilot.exampleReflection}”`,
        "Reflections stay private. The Programs Lead can see responses. The Secretary’s tracker contains only the member identifier, pilot week, completion status, and total participation points.",
      ]),
    );

    if (pilot.status !== "proposed") {
      const dates = element("ul", "pilot-dates");
      pilot.periods.forEach(({ week, startsAt, deadline }) => {
        const start = formatDate(startsAt);
        const due = formatDate(deadline);
        if (start && due) dates.append(element("li", "", `Week ${week} opens ${start}. Reflection due ${due}.`));
      });
      if (dates.children.length) rules.append(disclosure("Pilot dates and deadlines", [dates]));
    }
  }

  function renderEvent(event) {
    const card = element("article", "event-card");
    card.dataset.category = event.category;
    const meta = element("div", "event-meta");
    const eventIcon = element("span", "mini-icon");
    eventIcon.append(icon(event.icon));
    const category = element("span", "event-category");
    category.append(eventIcon, event.category === "service" ? "Service" : "Wellness");
    const date = formatDate(event.startsAt);
    const scheduled = ["confirmed", "open", "closed"].includes(event.status) && date && event.location;
    const signup = externalUrl(event.signupUrl);
    const registrationOpen = scheduled && event.status === "open" && Number.isInteger(event.capacity) && event.capacity > 0 && signup;
    const label = registrationOpen ? "Registration open" : scheduled ? "Confirmed event" : "Planned activity";
    meta.append(category, element("span", "event-status", label));

    const details = element("div", "event-date");
    const dateLine = element("p", "date-line");
    dateLine.append(icon("calendar"));
    if (scheduled) {
      const time = element("time", "", date);
      time.dateTime = event.startsAt;
      dateLine.append(time);
      details.append(dateLine, element("p", "", event.location));
      if (registrationOpen) details.append(link("Register for event", signup, "text-link", true));
      if (event.status === "closed") details.append(element("p", "", "Registration closed"));
    } else {
      dateLine.append("Dates to be announced");
      details.append(dateLine);
    }
    card.append(meta, element("h3", "", event.title), element("p", "", event.description), details);
    return card;
  }

  function renderEvents() {
    const grid = byId("event-cards");
    const cards = config.events.map(renderEvent);
    grid.append(...cards);
    const filters = byId("event-filters");
    const buttons = [...filters.querySelectorAll("button")];

    if (!cards.length) grid.append(statusNote("Events coming soon"));
    if (new Set(config.events.map(({ category }) => category)).size > 1) filters.hidden = false;
    filters.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-filter]");
      if (!button) return;
      const category = button.dataset.filter;
      buttons.forEach((candidate) => candidate.setAttribute("aria-pressed", candidate === button));
      cards.forEach((card) => { card.hidden = category !== "all" && card.dataset.category !== category; });
      const visible = cards.filter((card) => !card.hidden).length;
      byId("event-results").textContent = `${visible} ${visible === 1 ? "event" : "events"} shown`;
    });

    const guests = byId("guest-updates");
    const speakers = config.speakers.filter((speaker) => speaker.status === "confirmed" && speaker.name);
    if (speakers.length) {
      const list = element("ul", "confirmed-list");
      speakers.forEach(({ name, topic }) => list.append(element("li", "", topic ? `${name} — ${topic}` : name)));
      guests.append(list);
    } else {
      guests.append(statusNote("Guest announcements coming soon"));
    }
  }

  function infoCard(item, className) {
    const card = element("article", className);
    const badge = element("span", "mini-icon");
    badge.append(icon(item.icon));
    card.append(badge, element("h3", "", item.title));
    if (item.description) card.append(element("p", "", item.description));
    return card;
  }

  function renderServiceAndTeam() {
    const { littleSmiles, team } = config;
    const partners = littleSmiles.partners.filter((partner) => partner.status === "confirmed" && partner.name);
    const updates = byId("partner-updates");
    if (littleSmiles.partnershipStatus === "confirmed" && partners.length) {
      const list = element("ul", "confirmed-list");
      partners.forEach((partner) => {
        const item = element("li");
        const url = externalUrl(partner.url);
        item.append(url ? link(partner.name, url) : partner.name);
        list.append(item);
      });
      updates.append(element("p", "status-note", "Community partners"), list);
    } else {
      updates.append(statusNote("Community partnerships are being developed"));
    }
    byId("service-projects").append(...littleSmiles.projects.map((project) => infoCard(project, "project-card")));

    const openings = team.roles
      .filter((role) => role.status === "open")
      .reduce((total, role) => total + (role.openings ?? 1), 0);
    const teamStatus = byId("team-status");
    if (openings) {
      teamStatus.textContent = `${openings} ${openings === 1 ? "position is" : "positions are"} open.`;
      const application = externalUrl(config.urls.application);
      if (application) teamStatus.append(" ", link("Apply for an open role", application, "text-link", true));
    } else {
      teamStatus.textContent = team.status === "confirmed"
        ? "Our executive team supports the club, its members, and our service in Athens."
        : "Founding team being assembled.";
    }
    const roleCards = team.roles.map((role) => {
      const card = infoCard(role, "team-card");
      if (role.status === "confirmed" && role.name) {
        card.querySelector("h3").after(element("p", "officer-name", role.name));
        if (role.bio) card.append(element("p", "", role.bio));
      } else if (role.status === "open") {
        card.querySelector("h3").after(statusNote(role.openings > 1 ? `${role.openings} openings` : "Open"));
      }
      return card;
    });
    byId("team-cards").append(...roleCards);
  }

  function renderInvolvementAndFooter() {
    const { involvement, urls, club } = config;
    const interest = byId("interest-action");
    const interestForm = externalUrl(urls.interestForm);
    if (involvement.signupStatus === "open" && interestForm) {
      byId("hero-join").href = interestForm;
      interest.append(link("Open the interest form", interestForm, "button button-dark", true));
    } else {
      interest.append(statusNote(config.contactEmail
        ? `Email ${config.contactEmail} to get involved`
        : "Signup details coming soon"));
    }
    interest.append(link("See planned events", "#events", "button button-outline", true));

    const communityLinks = byId("community-links");
    const validEmail = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(config.contactEmail ?? "");
    const destinations = [
      ["Email the club", validEmail ? `mailto:${config.contactEmail}` : null, "Email signup questions to ugasmile1@gmail.com"],
      ["Executive board application", externalUrl(urls.application), "Application link coming soon"],
      ["Instagram", externalUrl(urls.instagram), "Instagram link coming soon"],
      ["GroupMe", externalUrl(urls.groupMe), "GroupMe link coming soon"],
    ];
    destinations.forEach(([label, href, placeholder]) => {
      communityLinks.append(href ? link(label, href, "button button-outline", true) : statusNote(placeholder));
    });

    const support = byId("support-action");
    const donations = externalUrl(urls.donation);
    support.append(involvement.supportStatus === "open" && donations
      ? link(`Support ${club.name}`, donations, "button button-dark", true)
      : statusNote("Support details coming soon"));

    byId("donation-action").append(donations
      ? link("Donate through GoFundMe", donations, "button button-dark", true)
      : statusNote("GoFundMe link coming soon"));

    const contact = byId("contact-links");
    if (/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(config.contactEmail ?? "")) {
      contact.append(link("Email the club", `mailto:${config.contactEmail}`));
    }
    const instagram = externalUrl(urls.instagram);
    if (instagram) contact.append(link("Instagram", instagram));
    contact.hidden = !contact.children.length;

    byId("club-status").textContent = club.registrationStatus === "confirmed" ? club.confirmedStatus : club.draftStatus;
  }

  function renderInspiration() {
    const { framework } = config;
    const sources = byId("inspiration-links");
    const frameworkUrl = externalUrl(framework.url);
    const aboutUrl = externalUrl(framework.aboutUrl);
    if (frameworkUrl) sources.append(link("Explore the SMILE Scale", frameworkUrl, "button button-dark", true));
    if (aboutUrl) sources.append(link("More about Dr. Vater", aboutUrl, "text-link", true));

    const credit = byId("framework-credit");
    credit.append("Wellness framework inspired by ", `${framework.author}’s `, frameworkUrl ? link(framework.name, frameworkUrl) : framework.name, ".");
  }

  function renderDonations() {
    const list = byId("donation-uses");
    config.donations.uses.forEach((use) => list.append(element("li", "", use)));
  }

  function setupMenu() {
    const header = document.querySelector(".site-header");
    const nav = byId("site-nav");
    const toggle = header.querySelector(".menu-toggle");
    const mobile = window.matchMedia("(max-width: 960px)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    toggle.hidden = false;
    header.classList.add("menu-ready");

    function setOpen(open) {
      toggle.setAttribute("aria-expanded", open);
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      nav.classList.toggle("is-open", open);
    }

    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") !== "true";
      setOpen(open);
      if (open && mobile.matches) nav.querySelector("a").focus();
    });
    header.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        setOpen(false);
        toggle.focus();
      }
    });
    nav.addEventListener("click", (event) => {
      const destination = event.target.closest('a[href^="#"]');
      if (!destination || !nav.classList.contains("is-open") || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const section = byId(destination.getAttribute("href").slice(1));
      setOpen(false);
      const heading = section?.querySelector("h2");
      if (heading) {
        event.preventDefault();
        if (location.hash !== destination.hash) history.pushState(null, "", destination.hash);
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
        section.scrollIntoView({
          block: "start",
          behavior: reducedMotion.matches ? "instant" : "smooth",
        });
      }
    });
    header.addEventListener("focusout", (event) => {
      if (event.relatedTarget && !header.contains(event.relatedTarget)) setOpen(false);
    });
    document.addEventListener("pointerdown", (event) => {
      if (!header.contains(event.target)) setOpen(false);
    });
    mobile.addEventListener("change", () => setOpen(false));
  }

  applyBrandAndCopy();
  renderInspiration();
  renderPillars();
  renderMembership();
  renderCheckIn();
  renderEvents();
  renderServiceAndTeam();
  renderDonations();
  renderInvolvementAndFooter();
  setupMenu();
})();
