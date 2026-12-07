import React, { useState } from 'react';
import {
  handleMagneticMove,
  handleMagneticLeave,
} from '../utils/pointerMove';
import { NOTE_MAX_LENGTH } from '../data/modulesData';

const ModuleCard = ({
  number,
  moduleLink,
  submissionLink,
  isCompleted,
  completedAt,
  note,
  onSaveNote,
  isNextActive,
  onToggleComplete,
  track = 'figma',
  isOptional = false,
  isHighlighted = false,
  isFirst = false,
  isLast = false,
  isPrevCompleted = false,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isNoteOpen, setIsNoteOpen] = useState(false);
  const noteValue = note || '';
  const trimmedNote = noteValue.trim();
  const hasNote = Boolean(trimmedNote);
  const paddedNumber = String(number).padStart(2, '0');

  const stepClassName = [
    'milestone-step',
    `milestone-step--${track}`,
    isOptional ? 'milestone-step--optional' : '',
    isCompleted ? 'is-completed' : '',
    isNextActive ? 'is-next-active' : '',
    isHighlighted ? 'is-jump-highlighted' : '',
    isFirst ? 'is-first' : '',
    isLast ? 'is-last' : '',
    isPrevCompleted ? 'is-prev-completed' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <article id={`module-step-${number}`} className={stepClassName}>
      <div className="milestone-spine" aria-hidden="true">
        <span className="milestone-line milestone-line--top" />
        <span className="milestone-node">{isCompleted ? '✓' : paddedNumber}</span>
        <span className="milestone-line milestone-line--bottom" />
      </div>

      {isCompleted && !isExpanded ? (
        <div className="milestone-row milestone-row--compact">
          <div className="ticket-info">
            <h4>Modul {number}</h4>
            <span className="ticket-meta">
              {completedAt ? `Selesai ${completedAt}` : 'Selesai'}
              {hasNote ? ' · Ada catatan revisi' : ''}
            </span>
          </div>
          <div className="ticket-actions">
            <button
              type="button"
              className="btn-ticket-detail"
              onClick={() => setIsExpanded(true)}
              aria-label={`Buka detail Modul ${number}`}
            >
              Detail
            </button>
            <button
              type="button"
              onClick={(e) => onToggleComplete(number, e)}
              className="completion-badge completed"
              title="Klik untuk tandai belum selesai"
              aria-label={`Tandai Modul ${number} belum selesai`}
            >
              ✓ Selesai
            </button>
          </div>
        </div>
      ) : (
        <div className="milestone-row">
          <div className="milestone-row-header">
            <div className="module-title-stack">
              <span className="module-week-label">
                Minggu {paddedNumber}
                {isNextActive ? ' · Fokus Sekarang' : ''}
              </span>
              <h4>Modul {number}</h4>
            </div>
            <button
              type="button"
              onClick={(e) => onToggleComplete(number, e)}
              className={`completion-badge ${isCompleted ? 'completed' : ''}`}
              title={isCompleted ? 'Klik untuk tandai belum selesai' : 'Klik untuk tandai selesai'}
              aria-label={`Status Modul ${number}: ${isCompleted ? 'Selesai' : 'Belum selesai'}`}
            >
              {!isCompleted && <span className="module-orbit-dot" aria-hidden="true" />}
              {isCompleted ? '✓ Selesai' : 'Belum'}
            </button>
          </div>

          <div className="milestone-row-actions">
            <a
              href={moduleLink}
              target="_blank"
              rel="noopener noreferrer"
              onPointerMove={handleMagneticMove}
              onPointerLeave={handleMagneticLeave}
              className="btn-small btn-module magnetic-btn"
            >
              Modul Disini
            </a>
            <a
              href={submissionLink}
              target="_blank"
              rel="noopener noreferrer"
              onPointerMove={handleMagneticMove}
              onPointerLeave={handleMagneticLeave}
              className="btn-small btn-submission magnetic-btn"
            >
              Kumpul Sini
            </a>
            <button
              type="button"
              className={`btn-note-toggle ${hasNote ? 'has-note' : ''}`}
              onClick={() => setIsNoteOpen((prev) => !prev)}
              aria-expanded={isNoteOpen}
            >
              {isNoteOpen
                ? 'Tutup Catatan'
                : hasNote
                  ? '✎ Catatan tersimpan'
                  : '+ Catatan Revisi'}
            </button>
            {isCompleted && isExpanded && (
              <button
                type="button"
                className="btn-ticket-collapse"
                onClick={() => setIsExpanded(false)}
              >
                Ringkas
              </button>
            )}
          </div>

          {hasNote && !isNoteOpen && (
            <button
              type="button"
              className="milestone-note-preview"
              onClick={() => setIsNoteOpen(true)}
              title="Klik untuk mengedit catatan"
            >
              <span className="milestone-note-preview-icon" aria-hidden="true">✎</span>
              <span className="milestone-note-preview-text">{trimmedNote}</span>
            </button>
          )}

          {isNoteOpen && (
            <div className="module-note-drawer">
              <textarea
                className="module-note-input"
                rows={3}
                maxLength={NOTE_MAX_LENGTH}
                value={noteValue}
                onChange={(e) => onSaveNote(number, e.target.value)}
                placeholder="Tulis bagian yang bingung buat dibahas pas revisi..."
                aria-label={`Catatan revisi Modul ${number}`}
              />
              <div className="module-note-meta">
                <span className="module-note-counter">
                  {noteValue.length}/{NOTE_MAX_LENGTH}
                </span>
                {hasNote && (
                  <button
                    type="button"
                    className="btn-note-clear"
                    onClick={() => onSaveNote(number, '')}
                  >
                    Hapus catatan
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </article>
  );
};

export default ModuleCard;
