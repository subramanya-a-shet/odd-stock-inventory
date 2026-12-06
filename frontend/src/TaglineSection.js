import React from 'react';
import './TaglineSection.css';

const TaglineSection = () => {
  return (
    <aside className="tagline-card">
      <div className="orbit-mark" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <div className="tagline-content">
        <span className="tagline-kicker">A BETTER KIND OF BACK OFFICE</span>
        <h3>Less hunting.<br />More making.</h3>
        <p>Keep the details close, so your next big idea has room to move.</p>
        <div className="tagline-footer"><span>STAY CURIOUS</span><span aria-hidden="true">+</span></div>
      </div>
    </aside>
  );
};

export default TaglineSection;
