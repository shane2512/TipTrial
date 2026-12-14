import Motion from "./motion";

const repo = "https://github.com/shane2512/TipTrial";
const apk = repo + "/releases/download/v0.2.0/TipTrail-v0.2.0.apk";
const features = [
  ["Entry price", "See what your tip was worth on paper."],
  ["Paper peak", "Find the highest candle close since the tip."],
  ["Sell quote", "Check the USDC amount Jupiter quotes now."],
  ["Senders", "Compare median returns after 24 hours."],
];
const steps = [
  [
    "Save the tip.",
    "Paste the Solana token address from your chat. Add a nickname so you remember who sent it.",
  ],
  [
    "Set the time and amount.",
    "Choose when the message arrived and the dollar amount you want to track on paper.",
  ],
  [
    "Check the quote.",
    "Compare the paper peak with a Jupiter sell quote. An actual sale could return a different amount.",
  ],
];

function Header() {
  return (
    <header>
      <a className="mark" href="#top" aria-label="TipTrail home">
        <svg
          viewBox="0 0 36 32"
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
        >
          <path d="M3 5H33M8 13H28M18 13V28" />
        </svg>
      </a>
      <nav aria-label="Quick links">
        <a href={repo + "/issues"} aria-label="Feedback on GitHub">
          <svg viewBox="0 0 24 24">
            <path d="M2 8Q2 3 7 3H17Q22 3 22 8V14Q22 19 17 19H15L12 23L9 19H7Q2 19 2 14Z" />
            <path
              stroke="#e32d00"
              strokeWidth="2"
              strokeDasharray="2 2"
              d="M7 11H17"
            />
          </svg>
        </a>
        <button aria-label="Sound effects" aria-pressed="false" id="sound">
          <svg viewBox="0 0 24 24">
            <path d="M2 8H6L14 3V21L6 16H2Z" />
            <path
              fill="none"
              stroke="white"
              strokeWidth="1.7"
              d="M16 7Q20 12 16 17M19 4Q25 12 19 20"
            />
          </svg>
        </button>
        <a href="https://github.com/shane2512" aria-label="Developer profile">
          <svg viewBox="0 0 24 24">
            <circle cx="12" cy="7" r="5" />
            <ellipse cx="12" cy="18" rx="8" ry="5" />
          </svg>
        </a>
        <details>
          <summary aria-label="Page menu">
            <svg viewBox="0 0 24 24">
              {[5, 19].flatMap((x) =>
                [5, 19].map((y) => (
                  <circle key={x + "-" + y} cx={x} cy={y} r="3" />
                )),
              )}
            </svg>
          </summary>
          <div>
            <a href="#top">TipTrail</a>
            <a href="#features">Features</a>
            <a href="#process">How it works</a>
            <a href={apk}>Download APK</a>
          </div>
        </details>
      </nav>
      <a className="badge" href={repo}>
        <strong>GH.</strong>
        <span>Source</span>
      </a>
    </header>
  );
}

function Wordmark() {
  return (
    <h1 aria-label="TipTrail">
      <svg aria-hidden="true" viewBox="0 0 1214 275">
        {[
          "M0 47H172M86 47V239",
          "M199 37V239",
          "M239 239V47H320C410 47 410 159 320 159H239",
          "M404 47H576M490 47V239",
          "M601 239V47H683C771 47 771 152 683 152H601M682 152L753 234",
          "M777 235L856 47H867L946 235M800 176H923",
          "M979 37V239",
          "M1021 37V229H1214",
        ].map((d) => (
          <g key={d}>
            <path d={d} />
            <path d={d} transform="translate(0 276)" />
          </g>
        ))}
      </svg>
    </h1>
  );
}

export default function Page() {
  return (
    <main id="top">
      <Motion />
      <div className="pointer" aria-hidden="true" />
      <Header />
      <section className="hero">
        <div className="lead">
          <video
            muted
            playsInline
            loop
            preload="none"
            poster="/arc.webp"
            src="/arc.mp4"
            aria-hidden="true"
          />
          <p>
            That Solana tip
            <br />
            from the group chat.
            <br />
            <span>Whatâ€™s it worth now?</span>
          </p>
          <div className="offer">
            Available on
            <div>
              Android <span>/ APK</span>
            </div>
            <div className="actions">
              <a className="cta" href={apk}>
                Download<small>TipTrail â€” v0.2.0</small>
              </a>
              <a className="cta" href="#process">
                How it works
              </a>
            </div>
          </div>
        </div>
        <Wordmark />
      </section>
      <section id="features">
        <article>
          <div className="coins" aria-hidden="true">
            <b>â†—</b>
            <b>â†˜</b>
          </div>
          <h2>
            They said it went 5Ã—.
            <br />
            <span>Could you sell at that price?</span>
          </h2>
          <p>
            TipTrail uses CoinGecko candles to show the paper peak. A Jupiter
            quote tells you what you could get today. Your tips and nicknames
            stay on your phone.
          </p>
          <a href={apk} className="cta">
            Get TipTrail
          </a>
        </article>
        {features.map(([name, desc], i) => (
          <article key={name}>
            <div>
              {name}
              <p>{desc}</p>
              <small>0{i + 1}.</small>
            </div>
            <div className="matrix" aria-hidden="true">
              {Array.from({ length: 11 }, (_, j) => (
                <i
                  key={j}
                  style={{
                    height:
                      (i === 2
                        ? 80
                        : i === 3
                          ? j === 10
                            ? 80
                            : 32
                          : 25 + ((j * (i + 5)) % 48)) + "%",
                    animationDelay: -j * 0.21 + "s",
                  }}
                />
              ))}
            </div>
          </article>
        ))}
      </section>
      <section id="process">
        <div className="stage">
          <canvas aria-hidden="true" />
          <div className="scene">
            <h2>
              A simple process
              <br />
              <span>in three steps.</span>
            </h2>
          </div>
          {steps.map(([title, desc], i) => (
            <div className="scene" key={title}>
              <small>â€¢ &nbsp; Step 0{i + 1}</small>
              <h2>{title}</h2>
              <p>{desc}</p>
            </div>
          ))}
          <div className="scene">
            <h2>
              One tip is a story.{" "}
              <span>Track the next few and see each senderâ€™s </span>
              <em>record.</em>
            </h2>
          </div>
        </div>
      </section>
      <section className="gallery">
        <div className="stage">
          <h2>
            Made for you.
            <br />
            <span>Stored on your phone.</span>
          </h2>
          <div className="panel blue">
            From the chat
            <br />
            to your phone.
          </div>
          <div className="panel screen">
            <img src="/home.png" alt="TipTrail address input" />
          </div>
          <div className="panel forest">The paper peak.</div>
          <div className="panel screen">
            <img src="/result.png" alt="Example BONK result, December 2026" />
            <small>Historical example Â· Data powered by CoinGecko</small>
          </div>
          <div className="panel pink">The sell quote.</div>
          <a className="panel end" id="download" href={apk}>
            <strong>â†“</strong>Download TipTrail<span>Android APK Â· v0.2.0</span>
          </a>
        </div>
      </section>
    </main>
  );
}

