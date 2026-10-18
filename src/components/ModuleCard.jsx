import React from 'react';
import {
  handlePointerMove,
  handlePointerLeave,
  handleMagneticMove,
  handleMagneticLeave,
} from '../utils/pointerMove';

const ModuleCard = ({ number, moduleLink, submissionLink, isCompleted, onToggleComplete }) => {
  return (
    <div
      className={`module-card stagger-item ${isCompleted ? 'is-completed' : ''}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div className="module-card-header">
        <h4>Modul {number}</h4>
        <button
          type="button"
          onClick={(e) => onToggleComplete(number, e)}
          className={`completion-badge ${isCompleted ? 'completed' : ''}`}
          title={isCompleted ? 'Klik untuk tandai belum selesai' : 'Klik untuk tandai selesai'}
          aria-label={`Status modul ${number}: ${isCompleted ? 'Selesai' : 'Belum selesai'}`}
        >
          {!isCompleted && <span className="module-orbit-dot" aria-hidden="true" />}
          {isCompleted ? '✓ Selesai' : 'Belum'}
        </button>
      </div>

      <div className="module-actions">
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
      </div>
    </div>
  );
};

export default ModuleCard;

