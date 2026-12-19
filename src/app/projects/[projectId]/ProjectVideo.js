'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

function formatTime(seconds) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
}

function PlaybackIcon({ play }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d={play ? 'M8 5v14l12-7z' : 'M7 5h4v14H7zM14 5h4v14h-4z'} />
    </svg>
  );
}

function VideoPlayer({ videoRef, src, poster, label, expanded, onToggle, onMetadata }) {
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [paused, setPaused] = useState(true);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    // Autoplay and metadata loading can happen before React hydrates the page.
    const video = videoRef.current;
    setDuration(Number.isFinite(video.duration) ? video.duration : 0);
    setCurrentTime(video.currentTime);
    setPaused(video.paused);
    onMetadata(video);
  }, [videoRef, src, onMetadata]);

  const playbackLabel = paused ? 'Play video' : 'Pause video';

  const updateDuration = event => {
    const video = event.currentTarget;
    setDuration(Number.isFinite(video.duration) ? video.duration : 0);
    onMetadata(video);
  };

  const updateTime = event => setCurrentTime(event.currentTarget.currentTime);

  const seek = event => {
    const time = event.currentTarget.valueAsNumber;
    videoRef.current.currentTime = time;
    setCurrentTime(time);
  };

  const togglePlayback = () => {
    const video = videoRef.current;
    const play = video.paused;

    if (play) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }

    setFeedback(previous => ({ play, id: (previous?.id || 0) + 1 }));
  };

  return (
    <div className="project-video-player">
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        aria-label={label}
        autoPlay={!expanded}
        preload={expanded ? 'none' : 'metadata'}
        muted
        loop
        playsInline
        onLoadedMetadata={updateDuration}
        onDurationChange={updateDuration}
        onTimeUpdate={updateTime}
        onSeeking={updateTime}
        onPlay={() => setPaused(false)}
        onPause={() => setPaused(true)}
      />
      <button
        type="button"
        className="project-video-surface"
        aria-label={playbackLabel}
        tabIndex={-1}
        onClick={togglePlayback}
      >
        {feedback ? (
          <span key={feedback.id} className="project-video-feedback" onAnimationEnd={() => setFeedback(null)}>
            <PlaybackIcon play={feedback.play} />
          </span>
        ) : (
          <span className={`project-video-playback-hint${paused ? ' is-paused' : ''}`}>
            <PlaybackIcon play={paused} />
          </span>
        )}
      </button>
      <div className="project-video-controls">
        <button
          type="button"
          className="project-video-control-button"
          onClick={togglePlayback}
          aria-label={playbackLabel}
          title={playbackLabel}
        >
          <PlaybackIcon play={paused} />
        </button>
        <input
          className="project-video-timeline"
          type="range"
          aria-label="Video timeline"
          aria-valuetext={`${formatTime(currentTime)} of ${formatTime(duration)}`}
          min={0}
          max={duration || 1}
          step="any"
          value={Math.min(currentTime, duration)}
          disabled={!duration}
          onChange={seek}
          style={{ '--video-progress': `${duration ? currentTime / duration * 100 : 0}%` }}
        />
        <button
          type="button"
          className="project-video-control-button"
          onClick={onToggle}
          aria-label={expanded ? 'Exit fullscreen' : 'Enter fullscreen'}
          title={expanded ? 'Exit fullscreen' : 'Enter fullscreen'}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={expanded ? 'M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5' : 'M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5'} />
          </svg>
        </button>
      </div>
    </div>
  );
}

export default function ProjectVideo({ src, poster, label }) {
  const inlineVideo = useRef(null);
  const fullscreenVideo = useRef(null);
  const dialogRef = useRef(null);
  const [aspectRatio, setAspectRatio] = useState(16 / 9);
  const [closing, setClosing] = useState(false);

  const updateMetadata = useCallback(video => {
    if (video.videoWidth && video.videoHeight) {
      setAspectRatio(video.videoWidth / video.videoHeight);
    }
  }, []);

  const openFullscreen = () => {
    const dialog = dialogRef.current;
    const inline = inlineVideo.current;
    const fullscreen = fullscreenVideo.current;
    const wasPlaying = !inline.paused;

    dialog.showModal();
    inline.pause();
    fullscreen.preload = 'auto';
    if (!fullscreen.readyState) fullscreen.load();
    fullscreen.currentTime = inline.currentTime;
    if (wasPlaying) fullscreen.play().catch(() => {});
  };

  const closeFullscreen = () => setClosing(true);

  const finishClosing = event => {
    if (event.animationName !== 'project-video-exit') return;

    const inline = inlineVideo.current;
    const fullscreen = fullscreenVideo.current;
    const wasPlaying = !fullscreen.paused;

    fullscreen.pause();
    inline.currentTime = fullscreen.currentTime;
    dialogRef.current.close();
    if (wasPlaying) inline.play().catch(() => {});
    setClosing(false);
  };

  return (
    <>
      <div className="project-graphic project-video fade-in">
        <VideoPlayer videoRef={inlineVideo} src={src} poster={poster} label={label} onToggle={openFullscreen} onMetadata={updateMetadata} />
      </div>

      <dialog
        ref={dialogRef}
        className="project-video-dialog"
        aria-label={label}
        data-closing={closing || undefined}
        data-lenis-prevent
        style={{ '--video-aspect-ratio': aspectRatio }}
        onCancel={event => {
          event.preventDefault();
          closeFullscreen();
        }}
        onClick={event => {
          if (event.target === event.currentTarget) closeFullscreen();
        }}
        onAnimationEnd={finishClosing}
      >
        <VideoPlayer videoRef={fullscreenVideo} src={src} poster={poster} label={label} expanded onToggle={closeFullscreen} onMetadata={updateMetadata} />
      </dialog>
    </>
  );
}
