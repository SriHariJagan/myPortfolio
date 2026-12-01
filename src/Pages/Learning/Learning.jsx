import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Binary,
  BookOpen,
  Boxes,
  Check,
  CheckCircle2,
  ChevronDown,
  Cloud,
  Code2,
  Copy,
  Cpu,
  Database,
  GitBranch,
  Globe,
  Lightbulb,
  Lock,
  Menu,
  Monitor,
  Moon,
  Network,
  Search,
  Server,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import { personalData } from "../../data";
import {
  domains,
  getDomain,
  getGroup,
  totalTopicCount,
} from "../../learningSyllabus";
import { getLesson, lessonCount } from "../../learningContent";
import styles from "./learning.module.css";

const DOMAIN_ICONS = {
  code: Code2,
  binary: Binary,
  boxes: Boxes,
  server: Server,
  database: Database,
  network: Network,
  monitor: Monitor,
  cpu: Cpu,
  globe: Globe,
  cloud: Cloud,
};

const STORAGE_KEY = "learning-revised-v2";

const readyInGroup = (group) =>
  group.topics.reduce(
    (sum, topic) => sum + (getLesson(topic.key) ? 1 : 0),
    0
  );

const readyInDomain = (domain) =>
  domain.groups.reduce((sum, group) => sum + readyInGroup(group), 0);

const defaultDomain = getDomain("programming");
const defaultGroup = getGroup(defaultDomain, "javascript");
const defaultTopic =
  defaultGroup.topics.find(
    (topic) => topic.key === "programming/javascript/event-loop"
  ) || defaultGroup.topics[0];

const CodeExample = ({ example }) => {
  const [copied, setCopied] = useState(false);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(example.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // clipboard may be blocked — the code is still selectable
    }
  };

  return (
    <div className={styles.example}>
      <div className={styles.exampleHead}>
        <span className={styles.exampleTitle}>{example.title}</span>
        <span className={styles.exampleLang}>{example.language}</span>
        <button
          type="button"
          className={styles.copyBtn}
          onClick={copyCode}
          aria-label={copied ? "Code copied" : "Copy code"}
        >
          {copied ? <Check size={12} /> : <Copy size={12} />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className={styles.code}>
        <code>{example.code.trim()}</code>
      </pre>
      {example.output && (
        <p className={styles.exampleOutput}>
          <span>Output</span>
          {example.output}
        </p>
      )}
    </div>
  );
};

const FlowDiagram = ({ diagram }) => {
  const [active, setActive] = useState(0);
  const activeNode = diagram.nodes[active] || diagram.nodes[0];

  return (
    <figure className={styles.diagram}>
      <div className={styles.diagramHead}>
        <GitBranch size={13} aria-hidden="true" />
        <span>{diagram.title}</span>
        <em>tap a step</em>
      </div>
      <div className={styles.flow}>
        {diagram.nodes.map((node, i) => (
          <React.Fragment key={node.label}>
            <button
              type="button"
              className={`${styles.flowNode} ${i === active ? styles.flowNodeActive : ""}`}
              onClick={() => setActive(i)}
              aria-pressed={i === active}
            >
              <span className={styles.flowNum} aria-hidden="true">
                {i + 1}
              </span>
              {node.label}
            </button>
            {i < diagram.nodes.length - 1 && (
              <ArrowRight className={styles.flowArrow} size={14} aria-hidden="true" />
            )}
          </React.Fragment>
        ))}
      </div>
      <figcaption className={styles.flowDetail} aria-live="polite">
        <strong>{activeNode.label}</strong>
        <span>{activeNode.detail}</span>
      </figcaption>
    </figure>
  );
};

const Learning = () => {
  const [theme, setTheme] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("theme");
      if (saved) return saved;
    }
    return "dark";
  });
  const [activeDomainId, setActiveDomainId] = useState(defaultDomain.id);
  const [activeGroupId, setActiveGroupId] = useState(defaultGroup.id);
  const [activeTopicKey, setActiveTopicKey] = useState(defaultTopic.key);
  const [query, setQuery] = useState("");
  const [readyOnly, setReadyOnly] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [revised, setRevised] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const saved = raw ? JSON.parse(raw) : [];
      return new Set(Array.isArray(saved) ? saved : []);
    } catch {
      return new Set();
    }
  });

  const railRef = useRef(null);
  const activeItemRef = useRef(null);
  const groupBarRef = useRef(null);
  const activeGroupTabRef = useRef(null);

  const activeDomain = getDomain(activeDomainId);
  const activeGroup = getGroup(activeDomain, activeGroupId);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...revised]));
    } catch {
      // storage may be unavailable in private mode — progress still works for the session
    }
  }, [revised]);

  useEffect(() => {
    window.scrollTo(0, 0);
    const previous = document.title;
    document.title = "Learning — Interview Prep | Sri Hari Jagan";
    return () => {
      document.title = previous;
    };
  }, []);

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [drawerOpen]);

  const topics = activeGroup.topics.map((topic) => {
    const lesson = getLesson(topic.key);
    return {
      ...topic,
      lesson,
      locked: !lesson,
      revised: revised.has(topic.key),
    };
  });

  const search = query.trim().toLowerCase();
  const filteredTopics = topics.filter((topic) => {
    if (readyOnly && topic.locked) return false;
    if (!search) return true;
    return topic.title.toLowerCase().includes(search);
  });

  const activeTopic =
    filteredTopics.find((topic) => topic.key === activeTopicKey) ||
    filteredTopics[0] ||
    null;

  const activeTopicId = activeTopic ? activeTopic.key : null;
  const activeIndex = activeTopic
    ? topics.findIndex((topic) => topic.key === activeTopic.key)
    : -1;
  const previousTopic = activeIndex > 0 ? topics[activeIndex - 1] : null;
  const nextTopic =
    activeIndex >= 0 && activeIndex < topics.length - 1
      ? topics[activeIndex + 1]
      : null;

  useEffect(() => {
    const rail = railRef.current;
    const item = activeItemRef.current;
    if (!rail || !item) return;
    const railRect = rail.getBoundingClientRect();
    const itemRect = item.getBoundingClientRect();
    if (itemRect.top < railRect.top) {
      rail.scrollTop -= railRect.top - itemRect.top + 8;
    } else if (itemRect.bottom > railRect.bottom) {
      rail.scrollTop += itemRect.bottom - railRect.bottom + 8;
    }
  }, [activeTopicId, activeGroupId]);

  useEffect(() => {
    const bar = groupBarRef.current;
    const tab = activeGroupTabRef.current;
    if (!bar || !tab) return;
    const barRect = bar.getBoundingClientRect();
    const tabRect = tab.getBoundingClientRect();
    if (tabRect.left < barRect.left) {
      bar.scrollLeft -= barRect.left - tabRect.left + 8;
    } else if (tabRect.right > barRect.right) {
      bar.scrollLeft += tabRect.right - barRect.right + 24;
    }
  }, [activeGroupId, activeDomainId]);

  const revisedTotal = [...revised].filter((key) => getLesson(key)).length;
  const percent = lessonCount
    ? Math.round((revisedTotal / lessonCount) * 100)
    : 0;

  const domainReady = readyInDomain(activeDomain);
  const groupReady = readyInGroup(activeGroup);
  const domainRevised = activeDomain.groups.reduce(
    (sum, group) =>
      sum + group.topics.filter((topic) => revised.has(topic.key)).length,
    0
  );
  const domainPercent = activeDomain.topicCount
    ? Math.round((domainReady / activeDomain.topicCount) * 100)
    : 0;

  const selectDomain = (domainId) => {
    const domain = getDomain(domainId);
    const group =
      domain.groups.find((candidate) =>
        candidate.topics.some((topic) => getLesson(topic.key))
      ) || domain.groups[0];
    const topic =
      group.topics.find((candidate) => getLesson(candidate.key)) ||
      group.topics[0];

    setActiveDomainId(domain.id);
    setActiveGroupId(group.id);
    setActiveTopicKey(topic ? topic.key : null);
    setQuery("");
    setReadyOnly(false);
    setDrawerOpen(false);
  };

  const selectGroup = (groupId) => {
    const group = getGroup(activeDomain, groupId);
    const topic =
      group.topics.find((candidate) => getLesson(candidate.key)) ||
      group.topics[0];

    setActiveGroupId(group.id);
    setActiveTopicKey(topic ? topic.key : null);
    setQuery("");
    setReadyOnly(false);
    setDrawerOpen(false);
  };

  const selectTopic = (key) => {
    setActiveTopicKey(key);
    setDrawerOpen(false);
  };

  const toggleRevised = (key) => {
    setRevised((previous) => {
      const next = new Set(previous);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const clearFilters = () => {
    setQuery("");
    setReadyOnly(false);
  };

  const toggleTheme = () =>
    setTheme((previous) => (previous === "light" ? "dark" : "light"));

  const ActiveDomainIcon = DOMAIN_ICONS[activeDomain.icon] || BookOpen;

  return (
    <div className={styles.app}>
      {drawerOpen && (
        <button
          type="button"
          className={styles.backdrop}
          aria-label="Close syllabus menu"
          onClick={() => setDrawerOpen(false)}
        />
      )}

      <aside
        className={`${styles.sidebar} ${drawerOpen ? styles.sidebarOpen : ""}`}
        aria-label="Syllabus navigation"
      >
        <div className={styles.sideHead}>
          <a href="/" className={styles.brand}>
            <img
              src={
                theme === "light"
                  ? "/Images/logo/dark.png"
                  : "/Images/logo/light.png"
              }
              alt=""
              width={36}
              height={36}
              className={styles.brandLogo}
            />
            <span className={styles.brandText}>
              <strong>Interview Prep</strong>
              <small>{personalData.shortName}</small>
            </span>
          </a>
          <button
            type="button"
            className={styles.sideClose}
            onClick={() => setDrawerOpen(false)}
            aria-label="Close syllabus menu"
          >
            <X size={18} />
          </button>
        </div>

        <div className={styles.sideScroll}>
          <div className={styles.sideIntro}>
            <p className={styles.sideLabel}>Syllabus</p>
            <p className={styles.sideMeta}>
              {totalTopicCount} topics · {lessonCount} with notes
            </p>
          </div>

          <nav className={styles.domains} aria-label="Syllabus domains">
            {domains.map((domain) => {
              const isActive = domain.id === activeDomain.id;
              const ready = readyInDomain(domain);

              return (
                <div className={styles.domainBlock} key={domain.id}>
                  <button
                    type="button"
                    className={`${styles.domainBtn} ${isActive ? styles.domainActive : ""}`}
                    onClick={() => selectDomain(domain.id)}
                    aria-expanded={isActive}
                  >
                    <span className={styles.domainNum} aria-hidden="true">
                      {domain.number}
                    </span>
                    <span className={styles.domainText}>
                      <strong>{domain.title}</strong>
                      <small>
                        {ready > 0 ? `${ready} ready · ` : ""}
                        {domain.topicCount} topics
                      </small>
                    </span>
                    {ready === 0 && (
                      <Lock
                        size={11}
                        className={styles.domainLock}
                        aria-hidden="true"
                      />
                    )}
                    <ChevronDown
                      size={14}
                      aria-hidden="true"
                      className={`${styles.domainChev} ${isActive ? styles.domainChevOpen : ""}`}
                    />
                  </button>

                  {isActive && (
                    <div className={styles.groupsNav}>
                      {domain.groups.map((group) => {
                        const groupIsActive = group.id === activeGroup.id;
                        const groupHasContent = readyInGroup(group) > 0;
                        return (
                          <button
                            key={group.id}
                            type="button"
                            className={`${styles.groupNavBtn} ${groupIsActive ? styles.groupNavActive : ""}`}
                            onClick={() => selectGroup(group.id)}
                            aria-current={groupIsActive ? "true" : undefined}
                          >
                            {groupHasContent ? (
                              <span
                                className={styles.groupNavDot}
                                aria-hidden="true"
                              />
                            ) : (
                              <Lock
                                size={9}
                                className={styles.groupNavLock}
                                aria-hidden="true"
                              />
                            )}
                            <span className={styles.groupNavLabel}>
                              {group.title}
                            </span>
                            <span className={styles.groupNavCount}>
                              {group.topicCount}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          <div className={styles.sideNote}>
            <BookOpen size={13} aria-hidden="true" />
            <p>
              Locked topics unlock automatically as soon as their lesson is
              added to the content file.
            </p>
          </div>
        </div>

        <div className={styles.sideFoot}>
          <div className={styles.progressMini}>
            <div className={styles.progressTop}>
              <span>Revision</span>
              <strong>{percent}%</strong>
            </div>
            <div className={styles.progressTrack}>
              <span style={{ width: `${percent}%` }} />
            </div>
            <p>
              {revisedTotal} of {lessonCount} ready topics revised
            </p>
          </div>

          <button type="button" className={styles.themeBtn} onClick={toggleTheme}>
            {theme === "light" ? <Moon size={15} /> : <Sun size={15} />}
            {theme === "light" ? "Dark mode" : "Light mode"}
          </button>

          <a href="/" className={styles.backBtn}>
            <ArrowLeft size={15} aria-hidden="true" /> Back to portfolio
          </a>
        </div>
      </aside>

      <main className={styles.content}>
        <div className={styles.mobileBar}>
          <button
            type="button"
            className={styles.menuBtn}
            onClick={() => setDrawerOpen(true)}
            aria-label="Open syllabus menu"
          >
            <Menu size={18} />
          </button>
          <span className={styles.mobileTitle}>Interview Prep</span>
          <span className={styles.mobileLevel}>{activeDomain.number}</span>
        </div>

        <div className={styles.contentInner}>
          <header className={styles.hero}>
            <div className={styles.heroMain}>
              <p className={styles.crumb}>
                Interview prep <span aria-hidden="true">/</span>{" "}
                {activeDomain.title} <span aria-hidden="true">/</span>{" "}
                {activeGroup.title}
              </p>
              <div className={styles.heroTitleRow}>
                <span className={styles.heroIcon} aria-hidden="true">
                  <ActiveDomainIcon size={18} />
                </span>
                <h1 className={styles.title}>{activeDomain.title}</h1>
              </div>
              <p className={styles.roundDesc}>{activeDomain.summary}</p>

              <div className={styles.heroProgress}>
                <div className={styles.heroProgressTop}>
                  <span>Notes coverage</span>
                  <strong>
                    {domainReady} of {activeDomain.topicCount} topics
                  </strong>
                </div>
                <div className={styles.progressTrack}>
                  <span style={{ width: `${domainPercent}%` }} />
                </div>
              </div>
            </div>

            <div className={styles.heroStats}>
              <div className={styles.stat}>
                <strong>{activeDomain.topicCount}</strong>
                <span>topics</span>
              </div>
              <div className={styles.stat}>
                <strong>{domainReady}</strong>
                <span>ready</span>
              </div>
              <div className={styles.stat}>
                <strong>{domainRevised}</strong>
                <span>revised</span>
              </div>
            </div>
          </header>

          <div className={styles.groupBarWrap}>
            <div
              className={styles.groupBar}
              ref={groupBarRef}
              role="tablist"
              aria-label={`${activeDomain.title} groups`}
            >
              {activeDomain.groups.map((group) => {
                const groupIsActive = group.id === activeGroup.id;
                const ready = readyInGroup(group);
                return (
                  <button
                    key={group.id}
                    type="button"
                    role="tab"
                    aria-selected={groupIsActive}
                    ref={groupIsActive ? activeGroupTabRef : undefined}
                    className={`${styles.groupTab} ${groupIsActive ? styles.groupTabActive : ""}`}
                    onClick={() => selectGroup(group.id)}
                  >
                    <span>{group.title}</span>
                    <small>{group.topicCount}</small>
                    {ready > 0 && (
                      <span className={styles.groupTabReady}>{ready} ready</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className={styles.workspace}>
            <aside className={styles.topicRail} aria-labelledby="topics-heading">
              <div className={styles.railHead}>
                <div>
                  <p className={styles.railKicker}>Topics</p>
                  <h2 id="topics-heading" className={styles.railTitle}>
                    {activeGroup.title}
                  </h2>
                </div>
                <span className={styles.railCount}>{groupReady} ready</span>
              </div>

              <div className={styles.railTools}>
                <div className={styles.searchBox}>
                  <Search size={13} aria-hidden="true" />
                  <input
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Find a topic"
                    aria-label="Search topics in this group"
                  />
                  {query && (
                    <button
                      type="button"
                      className={styles.searchClear}
                      onClick={() => setQuery("")}
                      aria-label="Clear search"
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  className={`${styles.readyToggle} ${readyOnly ? styles.readyToggleOn : ""}`}
                  onClick={() => setReadyOnly((value) => !value)}
                  aria-pressed={readyOnly}
                  title="Show only topics with notes"
                >
                  <BookOpen size={12} aria-hidden="true" />
                  Ready
                </button>
              </div>

              <div className={styles.railScroll} ref={railRef}>
                {filteredTopics.length === 0 ? (
                  <p className={styles.railEmpty}>
                    No topics match this filter.
                  </p>
                ) : (
                  filteredTopics.map((topic) => {
                    const isActive = topic.key === activeTopic?.key;
                    return (
                      <button
                        key={topic.key}
                        type="button"
                        ref={isActive ? activeItemRef : undefined}
                        className={`${styles.topicItem} ${isActive ? styles.topicItemActive : ""} ${topic.locked ? styles.topicItemLocked : ""}`}
                        onClick={() => selectTopic(topic.key)}
                        aria-current={isActive ? "true" : undefined}
                        title={topic.title}
                      >
                        <span className={styles.topicNum} aria-hidden="true">
                          {String(topic.index).padStart(2, "0")}
                        </span>
                        <span className={styles.topicLabel}>
                          <strong>{topic.title}</strong>
                          <small>
                            {topic.locked
                              ? "Content coming soon"
                              : topic.revised
                                ? "Revised"
                                : "Notes ready"}
                          </small>
                        </span>
                        {topic.locked ? (
                          <Lock
                            size={11}
                            className={styles.topicLock}
                            aria-hidden="true"
                          />
                        ) : topic.revised ? (
                          <CheckCircle2
                            size={13}
                            className={styles.topicDone}
                            aria-hidden="true"
                          />
                        ) : (
                          <span
                            className={styles.topicDot}
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })
                )}
              </div>

              <div className={styles.railFoot}>
                <span>
                  {groupReady} of {activeGroup.topicCount} ready
                </span>
                <span>
                  {topics.filter((topic) => topic.revised).length} revised
                </span>
              </div>
            </aside>

            <section
              className={styles.lessonPanel}
              aria-labelledby="lesson-heading"
            >
              {!activeTopic ? (
                <div className={styles.emptyPanel}>
                  <Search size={22} aria-hidden="true" />
                  <p>No topics match your filters.</p>
                  <span>Try a shorter search or show every topic.</span>
                  <button type="button" onClick={clearFilters}>
                    Clear filters
                  </button>
                </div>
              ) : activeTopic.locked ? (
                <div className={styles.lockedPanel}>
                  <div className={styles.lockedCard}>
                    <span className={styles.lockedIcon} aria-hidden="true">
                      <Lock size={20} />
                    </span>
                    <p className={styles.lockedKicker}>
                      Locked · content in progress
                    </p>
                    <h2 id="lesson-heading" className={styles.lockedTitle}>
                      {activeTopic.title}
                    </h2>
                    <p className={styles.lockedText}>
                      This topic is part of{" "}
                      <strong>{activeGroup.title}</strong>. Notes, worked
                      examples, diagrams and interview prompts are being
                      prepared for it.
                    </p>
                    <div className={styles.lockedMeta}>
                      <span>
                        Topic {String(activeTopic.index).padStart(2, "0")} of{" "}
                        {activeGroup.topicCount}
                      </span>
                      <span>{groupReady} ready in this group</span>
                    </div>
                    <div className={styles.lockedStrip} aria-hidden="true">
                      <span />
                      <span />
                      <span />
                      <span />
                    </div>
                    <p className={styles.lockedHint}>
                      Unlocks automatically when its lesson is published.
                    </p>
                  </div>
                </div>
              ) : (
                <article className={styles.lesson}>
                  <header className={styles.lessonHead}>
                    <div className={styles.lessonMeta}>
                      <span className={styles.lessonCrumb}>
                        {activeDomain.number} / {activeGroup.title}
                      </span>
                      <span className={styles.lessonBadge}>
                        Topic {String(activeTopic.index).padStart(2, "0")}
                      </span>
                    </div>
                    <h2 id="lesson-heading" className={styles.lessonTitle}>
                      {activeTopic.title}
                    </h2>
                    <div className={styles.lessonPrompt}>
                      <span className={styles.lessonPromptLabel}>
                        <Sparkles size={12} aria-hidden="true" /> Interview
                        prompt
                      </span>
                      <p>{activeTopic.lesson.prompt}</p>
                    </div>
                  </header>

                  <p className={styles.oneLiner}>{activeTopic.lesson.summary}</p>

                  {activeTopic.lesson.analogy && (
                    <div className={styles.analogy}>
                      <Sparkles size={15} aria-hidden="true" />
                      <p>
                        <strong>Remember it like this:</strong>{" "}
                        {activeTopic.lesson.analogy}
                      </p>
                    </div>
                  )}

                  {activeTopic.lesson.diagram && (
                    <FlowDiagram diagram={activeTopic.lesson.diagram} />
                  )}

                  <div className={styles.explain}>
                    <h4>Explanation</h4>
                    {activeTopic.lesson.explanation.map((paragraph, index) => (
                      <p key={index}>{paragraph}</p>
                    ))}
                  </div>

                  {activeTopic.lesson.examples?.length > 0 && (
                    <div className={styles.examples}>
                      <h4>Worked example</h4>
                      {activeTopic.lesson.examples.map((example, index) => (
                        <CodeExample key={index} example={example} />
                      ))}
                    </div>
                  )}

                  {activeTopic.lesson.scenarios?.length > 0 && (
                    <div className={styles.scenarios}>
                      <h4>Where it shows up in real work</h4>
                      <div className={styles.scenarioGrid}>
                        {activeTopic.lesson.scenarios.map((scenario, index) => (
                          <div className={styles.scenario} key={scenario.title}>
                            <span className={styles.scenarioNum} aria-hidden="true">
                              {String(index + 1).padStart(2, "0")}
                            </span>
                            <strong className={styles.scenarioTitle}>
                              {scenario.title}
                            </strong>
                            <p>{scenario.situation}</p>
                            {scenario.takeaway && (
                              <p className={styles.scenarioTakeaway}>
                                <CheckCircle2 size={11} aria-hidden="true" />
                                {scenario.takeaway}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className={styles.keyPoints}>
                    <h4>Key points</h4>
                    <ul>
                      {activeTopic.lesson.keyPoints.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  </div>

                  <div className={styles.tip}>
                    <Lightbulb size={16} aria-hidden="true" />
                    <p>
                      <strong>In the interview:</strong> {activeTopic.lesson.tip}
                    </p>
                  </div>

                  <div className={styles.qFoot}>
                    <span className={styles.qFootNote}>
                      {activeTopic.revised
                        ? "Marked as revised."
                        : "Explain it aloud before you mark it revised."}
                    </span>
                    <button
                      type="button"
                      className={`${styles.revisedBtn} ${activeTopic.revised ? styles.revisedBtnOn : ""}`}
                      onClick={() => toggleRevised(activeTopic.key)}
                      aria-pressed={activeTopic.revised}
                    >
                      {activeTopic.revised ? (
                        <CheckCircle2 size={14} aria-hidden="true" />
                      ) : (
                        <span className={styles.emptyDot} aria-hidden="true" />
                      )}
                      {activeTopic.revised ? "Revised" : "Mark as revised"}
                    </button>
                  </div>
                </article>
              )}

              {activeTopic && (
                <nav className={styles.lessonNav} aria-label="Topic navigation">
                  <button
                    type="button"
                    onClick={() =>
                      previousTopic && selectTopic(previousTopic.key)
                    }
                    disabled={!previousTopic}
                  >
                    <ArrowLeft size={13} aria-hidden="true" />
                    <span>
                      {previousTopic ? previousTopic.title : "Start of group"}
                    </span>
                  </button>
                  <button
                    type="button"
                    className={styles.lessonNavNext}
                    onClick={() => nextTopic && selectTopic(nextTopic.key)}
                    disabled={!nextTopic}
                  >
                    <span>
                      {nextTopic ? nextTopic.title : "End of group"}
                    </span>
                    <ArrowRight size={13} aria-hidden="true" />
                  </button>
                </nav>
              )}
            </section>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Learning;
