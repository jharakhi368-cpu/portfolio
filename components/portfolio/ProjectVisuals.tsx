'use client';

import { useState, type CSSProperties } from 'react';

/** Interactive points on the queue plate. Positions are % of the plate. */
export const REELAY_HOTSPOTS = [
  {
    id: 'tabs',
    no: '01',
    label: 'Queue tabs',
    x: 33.8,
    y: 16.5,
    text: 'Queue, Posted, Calendar and Instagram hold the schedule and the record.',
  },
  {
    id: 'rows',
    no: '02',
    label: 'Queue rows',
    x: 47,
    y: 37,
    text: 'Each row shows the publishing time, caption, duration, auto-post state and countdown, with Post, Unschedule and Edit controls.',
  },
  {
    id: 'scheduler',
    no: '03',
    label: 'Scheduler light',
    x: 76,
    y: 8.8,
    text: 'The scheduler runs on the server and checks publishing times every 15 seconds.',
  },
] as const;

type HotspotId = (typeof REELAY_HOTSPOTS)[number]['id'];

const QUEUE_ROWS = [
  {
    time: '21:21',
    day: 'Sat 5 Dec',
    caption: 'Official ratings with @PSL App #vmogsu #vitaly #beauty #fyp',
    meta: '0:12 · auto-post · T-06:59:37',
  },
  {
    time: '22:27',
    day: 'Sat 5 Dec',
    caption: 'Code HUMBLE for 33% off @PSL App #vmogsu #vitaly #beauty #fyp',
    meta: '0:12 · auto-post · T-08:05:37',
  },
  {
    time: '20:34',
    day: 'Sun 6 Dec',
    caption: 'Official ratings with @PSL App #vmogsu #vitaly #beauty #fyp',
    meta: '0:12 · auto-post · T-30:12:37',
  },
  {
    time: '21:25',
    day: 'Sun 6 Dec',
    caption: 'Code MAXLOOK for 33% off @PSL App #vmogsu #vitaly #beauty #fyp',
    meta: '0:12 · auto-post · T-31:03:37',
  },
  {
    time: '22:25',
    day: 'Sun 6 Dec',
    caption: 'Official ratings with @PSL App #vmogsu #vitaly #chat #mog #sc',
    meta: '0:12 · auto-post · T-32:03:37',
  },
  {
    time: '23:26',
    day: 'Sun 6 Dec',
    caption: 'Official ratings with @PSL App #vmogsu #vitaly #bro #mog #son',
    meta: '0:15 · auto-post · T-33:04:37',
  },
];

const VIDEO_ROWS = [
  { title: '1000035159', meta: '0:24 · 42m ago' },
  { title: 'TikTok by @teles', meta: '0:17 · 11h ago' },
  { title: '1000035653', meta: '0:05 · 50m ago' },
];

/**
 * Reelay product plates.
 *
 * The sign-in plate is a real screenshot of https://reelay-r1eg.onrender.com/login.
 * The queue and console plates are HTML/CSS reconstructions of the live product
 * captures, so the layout stays sharp at any size and never exposes account data.
 */
export function ReelayVisual() {
  const [activeId, setActiveId] = useState<HotspotId>(REELAY_HOTSPOTS[0].id);
  const active = REELAY_HOTSPOTS.find((spot) => spot.id === activeId) ?? REELAY_HOTSPOTS[0];

  return (
    <div className="pf-gallery">
      <figure className="pf-rv pf-rv--queue pf-gallery__queue">
        <figcaption className="pf-sr">
          Reelay Queue view on desktop: scheduled Reels with captions, durations, countdowns, and Post, Unschedule and
          Edit controls.
        </figcaption>
        <div className="pf-rv__screen" aria-hidden="true">
          <div className="pf-rv-head">
            <div className="pf-rv-brand">
              REELAY<span>.</span>
              <small>TT → IG relay console</small>
            </div>

            <div className="pf-rv-stats">
              <div>
                <b>07</b>
                <span>Scheduled</span>
              </div>
              <div>
                <b className="is-green">04</b>
                <span>Posted</span>
              </div>
              <div>
                <b>00</b>
                <span>Inbox</span>
              </div>
              <div className="pf-rv-led">
                <i />
                <span>Scheduler</span>
              </div>
              <div className="pf-rv-clock">
                <b>14:21:22</b>
                <span>
                  UTC <em>UP 49H06M</em>
                </span>
              </div>
            </div>
          </div>

          <div className="pf-rv-tabs">
            <span>Console</span>
            <span className="is-active">
              Queue <i>07</i>
            </span>
            <span>
              Posted <i>04</i>
            </span>
            <span>Calendar</span>
            <span>
              Instagram <i>01</i>
            </span>
            <span>Settings</span>
            <span className="pf-rv-tabs__end">
              Sign out
              <i className="pf-rv-dot" />
              Live
            </span>
          </div>

          <div className="pf-rv-queue">
            {QUEUE_ROWS.map((row) => (
              <div className="pf-rv-row" key={`${row.time}-${row.caption}`}>
                <div className="pf-rv-row__time">
                  <b>{row.time}</b>
                  <small>{row.day}</small>
                </div>
                <div className="pf-rv-row__main">
                  <img
                    className="pf-rv-thumb"
                    src="/images/reelay/clip-thumb.webp"
                    alt=""
                    width={360}
                    height={640}
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="pf-rv-row__copy">
                    <b>{row.caption}</b>
                    <small>{row.meta}</small>
                  </div>
                </div>
                <div className="pf-rv-row__actions">
                  <span>Post</span>
                  <span>Unschedule</span>
                  <span>Edit</span>
                </div>
              </div>
            ))}

            <div className="pf-rv-wait">
              <span>03 &nbsp; Waiting for a time</span>
              <span>00 videos</span>
            </div>
            <div className="pf-rv-empty">Every video has a time</div>
          </div>
        </div>

        <div className="pf-hotspots" role="group" aria-label="Details on the console screen">
          {REELAY_HOTSPOTS.map((spot) => {
            const isActive = activeId === spot.id;
            return (
              <button
                key={spot.id}
                type="button"
                className={`pf-hotspot${isActive ? ' is-active' : ''}`}
                style={{ '--x': `${spot.x}%`, '--y': `${spot.y}%` } as CSSProperties}
                aria-pressed={isActive}
                aria-label={`${spot.no}. ${spot.label}`}
                data-cursor="view"
                onClick={() => setActiveId(spot.id)}
                onFocus={() => setActiveId(spot.id)}
              >
                <i aria-hidden="true" />
                <span className="pf-mono" aria-hidden="true">
                  {spot.no}
                </span>
              </button>
            );
          })}
        </div>
      </figure>

      <div className="pf-hotspot-panel" aria-live="polite">
        <div className="pf-hotspot-panel__in" key={active.id}>
          <span className="pf-mono pf-hotspot-panel__flag">
            {active.no} / {String(REELAY_HOTSPOTS.length).padStart(2, '0')} — {active.label}
          </span>
          <p>{active.text}</p>
        </div>
        <span className="pf-mono pf-hotspot-panel__hint">Select a point on the screen</span>
      </div>

      <div className="pf-gallery__bottom">
        <div className="pf-gallery__note">
          <span className="pf-mono">Inside the view</span>
          <p>
            <strong>Queue</strong> on desktop. <strong>Console</strong> on mobile. <strong>Sign-in</strong> by email
            code. One relay system, wherever the work happens to be.
          </p>
          <span className="pf-gallery__disclosure pf-mono">
            Queue and console rebuilt from live captures · Sign-in captured live · Rows are sample data
          </span>
        </div>

        <figure
          className="pf-rv pf-rv--console"
          role="img"
          aria-label="Reelay Console on mobile: add a TikTok link or upload, see videos marked posted, and open the Reel builder."
        >
          <div className="pf-rv__screen" aria-hidden="true">
            <div className="pf-rv-m-head">
              <div className="pf-rv-brand">
                REELAY<span>.</span>
                <small>TT → IG relay console</small>
              </div>
              <div className="pf-rv-m-stats">
                <div>
                  <b>00</b>
                  <span>Scheduled</span>
                </div>
                <div>
                  <b className="is-green">03</b>
                  <span>Posted</span>
                </div>
                <div>
                  <b>00</b>
                  <span>Inbox</span>
                </div>
                <div className="pf-rv-led">
                  <i />
                  <span>Scheduler</span>
                </div>
              </div>
              <div className="pf-rv-m-clock">
                <b>12:20:58</b>
                <small>
                  UTC <em>UP 1M54S</em>
                </small>
              </div>
            </div>

            <div className="pf-rv-m-tabs">
              <b>Console</b>
              <span>Queue</span>
              <span>Posted</span>
              <span className="pf-rv-tabs__end">
                <i className="pf-rv-dot" />
                Live
              </span>
            </div>

            <div className="pf-rv-intake">
              <small>Add a TikTok</small>
              <div className="pf-rv-input">
                <span>Paste a TikTok link...</span>
                <b>Add</b>
              </div>
              <div className="pf-rv-upload">
                <span>↑ Upload a video file instead</span>
                <span>3 videos</span>
              </div>
            </div>

            <div className="pf-rv-videos">
              <span>01 &nbsp; Your videos</span>
              <span>03</span>
            </div>

            {VIDEO_ROWS.map((video) => (
              <div className="pf-rv-vrow" key={video.title}>
                <img
                  className="pf-rv-vthumb"
                  src="/images/reelay/clip-thumb.webp"
                  alt=""
                  width={360}
                  height={640}
                  loading="lazy"
                  decoding="async"
                />
                <div>
                  <b>{video.title}</b>
                  <small>{video.meta}</small>
                  <span className="pf-rv-pill">
                    <i />
                    Posted
                  </span>
                </div>
              </div>
            ))}

            <div className="pf-rv-videos pf-rv-videos--last">
              <span>02 &nbsp; Make your reel</span>
              <span>Added by you</span>
            </div>
          </div>
        </figure>

        <figure className="pf-rv pf-rv--signin">
          <img
            src="/images/reelay/signin.webp"
            alt="Reelay sign-in screen: enter an email to get a single-use code, with no password."
            width={390}
            height={844}
            loading="lazy"
            decoding="async"
          />
        </figure>
      </div>
    </div>
  );
}
